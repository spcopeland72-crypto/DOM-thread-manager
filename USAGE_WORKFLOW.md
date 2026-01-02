# Complete Usage Workflow

## Your Intended Workflow

> "Open chrome tab, instantiate claude.ai session, upload thread record, hard reset tab, claude session live and integrated with uploaded thread record, I interact a few turns and test session views uploaded thread record as local 'real' thread. Truncate thread and interact with claude session to verify no impairment of function"

---

## Step-by-Step Instructions

### Step 1: Open Fresh Claude Session

1. Open Chrome browser
2. Navigate to `https://claude.ai`
3. Wait for page to load completely
4. (Optional) Start a new conversation or use existing tab

**Result:** Fresh Claude session ready

---

### Step 2: Upload Thread Record

1. **Click extension icon** in Chrome toolbar
2. Scroll to **"Import Thread"** section
3. **Option A - Upload File:**
   - Click "Upload JSON File"
   - Select your exported thread record JSON file
   - File automatically loads
4. **Option B - Paste:**
   - Copy thread record JSON to clipboard
   - Paste into textarea
   - Click "Import from Paste"

**What Happens:**
- Thread record validated
- Stored in extension storage (persists across refresh)
- DOM reconstructed with all imported turns
- Status shows: "Thread imported and stored. Refresh page..."

**Result:** Thread imported into DOM, stored for page refresh

---

### Step 3: Hard Reset Tab

1. **Press F5** (or click refresh button)
2. Wait for page to reload completely
3. Extension automatically detects imported thread
4. Waits 2 seconds for Claude UI to initialize
5. Injects thread into DOM
6. Attempts to inject into Claude's conversation state

**What Extension Does:**
- Checks `chrome.storage.local` for imported thread
- Finds stored thread record
- Recreates all turns in DOM
- Tries to inject into Claude's internal state
- Clears import flag (so it doesn't inject again)

**Result:** Imported thread appears in chat, Claude may see it as conversation history

---

### Step 4: Verify Integration

1. **Check Chat UI:**
   - All imported messages should be visible
   - Messages appear in chronological order
   - Styling matches Claude's normal messages

2. **Test Claude Recognition:**
   - Send a message referencing imported thread content
   - Example: "What did I say about [topic from imported thread]?"
   - Claude should reference imported context

3. **Verify Session State:**
   - Claude should treat imported messages as real conversation
   - Full context available for responses

**Result:** Claude sees imported thread as local 'real' thread

---

### Step 5: Interact a Few Turns

1. **Send 2-3 messages** to Claude
2. **Verify responses** reference imported thread context
3. **Check that** Claude maintains full conversation history
4. **Confirm** imported + new messages all visible

**Result:** Normal interaction, Claude has full context

---

### Step 6: Test Truncation

1. **Click extension icon**
2. **Click "Extract Thread"**
   - Should show: imported turns + new turns
   - Total turn count displayed
3. **View turns list** - See all turns (imported + new)
4. **Select truncation point:**
   - Enter "keep last 10 turns" (or desired number)
   - Preview shows how many will be removed
5. **Click "Remove Older Turns"**
   - Confirm in dialog
   - Older turns fade out and disappear
6. **Verify Claude still works:**
   - Send a test message
   - Claude should respond normally
   - No errors or broken UI

**Result:** Truncation successful, Claude session functional

---

### Step 7: Continue Conversation

1. **Send more messages** to Claude
2. **Verify full functionality:**
   - Responses are coherent
   - Context maintained (from remaining turns)
   - No UI breakage
   - No console errors

**Result:** Complete workflow validated

---

## Expected Behavior

### After Import & Refresh:
- ✅ Imported messages visible in chat
- ✅ Messages in correct order
- ✅ Claude may reference imported context
- ✅ Can send new messages
- ✅ Full conversation history available

### After Truncation:
- ✅ Older turns removed from DOM
- ✅ Remaining turns still visible
- ✅ Claude session still functional
- ✅ Can continue conversation
- ✅ No UI errors or breakage

---

## Troubleshooting

### Imported thread doesn't appear after refresh:
- Check browser console for errors
- Verify extension storage has thread record
- Check if content script loaded (look for console logs)
- Try increasing wait time in code (currently 2 seconds)

### Claude doesn't recognize imported messages:
- Claude's state injection may need adjustment
- Check Claude's actual storage keys (inspect localStorage)
- May need to inspect Claude's conversation state structure
- Extension tries multiple injection strategies

### Truncation breaks Claude:
- Verify truncation only removes DOM nodes
- Check if Claude's state needs syncing
- May need to update Claude's conversation state after truncation
- Test with smaller truncation first

---

## Technical Details

### Storage Location:
- **Extension Storage:** `chrome.storage.local`
  - Key: `aiis_imported_thread` (full thread record)
  - Key: `aiis_thread_imported` (flag: true/false)
- **Session Storage:** Fast access mirror
  - Key: `aiis_imported_thread` (JSON string)
  - Key: `aiis_thread_imported` (string: "true")

### Injection Timing:
- Content script loads on page load
- Checks for imported thread immediately
- Waits 2 seconds for Claude UI to initialize
- Injects thread into DOM
- Attempts Claude state injection

### Claude State Injection:
Extension tries multiple strategies:
1. localStorage conversation storage
2. sessionStorage conversation storage  
3. DOM data attributes
4. Custom events

May need adjustment based on Claude's actual implementation.

---

## Status

✅ **Import & Storage** - Implemented  
✅ **Page Load Detection** - Implemented  
✅ **DOM Reconstruction** - Implemented  
⚠️ **Claude State Integration** - May need adjustment  
✅ **Truncation** - Ready to test  

**Ready for testing on actual Claude.ai page!**

