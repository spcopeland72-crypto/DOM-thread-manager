/**
 * Storage utilities - Persist thread records across page refresh
 */

import { ThreadRecord } from '../types';

const STORAGE_KEY_IMPORTED_THREAD = 'aiis_imported_thread';
const STORAGE_KEY_IMPORT_FLAG = 'aiis_thread_imported';

/**
 * Store imported thread record (persists across page refresh)
 */
export function storeImportedThread(threadRecord: ThreadRecord): void {
  // Store in extension storage (persists across refresh)
  chrome.storage.local.set({
    [STORAGE_KEY_IMPORTED_THREAD]: threadRecord,
    [STORAGE_KEY_IMPORT_FLAG]: true
  });
  
  // Also store in sessionStorage for immediate access
  sessionStorage.setItem(STORAGE_KEY_IMPORTED_THREAD, JSON.stringify(threadRecord));
  sessionStorage.setItem(STORAGE_KEY_IMPORT_FLAG, 'true');
}

/**
 * Get stored imported thread record
 */
export async function getImportedThread(): Promise<ThreadRecord | null> {
  // Try sessionStorage first (faster)
  const sessionData = sessionStorage.getItem(STORAGE_KEY_IMPORTED_THREAD);
  if (sessionData) {
    try {
      return JSON.parse(sessionData);
    } catch (e) {
      console.warn('[DOM Thread Manager] Failed to parse session storage:', e);
    }
  }
  
  // Fallback to extension storage
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY_IMPORTED_THREAD], (result) => {
      if (result[STORAGE_KEY_IMPORTED_THREAD]) {
        resolve(result[STORAGE_KEY_IMPORTED_THREAD]);
      } else {
        resolve(null);
      }
    });
  });
}

/**
 * Check if thread was imported (needs injection on page load)
 */
export async function hasImportedThread(): Promise<boolean> {
  const flag = sessionStorage.getItem(STORAGE_KEY_IMPORT_FLAG);
  if (flag === 'true') return true;
  
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEY_IMPORT_FLAG], (result) => {
      resolve(result[STORAGE_KEY_IMPORT_FLAG] === true);
    });
  });
}

/**
 * Clear imported thread (after successful injection)
 */
export function clearImportedThread(): void {
  chrome.storage.local.remove([STORAGE_KEY_IMPORTED_THREAD, STORAGE_KEY_IMPORT_FLAG]);
  sessionStorage.removeItem(STORAGE_KEY_IMPORTED_THREAD);
  sessionStorage.removeItem(STORAGE_KEY_IMPORT_FLAG);
}

