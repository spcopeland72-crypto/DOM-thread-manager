# Import Workflow - Complete Integration

## Intended Workflow

1. **Open Chrome tab** → Navigate to claude.ai
2. **Instantiate Claude session** → Fresh conversation starts
3. **Upload thread record** → Import saved thread
4. **Hard reset tab** → Refresh page (F5)
5. **Claude session live** → Claude sees imported thread as real conversation
6. **Interact a few turns** → Test that Claude recognizes the imported thread
7. **Test truncation** → Remove old turns, verify Claude still works

---

## How It Works

### Step 1: Import Thread Record

**User Action:**
- Click extension icon
- Upload JSON file or paste thread record
- Click "Import from Paste"

**What Happens:**
1. Thread record validated
2. Stored in extension storage (persists across refresh)
3. DOM reconstructed with all turns
4. Thread ID updated to match imported record
5. Import flag set (tells extension to inject on next page load)

### Step 2: Hard Reset (Page Refresh)

**User Action:**
- Press F5 or refresh button

**What Happens:**
1. Extension content script loads
2. Checks for imported thread flag
3. Finds stored thread record
4. Waits for page to be ready (2 second delay)
5. Injects thread into DOM
6. Attempts to inject into Claude's conversation state

### Step 3: Claude Integration

**What Extension Does:**
1. Recreates all turns in DOM (visible messages)
2. Tries to inject into Claude's internal state:
   - Checks localStorage for conversation storage
   - Tries to merge messages into Claude's conversation array
   - Sets data attributes on container
   - Dispatches custom event

**Result:**
- Claude sees imported messages as part of its conversation
- User can interact normally
- Claude has full context from imported thread

### Step 4: Test Interaction

**User Action:**
- Send a few messages to Claude
- Verify Claude references imported thread content

**Expected:**
- Claude responds with context from imported thread
- Claude treats imported messages as real conversation history

### Step 5: Test Truncation

**User Action:**
- Extract thread (should show imported + new turns)
- Select truncation point
- Remove older turns

**Expected:**
- Older turns removed from DOM
- Claude session remains functional
- Can continue conversation normally

---

## Technical Implementation

### Storage Strategy

**Extension Storage (chrome.storage.local):**
- Persists across page refresh
- Stores: `aiis_imported_thread` (full thread record)
- Stores: `aiis_thread_imported` (flag: true/false)

**Session Storage:**
- Fast access for current session
- Mirrors extension storage
- Cleared on tab close

### Injection Strategy

**On Page Load:**
```javascript
1. Check chrome.storage.local for aiis_thread_imported flag
2. If true, get aiis_imported_thread
3. Wait 2 seconds (page ready)
4. Inject thread into DOM
5. Try to inject into Claude's state
6. Clear import flag (so it doesn't inject again)
```

**Claude State Injection:**
- Tries multiple strategies:
  1. localStorage conversation storage
  2. sessionStorage conversation storage
  3. DOM data attributes
  4. Custom events

### DOM Reconstruction

**Uses Stored HTML:**
- If thread record has `html` field → Use it directly
- Preserves exact structure and styling

**Creates New Nodes:**
- If no HTML → Create nodes matching surface structure
- Adds proper attributes/classes
- Matches real message appearance

---

## Usage Instructions

### Complete Workflow

1. **Export Thread** (from original session)
   - Extract thread
   - Export to file
   - Save: `thread_record_claude_abc123.json`

2. **Open Fresh Tab**
   - Navigate to `claude.ai`
   - Wait for page to load

3. **Import Thread**
   - Click extension icon
   - Upload JSON file (or paste)
   - See: "Thread imported and stored. Refresh page..."

4. **Hard Reset**
   - Press **F5** (refresh page)
   - Wait for page to reload

5. **Verify Integration**
   - Check that imported messages appear in chat
   - Send test message to Claude
   - Verify Claude references imported context

6. **Test Truncation**
   - Extract thread (should show imported + any new turns)
   - Select "keep last 10 turns"
   - Remove older turns
   - Verify Claude still works

7. **Continue Conversation**
   - Send more messages
   - Verify full functionality

---

## Troubleshooting

**Imported thread doesn't appear after refresh:**
- Check browser console for errors
- Verify extension storage has thread record
- Check if content script loaded

**Claude doesn't see imported messages:**
- May need to adjust Claude state injection
- Check Claude's actual storage keys (inspect localStorage)
- May need surface-specific injection strategy

**Truncation breaks Claude:**
- Verify truncation only removes DOM nodes
- Check if Claude's state needs updating
- May need to sync truncation with Claude's state

---

## Status

✅ **Import & Storage** - Implemented  
✅ **Page Load Injection** - Implemented  
⚠️ **Claude State Integration** - May need adjustment based on Claude's actual storage  
✅ **Truncation Testing** - Ready to test  

**Next:** Test on actual Claude.ai page and adjust injection strategy as needed.

