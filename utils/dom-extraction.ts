/**
 * DOM extraction utilities - Extract turns from DOM
 */

import { Turn, SelectorConfig } from '../types';
import { generateUUID } from './uuid';

/**
 * Get chat container element
 */
export function getChatContainer(surface: string, selectors: SelectorConfig): HTMLElement | null {
  // Try container selector first
  let container = document.querySelector(selectors.container) as HTMLElement;
  
  // Fallback: Try common containers
  if (!container) {
    container = document.querySelector('main') as HTMLElement ||
                document.querySelector('[role="main"]') as HTMLElement ||
                document.body;
  }
  
  return container;
}

/**
 * Extract all turns from DOM
 * CRITICAL: Preserves order (oldest first)
 */
export function extractTurnsFromDOM(
  container: HTMLElement,
  threadId: string,
  surface: string,
  selectors: SelectorConfig
): Turn[] {
  // Get all message nodes
  const messageNodes = Array.from(
    container.querySelectorAll(selectors.messages)
  ) as HTMLElement[];
  
  if (messageNodes.length === 0) {
    console.warn(`[DOM Thread Manager] No messages found with selector: ${selectors.messages}`);
    return [];
  }
  
  // Remove duplicates and preserve order
  const uniqueNodes = Array.from(new Set(messageNodes));
  
  return uniqueNodes.map((node, index) => {
    // Attach tracking ID for later removal
    const domId = node.getAttribute('data-aiis-turn-id') || generateUUID();
    node.setAttribute('data-aiis-turn-id', domId);
    
    return {
      turn_id: generateUUID(),
      thread_id: threadId,
      surface: surface,
      order: index,
      role: detectRole(node, selectors),
      text: extractText(node),
      html: node.innerHTML, // Full HTML for potential restore
      created_at: new Date().toISOString(),
      dom_element_id: domId,
      dom_node: node // Store reference for removal
    };
  });
}

/**
 * Detect message role from DOM node
 */
function detectRole(node: HTMLElement, selectors: SelectorConfig): "user" | "assistant" {
  // Strategy 1: Check specific selectors
  if (selectors.userMessage && node.matches(selectors.userMessage)) {
    return "user";
  }
  if (selectors.assistantMessage && node.matches(selectors.assistantMessage)) {
    return "assistant";
  }
  
  // Strategy 2: Check common patterns
  const text = node.innerText?.toLowerCase() || "";
  const classes = node.className?.toLowerCase() || "";
  const dataAttrs = Array.from(node.attributes)
    .filter(attr => attr.name.startsWith('data-'))
    .map(attr => attr.value.toLowerCase());
  
  // User indicators
  if (
    classes.includes('user') ||
    dataAttrs.some(v => v.includes('user')) ||
    node.querySelector('[aria-label*="user" i]')
  ) {
    return "user";
  }
  
  // Assistant indicators
  if (
    classes.includes('assistant') ||
    classes.includes('ai') ||
    dataAttrs.some(v => v.includes('assistant')) ||
    node.querySelector('[aria-label*="assistant" i]')
  ) {
    return "assistant";
  }
  
  // Fallback: Check position (alternating pattern common in chat UIs)
  const parent = node.parentElement;
  if (parent) {
    const siblings = Array.from(parent.children);
    const index = siblings.indexOf(node);
    return index % 2 === 0 ? "user" : "assistant";
  }
  
  return "user"; // Default fallback
}

/**
 * Extract clean text from message node
 */
function extractText(node: HTMLElement): string {
  // Clone to avoid modifying original
  const clone = node.cloneNode(true) as HTMLElement;
  
  // Remove common UI elements that shouldn't be in text
  clone.querySelectorAll('button, .copy-button, .timestamp, .actions, .toolbar').forEach(el => el.remove());
  
  return clone.innerText?.trim() || node.innerText?.trim() || "";
}

