import { apiRequest, getConfig, hostOf, resolveSyncedCollection } from "./lib/config.js";

const ROOT_IDS = new Set(["0", "1", "2", "3"]);

/** Folder path of a bookmark relative to the browser's root folders, e.g. ["Portfolio", "UI-UX-Design"]. */
async function relativeFolderPath(parentId) {
  const parts = [];
  let id = parentId;
  while (id && !ROOT_IDS.has(id)) {
    let node;
    try {
      [node] = await chrome.bookmarks.get(id);
    } catch {
      break;
    }
    if (!node) break;
    if (node.title) parts.unshift(node.title);
    id = node.parentId;
  }
  return parts;
}

/**
 * A bookmark syncs when its folder path starts with `autoSyncFolder` (e.g. "Portfolio" or
 * "Portfolio/UI-UX-Design"). A deeper sub-folder becomes the collection; otherwise the
 * configured default collection is used.
 */
async function resolveTarget(parentId, config) {
  const path = await relativeFolderPath(parentId);
  const collection = resolveSyncedCollection(
    path,
    config.autoSyncFolder,
    config.defaultCollection
  );
  return collection ? { collection } : null;
}

async function setBadge(text, color) {
  await chrome.action.setBadgeText({ text });
  if (color) await chrome.action.setBadgeBackgroundColor({ color });
}

chrome.bookmarks.onCreated.addListener(async (_id, bookmark) => {
  if (!bookmark.url || !/^https?:\/\//i.test(bookmark.url)) return;

  const config = await getConfig();
  if (!config.apiToken) return;

  const target = await resolveTarget(bookmark.parentId, config);
  if (!target) return;

  await setBadge("");
  const record = {
    url: bookmark.url,
    title: bookmark.title?.trim() || hostOf(bookmark.url),
    collection: target.collection,
    at: Date.now(),
  };

  try {
    const data = await apiRequest("/api/links/ingest", {
      method: "POST",
      body: JSON.stringify({
        title: record.title,
        metadata: {
          url: record.url,
          collection: target.collection,
          source: "bookmark",
        },
      }),
    });
    await chrome.storage.local.set({
      lastSave: {
        ...record,
        collection: data.collection?.title || target.collection,
        ok: true,
        duplicate: Boolean(data.duplicate && !data.updated),
      },
    });
    await setBadge("✓", "#8EA582");
  } catch (error) {
    await chrome.storage.local.set({
      lastSave: { ...record, ok: false, error: error.message || "Save failed." },
    });
    await setBadge("!", "#B4553A");
  }
});
