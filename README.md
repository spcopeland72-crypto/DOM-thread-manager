# DOM Thread Manager - Manual Truncation Tool

**Version:** 0.1.0 (First Release)  
**Purpose:** Manual thread inspection, export, and selective DOM truncation

---

## First Release Features

1. ✅ **View Thread Record** - Inspect all turns currently in DOM
2. ✅ **Export to Local File** - Save thread record as JSON
3. ✅ **Import Thread Record** - Upload or paste JSON to recreate conversation in DOM
4. ✅ **Select Truncation Point** - Choose arbitrary point in thread
5. ✅ **Remove Older Turns** - Delete all turns before selected point from DOM
6. ✅ **Silent Operation** - AI UI remains unaware of truncation

---

## Architecture

Browser extension with:
- Content script for DOM inspection
- UI overlay for manual control
- File download functionality
- Selective DOM removal

---

## Usage

### View & Export Thread
1. Open GPT/Claude/etc. in browser
2. Extension detects thread
3. Click extension icon → View thread
4. Export thread record to file

### Import Thread (Testing)
1. Click extension icon
2. In "Import Thread" section:
   - **Option A:** Click "Upload JSON File" → Select exported thread record
   - **Option B:** Paste JSON into textarea → Click "Import from Paste"
3. Thread is recreated in DOM (existing messages cleared)
4. You can now test truncation on imported thread

### Truncate Thread
1. Extract or import thread
2. Select truncation point (e.g., "Keep last 20 turns")
3. Remove older turns from DOM (silent)

---

## Implementation Status

🚧 In Progress

