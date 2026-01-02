# Quick Start Guide

## Installation (1 minute)

1. Open Chrome/Edge browser
2. Go to `chrome://extensions/` (or `edge://extensions/`)
3. Enable "Developer mode" (toggle top-right)
4. Click "Load unpacked"
5. Select the `DOM-thread-manager` folder
6. Extension icon appears in toolbar ✅

## First Use (2 minutes)

1. **Open a chat** (GPT/Claude with 20+ messages)
2. **Click extension icon** in toolbar
3. **Click "Extract Thread"** button
4. See thread info: Surface, Thread ID, Turn Count
5. View list of all turns

## Export Thread (30 seconds)

1. Click **"Export to File"** button
2. File downloads automatically
3. Open JSON file to see complete thread data

## Truncate Thread (1 minute)

1. In "Truncate Thread" section
2. Enter number to keep (e.g., `10`)
3. Click **"Remove Older Turns"**
4. Confirm dialog
5. Older turns fade out and disappear
6. Chat continues normally ✅

---

## What This Does

✅ **Extracts** - Reads all turns from DOM  
✅ **Exports** - Saves to local JSON file  
✅ **Truncates** - Removes old turns from DOM  
✅ **Preserves** - All data saved before removal  
✅ **Silent** - AI UI doesn't notice truncation  

---

## Troubleshooting

**Extension icon doesn't appear:**
- Check extensions page for errors
- Ensure manifest.json is valid

**"DOM Thread Manager not loaded":**
- Refresh the page (F5)
- Click extension icon again

**No turns found:**
- Make sure you're in an actual conversation
- Not on homepage/landing page

