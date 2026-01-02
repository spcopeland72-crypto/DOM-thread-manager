/**
 * Content script - DOM inspection and thread extraction
 * Runs in page context, can access DOM directly
 */

(function() {
  'use strict';
  
  console.log('[DOM Thread Manager] Content script loaded');
  
  // Configuration (will be loaded from config.json in production)
  const CONFIG = {
    surfaces: {
      "chat.openai.com": "gpt",
      "claude.ai": "claude",
      "www.perplexity.ai": "perplexity"
    },
    selectors: {
      gpt: {
        container: "main",
        messages: "[data-message-author-role]",
        userMessage: "[data-message-author-role='user']",
        assistantMessage: "[data-message-author-role='assistant']"
      },
      claude: {
        container: "[data-testid='conversation-turn']",
        messages: "[data-testid='conversation-turn']",
        userMessage: "[data-testid='conversation-turn']:has(.font-semibold)",
        assistantMessage: "[data-testid='conversation-turn']:not(:has(.font-semibold))"
      },
      perplexity: {
        container: ".conversation-container",
        messages: ".message",
        userMessage: ".message.user",
        assistantMessage: ".message.assistant"
      }
    }
  };
  
  // Check for imported thread on page load
  (function checkForImportedThread() {
    // Use chrome.storage API (available in content scripts)
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['aiis_imported_thread', 'aiis_thread_imported'], (result) => {
        if (result.aiis_thread_imported && result.aiis_imported_thread) {
          console.log('[DOM Thread Manager] Found imported thread, injecting on page load...');
          
          // Wait for page to be ready
          const injectWhenReady = () => {
            // Wait extra time for Claude's UI to initialize
            setTimeout(() => {
              injectImportedThread(result.aiis_imported_thread);
            }, 2000);
          };
          
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', injectWhenReady);
          } else {
            injectWhenReady();
          }
        }
      });
    } else {
      // Fallback: Check sessionStorage
      const sessionData = sessionStorage.getItem('aiis_imported_thread');
      const importFlag = sessionStorage.getItem('aiis_thread_imported');
      if (importFlag === 'true' && sessionData) {
        try {
          const threadRecord = JSON.parse(sessionData);
          console.log('[DOM Thread Manager] Found imported thread in sessionStorage');
          setTimeout(() => {
            injectImportedThread(threadRecord);
          }, 2000);
        } catch (e) {
          console.warn('[DOM Thread Manager] Failed to parse session storage:', e);
        }
      }
    }
  })();
  
  /**
   * Inject imported thread into Claude's conversation context
   * This makes Claude see the imported thread as real conversation history
   */
  function injectImportedThread(threadRecord) {
    const surface = detectSurface();
    if (!surface) {
      console.warn('[DOM Thread Manager] Cannot inject: unknown surface');
      return;
    }
    
    const selectors = CONFIG.selectors[surface];
    const container = getChatContainer(selectors);
    if (!container) {
      console.warn('[DOM Thread Manager] Cannot inject: container not found');
      return;
    }
    
    console.log(`[DOM Thread Manager] Injecting ${threadRecord.turn_count} turns into ${surface}...`);
    
    // Update thread ID
    if (threadRecord.thread_id) {
      sessionStorage.setItem('aiis_thread_id', threadRecord.thread_id);
    }
    
    // Recreate turns in DOM
    const created = recreateTurnsInDOM(container, threadRecord, surface, selectors);
    
    console.log(`[DOM Thread Manager] Injected ${created} turns`);
    
    // For Claude: Try to inject into conversation state
    if (surface === 'claude') {
      injectIntoClaudeState(threadRecord);
    }
    
    // Mark as injected (clear import flag)
    chrome.storage.local.set({ aiis_thread_imported: false });
  }
  
  /**
   * Inject thread into Claude's internal conversation state
   * This makes Claude see the messages as part of its actual conversation
   */
  function injectIntoClaudeState(threadRecord) {
    try {
      // Strategy 1: Inject into Claude's conversation storage
      // Claude may store conversation in localStorage or sessionStorage
      const claudeStorageKeys = [
        'claude-conversation',
        'claude_messages',
        'conversation_history',
        'claude_conversation_history'
      ];
      
      // Try to find Claude's conversation storage
      for (const key of claudeStorageKeys) {
        const stored = localStorage.getItem(key) || sessionStorage.getItem(key);
        if (stored) {
          try {
            const conversation = JSON.parse(stored);
            // Merge imported turns into conversation
            if (Array.isArray(conversation.messages)) {
              // Prepend imported turns to conversation
              const importedMessages = threadRecord.turns.map(turn => ({
                role: turn.role,
                content: turn.text,
                timestamp: turn.created_at
              }));
              conversation.messages = [...importedMessages, ...conversation.messages];
              localStorage.setItem(key, JSON.stringify(conversation));
              console.log('[DOM Thread Manager] Injected into Claude conversation state');
              return;
            }
          } catch (e) {
            // Not JSON, try next key
          }
        }
      }
      
      // Strategy 2: Inject via DOM attributes that Claude reads
      // Some UIs read conversation from data attributes
      const container = getChatContainer(CONFIG.selectors.claude);
      if (container) {
        container.setAttribute('data-aiis-imported-thread', threadRecord.thread_id);
        container.setAttribute('data-aiis-turn-count', threadRecord.turn_count);
        console.log('[DOM Thread Manager] Marked container with import metadata');
      }
      
      // Strategy 3: Trigger Claude's message load event
      // Some frameworks load messages on specific events
      window.dispatchEvent(new CustomEvent('aiis-thread-imported', {
        detail: { threadRecord }
      }));
      
    } catch (error) {
      console.warn('[DOM Thread Manager] Failed to inject into Claude state:', error);
    }
  }
  
  // Expose API to popup/background scripts via window
  window.DOMThreadManager = {
    /**
     * Extract current thread from DOM
     */
    extractThread: function() {
      const surface = detectSurface();
      if (!surface) {
        throw new Error('Unknown surface');
      }
      
      const selectors = CONFIG.selectors[surface];
      const container = getChatContainer(selectors);
      if (!container) {
        throw new Error('Chat container not found');
      }
      
      const threadId = getOrCreateThreadId();
      const turns = extractTurnsFromDOM(container, threadId, surface, selectors);
      
      return {
        thread_id: threadId,
        surface: surface,
        extracted_at: new Date().toISOString(),
        turn_count: turns.length,
        turns: turns.map(t => ({
          ...t,
          dom_node: null // Don't serialize DOM node
        }))
      };
    },
    
    /**
     * Import thread record into DOM and store for page refresh
     * Stores thread record so it persists across page refresh
     */
    importThread: function(threadRecord) {
      const surface = detectSurface();
      if (!surface) {
        throw new Error('Unknown surface');
      }
      
      const selectors = CONFIG.selectors[surface];
      const container = getChatContainer(selectors);
      if (!container) {
        throw new Error('Chat container not found');
      }
      
      // Store thread record for persistence across refresh
      chrome.storage.local.set({
        aiis_imported_thread: threadRecord,
        aiis_thread_imported: true
      });
      
      // Also store in sessionStorage for immediate access
      sessionStorage.setItem('aiis_imported_thread', JSON.stringify(threadRecord));
      sessionStorage.setItem('aiis_thread_imported', 'true');
      
      // Clear existing messages (fresh start)
      const existingMessages = container.querySelectorAll(selectors.messages);
      existingMessages.forEach(msg => msg.remove());
      
      // Update thread ID to match imported record
      if (threadRecord.thread_id) {
        sessionStorage.setItem('aiis_thread_id', threadRecord.thread_id);
      }
      
      // Reconstruct DOM from thread record
      const created = recreateTurnsInDOM(container, threadRecord, surface, selectors);
      
      // Inject into Claude's state if applicable
      if (surface === 'claude') {
        injectIntoClaudeState(threadRecord);
      }
      
      return {
        imported: created,
        message: `Imported ${created} turns. Refresh page to integrate with Claude session.`,
        stored: true
      };
    },
    
    /**
     * Remove turns before specified order index
     */
    removeTurnsBefore: function(beforeOrder) {
      const surface = detectSurface();
      if (!surface) {
        throw new Error('Unknown surface');
      }
      
      const selectors = CONFIG.selectors[surface];
      const container = getChatContainer(selectors);
      if (!container) {
        throw new Error('Chat container not found');
      }
      
      const threadId = getOrCreateThreadId();
      const allTurns = extractTurnsFromDOM(container, threadId, surface, selectors);
      
      const turnsToRemove = allTurns.filter(t => t.order < beforeOrder);
      
      if (turnsToRemove.length === 0) {
        return { removed: 0, message: 'No turns to remove' };
      }
      
      // Remove from DOM
      const removed = removeTurnsFromDOM(turnsToRemove);
      
      return {
        removed: removed,
        message: `Removed ${removed} turns before order ${beforeOrder}`
      };
    }
  };
  
  // Helper functions
  function detectSurface() {
    const hostname = window.location.hostname;
    for (const [pattern, surface] of Object.entries(CONFIG.surfaces)) {
      const cleanPattern = pattern.replace(/^www\./, '');
      if (hostname.includes(cleanPattern)) {
        return surface;
      }
    }
    return null;
  }
  
  function getChatContainer(selectors) {
    let container = document.querySelector(selectors.container);
    if (!container) {
      container = document.querySelector('main') ||
                  document.querySelector('[role="main"]') ||
                  document.body;
    }
    return container;
  }
  
  function getOrCreateThreadId() {
    const key = 'aiis_thread_id';
    let threadId = sessionStorage.getItem(key);
    if (!threadId) {
      threadId = crypto.randomUUID();
      sessionStorage.setItem(key, threadId);
    }
    return threadId;
  }
  
  function extractTurnsFromDOM(container, threadId, surface, selectors) {
    const messageNodes = Array.from(container.querySelectorAll(selectors.messages));
    const uniqueNodes = Array.from(new Set(messageNodes));
    
    return uniqueNodes.map((node, index) => {
      const domId = node.getAttribute('data-aiis-turn-id') || crypto.randomUUID();
      node.setAttribute('data-aiis-turn-id', domId);
      
      return {
        turn_id: crypto.randomUUID(),
        thread_id: threadId,
        surface: surface,
        order: index,
        role: detectRole(node, selectors),
        text: extractText(node),
        html: node.innerHTML,
        created_at: new Date().toISOString(),
        dom_element_id: domId,
        dom_node: node
      };
    });
  }
  
  function detectRole(node, selectors) {
    if (selectors.userMessage && node.matches(selectors.userMessage)) return 'user';
    if (selectors.assistantMessage && node.matches(selectors.assistantMessage)) return 'assistant';
    
    const classes = node.className?.toLowerCase() || '';
    if (classes.includes('user')) return 'user';
    if (classes.includes('assistant') || classes.includes('ai')) return 'assistant';
    
    // Fallback: Check parent siblings for alternating pattern
    const parent = node.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children);
      const index = siblings.indexOf(node);
      return index % 2 === 0 ? 'user' : 'assistant';
    }
    
    return 'user'; // Default fallback
  }
  
  function extractText(node) {
    const clone = node.cloneNode(true);
    clone.querySelectorAll('button, .copy-button, .timestamp, .actions').forEach(el => el.remove());
    return clone.innerText?.trim() || node.innerText?.trim() || '';
  }
  
  function removeTurnsFromDOM(turns) {
    let removed = 0;
    turns.forEach(turn => {
      if (!turn.dom_node) return;
      try {
        const node = turn.dom_node;
        node.style.transition = 'opacity 0.2s, height 0.3s';
        node.style.opacity = '0';
        node.style.height = node.offsetHeight + 'px';
        
        requestAnimationFrame(() => {
          node.style.height = '0';
          node.style.overflow = 'hidden';
        });
        
        setTimeout(() => {
          node.remove();
          removed++;
        }, 300);
      } catch (error) {
        console.warn('[DOM Thread Manager] Failed to remove turn:', error);
      }
    });
    return removed;
  }
  
  /**
   * Recreate turns from thread record in DOM
   */
  function recreateTurnsInDOM(container, threadRecord, surface, selectors) {
    const turns = threadRecord.turns || [];
    let created = 0;
    
    turns.forEach((turn, index) => {
      try {
        let messageNode;
        
        // Strategy 1: Use stored HTML if available
        if (turn.html) {
          // Create wrapper and insert HTML
          const wrapper = document.createElement('div');
          wrapper.innerHTML = turn.html;
          messageNode = wrapper.firstElementChild || wrapper;
          
          // Ensure it has proper attributes
          messageNode.setAttribute('data-aiis-turn-id', turn.dom_element_id || crypto.randomUUID());
          messageNode.setAttribute('data-aiis-imported', 'true');
        } else {
          // Strategy 2: Create new node matching surface structure
          messageNode = createMessageNode(turn, surface, selectors);
        }
        
        // Insert into container
        container.appendChild(messageNode);
        created++;
        
        // Small delay for animation (visual feedback)
        if (index > 0 && index % 5 === 0) {
          messageNode.style.opacity = '0';
          requestAnimationFrame(() => {
            messageNode.style.transition = 'opacity 0.3s';
            messageNode.style.opacity = '1';
          });
        }
        
      } catch (error) {
        console.warn(`[DOM Thread Manager] Failed to recreate turn ${index}:`, error);
      }
    });
    
    return created;
  }
  
  /**
   * Create a message node matching the surface's UI structure
   */
  function createMessageNode(turn, surface, selectors) {
    const messageNode = document.createElement('div');
    const domId = turn.dom_element_id || crypto.randomUUID();
    
    messageNode.setAttribute('data-aiis-turn-id', domId);
    messageNode.setAttribute('data-aiis-imported', 'true');
    
    // Surface-specific node creation
    if (surface === 'gpt') {
      messageNode.setAttribute('data-message-author-role', turn.role);
      messageNode.className = 'group';
      
      const contentDiv = document.createElement('div');
      contentDiv.className = 'markdown';
      contentDiv.textContent = turn.text;
      messageNode.appendChild(contentDiv);
      
    } else if (surface === 'claude') {
      messageNode.setAttribute('data-testid', 'conversation-turn');
      
      const messageContent = document.createElement('div');
      if (turn.role === 'user') {
        const senderDiv = document.createElement('div');
        senderDiv.className = 'font-semibold';
        senderDiv.textContent = 'You';
        messageNode.appendChild(senderDiv);
      }
      
      const textDiv = document.createElement('div');
      textDiv.textContent = turn.text;
      messageNode.appendChild(textDiv);
      
    } else if (surface === 'perplexity') {
      messageNode.className = `message ${turn.role}`;
      messageNode.textContent = turn.text;
    } else {
      // Generic fallback
      messageNode.className = `message ${turn.role}`;
      messageNode.textContent = turn.text;
    }
    
    return messageNode;
  }
  
  console.log('[DOM Thread Manager] Ready - window.DOMThreadManager available');
})();

