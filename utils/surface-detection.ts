/**
 * Surface detection and selector management
 */

import { Config, SelectorConfig } from '../types';

let configCache: Config | null = null;

/**
 * Load configuration
 */
export function loadConfig(): Config {
  if (configCache) return configCache;
  
  // In extension context, fetch from config.json
  // For now, inline config (will be loaded from file in production)
  configCache = {
    model_presets: {
      gpt: { turn_window: 18 },
      claude: { turn_window: 28 },
      perplexity: { turn_window: 12 }
    },
    surfaces: {
      "chat.openai.com": "gpt",
      "claude.ai": "claude",
      "www.perplexity.ai": "perplexity"
    },
    selectors: {
      gpt: {
        container: "main",
        messages: "[data-message-author-role]",
        userMessage: "[data-message-author-role='user']",
        assistantMessage: "[data-message-author-role='assistant']"
      },
      claude: {
        container: "[data-testid='conversation-turn']",
        messages: "[data-testid='conversation-turn']",
        userMessage: "[data-testid='conversation-turn']:has(.font-semibold)",
        assistantMessage: "[data-testid='conversation-turn']:not(:has(.font-semibold))"
      },
      perplexity: {
        container: ".conversation-container",
        messages: ".message",
        userMessage: ".message.user",
        assistantMessage: ".message.assistant"
      }
    }
  };
  
  return configCache;
}

/**
 * Detect active surface from hostname
 */
export function detectSurface(): string | null {
  const hostname = window.location.hostname;
  const config = loadConfig();
  
  // Try exact match first
  if (config.surfaces[hostname]) {
    return config.surfaces[hostname];
  }
  
  // Try partial match (for subdomains)
  for (const [pattern, surface] of Object.entries(config.surfaces)) {
    const cleanPattern = pattern.replace(/^www\./, '');
    if (hostname.includes(cleanPattern)) {
      return surface as string;
    }
  }
  
  console.warn(`[DOM Thread Manager] Unknown surface for hostname: ${hostname}`);
  return null;
}

/**
 * Get selector config for surface
 */
export function getSelectorConfig(surface: string): SelectorConfig {
  const config = loadConfig();
  const selectors = config.selectors[surface];
  
  if (!selectors) {
    throw new Error(`[DOM Thread Manager] No selectors configured for surface: ${surface}`);
  }
  
  return selectors;
}

