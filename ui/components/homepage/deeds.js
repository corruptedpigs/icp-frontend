// Daily good deeds, keyed by date ("YYYY-MM-DD"). Published ones come from the
// backend (see useGoodDeeds). Local uploads live in this browser's IndexedDB only.
const DB_NAME = "cpigs-good-deeds";
const STORE = "deeds";
const LEGACY_KEY = "cpigs-good-deed"; // single upload kept in localStorage
const pad = (n) => String(n).padStart(2, "0");
export const toKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const fromKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

// Uploads take the place of the published deed for the same day.
export const allDeeds = (published, uploads) => ({ ...published, ...uploads });

// The days that have a deed, oldest first. The backend already leaves out future
// days (in Lisbon time), so they are not filtered by the visitor's clock here.
export const listDays = (deeds) => Object.keys(deeds).sort();

const run = async (mode, action) => {
  const db = await new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const result = action(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
};

export const saveDeed = (key, deed) => run("readwrite", (store) => store.put(deed, key));
export const deleteDeed = (key) => run("readwrite", (store) => store.delete(key));

export const loadDeeds = async (today) => {
  const legacy = window.localStorage.getItem(LEGACY_KEY);
  if (legacy) {
    await saveDeed(today, JSON.parse(legacy));
    window.localStorage.removeItem(LEGACY_KEY);
  }
  const deeds = {};
  await run("readonly", (store) => {
    store.openCursor().onsuccess = (event) => {
      const cursor = event.target.result;
      if (!cursor) return;
      deeds[cursor.key] = cursor.value;
      cursor.continue();
    };
  });
  return deeds;
};
