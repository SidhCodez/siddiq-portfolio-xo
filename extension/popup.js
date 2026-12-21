import {
  apiRequest,
  fetchAndCacheCollections,
  getCachedCollections,
  getConfig,
  getLastSelectedCollection,
  setLastSelectedCollection,
} from "./lib/config.js";

const NEW_COLLECTION_VALUE = "__new_collection__";
const $ = (id) => document.getElementById(id);
let config;
let currentLink = null;

function setStatus(element, text, tone = "") {
  element.textContent = text;
  element.className = `status${tone ? ` status--${tone}` : ""}`;
}

function setSyncState(text, tone = "", spinning = false) {
  const pill = $("syncState");
  pill.textContent = text;
  pill.className = `sync-pill${tone ? ` sync-pill--${tone}` : ""}`;
  $("refreshCollections").classList.toggle("is-spinning", spinning);
}

function linkTo(element, text, base) {
  element.textContent = text;
  const link = document.createElement("a");
  link.href = `${base}/links`;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View /links ↗";
  element.append(" · ", link);
}

function selectedCollectionName() {
  const value = $("collection").value;
  if (value === NEW_COLLECTION_VALUE) {
    return $("newCollection").value.trim() || config.defaultCollection;
  }
  return value || config.defaultCollection;
}

function toggleNewCollectionField() {
  const isNew = $("collection").value === NEW_COLLECTION_VALUE;
  $("newCollectionWrap").hidden = !isNew;
  if (isNew) $("newCollection").focus();
}

function renderCollectionOptions(items, preferredName) {
  const select = $("collection");
  const current = select.value && select.value !== NEW_COLLECTION_VALUE ? select.value : "";
  const target = preferredName || current || config.defaultCollection;

  select.replaceChildren();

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
    select.append(option);
  }

  if (config.defaultCollection && !seen.has(config.defaultCollection.toLowerCase())) {
    const option = document.createElement("option");
    option.value = config.defaultCollection;
    option.textContent = `${config.defaultCollection} (new)`;
    select.append(option);
    seen.add(config.defaultCollection.toLowerCase());
  }

  const sep = document.createElement("option");
  sep.value = NEW_COLLECTION_VALUE;
  sep.textContent = "+ New collection…";
  select.append(sep);

  const match = Array.from(select.options).find(
    (opt) => opt.value !== NEW_COLLECTION_VALUE && opt.value.toLowerCase() === target.toLowerCase()
  );
  select.value = match ? match.value : select.options[0]?.value || NEW_COLLECTION_VALUE;
  toggleNewCollectionField();
}

async function loadCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url || !/^https?:\/\//i.test(tab.url)) {
    $("pageTitle").textContent = "This tab can't be saved";
    $("pageHost").textContent = "Open an http(s) page, or bookmark one.";
    $("save").disabled = true;
    return;
  }

  const host = new URL(tab.url).hostname;
  currentLink = { url: tab.url, title: tab.title?.trim() || host.replace(/^www\./, "") };
  $("pageTitle").textContent = currentLink.title;
  $("pageHost").textContent = host.replace(/^www\./, "");
  $("title").value = currentLink.title;

  const favicon = $("favicon");
  favicon.src = `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(host)}`;
  favicon.hidden = false;
}

async function loadCollections(preferredName, showCachedFirst = true) {
  const preferred = preferredName || (await getLastSelectedCollection()) || config.defaultCollection;
  const cached = await getCachedCollections();

  if (showCachedFirst) {
    renderCollectionOptions(cached.items, preferred);
  }

  setSyncState("Syncing…", "", true);
  $("refreshCollections").disabled = true;

  try {
    const { items } = await fetchAndCacheCollections();
    renderCollectionOptions(items, preferred);
    setSyncState(`Live · ${items.length}`, "ok", false);
  } catch (error) {
    if (!cached.items.length) {
      renderCollectionOptions([], preferred);
    }
    setSyncState("Offline", "error", false);
    const status = $("status");
    if (!status.classList.contains("status--ok")) {
      setStatus(
        status,
        `Could not sync collections: ${error.message || "Check URL & token in Settings."}`,
        "error"
      );
    }
  } finally {
    $("refreshCollections").disabled = false;
  }
}

async function renderLastSave() {
  const { lastSave } = await chrome.storage.local.get("lastSave");
  if (!lastSave) return;
  const footer = $("last");
  footer.hidden = false;
  footer.classList.toggle("last--error", !lastSave.ok);
  const label = !lastSave.ok
    ? "failed"
    : lastSave.duplicate
      ? "already saved"
      : `saved${lastSave.collection ? ` → ${lastSave.collection}` : ""}`;
  $("lastText").textContent = `${lastSave.title || lastSave.url} · ${label}`;
  $("lastText").title = lastSave.ok ? lastSave.url : lastSave.error || "Save failed.";
}

async function onSubmitSave() {
  if (!currentLink) return;
  const button = $("save");
  const label = $("saveLabel");
  const status = $("status");
  const targetCollection = selectedCollectionName();

  if ($("collection").value === NEW_COLLECTION_VALUE && !$("newCollection").value.trim()) {
    setStatus(status, "Enter a name for the new collection.", "error");
    $("newCollection").focus();
    return;
  }

  button.disabled = true;
  label.textContent = "Saving…";
  setStatus(status, "");

  try {
    const note = $("note").value.trim();
    const editedTitle = $("title").value.trim() || currentLink.title;
    const data = await apiRequest("/api/links/ingest", {
      method: "POST",
      body: JSON.stringify({
        title: editedTitle,
        ...(note ? { markdown: note } : {}),
        metadata: {
          url: currentLink.url,
          collection: targetCollection,
          source: "popup",
        },
      }),
    });
    const collection = data.collection?.title || targetCollection;
    await setLastSelectedCollection(collection);
    label.textContent = data.duplicate
      ? data.updated
        ? "Updated"
        : "Already saved"
      : "Saved";
    linkTo(
      status,
      data.duplicate && !data.updated
        ? `Already in ${collection}`
        : `Saved to ${collection}`,
      config.apiBaseUrl
    );
    status.classList.add("status--ok");
    // Refresh live counts immediately so the dropdown stays in sync.
    void loadCollections(collection, false);
  } catch (error) {
    button.disabled = false;
    label.textContent = "Save to Links";
    setStatus(status, error.message || "Save failed.", "error");
  }
}

function openSettings() {
  void chrome.runtime.openOptionsPage();
}

$("openSettings").addEventListener("click", openSettings);
$("openOptions").addEventListener("click", openSettings);
$("collection").addEventListener("change", () => {
  toggleNewCollectionField();
  const value = $("collection").value;
  if (value && value !== NEW_COLLECTION_VALUE) {
    void setLastSelectedCollection(value);
  }
});
$("refreshCollections").addEventListener("click", () => {
  const current =
    $("collection").value !== NEW_COLLECTION_VALUE ? $("collection").value : undefined;
  setStatus($("status"), "");
  void loadCollections(current, false);
});
$("save").addEventListener("click", onSubmitSave);
$("title").addEventListener("input", () => {
  if (!currentLink) return;
  $("pageTitle").textContent = $("title").value.trim() || currentLink.title;
});
$("title").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    if (!$("save").disabled) onSubmitSave();
  }
});
$("note").addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    if (!$("save").disabled) onSubmitSave();
  }
});

config = await getConfig();
await renderLastSave();
chrome.action.setBadgeText({ text: "" });

if (!config.apiToken) {
  $("connectView").hidden = false;
  $("saveView").hidden = true;
} else {
  await Promise.all([loadCurrentTab(), loadCollections()]);
}
