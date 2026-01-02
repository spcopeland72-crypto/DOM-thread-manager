/**
 * Core type definitions for DOM Thread Manager
 */

export interface Turn {
  turn_id: string;
  thread_id: string;
  surface: string;
  order: number;              // Sequential index (0 = oldest)
  role: "user" | "assistant" | "system";
  text: string;               // Plain text content
  html?: string;              // Full innerHTML
  created_at: string;         // ISO 8601 timestamp
  dom_element_id?: string;    // For DOM removal tracking
  dom_node?: HTMLElement;     // Reference to actual DOM node
}

export interface ThreadRecord {
  thread_id: string;
  surface: string;
  extracted_at: string;       // When thread was extracted
  turn_count: number;
  turns: Turn[];
}

export interface SelectorConfig {
  container: string;
  messages: string;
  userMessage?: string;
  assistantMessage?: string;
}

export interface ModelPreset {
  turn_window: number;
}

export interface Config {
  model_presets: Record<string, ModelPreset>;
  surfaces: Record<string, string>;
  selectors: Record<string, SelectorConfig>;
}

