# DOM Thread Manager - Setup Guide

## Installation

1. **Load Extension in Chrome/Edge:**
   - Open `chrome://extensions/` (or `edge://extensions/`)
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `DOM-thread-manager` folder

2. **Verify Installation:**
   - Extension icon should appear in toolbar
   - No errors in extension console

## Usage

### Step 1: Extract Thread
1. Open GPT/Claude/etc. in browser
2. Navigate to a conversation with multiple turns
3. Click extension icon in toolbar
4. Click "Extract Thread" button
5. Thread information displays:
   - Surface (gpt/claude/etc.)
   - Thread ID
   - Turn count

### Step 2: View Thread
- Thread turns display in list
- Each turn shows: role (user/assistant), order number, text preview
- Scroll to see all turns

### Step 3: Export to File
1. Click "Export to File" button
2. File downloads as JSON:
   - `thread_record_{surface}_{thread_id}_{timestamp}.json`
3. Contains complete thread data (all turns with text and HTML)

### Step 4: Select Truncation Point
1. In "Truncate Thread" section
2. Enter number of turns to **keep** (e.g., "10" = keep last 10 turns)
3. Preview shows how many turns will be removed

### Step 5: Remove Older Turns
1. Click "Remove Older Turns" button
2. Confirm in dialog
3. Older turns fade out and are removed from DOM
4. **AI UI remains functional** - chat continues normally
5. Thread is re-extracted automatically to show new state

## Features

✅ **View Thread** - See all turns currently in DOM  
✅ **Export** - Save complete thread record to local file  
✅ **Select Truncation Point** - Choose how many turns to keep  
✅ **Remove Turns** - Silently remove older turns from DOM  
✅ **Silent Operation** - AI UI unaware of truncation  

## Technical Notes

- **DOM Removal:** Uses fade-out animation then removes nodes
- **Thread ID:** Stored in sessionStorage, persists per tab
- **Surface Detection:** Auto-detects from URL (gpt/claude/perplexity)
- **Data Preservation:** All removed turns saved in exported file

## Troubleshooting

**"DOM Thread Manager not loaded" error:**
- Refresh the page (F5)
- Click extension icon again

**No turns found:**
- Ensure you're on a chat page (not homepage)
- Check browser console for selector errors
- May need to adjust selectors in `config.json`

**Truncation doesn't work:**
- Check browser console for errors
- Verify turns are actually in DOM (use browser DevTools)
- Some UI frameworks may need different removal approach

