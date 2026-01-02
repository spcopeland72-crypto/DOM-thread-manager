/**
 * Popup UI logic
 */

let currentThread = null;

// Get active tab
async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

// Execute script in page context
async function executeInPage(func) {
  const tab = await getActiveTab();
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: func
  });
  return results[0]?.result;
}

// Update UI
function updateStatus(message, isError = false) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#dc3545' : '#666';
}

function updateThreadInfo(thread) {
  document.getElementById('surface').textContent = thread.surface || '-';
  document.getElementById('threadId').textContent = thread.thread_id || '-';
  document.getElementById('turnCount').textContent = thread.turn_count || 0;
}

function displayTurns(thread) {
  const container = document.getElementById('turnsContainer');
  const section = document.getElementById('turnsList');
  
  container.innerHTML = '';
  
  thread.turns.forEach(turn => {
    const div = document.createElement('div');
    div.className = `turn-item ${turn.role}`;
    div.innerHTML = `
      <div class="turn-header">
        <span>${turn.role}</span>
        <span class="turn-order">Order: ${turn.order}</span>
      </div>
      <div class="turn-text">${escapeHtml(turn.text.slice(0, 100))}${turn.text.length > 100 ? '...' : ''}</div>
    `;
    container.appendChild(div);
  });
  
  section.style.display = 'block';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Event handlers
document.getElementById('extractBtn').addEventListener('click', async () => {
  updateStatus('Extracting thread...');
  
  try {
    const tab = await getActiveTab();
    
    // Inject and execute extraction
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (!window.DOMThreadManager) {
          throw new Error('DOM Thread Manager not loaded. Refresh page and try again.');
        }
        return window.DOMThreadManager.extractThread();
      }
    });
    
    if (results[0]?.result) {
      currentThread = results[0].result;
      updateThreadInfo(currentThread);
      displayTurns(currentThread);
      
      // Show truncation section
      document.getElementById('truncationSection').style.display = 'block';
      document.getElementById('exportBtn').disabled = false;
      
      // Set default keep count
      const keepCount = Math.min(10, currentThread.turn_count);
      document.getElementById('keepCount').value = keepCount;
      document.getElementById('keepCount').max = currentThread.turn_count;
      
      updateStatus(`Extracted ${currentThread.turn_count} turns`);
    } else {
      throw new Error('Failed to extract thread');
    }
  } catch (error) {
    updateStatus(`Error: ${error.message}`, true);
    console.error('Extraction error:', error);
  }
});

document.getElementById('exportBtn').addEventListener('click', () => {
  if (!currentThread) return;
  
  const json = JSON.stringify(currentThread, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const filename = `thread_record_${currentThread.surface}_${currentThread.thread_id.slice(0, 8)}_${Date.now()}.json`;
  
  chrome.downloads.download({
    url: url,
    filename: filename,
    saveAs: true
  }, (downloadId) => {
    if (chrome.runtime.lastError) {
      updateStatus(`Export failed: ${chrome.runtime.lastError.message}`, true);
    } else {
      updateStatus('Thread exported successfully');
      URL.revokeObjectURL(url);
    }
  });
});

document.getElementById('truncateBtn').addEventListener('click', async () => {
  if (!currentThread) return;
  
  const keepCount = parseInt(document.getElementById('keepCount').value);
  if (isNaN(keepCount) || keepCount < 1) {
    updateStatus('Invalid keep count', true);
    return;
  }
  
  if (keepCount >= currentThread.turn_count) {
    updateStatus('Nothing to remove - keeping all turns', true);
    return;
  }
  
  const removeBefore = currentThread.turn_count - keepCount;
  
  if (!confirm(`Remove ${removeBefore} oldest turns (keeping last ${keepCount})?\n\nThis will remove turns from DOM but they are already saved if you exported. This cannot be undone.`)) {
    return;
  }
  
  updateStatus('Removing turns from DOM...');
  document.getElementById('truncateBtn').disabled = true;
  
  try {
    const tab = await getActiveTab();
    
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (beforeOrder) => {
        if (!window.DOMThreadManager) {
          throw new Error('DOM Thread Manager not loaded');
        }
        return window.DOMThreadManager.removeTurnsBefore(beforeOrder);
      },
      args: [removeBefore]
    });
    
    if (results[0]?.result) {
      const result = results[0].result;
      updateStatus(result.message);
      
      // Refresh thread display
      setTimeout(() => {
        document.getElementById('extractBtn').click();
      }, 1000);
    } else {
      throw new Error('Failed to remove turns');
    }
  } catch (error) {
    updateStatus(`Error: ${error.message}`, true);
    console.error('Truncation error:', error);
  } finally {
    document.getElementById('truncateBtn').disabled = false;
  }
});

// Import handlers
document.getElementById('fileInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = async (event) => {
    try {
      const threadRecord = JSON.parse(event.target.result);
      await importThreadRecord(threadRecord);
    } catch (error) {
      showImportStatus(`Error parsing file: ${error.message}`, 'error');
    }
  };
  reader.readAsText(file);
});

document.getElementById('pasteBtn').addEventListener('click', async () => {
  const pasteText = document.getElementById('pasteInput').value.trim();
  if (!pasteText) {
    showImportStatus('Please paste thread record JSON', 'error');
    return;
  }
  
  try {
    const threadRecord = JSON.parse(pasteText);
    await importThreadRecord(threadRecord);
    // Clear textarea on success
    document.getElementById('pasteInput').value = '';
  } catch (error) {
    showImportStatus(`Error parsing JSON: ${error.message}`, 'error');
  }
});

async function importThreadRecord(threadRecord) {
  // Validate thread record structure
  if (!threadRecord.turns || !Array.isArray(threadRecord.turns)) {
    showImportStatus('Invalid thread record: missing turns array', 'error');
    return;
  }
  
  showImportStatus('Importing thread into DOM...', 'success');
  
  try {
    const tab = await getActiveTab();
    
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (record) => {
        if (!window.DOMThreadManager) {
          throw new Error('DOM Thread Manager not loaded. Refresh page and try again.');
        }
        return window.DOMThreadManager.importThread(record);
      },
      args: [threadRecord]
    });
    
    if (results[0]?.result) {
      const result = results[0].result;
      showImportStatus(
        result.message + (result.stored ? ' Thread stored for page refresh.' : ''),
        'success'
      );
      updateStatus(`Imported ${result.imported} turns`);
      
      // Show refresh instruction
      if (result.stored) {
        showImportStatus(
          '✅ Thread imported and stored. Refresh page (F5) to integrate with Claude session.',
          'success'
        );
      }
      
      // Auto-extract to show imported thread
      setTimeout(() => {
        document.getElementById('extractBtn').click();
      }, 500);
    } else {
      throw new Error('Failed to import thread');
    }
  } catch (error) {
    showImportStatus(`Import failed: ${error.message}`, 'error');
    console.error('Import error:', error);
  }
}

function showImportStatus(message, type) {
  const statusEl = document.getElementById('importStatus');
  statusEl.textContent = message;
  statusEl.className = `import-status ${type}`;
  statusEl.style.display = 'block';
  
  // Auto-hide success messages after 3 seconds
  if (type === 'success') {
    setTimeout(() => {
      statusEl.style.display = 'none';
    }, 3000);
  }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  updateStatus('Ready - Click "Extract Thread" to begin');
});

