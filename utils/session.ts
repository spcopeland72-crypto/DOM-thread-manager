/**
 * Session management - Thread ID tracking
 */

const STORAGE_KEY = "aiis_thread_id";
const STORAGE_SURFACE_KEY = "aiis_surface";

/**
 * Get or create thread_id for this session
 */
export function getOrCreateThreadId(): string {
  let threadId = sessionStorage.getItem(STORAGE_KEY);
  
  if (!threadId) {
    threadId = generateUUID();
    sessionStorage.setItem(STORAGE_KEY, threadId);
    console.log(`[DOM Thread Manager] Created new thread_id: ${threadId}`);
  }
  
  return threadId;
}

/**
 * Generate UUID v4
 */
function generateUUID(): string {
  if (crypto?.randomUUID) {
    return crypto.randomUUID();
  }
  
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

