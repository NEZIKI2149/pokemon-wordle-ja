import {toKatakana} from "./vendor/wanakana/esm/index.js";

const kanaMapping = {tcha:"っちゃ", tchi:"っち", tchu:"っちゅ", tche:"っちぇ", tcho:"っちょ"};

function convert(text, composing) {
  return text.replace(/[a-zＡ-Ｚａ-ｚ'＇’－-]+/gi, (run, start) => {
    const romaji = run.normalize("NFKC").toLowerCase().replaceAll("’", "'");
    const kana = toKatakana(romaji, {
      IMEMode: "toKatakana",
      customKanaMapping: kanaMapping
    });
    const stillTyping = composing && start + run.length === text.length;
    return stillTyping ? kana : kana.replace(/n$/, "ン");
  });
}

export function finishWord(text) {
  return convert(text, false);
}

export function setupKeyboard(input, keyboard) {
  const touch = matchMedia("(any-pointer: coarse)");
  function adapt() {
    keyboard.hidden = !touch.matches;
    input.inputMode = touch.matches ? "none" : "text";
  }
  adapt();
  touch.addEventListener("change", adapt);

  function convertInput() {
    const caret = input.selectionStart;
    const left = convert(input.value.slice(0, caret), true);
    const right = input.value.slice(caret);
    if (left + right !== input.value) {
      input.value = left + right;
      input.setSelectionRange(left.length, left.length);
    }
  }

  input.addEventListener("input", event => {
    if (!event.isComposing) convertInput();
  });
  input.addEventListener("compositionend", convertInput);

  for (const keys of ["qwertyuiop", "asdfghjkl", "zxcvbnm⌫", "♂♀2-"]) {
    const row = document.createElement("div");
    row.className = "key-row";
    for (const key of keys) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = key === "-" ? "ー" : key.toUpperCase();
      if (key === "⌫") button.setAttribute("aria-label", "1文字削除");
      if (key === "-") button.setAttribute("aria-label", "長音 ー");
      button.addEventListener("mousedown", event => event.preventDefault());
      button.onclick = () => {
        let start = input.selectionStart;
        const end = input.selectionEnd;
        if (key === "⌫" && start === end) start = Math.max(0, start - 1);
        input.setRangeText(key === "⌫" ? "" : key, start, end, "end");
        input.dispatchEvent(new Event("input", {bubbles: true}));
        input.focus({preventScroll:true});
      };
      row.append(button);
    }
    keyboard.append(row);
  }
}
