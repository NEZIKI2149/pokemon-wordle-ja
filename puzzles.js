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
