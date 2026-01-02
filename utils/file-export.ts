/**
 * File export utilities - Save thread record to local file
 */

import { ThreadRecord } from '../types';

/**
 * Export thread record to downloadable JSON file
 */
export function exportThreadRecord(record: ThreadRecord): void {
  const json = JSON.stringify(record, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const filename = `thread_record_${record.surface}_${record.thread_id.slice(0, 8)}_${Date.now()}.json`;
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  URL.revokeObjectURL(url);
  
  console.log(`[DOM Thread Manager] Exported thread record: ${filename}`);
}

