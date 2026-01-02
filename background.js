/**
 * Background service worker
 * Handles storage and cross-tab coordination
 */

// Listen for storage changes (cross-tab sync)
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.aiis_imported_thread) {
    console.log('[DOM Thread Manager] Imported thread stored');
  }
});

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('[DOM Thread Manager] Extension installed');
});

