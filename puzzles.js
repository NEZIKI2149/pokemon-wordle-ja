import {generationWords} from "./words.js?v=3";

export const generations = Object.keys(generationWords).map(Number);

export function createPuzzle(selected) {
  const included = generations.filter(gen => selected.includes(gen));
  if (!included.length) throw new Error("世代を1つ以上選んでください。");
  const candidates = included.flatMap(gen => generationWords[gen]);
  const id = included.join("-");
  const first = included[0], last = included.at(-1);
  const range = included.length > 1 && last - first + 1 === included.length
    ? first + "〜" + last : included.join("・");
  // Keep the original 1–6 schedule. Other pools also cycle through every name once.
  const order = [...candidates];
  let seed = 5791;
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    included, id, candidates, label: "第" + range + "世代",
    dailyAnswer(day) {
      const dayNumber = Math.floor(Date.parse(day) / 86400000);
      return order[dayNumber % order.length];
    }
  };
}

export function normalizePassphrase(text) {
  return text.trim().normalize("NFC");
}

export async function hashPassphrase(text) {
  const phrase = normalizePassphrase(text);
  if (!phrase) throw new Error("合言葉を入力してください。");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(phrase));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

export function createPassphrasePuzzle(selected, phraseHash) {
  const scope = createPuzzle(selected);
  // FNV-1a over ASCII mixes the generation set into the phrase's SHA-256.
  // Keep this seed format and the candidate ordering stable across releases.
  const seed = "pw-ja-passphrase-v1/" + scope.id + "/" + phraseHash;
  let hash = 2166136261;
  for (const ch of seed) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  const index = (hash >>> 0) % scope.candidates.length;
  return {...scope, answer: scope.candidates[index]};
}
