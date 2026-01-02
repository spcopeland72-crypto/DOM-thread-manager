# Implementation Approach - DOM Thread Manager v0.1

## First Release Goals

As requested, the first release provides **manual control** over thread truncation:

1. ✅ **View thread record** - See all turns currently in DOM
2. ✅ **Export to local file** - Copy thread to JSON file
3. ✅ **Select truncation point** - Choose arbitrary point in thread
4. ✅ **Remove older turns** - Delete everything before selected point
5. ✅ **Silent operation** - AI UI remains unaware

---

## Architecture

### Content Script (`inspector.js`)
- Runs in **page context** (can access DOM directly)
- Exposes `window.DOMThreadManager` API:
  - `extractThread()` - Get all turns from DOM
  - `removeTurnsBefore(beforeOrder)` - Remove turns before order index

### Popup UI (`popup.html/js/css`)
- User interface for manual control
- Displays thread information
- Shows list of turns
- Export button (downloads JSON)
- Truncation controls (select keep count, remove older)

### Key Features
- **Silent DOM Removal**: Uses fade-out animation then removes nodes
- **No UI Breakage**: Removes nodes carefully to avoid React/Vue conflicts
- **Session Tracking**: Thread ID stored in sessionStorage
- **Surface Detection**: Auto-detects GPT/Claude/Perplexity from URL

---

## How It Works

### 1. Extract Thread
```
User clicks "Extract Thread"
  → Popup sends message to content script
  → Content script queries DOM for all message nodes
  → Extracts: role, text, HTML, order
  → Returns thread record to popup
  → Popup displays thread info and turn list
```

### 2. Export Thread
```
User clicks "Export to File"
  → Popup creates JSON from thread record
  → Uses chrome.downloads API
  → File downloads: thread_record_{surface}_{id}_{timestamp}.json
  → Contains all turns with full data
```

### 3. Truncate Thread
```
User enters "keep last 10 turns"
  → Popup calculates: removeBefore = total - 10
  → Sends removeBefore order index to content script
  → Content script extracts turns again (fresh DOM state)
  → Filters: turns where order < removeBefore
  → Removes each turn's DOM node with fade-out
  → Returns removal count
  → Popup shows success, re-extracts to show new state
```

---

## Implementation Details

### DOM Extraction Strategy
1. **Query selectors** - Use surface-specific selectors from config
2. **Remove duplicates** - Ensure unique nodes
3. **Preserve order** - Maintain chronological order (oldest first)
4. **Track nodes** - Store DOM node reference for removal

### Removal Strategy
1. **Fade-out animation** - Visual feedback (opacity 0)
2. **Height collapse** - Smooth animation
3. **Delayed removal** - Remove after animation completes
4. **No state mutation** - Just DOM removal, no framework state changes

### Silent Operation
- **No event dispatch** - Doesn't trigger framework events
- **Direct removal** - Removes nodes directly from DOM
- **No re-render** - Framework doesn't know nodes were removed
- **UI continues** - Chat UI remains functional

---

## File Structure

```
DOM-thread-manager/
├── manifest.json              # Extension manifest
├── config.json                # Model presets + selectors
├── content-scripts/
│   └── inspector.js          # DOM inspection (page context)
├── popup/
│   ├── popup.html            # UI markup
│   ├── popup.css             # Styles
│   └── popup.js              # UI logic
├── types/
│   └── index.ts              # TypeScript types
├── utils/
│   ├── dom-extraction.ts     # DOM → Turn conversion
│   ├── dom-removal.ts        # Silent DOM removal
│   ├── file-export.ts        # Export utilities
│   ├── session.ts            # Thread ID management
│   ├── surface-detection.ts  # Surface detection
│   └── uuid.ts               # UUID generation
└── icons/                     # Extension icons
```

---

## Next Steps

### Testing Required:
1. Load extension in Chrome/Edge
2. Test on actual GPT/Claude pages
3. Verify selectors work with real DOM
4. Test truncation on long threads
5. Verify UI remains functional after truncation

### Selector Adjustments:
- May need to update selectors based on actual page structure
- Test with browser DevTools to find correct selectors
- Update `config.json` as needed

### Future Enhancements (v0.2+):
- Automatic truncation (based on turn window presets)
- AIIS backend integration (POST to thread_data_core)
- Restore functionality (rebuild DOM from saved thread)
- Multi-tab coordination

---

## Status: ✅ Ready for Testing

All core functionality implemented. Ready to:
1. Load extension
2. Test on real chat pages
3. Adjust selectors as needed
4. Validate silent operation

