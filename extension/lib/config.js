export const DEFAULT_CONFIG = {
  apiBaseUrl: "https://sidh.runs-on.dev",
  apiToken: "",
  defaultCollection: "Inbox",
  autoSyncEnabled: true,
  autoSyncFolder: "Portfolio",
};

export async function getConfig() {
  const stored = await chrome.storage.local.get(Object.keys(DEFAULT_CONFIG));
  return {
    ...DEFAULT_CONFIG,
    ...stored,
    apiBaseUrl: (stored.apiBaseUrl || DEFAULT_CONFIG.apiBaseUrl)
      .trim()
      .replace(/\/+$/, ""),
    apiToken: (stored.apiToken || "").trim(),
    defaultCollection:
      (stored.defaultCollection || DEFAULT_CONFIG.defaultCollection).trim() ||
      "Inbox",
    autoSyncFolder:
      (stored.autoSyncFolder || DEFAULT_CONFIG.autoSyncFolder).trim() ||
      "Portfolio",
  };
}

export async function saveConfig(next) {
  await chrome.storage.local.set({
    apiBaseUrl: (next.apiBaseUrl || DEFAULT_CONFIG.apiBaseUrl)
      .trim()
      .replace(/\/+$/, ""),
    apiToken: (next.apiToken || "").trim(),
    defaultCollection:
      (next.defaultCollection || DEFAULT_CONFIG.defaultCollection).trim() ||
      "Inbox",
    autoSyncEnabled: Boolean(next.autoSyncEnabled),
    autoSyncFolder:
      (next.autoSyncFolder || DEFAULT_CONFIG.autoSyncFolder).trim() ||
      "Portfolio",
  });
}

/**
 * Collection name for a bookmark whose folder path (relative to the browser root
 * folders, e.g. ["Portfolio", "UI-UX-Design"]) sits inside `syncFolder`, or null
 * when it is outside. A deeper sub-folder names the collection; the configured
 * folder itself falls back to `defaultCollection`.
 */
export function resolveSyncedCollection(path, syncFolder, defaultCollection) {
  const configured = String(syncFolder || "")
    .split("/")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  if (!configured.length) return null;

  const lower = path.map((part) => part.toLowerCase());
  if (configured.some((part, index) => lower[index] !== part)) return null;

  const deeper = path.slice(configured.length);
  return deeper.length ? deeper[deeper.length - 1] : defaultCollection;
}

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const COLLECTIONS_CACHE_KEY = "cachedPortfolioCollections";
const LAST_COLLECTION_KEY = "lastSelectedCollection";

export async function getCachedCollections() {
  const data = await chrome.storage.local.get(COLLECTIONS_CACHE_KEY);
  const entry = data[COLLECTIONS_CACHE_KEY];
  if (!entry || !Array.isArray(entry.items)) return { items: [], syncedAt: null };
  return { items: entry.items, syncedAt: entry.syncedAt || null };
}

export async function fetchAndCacheCollections() {
  const data = await apiRequest("/api/links/collections");
  const items = Array.isArray(data.collections)
    ? data.collections.filter((c) => c && typeof c.title === "string")
    : [];
  const syncedAt = new Date().toISOString();
  await chrome.storage.local.set({
    [COLLECTIONS_CACHE_KEY]: { items, syncedAt },
  });
  return { items, syncedAt };
}

export async function getLastSelectedCollection() {
  const data = await chrome.storage.local.get(LAST_COLLECTION_KEY);
  return typeof data[LAST_COLLECTION_KEY] === "string"
    ? data[LAST_COLLECTION_KEY]
    : "";
}

export async function setLastSelectedCollection(name) {
  const value = String(name || "").trim();
  if (!value) return;
  await chrome.storage.local.set({ [LAST_COLLECTION_KEY]: value });
}

export async function apiRequest(path, options = {}) {
  const config = await getConfig();
  if (!config.apiToken) {
    throw new Error("Set your Bearer token in extension Options first.");
  }

  const response = await fetch(`${config.apiBaseUrl}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${config.apiToken}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status}).`);
  }
  return data;
}
