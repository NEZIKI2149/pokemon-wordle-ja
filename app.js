import {setupKeyboard, finishWord} from "./keyboard.js?v=2";
import {allWords, generationWords} from "./words.js?v=3";
import {generations, createPuzzle} from "./puzzles.js";
import {normalize, judge, japanDay} from "./rules.js?v=2";
const $ = s => document.querySelector(s);
const wordInput = $("#word");
const inputError = $("#input-error");
setupKeyboard(wordInput, $("#keyboard"));
function clearInputError() {
  inputError.textContent = "";
  wordInput.removeAttribute("aria-invalid");
}
wordInput.addEventListener("input", clearInputError);
const names = new Set(allWords);
const officialNames = new Map(allWords.map(name => [normalize(name), name]));
const icons = {exact:"●", near:"▲", miss:"−"};
const colors = {exact:"🟩", near:"🟨", miss:"⬜"};
const labels = {exact:"位置一致", near:"位置違い", miss:"一致なし"};
const markRank = {miss: 0, near: 1, exact: 2};
const letterCells = new Map();
for (const grid of document.querySelectorAll(".kana-grid")) {
  for (const letter of grid.dataset.letters) {
    const cell = document.createElement("span");
    if (letter === " ") {
      cell.setAttribute("aria-hidden", "true");
    } else {
      cell.textContent = letter;
      cell.setAttribute("role", "img");
      letterCells.set(letter, cell);
    }
    grid.append(cell);
  }
}
let assistOpen = false;
let mode = "daily", day, game, puzzle;
const genOptions = $("#gen-options");
const generationGames = {
  1: ["赤・緑", "初代"],
  2: ["金・銀", "金銀"],
  3: ["ルビー・サファイア", "ルビサファ"],
  4: ["ダイヤモンド・パール", "ダイパ"],
  5: ["ブラック・ホワイト", "ブラホワ"],
  6: ["X・Y", "XY"],
  7: ["サン・ムーン", "サンムーン"],
  8: ["ソード・シールド", "剣盾"],
  9: ["スカーレット・バイオレット", "SV"]
};
for (const gen of generations) {
  const label = document.createElement("label");
  const heading = document.createElement("span");
  heading.className = "gen-heading";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.value = String(gen);
  const name = "第" + gen + "世代";
  box.setAttribute("aria-label", name);
  heading.append(box, name);
  const guide = document.createElement("span");
  const [titles, nickname] = generationGames[gen];
  guide.className = "gen-guide";
  guide.id = "gen-guide-" + gen;
  const alias = document.createElement("span");
  alias.className = "gen-alias";
  alias.textContent = "（" + nickname + "）";
  const [firstGame, secondGame] = titles.split("・");
  guide.append(firstGame + "・", document.createElement("wbr"), secondGame, alias);
  box.setAttribute("aria-describedby", guide.id);
  label.append(heading, guide);
  genOptions.append(label);
}
const boxes = [...genOptions.querySelectorAll("input")];
const selectedGenerations = () => boxes.filter(box => box.checked).map(box => Number(box.value));
function updatePicker() {
  const selected = selectedGenerations();
  const count = selected.reduce((sum, gen) => sum + generationWords[gen].length, 0);
  $("#pool-count").textContent = count ? "出題対象 " + count + "匹" : "1つ以上選んでください";
  $("#start").disabled = !count;
  $("#select-all").textContent = selected.length === generations.length ? "すべて解除" : "全世代を選択";
}
function showPicker(selected = []) {
  puzzle = null;
  game = null;
  day = japanDay();
  if ($("#give-up-dialog").open) $("#give-up-dialog").close();
  $("#daily").setAttribute("aria-pressed", mode === "daily");
  $("#practice").setAttribute("aria-pressed", mode === "practice");
  $("#round").hidden = true;
  $("#generation-picker").hidden = false;
  $("#picker-mode").textContent = mode === "daily" ? "日替わり ｜ " + day.replaceAll("-", " / ") : "練習問題";
  $("#generation-picker").dataset.mode = mode;
  for (const box of boxes) box.checked = selected.includes(Number(box.value));
  updatePicker();
}
genOptions.onchange = updatePicker;
$("#select-all").onclick = () => {
  const check = !boxes.every(box => box.checked);
  for (const box of boxes) box.checked = check;
  updatePicker();
};
$("#random-generations").onclick = () => {
  // Each nonempty combination corresponds to one bit mask, starting at 1.
  const mask = 1 + Math.floor(Math.random() * (2 ** boxes.length - 1));
  boxes.forEach((box, index) => {
    box.checked = (mask & (1 << index)) !== 0;
  });
  updatePicker();
};
$("#start").onclick = () => {
  if (refreshDay()) return;
  puzzle = createPuzzle(selectedGenerations());
  $("#generation-picker").hidden = true;
  $("#round").hidden = false;
  load();
  $("#title").focus();
};
$("#change-generations").onclick = () => {
  showPicker(puzzle.included);
  $("#picker-title").focus();
};
const key = () => "pw-ja-v2-" + mode + "-" + puzzle.id;
const unsavedGames = new Map();
function save() {
  const storageKey = key();
  try {
    localStorage.setItem(storageKey, JSON.stringify(game));
    unsavedGames.delete(storageKey);
  } catch {
    unsavedGames.set(storageKey, game);
  }
}
function load(fresh = false) {
  if ($("#give-up-dialog").open) $("#give-up-dialog").close();
  assistOpen = false;
  day = japanDay();
  const dailyAnswer = puzzle.dailyAnswer(day);
  let prior = unsavedGames.get(key());
  let importingLegacy = false;
  if (!prior) {
    try {
      let saved = localStorage.getItem(key());
      if (saved === null && puzzle.id === "1-2-3-4-5-6") {
        saved = localStorage.getItem("pw-ja-v1-" + mode);
        importingLegacy = saved !== null;
      }
      prior = JSON.parse(saved);
    } catch {}
  }
  if (!fresh && prior && puzzle.candidates.includes(prior.answer) && Array.isArray(prior.guesses) &&
      prior.guesses.length <= 10 && prior.guesses.every(n => names.has(n)) &&
      (mode === "practice" || (prior.day === day && prior.answer === dailyAnswer))) {
    game = prior;
    if (importingLegacy) save();
  } else {
    const pool = puzzle.candidates.filter(n => n !== dailyAnswer && n !== prior?.answer);
    game = {day, answer:mode === "daily" ? dailyAnswer : pool[Math.floor(Math.random()*pool.length)], guesses:[]};
    save();
  }
  wordInput.value = "";
  render();
}
const won = () => game.guesses.includes(game.answer);
const gaveUp = () => mode === "practice" && game.gaveUp === true;
const over = () => won() || game.guesses.length >= 10 || gaveUp();
const assistSpent = () => game.assistUsed && game.assistAt !== game.guesses.length;
function remainingAfterGuess(candidates, guess) {
  const pattern = judge(game.answer, guess).join(",");
  return candidates.filter(name => judge(name, guess).join(",") === pattern);
}
function renderReview() {
  const review = $("#review");
  review.hidden = !gaveUp();
  if (review.hidden) return;
  $("#review-answer").textContent = "正解は " + game.answer;
  const history = $("#review-history");
  history.replaceChildren();
  let candidates = puzzle.candidates;
  for (const guess of game.guesses) {
    candidates = remainingAfterGuess(candidates, guess);
    const item = document.createElement("li");
    item.textContent = guess + "　残り" + candidates.length + "匹";
    history.append(item);
  }
  $("#review-count").textContent = game.guesses.length
    ? "判定に合う候補は、全" + puzzle.candidates.length + "匹中 " + candidates.length + "匹でした。"
    : "まだ回答していないので、候補は全" + puzzle.candidates.length + "匹です。";
  $("#review-details").hidden = !game.guesses.length;
  $("#review-details").open = false;
}
function renderSuggestions() {
  const panel = $("#suggestions");
  panel.replaceChildren();
  panel.hidden = !assistOpen || over() || assistSpent();
  const toggle = $("#assist");
  toggle.hidden = over();
  toggle.disabled = Boolean(assistSpent());
  toggle.setAttribute("aria-expanded", String(!panel.hidden));
  if (toggle.disabled) toggle.textContent = "補助 使用済み";
  else if (!panel.hidden) toggle.textContent = "候補を閉じる";
  else toggle.textContent = game.assistUsed ? "候補を見返す" : "補助（残り1回）";
  if (panel.hidden) return;
  const candidates = game.guesses.reduce(remainingAfterGuess, puzzle.candidates);
  const heading = document.createElement("strong");
  heading.textContent = "答えの候補（" + candidates.length + "件）";
  panel.append(heading);
  panel.scrollTop = 0;
  for (const name of candidates) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.onclick = () => {
      wordInput.value = name;
      clearInputError();
      wordInput.focus();
    };
    panel.append(button);
  }
}
$("#assist").onclick = () => {
  if (refreshDay() || over() || assistSpent()) return;
  assistOpen = !assistOpen;
  if (assistOpen && !game.assistUsed) {
    game.assistUsed = true;
    game.assistAt = game.guesses.length;
    save();
  }
  renderSuggestions();
  if (assistOpen) $("#suggestions").scrollIntoView({block:"nearest"});
};

function renderLetterSummary(bestMarks) {
  for (const [letter, cell] of letterCells) {
    const mark = bestMarks.get(letter);
    cell.className = mark || "unused";
    cell.dataset.symbol = icons[mark] || "";
    cell.setAttribute("aria-label", letter + " " + (labels[mark] || "未使用"));
  }
}

function render() {
  clearInputError();
  $("#copy-status").textContent = "";
  renderSuggestions();
  $("#scope-label").textContent = puzzle.label;
  $("#title").textContent = mode === "daily" ? "今日の問題" : "練習問題";
  $("#date").textContent = mode === "daily" ? day.replaceAll("-", " / ") : "ランダム出題";
  $("#count").textContent = game.guesses.length + " / 10 回";
  $("#board").replaceChildren();
  const bestMarks = new Map();
  for (let i = 0; i < 10; i++) {
    const guess = game.guesses[i], row = document.createElement("div");
    row.className = "row" + (!over() && i === game.guesses.length ? " current" : "");
    row.setAttribute("role","listitem");
    const marks = guess ? judge(game.answer,guess) : [];
    row.setAttribute("aria-label", guess ? (i+1)+"回目 "+[...guess].map((c,j)=>c+" "+labels[marks[j]]).join("、") : (i+1)+"行目 空欄");
    for (let j = 0; j < 5; j++) {
      const tile = document.createElement("span");
      tile.className = "tile " + (marks[j] || "");
      tile.setAttribute("aria-hidden","true");
      if (guess) {
        const letter = guess[j], rating = marks[j];
        tile.textContent = letter;
        if (!bestMarks.has(letter) || markRank[rating] > markRank[bestMarks.get(letter)]) {
          bestMarks.set(letter, rating);
        }
        const mark = document.createElement("b");
        mark.textContent = icons[marks[j]];
        tile.append(mark);
      }
      row.append(tile);
    }
    $("#board").append(row);
  }
  renderLetterSummary(bestMarks);
  const lastGuess = game.guesses.at(-1);
  const allMiss = lastGuess && judge(game.answer, lastGuess).every(mark => mark === "miss");
  $("#turn-feedback").textContent = allMiss ? "直前の回答は、正解と共通する文字がありません。" : "";
  $("form").hidden = over();
  $("#give-up").hidden = mode !== "practice" || over();
  renderReview();
  $("#share").hidden = !over();
  $("#next").hidden = mode !== "practice" || !over();
  $("#round-result").textContent = over() && !gaveUp()
    ? (won() ? game.guesses.length + "回で正解！ " : "正解は ") + game.answer
    : "";
}
for (const m of ["daily", "practice"]) {
  $("#" + m).onclick = () => {
    if (mode === m) {
      refreshDay();
      return;
    }
    mode = m;
    showPicker();
  };
}
function refreshDay() {
  if (mode === "daily" && day !== japanDay()) { showPicker(); return true; }
  return false;
}
setInterval(refreshDay,1000);
window.addEventListener("focus",refreshDay);
window.addEventListener("storage", e => {if(puzzle && e.key === key() && !refreshDay()) load();});
wordInput.onkeydown = e => {
  if (e.key === "Enter" && (e.isComposing || e.keyCode === 229)) e.preventDefault();
};
$("form").onsubmit = e => {
  e.preventDefault();
  if (refreshDay() || over()) return;
  const input = normalize(finishWord(wordInput.value));
  const name = officialNames.get(input);
  if (!names.has(name)) {
    inputError.textContent = input.length === 5
      ? "第1〜第9世代のポケモン名を入力してください。"
      : "5文字のポケモン名を入力してください。";
    wordInput.setAttribute("aria-invalid", "true");
    wordInput.focus();
    inputError.scrollIntoView({block: "nearest"});
    return;
  }
  assistOpen = false;
  game.guesses.push(name);
  save();
  wordInput.value = "";
  render();
  if (over()) $("#round-result").focus();
  else {
    wordInput.focus({preventScroll: true});
    $("#board").children[game.guesses.length - 1].scrollIntoView({block: "nearest"});
  }
};
$("#next").onclick = () => {
  load(true);
  $("#title").focus();
};
$("#give-up").onclick = () => {
  if (mode === "practice" && !over()) $("#give-up-dialog").showModal();
};
$("#keep-playing").onclick = () => $("#give-up-dialog").close();
$("#reveal").onclick = () => {
  $("#give-up-dialog").close();
  if (mode !== "practice" || over()) return;
  game.gaveUp = true;
  save();
  render();
  $("#review-answer").focus();
};
$("#help").onclick = () => $("dialog").showModal();
$("#close").onclick = () => $("dialog").close();
$("#share").onclick = async () => {
  const copiedGame = game;
  const title = "ポケモンワードル "+(mode === "daily" ? day : "練習")+" "+puzzle.label+" "+(won()?game.guesses.length:"X")+"/10";
  const rows = game.guesses.map(guess => judge(game.answer, guess).map(mark => colors[mark]).join(""));
  if (game.assistUsed) {
    if (Number.isInteger(game.assistAt) && game.assistAt >= 0 && game.assistAt <= rows.length) {
      rows.splice(game.assistAt, 0, "── 補助ボタンを使用 ──");
    } else {
      rows.push("補助ボタンを使用（タイミングの記録なし）");
    }
  }
  if (gaveUp()) rows.push(game.guesses.length + "回で終了（ギブアップ）");
  const result = [title, ...rows].join("\n");
  try {
    await navigator.clipboard.writeText(result);
    if (game === copiedGame) $("#copy-status").textContent = "結果をコピーしました。";
  } catch {
    if (game === copiedGame) window.prompt("結果をコピーしてください", result);
  }
};
showPicker();
