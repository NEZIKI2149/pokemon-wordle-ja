export function normalize(input) {
  return input.trim().normalize("NFKC")
    .replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96))
    .replace(/z/g, "Z");
}
export function judge(answer, guess) {
  const result = Array(5).fill("miss");
  const remaining = [...answer];
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) {
      result[i] = "exact";
      remaining[i] = null;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === "exact") continue;
    const j = remaining.indexOf(guess[i]);
    if (j >= 0) {
      result[i] = "near";
      remaining[j] = null;
    }
  }
  return result;
}
export function japanDay(now = Date.now()) {
  return new Date(now + 9 * 3600000).toISOString().slice(0, 10);
}
