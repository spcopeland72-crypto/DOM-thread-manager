/**
 * DOM removal utilities - Silently remove turns from DOM
 */

import { Turn } from '../types';

/**
 * Remove turns from DOM without affecting browser session
 * Uses subtle fade-out animation, then removes nodes
 */
export function removeTurnsFromDOM(turns: Turn[]): number {
  let removedCount = 0;
  
  turns.forEach((turn, index) => {
    if (!turn.dom_node) {
      console.warn(`[DOM Thread Manager] Turn ${turn.turn_id} has no DOM node reference`);
      return;
    }
    
    try {
      const node = turn.dom_node;
      
      // Strategy: Fade out then remove (prevents UI jump)
      node.style.transition = 'opacity 0.2s ease-out, height 0.3s ease-out, margin 0.3s ease-out';
      node.style.opacity = '0';
      node.style.height = `${node.offsetHeight}px`;
      
      // Force reflow
      node.offsetHeight;
      
      // Animate height collapse
      requestAnimationFrame(() => {
        node.style.height = '0';
        node.style.marginTop = '0';
        node.style.marginBottom = '0';
        node.style.paddingTop = '0';
        node.style.paddingBottom = '0';
        node.style.overflow = 'hidden';
      });
      
      // Remove after animation
      setTimeout(() => {
        node.remove();
        removedCount++;
        console.log(`[DOM Thread Manager] Removed turn ${index + 1}/${turns.length}`);
      }, 300);
      
    } catch (error) {
      console.warn(`[DOM Thread Manager] Failed to remove turn ${turn.turn_id}:`, error);
    }
  });
  
  return removedCount;
}

/**
 * Remove turns immediately (no animation)
 * Use for rapid removal when needed
 */
export function removeTurnsImmediately(turns: Turn[]): number {
  let removedCount = 0;
  
  turns.forEach((turn) => {
    if (!turn.dom_node) return;
    
    try {
      turn.dom_node.remove();
      removedCount++;
    } catch (error) {
      console.warn(`[DOM Thread Manager] Failed to remove turn:`, error);
    }
  });
  
  return removedCount;
}

