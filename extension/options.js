import {
  fetchAndCacheCollections,
  getCachedCollections,
  getConfig,
  saveConfig,
} from "./lib/config.js";

const form = document.getElementById("options-form");
const apiBaseUrlInput = document.getElementById("apiBaseUrl");
const apiTokenInput = document.getElementById("apiToken");
const defaultCollectionSelect = document.getElementById("defaultCollection");
const refreshCollectionsBtn = document.getElementById("refreshCollections");
const autoSyncFolderInput = document.getElementById("autoSyncFolder");
const autoSyncEnabledInput = document.getElementById("autoSyncEnabled");
const folderEcho = document.getElementById("folder-echo");
const extensionOriginEl = document.getElementById("extension-origin");
const testBtn = document.getElementById("test-btn");
const statusEl = document.getElementById("status");

function setStatus(message, kind = "") {
  statusEl.classList.remove("status--ok", "status--error");
  if (kind) statusEl.classList.add(`status--${kind}`);
  statusEl.textContent = message;
}

function currentValues() {
  return {
    apiBaseUrl: apiBaseUrlInput.value,
    apiToken: apiTokenInput.value,
    defaultCollection: defaultCollectionSelect.value || "Inbox",
    autoSyncFolder: autoSyncFolderInput.value,
    autoSyncEnabled: autoSyncEnabledInput.checked,
  };
}

function renderCollectionSelect(items, selectedName) {
  const target = selectedName || defaultCollectionSelect.value || "Inbox";
  defaultCollectionSelect.replaceChildren();
  const seen = new Set();

  for (const collection of items) {
    if (!collection?.title) continue;
    const key = collection.title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const option = document.createElement("option");
    option.value = collection.title;
    option.textContent =
      typeof collection.count === "number"
        ? `${collection.title} (${collection.count})`
        : collection.title;
    defaultCollectionSelect.append(option);
  }

  for (const fallback of ["Inbox", target]) {
    if (fallback && !seen.has(fallback.toLowerCase())) {
      const option = document.createElement("option");
      option.value = fallback;
      option.textContent = fallback;
      defaultCollectionSelect.append(option);
      seen.add(fallback.toLowerCase());
    }
  }

  const match = Array.from(defaultCollectionSelect.options).find(
    (opt) => opt.value.toLowerCase() === target.toLowerCase()
  );
  defaultCollectionSelect.value = match ? match.value : "Inbox";
}

async function syncCollectionDropdown(preferredName, silent = false) {
  refreshCollectionsBtn.classList.add("is-spinning");
  refreshCollectionsBtn.disabled = true;
  try {
    const { items } = await fetchAndCacheCollections();
    renderCollectionSelect(items, preferredName);
    if (!silent) {
      setStatus(`Synced ${items.length} collection${items.length === 1 ? "" : "s"} from portfolio.`, "ok");
    }
    return items.length;
  } catch (err) {
    if (!silent) setStatus(err.message || "Could not sync collections.", "error");
    return null;
  } finally {
    refreshCollectionsBtn.classList.remove("is-spinning");
    refreshCollectionsBtn.disabled = false;
  }
}

function updateFolderEcho() {
  folderEcho.textContent = autoSyncFolderInput.value.trim() || "Portfolio";
}

async function init() {
  const config = await getConfig();
  apiBaseUrlInput.value = config.apiBaseUrl;
  apiTokenInput.value = config.apiToken;
  autoSyncFolderInput.value = config.autoSyncFolder;
  autoSyncEnabledInput.checked = config.autoSyncEnabled;
  extensionOriginEl.textContent = `chrome-extension://${chrome.runtime.id}`;
  updateFolderEcho();

  const cached = await getCachedCollections();
  renderCollectionSelect(cached.items, config.defaultCollection);

  if (config.apiToken) {
    await syncCollectionDropdown(config.defaultCollection, true);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await saveConfig(currentValues());
  setStatus("Settings saved locally.", "ok");
});

refreshCollectionsBtn.addEventListener("click", async () => {
  await saveConfig(currentValues());
  await syncCollectionDropdown(defaultCollectionSelect.value, false);
});

autoSyncFolderInput.addEventListener("input", updateFolderEcho);

testBtn.addEventListener("click", async () => {
  await saveConfig(currentValues());
  testBtn.disabled = true;
  setStatus("Testing & syncing collections…");
  try {
    const { items } = await fetchAndCacheCollections();
    renderCollectionSelect(items, defaultCollectionSelect.value);
    setStatus(`Connected — synced ${items.length} collection${items.length === 1 ? "" : "s"}.`, "ok");
  } catch (err) {
    setStatus(err.message || "Connection failed.", "error");
  } finally {
    testBtn.disabled = false;
  }
});

void init();
