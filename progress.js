// Only enumerate this game's keys: other Pages sites can share this storage origin.
const prefix = mode => "pw-ja-v2-" + mode + "-";
const legacyPool = "1-2-3-4-5-6";
const hasLegacyProgress = mode => mode === "daily" || mode === "practice";
export const progressKey = (mode, id) => prefix(mode) + id;
const lastSaved = new Map();
const unsaved = new Map();

function readItem(key) {
  if (unsaved.has(key)) return unsaved.get(key);
  try {
    const text = localStorage.getItem(key);
    if (text === null) lastSaved.delete(key);
    else lastSaved.set(key, text);
    return text;
  } catch {
    return lastSaved.get(key) ?? null;
  }
}

export function readProgress(mode, id) {
  const key = progressKey(mode, id);
  let text = readItem(key);
  let legacy = false;
  try {
    if (text == null && id === legacyPool && hasLegacyProgress(mode)) {
      text = readItem("pw-ja-v1-" + mode);
      legacy = text !== null;
    }
    return {round: JSON.parse(text ?? "null"), legacy};
  } catch {
    return {round: null, legacy: false};
  }
}

export function writeProgress(mode, id, round) {
  const key = progressKey(mode, id);
  const text = JSON.stringify(round);
  unsaved.set(key, text);
  try {
    // If another tab progressed while storage was unavailable, keep this
    // tab's separate round in memory instead of overwriting the saved round.
    if (localStorage.getItem(key) !== (lastSaved.get(key) ?? null)) return;
    localStorage.setItem(key, text);
    lastSaved.set(key, text);
    unsaved.delete(key);
  } catch {
    // Retry on the next change. The unsaved round remains playable.
  }
}

export function inMemoryOnly(mode, id) {
  return unsaved.has(progressKey(mode, id));
}

export function savedPoolIds(mode) {
  const ids = new Set();
  function addKey(key) {
    if (hasLegacyProgress(mode) && key === "pw-ja-v1-" + mode) ids.add(legacyPool);
    if (key?.startsWith(prefix(mode))) ids.add(key.slice(prefix(mode).length));
  }
  for (const key of unsaved.keys()) addKey(key);
  try {
    for (let i = 0; i < localStorage.length; i++) addKey(localStorage.key(i));
  } catch {
    for (const key of lastSaved.keys()) addKey(key);
  }
  return [...ids].filter(id => /^[1-9](?:-[1-9]){0,8}$/.test(id)).sort();
}
