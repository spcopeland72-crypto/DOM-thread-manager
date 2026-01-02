# DOM Thread Manager - Feature List

## Version 0.1.0 Features

### Core Features

#### 1. Thread Extraction
- **View Thread Record** - Extract all turns currently in DOM
- **Turn Detection** - Identifies user/assistant messages
- **Order Preservation** - Maintains chronological order
- **Surface Detection** - Auto-detects GPT/Claude/Perplexity

#### 2. Thread Export
- **Export to File** - Download thread record as JSON
- **Complete Data** - Includes all turns with text and HTML
- **Filename Format** - `thread_record_{surface}_{thread_id}_{timestamp}.json`

#### 3. Thread Import (NEW)
- **Upload JSON** - Load thread record from file
- **Paste JSON** - Paste thread record from clipboard
- **DOM Reconstruction** - Recreates conversation in DOM
- **Session Copy** - Creates test copy for truncation testing
- **HTML Preservation** - Uses stored HTML if available

#### 4. Thread Truncation
- **Select Point** - Choose arbitrary truncation point
- **Keep Last N** - Specify how many turns to keep
- **Remove Older** - Delete all turns before selected point
- **Silent Removal** - Fade-out animation, no UI breakage

### Technical Features

- **Silent Operation** - AI UI remains unaware of truncation
- **Data Preservation** - All data saved before removal
- **Session Tracking** - Thread ID stored in sessionStorage
- **Surface-Specific** - Different selectors per surface
- **Error Handling** - Graceful failures, no data loss

### UI Features

- **Thread Information** - Surface, Thread ID, Turn Count
- **Turn List View** - Visual list of all turns
- **Import Section** - File upload and paste textarea
- **Truncation Controls** - Input field + remove button
- **Status Messages** - Real-time feedback
- **Export Button** - One-click file download

---

## Use Cases

### Use Case 1: Fix Broken Session
1. Extract thread from broken session
2. Export to file (backup)
3. Import into fresh tab
4. Truncate to keep last 10 turns
5. Continue conversation normally

### Use Case 2: Test Truncation
1. Extract thread from long conversation
2. Export to file
3. Import into test tab
4. Test different truncation points
5. Verify UI remains functional

### Use Case 3: Session Cleanup
1. Extract thread
2. Select truncation point
3. Remove old turns from DOM
4. Continue with lighter DOM

---

## Import Workflow

```
1. Export thread from original session
   → thread_record_claude_abc123_1234567890.json

2. Open fresh chat tab (or same tab)

3. Click extension icon

4. Import thread:
   - Upload: Select JSON file
   - OR Paste: Copy/paste JSON text

5. Thread recreated in DOM
   → All turns visible in chat UI

6. Test truncation:
   - Select "keep last 10 turns"
   - Remove older turns
   - Verify UI still works

7. Continue conversation on imported/truncated thread
```

---

## File Format

### Thread Record JSON Structure

```json
{
  "thread_id": "uuid-v4",
  "surface": "claude",
  "extracted_at": "2026-01-02T12:00:00Z",
  "turn_count": 30,
  "turns": [
    {
      "turn_id": "uuid",
      "thread_id": "uuid",
      "surface": "claude",
      "order": 0,
      "role": "user",
      "text": "Message text...",
      "html": "<div>Full HTML...</div>",
      "created_at": "2026-01-02T11:00:00Z",
      "dom_element_id": "uuid"
    }
  ]
}
```

---

## Status

✅ **Ready for Testing**

All features implemented and ready for use.

