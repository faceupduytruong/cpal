let words = [];

document.getElementById("fileInput").addEventListener("change", function (event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!Array.isArray(parsed)) {
        throw new Error("Dữ liệu JSON phải là một mảng (Array).");
      }
      words = parsed;
      alert("✅ Đã tải dữ liệu từ file JSON (" + words.length + " từ)");
    } catch (err) {
      alert("⚠️ File không hợp lệ: " + err.message);
    }
  };
  reader.readAsText(file);
});

// ==============================================================
// 1. TRÒ CHƠI 1: NGHĨA TIẾNG VIỆT (DÙNG CARD + ALERTBOX + CUỘN)
// ==============================================================
let currentUtter = null;
let currentItem = null;
let vnMeaningObserver = null;
let activePaletteIndex = 0;

const WRONG_ANSWER_SPEECH = "Not quite—that's not the right answer. Try picking another word!";

function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;

  let r1 = 0, g1 = 0, b1 = 0;
  if (hue < 60) {
    r1 = c; g1 = x; b1 = 0;
  } else if (hue < 120) {
    r1 = x; g1 = c; b1 = 0;
  } else if (hue < 180) {
    r1 = 0; g1 = c; b1 = x;
  } else if (hue < 240) {
    r1 = 0; g1 = x; b1 = c;
  } else if (hue < 300) {
    r1 = x; g1 = 0; b1 = c;
  } else {
    r1 = c; g1 = 0; b1 = x;
  }

  const toHex = v => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`;
}

// Tạo đủ 256 bộ 3 màu [cánh bọ, vòng tròn, gân lá] khác biệt nhưng hài hòa
const LADYBUG_256_PALETTE = Array.from({ length: 256 }, (_, idx) => {
  // Dùng bước nhảy vàng để các màu liền kề trong 256 màu phong phú từ đỏ -> cam -> vàng -> lục -> lam -> chàm -> tím
  const wingHue = (idx * (360 / 256) + (idx % 4) * 3) % 360;
  const circleHue = (wingHue + 108) % 360;
  const veinHue = (wingHue + 222) % 360;

  const wing = hslToHex(wingHue, 84, 54);
  const circle = hslToHex(circleHue, 78, 84); // Sắc vòng tròn nhạt/sáng hài hòa
  const vein = hslToHex(veinHue, 72, 38);   // Sắc gân lá đậm vừa phải, rõ nét

  return { wing, circle, vein };
});

function buildLadybugSvgDataUrl(palette) {
  const { wing, circle, vein } = palette || LADYBUG_256_PALETTE[0];
  const rawSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400' preserveAspectRatio='none'><defs><g id='ladybug'><path d='M-14,-8 Q-22,-12 -24,-6 M-16,0 Q-25,0 -27,6 M-14,8 Q-22,14 -23,20 M14,-8 Q22,-12 24,-6 M16,0 Q25,0 27,6 M14,8 Q22,14 23,20' stroke='#222' stroke-width='1.5' fill='none' stroke-linecap='round'/><path d='M-4,-21 Q-8,-28 -12,-27 M4,-21 Q8,-28 12,-27' stroke='#222' stroke-width='1.3' fill='none' stroke-linecap='round'/><path d='M-9,-15 C-9,-23 9,-23 9,-15 Z' fill='#222' fill-opacity='0.5'/><ellipse cx='0' cy='2' rx='16' ry='20' fill='${wing}' fill-opacity='0.78' stroke='#222' stroke-width='1.6'/><line x1='0' y1='-17' x2='0' y2='22' stroke='#222' stroke-width='1.5'/><circle cx='-7' cy='-6' r='2.8' fill='#222' fill-opacity='0.62'/><circle cx='7' cy='-6' r='2.8' fill='#222' fill-opacity='0.62'/><circle cx='-8' cy='5' r='3.2' fill='#222' fill-opacity='0.62'/><circle cx='8' cy='5' r='3.2' fill='#222' fill-opacity='0.62'/><circle cx='-5' cy='14' r='2.2' fill='#222' fill-opacity='0.62'/><circle cx='5' cy='14' r='2.2' fill='#222' fill-opacity='0.62'/></g></defs><g stroke='${vein}' stroke-opacity='0.52' stroke-width='1.6' fill='none'><path d='M 40,0 Q 85,120 35,240 T 65,400'/><path d='M 110,0 Q 60,150 120,280 T 95,400'/><path d='M 190,0 Q 230,100 175,220 T 210,400'/><path d='M 610,0 Q 570,110 625,230 T 590,400'/><path d='M 690,0 Q 740,140 680,270 T 710,400'/><path d='M 760,0 Q 715,120 765,240 T 735,400'/></g><g fill='${circle}' fill-opacity='0.68'><circle cx='55' cy='45' r='14'/><circle cx='135' cy='85' r='8'/><circle cx='90' cy='160' r='18'/><circle cx='45' cy='260' r='10'/><circle cx='125' cy='330' r='16'/><circle cx='280' cy='30' r='9'/><circle cx='520' cy='35' r='11'/><circle cx='260' cy='370' r='12'/><circle cx='540' cy='365' r='9'/><circle cx='745' cy='50' r='15'/><circle cx='665' cy='95' r='9'/><circle cx='710' cy='175' r='19'/><circle cx='755' cy='275' r='11'/><circle cx='675' cy='340' r='15'/></g><use href='#ladybug' transform='translate(48, 52) rotate(135) scale(1.05)'/><use href='#ladybug' transform='translate(118, 36) rotate(160) scale(0.58)'/><use href='#ladybug' transform='translate(38, 125) rotate(110) scale(0.62)'/><use href='#ladybug' transform='translate(98, 108) rotate(145) scale(0.45)'/><use href='#ladybug' transform='translate(750, 55) rotate(-135) scale(1.1)'/><use href='#ladybug' transform='translate(675, 38) rotate(-155) scale(0.55)'/><use href='#ladybug' transform='translate(760, 130) rotate(-105) scale(0.65)'/><use href='#ladybug' transform='translate(698, 112) rotate(-140) scale(0.45)'/><use href='#ladybug' transform='translate(52, 345) rotate(45) scale(1.05)'/><use href='#ladybug' transform='translate(122, 362) rotate(25) scale(0.6)'/><use href='#ladybug' transform='translate(36, 272) rotate(70) scale(0.58)'/><use href='#ladybug' transform='translate(102, 292) rotate(40) scale(0.42)'/><use href='#ladybug' transform='translate(748, 345) rotate(-45) scale(1.08)'/><use href='#ladybug' transform='translate(676, 360) rotate(-20) scale(0.56)'/><use href='#ladybug' transform='translate(762, 270) rotate(-75) scale(0.64)'/><use href='#ladybug' transform='translate(696, 290) rotate(-35) scale(0.44)'/><use href='#ladybug' transform='translate(245, 26) rotate(170) scale(0.48)'/><use href='#ladybug' transform='translate(555, 26) rotate(-170) scale(0.48)'/><use href='#ladybug' transform='translate(245, 374) rotate(10) scale(0.48)'/><use href='#ladybug' transform='translate(555, 374) rotate(-10) scale(0.48)'/><use href='#ladybug' transform='translate(28, 200) rotate(90) scale(0.52)'/><use href='#ladybug' transform='translate(772, 200) rotate(-90) scale(0.52)'/></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(rawSvg)}")`;
}

function applyPaletteToElement(el, paletteIndex) {
  if (!el) return;
  const idx = ((paletteIndex % LADYBUG_256_PALETTE.length) + LADYBUG_256_PALETTE.length) % LADYBUG_256_PALETTE.length;
  el.dataset.ladybugPaletteIdx = String(idx);
  el.style.setProperty("--ladybug-svg", buildLadybugSvgDataUrl(LADYBUG_256_PALETTE[idx]));
}

function pickRandomPaletteIndex(excludeIdx) {
  if (LADYBUG_256_PALETTE.length <= 1) return 0;
  let next = Math.floor(Math.random() * LADYBUG_256_PALETTE.length);
  if (next === excludeIdx) {
    next = (next + 1) % LADYBUG_256_PALETTE.length;
  }
  return next;
}

function normalizeAnswer(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function triggerScrollToGame(targetEl) {
  if (typeof scrollToVnMeaningView === "function") {
    scrollToVnMeaningView(targetEl);
    return;
  }
  const el = targetEl || document.getElementById("game");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function speakSequence(entries) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();
  currentUtter = null;

  const queue = (Array.isArray(entries) ? entries : [])
    .map(entry => {
      if (typeof entry === "string") {
        return { text: entry.trim(), lang: "zh-CN" };
      }
      return {
        text: String(entry?.text || "").trim(),
        lang: entry?.lang || "zh-CN"
      };
    })
    .filter(item => item.text.length > 0);

  if (queue.length === 0) return;

  let index = 0;
  const playNext = () => {
    if (index >= queue.length) {
      currentUtter = null;
      return;
    }
    const { text, lang } = queue[index++];
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    currentUtter = utter;
    utter.onend = playNext;
    utter.onerror = playNext;
    speechSynthesis.speak(utter);
  };

  playNext();
}

function speakWrongMessage() {
  speakSequence([{ text: WRONG_ANSWER_SPEECH, lang: "en-US" }]);
}

function speakWordAndExample(item) {
  if (!item) return;
  const list = [];
  if (item.word) list.push({ text: item.word, lang: "zh-CN" });
  if (item.example) list.push({ text: item.example, lang: "zh-CN" });
  speakSequence(list);
}

// Kiểm tra xem hiện tại có đang ở đúng trò chơi Nghĩa tiếng Việt không
function isVnMeaningActive() {
  const gameEl = document.getElementById("game");
  if (!gameEl) return false;
  return (
    gameEl.dataset.activeGame === "vn-meaning" &&
    gameEl.querySelector(".vn-meaning-card") !== null
  );
}

// Bật hoặc tắt hiệu ứng con bọ trên #messageBox và #alertBox theo trạng thái trò chơi
function syncLadybugAlertBoxes(paletteIdx) {
  const shouldShow = isVnMeaningActive();
  const idx = typeof paletteIdx === "number" ? paletteIdx : activePaletteIndex;
  ["messageBox", "alertBox"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("has-ladybug-glass", shouldShow);
    if (shouldShow) {
      applyPaletteToElement(el, idx);
    } else {
      el.style.removeProperty("--ladybug-svg");
    }
  });
}

function showAlertBox(htmlContent, fallbackItem, paletteIdx) {
  syncLadybugAlertBoxes(paletteIdx);

  if (typeof showAlert === "function") {
    showAlert(htmlContent);
    syncLadybugAlertBoxes(paletteIdx);
    return;
  }

  // Fallback nếu trang chưa có hàm showAlert()
  const box = document.getElementById("messageBox") || document.getElementById("alertBox");
  const overlay = document.getElementById("overlay");
  if (box) {
    const active = isVnMeaningActive();
    box.classList.toggle("has-ladybug-glass", active);
    if (active) {
      applyPaletteToElement(box, paletteIdx);
    }
    box.innerHTML = `
      ${htmlContent}
      <div style="text-align:center; margin-top:14px; display:flex; justify-content:center; gap:10px;">
        <button2 type="button" onclick="repeatUtter()">Nói lại</button2>
        <button2 type="button" onclick="closeMessage()">Đóng</button2>
      </div>
    `;
    if (overlay) overlay.style.display = "block";
    box.style.display = "block";
  } else if (fallbackItem) {
    alert(`${fallbackItem.word}: ${fallbackItem.meaning}`);
  }
}

function showMessage(item) {
  currentItem = { ...item, resultType: "quiz_correct" };
  const content = `
    <div style="text-align:center;">
      <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
      <p style="margin:5px 0;">
        Từ: <b style="font-size:2.5em;">${item.word}</b>
        <b style="font-size:1.8em;color:cyan;">(${item.pronounce || "chưa có pronounce"})</b>
      </p>
      <p style="margin:5px 0;">Nghĩa từ: <b style="color:green;">${item.meaning}</b></p>
      <p style="margin:5px 0;">
        Câu ví dụ: <b style="font-size:2.5em;">${item.example || ""}</b><br>
        <b style="font-size:1.8em;color:cyan;">(${item.examplePronounce || "chưa có pronounce"})</b>
      </p>
      <p style="margin:5px 0;">Dịch câu ví dụ: ${item.translation || "(chưa có dịch)"}</p>
    </div>
  `;
  showAlertBox(content, item, activePaletteIndex);
  speakWordAndExample(item);
}

function closeMessage() {
  const overlay = document.getElementById("overlay");
  const box = document.getElementById("messageBox") || document.getElementById("alertBox");
  if (overlay) overlay.style.display = "none";
  if (box) box.style.display = "none";
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
}

function repeatUtter() {
  if (!currentItem) return;

  if (currentItem.resultType === "quiz_wrong") {
    speakWrongMessage();
    return;
  }

  if (currentItem.resultType === "quiz_correct") {
    speakWordAndExample(currentItem);
    return;
  }

  if (typeof repeatVnMeaningSpeech === "function") {
    repeatVnMeaningSpeech();
    return;
  }

  speakWordAndExample(currentItem);
}

// Chỉ gắn class con bọ và áp dụng bộ màu 256 màu cho card thuộc trò chơi Nghĩa tiếng Việt
function syncLadybugCards(root, forceNewPalette = false) {
  if (!isVnMeaningActive()) {
    syncLadybugAlertBoxes();
    return;
  }
  const scope = root || document.getElementById("game");
  if (!scope) return;
  const cards = scope.matches?.(".vn-meaning-card")
    ? [scope]
    : scope.querySelectorAll(".vn-meaning-card");

  let lastIdx = activePaletteIndex;
  cards.forEach((card) => {
    card.classList.add("has-ladybug-glass");
    const hasExisting = card.dataset.ladybugPaletteIdx !== undefined;
    const nextIdx = (!hasExisting || forceNewPalette)
      ? pickRandomPaletteIndex(lastIdx)
      : Number(card.dataset.ladybugPaletteIdx);
    lastIdx = nextIdx;
    applyPaletteToElement(card, nextIdx);
  });

  activePaletteIndex = lastIdx;
  syncLadybugAlertBoxes(activePaletteIndex);
}

// Theo dõi riêng bên trong #game khi trò chơi này đang mở; tự ngắt và tắt bọ nếu chuyển sang game khác
function attachVnMeaningObserver(container) {
  if (vnMeaningObserver) {
    vnMeaningObserver.disconnect();
    vnMeaningObserver = null;
  }
  if (!container) return;

  vnMeaningObserver = new MutationObserver((mutations) => {
    if (!isVnMeaningActive()) {
      container.dataset.activeGame = "";
      syncLadybugAlertBoxes();
      vnMeaningObserver.disconnect();
      vnMeaningObserver = null;
      return;
    }
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          syncLadybugCards(node, true);
        }
      });
    });
    syncLadybugAlertBoxes();
  });

  vnMeaningObserver.observe(container, {
    childList: true,
    subtree: true,
  });
}

function startVietnameseMeaning() {
  if (!Array.isArray(words) || words.length === 0) {
    alert("⚠️ Bạn chưa nhập file JSON!");
    return;
  }

  const validWords = words.filter(item => item && item.word && item.meaning);
  if (validWords.length === 0) {
    alert("⚠️ Không có dữ liệu hợp lệ trong file JSON!");
    return;
  }

  const shuffled = [...validWords].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 30);

  const container = document.getElementById("game");
  container.style.paddingTop = "20px";
  container.dataset.activeGame = "vn-meaning";
  container.innerHTML = "";

  let prevPaletteIdx = activePaletteIndex;

  selected.forEach(item => {
    const cardPaletteIdx = pickRandomPaletteIndex(prevPaletteIdx);
    prevPaletteIdx = cardPaletteIdx;

    const card = document.createElement("div");
    card.className = "card vn-meaning-card has-ladybug-glass";
    applyPaletteToElement(card, cardPaletteIdx);

    card.innerHTML = `
      <p><b>${item.word}</b> (${item.type || ""})</p>
      <p><i>${item.example || ""}</i></p>
      <input type="text" class="quiz-input" placeholder="Nghĩa tiếng Việt ?">
      <button2 type="button">Check</button2>
    `;

    const inputEl = card.querySelector("input");
    const checkBtn = card.querySelector("button2");

    const runCheck = () => {
      activePaletteIndex = cardPaletteIdx;
      const userValue = inputEl.value.trim();

      if (normalizeAnswer(userValue) === normalizeAnswer(item.meaning)) {
        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
            <p style="margin:5px 0;">
              Từ: <b style="font-size:2.5em;">${item.word}</b>
              <b style="font-size:1.8em;color:cyan;">(${item.pronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ: <b style="color:green;">${item.meaning}</b></p>
            <p style="margin:5px 0;">
              Câu ví dụ: <b style="font-size:2.5em;">${item.example || ""}</b><br>
              <b style="font-size:1.8em;color:cyan;">(${item.examplePronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Dịch câu ví dụ: ${item.translation || "(chưa có dịch)"}</p>
          </div>
        `;

        showAlertBox(content, item, cardPaletteIdx);

        if (typeof addPoint === "function") {
          addPoint(item.word);
        }

        currentItem = { ...item, resultType: "quiz_correct" };

        if (typeof speakResult === "function") {
          speakResult(item);
        } else {
          speakWordAndExample(item);
        }
      } else {
        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:red;font-size:2em;">❌ Sai!</p>
            <p style="margin:5px 0;">Bạn gõ: <b style="font-size:3em;">${userValue || "(trống)"}</b></p>
            <p style="margin:5px 0;">Đáp án đúng: <b style="font-size:2em;color:green;">${item.meaning}</b></p>
            <p style="margin:5px 0;">
              Từ: <b style="font-size:2.5em;">${item.word}</b>
              <b style="font-size:1.8em;color:cyan;">(${item.pronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">
              Câu ví dụ: <b style="font-size:2.5em;">${item.example || ""}</b><br>
              <b style="font-size:1.8em;color:cyan;">(${item.examplePronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Dịch câu ví dụ: ${item.translation || "(chưa có dịch)"}</p>
            <p style="margin:5px 0;font-size:1.7em;color:orange;">(Hãy gõ lại theo đáp án đúng nhé!)</p>
          </div>
        `;

        showAlertBox(content, item, cardPaletteIdx);

        currentItem = { ...item, resultType: "quiz_wrong", wrongChoice: userValue };
        speakWrongMessage();
      }
    };

    checkBtn.onclick = runCheck;
    inputEl.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        runCheck();
      }
    });

    container.appendChild(card);
  });

  activePaletteIndex = prevPaletteIdx;
  syncLadybugCards(container, false);
  attachVnMeaningObserver(container);
  triggerScrollToGame(container);
}

// Khớp với nút "Nghĩa tiếng Việt" đang gọi startQuiz()
function startQuiz() {
  return startVietnameseMeaning();
}
window.startQuiz = startVietnameseMeaning;

// Tự động bắt nút "Nghĩa tiếng Việt", nút "Nói Lại" và tắt bọ khi sang game khác
document.addEventListener("DOMContentLoaded", () => {
  const gameEl = document.getElementById("game");
  if (gameEl) {
    if (isVnMeaningActive()) {
      syncLadybugCards(gameEl, true);
      attachVnMeaningObserver(gameEl);
    } else {
      syncLadybugAlertBoxes();
    }
  }

  const candidates = document.querySelectorAll("button, button2, a, div, span");
  candidates.forEach(el => {
    const label = el.textContent ? el.textContent.trim().toLowerCase() : "";
    if (el.children.length === 0 && label === "nghĩa tiếng việt") {
      el.addEventListener("click", () => {
        startVietnameseMeaning();
      });
    } else if (el.children.length === 0 && label === "nói lại") {
      el.addEventListener("click", (e) => {
        if (currentItem && (currentItem.resultType === "quiz_correct" || currentItem.resultType === "quiz_wrong")) {
          e.stopImmediatePropagation();
          repeatUtter();
        }
      }, true);
    } else if (el.children.length === 0 && label !== "") {
      // Nếu bấm vào nút/mục khác không phải "Nghĩa tiếng Việt" hay "Nói lại"
      el.addEventListener("click", () => {
        setTimeout(() => {
          if (!isVnMeaningActive()) {
            const currentGame = document.getElementById("game");
            if (currentGame && currentGame.dataset.activeGame === "vn-meaning") {
              currentGame.dataset.activeGame = "";
            }
            syncLadybugAlertBoxes();
          }
        }, 0);
      });
    }
  });
});

// =================================================
// 2. TRÒ CHƠI 2: MULTIPLE CHOICE (TRẮC NGHIỆM)
// =================================================
let mcQuizObserver = null;
let mcBoxVisibilityObserver = null;

function scrollToMcQuizView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  requestAnimationFrame(() => {
    setTimeout(() => {
      const rect = el.getBoundingClientRect();
      const targetTop = Math.max(0, window.scrollY + rect.top - 14);
      window.scrollTo({
        top: targetTop,
        behavior: "smooth"
      });
    }, 60);
  });
}

function getMcWordsSource() {
  if (typeof words !== "undefined" && Array.isArray(words) && words.length > 0) {
    return words;
  }
  if (typeof window !== "undefined" && Array.isArray(window.words) && window.words.length > 0) {
    return window.words;
  }
  return [];
}

// Kiểm tra xem hiện tại có đang ở đúng Trò chơi 2 không
function isMcQuizActive() {
  const gameEl = document.getElementById("game");
  if (!gameEl) return false;
  return (
    gameEl.dataset.activeGame === "mc-quiz" &&
    gameEl.querySelector(".mc-quiz-card") !== null
  );
}

// Bật hoặc tắt style xoắn ốc trên #messageBox và #alertBox theo trạng thái trò chơi
function syncSpiralAlertBoxes() {
  const shouldShow = isMcQuizActive();
  ["messageBox", "alertBox"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("has-spiral-glass", shouldShow);
  });
}

function syncMcQuizCards(rootEl) {
  if (!isMcQuizActive()) {
    syncSpiralAlertBoxes();
    return;
  }

  const container = rootEl || document.getElementById("game");
  if (!container) return;

  const cards = container.querySelectorAll(".mc-quiz-card");
  cards.forEach(card => {
    card.classList.add("card");
    card.classList.add("has-spiral-glass");
  });

  syncSpiralAlertBoxes();
}

// Theo dõi khi #messageBox hoặc #alertBox đổi style/hiển thị để luôn đồng bộ class xoắn ốc
function attachMcBoxVisibilityObserver() {
  if (mcBoxVisibilityObserver) {
    mcBoxVisibilityObserver.disconnect();
    mcBoxVisibilityObserver = null;
  }

  mcBoxVisibilityObserver = new MutationObserver(() => {
    syncSpiralAlertBoxes();
  });

  ["messageBox", "alertBox"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      mcBoxVisibilityObserver.observe(el, {
        attributes: true,
        attributeFilter: ["style", "class"]
      });
    }
  });
}

// Theo dõi riêng bên trong #game khi Trò chơi 2 đang mở; tự tắt xoắn ốc nếu chuyển sang game khác
function attachMcQuizObserver(container) {
  if (mcQuizObserver) {
    mcQuizObserver.disconnect();
    mcQuizObserver = null;
  }
  if (!container) return;

  mcQuizObserver = new MutationObserver(() => {
    if (!isMcQuizActive()) {
      container.dataset.activeGame = "";
      syncSpiralAlertBoxes();
      mcQuizObserver.disconnect();
      mcQuizObserver = null;
      return;
    }
    syncMcQuizCards(container);
  });

  mcQuizObserver.observe(container, {
    childList: true,
    subtree: true,
  });
}

function showMcAlertBox(htmlContent, fallbackItem) {
  syncSpiralAlertBoxes();

  if (typeof showAlertBox === "function") {
    showAlertBox(htmlContent, fallbackItem);
    syncSpiralAlertBoxes();
    return;
  }

  if (typeof showAlert === "function") {
    showAlert(htmlContent);
    syncSpiralAlertBoxes();
    return;
  }

  const box = document.getElementById("messageBox") || document.getElementById("alertBox");
  const overlay = document.getElementById("overlay");
  if (box) {
    box.classList.toggle("has-spiral-glass", isMcQuizActive());
    box.innerHTML = `
      ${htmlContent}
      <div style="text-align:center; margin-top:14px; display:flex; justify-content:center; gap:10px;">
        <button2 type="button" onclick="repeatUtter()">Nói lại</button2>
        <button2 type="button" onclick="closeMessage()">Đóng</button2>
      </div>
    `;
    if (overlay) overlay.style.display = "block";
    box.style.display = "block";
    syncSpiralAlertBoxes();
  } else if (fallbackItem) {
    alert(`${fallbackItem.word}: ${fallbackItem.meaning}`);
  }
}

function startQuizMultipleChoice() {
  const allWords = getMcWordsSource();
  const validWords = allWords.filter(item => item && item.word && item.meaning);

  if (validWords.length === 0) {
    alert("⚠️ Chưa có từ vựng trong file JSON hoặc biến words đang rỗng!");
    return;
  }

  const shuffled = [...validWords].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, Math.min(30, shuffled.length));

  const container = document.getElementById("game");
  if (!container) return;

  container.dataset.activeGame = "mc-quiz";
  container.innerHTML = "";

  const grid = document.createElement("div");
  grid.className = "mc-quiz-grid";

  selected.forEach(item => {
    const card = document.createElement("div");
    card.className = "card mc-quiz-card has-spiral-glass";

    const wrongOptions = validWords
      .filter(w => String(w.meaning).trim() !== String(item.meaning).trim())
      .sort(() => 0.5 - Math.random())
      .slice(0, 3)
      .map(w => w.meaning);

    const options = [item.meaning, ...wrongOptions].sort(() => 0.5 - Math.random());

    card.innerHTML = `
      <p style="margin:0 0 8px 0;font-size:24px;"><b>${item.word}</b> (${item.type || ""})</p>
      <p style="margin:0 0 14px 0;"><i>${item.example || ""}</i></p>
      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
        ${options.map(opt => `<button2 type="button" class="option">${opt}</button2>`).join("")}
      </div>
    `;

    card.querySelectorAll(".option").forEach(btn => {
      btn.onclick = () => {
        const selectedMeaning = btn.textContent.trim();
        const correctMeaning = String(item.meaning).trim();

        if (selectedMeaning === correctMeaning) {
          const content = `
            <div style="text-align:center;">
              <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
              <p style="margin:5px 0;">
                Từ: <b style="font-size:3em;">${item.word}</b>
                <b style="font-size:2em;color:cyan;">(${item.pronounce || "chưa có pronounce"})</b>
              </p>
              <p style="margin:5px 0;">Nghĩa từ: ${item.meaning}</p>
              <p style="margin:5px 0;">
                Câu ví dụ: <b style="font-size:3em;">${item.example || "(chưa có ví dụ)"}</b><br>
                <b style="font-size:2em;color:cyan;">(${item.examplePronounce || "chưa có pronounce"})</b>
              </p>
              <p style="margin:5px 0;">Dịch câu ví dụ: ${item.translation || "(chưa có dịch)"}</p>
            </div>
          `;

          showMcAlertBox(content, item);

          if (typeof addPoint === "function") {
            addPoint(item.word);
          }

          if (typeof speakResult === "function") {
            speakResult(item);
          } else if (typeof speakQueue === "function") {
            speakQueue([item.word, item.example || ""]);
          } else if (typeof speakWordAndExample === "function") {
            speakWordAndExample(item);
          }

          currentItem = { ...item, resultType: "quiz_correct" };
        } else {
          const wrongItem = validWords.find(w => String(w.meaning).trim() === selectedMeaning);
          const wrongWord = wrongItem ? wrongItem.word : "";
          const wrongPronounce = wrongItem && wrongItem.pronounce ? wrongItem.pronounce : "chưa có pronounce";

          const content = `
            <div style="text-align:center;">
              <p style="margin:5px 0;color:red;font-size:2em;">❌ Sai! 错误! Cuòwù!, Xo-u-ù!</p>
              <p style="margin:5px 0;">
                Bạn chọn nghĩa: <b style="font-size:3em;">${selectedMeaning}</b>
              </p>
              <p style="margin:5px 0;">
                Từ tương ứng: <b style="font-size:3em;">${wrongWord}</b>
                <b style="font-size:2em;color:cyan;">(${wrongPronounce})</b>
              </p>
              <p style="margin:5px 0;font-size:1.7em;color:orange;">(Hãy thử chọn lại đáp án khác nhé!)</p>
            </div>
          `;

          showMcAlertBox(content, item);

          if (typeof speakText === "function") {
            speakText(wrongWord);
          } else if (wrongWord && typeof speakSequence === "function") {
            speakSequence([{ text: wrongWord, lang: "zh-CN" }]);
          }

          currentItem = { ...item, resultType: "wrong", wrongChoice: wrongWord };
        }
      };
    });

    grid.appendChild(card);
  });

  container.appendChild(grid);
  syncMcQuizCards(container);
  attachMcQuizObserver(container);
  attachMcBoxVisibilityObserver();
  scrollToMcQuizView(grid);
}

window.startQuizMultipleChoice = startQuizMultipleChoice;

document.addEventListener("DOMContentLoaded", () => {
  attachMcBoxVisibilityObserver();

  const gameEl = document.getElementById("game");
  if (gameEl) {
    if (isMcQuizActive()) {
      syncMcQuizCards(gameEl);
      attachMcQuizObserver(gameEl);
    } else {
      syncSpiralAlertBoxes();
    }
  }

  const candidates = document.querySelectorAll("button, button2, a, div, span");
  candidates.forEach(el => {
    const label = el.textContent ? el.textContent.trim().toLowerCase() : "";
    if (el.children.length === 0 && label === "nói lại") {
      el.addEventListener("click", (e) => {
        const activeGame = document.getElementById("game")?.dataset.activeGame;
        if (activeGame === "mc-quiz" && currentItem) {
          if (currentItem.resultType === "quiz_correct" && typeof repeatUtter === "function") {
            e.stopImmediatePropagation();
            repeatUtter();
          } else if (currentItem.resultType === "wrong" && currentItem.wrongChoice && typeof speakText === "function") {
            e.stopImmediatePropagation();
            speakText(currentItem.wrongChoice);
          }
        }
      }, true);
    } else if (el.children.length === 0 && label !== "") {
      el.addEventListener("click", () => {
        setTimeout(() => {
          if (!isMcQuizActive()) {
            const currentGame = document.getElementById("game");
            if (currentGame && currentGame.dataset.activeGame === "mc-quiz") {
              currentGame.dataset.activeGame = "";
            }
            syncSpiralAlertBoxes();
          }
        }, 0);
      });
    }
  });
});

// =================================================
// 3. TRÒ CHƠI 3: QUIZ FILL BLANK (ĐIỀN CHỖ TRỐNG)
// =================================================
let fillBlankGameObserver = null;
let snowPopupHooked = false;

const SNOW_STYLE_CONFIGS = [
  { id: "sn0",  stroke: "#ffffff", op: 0.92, sw: 2.1, type: 1,  glow: true  },
  { id: "sn1",  stroke: "#fff3c4", op: 0.85, sw: 1.9, type: 2,  glow: true  },
  { id: "sn2",  stroke: "#ffe0e0", op: 0.78, sw: 1.9, type: 3,  glow: true  },
  { id: "sn3",  stroke: "#ffffff", op: 0.65, sw: 1.7, type: 4,  glow: false },
  { id: "sn4",  stroke: "#ffe28a", op: 0.88, sw: 2.0, type: 5,  glow: true  },
  { id: "sn5",  stroke: "#f4fbff", op: 0.72, sw: 1.8, type: 6,  glow: false },
  { id: "sn6",  stroke: "#ffd6d6", op: 0.80, sw: 1.9, type: 7,  glow: true  },
  { id: "sn7",  stroke: "#fff7dc", op: 0.62, sw: 1.6, type: 8,  glow: false },
  { id: "sn8",  stroke: "#ffffff", op: 0.90, sw: 2.0, type: 9,  glow: true  },
  { id: "sn9",  stroke: "#ffd27d", op: 0.82, sw: 1.9, type: 10, glow: true  },
  { id: "sn10", stroke: "#ffe8e8", op: 0.74, sw: 1.8, type: 11, glow: true  },
  { id: "sn11", stroke: "#ffffff", op: 0.66, sw: 1.7, type: 12, glow: false },
  { id: "sn12", stroke: "#fff0b3", op: 0.86, sw: 1.9, type: 13, glow: true  },
  { id: "sn13", stroke: "#ffcccc", op: 0.70, sw: 1.7, type: 14, glow: false },
  { id: "sn14", stroke: "#ffffff", op: 0.94, sw: 2.1, type: 15, glow: true  },
  { id: "sn15", stroke: "#ffe89e", op: 0.78, sw: 1.8, type: 16, glow: true  },
  { id: "sn16", stroke: "#ffd9d9", op: 0.78, sw: 1.8, type: 17, glow: true  }
];

const CIRCLE_STYLE_CONFIGS = [
  { id: "ci0",  mode: "grad-snow",   op: 0.56, c1: "#ffffff", c2: "#ffe6e6", ring: "#ffffff" },
  { id: "ci1",  mode: "grad-gold",   op: 0.62, c1: "#fff4b8", c2: "#ffb703", ring: "#fff8d6" },
  { id: "ci2",  mode: "grad-red",    op: 0.54, c1: "#ff758f", c2: "#c9184a", ring: "#ffb3c1" },
  { id: "ci3",  mode: "ring-glow",   op: 0.68, c1: "#ffffff", c2: "#fff3c4", ring: "#ffffff" },
  { id: "ci4",  mode: "faint-mist",  op: 0.38, c1: "#ffffff", c2: "#eef6ff", ring: "#ffffff" },
  { id: "ci5",  mode: "glossy-gold", op: 0.72, c1: "#fff8c9", c2: "#ffaa00", ring: "#ffffff" },
  { id: "ci6",  mode: "double-ring", op: 0.60, c1: "#ffffff", c2: "#ffd6d6", ring: "#ffffff" },
  { id: "ci7",  mode: "grad-warm",   op: 0.58, c1: "#ffe599", c2: "#ff7b7b", ring: "#fff5d6" },
  { id: "ci8",  mode: "soft-blur",   op: 0.42, c1: "#ffffff", c2: "#f5f9ff", ring: "#ffffff" },
  { id: "ci9",  mode: "spark-gold",  op: 0.74, c1: "#ffffff", c2: "#ffd166", ring: "#fff8d6" },
  { id: "ci10", mode: "grad-rose",   op: 0.52, c1: "#ffa69e", c2: "#e63946", ring: "#ffd6d6" },
  { id: "ci11", mode: "glossy-snow", op: 0.68, c1: "#ffffff", c2: "#e3f2fd", ring: "#ffffff" },
  { id: "ci12", mode: "mist-warm",   op: 0.40, c1: "#fff3d1", c2: "#ffd6a5", ring: "#ffffff" },
  { id: "ci13", mode: "grad-ice",    op: 0.50, c1: "#e0f7fa", c2: "#b2ebf2", ring: "#ffffff" },
  { id: "ci14", mode: "ring-gold",   op: 0.66, c1: "#ffe082", c2: "#ff9800", ring: "#fff3c4" },
  { id: "ci15", mode: "grad-soft",   op: 0.46, c1: "#ffffff", c2: "#ffe8e8", ring: "#f8f9fa" },
  { id: "ci16", mode: "spark-snow",  op: 0.70, c1: "#ffffff", c2: "#ffccd5", ring: "#ffffff" }
];

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildTopCornerGroup(ns, id, flipX = false) {
  const g = document.createElementNS(ns, "g");
  g.setAttribute("id", id);
  if (flipX) {
    g.setAttribute("transform", "translate(650, 0) scale(-1, 1)");
  }

  const pinePaths = [
    "M -8 6 Q 48 2 96 28",
    "M -6 18 Q 36 18 74 44",
    "M 6 0 Q 62 12 108 16"
  ];
  pinePaths.forEach((d, idx) => {
    const branch = document.createElementNS(ns, "path");
    branch.setAttribute("d", d);
    branch.setAttribute("stroke", idx === 1 ? "#1b5e20" : "#2e7d32");
    branch.setAttribute("stroke-width", idx === 0 ? "5" : "4");
    branch.setAttribute("stroke-linecap", "round");
    branch.setAttribute("fill", "none");
    g.appendChild(branch);
  });

  const needles = [
    [14, 6, -28], [26, 5, -20], [38, 7, -12], [50, 10, -5], [62, 14, 6], [74, 19, 14],
    [10, 18, -18], [22, 20, -10], [34, 24, 0], [46, 29, 10], [58, 35, 18]
  ];
  needles.forEach(([nx, ny, rot]) => {
    const leaf = document.createElementNS(ns, "ellipse");
    leaf.setAttribute("cx", nx);
    leaf.setAttribute("cy", ny);
    leaf.setAttribute("rx", "9");
    leaf.setAttribute("ry", "2.6");
    leaf.setAttribute("fill", "#2e7d32");
    leaf.setAttribute("transform", `rotate(${rot} ${nx} ${ny})`);
    g.appendChild(leaf);
  });

  [[14, 14], [25, 16], [19, 23]].forEach(([bx, by]) => {
    const berry = document.createElementNS(ns, "circle");
    berry.setAttribute("cx", bx);
    berry.setAttribute("cy", by);
    berry.setAttribute("r", "4.8");
    berry.setAttribute("fill", "#d90429");
    g.appendChild(berry);

    const hi = document.createElementNS(ns, "circle");
    hi.setAttribute("cx", bx - 1.5);
    hi.setAttribute("cy", by - 1.5);
    hi.setAttribute("r", "1.4");
    hi.setAttribute("fill", "#ffccd5");
    g.appendChild(hi);
  });

  const wire = document.createElementNS(ns, "path");
  wire.setAttribute("d", "M 28 16 Q 76 48 134 14");
  wire.setAttribute("stroke", "#ffd166");
  wire.setAttribute("stroke-width", "1.6");
  wire.setAttribute("fill", "none");
  g.appendChild(wire);

  [[46, 25], [68, 32], [90, 32], [112, 25]].forEach(([lx, ly]) => {
    const bulbGlow = document.createElementNS(ns, "circle");
    bulbGlow.setAttribute("cx", lx);
    bulbGlow.setAttribute("cy", ly);
    bulbGlow.setAttribute("r", "6.5");
    bulbGlow.setAttribute("fill", "#ffd166");
    bulbGlow.setAttribute("opacity", "0.35");
    g.appendChild(bulbGlow);

    const bulb = document.createElementNS(ns, "circle");
    bulb.setAttribute("cx", lx);
    bulb.setAttribute("cy", ly);
    bulb.setAttribute("r", "3.2");
    bulb.setAttribute("fill", "#fff3b0");
    g.appendChild(bulb);
  });

  const ball1X = 44, ball1Y = 52, ball1R = 11;
  const cord1 = document.createElementNS(ns, "line");
  cord1.setAttribute("x1", ball1X);
  cord1.setAttribute("y1", 24);
  cord1.setAttribute("x2", ball1X);
  cord1.setAttribute("y2", ball1Y - ball1R);
  cord1.setAttribute("stroke", "#ffd166");
  cord1.setAttribute("stroke-width", "1.2");
  g.appendChild(cord1);

  const cap1 = document.createElementNS(ns, "rect");
  cap1.setAttribute("x", ball1X - 3);
  cap1.setAttribute("y", ball1Y - ball1R - 2.5);
  cap1.setAttribute("width", "6");
  cap1.setAttribute("height", "3.5");
  cap1.setAttribute("rx", "1");
  cap1.setAttribute("fill", "#f4a261");
  g.appendChild(cap1);

  const stripeBall = document.createElementNS(ns, "g");
  stripeBall.setAttribute("transform", `translate(${ball1X}, ${ball1Y}) rotate(-22)`);
  const bBase = document.createElementNS(ns, "circle");
  bBase.setAttribute("cx", "0");
  bBase.setAttribute("cy", "0");
  bBase.setAttribute("r", ball1R);
  bBase.setAttribute("fill", "#ffffff");
  stripeBall.appendChild(bBase);

  [-6, 0, 6].forEach(sy => {
    const st = document.createElementNS(ns, "rect");
    st.setAttribute("x", -ball1R);
    st.setAttribute("y", sy - 2.2);
    st.setAttribute("width", ball1R * 2);
    st.setAttribute("height", "4.4");
    st.setAttribute("fill", "#d90429");
    stripeBall.appendChild(st);
  });
  const maskCircle = document.createElementNS(ns, "circle");
  maskCircle.setAttribute("cx", "0");
  maskCircle.setAttribute("cy", "0");
  maskCircle.setAttribute("r", ball1R);
  maskCircle.setAttribute("fill", "none");
  maskCircle.setAttribute("stroke", "#d90429");
  maskCircle.setAttribute("stroke-width", "1.2");
  stripeBall.appendChild(maskCircle);
  g.appendChild(stripeBall);

  const ball2X = 74, ball2Y = 66, ball2R = 8.5;
  const cord2 = document.createElementNS(ns, "line");
  cord2.setAttribute("x1", ball2X);
  cord2.setAttribute("y1", 32);
  cord2.setAttribute("x2", ball2X);
  cord2.setAttribute("y2", ball2Y - ball2R);
  cord2.setAttribute("stroke", "#ffd166");
  cord2.setAttribute("stroke-width", "1.2");
  g.appendChild(cord2);

  const goldBall = document.createElementNS(ns, "circle");
  goldBall.setAttribute("cx", ball2X);
  goldBall.setAttribute("cy", ball2Y);
  goldBall.setAttribute("r", ball2R);
  goldBall.setAttribute("fill", "#ffbe0b");
  g.appendChild(goldBall);

  const starX = 104, starY = 50;
  const cord3 = document.createElementNS(ns, "line");
  cord3.setAttribute("x1", starX);
  cord3.setAttribute("y1", 28);
  cord3.setAttribute("x2", starX);
  cord3.setAttribute("y2", starY - 9);
  cord3.setAttribute("stroke", "#ffd166");
  cord3.setAttribute("stroke-width", "1.2");
  g.appendChild(cord3);

  const star = document.createElementNS(ns, "polygon");
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 10 : 4.5;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    starPts.push(`${(starX + Math.cos(ang) * r).toFixed(1)},${(starY + Math.sin(ang) * r).toFixed(1)}`);
  }
  star.setAttribute("points", starPts.join(" "));
  star.setAttribute("fill", "#ffd166");
  g.appendChild(star);

  return g;
}

function qfbBuildPineTreeSVG(ns, treeX, treeBaseY, scale = 1) {
  const tg = document.createElementNS(ns, "g");
  tg.setAttribute(
    "transform",
    `translate(${treeX}, ${treeBaseY}) scale(${scale}) translate(${-treeX}, ${-treeBaseY})`
  );

  const trunk = document.createElementNS(ns, "rect");
  trunk.setAttribute("x", treeX - 4);
  trunk.setAttribute("y", treeBaseY - 12);
  trunk.setAttribute("width", "8");
  trunk.setAttribute("height", "14");
  trunk.setAttribute("fill", "#5c3a21");
  tg.appendChild(trunk);

  [[treeBaseY - 56, 26], [treeBaseY - 38, 34], [treeBaseY - 20, 42]].forEach(([ty, tw]) => {
    const tier = document.createElementNS(ns, "polygon");
    tier.setAttribute(
      "points",
      `${treeX},${ty - 22} ${treeX - tw / 2},${ty + 6} ${treeX + tw / 2},${ty + 6}`
    );
    tier.setAttribute("fill", "#236b38");
    tg.appendChild(tier);

    const snowCap = document.createElementNS(ns, "path");
    snowCap.setAttribute(
      "d",
      `M ${treeX - tw / 2 + 2} ${ty + 5} Q ${treeX} ${ty + 1} ${treeX + tw / 2 - 2} ${ty + 5}`
    );
    snowCap.setAttribute("stroke", "#ffffff");
    snowCap.setAttribute("stroke-width", "2.6");
    snowCap.setAttribute("stroke-linecap", "round");
    snowCap.setAttribute("fill", "none");
    tg.appendChild(snowCap);
  });

  const topStar = document.createElementNS(ns, "circle");
  topStar.setAttribute("cx", treeX);
  topStar.setAttribute("cy", treeBaseY - 80);
  topStar.setAttribute("r", "5.5");
  topStar.setAttribute("fill", "#ffd166");
  tg.appendChild(topStar);

  return tg;
}

function buildBottomLeftCorner(ns) {
  const g = document.createElementNS(ns, "g");
  g.setAttribute("id", "noelCornerBottomLeft");
  g.appendChild(qfbBuildPineTreeSVG(ns, 36, 236, 1));

  const smX = 64;
  const smY = 216;

  const body = document.createElementNS(ns, "circle");
  body.setAttribute("cx", smX);
  body.setAttribute("cy", smY + 14);
  body.setAttribute("r", "15.5");
  body.setAttribute("fill", "#ffffff");
  body.setAttribute("stroke", "#cfd8dc");
  body.setAttribute("stroke-width", "1");
  g.appendChild(body);

  const head = document.createElementNS(ns, "circle");
  head.setAttribute("cx", smX);
  head.setAttribute("cy", smY - 8);
  head.setAttribute("r", "10.5");
  head.setAttribute("fill", "#ffffff");
  head.setAttribute("stroke", "#cfd8dc");
  head.setAttribute("stroke-width", "1");
  g.appendChild(head);

  const hatBrim = document.createElementNS(ns, "rect");
  hatBrim.setAttribute("x", smX - 12.5);
  hatBrim.setAttribute("y", smY - 17.5);
  hatBrim.setAttribute("width", "25");
  hatBrim.setAttribute("height", "3");
  hatBrim.setAttribute("rx", "1.5");
  hatBrim.setAttribute("fill", "#2b2d42");
  g.appendChild(hatBrim);

  const hatTop = document.createElementNS(ns, "rect");
  hatTop.setAttribute("x", smX - 8);
  hatTop.setAttribute("y", smY - 28);
  hatTop.setAttribute("width", "16");
  hatTop.setAttribute("height", "10.5");
  hatTop.setAttribute("rx", "2");
  hatTop.setAttribute("fill", "#2b2d42");
  g.appendChild(hatTop);

  const hatBand = document.createElementNS(ns, "rect");
  hatBand.setAttribute("x", smX - 8);
  hatBand.setAttribute("y", smY - 21);
  hatBand.setAttribute("width", "16");
  hatBand.setAttribute("height", "3");
  hatBand.setAttribute("fill", "#d90429");
  g.appendChild(hatBand);

  const scarf = document.createElementNS(ns, "rect");
  scarf.setAttribute("x", smX - 9.5);
  scarf.setAttribute("y", smY + 1);
  scarf.setAttribute("width", "19");
  scarf.setAttribute("height", "4.2");
  scarf.setAttribute("rx", "2");
  scarf.setAttribute("fill", "#d90429");
  g.appendChild(scarf);

  [[smX - 3.5, smY - 9], [smX + 3.5, smY - 9]].forEach(([ex, ey]) => {
    const eye = document.createElementNS(ns, "circle");
    eye.setAttribute("cx", ex);
    eye.setAttribute("cy", ey);
    eye.setAttribute("r", "1.35");
    eye.setAttribute("fill", "#222222");
    g.appendChild(eye);
  });
  const nose = document.createElementNS(ns, "polygon");
  nose.setAttribute("points", `${smX},${smY - 7} ${smX + 6.5},${smY - 5.5} ${smX},${smY - 4}`);
  nose.setAttribute("fill", "#f77f00");
  g.appendChild(nose);

  const gift1X = 102;
  const gift1Y = 224;
  const g1 = document.createElementNS(ns, "rect");
  g1.setAttribute("x", gift1X);
  g1.setAttribute("y", gift1Y);
  g1.setAttribute("width", "23");
  g1.setAttribute("height", "21");
  g1.setAttribute("rx", "2");
  g1.setAttribute("fill", "#d90429");
  g.appendChild(g1);

  const rib1V = document.createElementNS(ns, "rect");
  rib1V.setAttribute("x", gift1X + 9.5);
  rib1V.setAttribute("y", gift1Y);
  rib1V.setAttribute("width", "4");
  rib1V.setAttribute("height", "21");
  rib1V.setAttribute("fill", "#ffd166");
  g.appendChild(rib1V);

  const rib1H = document.createElementNS(ns, "rect");
  rib1H.setAttribute("x", gift1X);
  rib1H.setAttribute("y", gift1Y + 8.5);
  rib1H.setAttribute("width", "23");
  rib1H.setAttribute("height", "4");
  rib1H.setAttribute("fill", "#ffd166");
  g.appendChild(rib1H);

  const gift2X = 85;
  const gift2Y = 232;
  const g2 = document.createElementNS(ns, "rect");
  g2.setAttribute("x", gift2X);
  g2.setAttribute("y", gift2Y);
  g2.setAttribute("width", "17");
  g2.setAttribute("height", "14");
  g2.setAttribute("rx", "2");
  g2.setAttribute("fill", "#2b9348");
  g.appendChild(g2);

  const rib2V = document.createElementNS(ns, "rect");
  rib2V.setAttribute("x", gift2X + 7);
  rib2V.setAttribute("y", gift2Y);
  rib2V.setAttribute("width", "3");
  rib2V.setAttribute("height", "14");
  rib2V.setAttribute("fill", "#ffd166");
  g.appendChild(rib2V);

  return g;
}

function buildBottomRightCorner(ns) {
  const g = document.createElementNS(ns, "g");
  g.setAttribute("id", "noelCornerBottomRight");
  g.appendChild(qfbBuildPineTreeSVG(ns, 622, 236, 0.92));

  const santaX = 590;
  const santaY = 216;

  const coat = document.createElementNS(ns, "path");
  coat.setAttribute("d", `M ${santaX - 15} ${santaY + 28} L ${santaX - 10} ${santaY + 2} L ${santaX + 10} ${santaY + 2} L ${santaX + 15} ${santaY + 28} Z`);
  coat.setAttribute("fill", "#d90429");
  g.appendChild(coat);

  const coatTrim = document.createElementNS(ns, "rect");
  coatTrim.setAttribute("x", santaX - 15);
  coatTrim.setAttribute("y", santaY + 24);
  coatTrim.setAttribute("width", "30");
  coatTrim.setAttribute("height", "4.5");
  coatTrim.setAttribute("rx", "2");
  coatTrim.setAttribute("fill", "#ffffff");
  g.appendChild(coatTrim);

  const belt = document.createElementNS(ns, "rect");
  belt.setAttribute("x", santaX - 11);
  belt.setAttribute("y", santaY + 13);
  belt.setAttribute("width", "22");
  belt.setAttribute("height", "3.5");
  belt.setAttribute("fill", "#2b2d42");
  g.appendChild(belt);

  const buckle = document.createElementNS(ns, "rect");
  buckle.setAttribute("x", santaX - 3);
  buckle.setAttribute("y", santaY + 12.2);
  buckle.setAttribute("width", "6");
  buckle.setAttribute("height", "5");
  buckle.setAttribute("rx", "1");
  buckle.setAttribute("fill", "#ffd166");
  g.appendChild(buckle);

  const sHead = document.createElementNS(ns, "circle");
  sHead.setAttribute("cx", santaX);
  sHead.setAttribute("cy", santaY - 7);
  sHead.setAttribute("r", "10");
  sHead.setAttribute("fill", "#ffd6ba");
  g.appendChild(sHead);

  const beard = document.createElementNS(ns, "path");
  beard.setAttribute("d", `M ${santaX - 9.5} ${santaY - 4} Q ${santaX} ${santaY + 13} ${santaX + 9.5} ${santaY - 4} Q ${santaX} ${santaY + 2} ${santaX - 9.5} ${santaY - 4} Z`);
  beard.setAttribute("fill", "#ffffff");
  g.appendChild(beard);

  const sHat = document.createElementNS(ns, "path");
  sHat.setAttribute("d", `M ${santaX - 10} ${santaY - 12} Q ${santaX - 2} ${santaY - 29} ${santaX + 13} ${santaY - 18} L ${santaX + 9} ${santaY - 12} Z`);
  sHat.setAttribute("fill", "#d90429");
  g.appendChild(sHat);

  const sHatTrim = document.createElementNS(ns, "rect");
  sHatTrim.setAttribute("x", santaX - 11);
  sHatTrim.setAttribute("y", santaY - 14);
  sHatTrim.setAttribute("width", "21");
  sHatTrim.setAttribute("height", "4");
  sHatTrim.setAttribute("rx", "2");
  sHatTrim.setAttribute("fill", "#ffffff");
  g.appendChild(sHatTrim);

  const pom = document.createElementNS(ns, "circle");
  pom.setAttribute("cx", santaX + 14);
  pom.setAttribute("cy", santaY - 18);
  pom.setAttribute("r", "3.5");
  pom.setAttribute("fill", "#ffffff");
  g.appendChild(pom);

  [[santaX - 3.5, santaY - 8.5], [santaX + 3.5, santaY - 8.5]].forEach(([ex, ey]) => {
    const eye = document.createElementNS(ns, "circle");
    eye.setAttribute("cx", ex);
    eye.setAttribute("cy", ey);
    eye.setAttribute("r", "1.3");
    eye.setAttribute("fill", "#222222");
    g.appendChild(eye);
  });
  const sNose = document.createElementNS(ns, "circle");
  sNose.setAttribute("cx", santaX);
  sNose.setAttribute("cy", santaY - 6);
  sNose.setAttribute("r", "2");
  sNose.setAttribute("fill", "#f4a261");
  g.appendChild(sNose);

  function drawReindeer(rx, ry, sc = 1) {
    const rg = document.createElementNS(ns, "g");
    rg.setAttribute("transform", `translate(${rx}, ${ry}) scale(${sc})`);

    [[-10, 6], [-5, 6], [6, 6], [11, 6]].forEach(([lx, ly]) => {
      const leg = document.createElementNS(ns, "line");
      leg.setAttribute("x1", lx);
      leg.setAttribute("y1", ly);
      leg.setAttribute("x2", lx);
      leg.setAttribute("y2", ly + 11);
      leg.setAttribute("stroke", "#6d4c41");
      leg.setAttribute("stroke-width", "2.4");
      leg.setAttribute("stroke-linecap", "round");
      rg.appendChild(leg);
    });

    const rBody = document.createElementNS(ns, "ellipse");
    rBody.setAttribute("cx", "0");
    rBody.setAttribute("cy", "2");
    rBody.setAttribute("rx", "14");
    rBody.setAttribute("ry", "8.5");
    rBody.setAttribute("fill", "#8d5b4c");
    rg.appendChild(rBody);

    const tail = document.createElementNS(ns, "circle");
    tail.setAttribute("cx", "14.5");
    tail.setAttribute("cy", "0");
    tail.setAttribute("r", "2.8");
    tail.setAttribute("fill", "#ffffff");
    rg.appendChild(tail);

    const rHead = document.createElementNS(ns, "ellipse");
    rHead.setAttribute("cx", "-15");
    rHead.setAttribute("cy", "-7");
    rHead.setAttribute("rx", "7.5");
    rHead.setAttribute("ry", "6");
    rHead.setAttribute("fill", "#8d5b4c");
    rg.appendChild(rHead);

    const antler1 = document.createElementNS(ns, "path");
    antler1.setAttribute("d", "M -13 -12 L -16 -20 M -14.5 -16 L -19 -17 M -14 -18 L -12 -21");
    antler1.setAttribute("stroke", "#5d4037");
    antler1.setAttribute("stroke-width", "1.8");
    antler1.setAttribute("stroke-linecap", "round");
    antler1.setAttribute("fill", "none");
    rg.appendChild(antler1);

    const antler2 = document.createElementNS(ns, "path");
    antler2.setAttribute("d", "M -17 -12 L -20 -19 M -18.5 -16 L -23 -16.5");
    antler2.setAttribute("stroke", "#5d4037");
    antler2.setAttribute("stroke-width", "1.6");
    antler2.setAttribute("stroke-linecap", "round");
    antler2.setAttribute("fill", "none");
    rg.appendChild(antler2);

    const rNose = document.createElementNS(ns, "circle");
    rNose.setAttribute("cx", "-22.5");
    rNose.setAttribute("cy", "-6.5");
    rNose.setAttribute("r", "2.2");
    rNose.setAttribute("fill", "#e63946");
    rg.appendChild(rNose);

    const rEye = document.createElementNS(ns, "circle");
    rEye.setAttribute("cx", "-16.5");
    rEye.setAttribute("cy", "-8.5");
    rEye.setAttribute("r", "1.2");
    rEye.setAttribute("fill", "#222222");
    rg.appendChild(rEye);

    return rg;
  }

  g.appendChild(drawReindeer(554, 225, 0.96));
  g.appendChild(drawReindeer(522, 231, 0.82));

  return g;
}

function ensureSharedSnowDefs() {
  if (document.getElementById("snowGlassSharedDefs")) return;
  const ns = "http://www.w3.org/2000/svg";
  const holder = document.createElementNS(ns, "svg");
  holder.setAttribute("id", "snowGlassSharedDefs");
  holder.setAttribute("aria-hidden", "true");
  holder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";

  const defs = document.createElementNS(ns, "defs");

  SNOW_STYLE_CONFIGS.forEach(cfg => {
    const g = document.createElementNS(ns, "g");
    g.setAttribute("id", cfg.id);
    g.setAttribute("stroke", cfg.stroke);
    g.setAttribute("stroke-opacity", cfg.op);
    g.setAttribute("stroke-width", cfg.sw);
    g.setAttribute("stroke-linecap", "round");
    g.setAttribute("fill", "none");

    const variant = cfg.type % 4;
    for (let a = 0; a < 3; a++) {
      const ang = (a * 60 * Math.PI) / 180;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const dx = cosA * 12;
      const dy = sinA * 12;

      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", (-dx).toFixed(1));
      line.setAttribute("y1", (-dy).toFixed(1));
      line.setAttribute("x2", dx.toFixed(1));
      line.setAttribute("y2", dy.toFixed(1));
      g.appendChild(line);

      const nx = cosA * 7;
      const ny = sinA * 7;

      const b1 = document.createElementNS(ns, "line");
      b1.setAttribute("x1", nx.toFixed(1));
      b1.setAttribute("y1", ny.toFixed(1));
      b1.setAttribute("x2", (nx + Math.cos(ang - 0.65) * 4.5).toFixed(1));
      b1.setAttribute("y2", (ny + Math.sin(ang - 0.65) * 4.5).toFixed(1));
      g.appendChild(b1);

      const b2 = document.createElementNS(ns, "line");
      b2.setAttribute("x1", (-nx).toFixed(1));
      b2.setAttribute("y1", (-ny).toFixed(1));
      b2.setAttribute("x2", (-nx - Math.cos(ang - 0.65) * 4.5).toFixed(1));
      b2.setAttribute("y2", (-ny - Math.sin(ang - 0.65) * 4.5).toFixed(1));
      g.appendChild(b2);

      if (variant === 0 || variant === 2) {
        const dot = document.createElementNS(ns, "circle");
        dot.setAttribute("cx", dx.toFixed(1));
        dot.setAttribute("cy", dy.toFixed(1));
        dot.setAttribute("r", cfg.glow ? "1.7" : "1.2");
        dot.setAttribute("fill", cfg.stroke);
        dot.setAttribute("fill-opacity", cfg.op);
        g.appendChild(dot);
      }
    }

    if (variant === 2 || variant === 3) {
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const ka = (k * 60 * Math.PI) / 180;
        pts.push(`${(Math.cos(ka) * 4.8).toFixed(1)},${(Math.sin(ka) * 4.8).toFixed(1)}`);
      }
      const hex = document.createElementNS(ns, "polygon");
      hex.setAttribute("points", pts.join(" "));
      hex.setAttribute("stroke-width", "1.05");
      g.appendChild(hex);
    }

    defs.appendChild(g);
  });

  CIRCLE_STYLE_CONFIGS.forEach((cfg, idx) => {
    const gradId = `noelCircleGrad_${idx}`;
    const grad = document.createElementNS(ns, "radialGradient");
    grad.setAttribute("id", gradId);
    grad.setAttribute("cx", "32%");
    grad.setAttribute("cy", "32%");
    grad.setAttribute("r", "68%");

    const stop1 = document.createElementNS(ns, "stop");
    stop1.setAttribute("offset", "0%");
    stop1.setAttribute("stop-color", cfg.c1);
    stop1.setAttribute("stop-opacity", "0.62");

    const stop2 = document.createElementNS(ns, "stop");
    stop2.setAttribute("offset", "65%");
    stop2.setAttribute("stop-color", cfg.c2);
    stop2.setAttribute("stop-opacity", "0.22");

    const stop3 = document.createElementNS(ns, "stop");
    stop3.setAttribute("offset", "100%");
    stop3.setAttribute("stop-color", cfg.c2);
    stop3.setAttribute("stop-opacity", "0");

    grad.appendChild(stop1);
    grad.appendChild(stop2);
    grad.appendChild(stop3);
    defs.appendChild(grad);

    const g = document.createElementNS(ns, "g");
    g.setAttribute("id", cfg.id);
    g.setAttribute("opacity", cfg.op);

    if (cfg.mode.startsWith("grad-") || cfg.mode.startsWith("faint-") || cfg.mode.startsWith("mist-") || cfg.mode.startsWith("soft-")) {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", "0");
      c.setAttribute("cy", "0");
      c.setAttribute("r", "16");
      c.setAttribute("fill", `url(#${gradId})`);
      if (cfg.mode.startsWith("grad-")) {
        c.setAttribute("stroke", cfg.ring);
        c.setAttribute("stroke-width", "0.85");
        c.setAttribute("stroke-opacity", "0.42");
      }
      g.appendChild(c);
    } else if (cfg.mode.startsWith("glossy-") || cfg.mode.startsWith("spark-")) {
      const base = document.createElementNS(ns, "circle");
      base.setAttribute("cx", "0");
      base.setAttribute("cy", "0");
      base.setAttribute("r", "14.5");
      base.setAttribute("fill", `url(#${gradId})`);
      base.setAttribute("stroke", cfg.ring);
      base.setAttribute("stroke-width", "1.15");
      base.setAttribute("stroke-opacity", "0.65");
      g.appendChild(base);

      const hi = document.createElementNS(ns, "circle");
      hi.setAttribute("cx", "-4.2");
      hi.setAttribute("cy", "-4.2");
      hi.setAttribute("r", "3.2");
      hi.setAttribute("fill", "#ffffff");
      hi.setAttribute("fill-opacity", "0.72");
      g.appendChild(hi);
    } else {
      const outer = document.createElementNS(ns, "circle");
      outer.setAttribute("cx", "0");
      outer.setAttribute("cy", "0");
      outer.setAttribute("r", "14.5");
      outer.setAttribute("fill", `url(#${gradId})`);
      outer.setAttribute("stroke", cfg.ring);
      outer.setAttribute("stroke-width", "1.3");
      outer.setAttribute("stroke-opacity", "0.6");
      g.appendChild(outer);

      const inner = document.createElementNS(ns, "circle");
      inner.setAttribute("cx", "0");
      inner.setAttribute("cy", "0");
      inner.setAttribute("r", "9");
      inner.setAttribute("fill", "none");
      inner.setAttribute("stroke", cfg.ring);
      inner.setAttribute("stroke-width", "0.8");
      inner.setAttribute("stroke-opacity", "0.45");
      g.appendChild(inner);
    }

    defs.appendChild(g);
  });

  defs.appendChild(buildTopCornerGroup(ns, "noelCornerTopLeft", false));
  defs.appendChild(buildTopCornerGroup(ns, "noelCornerTopRight", true));
  defs.appendChild(buildBottomLeftCorner(ns));
  defs.appendChild(buildBottomRightCorner(ns));

  holder.appendChild(defs);
  (document.body || document.documentElement).appendChild(holder);
}

// isPopupBox = true: sát mép cạnh trên (tránh đè chữ "Sai...") & tăng dày dải trống phía dưới các nút button
function createSnowGlassSVG(cardWidth = 650, cardHeight = 260, seed = 101, isPopupBox = false) {
  ensureSharedSnowDefs();

  const w = Math.max(320, Math.round(cardWidth));
  const h = Math.max(200, Math.round(cardHeight));
  const ns = "http://www.w3.org/2000/svg";
  const rand = seededRandom(seed);

  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "snow-glass-overlay");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("preserveAspectRatio", "none");

  const snowBank = document.createElementNS(ns, "path");
  snowBank.setAttribute(
    "d",
    `M 0 ${h} L 0 ${(h - 22).toFixed(1)} Q ${(w * 0.25).toFixed(1)} ${(h - 34).toFixed(1)} ${(w * 0.5).toFixed(1)} ${(h - 18).toFixed(1)} T ${w} ${(h - 26).toFixed(1)} L ${w} ${h} Z`
  );
  snowBank.setAttribute("fill", "#ffffff");
  snowBank.setAttribute("fill-opacity", "0.44");
  svg.appendChild(snowBank);

  const scaleX = (w / 650).toFixed(3);
  const scaleY = (h / 260).toFixed(3);

  const cornersLayer = document.createElementNS(ns, "g");
  cornersLayer.setAttribute("transform", `scale(${scaleX}, ${scaleY})`);

  [
    "#noelCornerTopLeft",
    "#noelCornerTopRight",
    "#noelCornerBottomLeft",
    "#noelCornerBottomRight"
  ].forEach(href => {
    const useEl = document.createElementNS(ns, "use");
    useEl.setAttribute("href", href);
    cornersLayer.appendChild(useEl);
  });
  svg.appendChild(cornersLayer);

  const driftGroup = document.createElementNS(ns, "g");
  driftGroup.setAttribute("class", "noel-snow-layer");

  const snowPool = [];
  SNOW_STYLE_CONFIGS.forEach(cfg => snowPool.push(cfg.id, cfg.id, cfg.id));
  snowPool.pop();

  const circlePool = [];
  CIRCLE_STYLE_CONFIGS.forEach(cfg => circlePool.push(cfg.id, cfg.id, cfg.id));
  circlePool.pop();

  function scatterInZone(xMin, xMax, yMin, yMax, cols, rows, totalCount) {
    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cells.push([c, r]);
      }
    }
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }

    const out = [];
    const cellW = (xMax - xMin) / cols;
    const cellH = (yMax - yMin) / rows;
    for (let i = 0; i < totalCount; i++) {
      const [c, r] = cells[i % cells.length];
      const jitterX = 0.14 + rand() * 0.72;
      const jitterY = 0.14 + rand() * 0.72;
      out.push([xMin + (c + jitterX) * cellW, yMin + (r + jitterY) * cellH]);
    }
    return out;
  }

  function pickNaturalScale(isCircle) {
    const bucket = rand();
    if (bucket < 0.34) {
      return (0.34 + rand() * 0.22).toFixed(2);
    }
    if (bucket < 0.78) {
      return (0.62 + rand() * 0.32).toFixed(2);
    }
    return (isCircle ? 1.02 + rand() * 0.36 : 0.96 + rand() * 0.26).toFixed(2);
  }

  function buildPoints(count, yShift) {
    if (isPopupBox) {
      const pts = [];
      pts.push(...scatterInZone(w * 0.22, w * 0.78, h * 0.015, h * 0.065, 5, 1, 10));
      pts.push(...scatterInZone(w * 0.20, w * 0.80, h * 0.56, h * 0.95, 5, 4, 24));
      pts.push(...scatterInZone(w * 0.02, w * 0.16, h * 0.22, h * 0.68, 2, 4, 8));
      pts.push(...scatterInZone(w * 0.84, w * 0.98, h * 0.22, h * 0.68, 2, 4, 8));
      return pts.slice(0, count).map(([x, y]) => [x, Math.min(h - 6, y + yShift * 0.25)]);
    }

    const pts = [];
    const lower = scatterInZone(w * 0.20, w * 0.80, h * 0.71, h * 0.94, 4, 3, 18);
    lower.forEach(([x, y]) => pts.push([x, Math.min(h - 7, y + yShift * 0.4)]));

    const leftSide = scatterInZone(w * 0.03, w * 0.21, h * 0.36, h * 0.63, 2, 4, 10);
    leftSide.forEach(([x, y]) => pts.push([x, y + yShift * 0.5]));

    const rightSide = scatterInZone(w * 0.79, w * 0.97, h * 0.36, h * 0.63, 2, 4, 10);
    rightSide.forEach(([x, y]) => pts.push([x, y + yShift * 0.5]));

    const topMid = scatterInZone(w * 0.23, w * 0.77, h * 0.04, h * 0.17, 4, 2, 12);
    topMid.forEach(([x, y]) => pts.push([x, Math.max(7, y + yShift * 0.3)]));

    return pts.slice(0, count);
  }

  const circlePts = buildPoints(50, 0);
  const snowPts = buildPoints(50, 2.5);

  for (let i = 0; i < 50; i++) {
    const [cx, cy] = circlePts[i];
    const sc = pickNaturalScale(true);
    const cUse = document.createElementNS(ns, "use");
    cUse.setAttribute("href", `#${circlePool[i % circlePool.length]}`);
    cUse.setAttribute("transform", `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${sc})`);
    driftGroup.appendChild(cUse);
  }

  for (let i = 0; i < 50; i++) {
    const [sx, sy] = snowPts[i];
    const sc = pickNaturalScale(false);
    const rot = Math.round((rand() - 0.5) * 90);
    const sUse = document.createElementNS(ns, "use");
    sUse.setAttribute("href", `#${snowPool[i % snowPool.length]}`);
    sUse.setAttribute("transform", `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${rot}) scale(${sc})`);
    driftGroup.appendChild(sUse);
  }

  svg.appendChild(driftGroup);
  return svg;
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeText(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[‐‑‒–—−]/g, "-");
}

function buildWordVariants(rawWord) {
  const cleaned = String(rawWord || "").trim();
  if (!cleaned) return [];

  const parts = cleaned
    .split(/[,;/|]+/)
    .map(s => s.trim())
    .filter(Boolean);

  const variants = new Set();

  const addForms = token => {
    if (!token) return;
    variants.add(token);
    variants.add(normalizeText(token));

    // Dạng bỏ/thêm gạch nối (first-hand <-> firsthand)
    const noHyphen = token.replace(/[-‐‑‒–—−]+/g, "");
    if (noHyphen && noHyphen !== token) {
      variants.add(noHyphen);
      variants.add(normalizeText(noHyphen));
    }

    // Biến thể số nhiều / động từ chia phổ biến cho tiếng Anh
    if (/^[a-zA-Z'-]+$/.test(token)) {
      if (token.endsWith("ies") && token.length > 4) {
        variants.add(token.slice(0, -3) + "y");
      }
      if (/(ches|shes|xes|zes|sses)$/i.test(token)) {
        variants.add(token.slice(0, -2));
      }
      if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) {
        variants.add(token.slice(0, -1));
      }
      if (token.endsWith("ed") && token.length > 4) {
        variants.add(token.slice(0, -2));
        variants.add(token.slice(0, -1));
      }
      if (token.endsWith("ing") && token.length > 5) {
        variants.add(token.slice(0, -3));
        variants.add(token.slice(0, -3) + "e");
      }
      variants.add(token + "s");
      variants.add(token + "es");
      variants.add(token + "ed");
      variants.add(token + "ing");
    }
  };

  parts.forEach(part => {
    addForms(part);
    // Nếu là cụm từ, thử thêm từng từ dài >= 4 ký tự (bỏ qua từ nối phổ biến)
    const stopWords = new Set(["a", "an", "the", "to", "of", "in", "on", "at", "for", "with", "and", "or"]);
    part.split(/\s+/).forEach(w => {
      const bare = w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "");
      if (bare.length >= 4 && !stopWords.has(bare.toLowerCase())) {
        addForms(bare);
      }
    });
  });

  return [...variants].sort((a, b) => b.length - a.length);
}

function createBlankedSentence(example, word) {
  const sentence = String(example || "");
  const variants = buildWordVariants(word);
  if (variants.length === 0) return sentence;

  // 1. Khớp theo ranh giới từ (không phân biệt hoa/thường)
  for (const variant of variants) {
    const escaped = escapeRegExp(variant);
    if (/^[a-zA-Z0-9\s'-]+$/.test(variant)) {
      const boundaryRegex = new RegExp(`\\b${escaped}\\b`, "i");
      if (boundaryRegex.test(sentence)) {
        return sentence.replace(boundaryRegex, "_____");
      }
    }
  }

  // 2. Khớp trực tiếp (phù hợp tiếng Trung / cụm có ký tự đặc biệt)
  for (const variant of variants) {
    const escaped = escapeRegExp(variant);
    const plainRegex = new RegExp(escaped, "i");
    if (plainRegex.test(sentence)) {
      return sentence.replace(plainRegex, "_____");
    }
  }

  // 3. Khớp sau khi chuẩn hóa dấu/gạch nối (giữ nguyên vị trí ký tự bằng cách tìm index gần đúng)
  const normSentence = normalizeText(sentence);
  for (const variant of variants) {
    const normVariant = normalizeText(variant);
    const idx = normSentence.toLowerCase().indexOf(normVariant.toLowerCase());
    if (idx !== -1) {
      return sentence.slice(0, idx) + "_____" + sentence.slice(idx + normVariant.length);
    }
  }

  // Log để kiểm tra nhanh item nào trong JSON không khớp
  console.warn("[QuizFillBlank] Không khớp được chỗ trống:", { word, example });
  return sentence;
}

function isFillBlankActive() {
  const gameEl = document.getElementById("game");
  if (!gameEl) return false;
  return gameEl.dataset.activeGame === "fill-blank" && gameEl.querySelector(".card.has-snow-glass") !== null;
}

function syncSnowAlertBoxes() {
  const active = isFillBlankActive();
  ["messageBox", "alertBox"].forEach((id, idx) => {
    const el = document.getElementById(id);
    if (!el) return;

    const existingSvg = el.querySelector(":scope > .snow-glass-overlay");
    if (!active) {
      el.classList.remove("has-snow-glass");
      if (existingSvg) existingSvg.remove();
      return;
    }

    el.classList.add("has-snow-glass");
    if (!existingSvg) {
      const w = el.clientWidth || (id === "alertBox" ? 1100 : 1250);
      const h = el.clientHeight || (id === "alertBox" ? 600 : 585);
      el.prepend(createSnowGlassSVG(w, h, 900 + idx * 77, true));
    }
  });
}

function hookSnowAlertPopups() {
  if (snowPopupHooked) return;
  snowPopupHooked = true;

  ["showCustomAlert", "showMessage", "showAlertBox"].forEach(fnName => {
    const orig = window[fnName];
    if (typeof orig === "function" && !orig._snowHooked) {
      const wrapped = function (...args) {
        const res = orig.apply(this, args);
        if (isFillBlankActive()) {
          syncSnowAlertBoxes();
          requestAnimationFrame(() => syncSnowAlertBoxes());
        }
        return res;
      };
      wrapped._snowHooked = true;
      window[fnName] = wrapped;
    }
  });
}

function attachFillBlankGameObserver(container) {
  if (fillBlankGameObserver) {
    fillBlankGameObserver.disconnect();
    fillBlankGameObserver = null;
  }
  if (!container) return;

  fillBlankGameObserver = new MutationObserver(() => {
    if (!isFillBlankActive()) {
      container.dataset.activeGame = "";
      syncSnowAlertBoxes();
      fillBlankGameObserver.disconnect();
      fillBlankGameObserver = null;
    }
  });

  fillBlankGameObserver.observe(container, { childList: true });
}

// =====================================================
// BẮT ĐẦU TRÒ CHƠI 3: QUIZ FILL BLANK (ĐIỀN CHỖ TRỐNG)
// =====================================================
function startQuizFillBlank() {
  const validWords = words.filter(item => item && item.word && item.example);
  if (validWords.length === 0) {
    alert("⚠️ Không có từ vựng nào có cả từ và câu ví dụ!");
    return;
  }

  ensureSharedSnowDefs();
  hookSnowAlertPopups();

  const shuffled = [...validWords].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, Math.min(30, shuffled.length));

  const container = document.getElementById("game");
  if (!container) return;

  container.dataset.activeGame = "fill-blank";
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  const fragment = document.createDocumentFragment();

  selected.forEach((item, idx) => {
    const sentenceWithBlank = createBlankedSentence(item.example, item.word);
    const card = document.createElement("div");
    card.className = "card has-snow-glass";

    const sentenceEl = document.createElement("p");
    sentenceEl.className = "sentence";
    sentenceEl.textContent = sentenceWithBlank;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "quiz-input";
    input.name = `qfb_answer_${idx}_${Date.now()}`;
    input.placeholder = "Điền từ tiếng Trung";
    input.autocomplete = "off";
    input.autocapitalize = "off";
    input.spellcheck = false;
    input.setAttribute("autocomplete", "new-password");
    input.setAttribute("data-lpignore", "true");
    input.setAttribute("data-form-type", "other");
    input.value = "";

    // Nếu script khác/autofill bơm đáp án vào ô khi chưa focus thì dọn ngay
    let userTouched = false;
    input.addEventListener("focus", () => { userTouched = true; }, { once: true });
    input.addEventListener("input", () => {
      if (!userTouched && input.value.trim().toLowerCase() === String(item.word).trim().toLowerCase()) {
        input.value = "";
      }
    });

    const btn = document.createElement("button2");
    btn.type = "button";
    btn.textContent = "Check";

    card.append(sentenceEl, input, btn);
    card.prepend(createSnowGlassSVG(650, 260, 200 + idx * 19, false));

    btn.onclick = () => {
      if (input.value.trim().toLowerCase() === String(item.word).trim().toLowerCase()) {
        if (typeof showCustomAlert === "function") {
          showCustomAlert(item);
        } else if (typeof showMessage === "function") {
          showMessage(item);
        }
        syncSnowAlertBoxes();

        if (typeof addPoint === "function") {
          addPoint(item.word);
        }

        sentenceEl.textContent = item.example;
        currentItem = { ...item, resultType: "quiz_correct" };

        if ("speechSynthesis" in window && item.example) {
          speechSynthesis.cancel();
          const utterExample = new SpeechSynthesisUtterance(item.example);
          utterExample.lang = "zh-CN";
          speechSynthesis.speak(utterExample);
        }
      } else {
        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;font-size:2em;color:red;">❌ Sai! 错误! Cuòwù!, Xo-u-ù!</p>
            <p style="margin:5px 0;">Đáp án đúng: <b style="font-size:3em;">${item.word}</b></p>
          </div>
        `;
        if (typeof showAlertBox === "function") {
          showAlertBox(content, item);
        }
        syncSnowAlertBoxes();
        currentItem = { ...item, resultType: "quiz_wrong" };

        if ("speechSynthesis" in window) {
          speechSynthesis.cancel();
          if (item.word && /^[a-zA-Z\s]+$/.test(item.word)) {
            const utterWord = new SpeechSynthesisUtterance(item.word);
            utterWord.lang = "zh-CN";
            speechSynthesis.speak(utterWord);
          }
          if (item.example) {
            const utterExample = new SpeechSynthesisUtterance(item.example);
            utterExample.lang = "zh-CN";
            speechSynthesis.speak(utterExample);
          }
        }
      }
    };

    input.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        btn.click();
      }
    });

    fragment.appendChild(card);
  });

  container.replaceChildren(fragment);

  const clearPrefilledInputs = () => {
    container.querySelectorAll("input.quiz-input").forEach(inp => {
      if (inp.value && document.activeElement !== inp) {
        inp.value = "";
      }
    });
  };
  requestAnimationFrame(clearPrefilledInputs);
  setTimeout(clearPrefilledInputs, 200);
  setTimeout(clearPrefilledInputs, 800);

  syncSnowAlertBoxes();
  attachFillBlankGameObserver(container);

  const rect = container.getBoundingClientRect();
  window.scrollTo({ top: rect.top + window.scrollY, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", () => {
  hookSnowAlertPopups();
  const gameEl = document.getElementById("game");
  if (gameEl && isFillBlankActive()) {
    attachFillBlankGameObserver(gameEl);
  }
  syncSnowAlertBoxes();
});

// ====================================
// 4. TRÒ CHƠI 4: FLASHCARDS (THẺ TỪ)
// ====================================
function getFlashcardDecorHTML() {
  return `
    <!-- Bong bóng đã dời theo đúng mũi tên; thêm vòng tròn to/nhỏ mờ -->
    <svg class="fc-bg-bubbles" viewBox="0 0 650 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="fcBubbleSoftGrad" cx="45%" cy="40%" r="55%">
          <stop offset="0%" class="fc-bubble-soft-stop1" />
          <stop offset="100%" class="fc-bubble-soft-stop2" />
        </radialGradient>

        <radialGradient id="fcBubbleCoreGrad" cx="38%" cy="35%" r="65%">
          <stop offset="0%" class="fc-bubble-grad-stop1" />
          <stop offset="65%" class="fc-bubble-grad-stop2" />
          <stop offset="100%" class="fc-bubble-grad-stop3" />
        </radialGradient>

        <clipPath id="fcClipLinesLeft">
          <circle cx="132" cy="130" r="28" />
        </clipPath>

        <clipPath id="fcClipLinesRight">
          <circle cx="506" cy="162" r="30" />
        </clipPath>

        <clipPath id="fcClipLinesSmall">
          <circle cx="504" cy="84" r="22" />
        </clipPath>
      </defs>

      <!-- Các vòng tròn to mờ & nhỏ mờ tăng độ lung linh -->
      <circle cx="135" cy="70" r="68" fill="url(#fcBubbleSoftGrad)" />
      <circle cx="535" cy="168" r="76" fill="url(#fcBubbleSoftGrad)" />
      <circle cx="325" cy="124" r="94" fill="url(#fcBubbleSoftGrad)" />
      <circle cx="220" cy="184" r="50" fill="url(#fcBubbleSoftGrad)" />
      <circle cx="430" cy="64" r="48" fill="url(#fcBubbleSoftGrad)" />
      <circle cx="84" cy="196" r="36" fill="url(#fcBubbleSoftGrad)" />
      <circle cx="576" cy="54" r="38" fill="url(#fcBubbleSoftGrad)" />

      <!-- Vòng tròn viền mờ (đã dời vòng trên xuống dưới theo mũi tên vàng dài) -->
      <circle cx="382" cy="182" r="24" class="fc-bubble-ring-faint" />
      <circle cx="224" cy="168" r="30" class="fc-bubble-ring-faint" />
      <circle cx="445" cy="86" r="28" class="fc-bubble-ring-faint" />

      <!-- Bong bóng gradient đậm vòng trong, nhạt dần ra ngoài -->
      <circle cx="226" cy="112" r="24" fill="url(#fcBubbleCoreGrad)" />
      <circle cx="426" cy="132" r="24" fill="url(#fcBubbleCoreGrad)" />

      <!-- Bong bóng nhỏ mờ li ti -->
      <circle cx="164" cy="44" r="8.5" class="fc-bubble-tiny-fill" />
      <circle cx="274" cy="184" r="7" class="fc-bubble-tiny-fill" />
      <circle cx="386" cy="54" r="7.5" class="fc-bubble-tiny-fill" />
      <circle cx="468" cy="124" r="6.5" class="fc-bubble-tiny-fill" />
      <circle cx="172" cy="168" r="5.5" class="fc-bubble-tiny-fill" />
      <circle cx="578" cy="114" r="7.5" class="fc-bubble-tiny-fill" />
      <circle cx="325" cy="208" r="5.5" class="fc-bubble-tiny-fill" />
      <circle cx="360" cy="34" r="6" class="fc-bubble-tiny-fill" />
      <circle cx="96" cy="96" r="5" class="fc-bubble-tiny-fill" />
      <circle cx="556" cy="198" r="6" class="fc-bubble-tiny-fill" />

      <!-- Bong bóng nét kẻ bên trái -->
      <circle cx="132" cy="130" r="28" fill="url(#fcBubbleCoreGrad)" class="fc-bubble-outline" />
      <g clip-path="url(#fcClipLinesLeft)" class="fc-bubble-lines">
        <path d="M 102 107 Q 132 98 162 107" />
        <path d="M 100 113 Q 132 105 164 113" />
        <path d="M 100 119 Q 132 112 164 119" />
        <path d="M 100 125 Q 132 119 164 125" />
        <path d="M 100 131 Q 132 126 164 131" />
        <path d="M 100 137 Q 132 133 164 137" />
        <path d="M 102 143 Q 132 140 162 143" />
        <path d="M 105 149 Q 132 147 159 149" />
      </g>

      <!-- Bong bóng nét kẻ phải trên (dời chếch lên theo mũi tên) -->
      <circle cx="504" cy="84" r="22" fill="url(#fcBubbleCoreGrad)" class="fc-bubble-outline" />
      <g clip-path="url(#fcClipLinesSmall)" class="fc-bubble-lines">
        <path d="M 480 65 Q 504 58 528 65" />
        <path d="M 480 71 Q 504 65 528 71" />
        <path d="M 480 77 Q 504 72 528 77" />
        <path d="M 480 83 Q 504 79 528 83" />
        <path d="M 480 89 Q 504 86 528 89" />
        <path d="M 482 95 Q 504 93 526 95" />
        <path d="M 485 101 Q 504 99 523 101" />
      </g>

      <!-- Bong bóng nét kẻ phải dưới (dời chếch xuống trái theo mũi tên) -->
      <circle cx="506" cy="162" r="30" fill="url(#fcBubbleCoreGrad)" class="fc-bubble-outline" />
      <g clip-path="url(#fcClipLinesRight)" class="fc-bubble-lines">
        <path d="M 474 137 Q 506 128 538 137" />
        <path d="M 472 144 Q 506 136 540 144" />
        <path d="M 472 151 Q 506 144 540 151" />
        <path d="M 472 158 Q 506 152 540 158" />
        <path d="M 472 165 Q 506 160 540 165" />
        <path d="M 472 172 Q 506 168 540 172" />
        <path d="M 474 179 Q 506 176 538 179" />
        <path d="M 478 186 Q 506 184 534 186" />
      </g>
    </svg>

    <!-- Hoa văn 4 góc: mỗi thân chính có >= 5 lá nằm ngay trên thân (nhiều cỡ), hoa không đè nhau -->
    <svg class="fc-edge-ornaments" viewBox="0 0 650 240" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <g id="fcCornerSpray">
          <!-- Thân chính ngang (chạy từ gốc 0,0 sang phải) -->
          <path class="fc-corner-vine" d="M 0 0 C 18 2, 30 22, 50 18 C 68 14, 78 6, 94 12" />
          <path class="fc-corner-vine-thin" d="M 24 8 C 38 22, 54 32, 74 28" />

          <!-- Thân chính dọc (chạy từ gốc 0,0 xuống dưới) -->
          <path class="fc-corner-vine" d="M 0 0 C 2 18, 22 30, 18 50 C 14 68, 6 78, 12 94" />
          <path class="fc-corner-vine-thin" d="M 8 24 C 22 38, 32 54, 28 74" />

          <!-- >= 5 lá nằm trực tiếp trên thân chính ngang (đa dạng kích cỡ: lớn, vừa, nhỏ) -->
          <g transform="translate(14, 4) rotate(14) scale(1.2)">
            <path class="fc-corner-leaf" d="M 0 0 C 10 -7, 22 -5, 28 0 C 22 5, 10 7, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 25 0 M 10 -3 L 13 0 L 10 3" />
          </g>
          <g transform="translate(32, 14) rotate(24) scale(0.85)">
            <path class="fc-corner-leaf" d="M 0 0 C 9 -6, 19 -5, 24 0 C 19 5, 9 6, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 21 0" />
          </g>
          <g transform="translate(50, 18) rotate(-8) scale(1.1)">
            <path class="fc-corner-leaf" d="M 0 0 C 10 -7, 22 -5, 28 0 C 22 5, 10 7, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 25 0 M 11 -3 L 14 0 L 11 3" />
          </g>
          <g transform="translate(70, 11) rotate(10) scale(0.78)">
            <path class="fc-corner-leaf" d="M 0 0 C 9 -6, 18 -4, 23 0 C 18 4, 9 6, 0 0 Z" />
          </g>
          <g transform="translate(56, 28) rotate(18) scale(1.0)">
            <path class="fc-corner-leaf" d="M 0 0 C 9 -6, 20 -5, 25 0 C 20 5, 9 6, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 22 0" />
          </g>

          <!-- >= 5 lá nằm trực tiếp trên thân chính dọc (đa dạng kích cỡ: lớn, vừa, nhỏ) -->
          <g transform="translate(4, 14) rotate(76) scale(1.2)">
            <path class="fc-corner-leaf" d="M 0 0 C 10 -7, 22 -5, 28 0 C 22 5, 10 7, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 25 0 M 10 -3 L 13 0 L 10 3" />
          </g>
          <g transform="translate(14, 32) rotate(66) scale(0.85)">
            <path class="fc-corner-leaf" d="M 0 0 C 9 -6, 19 -5, 24 0 C 19 5, 9 6, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 21 0" />
          </g>
          <g transform="translate(18, 50) rotate(96) scale(1.12)">
            <path class="fc-corner-leaf" d="M 0 0 C 10 -7, 22 -5, 28 0 C 22 5, 10 7, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 25 0 M 11 -3 L 14 0 L 11 3" />
          </g>
          <g transform="translate(11, 70) rotate(82) scale(0.78)">
            <path class="fc-corner-leaf" d="M 0 0 C 9 -6, 18 -4, 23 0 C 18 4, 9 6, 0 0 Z" />
          </g>
          <g transform="translate(28, 56) rotate(72) scale(1.0)">
            <path class="fc-corner-leaf" d="M 0 0 C 9 -6, 20 -5, 25 0 C 20 5, 9 6, 0 0 Z" />
            <path class="fc-corner-vine-thin" d="M 2 0 L 22 0" />
          </g>

          <!-- Hoa 6 cánh & 5 cánh cách xa nhau, không đè lên nhau (phủ vùng khoanh tím) -->
          <g transform="translate(94, 12)">
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(60)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(120)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(180)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(240)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(300)" />
            <circle cx="0" cy="0" r="1.4" class="fc-corner-flower-hex" />
          </g>
          <g transform="translate(12, 94)">
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(60)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(120)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(180)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(240)" />
            <ellipse class="fc-corner-flower-hex" cx="0" cy="-4.8" rx="2.3" ry="4.8" transform="rotate(300)" />
            <circle cx="0" cy="0" r="1.4" class="fc-corner-flower-hex" />
          </g>
          <g transform="translate(46, 46)">
            <ellipse class="fc-corner-flower-petal" cx="0" cy="-4.6" rx="2.4" ry="4.6" />
            <ellipse class="fc-corner-flower-petal" cx="0" cy="-4.6" rx="2.4" ry="4.6" transform="rotate(72)" />
            <ellipse class="fc-corner-flower-petal" cx="0" cy="-4.6" rx="2.4" ry="4.6" transform="rotate(144)" />
            <ellipse class="fc-corner-flower-petal" cx="0" cy="-4.6" rx="2.4" ry="4.6" transform="rotate(216)" />
            <ellipse class="fc-corner-flower-petal" cx="0" cy="-4.6" rx="2.4" ry="4.6" transform="rotate(288)" />
          </g>
        </g>
      </defs>

      <!-- 4 góc thẻ -->
      <use href="#fcCornerSpray" x="0" y="0" />
      <use href="#fcCornerSpray" transform="translate(650, 0) scale(-1, 1)" />
      <use href="#fcCornerSpray" transform="translate(0, 240) scale(1, -1)" />
      <use href="#fcCornerSpray" transform="translate(650, 240) scale(-1, -1)" />
    </svg>
  `;
}

function startFlashcards() {
  if (!Array.isArray(words) || words.length === 0) {
    alert("⚠️ Bạn chưa nhập file JSON!");
    return;
  }

  const validWords = words.filter(item => item && item.word && item.meaning);
  if (validWords.length === 0) {
    alert("⚠️ Không có dữ liệu hợp lệ trong file JSON!");
    return;
  }

  const shuffled = [...validWords].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 30);

  const container = document.getElementById("game");
  container.innerHTML = "";
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  const decorHTML = getFlashcardDecorHTML();

  selected.forEach(item => {
    const card = document.createElement("div");
    card.className = "card fc-card";
    card.innerHTML = `
      ${decorHTML}
      <p><b>${item.word}</b></p>
      <p style="color:cyan;font-size:1.2em;">(${item.pronounce || "chưa có phiên âm"})</p>
      <p class="fc-flip-hint">🌷</p>
      <p class="hidden">${item.meaning}</p>
    `;

    const hint = card.querySelector(".fc-flip-hint");
    const hidden = card.querySelector(".hidden");
    hidden.style.display = "none";

    card.onclick = () => {
      const isHidden = hidden.style.display === "none";
      // Hiện/ẩn nghĩa & tự động ẩn/hiện dòng mời lật thẻ cho gọn
      hidden.style.display = isHidden ? "block" : "none";
      if (hint) {
        hint.style.display = isHidden ? "none" : "block";
      }

      // Phát âm từ (tiếng Trung)
      if (item.word && "speechSynthesis" in window) {
        speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(item.word);
        utter.lang = "zh-CN"; // phát âm tiếng Trung
        speechSynthesis.speak(utter);
      }
    };

    container.appendChild(card);
  });

  // Cuộn lên đầu vùng #game (đã có padding-top: 20px nên thụt xuống đúng 20px)
  const rect = container.getBoundingClientRect();
  const targetY = rect.top + window.scrollY;
  window.scrollTo({ top: targetY, behavior: "smooth" });
}

// =========================================
// 5. TRÒ CHƠI 5: MATCHING GAME (GHÉP ĐÔI)
// =========================================
let matchingRound = 1;

function startMatching() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning
  );
  if (validWords.length === 0) return;

  const pool = [...validWords];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const shuffled = pool.slice(0, Math.min(7, pool.length));
  const totalPairs = shuffled.length;
  let matchedCount = 0;

  const container = document.getElementById("game");
  container.innerHTML = `
    <div id="matching-round-header" style="padding-top:20px; text-align:center; box-sizing:border-box;">
      <div style="font-size:22px; font-weight:bold; margin-bottom:10px;">
        Vòng ${matchingRound}
      </div>
      <h2 style="font-size:36px; margin-bottom:10px;">
        Matching Game
      </h2>
    </div>
  `;

  const leftCol = shuffled
    .map(item => `<div class="match-word" data-word="${item.word}">${item.word}</div>`)
    .join("");

  const rightShuffled = [...shuffled];
  for (let i = rightShuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rightShuffled[i], rightShuffled[j]] = [rightShuffled[j], rightShuffled[i]];
  }
  const rightCol = rightShuffled
    .map(item => `<div class="match-meaning" data-word="${item.word}">${item.meaning}</div>`)
    .join("");

  const ringsHTML = Array(totalPairs).fill('<div class="ring"></div>').join("");

  container.innerHTML += `
    <div class="notebook-spread">
      <div class="card notebook-card">${leftCol}</div>
      <div class="notebook-rings">${ringsHTML}</div>
      <div class="card notebook-card">${rightCol}</div>
    </div>
  `;

  // Cuộn để chữ "Vòng 1" (đã có padding-top: 20px) nằm sát trên cách 20px như Hình 2
  const roundHeader = document.getElementById("matching-round-header");
  if (roundHeader) {
    const rect = roundHeader.getBoundingClientRect();
    const targetY = rect.top + window.scrollY;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }

  let selectedWord = null;

  document.querySelectorAll(".match-word").forEach(el => {
    el.onclick = () => {
      if (el.style.visibility === "hidden") return;
      document.querySelectorAll(".match-word").forEach(w => w.classList.remove("selected"));
      el.classList.add("selected");
      selectedWord = el.dataset.word;
    };
  });

  document.querySelectorAll(".match-meaning").forEach(el => {
    el.onclick = () => {
      if (el.style.visibility === "hidden" || !selectedWord) return;

      if (selectedWord === el.dataset.word) {
        alert("✅ Ghép đúng!");
        el.style.visibility = "hidden";

        const matchedWordEl = document.querySelector(`.match-word[data-word="${selectedWord}"]`);
        matchedWordEl.style.visibility = "hidden";
        matchedWordEl.classList.remove("selected");

        if (typeof addPoint === "function") {
          addPoint(`matching-r${matchingRound}-${selectedWord}`);
        }

        selectedWord = null;
        matchedCount += 1;

        if (matchedCount === totalPairs) {
          matchingRound += 1;
          setTimeout(() => {
            startMatching();
          }, 500);
        }
      } else {
        alert("❌ Sai! 错误! Cuòwù!, Xo-u-ù!, thử lại!");
      }
    };
  });
}

// ===========================================
// 6. TRÒ CHƠI 6: SPEED QUIZ (ĐUA THỜI GIAN)
// ===========================================
let sqActiveInterval = null;

// Thay thế 2 link ảnh góc trên trái & trên phải của bạn vào đây
const SQ_TOP_LEFT_IMG = "https://www.dropbox.com/scl/fi/imam23q7spfhc2lgxts0g/SQ_TOP_LEFT_IMG.png?rlkey=9ndtdvfyvn88ww373y7olxc9a&st=wdur126p&raw=1";
const SQ_TOP_RIGHT_IMG = "https://www.dropbox.com/scl/fi/vi5x3csq7z84qnvtrxz08/SQ_TOP_RIGHT_IMG.png?rlkey=z47yi2p4u0pmxr6xf312k4ydx&st=o5mrf9y5&raw=1";

// 28 biểu tượng ngộ nghĩnh liên quan đến đua xe & giao thông (không trùng lặp trên 28 vị trí)
const SQ_RACING_ICONS = [
  // 1. Cột đèn đỏ
  { glow: "#ef4444", svg: `<svg viewBox="0 0 40 40"><rect x="19" y="29" width="2" height="8" fill="#475569"/><rect x="13" y="4" width="14" height="25" rx="4" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/><circle cx="20" cy="10" r="3.4" fill="#ef4444"/><circle cx="20" cy="16.5" r="3.2" fill="#64748b" opacity="0.55"/><circle cx="20" cy="23" r="3.2" fill="#475569" opacity="0.55"/></svg>` },
  // 2. Ngọn lửa đang cháy
  { glow: "#fb923c", svg: `<svg viewBox="0 0 40 40"><path d="M20 5 C24 12, 31 15, 31 24 C31 30.5, 26 35, 20 35 C14 35, 9 30.5, 9 24 C9 18, 13 14, 15 10 C16 13, 18 14, 18 14 C17 10, 18 7, 20 5 Z" fill="#f97316" stroke="#9a3412" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 17 C22.5 21, 25 23, 25 27 C25 30.5, 22.8 33, 20 33 C17.2 33, 15 30.5, 15 27 C15 24, 17 22, 20 17 Z" fill="#fde047"/></svg>` },
  // 3. Xe đua thể thao
  { glow: "#f43f5e", svg: `<svg viewBox="0 0 40 40"><path d="M5 23 L10 17 L23 17 L30 20 L35 20 L35 25 L5 25 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 17 L16 13 L22 13 L25 17 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="1.2"/><circle cx="12" cy="25.5" r="4.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.4"/><circle cx="29" cy="25.5" r="4.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.4"/></svg>` },
  // 4. Nón bảo hiểm
  { glow: "#38bdf8", svg: `<svg viewBox="0 0 40 40"><path d="M8 23 C8 13, 14 9, 21 9 C28 9, 32 14, 32 21 L35 23 L24 23 L21 17 L15 23 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 23 L32 23 L30 27 L10 27 Z" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.3"/></svg>` },
  // 5. Áo bảo hộ lái xe
  { glow: "#facc15", svg: `<svg viewBox="0 0 40 40"><path d="M13 8 L17 12 L23 12 L27 8 L34 13 L30 20 L27 18 L27 33 L13 33 L13 18 L10 20 L6 13 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.5" stroke-linejoin="round"/><line x1="15" y1="26" x2="25" y2="26" stroke="#e2e8f0" stroke-width="2.5"/><line x1="15" y1="30" x2="25" y2="30" stroke="#e2e8f0" stroke-width="2"/></svg>` },
  // 6. Biển thông báo tốc độ (60)
  { glow: "#4ade80", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#ffffff" stroke="#ef4444" stroke-width="3.6"/><text x="20" y="24.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#111827">60</text></svg>` },
  // 7. Nón cam chặn xe
  { glow: "#fb923c", svg: `<svg viewBox="0 0 40 40"><polygon points="20,7 28,30 12,30" fill="#f97316" stroke="#7c2d12" stroke-width="1.5" stroke-linejoin="round"/><rect x="15" y="16" width="10" height="3.2" fill="#ffffff"/><rect x="13.5" y="23" width="13" height="3.2" fill="#ffffff"/><rect x="8" y="30" width="24" height="4" rx="1.5" fill="#ea580c" stroke="#7c2d12" stroke-width="1.3"/></svg>` },
  // 8. Cờ thông báo đua xe (cờ caro / hiệu lệnh)
  { glow: "#e2e8f0", svg: `<svg viewBox="0 0 40 40"><line x1="10" y1="6" x2="10" y2="35" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/><rect x="11" y="7" width="8" height="8" fill="#ffffff" stroke="#0f172a" stroke-width="1"/><rect x="19" y="7" width="8" height="8" fill="#0f172a"/><rect x="11" y="15" width="8" height="8" fill="#0f172a"/><rect x="19" y="15" width="8" height="8" fill="#ffffff" stroke="#0f172a" stroke-width="1"/></svg>` },
  // 9. Còi thông báo (còi hơi / kèn)
  { glow: "#fbbf24", svg: `<svg viewBox="0 0 40 40"><path d="M10 17 L18 17 L29 10 L29 30 L18 23 L10 23 Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 23 L15 32 L19 32 L17 23 Z" fill="#d97706" stroke="#78350f" stroke-width="1.3"/><path d="M32 15 Q35 20 32 25" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/></svg>` },
  // 10. Biển cấm (vạch ngang cấm vào)
  { glow: "#f87171", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.6"/><rect x="9" y="17.5" width="22" height="5" rx="2" fill="#ffffff"/></svg>` },
  // 11. Công an / Cảnh sát giao thông
  { glow: "#60a5fa", svg: `<svg viewBox="0 0 40 40"><path d="M9 14 L31 14 L28 9 L12 9 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><rect x="18" y="10" width="4" height="3.5" rx="0.8" fill="#facc15"/><circle cx="20" cy="22" r="7.5" fill="#fde68a" stroke="#78350f" stroke-width="1.3"/><circle cx="17.5" cy="21" r="1.1" fill="#1e293b"/><circle cx="22.5" cy="21" r="1.1" fill="#1e293b"/><path d="M17.5 25 Q20 27 22.5 25" fill="none" stroke="#991b1b" stroke-width="1.4" stroke-linecap="round"/><path d="M11 34 C11 29.5, 29 29.5, 29 34 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="1.3"/></svg>` },
  // 12. Xe tải / Xe khách giao thông
  { glow: "#34d399", svg: `<svg viewBox="0 0 40 40"><rect x="6" y="12" width="18" height="13" rx="2" fill="#10b981" stroke="#064e3b" stroke-width="1.4"/><path d="M24 15 L31 15 L34 19 L34 25 L24 25 Z" fill="#34d399" stroke="#064e3b" stroke-width="1.4" stroke-linejoin="round"/><rect x="26" y="17" width="5" height="4" rx="0.8" fill="#e0f2fe"/><circle cx="12" cy="26.5" r="4" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.3"/><circle cx="29" cy="26.5" r="4" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.3"/></svg>` },
  // 13. Xe máy / Mô tô giao thông
  { glow: "#c084fc", svg: `<svg viewBox="0 0 40 40"><circle cx="10.5" cy="27" r="4.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.3"/><circle cx="29.5" cy="27" r="4.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.3"/><path d="M11 26 L18 19 L25 19 L29 26" fill="none" stroke="#a855f7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M23 19 L26 13 L30 13" fill="none" stroke="#334155" stroke-width="2.2" stroke-linecap="round"/></svg>` },
  // 14. Cúp vô địch đua xe
  { glow: "#facc15", svg: `<svg viewBox="0 0 40 40"><path d="M12 9 H28 V18 C28 23, 24.5 26, 20 26 C15.5 26, 12 23, 12 18 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/><path d="M12 12 H7 C7 17, 9.5 19.5, 12 19.5" fill="none" stroke="#eab308" stroke-width="2"/><path d="M28 12 H33 C33 17, 30.5 19.5, 28 19.5" fill="none" stroke="#eab308" stroke-width="2"/><rect x="18" y="26" width="4" height="5" fill="#ca8a04"/><rect x="13" y="31" width="14" height="3.5" rx="1.2" fill="#854d0e"/></svg>` },
  // 15. Lốp xe đua
  { glow: "#94a3b8", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12.5" fill="#1e293b" stroke="#0f172a" stroke-width="2"/><circle cx="20" cy="20" r="6.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/><circle cx="20" cy="20" r="2.5" fill="#ef4444"/></svg>` },
  // 16. Đồng hồ tốc độ
  { glow: "#22d3ee", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="13" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><path d="M12 25 A9 9 0 1 1 28 25" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/><line x1="20" y1="21" x2="26" y2="15" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="21" r="2.2" fill="#facc15"/></svg>` },
  // 17. Bình nhiên liệu / xăng
  { glow: "#fb7185", svg: `<svg viewBox="0 0 40 40"><rect x="10" y="10" width="15" height="22" rx="3" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.5"/><rect x="13" y="13" width="9" height="6" rx="1" fill="#bae6fd"/><path d="M25 15 L29 15 L29 27 C29 29, 32 29, 32 26 L32 19" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round"/><rect x="8" y="32" width="19" height="3" rx="1" fill="#334155"/></svg>` },
  // 18. Biển cảnh báo tam giác
  { glow: "#fde047", svg: `<svg viewBox="0 0 40 40"><polygon points="20,7 34,31 6,31" fill="#facc15" stroke="#ef4444" stroke-width="2.6" stroke-linejoin="round"/><rect x="18.6" y="15" width="2.8" height="8.5" rx="1" fill="#111827"/><circle cx="20" cy="27" r="1.7" fill="#111827"/></svg>` },
  // 19. Xe buýt giao thông
  { glow: "#60a5fa", svg: `<svg viewBox="0 0 40 40"><rect x="7" y="10" width="26" height="16" rx="3.5" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.5"/><rect x="10" y="13" width="5.5" height="5" rx="1" fill="#e0f2fe"/><rect x="17.2" y="13" width="5.5" height="5" rx="1" fill="#e0f2fe"/><rect x="24.5" y="13" width="5.5" height="5" rx="1" fill="#e0f2fe"/><circle cx="13" cy="27.5" r="3.5" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.2"/><circle cx="27" cy="27.5" r="3.5" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.2"/></svg>` },
  // 20. Biển tốc độ tối đa 80
  { glow: "#fb923c", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#fef9c3" stroke="#ea580c" stroke-width="3.4"/><text x="20" y="24.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#9a3412">80</text></svg>` },
  // 21. Cờ xanh hiệu lệnh
  { glow: "#4ade80", svg: `<svg viewBox="0 0 40 40"><line x1="10" y1="6" x2="10" y2="35" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/><path d="M11 8 C17 5, 23 11, 29 8 L29 20 C23 23, 17 17, 11 20 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.4" stroke-linejoin="round"/></svg>` },
  // 22. Đèn pha xe chiếu sáng
  { glow: "#fef08a", svg: `<svg viewBox="0 0 40 40"><path d="M11 12 C18 12, 22 16, 22 20 C22 24, 18 28, 11 28 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/><line x1="25" y1="15" x2="34" y2="12" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/><line x1="26" y1="20" x2="35" y2="20" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/><line x1="25" y1="25" x2="34" y2="28" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/></svg>` },
  // 23. Chìa khóa khởi động xe
  { glow: "#f472b6", svg: `<svg viewBox="0 0 40 40"><circle cx="14" cy="20" r="6.5" fill="none" stroke="#facc15" stroke-width="3"/><line x1="20.5" y1="20" x2="33" y2="20" stroke="#facc15" stroke-width="3" stroke-linecap="round"/><line x1="28" y1="20" x2="28" y2="25" stroke="#facc15" stroke-width="2.6" stroke-linecap="round"/><line x1="32" y1="20" x2="32" y2="24" stroke="#facc15" stroke-width="2.6" stroke-linecap="round"/></svg>` },
  // 24. Cờ đỏ cảnh báo
  { glow: "#f87171", svg: `<svg viewBox="0 0 40 40"><line x1="10" y1="6" x2="10" y2="35" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/><path d="M11 8 C17 11, 23 5, 29 8 L29 20 C23 17, 17 23, 11 20 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.4" stroke-linejoin="round"/></svg>` },
  // 25. Xe con giao thông vàng
  { glow: "#fbbf24", svg: `<svg viewBox="0 0 40 40"><path d="M7 23 L10 16 L15 12 H25 L30 16 L33 23 V27 H7 Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 16 L15.5 13.5 H24.5 L28 16 Z" fill="#e0f2fe"/><circle cx="12" cy="27.5" r="3.6" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.2"/><circle cx="28" cy="27.5" r="3.6" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.2"/></svg>` },
  // 26. Rào chắn giao thông sọc đỏ trắng
  { glow: "#fb923c", svg: `<svg viewBox="0 0 40 40"><rect x="6" y="13" width="28" height="9" rx="2" fill="#ffffff" stroke="#1e293b" stroke-width="1.4"/><path d="M11 13 L16 22 M20 13 L25 22 M29 13 L33 20" stroke="#ef4444" stroke-width="3"/><line x1="11" y1="22" x2="11" y2="33" stroke="#475569" stroke-width="2.6" stroke-linecap="round"/><line x1="29" y1="22" x2="29" y2="33" stroke="#475569" stroke-width="2.6" stroke-linecap="round"/></svg>` },
  // 27. Biển chỉ hướng rẽ phải
  { glow: "#38bdf8", svg: `<svg viewBox="0 0 40 40"><rect x="7" y="7" width="26" height="26" rx="5" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.6"/><path d="M15 27 V17 C15 14.5, 17 13, 19.5 13 H25" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="22,10 25.5,13 22,16" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  // 28. Tia sét tăng tốc
  { glow: "#c084fc", svg: `<svg viewBox="0 0 40 40"><polygon points="23,5 10,22 19,22 17,35 30,18 21,18" fill="#facc15" stroke="#9333ea" stroke-width="1.6" stroke-linejoin="round"/></svg>` }
];

function renderSpeedQuizRacingBorder(layerEl) {
  if (!layerEl) return;
  layerEl.innerHTML = "";

  // Chia đều biểu tượng đua xe & giao thông quanh 4 cạnh khung (trên: 9, dưới: 9, trái: 5, phải: 5 => 28 vị trí)
  const topCount = 9;
  const topStartX = 6;
  const topEndX = 94;
  const topStep = (topEndX - topStartX) / (topCount - 1);

  const bottomCount = 9;
  const bottomStartX = 6;
  const bottomEndX = 94;
  const bottomStep = (bottomEndX - bottomStartX) / (bottomCount - 1);

  const leftCount = 5;
  const leftStartY = 16;
  const leftEndY = 84;
  const leftStep = (leftEndY - leftStartY) / (leftCount - 1);

  const rightCount = 5;
  const rightStartY = 16;
  const rightEndY = 84;
  const rightStep = (rightEndY - rightStartY) / (rightCount - 1);

  const positions = [
    ...Array.from({ length: topCount }, (_, i) => ({
      x: Number((topStartX + i * topStep).toFixed(2)),
      y: 0,
      rot: -12 + (i % 3) * 12
    })),
    ...Array.from({ length: bottomCount }, (_, i) => ({
      x: Number((bottomStartX + i * bottomStep).toFixed(2)),
      y: 100,
      rot: 10 - (i % 3) * 10
    })),
    ...Array.from({ length: leftCount }, (_, i) => ({
      x: 0,
      y: Number((leftStartY + i * leftStep).toFixed(2)),
      rot: -8 + (i % 2) * 16
    })),
    ...Array.from({ length: rightCount }, (_, i) => ({
      x: 100,
      y: Number((rightStartY + i * rightStep).toFixed(2)),
      rot: 8 - (i % 2) * 16
    }))
  ];

  // Xáo trộn 28 icon không trùng lặp
  const uniqueIcons = [...SQ_RACING_ICONS];
  for (let i = uniqueIcons.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniqueIcons[i], uniqueIcons[j]] = [uniqueIcons[j], uniqueIcons[i]];
  }

  positions.forEach((pos, idx) => {
    const icon = uniqueIcons[idx];
    const el = document.createElement("span");
    el.className = "sq-racing-icon";
    el.innerHTML = icon.svg;
    el.style.left = `${pos.x}%`;
    el.style.top = `${pos.y}%`;
    el.style.setProperty("--r-rot", `${pos.rot}deg`);
    el.style.setProperty("--r-glow", icon.glow);
    el.style.setProperty("--r-dur", `${(2.5 + (idx % 5) * 0.3).toFixed(2)}s`);
    el.style.setProperty("--r-delay", `${((idx * 0.15) % 2.1).toFixed(2)}s`);
    layerEl.appendChild(el);
  });
}

function speakSpeedQuizWord(word) {
  if (!word) return;
  if (typeof speakText === "function") {
    speakText(word, "zh-CN");
  } else if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = "zh-CN";
    speechSynthesis.speak(utter);
  }
}

function scrollSpeedQuizIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 200);
  });
}

function startSpeedQuiz() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có dữ liệu từ vựng hợp lệ trong file JSON!");
    return;
  }

  if (sqActiveInterval) {
    clearInterval(sqActiveInterval);
    sqActiveInterval = null;
  }

  const totalQuestions = 5;
  const roundSeconds = 20;
  let score = 0;
  let index = 0;

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="sq-wrapper" style="display:flex; justify-content:center; width:100%;">
      <div class="sq-frame">
        <div id="sq-border-layer" class="sq-border-layer"></div>
        <div class="card sq-card">
          <img src="${SQ_TOP_LEFT_IMG}" alt="Speed Top Left" class="sq-corner sq-corner-left" />
          <img src="${SQ_TOP_RIGHT_IMG}" alt="Speed Top Right" class="sq-corner sq-corner-right" />
          <h2 class="sq-title">Speed Quiz</h2>
          <div class="sq-top-bar">
            <span id="sq-progress">Câu 1/${totalQuestions} • Điểm: 0</span>
            <span id="timer" class="sq-timer">⏳ ${roundSeconds}s</span>
          </div>
          <div id="quizArea" style="width:100%;"></div>
        </div>
      </div>
    </div>
  `;

  renderSpeedQuizRacingBorder(document.getElementById("sq-border-layer"));
  scrollSpeedQuizIntoView(container.querySelector(".sq-frame"));

  function clearSpeedTimer() {
    if (sqActiveInterval) {
      clearInterval(sqActiveInterval);
      sqActiveInterval = null;
    }
  }

  function finishSpeedQuiz() {
    clearSpeedTimer();
    const quizArea = document.getElementById("quizArea");
    const progressEl = document.getElementById("sq-progress");
    if (progressEl) {
      progressEl.textContent = `Hoàn thành ${totalQuestions}/${totalQuestions} câu`;
    }

    const rankText =
      score === totalQuestions
        ? "🏆 Tuyệt đối! Phản xạ cực nhanh!"
        : score >= 3
        ? "👍 Làm tốt lắm! Thử chinh phục điểm tối đa nhé!"
        : "💪 Cố gắng thêm nhé! Bấm chơi lại để thử thách bản thân!";

    quizArea.innerHTML = `
      <div class="sq-summary">
        <p style="margin:6px 0; color:#2e7d32;">🏁 Kết thúc!</p>
        <p style="margin:6px 0;">Điểm số: <b>${score}/${totalQuestions}</b></p>
        <p style="margin:10px 0 18px 0; font-size:23px;">${rankText}</p>
        <button type="button" id="sq-restart" class="sq-restart-btn">🔄 Chơi lại</button>
      </div>
    `;

    document.getElementById("sq-restart").onclick = () => {
      startSpeedQuiz();
    };

    alert("Kết thúc! Điểm số: " + score);
  }

  function nextQuestion() {
    clearSpeedTimer();

    if (index >= totalQuestions) {
      finishSpeedQuiz();
      return;
    }

    const item = validWords[Math.floor(Math.random() * validWords.length)];
    const quizArea = document.getElementById("quizArea");
    const progressEl = document.getElementById("sq-progress");
    const timerEl = document.getElementById("timer");

    progressEl.textContent = `Câu ${index + 1}/${totalQuestions} • Điểm: ${score}`;

    quizArea.innerHTML = `
      <div class="sq-word-box">
        <span class="sq-word">${item.word}</span>
        ${item.type ? `<span class="sq-type">(${item.type})</span>` : ""}
        <button type="button" id="sq-speak" class="sq-speak-btn">🔊 Đọc</button>
      </div>
      <div class="sq-controls">
        <input type="text" id="answer" class="sq-input text-area2" placeholder="Nhập nghĩa tiếng Việt" autocomplete="off">
        <button type="button" id="checkBtn" class="sq-check-btn">Check</button>
      </div>
      <div class="sq-bottom-stripe">
        <!-- Hình 1 -->
        <img 
          src="https://www.dropbox.com/scl/fi/ncszkvd2fm3g78zh0bzpm/Speed-Quiz-1.png?rlkey=sxual3apuc09vnatkdkl7qt38&st=w7notpmt&raw=1" 
          alt="Speed Stripe 1" 
        />
        <!-- Hình 2 -->
        <img 
          src="https://www.dropbox.com/scl/fi/uly3sp4nti71h50oj4pmk/Speed-Quiz-2.png?rlkey=td00shjq7okhvbqenxaamb8ao&st=bivy9m2s&raw=1" 
          alt="Speed Stripe 2" 
        />
        <!-- Hình 3 -->
        <img 
          src="https://www.dropbox.com/scl/fi/wn7qk1hzyl26a62zy3yk7/Speed-Quiz-3.png?rlkey=kpaox5t1mbxjxjaum2vufvj46&st=uc4rdfut&raw=1" 
          alt="Speed Stripe 3" 
        />
        <!-- Hình 4 -->
        <img 
          src="https://www.dropbox.com/scl/fi/wn7qk1hzyl26a62zy3yk7/Speed-Quiz-3.png?rlkey=kpaox5t1mbxjxjaum2vufvj46&st=uc4rdfut&raw=1" 
          alt="Speed Stripe 4" 
        />
        <!-- Hình 5 -->
        <img 
          src="https://www.dropbox.com/scl/fi/wn7qk1hzyl26a62zy3yk7/Speed-Quiz-3.png?rlkey=kpaox5t1mbxjxjaum2vufvj46&st=uc4rdfut&raw=1" 
          alt="Speed Stripe 5" 
        />
        <!-- Hình 6 -->
        <img 
          src="https://www.dropbox.com/scl/fi/wn7qk1hzyl26a62zy3yk7/Speed-Quiz-3.png?rlkey=kpaox5t1mbxjxjaum2vufvj46&st=uc4rdfut&raw=1" 
          alt="Speed Stripe 6" 
        />
        <!-- Hình 7 -->
        <img 
          src="https://www.dropbox.com/scl/fi/wn7qk1hzyl26a62zy3yk7/Speed-Quiz-3.png?rlkey=kpaox5t1mbxjxjaum2vufvj46&st=uc4rdfut&raw=1" 
          alt="Speed Stripe 7" 
        />
        <!-- Hình 8 -->
        <img 
          src="https://www.dropbox.com/scl/fi/t6d7qhwz968xg0hl759hs/Speed-Quiz-6.png?rlkey=wnowhjb7e0xvnmaogakp5zi6m&st=960piv89&raw=1" 
          alt="Speed Stripe 8" 
        />
      </div>
    `;

    const answerInput = document.getElementById("answer");
    const checkBtn = document.getElementById("checkBtn");
    const speakBtn = document.getElementById("sq-speak");

    answerInput.focus({ preventScroll: true });

    speakBtn.onclick = () => {
      speakSpeedQuizWord(item.word);
      answerInput.focus({ preventScroll: true });
    };

    let timeLeft = roundSeconds;
    timerEl.textContent = `⏳ ${timeLeft}s`;
    timerEl.classList.remove("urgent");

    sqActiveInterval = setInterval(() => {
      timeLeft--;
      timerEl.textContent = `⏳ ${timeLeft}s`;
      if (timeLeft <= 5) {
        timerEl.classList.add("urgent");
      }

      if (timeLeft <= 0) {
        clearSpeedTimer();
        alert("❌ Hết giờ! Đáp án: " + item.meaning);
        index++;
        nextQuestion();
      }
    }, 1000);

    function submitAnswer() {
      clearSpeedTimer();
      const ans = answerInput.value.trim();
      if (ans.toLowerCase() === String(item.meaning).trim().toLowerCase()) {
        score++;
        alert("✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!");
        if (typeof addPoint === "function") {
          addPoint(item.word); // 👉 cộng điểm ngay khi đúng, dùng từ tiếng Trung làm ID
        }
      } else {
        alert("❌ Sai! 错误! Cuòwù!, Xo-u-ù!. Đáp án: " + item.meaning);
      }
      index++;
      nextQuestion();
    }

    checkBtn.onclick = submitAnswer;

    answerInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        submitAnswer();
      }
    });
  }

  nextQuestion();
}

// ===================================
// 7. TRÒ CHƠI 7: HANGMAN (ĐOÁN CHỮ)
// ===================================
let hangmanRound = 1;

// 2 ảnh góc trên
const HM_TOP_LEFT_IMG = "https://www.dropbox.com/scl/fi/1o86eki8p95hcewdozo69/HM_TOP_LEFT_IMG.webp?rlkey=l2jvisriqosun01ztrh2vkntu&st=uszmfmjx&raw=1";
const HM_TOP_RIGHT_IMG = "https://www.dropbox.com/scl/fi/imsycqfwv02m3eunw4tuy/HM_TOP_RIGHT_IMG.png?rlkey=sir2l1023vwt6ucho5mml4s58&st=am0iw1dy&raw=1";

// 2 ảnh liền nhau ở dưới nút Guess / ô nhập
const HM_BOTTOM_LEFT_IMG = "https://www.dropbox.com/scl/fi/spztp0l42vef5cee9ixov/HM_BOTTOM_LEFT_IMG.png?rlkey=dm7i9brtjfrpqn8gt9sc0s7tf&st=dqb1c313&raw=1";
const HM_BOTTOM_RIGHT_IMG = "https://www.dropbox.com/scl/fi/n6fscy670e8o1cuy7eydv/HM_BOTTOM_RIGHT_IMG_2.webp?rlkey=6eu51ybldogfksqs4y53uamvx&st=0yakh95m&raw=1";

// Thay link ảnh của bạn vào 2 biến góc dưới trái & góc dưới phải dưới đây
const HM_CORNER_BOTTOM_LEFT_IMG = "https://www.dropbox.com/scl/fi/tx7cy1bo8qf52vwanedrh/HM_CORNER_BOTTOM_LEFT_IMG.png?rlkey=xfghdt433lx78faomy70kf1iz&st=l4bjrxbf&raw=1";
const HM_CORNER_BOTTOM_RIGHT_IMG = "https://www.dropbox.com/scl/fi/o80x7nfdckpdvl829y71j/HM_CORNER_BOTTOM_RIGHT_IMG.png?rlkey=7nnw62djg21vtiaaxtzox22zm&st=2emvuul4&raw=1";

function escapeHangmanText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Che từ gốc nếu xuất hiện trong definition / definitionTranslation / usageNote / usageNoteTranslation
function maskHangmanTargetWord(text, targetWord) {
  if (!text || String(text).trim() === "") return "(trống)";
  const safeText = escapeHangmanText(text);
  if (!targetWord) return safeText;
  const escapedWord = String(targetWord).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`\\b${escapedWord}\\b`, "gi");
  return safeText.replace(regex, "_____");
}

function setHangmanRepeatButtonVisible(visible) {
  const alertBox = document.getElementById("alertBox");
  if (!alertBox) return;

  const buttons = alertBox.querySelectorAll("button, button2");
  buttons.forEach(btn => {
    const onclickAttr = (btn.getAttribute("onclick") || "").toLowerCase();
    const labelText = (btn.textContent || "").trim().toLowerCase();
    if (onclickAttr.includes("repeatutter") || labelText.includes("nói lại")) {
      btn.style.display = visible ? "" : "none";
    }
  });
}

if (typeof window.closeAlert === "function" && !window.__hmRepeatBtnCloseWrapped) {
  const origCloseAlert = window.closeAlert;
  window.closeAlert = function (...args) {
    setHangmanRepeatButtonVisible(true);
    return origCloseAlert.apply(this, args);
  };
  window.__hmRepeatBtnCloseWrapped = true;
}

function openHangmanAlertBox(htmlContent, item, options = {}) {
  const { showRepeatButton = true } = options;

  if (typeof showAlertBox === "function") {
    showAlertBox(htmlContent, item);
  } else {
    const alertBox = document.getElementById("alertBox");
    const alertContent = document.getElementById("alertContent");
    const overlay = document.getElementById("overlay");

    if (alertContent) {
      alertContent.innerHTML = htmlContent;
    }
    if (alertBox) {
      alertBox.style.display = "block";
    }
    if (overlay) {
      overlay.style.display = "block";
    }
  }

  requestAnimationFrame(() => {
    setHangmanRepeatButtonVisible(showRepeatButton);
  });
}

function buildHangmanWrongOrRepeatHtml(headerHtml, livesLeft, item) {
  const safeLives = Math.max(0, Number(livesLeft) || 0);
  const defEn = maskHangmanTargetWord(item && item.definition, item && item.word);
  const defVi = maskHangmanTargetWord(item && item.definitionTranslation, item && item.word);
  const noteEn = maskHangmanTargetWord(item && item.usageNote, item && item.word);
  const noteVi = maskHangmanTargetWord(item && item.usageNoteTranslation, item && item.word);

  return `
    <div style="text-align:center;">
      ${headerHtml}
      <hr style="opacity:0.28; margin:10px 0;">
      <p style="margin:6px 0; font-size:1.25em;">
        <b>Bạn còn <span style="color:#facc15; text-shadow: 0 0 6px rgba(0,0,0,0.45);">${safeLives}</span> lượt để chơi trò này</b>
      </p>
      <hr style="opacity:0.28; margin:10px 0;">
      <p style="margin:5px 0; font-size:1.08em; text-align:left; color:#2dd4bf;">
        <b>Definition (EN):</b> ${defEn}
      </p>
      <p style="margin:5px 0; font-size:1.08em; text-align:left; color:#38bdf8;">
        <b>Định nghĩa (VI):</b> ${defVi}
      </p>
      <hr style="opacity:0.28; margin:10px 0;">
      <p class="hm-ink-adaptive" style="margin:5px 0; font-size:1.08em; text-align:left; color:limegreen;">
        <b>Usage Note (EN):</b> ${noteEn}
      </p>
      <p style="margin:5px 0; font-size:1.08em; text-align:left; color:#e879f9;">
        <b>Ghi chú (VI):</b> ${noteVi}
      </p>
      <hr style="opacity:0.28; margin:10px 0;">
      <p style="margin:8px 0 4px 0; font-size:1.22em; font-weight:400; color:#fb923c;">
        (Hãy điền một từ khác tiếp theo để dễ đoán chữ hơn)
      </p>
    </div>
  `;
}

function shuffleHangmanArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function scrollHangmanIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const offsetTop = Math.max(10, Math.round((window.innerHeight - rect.height) * 0.35));
    const targetY = Math.max(0, rect.top + window.scrollY - offsetTop - 25);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

// Ưu tiên chọn giọng nam tiếng Anh nếu có trên hệ thống
function pickMaleEnglishVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = speechSynthesis.getVoices() || [];
  const enVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith("en"));
  if (enVoices.length === 0) return null;

  const maleKeywords = [
    "male", "david", "mark", "guy", "ryan", "george", "daniel",
    "arthur", "james", "thomas", "brian", "christopher", "eric", "steffan"
  ];
  const femaleKeywords = [
    "female", "zira", "aria", "jenny", "samantha", "victoria",
    "susan", "hazel", "linda", "catherine", "michelle", "olivia", "ava"
  ];

  const explicitMale = enVoices.find(v => {
    const n = (v.name || "").toLowerCase();
    return maleKeywords.some(k => n.includes(k)) && !femaleKeywords.some(fk => n.includes(fk));
  });
  if (explicitMale) return explicitMale;

  const nonFemale = enVoices.find(v => {
    const n = (v.name || "").toLowerCase();
    return !femaleKeywords.some(fk => n.includes(fk));
  });
  return nonFemale || enVoices[0];
}

// Đọc lần lượt: phát âm từ (word) trước, rồi mới tới câu ví dụ (example) bằng giọng nam âm lượng chuẩn
function speakHangmanAnswer(item, fallbackText) {
  const wordPart = (item && item.word) ? String(item.word).trim() : String(fallbackText || "").trim();
  const examplePart = (item && item.example) ? String(item.example).trim() : "";

  const queue = [];
  if (wordPart) queue.push({ text: wordPart, lang: "en-US" });
  if (examplePart && examplePart.toLowerCase() !== wordPart.toLowerCase()) {
    queue.push({ text: examplePart, lang: "en-US" });
  }
  if (queue.length === 0) return false;

  if (typeof speakSequence === "function") {
    speakSequence(queue);
    return true;
  }

  if (!("speechSynthesis" in window)) return false;

  speechSynthesis.cancel();
  const maleVoice = pickMaleEnglishVoice();

  const speakAt = (idx) => {
    if (idx >= queue.length) return;
    const entry = queue[idx];
    const utter = new SpeechSynthesisUtterance(entry.text);
    utter.lang = maleVoice ? maleVoice.lang : entry.lang;
    if (maleVoice) utter.voice = maleVoice;
    utter.rate = 0.95;
    utter.volume = 1;
    utter.onend = () => speakAt(idx + 1);
    utter.onerror = () => speakAt(idx + 1);
    speechSynthesis.speak(utter);
  };

  speakAt(0);
  return true;
}

function getBirthdayBalloonSvg(palette) {
  return `
    <svg viewBox="0 0 36 48">
      <path d="M18 32 Q15 38 19 42 Q22 45 17 47" fill="none" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/>
      <polygon points="15.5,31 20.5,31 18,28" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <ellipse cx="18" cy="16.5" rx="12" ry="14" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="1.6"/>
      <ellipse cx="13.5" cy="11.5" rx="3" ry="5.5" transform="rotate(-22 13.5 11.5)" fill="#ffffff" opacity="0.55"/>
    </svg>
  `;
}

function renderHangmanLettersAndBalloonsBorder(layerEl) {
  if (!layerEl) return;
  layerEl.innerHTML = "";

  const letterGlowPalettes = [
    { border: "#f472b6", glow: "rgba(244, 114, 182, 0.95)" },
    { border: "#38bdf8", glow: "rgba(56, 189, 248, 0.95)" },
    { border: "#facc15", glow: "rgba(250, 204, 21, 0.95)" },
    { border: "#c084fc", glow: "rgba(192, 132, 252, 0.95)" },
    { border: "#4ade80", glow: "rgba(74, 222, 128, 0.95)" },
    { border: "#fb923c", glow: "rgba(251, 146, 60, 0.95)" }
  ];

  const balloonPalettes = [
    { fill: "#f43f5e", stroke: "#881337", glow: "rgba(244, 63, 94, 0.65)" },
    { fill: "#38bdf8", stroke: "#0369a1", glow: "rgba(56, 189, 248, 0.65)" },
    { fill: "#facc15", stroke: "#854d0e", glow: "rgba(250, 204, 21, 0.65)" },
    { fill: "#a855f7", stroke: "#581c87", glow: "rgba(168, 85, 247, 0.65)" },
    { fill: "#22c55e", stroke: "#14532d", glow: "rgba(34, 197, 94, 0.65)" },
    { fill: "#fb923c", stroke: "#9a3412", glow: "rgba(251, 146, 60, 0.65)" },
    { fill: "#ec4899", stroke: "#831843", glow: "rgba(236, 72, 153, 0.65)" }
  ];

  const alphabet = shuffleHangmanArray("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
  const shuffledLetterPalettes = shuffleHangmanArray(letterGlowPalettes);

  const letterSlots = [
    { x: 9, y: -1.5, rot: -10 },
    { x: 20, y: 1.5, rot: 8 },
    { x: 32, y: -1.5, rot: -6 },
    { x: 44, y: 1.5, rot: 7 },
    { x: 56, y: -1.5, rot: -7 },
    { x: 68, y: 1.5, rot: 6 },
    { x: 80, y: -1.5, rot: -8 },
    { x: 91, y: 1.5, rot: 10 },
    { x: 9, y: 101.5, rot: 10 },
    { x: 20, y: 98.5, rot: -8 },
    { x: 32, y: 101.5, rot: 6 },
    { x: 44, y: 98.5, rot: -7 },
    { x: 56, y: 101.5, rot: 7 },
    { x: 68, y: 98.5, rot: -6 },
    { x: 80, y: 101.5, rot: 8 },
    { x: 91, y: 98.5, rot: -10 },
    { x: -0.6, y: 14, rot: -12 },
    { x: 0.6, y: 32, rot: 9 },
    { x: -0.6, y: 50, rot: -8 },
    { x: 0.6, y: 68, rot: 10 },
    { x: -0.6, y: 86, rot: -11 },
    { x: 100.6, y: 17, rot: 11 },
    { x: 99.4, y: 33.5, rot: -9 },
    { x: 100.6, y: 50, rot: 8 },
    { x: 99.4, y: 66.5, rot: -10 },
    { x: 100.6, y: 83, rot: 12 }
  ];

  alphabet.forEach((ch, idx) => {
    const slot = letterSlots[idx];
    const pal = shuffledLetterPalettes[idx % shuffledLetterPalettes.length];
    const badge = document.createElement("span");
    badge.className = "hm-alpha-badge";
    badge.textContent = ch;
    badge.style.left = `${slot.x}%`;
    badge.style.top = `${slot.y}%`;
    badge.style.setProperty("--l-rot", `${slot.rot}deg`);
    badge.style.setProperty("--l-border", pal.border);
    badge.style.setProperty("--l-glow", pal.glow);
    badge.style.setProperty("--dur", `${(1.6 + (idx % 6) * 0.25).toFixed(2)}s`);
    badge.style.setProperty("--delay", `${((idx * 0.14) % 2.1).toFixed(2)}s`);
    layerEl.appendChild(badge);
  });

  const balloonSlots = [
    { x: 14.5, y: 0, rot: -14 },
    { x: 26, y: -0.5, rot: 10 },
    { x: 38, y: 0.5, rot: -8 },
    { x: 50, y: -0.5, rot: 6 },
    { x: 62, y: 0.5, rot: -10 },
    { x: 74, y: -0.5, rot: 12 },
    { x: 85.5, y: 0, rot: 14 },
    { x: 14.5, y: 100, rot: 12 },
    { x: 26, y: 100.5, rot: -10 },
    { x: 38, y: 99.5, rot: 8 },
    { x: 50, y: 100.5, rot: -6 },
    { x: 62, y: 99.5, rot: 10 },
    { x: 74, y: 100.5, rot: -12 },
    { x: 85.5, y: 100, rot: -14 },
    { x: 0, y: 23, rot: -14 },
    { x: 0.4, y: 41, rot: 11 },
    { x: 0, y: 59, rot: -12 },
    { x: 100, y: 25, rot: 14 },
    { x: 99.6, y: 42, rot: -11 },
    { x: 100, y: 58, rot: 12 }
  ];

  const balloonColorPool = shuffleHangmanArray(
    balloonSlots.map((_, idx) => balloonPalettes[idx % balloonPalettes.length])
  );

  balloonSlots.forEach((slot, idx) => {
    const pal = balloonColorPool[idx];
    const balloon = document.createElement("span");
    balloon.className = "hm-balloon-item";
    balloon.innerHTML = getBirthdayBalloonSvg(pal);
    balloon.style.left = `${slot.x}%`;
    balloon.style.top = `${slot.y}%`;
    balloon.style.setProperty("--b-rot", `${slot.rot}deg`);
    balloon.style.setProperty("--b-glow", pal.glow);
    balloon.style.setProperty("--b-dur", `${(2.4 + (idx % 5) * 0.32).toFixed(2)}s`);
    balloon.style.setProperty("--b-delay", `${((idx * 0.17) % 2.1).toFixed(2)}s`);
    layerEl.appendChild(balloon);
  });
}

function startHangman(item) {
  const container = document.getElementById("game");
  if (!container) return;

  if (!item) {
    const validWords = (typeof words !== "undefined" ? words : []).filter(
      w => w && w.word && w.meaning
    );
    if (validWords.length === 0) {
      container.innerHTML = `<div class="hm-wrapper"><div class="hm-frame"><div class="card hangman-card"><p class="hangman-meaning">Chưa có dữ liệu  (words) để chơi Hangman.</p></div></div></div>`;
      return;
    }
    item = validWords[Math.floor(Math.random() * validWords.length)];
  }

  const targetWord = String(item.word);
  let hiddenArr = Array.from(targetWord).map(ch => (ch === " " ? " " : "_"));
  let lives = 6;
  const guessedLetters = new Set();

  container.style.setProperty("padding-top", "40px", "important");
  container.style.setProperty("overflow", "visible", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="hm-wrapper">
      <div class="hm-frame">
        <div id="hm-border-layer" class="hm-border-layer"></div>
        <div class="card hangman-card">
          <img src="${HM_TOP_LEFT_IMG}" alt="Hangman Top Left" class="hm-corner hm-corner-left" />
          <img src="${HM_TOP_RIGHT_IMG}" alt="Hangman Top Right" class="hm-corner hm-corner-right" />
          <img src="${HM_CORNER_BOTTOM_LEFT_IMG}" alt="Hangman Bottom Left Corner" class="hm-corner hm-corner-bottom-left" />
          <img src="${HM_CORNER_BOTTOM_RIGHT_IMG}" alt="Hangman Bottom Right Corner" class="hm-corner hm-corner-bottom-right" />
          <h2 class="hangman-title">Hangman (Letter #${hangmanRound})</h2>
          <p class="hangman-meaning">Nghĩa: <b>${escapeHangmanText(item.meaning)}</b></p>
          <p id="hidden" class="hangman-word">${hiddenArr.join(" ")}</p>
          <p id="lives" class="hangman-lives">Lives: ${lives}</p>
          <div class="hangman-controls" id="hangman-controls">
            <input id="letter" class="hangman-input text-area2" maxlength="1" placeholder="Nhập 1 chữ cái..." autocomplete="off">
            <button type="button" id="guess" class="hangman-btn">Guess</button>
          </div>
          <div class="hm-bottom-pair">
            <img src="${HM_BOTTOM_LEFT_IMG}" alt="Hangman Bottom 1" />
            <img src="${HM_BOTTOM_RIGHT_IMG}" alt="Hangman Bottom 2" />
          </div>
        </div>
      </div>
    </div>
  `;

  renderHangmanLettersAndBalloonsBorder(document.getElementById("hm-border-layer"));
  scrollHangmanIntoView(container.querySelector(".hm-frame"));

  const letterInput = document.getElementById("letter");
  const guessBtn = document.getElementById("guess");
  const hiddenEl = document.getElementById("hidden");
  const livesEl = document.getElementById("lives");
  const controlsEl = document.getElementById("hangman-controls");

  letterInput.focus({ preventScroll: true });

  function goToNextWord() {
    hangmanRound += 1;
    startHangman();
  }

  function showNextButton() {
    guessBtn.style.display = "none";
    letterInput.style.display = "none";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.id = "hangman-next";
    nextBtn.className = "hangman-next-btn";
    nextBtn.textContent = "Next →";
    nextBtn.onclick = goToNextWord;

    controlsEl.appendChild(nextBtn);
    nextBtn.focus();
  }

  function handleGuess() {
    const raw = letterInput.value.trim().toLowerCase();
    letterInput.value = "";

    if (!raw) {
      letterInput.focus();
      return;
    }

    // 1. Đã đoán chữ này rồi
    if (guessedLetters.has(raw)) {
      const repeatHeader = `
        <p style="margin:5px 0;color:#fb923c;font-size:1.55em;"><b>⚠️ Bạn đã đoán chữ "${escapeHangmanText(raw.toUpperCase())}" rồi!</b></p>
      `;
      openHangmanAlertBox(buildHangmanWrongOrRepeatHtml(repeatHeader, lives, item), item, {
        showRepeatButton: false
      });
      letterInput.focus();
      return;
    }
    guessedLetters.add(raw);

    let correct = false;
    const targetChars = Array.from(targetWord);

    for (let i = 0; i < targetChars.length; i++) {
      if (targetChars[i].toLowerCase() === raw) {
        hiddenArr[i] = targetChars[i];
        correct = true;
      }
    }

    const currentHidden = hiddenArr.join("");
    hiddenEl.textContent = hiddenArr.join(" ");

    if (!correct) {
      lives--;
      livesEl.textContent = "Lives: " + lives;
    }

    // 2. Đoán đúng toàn bộ từ -> đọc word trước rồi mới tới example bằng giọng nam
    if (currentHidden.toLowerCase() === targetWord.toLowerCase()) {
      guessBtn.disabled = true;
      letterInput.disabled = true;

      if (typeof addPoint === "function") {
        addPoint(`hangman-r${hangmanRound}-${targetWord}`);
      }

      const wordText = escapeHangmanText(item.word || "");
      const meaningText = escapeHangmanText(item.meaning || "(chưa có nghĩa)");
      const exampleText = escapeHangmanText(item.example || "(chưa có câu ví dụ)");
      const exampleTranslationText = escapeHangmanText(
        item.exampleTranslation || item.translation || "(chưa có dịch câu ví dụ)"
      );
      const pronounceText = escapeHangmanText(item.pronounce || "chưa có pronounce");
      const examplePronounceText = escapeHangmanText(item.examplePronounce || "chưa có pronounce");

      if (typeof currentItem !== "undefined") {
        currentItem = { ...item, resultType: "correct" };
      }

      const winContent = `
        <div style="text-align:center;">
          <p style="margin:5px 0;color:#22c55e;font-size:1.5em;"><b>✅ Bạn thắng! (+1 điểm) 你赢了! Nǐ yíng le (+1 fēn)!, Nỉ dín lơ! (+1 phân)</b></p>
          <p class="hm-ink-adaptive" style="margin:8px 0;">
             Từ: <b style="color:#fb923c;font-size:3em;">${wordText}</b>
             <b style="font-size:2em;color:cyan;"><b>(${pronounceText})</b>
          </p>
          <p class="hm-ink-adaptive" style="margin:6px 0;">Nghĩa: <b>${meaningText}</b></p>
          <p class="hm-ink-adaptive" style="margin:8px 0;">
             Câu ví dụ: <b style="font-size:3em;">${exampleText}</b>
             <b style="font-size:2em;color:cyan;"><b>(${examplePronounceText})</b>
          </p>
          <p class="hm-ink-adaptive" style="margin:6px 0;">Dịch câu ví dụ: <b>${exampleTranslationText}</b></p>
        </div>
      `;

      openHangmanAlertBox(winContent, item, { showRepeatButton: true });
      speakHangmanAnswer(item, targetWord);

      setTimeout(() => {
        goToNextWord();
      }, 1500);
    } else if (lives <= 0) {
      // 3. Hết lượt
      hiddenEl.textContent = targetChars.join(" ");
      const loseHeader = `
        <p style="margin:5px 0;color:#fb923c;font-size:1.7em;"><b>❌ Đã hết lượt đoán!</b></p>
      `;
      openHangmanAlertBox(buildHangmanWrongOrRepeatHtml(loseHeader, lives, item), item, {
        showRepeatButton: false
      });
      showNextButton();
    } else if (!correct) {
      // 4. Chọn sai chữ cái
      const wrongHeader = `
        <p style="margin:5px 0;color:#fb923c;font-size:1.7em;"><b>❌ Chữ "${escapeHangmanText(raw.toUpperCase())}" ! 不太对! Bù tài duì!, Put-thài-tuỳ!, Bù-tài-tuỳ!</b></p>
      `;
      openHangmanAlertBox(buildHangmanWrongOrRepeatHtml(wrongHeader, lives, item), item, {
        showRepeatButton: false
      });
      letterInput.focus();
    } else {
      letterInput.focus();
    }
  }

  guessBtn.onclick = handleGuess;

  letterInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleGuess();
    }
  });
}

// =================================================
// 8. TRÒ CHƠI 8: SENTENCE BUILDER (XÂY DỰNG CÂU)
// =================================================
const SB_LEFT_IMG = "https://www.dropbox.com/scl/fi/qpqj2i3gs7e4r9c17zrxc/SB_LEFT_IMG.png?rlkey=6jswd33mys6gis3n2adlxy92a&st=ou2b1tah&raw=1";  // <-- Đổi thành đường dẫn ảnh góc trái của bạn
const SB_RIGHT_IMG = "https://www.dropbox.com/scl/fi/ads70q803ngn9hjjhavss/SB_RIGHT_IMG.png?rlkey=7xxgwvft4bryeetpeystc8sjm&st=mk2k2f5a&raw=1"; // <-- Đổi thành đường dẫn ảnh góc phải của bạn

function scrollSentenceBuilderIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const triggerScroll = () => {
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 30);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(triggerScroll, 60);
    setTimeout(triggerScroll, 220);
  });
}

// 28 loại trái cây khác nhau kèm màu ánh sáng dịu riêng theo từng loại
const SB_UNIQUE_FRUITS = [
  // 1. Dâu tây đỏ
  { glow: "#fb7185", svg: `<svg viewBox="0 0 40 40"><path d="M20 7 L13 11 L16 14 L20 12 L24 14 L27 11 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 11 C11 11, 8 20, 13 28 C16 33, 24 33, 27 28 C32 20, 29 11, 20 11 Z" fill="#f43f5e" stroke="#881337" stroke-width="1.6"/><circle cx="16" cy="18" r="1.2" fill="#fef08a"/><circle cx="24" cy="18" r="1.2" fill="#fef08a"/><circle cx="20" cy="22" r="1.2" fill="#fef08a"/><circle cx="17" cy="26" r="1.2" fill="#fef08a"/><circle cx="23" cy="26" r="1.2" fill="#fef08a"/></svg>` },
  // 2. Cam tươi
  { glow: "#fb923c", svg: `<svg viewBox="0 0 40 40"><path d="M20 9 Q22 4 26 4" fill="none" stroke="#15803d" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="25" cy="8" rx="5.5" ry="2.8" transform="rotate(-20 25 8)" fill="#4ade80" stroke="#14532d" stroke-width="1.2"/><circle cx="20" cy="22" r="11.5" fill="#fb923c" stroke="#9a3412" stroke-width="1.6"/><path d="M13 16 A9 9 0 0 1 22 13" fill="none" stroke="#ffedd5" stroke-width="2" stroke-linecap="round" opacity="0.85"/></svg>` },
  // 3. Chuối vàng
  { glow: "#facc15", svg: `<svg viewBox="0 0 40 40"><path d="M10 27 C16 32, 28 27, 31 11 C27 20, 19 25, 10 27 Z" fill="#facc15" stroke="#854d0e" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 25 C18 28, 25 24, 28 14" fill="none" stroke="#fef9c3" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/><rect x="29.5" y="9" width="3" height="3.5" rx="1" fill="#713f12"/></svg>` },
  // 4. Việt quất xanh
  { glow: "#60a5fa", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="11.5" fill="#3b82f6" stroke="#1e3a8a" stroke-width="1.6"/><path d="M16.5 11.5 L18.5 14 L20 11.5 L21.5 14 L23.5 11.5 L22 15.5 L18 15.5 Z" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1"/><circle cx="15" cy="19" r="2.2" fill="#e0f2fe" opacity="0.75"/></svg>` },
  // 5. Dưa hấu xanh đỏ
  { glow: "#4ade80", svg: `<svg viewBox="0 0 40 40"><path d="M8 15 C8 28, 32 28, 32 15 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.6" stroke-linejoin="round"/><path d="M10.5 15 C10.5 25, 29.5 25, 29.5 15 Z" fill="#fb7185"/><circle cx="16" cy="18.5" r="1.2" fill="#1e293b"/><circle cx="20" cy="21" r="1.2" fill="#1e293b"/><circle cx="24" cy="18.5" r="1.2" fill="#1e293b"/></svg>` },
  // 6. Nho tím
  { glow: "#c084fc", svg: `<svg viewBox="0 0 40 40"><path d="M20 6 L20 11" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="24.5" cy="8.5" rx="4.5" ry="2.2" transform="rotate(-18 24.5 8.5)" fill="#4ade80" stroke="#14532d" stroke-width="1.1"/><circle cx="15" cy="16" r="4.3" fill="#a855f7" stroke="#581c87" stroke-width="1.3"/><circle cx="25" cy="16" r="4.3" fill="#a855f7" stroke="#581c87" stroke-width="1.3"/><circle cx="20" cy="17" r="4.5" fill="#c084fc" stroke="#581c87" stroke-width="1.3"/><circle cx="17" cy="23.5" r="4.3" fill="#9333ea" stroke="#581c87" stroke-width="1.3"/><circle cx="23" cy="23.5" r="4.3" fill="#9333ea" stroke="#581c87" stroke-width="1.3"/><circle cx="20" cy="30" r="4.2" fill="#7e22ce" stroke="#581c87" stroke-width="1.3"/></svg>` },
  // 7. Đào hồng
  { glow: "#fda4af", svg: `<svg viewBox="0 0 40 40"><path d="M20 9 Q21 5 24 4" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round"/><ellipse cx="15" cy="8.5" rx="5" ry="2.5" transform="rotate(18 15 8.5)" fill="#86efac" stroke="#14532d" stroke-width="1.1"/><path d="M20 12 C11 11, 8 20, 12 28 C15 32, 19 32, 20 30 C21 32, 25 32, 28 28 C32 20, 29 11, 20 12 Z" fill="#fda4af" stroke="#be123c" stroke-width="1.5"/><path d="M20 12 C17 18, 17 25, 20 30" fill="none" stroke="#f43f5e" stroke-width="1.2" opacity="0.65"/></svg>` },
  // 8. Táo đỏ
  { glow: "#f87171", svg: `<svg viewBox="0 0 40 40"><path d="M20 9 Q21 4 24 4" fill="none" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="24.5" cy="8.5" rx="4.5" ry="2.2" transform="rotate(-18 24.5 8.5)" fill="#22c55e" stroke="#14532d" stroke-width="1.1"/><path d="M20 12 C12 11, 8 18, 11 27 C13 32, 18 32, 20 30 C22 32, 27 32, 29 27 C32 18, 28 11, 20 12 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.6"/><ellipse cx="14.5" cy="18" rx="2" ry="4" transform="rotate(-15 14.5 18)" fill="#fecaca" opacity="0.75"/></svg>` },
  // 9. Chanh vàng
  { glow: "#fde047", svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="21" rx="12" ry="8.5" transform="rotate(-24 20 21)" fill="#fde047" stroke="#854d0e" stroke-width="1.6"/><circle cx="9.5" cy="26" r="2.2" fill="#eab308" stroke="#854d0e" stroke-width="1.2"/><circle cx="30.5" cy="16" r="2.2" fill="#eab308" stroke="#854d0e" stroke-width="1.2"/><path d="M14 17 Q20 13 25 16" fill="none" stroke="#fef9c3" stroke-width="1.6" stroke-linecap="round"/></svg>` },
  // 10. Kiwi xanh vàng
  { glow: "#a3e635", svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="21" rx="11" ry="12.5" fill="#a16207" stroke="#451a03" stroke-width="1.6"/><ellipse cx="20" cy="21" rx="7.5" ry="9" fill="#84cc16"/><ellipse cx="20" cy="21" rx="3.2" ry="4" fill="#ecfccb"/><circle cx="20" cy="15.5" r="0.9" fill="#1e293b"/><circle cx="20" cy="26.5" r="0.9" fill="#1e293b"/><circle cx="15" cy="21" r="0.9" fill="#1e293b"/><circle cx="25" cy="21" r="0.9" fill="#1e293b"/></svg>` },
  // 11. Lê xanh non
  { glow: "#bef264", svg: `<svg viewBox="0 0 40 40"><path d="M20 8 L20 12" stroke="#78350f" stroke-width="2" stroke-linecap="round"/><path d="M20 11 C17 11, 16 15, 13 19 C9 24, 11 32, 20 32 C29 32, 31 24, 27 19 C24 15, 23 11, 20 11 Z" fill="#bef264" stroke="#3f6212" stroke-width="1.6"/><circle cx="15" cy="23" r="1.8" fill="#ecfccb" opacity="0.8"/></svg>` },
  // 12. Thơm / Dứa vàng cam
  { glow: "#fbbf24", svg: `<svg viewBox="0 0 40 40"><path d="M20 5 L15 12 L20 10 L25 12 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.3" stroke-linejoin="round"/><path d="M14 9 L12 13 L16 12 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.1"/><path d="M26 9 L28 13 L24 12 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.1"/><ellipse cx="20" cy="22" rx="9.5" ry="11" fill="#f59e0b" stroke="#78350f" stroke-width="1.6"/><path d="M14 16 L26 28 M26 16 L14 28 M13 22 L27 22" stroke="#b45309" stroke-width="1.2" opacity="0.75"/></svg>` },
  // 13. Măng cụt tím ngọc
  { glow: "#a855f7", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="11.5" fill="#581c87" stroke="#2e1065" stroke-width="1.6"/><path d="M14 11 L20 15 L26 11 L23 16 L17 16 Z" fill="#84cc16" stroke="#365314" stroke-width="1.1"/><circle cx="22.5" cy="22.5" r="5.5" fill="#fdf4ff" opacity="0.92"/></svg>` },
  // 14. Thanh long hồng rực
  { glow: "#f472b6", svg: `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="21" rx="10.5" ry="12" fill="#ec4899" stroke="#831843" stroke-width="1.6"/><path d="M11 15 L7 13 M10 21 L6 21 M11 27 L7 29 M29 15 L33 13 M30 21 L34 21 M29 27 L33 29" stroke="#84cc16" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="21" rx="6.5" ry="8" fill="#fbcfe8"/><circle cx="18" cy="19" r="0.9" fill="#1e293b"/><circle cx="22" cy="19" r="0.9" fill="#1e293b"/><circle cx="20" cy="22" r="0.9" fill="#1e293b"/><circle cx="18" cy="24" r="0.9" fill="#1e293b"/><circle cx="22" cy="24" r="0.9" fill="#1e293b"/></svg>` },
  // 15. Cherry đỏ đôi
  { glow: "#ef4444", svg: `<svg viewBox="0 0 40 40"><path d="M14 23 C15 13, 21 9, 25 8 C23 14, 24 19, 26 23" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round"/><circle cx="13.5" cy="25.5" r="6.2" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/><circle cx="26.5" cy="25.5" r="6.2" fill="#e11d48" stroke="#881337" stroke-width="1.5"/><circle cx="11.5" cy="23.5" r="1.5" fill="#fecdd3" opacity="0.8"/><circle cx="24.5" cy="23.5" r="1.5" fill="#fecdd3" opacity="0.8"/></svg>` },
  // 16. Mâm xôi hồng sen
  { glow: "#ec4899", svg: `<svg viewBox="0 0 40 40"><path d="M20 7 L20 11" stroke="#15803d" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="15" r="3.6" fill="#db2777" stroke="#831843" stroke-width="1.1"/><circle cx="24" cy="15" r="3.6" fill="#db2777" stroke="#831843" stroke-width="1.1"/><circle cx="20" cy="15.5" r="3.8" fill="#ec4899" stroke="#831843" stroke-width="1.1"/><circle cx="14.5" cy="21" r="3.6" fill="#be185d" stroke="#831843" stroke-width="1.1"/><circle cx="20" cy="21.5" r="3.8" fill="#f472b6" stroke="#831843" stroke-width="1.1"/><circle cx="25.5" cy="21" r="3.6" fill="#be185d" stroke="#831843" stroke-width="1.1"/><circle cx="17" cy="27" r="3.6" fill="#9d174d" stroke="#831843" stroke-width="1.1"/><circle cx="23" cy="27" r="3.6" fill="#9d174d" stroke="#831843" stroke-width="1.1"/></svg>` },
  // 17. Bơ xanh mướt
  { glow: "#22c55e", svg: `<svg viewBox="0 0 40 40"><path d="M20 8 C13 11, 10 20, 12 28 C14 33, 26 33, 28 28 C30 20, 27 11, 20 8 Z" fill="#15803d" stroke="#052e16" stroke-width="1.6"/><ellipse cx="20" cy="24" rx="5.5" ry="6.5" fill="#bef264"/><circle cx="20" cy="25" r="3.3" fill="#78350f"/></svg>` },
  // 18. Lựu đỏ ngọc
  { glow: "#e11d48", svg: `<svg viewBox="0 0 40 40"><path d="M16 7 L18 11 L20 8 L22 11 L24 7 L23 12 L17 12 Z" fill="#e11d48" stroke="#881337" stroke-width="1.1"/><circle cx="20" cy="22" r="11" fill="#e11d48" stroke="#881337" stroke-width="1.6"/><circle cx="16.5" cy="20" r="2.2" fill="#fda4af"/><circle cx="22.5" cy="20" r="2.2" fill="#fda4af"/><circle cx="19.5" cy="24.5" r="2.2" fill="#fda4af"/></svg>` },
  // 19. Xoài vàng nắng
  { glow: "#fcd34d", svg: `<svg viewBox="0 0 40 40"><path d="M27 8 C18 8, 10 15, 10 24 C10 31, 17 33, 23 30 C29 27, 32 16, 27 8 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.6"/><path d="M27 8 C30 13, 29 22, 24 27" fill="none" stroke="#f43f5e" stroke-width="3.2" stroke-linecap="round" opacity="0.65"/></svg>` },
  // 20. Mận tím đậm
  { glow: "#9333ea", svg: `<svg viewBox="0 0 40 40"><path d="M20 8 Q22 4 25 4" fill="none" stroke="#15803d" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="21.5" rx="10.5" ry="11.5" fill="#7e22ce" stroke="#3b0764" stroke-width="1.6"/><path d="M20 10 C18 16, 18 27, 20 33" fill="none" stroke="#a855f7" stroke-width="1.3" opacity="0.7"/><circle cx="15.5" cy="18" r="2" fill="#e9d5ff" opacity="0.7"/></svg>` },
  // 21. Sung / Vả tím hồng
  { glow: "#c026d3", svg: `<svg viewBox="0 0 40 40"><path d="M20 8 L20 12" stroke="#15803d" stroke-width="2" stroke-linecap="round"/><path d="M20 12 C13 13, 9 20, 11 28 C12 31, 28 31, 29 28 C31 20, 27 13, 20 12 Z" fill="#6b21a8" stroke="#3b0764" stroke-width="1.6"/><circle cx="20" cy="23" r="5" fill="#fda4af"/><circle cx="18.5" cy="22" r="0.8" fill="#be123c"/><circle cx="21.5" cy="22" r="0.8" fill="#be123c"/><circle cx="20" cy="24.5" r="0.8" fill="#be123c"/></svg>` },
  // 22. Quất / Tắc cam sáng
  { glow: "#f97316", svg: `<svg viewBox="0 0 40 40"><path d="M20 10 Q21 6 24 6" fill="none" stroke="#15803d" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="24" cy="9.5" rx="4" ry="2" transform="rotate(-18 24 9.5)" fill="#22c55e" stroke="#14532d" stroke-width="1"/><ellipse cx="20" cy="22" rx="9" ry="10.5" fill="#f97316" stroke="#7c2d12" stroke-width="1.5"/></svg>` },
  // 23. Dừa xanh mát
  { glow: "#34d399", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="11.5" fill="#4ade80" stroke="#14532d" stroke-width="1.6"/><path d="M12 15 Q20 18 28 15" fill="none" stroke="#86efac" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="21" r="1.3" fill="#14532d"/><circle cx="23" cy="21" r="1.3" fill="#14532d"/><circle cx="20" cy="25" r="1.3" fill="#14532d"/></svg>` },
  // 24. Hồng giòn cam đỏ
  { glow: "#fb923c", svg: `<svg viewBox="0 0 40 40"><path d="M14 11 L20 15 L26 11 L22 16 L18 16 Z" fill="#15803d" stroke="#14532d" stroke-width="1.1"/><path d="M20 13 C11 13, 9 21, 12 28 C14 32, 26 32, 28 28 C31 21, 29 13, 20 13 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="1.6"/></svg>` },
  // 25. Khế vàng 5 cánh
  { glow: "#fde047", svg: `<svg viewBox="0 0 40 40"><polygon points="20,7 24,16 34,17 26,24 29,34 20,28 11,34 14,24 6,17 16,16" fill="#eab308" stroke="#713f12" stroke-width="1.5" stroke-linejoin="round"/><polygon points="20,12 22.5,18 28.5,18.5 24,22.5 25.5,28.5 20,25 14.5,28.5 16,22.5 11.5,18.5 17.5,18" fill="#fef08a" opacity="0.8"/></svg>` },
  // 26. Bưởi hồng phấn
  { glow: "#f9a8d4", svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="12" fill="#f9a8d4" stroke="#9d174d" stroke-width="1.6"/><circle cx="20" cy="21" r="9.5" fill="none" stroke="#fbcfe8" stroke-width="1.5"/><line x1="20" y1="11.5" x2="20" y2="30.5" stroke="#fdf2f8" stroke-width="1.2"/><line x1="10.5" y1="21" x2="29.5" y2="21" stroke="#fdf2f8" stroke-width="1.2"/></svg>` },
  // 27. Ổi xanh ruột hồng
  { glow: "#a3e635", svg: `<svg viewBox="0 0 40 40"><path d="M20 8 L20 11" stroke="#15803d" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="21.5" rx="10.5" ry="11.5" fill="#65a30d" stroke="#1a2e05" stroke-width="1.6"/><circle cx="20" cy="21.5" r="6" fill="#f472b6" opacity="0.85"/></svg>` },
  // 28. Chôm chôm đỏ
  { glow: "#fb7185", svg: `<svg viewBox="0 0 40 40"><path d="M20 8 L18 13 M23 9 L22 14 M17 9 L16 14 M26 11 L24 15 M14 11 L15 15" stroke="#22c55e" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="20" cy="22" rx="10" ry="11" fill="#e11d48" stroke="#881337" stroke-width="1.6"/><circle cx="16" cy="19" r="1.4" fill="#fecdd3" opacity="0.75"/></svg>` }
];

function renderSentenceBuilderFruitsBorder(layerEl) {
  if (!layerEl) return;
  layerEl.innerHTML = "";

  // Chia đều trái cây trên cả 4 cạnh khung bao (trên: 9, dưới: 9, trái: 5, phải: 5 => tổng 28 vị trí)
  const topCount = 9;
  const topStartX = 6;
  const topEndX = 94;
  const topStep = (topEndX - topStartX) / (topCount - 1);

  const bottomCount = 9;
  const bottomStartX = 6;
  const bottomEndX = 94;
  const bottomStep = (bottomEndX - bottomStartX) / (bottomCount - 1);

  const leftCount = 5;
  const leftStartY = 16;
  const leftEndY = 84;
  const leftStep = (leftEndY - leftStartY) / (leftCount - 1);

  const rightCount = 5;
  const rightStartY = 16;
  const rightEndY = 84;
  const rightStep = (rightEndY - rightStartY) / (rightCount - 1);

  const fruitPositions = [
    // Cạnh trên (9 quả)
    ...Array.from({ length: topCount }, (_, i) => ({
      x: Number((topStartX + i * topStep).toFixed(2)),
      y: 0,
      rot: -14 + (i % 3) * 14
    })),
    // Cạnh dưới (9 quả)
    ...Array.from({ length: bottomCount }, (_, i) => ({
      x: Number((bottomStartX + i * bottomStep).toFixed(2)),
      y: 100,
      rot: 12 - (i % 3) * 12
    })),
    // Cạnh trái (5 quả)
    ...Array.from({ length: leftCount }, (_, i) => ({
      x: 0,
      y: Number((leftStartY + i * leftStep).toFixed(2)),
      rot: -10 + (i % 2) * 20
    })),
    // Cạnh phải (5 quả)
    ...Array.from({ length: rightCount }, (_, i) => ({
      x: 100,
      y: Number((rightStartY + i * rightStep).toFixed(2)),
      rot: 10 - (i % 2) * 20
    }))
  ];

  // Xáo trộn thứ tự 28 loại trái cây không trùng lặp mỗi lần mở/chuyển câu
  const shuffledFruits = [...SB_UNIQUE_FRUITS];
  for (let i = shuffledFruits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledFruits[i], shuffledFruits[j]] = [shuffledFruits[j], shuffledFruits[i]];
  }

  fruitPositions.forEach((pos, idx) => {
    const fruit = shuffledFruits[idx % shuffledFruits.length];
    const itemEl = document.createElement("span");
    itemEl.className = "sb-fruit-item";
    itemEl.innerHTML = fruit.svg;
    itemEl.style.left = `${pos.x}%`;
    itemEl.style.top = `${pos.y}%`;
    itemEl.style.setProperty("--f-rot", `${pos.rot}deg`);
    itemEl.style.setProperty("--f-glow", fruit.glow);
    itemEl.style.setProperty("--f-dur", `${(2.8 + (idx % 5) * 0.35).toFixed(2)}s`);
    itemEl.style.setProperty("--f-delay", `${((idx * 0.16) % 2.2).toFixed(2)}s`);
    layerEl.appendChild(itemEl);
  });
}

// Trò chơi Sentence Builder (Xây dựng câu) - chữ to, khung thẻ kính mờ & gợi ý thú vị
function startSentenceBuilder() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.example && item.meaning
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có đủ dữ liệu hợp lệ trong file JSON!");
    return;
  }

  const item = validWords[Math.floor(Math.random() * validWords.length)];

  const escapedWord = String(item.word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escapedWord, "i");
  const sentenceWithBlank = regex.test(item.example)
    ? item.example.replace(regex, `<span id="sb-blank" class="sb-blank">_____</span>`)
    : `${item.example} — <span id="sb-blank" class="sb-blank">_____</span>`;

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="sb-wrapper" style="display:flex; justify-content:center; width:100%;">
      <div class="sb-frame">
        <div id="sb-fruits-layer" class="sb-fruits-layer"></div>
        <div class="card sb-card">
          <img src="${SB_LEFT_IMG}" alt="" class="sb-corner-img sb-corner-left" aria-hidden="true" onerror="this.style.display='none'">
          <img src="${SB_RIGHT_IMG}" alt="" class="sb-corner-img sb-corner-right" aria-hidden="true" onerror="this.style.display='none'">

          <h2 class="sb-title">Sentence Builder</h2>
          <p id="sentence" class="sb-sentence">${sentenceWithBlank}</p>
          <div id="sb-hint-box" class="sb-hint-box"></div>
          <div id="options" class="sb-options"></div>
          <div class="sb-footer">
            <p class="sb-translation">Nghĩa câu: <b>${item.translation || "(chưa có dịch)"}</b></p>
            <div class="sb-actions">
              <button type="button" id="sb-hint-btn" class="sb-hint-btn">💡 Gợi ý</button>
              <button type="button" id="next-btn" class="sb-next-btn" onclick="startSentenceBuilder()">Next ➡️</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  renderSentenceBuilderFruitsBorder(document.getElementById("sb-fruits-layer"));
  scrollSentenceBuilderIntoView(container.querySelector(".sb-frame"));

  const hintBtn = document.getElementById("sb-hint-btn");
  const hintBox = document.getElementById("sb-hint-box");
  let hintUsed = false;

  hintBtn.onclick = () => {
    if (hintUsed) return;
    hintUsed = true;
    const firstChar = String(item.word).charAt(0).toUpperCase();
    const len = String(item.word).length;
    hintBox.innerHTML = `Gợi ý: Nghĩa từ là "<b>${item.meaning}</b>" • Bắt đầu bằng chữ <b>"${firstChar}"</b> (${len} ký tự)`;
    hintBox.style.display = "block";
    hintBtn.disabled = true;
    hintBtn.style.opacity = "0.65";
  };

  const optionsDiv = document.getElementById("options");

  const wrongPool = validWords.filter(w => w.word !== item.word);
  for (let i = wrongPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongPool[i], wrongPool[j]] = [wrongPool[j], wrongPool[i]];
  }
  const wrongOptions = wrongPool.slice(0, 3).map(w => w.word);

  const options = [item.word, ...wrongOptions];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sb-option-btn";
    btn.textContent = `${idx + 1}. ${opt}`;
    btn.onclick = () => {
      const sentenceEl = document.getElementById("sentence");

      if (opt === item.word) {
        sentenceEl.innerHTML = item.example.replace(
          regex,
          `<span class="sb-blank filled">${item.word}</span>`
        );

        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
            <p style="margin:5px 0;">
              Từ: <b style="font-size:3em;">${item.word}</b>
              <b style="font-size:2em;color:cyan;">(${item.pronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ: ${item.meaning}</p>
            <p style="margin:5px 0;">
              Câu ví dụ: <b style="font-size:3em;">${item.example || "(chưa có ví dụ)"}</b><br>
              <b style="font-size:2em;color:cyan;">(${item.examplePronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Dịch câu ví dụ: ${item.translation || "(chưa có dịch)"}</p>
          </div>
        `;
        if (typeof showAlert === "function") showAlert(content);
        if (typeof addPoint === "function") addPoint(item.word);

        if (typeof currentItem !== "undefined") {
          currentItem = { ...item, resultType: "correct" };
        }

        if (typeof speakResult === "function") {
          speakResult(item);
        } else {
          speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(item.example);
          utter.lang = "en-US";
          utter.onend = () => {
            startSentenceBuilder();
          };
          speechSynthesis.speak(utter);
        }
      } else {
        const wrongItem = validWords.find(w => w.word === opt);
        const wrongMeaning = wrongItem ? wrongItem.meaning : "(không có nghĩa trong dữ liệu)";
        const wrongPronounce = wrongItem && wrongItem.pronounce ? wrongItem.pronounce : "chưa có pronounce";

        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:red;font-size:2em;">❌ Sai! 错误! Cuòwù!, Xo-u-ù!</p>
            <p style="margin:5px 0;">
              Bạn chọn từ: <b style="font-size:3em;">${opt}</b>
              <b style="font-size:2em;color:cyan;">(${wrongPronounce})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa của từ này: <b style="font-size:1.5em;">${wrongMeaning}</b></p>
            <p style="margin:5px 0;font-size:1.2em;color:orange;">(Hãy thử chọn lại đáp án khác nhé!)</p>
          </div>
        `;
        if (typeof showAlert === "function") showAlert(content);

        if (typeof speakText === "function") {
          speakText(opt);
        } else {
          speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(opt);
          utter.lang = "en-US";
          speechSynthesis.speak(utter);
        }

        if (typeof currentItem !== "undefined") {
          currentItem = { ...item, resultType: "wrong", wrongChoice: opt };
        }
      }
    };
    optionsDiv.appendChild(btn);
  });
}

// ======================================
// 9. TRÒ CHƠI 9: MEMORY CARDS (LẬT THẺ)
// ======================================
let memoryRound = 1;
let mcStarTwinkleTimer = null;

// Thay 4 link ảnh của bạn vào đây (tl: trên trái, tr: trên phải, bl: dưới trái, br: dưới phải)
const MEMORY_CORNER_IMAGES = {
  tl: "https://www.dropbox.com/scl/fi/nh1qa40nvl4qf48dloi8v/tl.png?rlkey=mv5glsihfbs7hx91hrdrs90ee&st=ce6tlehl&raw=1",
  tr: "https://www.dropbox.com/scl/fi/54upmddanp9qm1roktkz2/tr.png?rlkey=xem2pwxym8o4clct3nl7gwuti&st=66runlvn&raw=1",
  bl: "https://www.dropbox.com/scl/fi/y7zz6jza1atko872onbyi/bl.png?rlkey=lvxihxqz9wp7ccym7odltjc39&st=p55p5clp&raw=1",
  br: "https://www.dropbox.com/scl/fi/nwslqkm91jnehfh960sry/br.png?rlkey=0bwdmm0vxa46blk7gpewhuivh&st=x354zs7t&raw=1"
};

function normalizeDropboxRawUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("dropbox.com")) {
      parsed.searchParams.delete("dl");
      parsed.searchParams.set("raw", "1");
      return parsed.toString();
    }
    return url;
  } catch (_) {
    return url.replace(/([?&])dl=1\b/, "$1raw=1");
  }
}

function buildFirefliesHTML() {
  const palettes = [
    { core: "rgba(255, 255, 255, 0.98)", mid: "rgba(154, 236, 255, 0.72)" },
    { core: "rgba(240, 253, 255, 0.96)", mid: "rgba(110, 211, 245, 0.65)" },
    { core: "rgba(255, 250, 224, 0.95)", mid: "rgba(196, 244, 255, 0.62)" }
  ];

  const items = [];
  for (let i = 0; i < 34; i++) {
    const seedA = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = seedA - Math.floor(seedA);
    const seedB = Math.sin(i * 78.233) * 43758.5453;
    const r2 = seedB - Math.floor(seedB);
    const seedC = Math.sin(i * 39.425) * 43758.5453;
    const r3 = seedC - Math.floor(seedC);

    const x = (4 + r1 * 92).toFixed(1) + "%";
    const y = (6 + r2 * 88).toFixed(1) + "%";
    const size = (10 + r3 * 22).toFixed(1) + "px";
    const blur = (1.5 + r1 * 4.5).toFixed(1) + "px";
    const glow = (8 + r2 * 16).toFixed(1) + "px";
    const dir = i % 2 === 0 ? 1 : -1;
    const dx = (dir * (26 + r3 * 58)).toFixed(0) + "px";
    const dy = ((r2 - 0.5) * 46).toFixed(0) + "px";
    const driftDur = (8.5 + r1 * 10.5).toFixed(1) + "s";
    const twinkleDur = (2.8 + r3 * 4.8).toFixed(1) + "s";
    const delay = (-r2 * 10).toFixed(2) + "s";
    const peak = (0.58 + r1 * 0.38).toFixed(2);
    const p = palettes[i % palettes.length];

    items.push(
      `<span class="mc-firefly" style="--x:${x};--y:${y};--size:${size};--blur:${blur};--glow:${glow};--dx:${dx};--dy:${dy};--drift-dur:${driftDur};--twinkle-dur:${twinkleDur};--delay:${delay};--peak:${peak};--core:${p.core};--mid:${p.mid};"></span>`
    );
  }

  return `<div class="mc-fireflies" aria-hidden="true">${items.join("")}</div>`;
}

function buildStarRimHTML() {
  // 4 màu ánh sao trời: trắng, xanh dương, xanh lá cây, cam
  const starColors = [
    { color: "#ffffff", glow: "rgba(255, 255, 255, 0.95)" },
    { color: "#38bdf8", glow: "rgba(56, 189, 248, 0.92)" },
    { color: "#4ade80", glow: "rgba(74, 222, 128, 0.9)" },
    { color: "#fb923c", glow: "rgba(251, 146, 60, 0.92)" }
  ];

  const starSvg = `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 1 L19.2 12.8 L31 16 L19.2 19.2 L16 31 L12.8 19.2 L1 16 L12.8 12.8 Z" fill="currentColor"/>
      <circle cx="16" cy="16" r="2.8" fill="#ffffff" opacity="0.95"/>
    </svg>
  `;

  const points = [];
  for (let i = 1; i <= 15; i++) {
    const pct = (i * 6.25).toFixed(2) + "%";
    points.push({ x: pct, y: "0%" });
    points.push({ x: pct, y: "100%" });
  }
  for (let i = 1; i <= 6; i++) {
    const pct = (i * 14.28).toFixed(2) + "%";
    points.push({ x: "0%", y: pct });
    points.push({ x: "100%", y: pct });
  }

  const html = points.map((pt, idx) => {
    const c = starColors[idx % starColors.length];
    const size = (20 + (idx % 4) * 3) + "px";
    return `
      <span class="mc-rim-star" style="--sx:${pt.x};--sy:${pt.y};--ssize:${size};--scolor:${c.color};--sglow:${c.glow};">
        ${starSvg}
      </span>
    `;
  });

  return `<div class="mc-star-rim" aria-hidden="true">${html.join("")}</div>`;
}

function initStarRimTwinkle(rootEl) {
  if (mcStarTwinkleTimer) {
    clearInterval(mcStarTwinkleTimer);
    mcStarTwinkleTimer = null;
  }

  const scope = rootEl || document;
  const stars = Array.from(scope.querySelectorAll(".mc-rim-star"));
  if (stars.length === 0) return;

  const batchSize = Math.min(6, stars.length);

  const pulseRandomBatch = () => {
    const indices = stars.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const chosen = new Set(indices.slice(0, batchSize));

    stars.forEach((star, idx) => {
      star.classList.toggle("is-lit", chosen.has(idx));
    });
  };

  pulseRandomBatch();
  mcStarTwinkleTimer = setInterval(pulseRandomBatch, 5000);
}

function buildCornerSlotsHTML() {
  const renderImg = (src, alt) => {
    const safeSrc = normalizeDropboxRawUrl(src);
    if (!safeSrc) return "";
    return `<img src="${safeSrc}" alt="${alt}" decoding="async" referrerpolicy="no-referrer" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src=this.src.replace(/([?&])raw=1/,'$1dl=1');}else{this.style.display='none';}">`;
  };

  return `
    <div class="mc-corner-slots" aria-hidden="true">
      <div id="mc-corner-tl" class="mc-corner-slot mc-corner-slot--tl">${renderImg(MEMORY_CORNER_IMAGES.tl, "Góc trên trái")}</div>
      <div id="mc-corner-tr" class="mc-corner-slot mc-corner-slot--tr">${renderImg(MEMORY_CORNER_IMAGES.tr, "Góc trên phải")}</div>
      <div id="mc-corner-bl" class="mc-corner-slot mc-corner-slot--bl">${renderImg(MEMORY_CORNER_IMAGES.bl, "Góc dưới trái")}</div>
      <div id="mc-corner-br" class="mc-corner-slot mc-corner-slot--br">${renderImg(MEMORY_CORNER_IMAGES.br, "Góc dưới phải")}</div>
    </div>
  `;
}

function buildWinterOverlaySVG() {
  const makeFlake = (variant, cx, cy, r, rot = 0, opacity = 0.88, idSuffix = "") => {
    const gId = `sf_${variant}_${idSuffix}`;
    let body = "";

    const arms = (fn) => {
      let out = "";
      for (let i = 0; i < 6; i++) {
        out += `<g transform="rotate(${i * 60})">${fn(i)}</g>`;
      }
      return out;
    };

    switch (variant % 9) {
      case 0:
        body = arms(() => `
          <line x1="0" y1="0" x2="0" y2="-1" stroke="url(#sfIce)" stroke-width="0.11" stroke-linecap="round"/>
          <path d="M0,-0.45 L-0.24,-0.68 M0,-0.45 L0.24,-0.68 M0,-0.76 L-0.18,-0.96 M0,-0.76 L0.18,-0.96" stroke="url(#sfSilver)" stroke-width="0.08" stroke-linecap="round" fill="none"/>
          <polygon points="0,-1.08 -0.11,-0.9 -0.05,-0.93 0.05,-0.93 0.11,-0.9" fill="#eef9ff"/>
        `);
        break;
      case 1:
        body = arms(() => `
          <line x1="0" y1="0" x2="0" y2="-0.92" stroke="url(#sfBlue)" stroke-width="0.12" stroke-linecap="round"/>
          <circle cx="0" cy="-1.03" r="0.11" fill="url(#sfBlue)"/>
          <circle cx="-0.34" cy="-0.62" r="0.085" fill="#d9f3ff"/>
          <circle cx="0.34" cy="-0.62" r="0.085" fill="#d9f3ff"/>
          <circle cx="-0.22" cy="-0.32" r="0.065" fill="#ffffff"/>
          <circle cx="0.22" cy="-0.32" r="0.065" fill="#ffffff"/>
        `);
        break;
      case 2:
        body = arms(() => `
          <path d="M0,0 L-0.18,-0.55 L-0.08,-0.96 L0,-1.08 L0.08,-0.96 L0.18,-0.55 Z" fill="url(#sfBlue)"/>
          <path d="M-0.13,-0.42 L-0.42,-0.64 L-0.36,-0.74 L-0.1,-0.58 Z" fill="url(#sfIce)"/>
          <path d="M0.13,-0.42 L0.42,-0.64 L0.36,-0.74 L0.1,-0.58 Z" fill="url(#sfIce)"/>
        `) + `<circle cx="0" cy="0" r="0.24" fill="url(#sfSilver)"/>`;
        break;
      case 3:
        body = arms(() => `
          <line x1="0" y1="0" x2="0" y2="-1.04" stroke="url(#sfIce)" stroke-width="0.11" stroke-linecap="round"/>
          <path d="M0,-0.32 L-0.2,-0.46 M0,-0.32 L0.2,-0.46 M0,-0.56 L-0.26,-0.72 M0,-0.56 L0.26,-0.72 M0,-0.8 L-0.18,-0.94 M0,-0.8 L0.18,-0.94" stroke="#e9f8ff" stroke-width="0.075" stroke-linecap="round"/>
        `) + `<circle cx="0" cy="0" r="0.18" fill="#ffffff" opacity="0.85"/>`;
        break;
      case 4:
        body = arms(() => `
          <path d="M0,0 C-0.28,-0.25 -0.34,-0.72 0,-1.06 C0.34,-0.72 0.28,-0.25 0,0 Z" fill="url(#sfBlue)"/>
          <path d="M0,-0.15 C-0.15,-0.35 -0.17,-0.68 0,-0.88 C0.17,-0.68 0.15,-0.35 0,-0.15 Z" fill="#dff5ff" opacity="0.7"/>
        `) + `<circle cx="0" cy="0" r="0.22" fill="url(#sfSilver)"/>`;
        break;
      case 5:
        body = arms(() => `
          <line x1="0" y1="0" x2="0" y2="-1.05" stroke="url(#sfBlue)" stroke-width="0.095"/>
          <line x1="0" y1="-0.55" x2="0.48" y2="-0.28" stroke="url(#sfIce)" stroke-width="0.08"/>
          <line x1="0" y1="-0.92" x2="0.48" y2="-0.64" stroke="url(#sfIce)" stroke-width="0.08"/>
        `) + `<polygon points="0,-0.55 0.48,-0.28 0.48,0.28 0,0.55 -0.48,0.28 -0.48,-0.28" fill="none" stroke="#c8eeff" stroke-width="0.07"/>`;
        break;
      case 6:
        body = arms(() => `
          <line x1="0" y1="0" x2="0" y2="-1" stroke="url(#sfIce)" stroke-width="0.09" stroke-linecap="round"/>
          <path d="M0,-0.5 C-0.25,-0.58 -0.32,-0.75 -0.22,-0.86 M0,-0.5 C0.25,-0.58 0.32,-0.75 0.22,-0.86" fill="none" stroke="#ffffff" stroke-width="0.075" stroke-linecap="round"/>
        `);
        break;
      case 7:
        body = arms(() => `
          <line x1="0" y1="0" x2="0" y2="-0.9" stroke="url(#sfSilver)" stroke-width="0.14" stroke-linecap="round"/>
          <circle cx="0" cy="-0.96" r="0.15" fill="#f2fbff"/>
          <line x1="0" y1="-0.45" x2="-0.24" y2="-0.58" stroke="#e3f5ff" stroke-width="0.09" stroke-linecap="round"/>
          <line x1="0" y1="-0.45" x2="0.24" y2="-0.58" stroke="#e3f5ff" stroke-width="0.09" stroke-linecap="round"/>
        `);
        break;
      default:
        body = arms(() => `
          <polygon points="0,0 -0.13,-0.45 0,-1.12 0.13,-0.45" fill="url(#sfBlue)"/>
          <line x1="-0.16" y1="-0.68" x2="0.16" y2="-0.68" stroke="#ffffff" stroke-width="0.07"/>
        `) + `<circle cx="0" cy="0" r="0.28" fill="none" stroke="#d9f4ff" stroke-width="0.07"/>`;
        break;
    }

    return `<g id="${gId}" transform="translate(${cx},${cy}) rotate(${rot}) scale(${r})" opacity="${opacity}">${body}</g>`;
  };

  const makePine = (x, y, len, angle, opacity = 0.65, color = "#6dc0d8") => {
    const rad = angle * Math.PI / 180;
    const ex = x + Math.cos(rad) * len;
    const ey = y + Math.sin(rad) * len;
    let needles = `<line x1="${x}" y1="${y}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${color}" stroke-width="2" />`;
    const steps = Math.floor(len / 9);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const nx = x + Math.cos(rad) * (len * t);
      const ny = y + Math.sin(rad) * (len * t);
      const nl = 24 * (1 - t * 0.45);
      needles += `<line x1="${nx.toFixed(1)}" y1="${ny.toFixed(1)}" x2="${(nx + Math.cos(rad + 0.65) * nl).toFixed(1)}" y2="${(ny + Math.sin(rad + 0.65) * nl).toFixed(1)}" stroke="${color}" stroke-width="1.6" stroke-linecap="round" />`;
      needles += `<line x1="${nx.toFixed(1)}" y1="${ny.toFixed(1)}" x2="${(nx + Math.cos(rad - 0.65) * nl).toFixed(1)}" y2="${(ny + Math.sin(rad - 0.65) * nl).toFixed(1)}" stroke="${color}" stroke-width="1.6" stroke-linecap="round" />`;
    }
    return `<g opacity="${opacity}">${needles}</g>`;
  };

  const makeFrond = (x, y, scale, rot, fill, veinColor, opacity = 0.72) => `
    <g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})" opacity="${opacity}">
      <path d="M0,0 C-18,-28 -26,-55 -10,-85 C2,-60 10,-32 0,0 Z" fill="${fill}" />
      <path d="M0,0 C18,-22 36,-42 48,-66 C26,-54 10,-34 0,0 Z" fill="${fill}" />
      <path d="M0,-28 C-26,-42 -42,-68 -48,-96 C-28,-78 -12,-56 0,-28 Z" fill="${fill}" />
      <path d="M0,-44 C20,-58 38,-78 44,-106 C24,-90 10,-70 0,-44 Z" fill="${fill}" />
      <path d="M0,-62 C-16,-78 -26,-102 -20,-128 C-4,-106 4,-82 0,-62 Z" fill="${fill}" />
      <path d="M0,0 L0,-118" stroke="${veinColor}" stroke-width="1.5" stroke-linecap="round" fill="none" />
    </g>
  `;

  const makeBigLeaf = (x, y, scale, rot, fill, veinColor, opacity = 0.68) => `
    <g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})" opacity="${opacity}">
      <path d="M0,0 C-42,-24 -52,-78 -22,-112 C-8,-126 12,-126 26,-108 C52,-74 42,-22 0,0 Z" fill="${fill}" />
      <path d="M0,0 L0,-108 M0,-26 L-22,-42 M0,-26 L22,-42 M0,-54 L-26,-70 M0,-54 L26,-70 M0,-80 L-16,-94 M0,-80 L16,-94"
            stroke="${veinColor}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.65" />
    </g>
  `;

  const snowDotsData = [
    [110, 48, 3], [148, 92, 2], [202, 34, 4], [256, 78, 2.5], [298, 128, 3.5], [344, 56, 2],
    [392, 102, 3], [438, 42, 2.5], [492, 86, 4], [548, 32, 2], [612, 68, 3], [678, 36, 2.5],
    [728, 84, 3.5], [786, 44, 2], [842, 72, 4], [898, 38, 2.5], [954, 96, 3], [1018, 52, 2],
    [1066, 114, 3.5], [1124, 62, 2.5], [1168, 128, 3], [1222, 86, 2], [1246, 162, 3.5],
    [54, 148, 3], [88, 196, 2.5], [32, 242, 4], [76, 286, 2], [44, 336, 3], [98, 372, 2.5],
    [142, 412, 3.5], [198, 456, 2], [244, 422, 4], [308, 468, 3], [362, 434, 2.5], [418, 476, 3],
    [474, 442, 2], [528, 482, 3.5], [586, 454, 2.5], [648, 478, 4], [708, 448, 2], [764, 484, 3],
    [826, 452, 2.5], [884, 476, 3.5], [942, 438, 2], [998, 468, 4], [1054, 432, 3], [1112, 462, 2.5],
    [1172, 416, 3], [1218, 374, 2], [1244, 318, 3.5], [1202, 266, 2.5], [1238, 214, 4],
    [176, 162, 2], [234, 194, 3], [312, 178, 2], [386, 168, 2.5], [462, 152, 2], [524, 118, 2.5],
    [762, 122, 2], [818, 158, 3], [894, 146, 2], [968, 168, 2.5], [1036, 154, 2], [1096, 188, 3],
    [186, 344, 2.5], [274, 368, 2], [348, 386, 3], [434, 362, 2], [516, 392, 2.5], [782, 388, 2],
    [864, 356, 3], [938, 382, 2], [1014, 348, 2.5], [1098, 366, 2], [1156, 312, 3],
    [608, 138, 2], [662, 168, 2.5], [592, 408, 2], [668, 386, 2.5], [724, 416, 2],
    [122, 272, 2.2], [1162, 248, 2.2], [448, 26, 2], [832, 24, 2], [364, 14, 3], [912, 18, 3]
  ];
  const snowDots = snowDotsData
    .map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#eef9ff" opacity="${i % 3 === 0 ? 0.85 : i % 3 === 1 ? 0.6 : 0.45}" />`)
    .join("");

  const flakesConfig = [
    [0, 638, 52, 38, 0, 0.86],
    [1, 638, 448, 42, 15, 0.9],
    [2, 442, 82, 26, 22, 0.82],
    [3, 842, 74, 25, 8, 0.84],
    [4, 904, 34, 22, 30, 0.88],
    [5, 806, 28, 18, 12, 0.8],
    [6, 88, 134, 26, 18, 0.84],
    [7, 166, 212, 19, 6, 0.78],
    [8, 1196, 216, 25, 25, 0.86],
    [0, 1148, 148, 18, 10, 0.76],
    [1, 1168, 348, 24, 20, 0.84],
    [2, 1086, 412, 18, 0, 0.78],
    [3, 468, 448, 25, 14, 0.82],
    [4, 388, 416, 20, 28, 0.76],
    [5, 842, 434, 21, 12, 0.8],
    [6, 288, 118, 21, 8, 0.75],
    [7, 968, 124, 20, 19, 0.78],
    [8, 62, 294, 22, 14, 0.76]
  ];
  const flakesSVG = flakesConfig
    .map(([v, cx, cy, r, rot, op], idx) => makeFlake(v, cx, cy, r, rot, op, idx))
    .join("");

  return `
    <div class="mc-clip-layer" aria-hidden="true">
      <div class="mc-gradient-orbs">
        <span class="mc-orb mc-orb--1"></span>
        <span class="mc-orb mc-orb--2"></span>
        <span class="mc-orb mc-orb--3"></span>
        <span class="mc-orb mc-orb--4"></span>
      </div>

      ${buildFirefliesHTML()}

      <svg class="mc-winter-bg" viewBox="0 0 1280 500" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="berryGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ff8a75" />
            <stop offset="55%" stop-color="#e53935" />
            <stop offset="100%" stop-color="#8e1b18" />
          </radialGradient>
          <linearGradient id="sfBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#cbeeff" />
            <stop offset="55%" stop-color="#58b8eb" />
            <stop offset="100%" stop-color="#2275b8" />
          </linearGradient>
          <linearGradient id="sfIce" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="#8fd8f5" />
          </linearGradient>
          <radialGradient id="sfSilver" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="65%" stop-color="#cbe8f7" />
            <stop offset="100%" stop-color="#6da9cf" />
          </radialGradient>
        </defs>

        <!-- === GÓC TRÊN TRÁI + QUẢ ĐỎ === -->
        ${makePine(0, 120, 150, 26, 0.58, "#7ad0e6")}
        ${makePine(18, 20, 175, 58, 0.52, "#5cb8d1")}
        ${makePine(210, 0, 150, 145, 0.55, "#8dd9ed")}
        ${makeBigLeaf(68, 12, 1.05, 162, "rgba(235, 248, 255, 0.72)", "#7cb8cc", 0.75)}
        ${makeBigLeaf(158, 14, 0.95, 142, "rgba(130, 208, 224, 0.55)", "#3b7f96", 0.72)}
        ${makeFrond(248, 6, 1.02, 134, "rgba(240, 250, 255, 0.76)", "#7fbcd0", 0.78)}
        ${makeFrond(112, 145, 0.85, 156, "rgba(110, 198, 218, 0.52)", "#408096", 0.7)}
        <g opacity="0.92">
          <circle cx="48" cy="28" r="13.5" fill="url(#berryGrad)" />
          <circle cx="74" cy="40" r="11.5" fill="url(#berryGrad)" />
          <circle cx="36" cy="54" r="10.5" fill="url(#berryGrad)" />
          <circle cx="43" cy="23" r="2.9" fill="#fff" opacity="0.65" />
          <circle cx="70" cy="35" r="2.5" fill="#fff" opacity="0.65" />
          <circle cx="32" cy="49" r="2.3" fill="#fff" opacity="0.65" />
        </g>

        <!-- === GÓC TRÊN PHẢI + QUẢ ĐỎ === -->
        ${makePine(1280, 135, 165, 152, 0.56, "#72c9e0")}
        ${makePine(1180, 10, 175, 126, 0.52, "#8cd8ed")}
        ${makePine(1020, 0, 145, 42, 0.48, "#60b8d1")}
        ${makeBigLeaf(1212, 10, 0.98, 210, "rgba(235, 248, 255, 0.72)", "#7cb8cc", 0.74)}
        ${makeFrond(1118, 22, 1.08, 222, "rgba(240, 250, 255, 0.78)", "#7fbcd0", 0.78)}
        ${makeFrond(1018, 14, 0.92, 232, "rgba(115, 202, 222, 0.52)", "#3e8096", 0.7)}
        ${makeBigLeaf(952, 6, 0.75, 238, "rgba(180, 232, 245, 0.5)", "#4c8fa6", 0.65)}
        <g opacity="0.92">
          <circle cx="1224" cy="24" r="14" fill="url(#berryGrad)" />
          <circle cx="1248" cy="36" r="12" fill="url(#berryGrad)" />
          <circle cx="1210" cy="48" r="11" fill="url(#berryGrad)" />
          <circle cx="1219" cy="19" r="3" fill="#fff" opacity="0.65" />
          <circle cx="1244" cy="31" r="2.6" fill="#fff" opacity="0.65" />
          <circle cx="1206" cy="43" r="2.4" fill="#fff" opacity="0.65" />
        </g>

        <!-- === GÓC DƯỚI TRÁI + QUẢ ĐỎ === -->
        ${makePine(0, 385, 165, -24, 0.56, "#7ad0e6")}
        ${makePine(26, 490, 185, -52, 0.52, "#5eb8d1")}
        ${makePine(240, 500, 150, -142, 0.52, "#8ad8ed")}
        ${makeBigLeaf(64, 490, 1.0, 24, "rgba(235, 248, 255, 0.72)", "#7cb8cc", 0.75)}
        ${makeFrond(146, 488, 1.08, 28, "rgba(240, 250, 255, 0.78)", "#7fbcd0", 0.78)}
        ${makeFrond(248, 492, 0.9, 34, "rgba(115, 202, 222, 0.52)", "#3e8096", 0.7)}
        ${makeBigLeaf(322, 494, 0.78, 40, "rgba(180, 232, 245, 0.52)", "#4c8fa6", 0.66)}
        <g opacity="0.92">
          <circle cx="38" cy="466" r="14" fill="url(#berryGrad)" />
          <circle cx="66" cy="474" r="13" fill="url(#berryGrad)" />
          <circle cx="52" cy="446" r="11" fill="url(#berryGrad)" />
          <circle cx="33" cy="460" r="3" fill="#fff" opacity="0.65" />
          <circle cx="61" cy="468" r="2.8" fill="#fff" opacity="0.65" />
          <circle cx="48" cy="441" r="2.4" fill="#fff" opacity="0.65" />
        </g>

        <!-- === GÓC DƯỚI PHẢI + QUẢ ĐỎ === -->
        ${makePine(1280, 390, 165, -155, 0.56, "#7ad0e6")}
        ${makePine(1252, 490, 180, -124, 0.52, "#5cb8d1")}
        ${makePine(1040, 500, 150, -38, 0.52, "#8ad8ed")}
        ${makeBigLeaf(1216, 488, 1.05, -22, "rgba(235, 248, 255, 0.72)", "#7cb8cc", 0.75)}
        ${makeBigLeaf(1118, 492, 0.92, -32, "rgba(128, 206, 224, 0.54)", "#3c7f96", 0.72)}
        ${makeFrond(1018, 494, 1.02, -38, "rgba(240, 250, 255, 0.76)", "#7fbcd0", 0.78)}
        ${makeFrond(1168, 368, 0.85, -18, "rgba(115, 202, 222, 0.5)", "#408096", 0.68)}
        <g opacity="0.92">
          <circle cx="1234" cy="466" r="14" fill="url(#berryGrad)" />
          <circle cx="1206" cy="456" r="11.5" fill="url(#berryGrad)" />
          <circle cx="1248" cy="442" r="10.5" fill="url(#berryGrad)" />
          <circle cx="1229" cy="460" r="3" fill="#fff" opacity="0.65" />
          <circle cx="1201" cy="450" r="2.5" fill="#fff" opacity="0.65" />
          <circle cx="1243" cy="437" r="2.3" fill="#fff" opacity="0.65" />
        </g>

        ${flakesSVG}
        ${snowDots}
      </svg>
    </div>

    ${buildStarRimHTML()}
    ${buildCornerSlotsHTML()}
  `;
}

function scrollMemoryCardsIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function startMemoryCards() {
  const container = document.getElementById("game");
  if (!container) return;

  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning
  );

  if (validWords.length === 0) {
    container.innerHTML = `
      <div class="memory-wrapper">
        <div class="card mc-card">
          ${buildWinterOverlaySVG()}
          <p class="mc-subtitle">Chưa có từ vựng để chơi Memory Cards.</p>
        </div>
      </div>
    `;
    const emptyCard = container.querySelector(".mc-card");
    initStarRimTwinkle(emptyCard);
    scrollMemoryCardsIntoView(emptyCard);
    return;
  }

  const pool = [...validWords];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const selectedPairs = pool.slice(0, Math.min(6, pool.length));

  const cardsData = selectedPairs.flatMap(item => [
    { text: item.word, pair: item.word, type: "word" },
    { text: item.meaning, pair: item.word, type: "meaning" }
  ]);

  for (let i = cardsData.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardsData[i], cardsData[j]] = [cardsData[j], cardsData[i]];
  }

  container.innerHTML = `
    <div class="memory-wrapper">
      <div class="card mc-card">
        ${buildWinterOverlaySVG()}
        <h2 class="mc-title">Memory Cards</h2>
        <p class="mc-subtitle">Lượt #${memoryRound} — Ghép ${selectedPairs.length} cặp từ & nghĩa</p>
        <div id="memory-board" class="memory-board"></div>
      </div>
    </div>
  `;

  const mcCard = container.querySelector(".mc-card");
  initStarRimTwinkle(mcCard);

  const board = document.getElementById("memory-board");

  let flipped = [];
  let lockBoard = false;
  let matchedPairsCount = 0;

  cardsData.forEach(p => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card face-down";
    card.textContent = "?";
    card.dataset.pair = p.pair;
    card.dataset.text = p.text;
    card.dataset.word = p.pair;
    card.onclick = () => flipCard(card);
    board.appendChild(card);
  });

  scrollMemoryCardsIntoView(mcCard);

  function flipCard(card) {
    if (lockBoard || card.disabled || card.classList.contains("flipped")) return;

    card.textContent = card.dataset.text;
    card.classList.remove("face-down");
    card.classList.add("flipped");
    flipped.push(card);

    if (flipped.length === 2) {
      lockBoard = true;
      const [first, second] = flipped;

      if (first.dataset.pair === second.dataset.pair) {
        if (typeof speakEnglishWord === "function") {
          speakEnglishWord(first.dataset.word);
        }

        setTimeout(() => {
          first.classList.remove("flipped");
          second.classList.remove("flipped");
          first.classList.add("matched");
          second.classList.add("matched");
          first.disabled = true;
          second.disabled = true;

          if (typeof addPoint === "function") {
            addPoint(`memory-r${memoryRound}-${first.dataset.pair}`);
          }

          matchedPairsCount += 1;
          flipped = [];
          lockBoard = false;

          if (matchedPairsCount === selectedPairs.length) {
            memoryRound += 1;
            setTimeout(() => {
              startMemoryCards();
            }, 900);
          }
        }, 250);
      } else {
        first.classList.add("wrong-shake");
        second.classList.add("wrong-shake");

        setTimeout(() => {
          first.textContent = "?";
          second.textContent = "?";
          first.classList.remove("flipped", "wrong-shake");
          second.classList.remove("flipped", "wrong-shake");
          first.classList.add("face-down");
          second.classList.add("face-down");

          flipped = [];
          lockBoard = false;
        }, 700);
      }
    }
  }
}

// ================================================
// 10. TRÒ CHƠI 10: LISTENING QUIZ (NGHE VÀ ĐOÁN)
// ================================================
function speakListeningWord(word, rate = 1) {
  if (!word) return;

  if (typeof speakText === "function" && rate === 1) {
    speakText(word, "en");
    return;
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    const voices = speechSynthesis.getVoices();
    const enVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en"));
    utter.lang = enVoice ? enVoice.lang : "en-US";
    if (enVoice) utter.voice = enVoice;
    utter.rate = rate;
    speechSynthesis.speak(utter);
  }
}

function scrollListeningQuizIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function startListeningQuiz() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có đủ dữ liệu hợp lệ!");
    return;
  }

  const item = validWords[Math.floor(Math.random() * validWords.length)];
  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="card lq-card">
      <h2 class="lq-title">Listening Quiz</h2>
      <div class="lq-controls">
        <button type="button" id="play" class="lq-play-btn">🔊 Play Word</button>
        <button type="button" id="play-slow" class="lq-slow-btn">🐢 Nghe chậm</button>
      </div>
      <div class="lq-controls">
        <input id="ans" class="lq-input text-area2" placeholder="Nhập nghĩa tiếng Việt" autocomplete="off">
        <button type="button" id="check" class="lq-check-btn">Check</button>
      </div>
      <div class="lq-controls">
        <input id="eng-ans" class="lq-input text-area2" placeholder="Nhập từ tiếng Anh nghe được" autocomplete="off" disabled>
        <button type="button" id="check-eng" class="lq-check-btn" disabled>Check</button>
      </div>
      <div id="lq-hint-box" class="lq-hint-box"></div>
      <p id="result" class="lq-result"></p>
      <div class="lq-controls">
        <button type="button" id="lq-hint-btn" class="lq-hint-btn">💡 Gợi ý</button>
        <button type="button" id="lq-next-btn" class="lq-next-btn">Next ➡️</button>
      </div>
    </div>
  `;

  scrollListeningQuizIntoView(container.querySelector(".lq-card"));

  const playBtn = document.getElementById("play");
  const slowBtn = document.getElementById("play-slow");
  const ansInput = document.getElementById("ans");
  const checkBtn = document.getElementById("check");
  const engInput = document.getElementById("eng-ans");
  const checkEngBtn = document.getElementById("check-eng");
  const hintBtn = document.getElementById("lq-hint-btn");
  const hintBox = document.getElementById("lq-hint-box");
  const nextBtn = document.getElementById("lq-next-btn");
  const resultEl = document.getElementById("result");

  let meaningPassed = false;

  ansInput.focus({ preventScroll: true });
  speakListeningWord(item.word, 1);

  playBtn.onclick = () => {
    speakListeningWord(item.word, 1);
    (meaningPassed ? engInput : ansInput).focus({ preventScroll: true });
  };

  slowBtn.onclick = () => {
    speakListeningWord(item.word, 0.65);
    (meaningPassed ? engInput : ansInput).focus({ preventScroll: true });
  };

  let hintStep = 0;
  hintBtn.onclick = () => {
    hintStep += 1;
    if (!meaningPassed) {
      const meaningStr = String(item.meaning);
      if (hintStep === 1) {
        hintBox.innerHTML = `Gợi ý nghĩa: <b>${meaningStr.length}</b> ký tự • Chữ cái đầu: <b>"${meaningStr.charAt(0)}"</b>`;
      } else {
        const revealCount = Math.max(1, Math.ceil(meaningStr.length / 2));
        hintBox.innerHTML = `Gợi ý nghĩa: Bắt đầu bằng "<b>${meaningStr.slice(0, revealCount)}...</b>"`;
        hintBtn.disabled = true;
        hintBtn.style.opacity = "0.65";
      }
    } else {
      const wordStr = String(item.word);
      hintBox.innerHTML = `Gợi ý từ tiếng Anh: <b>${wordStr.length}</b> chữ cái • Bắt đầu bằng chữ "<b>${wordStr.charAt(0)}</b>"`;
      hintBtn.disabled = true;
      hintBtn.style.opacity = "0.65";
    }
    hintBox.style.display = "block";
    (meaningPassed ? engInput : ansInput).focus({ preventScroll: true });
  };

  nextBtn.onclick = () => {
    startListeningQuiz();
  };

  function handleCheckMeaning() {
    if (meaningPassed) return;

    const ans = ansInput.value.trim().toLowerCase();
    const expected = String(item.meaning).trim().toLowerCase();

    if (!ans) {
      resultEl.innerHTML = `<span style="color:#ffb74d;">⚠️ Hãy nhập nghĩa tiếng Việt trước khi bấm Check!</span>`;
      ansInput.focus({ preventScroll: true });
      return;
    }

    if (ans === expected) {
      meaningPassed = true;
      ansInput.disabled = true;
      checkBtn.disabled = true;
      ansInput.classList.add("passed");
      checkBtn.classList.add("passed");

      engInput.disabled = false;
      checkEngBtn.disabled = false;
      hintBtn.disabled = false;
      hintBtn.style.opacity = "1";
      hintStep = 0;

      resultEl.innerHTML = `<span style="color:#2e7d32;">✅ Nghĩa đúng! Bây giờ hãy nhập từ tiếng Anh nghe được rồi bấm Check!</span>`;
      speakListeningWord(item.word, 1);
      engInput.focus({ preventScroll: true });
    } else {
      resultEl.innerHTML = `<span style="color:#d32f2f;">❌ Nghĩa ! Thử lại hoặc bấm Gợi ý nhé! 不太对! Bù tài duì!, Put-thài-tuỳ!, Bù-tài-tuỳ!</span>`;
      alert("❌ Sai! 错误! Cuòwù!, Xo-u-ù!.\nĐáp án nghĩa đúng: " + item.meaning);
      ansInput.focus({ preventScroll: true });
    }
  }

  function handleCheckEnglish() {
    if (!meaningPassed) {
      resultEl.innerHTML = `<span style="color:#ffb74d;">⚠️ Bạn cần check đúng nghĩa tiếng Việt trước đã!</span>`;
      ansInput.focus({ preventScroll: true });
      return;
    }

    const engAns = engInput.value.trim().toLowerCase();
    const expectedWord = String(item.word).trim().toLowerCase();

    if (!engAns) {
      resultEl.innerHTML = `<span style="color:#ffb74d;">⚠️ Hãy nhập từ tiếng Anh nghe được trước khi bấm Check!</span>`;
      engInput.focus({ preventScroll: true });
      return;
    }

    if (engAns === expectedWord) {
      engInput.disabled = true;
      checkEngBtn.disabled = true;
      engInput.classList.add("passed");
      checkEngBtn.classList.add("passed");

      resultEl.innerHTML = `<span style="color:#2e7d32;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè! Từ: <b>${item.word}</b> — Nghĩa: <b>${item.meaning}</b></span>`;

      if (typeof addPoint === "function") {
        addPoint(item.word);
      }

      alert("✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!\nTừ: " + item.word + "\nNghĩa: " + item.meaning);

      setTimeout(() => {
        startListeningQuiz();
      }, 650);
    } else {
      resultEl.innerHTML = `<span style="color:#d32f2f;">❌ Từ tiếng Anh ! Nghe lại và thử lại nhé! 不太对! Bù tài duì!, Put-thài-tuỳ!, Bù-tài-tuỳ!</span>`;
      speakListeningWord(item.word, 0.8);
      engInput.focus({ preventScroll: true });
    }
  }

  checkBtn.onclick = handleCheckMeaning;
  checkEngBtn.onclick = handleCheckEnglish;

  ansInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleCheckMeaning();
    }
  });

  engInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleCheckEnglish();
    }
  });
}

// ================================================
// 11. TRÒ CHƠI 11: CATEGORY SORT (PHÂN LOẠI TỪ)
// ================================================

// TỰ ĐIỀN ĐƯỜNG DẪN 4 ẢNH Ở 4 GÓC VÀO ĐÂY (trên-trái, trên-phải, dưới-trái, dưới-phải)
const CS_CORNER_IMAGES = {
  topLeft: "https://www.dropbox.com/scl/fi/16qk5ri8hjx16wg4apq1o/topLeft.jpg?rlkey=vt0vnohm801qkn7a7emntswcc&st=o3cagoou&raw=1",
  topRight: "https://www.dropbox.com/scl/fi/3ryw6vdh7ao9k80ypgxai/topRight.png?rlkey=fmn5dth8g1b5wvkxbo01a4lrq&st=m1ckbksg&raw=1",
  bottomLeft: "https://www.dropbox.com/scl/fi/je9yrlla879r6u05mjvfj/bottomLeft.webp?rlkey=zhwmey2l22pganp84tu6die18&st=63l7xegb&raw=1",
  bottomRight: "https://www.dropbox.com/scl/fi/fhjmpl41jr4uowp3118v6/bottomRight.png?rlkey=wa6u0qzjy8jvlj1sdn52zrhdi&st=m4qt8m9z&raw=1"
};

// Cấu hình từng con bướm dọc mép cạnh bên trái (từ dưới lên trên, chỉnh tự do x, y, offsetX, offsetY, scale, rot, delay)
const CS_LEFT_EDGE_BUTTERFLIES = [
  { x: 52, y: 430, offsetX: 0, offsetY: 0, scale: 0.54, rot: 10, delay: "0.0s", pIdx: 8 },
  { x: 56, y: 315, offsetX: 0, offsetY: 0, scale: 0.54, rot: 4, delay: "0.6s", pIdx: 3 },
  { x: 56, y: 200, offsetX: 0, offsetY: 0, scale: 0.54, rot: -4, delay: "1.2s", pIdx: 1 },
  { x: 64, y: 82,  offsetX: 0, offsetY: 8, scale: 0.56, rot: -10, delay: "1.8s", pIdx: 0 }
];

// Cấu hình các con bướm phía bên phải (chỉnh tự do right, top, offsetX, offsetY, scale, rot, delay)
const CS_RIGHT_EDGE_BUTTERFLIES = [
  { right: "8px", top: "95px",  offsetX: 0, offsetY: 0, scale: 0.56, rot: -8, delay: "0.2s", pIdx: 3 },
  { right: "8px", top: "215px", offsetX: 0, offsetY: 0, scale: 0.56, rot: 4,  delay: "0.8s", pIdx: 6 },
  { right: "8px", top: "335px", offsetX: 0, offsetY: 0, scale: 0.56, rot: -6, delay: "1.4s", pIdx: 11 }
];

// Cấu hình các con bướm góc dưới bên trái (chỉnh tự do left, bottom, offsetX, offsetY, scale, rot, delay)
const CS_BOTTOM_LEFT_BUTTERFLIES = [
  { left: "26px",  bottom: "48px", offsetX: 0, offsetY: 0, scale: 0.56, rot: 8,  delay: "0.3s", pIdx: 8 },
  { left: "110px", bottom: "36px", offsetX: 0, offsetY: 0, scale: 0.54, rot: -5, delay: "0.9s", pIdx: 15 }
];

// Cấu hình các con bướm góc dưới bên phải (chỉnh tự do right, bottom, offsetX, offsetY, scale, rot, delay)
const CS_BOTTOM_RIGHT_BUTTERFLIES = [
  { right: "26px",  bottom: "48px", offsetX: 0, offsetY: 0, scale: 0.56, rot: -8, delay: "0.5s", pIdx: 14 },
  { right: "115px", bottom: "36px", offsetX: 0, offsetY: 0, scale: 0.54, rot: 5,  delay: "1.1s", pIdx: 21 }
];

// Tùy chỉnh bù vị trí (offsetX, offsetY) cho từng con trong 26 con bướm (index 0..25) theo ý muốn
const CS_26_BUTTERFLY_OFFSETS = Array.from({ length: 26 }, () => ({ x: 0, y: 0 }));

let csCurrentSpeakItem = null;

function normalizeCategoryType(rawType) {
  const t = String(rawType || "").trim().toLowerCase();
  if (t === "noun" || t === "n" || t === "danh từ") return "noun";
  if (t === "verb" || t === "v" || t === "động từ") return "verb";
  if (t === "adj" || t === "adjective" || t === "a" || t === "tính từ") return "adj";
  return "";
}

function escapeCategoryHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Lặp lại theo trình tự: word -> usageNote -> example (dùng cho cả phát âm lần đầu lẫn nút "Nói lại")
function speakCategorySteps(item) {
  if (!item) return;
  const steps = [
    { text: String(item.word || "").trim(), lang: "en-US" },
    { text: String(item.usageNote || "").trim(), lang: "en-US" },
    { text: String(item.example || "").trim(), lang: "en-US" }
  ].filter(s => s.text.length > 0);

  if (steps.length === 0) return;

  try {
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }
  } catch (_) {}

  if (typeof speakSequence === "function") {
    speakSequence(steps);
    return;
  }

  if (!("speechSynthesis" in window)) return;
  try {
    let idx = 0;
    const next = () => {
      if (idx >= steps.length) return;
      const { text, lang } = steps[idx++];
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.onend = next;
      utter.onerror = next;
      speechSynthesis.speak(utter);
    };
    next();
  } catch (_) {}
}

function speakCategoryWord(word) {
  const clean = String(word || "").trim();
  if (!clean) return;

  try {
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }
  } catch (_) {}

  if (typeof speakSequence === "function") {
    speakSequence([{ text: clean, lang: "en-US" }]);
    return;
  }
  if (!("speechSynthesis" in window)) return;
  try {
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "en-US";
    speechSynthesis.speak(utter);
  } catch (_) {}
}

function scrollCategorySortIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  requestAnimationFrame(() => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 30);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  });
}

// 26 màu riêng biệt cho 26 chú bướm nhiều màu sắc
const CS_UNIQUE_BF_PALETTES = [
  { c1: "#84ffff", c2: "#29b6f6", c3: "#0277bd" },
  { c1: "#ccff90", c2: "#26a69a", c3: "#2e7d32" },
  { c1: "#fffde7", c2: "#ffd54f", c3: "#ff8f00" },
  { c1: "#f8bbd0", c2: "#ce93d8", c3: "#7b1fa2" },
  { c1: "#ffe0b2", c2: "#ff8a65", c3: "#d84315" },
  { c1: "#e1bee7", c2: "#7986cb", c3: "#283593" },
  { c1: "#b2ebf2", c2: "#00acc1", c3: "#006064" },
  { c1: "#f4ff81", c2: "#9ccc65", c3: "#558b2f" },
  { c1: "#fce4ec", c2: "#f06292", c3: "#ad1457" },
  { c1: "#d1c4e9", c2: "#9575cd", c3: "#4527a0" },
  { c1: "#b9f6ca", c2: "#00e676", c3: "#1b5e20" },
  { c1: "#ffe57f", c2: "#ffa000", c3: "#e65100" },
  { c1: "#e0f7fa", c2: "#4dd0e1", c3: "#00838f" },
  { c1: "#ffd180", c2: "#ff6e40", c3: "#bf360c" },
  { c1: "#ea80fc", c2: "#ab47bc", c3: "#4a148c" },
  { c1: "#ff8a80", c2: "#ff5252", c3: "#c62828" },
  { c1: "#82b1ff", c2: "#448aff", c3: "#1565c0" },
  { c1: "#a7ffeb", c2: "#1de9b6", c3: "#00695c" },
  { c1: "#ffff8d", c2: "#ffea00", c3: "#f57f17" },
  { c1: "#ff9e80", c2: "#ff6e40", c3: "#d84315" },
  { c1: "#b388ff", c2: "#7c4dff", c3: "#311b92" },
  { c1: "#80d8ff", c2: "#00b0ff", c3: "#01579b" },
  { c1: "#c5e1a5", c2: "#7cb342", c3: "#33691e" },
  { c1: "#f48fb1", c2: "#ec407a", c3: "#880e4f" },
  { c1: "#ffcc80", c2: "#fb8c00", c3: "#e65100" },
  { c1: "#80cbc4", c2: "#00897b", c3: "#004d40" }
];

// Tạo 26 tọa độ cách đều & xa nhau hơn, trải dài từ đám mây đến bãi cỏ, thời gian hiển thị rồi biến mất 1-2 giây
function buildEvenlySpaced26Butterflies(refH = 500) {
  const cols = 6;
  const rows = 5;
  const padX = 120;
  const usableW = 1080 - padX * 2;
  const topStart = 46;
  const bottomEnd = Math.max(380, refH - 42);
  const stepX = usableW / (cols - 1);
  const stepY = (bottomEnd - topStart) / (rows - 1);

  const list = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (list.length >= 26) break;

      const idx = list.length;
      const customOff = CS_26_BUTTERFLY_OFFSETS[idx] || { x: 0, y: 0 };
      const x = Math.round(padX + c * stepX + (r % 2 === 1 ? stepX * 0.14 : -stepX * 0.08));
      const y = Math.round(topStart + r * stepY + (c % 2 === 0 ? -stepY * 0.08 : stepY * 0.08));
      const durSec = (1.1 + (idx % 9) * 0.1).toFixed(1);
      const delaySec = ((idx % 7) * 0.22).toFixed(2);

      list.push({
        x,
        y,
        offsetX: customOff.x || 0,
        offsetY: customOff.y || 0,
        scale: 0.40 + (idx % 3) * 0.025,
        rot: ((idx % 5) - 2) * 5,
        dur: `${durSec}s`,
        delay: `${delaySec}s`
      });
    }
  }
  return list.slice(0, 26);
}

function renderButterflyShapePaths(gradId) {
  return `
    <path d="M0,2 C-16,-24 -56,-34 -64,-16 C-70,-2 -44,12 -4,8 Z" fill="url(#${gradId})" stroke="rgba(255,255,255,0.55)" stroke-width="1" />
    <path d="M0,2 C16,-24 56,-34 64,-16 C70,-2 44,12 4,8 Z" fill="url(#${gradId})" stroke="rgba(255,255,255,0.55)" stroke-width="1" />
    <path d="M-2,8 C-22,12 -48,24 -42,42 C-36,56 -12,42 -2,14 Z" fill="url(#${gradId})" fill-opacity="0.88" stroke="rgba(255,255,255,0.42)" stroke-width="0.9" />
    <path d="M2,8 C22,12 48,24 42,42 C36,56 12,42 2,14 Z" fill="url(#${gradId})" fill-opacity="0.88" stroke="rgba(255,255,255,0.42)" stroke-width="0.9" />
    <path d="M-3,6 Q-32,-8 -52,-14 M3,6 Q32,-8 52,-14" stroke="rgba(255,255,255,0.45)" stroke-width="0.9" fill="none" />
    <circle cx="-54" cy="-12" r="1.8" fill="rgba(255,255,255,0.85)" />
    <circle cx="-34" cy="36" r="1.5" fill="rgba(255,255,255,0.75)" />
    <circle cx="54" cy="-12" r="1.8" fill="rgba(255,255,255,0.85)" />
    <circle cx="34" cy="36" r="1.5" fill="rgba(255,255,255,0.75)" />
    <ellipse cx="0" cy="14" rx="2.2" ry="18" fill="rgba(255,255,255,0.75)" />
    <path d="M-1,-3 Q-10,-18 -18,-22 M1,-3 Q10,-18 18,-22" stroke="rgba(255,255,255,0.72)" stroke-width="1.2" fill="none" />
  `;
}

// Render các bướm dọc mép cạnh bên trái từ dưới lên trên (chỉnh vị trí từng con qua CS_LEFT_EDGE_BUTTERFLIES)
function buildLeftEdgeButterfliesSVG(svgUid, refH = 500) {
  const ratioY = refH / 500;
  const defs = CS_LEFT_EDGE_BUTTERFLIES.map((b, i) => {
    const p = CS_UNIQUE_BF_PALETTES[(b.pIdx ?? i) % CS_UNIQUE_BF_PALETTES.length];
    return `
      <linearGradient id="csLeftBfGrad_${svgUid}_${i}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.c1}" stop-opacity="0.95" />
        <stop offset="52%" stop-color="${p.c2}" stop-opacity="0.82" />
        <stop offset="100%" stop-color="${p.c3}" stop-opacity="0.7" />
      </linearGradient>
    `;
  }).join("");

  const groups = CS_LEFT_EDGE_BUTTERFLIES.map((b, i) => {
    const gradId = `csLeftBfGrad_${svgUid}_${i}`;
    const adjY = Math.round(b.y * ratioY);
    return `
      <g class="cs-left-edge-bf" style="
        --left-x:${b.offsetX ?? 0}px;
        --left-y:${b.offsetY ?? 0}px;
        --left-rot:${b.rot ?? 0}deg;
        --left-scale:${b.scale ?? 0.54};
        --left-delay:${b.delay ?? "0s"};
      " transform="translate(${b.x}, ${adjY})">
        ${renderButterflyShapePaths(gradId)}
      </g>
    `;
  }).join("");

  return { defs, groups };
}

// Dựng bướm neo trực tiếp theo left/right/top/bottom cho: bên phải, góc dưới trái, góc dưới phải
function buildAnchoredButterfliesHTML(items, cssClass, prefixVar, svgUid) {
  return items
    .map((b, i) => {
      const p = CS_UNIQUE_BF_PALETTES[(b.pIdx ?? i) % CS_UNIQUE_BF_PALETTES.length];
      const gradId = `${prefixVar}AnchorGrad_${svgUid}_${i}`;
      const posStyle = [
        b.left != null ? `left:${b.left};` : "",
        b.right != null ? `right:${b.right};` : "",
        b.top != null ? `top:${b.top};` : "",
        b.bottom != null ? `bottom:${b.bottom};` : "",
        `--${prefixVar}-x:${b.offsetX ?? 0}px;`,
        `--${prefixVar}-y:${b.offsetY ?? 0}px;`,
        `--${prefixVar}-rot:${b.rot ?? 0}deg;`,
        `--${prefixVar}-scale:${b.scale ?? 0.56};`,
        `--${prefixVar}-delay:${b.delay ?? "0s"};`
      ].join("");

      return `
        <svg class="${cssClass}" style="${posStyle}" viewBox="-72 -38 144 102">
          <defs>
            <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${p.c1}" stop-opacity="0.95" />
              <stop offset="52%" stop-color="${p.c2}" stop-opacity="0.82" />
              <stop offset="100%" stop-color="${p.c3}" stop-opacity="0.7" />
            </linearGradient>
          </defs>
          ${renderButterflyShapePaths(gradId)}
        </svg>
      `;
    })
    .join("");
}

function renderSleekFireflyButterfliesDefsAndSVG(list, prefix = "csBfUniqueGrad") {
  const defs = list
    .map((b, idx) => {
      const p = CS_UNIQUE_BF_PALETTES[idx % CS_UNIQUE_BF_PALETTES.length];
      return `
        <linearGradient id="${prefix}_${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${p.c1}" stop-opacity="0.92" />
          <stop offset="52%" stop-color="${p.c2}" stop-opacity="0.78" />
          <stop offset="100%" stop-color="${p.c3}" stop-opacity="0.64" />
        </linearGradient>
      `;
    })
    .join("");

  const bodies = list
    .map((b, idx) => {
      const gradId = `${prefix}_${idx}`;
      return `
        <g class="cs-firefly-bf" style="
          --bf-x:${b.offsetX || 0}px;
          --bf-y:${b.offsetY || 0}px;
          --bf-rot:${b.rot || 0}deg;
          --bf-scale:${b.scale || 0.44};
          --beat-dur:${b.dur || "1.5s"};
          --beat-delay:${b.delay || "0s"};
        " transform="translate(${b.x}, ${b.y})">
          ${renderButterflyShapePaths(gradId)}
        </g>
      `;
    })
    .join("");

  return { defs, bodies };
}

// Hình tròn vàng + hồng phân tán không trùng nhau & mờ tĩnh
function buildDispersedNonOverlappingOrbsHTML(goldCount = 13, pinkCount = 13, refH = 500) {
  const specs = [
    ...Array.from({ length: goldCount }, () => ({ cssClass: "cs-gold-orb", minSize: 24, maxSize: 42 })),
    ...Array.from({ length: pinkCount }, () => ({ cssClass: "cs-pink-orb", minSize: 24, maxSize: 40 }))
  ];

  for (let i = specs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [specs[i], specs[j]] = [specs[j], specs[i]];
  }

  const refW = 1080;
  const minGapPx = 20;
  const placed = [];

  const verticalBands = [
    [4, 18],
    [18, 36],
    [36, 56],
    [56, 76],
    [76, 93]
  ];

  specs.forEach((spec, idx) => {
    const size = Math.round(spec.minSize + Math.random() * (spec.maxSize - spec.minSize));
    const rPx = size / 2;
    const band = verticalBands[idx % verticalBands.length];

    let bestCandidate = null;
    let bestMinClearance = -Infinity;

    for (let attempt = 0; attempt < 35; attempt++) {
      const useFullRange = attempt > 22;
      const topPct = useFullRange
        ? 4 + Math.random() * 89
        : band[0] + Math.random() * (band[1] - band[0]);
      const leftPct = 3 + Math.random() * 94;

      const cx = (leftPct / 100) * refW;
      const cy = (topPct / 100) * refH;

      let minClearance = Infinity;
      for (const p of placed) {
        const clearance = Math.hypot(cx - p.cx, cy - p.cy) - (rPx + p.rPx);
        if (clearance < minClearance) minClearance = clearance;
      }

      if (minClearance >= minGapPx) {
        bestCandidate = { leftPct, topPct, cx, cy, rPx };
        break;
      }
      if (minClearance > bestMinClearance) {
        bestMinClearance = minClearance;
        bestCandidate = { leftPct, topPct, cx, cy, rPx };
      }
    }

    placed.push(bestCandidate);
    spec.left = bestCandidate.leftPct.toFixed(1);
    spec.top = bestCandidate.topPct.toFixed(1);
    spec.size = size;
  });

  return specs
    .map(
      orb => `
      <span class="${orb.cssClass}" style="
        left:${orb.left}%;
        top:${orb.top}%;
        width:${orb.size}px;
        height:${orb.size}px;
      "></span>
    `
    )
    .join("");
}

// Tạo lớp hiệu ứng mây bay, cầu vồng, 26 con bướm (1-2s), bướm mép trái / phải / góc dưới trái / góc dưới phải, cỏ & bóng vàng/hồng
function buildCategorySortFXMarkup(options = {}) {
  const {
    wrapperClass = "cs-card-fx",
    gradPrefix = "csBfUniqueGrad",
    svgUid = "card",
    goldCount = 13,
    pinkCount = 13,
    refH = 500
  } = options;

  const balancedDispersedOrbsHTML = buildDispersedNonOverlappingOrbsHTML(goldCount, pinkCount, refH);
  const spacedButterflies = buildEvenlySpaced26Butterflies(refH);
  const bfRendered = renderSleekFireflyButterfliesDefsAndSVG(spacedButterflies, gradPrefix);
  const leftEdgeBfRendered = buildLeftEdgeButterfliesSVG(svgUid, refH);

  return `
    <div class="${wrapperClass}" aria-hidden="true">
      <div class="cs-card-sky">
        <svg class="cs-card-sky-svg" viewBox="0 0 1080 128" preserveAspectRatio="none">
          <defs>
            <linearGradient id="skyGrad_${svgUid}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#4fc3f7" stop-opacity="0.36" />
              <stop offset="58%" stop-color="#b3e5fc" stop-opacity="0.16" />
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="cloudGrad_${svgUid}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.76" />
              <stop offset="100%" stop-color="#e1f5fe" stop-opacity="0.25" />
            </linearGradient>
            <linearGradient id="rainbowGrad_${svgUid}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#ff5252" stop-opacity="0.52" />
              <stop offset="18%" stop-color="#ffab40" stop-opacity="0.52" />
              <stop offset="36%" stop-color="#ffd740" stop-opacity="0.52" />
              <stop offset="54%" stop-color="#69f0ae" stop-opacity="0.52" />
              <stop offset="72%" stop-color="#40c4ff" stop-opacity="0.52" />
              <stop offset="88%" stop-color="#7c4dff" stop-opacity="0.52" />
              <stop offset="100%" stop-color="#ea80fc" stop-opacity="0.52" />
            </linearGradient>
            <mask id="rainbowMask_${svgUid}">
              <linearGradient id="rbMaskGrad_${svgUid}" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
                <stop offset="75%" stop-color="#ffffff" stop-opacity="0.45" />
                <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
              </linearGradient>
              <rect x="0" y="0" width="1080" height="128" fill="url(#rbMaskGrad_${svgUid})" />
            </mask>
          </defs>

          <rect x="0" y="0" width="1080" height="128" fill="url(#skyGrad_${svgUid})" />

          <g class="cs-rainbow-arc" mask="url(#rainbowMask_${svgUid})" fill="none" stroke-linecap="round">
            <path d="M90,118 Q540,-18 990,118" stroke="url(#rainbowGrad_${svgUid})" stroke-width="24" opacity="0.55" />
            <path d="M135,118 Q540,-4 945,118" stroke="url(#rainbowGrad_${svgUid})" stroke-width="14" opacity="0.42" />
          </g>

          <g class="cs-cloud-drift-slow" fill="url(#cloudGrad_${svgUid})">
            <path d="M35,44 C35,30 48,22 61,26 C67,14 86,12 96,23 C108,19 122,26 122,38 C130,40 134,48 128,54 L38,54 C30,53 29,47 35,44 Z" />
            <path d="M385,32 C385,20 397,13 409,16 C415,6 432,5 441,15 C453,12 466,18 466,29 C473,31 476,38 471,43 L388,43 C381,42 380,36 385,32 Z" />
            <path d="M635,38 C635,25 648,18 661,21 C668,10 688,9 698,20 C711,16 725,24 725,35 C733,37 737,45 731,50 L638,50 C630,49 629,42 635,38 Z" />
            <path d="M915,44 C915,31 928,24 941,27 C948,16 967,15 977,26 C990,22 1004,29 1004,40 C1012,42 1015,50 1009,55 L918,55 C911,54 910,48 915,44 Z" />
          </g>

          <g class="cs-cloud-drift-med" fill="url(#cloudGrad_${svgUid})" opacity="0.86">
            <path d="M185,26 C185,15 196,9 207,12 C213,3 229,2 238,11 C249,8 261,14 261,24 C268,26 271,32 266,37 L188,37 C181,36 180,30 185,26 Z" />
            <path d="M292,38 C292,26 304,20 315,23 C321,13 337,12 346,21 C357,19 369,25 369,35 C375,37 378,44 373,49 L295,49 C288,48 287,42 292,38 Z" />
            <path d="M515,24 C515,14 525,8 535,11 C541,3 555,2 563,10 C573,8 584,13 584,22 C590,24 593,29 588,34 L518,34 C511,33 510,28 515,24 Z" />
            <path d="M785,28 C785,17 796,11 807,14 C813,5 829,4 838,13 C849,10 861,16 861,26 C868,28 871,34 866,39 L788,39 C781,38 780,32 785,28 Z" />
            <path d="M1010,25 C1010,15 1019,10 1028,12 C1033,5 1046,4 1054,11 C1063,9 1073,14 1073,22 C1078,24 1080,29 1076,33 L1012,33 C1006,32 1005,28 1010,25 Z" />
          </g>
        </svg>
      </div>

      ${balancedDispersedOrbsHTML}
      ${buildAnchoredButterfliesHTML(CS_RIGHT_EDGE_BUTTERFLIES, "cs-right-edge-bf", "right", svgUid)}
      ${buildAnchoredButterfliesHTML(CS_BOTTOM_LEFT_BUTTERFLIES, "cs-bottom-left-bf", "bl", svgUid)}
      ${buildAnchoredButterfliesHTML(CS_BOTTOM_RIGHT_BUTTERFLIES, "cs-bottom-right-bf", "br", svgUid)}

      <svg class="cs-card-bf-svg" viewBox="0 0 1080 ${refH}" preserveAspectRatio="xMidYMid slice">
        <defs>
          ${bfRendered.defs}
          ${leftEdgeBfRendered.defs}
        </defs>
        ${bfRendered.bodies}
        ${leftEdgeBfRendered.groups}
      </svg>

      <div class="cs-card-meadow">
        <svg class="cs-card-meadow-svg" viewBox="0 0 1080 115" preserveAspectRatio="none">
          <defs>
            <linearGradient id="grassGrad_${svgUid}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#81c784" stop-opacity="0.46" />
              <stop offset="100%" stop-color="#1b5e20" stop-opacity="0.62" />
            </linearGradient>
            <linearGradient id="flowerGrad_${svgUid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f8bbd0" stop-opacity="0.72" />
              <stop offset="55%" stop-color="#ce93d8" stop-opacity="0.62" />
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0.72" />
            </linearGradient>
          </defs>

          <path d="M0,115 L0,64 Q180,44 360,68 T720,58 T1080,66 L1080,115 Z" fill="url(#grassGrad_${svgUid})" />

          <g fill="none" stroke="rgba(165, 214, 167, 0.52)" stroke-width="2.6" stroke-linecap="round">
            <path d="M55,115 Q42,76 28,56" />
            <path d="M165,115 Q180,72 196,52" />
            <path d="M310,115 Q296,76 282,56" />
            <path d="M475,115 Q490,70 506,50" />
            <path d="M645,115 Q630,76 616,56" />
            <path d="M815,115 Q830,72 846,52" />
            <path d="M975,115 Q962,76 948,56" />
          </g>

          <g transform="translate(135, 68) scale(0.85)">
            <line x1="0" y1="0" x2="0" y2="47" stroke="rgba(165, 214, 167, 0.5)" stroke-width="2.2" />
            <circle cx="0" cy="-10" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="0" cy="0" r="4.5" fill="rgba(255, 245, 130, 0.78)" />
          </g>

          <g transform="translate(540, 64) scale(0.95)">
            <line x1="0" y1="0" x2="0" y2="51" stroke="rgba(165, 214, 167, 0.5)" stroke-width="2.2" />
            <circle cx="0" cy="-10" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="0" cy="0" r="4.5" fill="rgba(255, 245, 130, 0.78)" />
          </g>

          <g transform="translate(895, 68) scale(0.88)">
            <line x1="0" y1="0" x2="0" y2="47" stroke="rgba(165, 214, 167, 0.5)" stroke-width="2.2" />
            <circle cx="0" cy="-10" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="0" cy="0" r="4.5" fill="rgba(255, 245, 130, 0.78)" />
          </g>
          
          <!-- 3 bông hoa mới bổ sung trên bãi cỏ -->
          <g transform="translate(250, 72) scale(0.76)">
            <line x1="0" y1="0" x2="0" y2="43" stroke="rgba(165, 214, 167, 0.5)" stroke-width="2.2" />
            <circle cx="0" cy="-10" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="0" cy="0" r="4.5" fill="rgba(255, 245, 130, 0.78)" />
          </g>

          <g transform="translate(415, 67) scale(0.82)">
            <line x1="0" y1="0" x2="0" y2="48" stroke="rgba(165, 214, 167, 0.5)" stroke-width="2.2" />
            <circle cx="0" cy="-10" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="0" cy="0" r="4.5" fill="rgba(255, 245, 130, 0.78)" />
          </g>

          <g transform="translate(720, 65) scale(0.8)">
            <line x1="0" y1="0" x2="0" y2="50" stroke="rgba(165, 214, 167, 0.5)" stroke-width="2.2" />
            <circle cx="0" cy="-10" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-6" cy="8.5" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="-9.5" cy="-3" r="7.5" fill="url(#flowerGrad_${svgUid})" />
            <circle cx="0" cy="0" r="4.5" fill="rgba(255, 245, 130, 0.78)" />
          </g>
        </svg>
      </div>
    </div>
  `;
}

function buildCategorySortCardFXHTML() {
  return buildCategorySortFXMarkup({
    wrapperClass: "cs-card-fx",
    gradPrefix: "csCardBfGrad",
    svgUid: "card",
    goldCount: 13,
    pinkCount: 13,
    refH: 500
  });
}

function buildCategorySortAlertFXHTML() {
  return buildCategorySortFXMarkup({
    wrapperClass: "cs-alert-fx",
    gradPrefix: "csAlertBfGrad",
    svgUid: "alert_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    goldCount: 9,
    pinkCount: 9,
    refH: 600
  });
}

function buildCornerImagesHTML() {
  const corners = [
    { key: "topLeft", cls: "cs-corner-tl", alt: "Ảnh góc trên trái" },
    { key: "topRight", cls: "cs-corner-tr", alt: "Ảnh góc trên phải" },
    { key: "bottomLeft", cls: "cs-corner-bl", alt: "Ảnh góc dưới trái" },
    { key: "bottomRight", cls: "cs-corner-br", alt: "Ảnh góc dưới phải" }
  ];

  return corners
    .map(c => {
      const src = String(CS_CORNER_IMAGES[c.key] || "").trim();
      return `<img class="cs-corner-img ${c.cls}" src="${src}" alt="${c.alt}" onerror="this.classList.add('is-broken')" />`;
    })
    .join("");
}

function stripDuplicateAlertActionButtons(box) {
  if (!box) return;
  const actionGroups = Array.from(box.querySelectorAll(".cs-alert-actions"));
  if (actionGroups.length > 1) {
    actionGroups.slice(1).forEach(el => el.remove());
  }

  const allBtns = Array.from(box.querySelectorAll("button, button2"));
  const seenPairs = new Set();
  allBtns.forEach(btn => {
    if (btn.closest(".cs-alert-actions")) return;
    const txt = (btn.textContent || "").trim().toLowerCase();
    if (txt === "nói lại" || txt === "đóng") {
      const key = txt + "_" + (btn.parentElement ? btn.parentElement.className : "");
      if (seenPairs.has(key) || box.querySelector(".cs-alert-actions")) {
        btn.remove();
      } else {
        seenPairs.add(key);
      }
    }
  });
}

function applyCategoryEffectsToAlertBox() {
  const box = document.getElementById("alertBox");
  if (!box) return;

  box.classList.remove("has-ladybug-glass");
  box.style.removeProperty("--ladybug-svg");
  box.style.removeProperty("background");
  box.style.removeProperty("background-color");
  delete box.dataset.ladybugPaletteIdx;

  box.classList.add("cs-alert-themed");
  box.querySelectorAll(".cs-alert-fx").forEach(fx => fx.remove());
  box.insertAdjacentHTML("afterbegin", buildCategorySortAlertFXHTML());
  stripDuplicateAlertActionButtons(box);
}

function clearCategoryEffectsFromAlertBox() {
  ["alertBox", "messageBox"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("cs-alert-themed");
    el.querySelectorAll(".cs-alert-fx").forEach(fx => fx.remove());
  });
}

function closeCategoryAlertBox() {
  try {
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }
  } catch (_) {}

  if (typeof closeMessage === "function") {
    closeMessage();
  } else {
    const overlay = document.getElementById("overlay");
    const box = document.getElementById("alertBox") || document.getElementById("messageBox");
    if (overlay) overlay.style.display = "none";
    if (box) box.style.display = "none";
  }

  clearCategoryEffectsFromAlertBox();
}

function presentCategoryAlert(bodyHtml, speakItem) {
  csCurrentSpeakItem = speakItem || null;
  if (typeof currentItem !== "undefined") {
    currentItem = {
      ...(speakItem || {}),
      resultType: "category_sort"
    };
  }

  const fullHtml = `
    <div class="cs-alert-body">
      ${bodyHtml}
      <div class="cs-alert-actions">
        <button2 type="button" onclick="speakCategorySteps(csCurrentSpeakItem)">Nói lại</button2>
        <button2 type="button" onclick="closeCategoryAlertBox()">Đóng</button2>
      </div>
    </div>
  `;

  if (typeof showAlertBox === "function") {
    showAlertBox(fullHtml, speakItem || null);
  } else {
    const box = document.getElementById("alertBox") || document.getElementById("messageBox");
    const overlay = document.getElementById("overlay");
    if (box) {
      box.innerHTML = fullHtml;
      if (overlay) overlay.style.display = "block";
      box.style.display = "block";
    }
  }

  applyCategoryEffectsToAlertBox();
  requestAnimationFrame(() => {
    applyCategoryEffectsToAlertBox();
  });

  if (speakItem) {
    speakCategorySteps(speakItem);
  }
}

// Bắt nút "Nói lại" có sẵn trên trang (nếu có) khi đang ở Category Sort
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("button, button2, a, div, span").forEach(el => {
    const label = el.textContent ? el.textContent.trim().toLowerCase() : "";
    if (el.children.length === 0 && label === "nói lại") {
      el.addEventListener(
        "click",
        e => {
          const gameEl = document.getElementById("game");
          if (gameEl && gameEl.dataset.activeGame === "category-sort" && csCurrentSpeakItem) {
            e.stopImmediatePropagation();
            speakCategorySteps(csCurrentSpeakItem);
          }
        },
        true
      );
    }
  });
});

function startCategorySort() {
  const rawWords = typeof words !== "undefined" ? words : [];
  const validWords = rawWords.filter(
    item => item && item.word && item.type && item.meaning && normalizeCategoryType(item.type)
  );

  if (validWords.length === 0) {
    presentCategoryAlert(
      `<p style="margin:5px 0;color:red;font-size:1.5em;">⚠️ Không có đủ dữ liệu từ vựng (word, type, meaning) để chơi Category Sort!</p>`,
      null
    );
    return;
  }

  const targetTotal = 20;
  const batchSize = 4;

  const gameDeck = [];
  while (gameDeck.length < targetTotal) {
    const shuffledPool = [...validWords];
    for (let i = shuffledPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
    }
    for (const w of shuffledPool) {
      if (gameDeck.length >= targetTotal) break;
      gameDeck.push(w);
    }
  }

  let completedCount = 0;
  let batchStartIndex = 0;
  let wrongCount = 0;
  let selectedChipObj = null;

  let activeDrag = null;
  let hoverDropBox = null;
  const ghostEl = document.createElement("div");
  ghostEl.className = "cs-drag-ghost";
  document.body.appendChild(ghostEl);

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";
  container.dataset.activeGame = "category-sort";

  container.innerHTML = `
    <div class="cs-wrapper">
      <div class="card cs-card">
        ${buildCategorySortCardFXHTML()}
        ${buildCornerImagesHTML()}
        <div class="cs-header">
          <h2 class="cs-title">Category Sort</h2>
          <span id="cs-progress" class="cs-status">Đã hoàn thành: 0/${targetTotal} từ • Sai: 0</span>
        </div>
        <p class="cs-guide">
          Kéo thả (hoặc bấm chọn từ rồi bấm vào nhóm) đúng loại từ: <b>Noun</b>, <b>Verb</b>, <b>Adjective</b>
        </p>
        <div class="cs-board">
          <div class="cs-column">
            <h3 class="cs-col-title">Letter</h3>
            <div id="wordList" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>
          <div class="cs-column">
            <h3 class="cs-col-title">Noun</h3>
            <div id="nounBox" class="dropBox" data-cat-type="noun"></div>
          </div>
          <div class="cs-column">
            <h3 class="cs-col-title">Verb</h3>
            <div id="verbBox" class="dropBox" data-cat-type="verb"></div>
          </div>
          <div class="cs-column">
            <h3 class="cs-col-title">Adjective</h3>
            <div id="adjBox" class="dropBox" data-cat-type="adj"></div>
          </div>
        </div>
        <div class="cs-footer">
          <span class="cs-status">Hoàn thành đủ ${targetTotal} từ để nhận +1 điểm tổng</span>
          <button2 type="button" id="cs-next-btn" class="cs-next-btn">Next ➡️</button2>
        </div>
      </div>
    </div>
  `;

  const cleanupGhost = () => {
    ghostEl.style.transform = "translate3d(-9999px, -9999px, 0)";
    if (hoverDropBox) {
      hoverDropBox.classList.remove("drag-over");
      hoverDropBox = null;
    }
    if (activeDrag && activeDrag.entry && activeDrag.entry.element) {
      activeDrag.entry.element.classList.remove("is-dragging-source");
    }
    activeDrag = null;
  };

  document.getElementById("cs-next-btn").onclick = () => {
    cleanupGhost();
    ghostEl.remove();
    startCategorySort();
  };

  const wordListEl = document.getElementById("wordList");
  const progressEl = document.getElementById("cs-progress");

  function updateStatus() {
    progressEl.textContent = `Đã hoàn thành: ${completedCount}/${targetTotal} từ • Sai: ${wrongCount}`;
  }

  function clearChipSelection() {
    selectedChipObj = null;
    wordListEl.querySelectorAll(".cs-word-chip").forEach(c => c.classList.remove("selected"));
  }

  function findDropBoxAtPoint(clientX, clientY) {
    const boxes = [
      document.getElementById("nounBox"),
      document.getElementById("verbBox"),
      document.getElementById("adjBox")
    ];
    for (const box of boxes) {
      if (!box) continue;
      const r = box.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return box;
      }
    }
    return null;
  }

  function onGlobalPointerMove(e) {
    if (!activeDrag) return;
    const dx = e.clientX - activeDrag.startX;
    const dy = e.clientY - activeDrag.startY;

    if (!activeDrag.moved && Math.hypot(dx, dy) > 6) {
      activeDrag.moved = true;
      ghostEl.textContent = activeDrag.entry.payload.word;
      activeDrag.entry.element.classList.add("is-dragging-source");
    }

    if (activeDrag.moved) {
      ghostEl.style.transform = `translate3d(${e.clientX + 12}px, ${e.clientY + 12}px, 0)`;
      const box = findDropBoxAtPoint(e.clientX, e.clientY);
      if (hoverDropBox && hoverDropBox !== box) {
        hoverDropBox.classList.remove("drag-over");
      }
      if (box) {
        box.classList.add("drag-over");
      }
      hoverDropBox = box;
    }
  }

  function onGlobalPointerUp(e) {
    if (!activeDrag) return;
    const currentDrag = activeDrag;
    const targetBox = currentDrag.moved ? findDropBoxAtPoint(e.clientX, e.clientY) : null;

    document.removeEventListener("pointermove", onGlobalPointerMove);
    document.removeEventListener("pointerup", onGlobalPointerUp);
    document.removeEventListener("pointercancel", onGlobalPointerUp);

    cleanupGhost();

    if (currentDrag.moved && targetBox) {
      const targetType = targetBox.getAttribute("data-cat-type");
      evaluateDrop(currentDrag.entry.payload, targetBox, targetType, currentDrag.entry);
    } else if (!currentDrag.moved) {
      const wordEl = currentDrag.entry.element;
      const isAlreadySelected = wordEl.classList.contains("selected");
      clearChipSelection();
      if (!isAlreadySelected) {
        wordEl.classList.add("selected");
        selectedChipObj = currentDrag.entry;
      }
    }
  }

  function renderCurrentBatch() {
    wordListEl.innerHTML = "";
    selectedChipObj = null;

    if (completedCount >= targetTotal) return;

    const currentBatch = gameDeck.slice(batchStartIndex, batchStartIndex + batchSize);

    currentBatch.forEach(item => {
      const normalizedType = normalizeCategoryType(item.type);
      const chipPayload = {
        word: item.word,
        type: normalizedType,
        meaning: item.meaning,
        pronounce: item.pronounce || item.ipa || item.phonetic || "chưa có pronounce",
        usageNote: item.usageNote || "",
        usageNoteVi: item.usageNoteTranslation || item.usageNoteVi || item.noteVi || "",
        example: item.example || "",
        examplePronounce: item.examplePronounce || "chưa có pronounce",
        translation: item.translation || item.exampleVi || item.exampleMeaning || "(chưa có dịch)"
      };

      const wordEl = document.createElement("div");
      wordEl.className = "cs-word-chip";

      const labelSpan = document.createElement("span");
      labelSpan.textContent = item.word;

      const speakBtn = document.createElement("button2");
      speakBtn.type = "button";
      speakBtn.className = "cs-mini-speak";
      speakBtn.textContent = "🔊";
      speakBtn.title = "Nghe phát âm";
      speakBtn.onpointerdown = e => e.stopPropagation();
      speakBtn.onclick = e => {
        e.stopPropagation();
        speakCategoryWord(item.word);
      };

      wordEl.appendChild(labelSpan);
      wordEl.appendChild(speakBtn);

      const chipEntry = { payload: chipPayload, element: wordEl };

      wordEl.onpointerdown = e => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        activeDrag = {
          entry: chipEntry,
          startX: e.clientX,
          startY: e.clientY,
          moved: false
        };
        document.addEventListener("pointermove", onGlobalPointerMove);
        document.addEventListener("pointerup", onGlobalPointerUp);
        document.addEventListener("pointercancel", onGlobalPointerUp);
      };

      wordListEl.appendChild(wordEl);
    });
  }

  function buildCorrectAlertHTML(data) {
    return `
      <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
      <p style="margin:5px 0;">
        Từ: <b style="font-size:2.5em;">${escapeCategoryHTML(data.word)}</b>
        <b style="font-size:1.8em;color:cyan;">(${escapeCategoryHTML(data.pronounce)})</b>
      </p>
      <p style="margin:5px 0;">Nghĩa từ: <b style="color:green;">${escapeCategoryHTML(data.meaning)}</b></p>
      <p style="margin:5px 0;">
        Câu ví dụ: <b style="font-size:2.5em;">${escapeCategoryHTML(data.example)}</b><br>
        <b style="font-size:1.8em;color:cyan;">(${escapeCategoryHTML(data.examplePronounce)})</b>
      </p>
      <p style="margin:5px 0;">Dịch câu ví dụ: ${escapeCategoryHTML(data.translation)}</p>
    `;
  }

  function buildWrongAlertHTML(data) {
    return `
      <p style="margin:5px 0;color:red;font-size:1.5em;">❌ Chưa đúng! 不太对! Bù tài duì!, Put-thài-tuỳ!, Bù-tài-tuỳ!</p>
      <p style="margin:5px 0;">
        Từ: <b style="font-size:2.5em;">${escapeCategoryHTML(data.word)}</b>
        <b style="font-size:1.8em;color:cyan;">(${escapeCategoryHTML(data.pronounce)})</b>
      </p>
      <p style="margin:5px 0;">
        Nghĩa: <b style="font-size:1.8em;color:darkgreen;">${escapeCategoryHTML(data.meaning)}</b>
      </p>
      <hr class="cs-alert-divider" />
      <p style="margin:6px 0;font-size:1.25em;text-align:left;">
        <b>Usage Note (EN):</b> ${escapeCategoryHTML(data.usageNote || "(chưa có Usage Note EN)")}
      </p>
      <p style="margin:6px 0;font-size:1.25em;text-align:left;color:darkgreen;">
        <b>Usage Note (VI):</b> ${escapeCategoryHTML(data.usageNoteVi || "(chưa có Usage Note VI)")}
      </p>
      <hr class="cs-alert-divider" />
      <p style="margin:8px 0;font-size:1.5em;color:yellow;">
        (Hãy kéo từ sang cột phù hợp lại một lần nữa)
      </p>
    `;
  }

  function evaluateDrop(data, box, targetType, matchedEntry) {
    if (!data || !data.word || !box) return;

    if (data.type === targetType) {
      const el = document.createElement("div");
      el.className = "cs-dropped-item";
      el.style.color = "limegreen";
      el.textContent = `${data.word} → ${data.meaning}`;
      box.appendChild(el);

      if (matchedEntry && matchedEntry.element && matchedEntry.element.parentNode) {
        matchedEntry.element.remove();
      }
      clearChipSelection();

      completedCount++;
      updateStatus();

      presentCategoryAlert(buildCorrectAlertHTML(data), data);

      if (completedCount >= targetTotal) {
        if (typeof addPoint === "function") {
          addPoint(`category-sort-completed-${Date.now()}`);
        }
        cleanupGhost();
        ghostEl.remove();
        setTimeout(() => {
          presentCategoryAlert(
            `
              <p style="margin:5px 0;color:lime;font-size:1.5em;">🎉 Chúc mừng! 恭喜! Gōngxǐ!, Kiong-hí!, Kiong-hì!</p>
              <p style="margin:5px 0;font-size:1.3em;">
                Bạn đã hoàn thành đủ ${targetTotal}/${targetTotal} từ của Category Sort và được cộng +1 điểm vào điểm tổng!
              </p>
            `,
            null
          );
          startCategorySort();
        }, 300);
        return;
      }

      if (wordListEl.children.length === 0) {
        batchStartIndex += batchSize;
        renderCurrentBatch();
      }
    } else {
      wrongCount++;
      updateStatus();
      clearChipSelection();

      presentCategoryAlert(buildWrongAlertHTML(data), data);
    }
  }

  function setupDrop(boxId, type) {
    const box = document.getElementById(boxId);
    box.onclick = () => {
      if (selectedChipObj && selectedChipObj.payload) {
        evaluateDrop(selectedChipObj.payload, box, type, selectedChipObj);
      }
    };
  }

  setupDrop("nounBox", "noun");
  setupDrop("verbBox", "verb");
  setupDrop("adjBox", "adj");

  renderCurrentBatch();
  scrollCategorySortIntoView(container.querySelector(".cs-card"));
}

// ===================================================
// 12. TRÒ CHƠI 12: SYNONYM CHALLENGE (TỪ ĐỒNG NGHĨA)
// ===================================================
function scrollSynonymChallengeIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function startSynonymChallenge() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.synonym && item.meaning
  );

  if (validWords.length < 4) {
    alert("⚠️ Cần ít nhất 4 từ có synonym để chơi!");
    return;
  }

  const item = validWords[Math.floor(Math.random() * validWords.length)];

  const wrongPool = validWords
    .map(w => w.word)
    .filter(w => w !== item.word && w !== item.synonym);

  const uniqueWrong = [...new Set(wrongPool)];
  for (let i = uniqueWrong.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniqueWrong[i], uniqueWrong[j]] = [uniqueWrong[j], uniqueWrong[i]];
  }
  const wrongOptions = uniqueWrong.slice(0, 3);

  const options = [item.synonym, ...wrongOptions];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="sc-wrapper">
      <div class="card sc-card">
        <h2 class="sc-title">Synonym Challenge</h2>
        <p class="sc-prompt">
          Chọn từ đồng nghĩa với: <span class="sc-target-word">${item.word}</span>
        </p>
        <div id="sc-hint-box" class="sc-hint-box"></div>
        <div id="options" class="sc-options"></div>
        <div class="sc-footer">
          <p class="sc-meaning">Nghĩa: <b>${item.meaning}</b></p>
          <div class="sc-actions">
            <button type="button" id="sc-speak-btn" class="sc-speak-btn">🔊 Đọc từ</button>
            <button type="button" id="sc-hint-btn" class="sc-hint-btn">💡 Gợi ý</button>
            <button type="button" id="next-btn" class="sc-next-btn" onclick="startSynonymChallenge()">Next ➡️</button>
          </div>
        </div>
      </div>
    </div>
  `;

  scrollSynonymChallengeIntoView(container.querySelector(".sc-card"));

  const speakBtn = document.getElementById("sc-speak-btn");
  speakBtn.onclick = () => {
    if (typeof speakText === "function") {
      speakText(item.word);
    } else if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(item.word));
    }
  };

  const hintBtn = document.getElementById("sc-hint-btn");
  const hintBox = document.getElementById("sc-hint-box");
  let hintStep = 0;

  hintBtn.onclick = () => {
    hintStep += 1;
    const synStr = String(item.synonym);
    const synMeaningText = item.synonymMeaning || item.meaning;
    if (hintStep === 1) {
      hintBox.innerHTML = `Gợi ý 1: Nghĩa của từ đồng nghĩa gần với "<b>${synMeaningText}</b>"`;
    } else {
      hintBox.innerHTML = `Gợi ý 2: Bắt đầu bằng chữ "<b>${synStr.charAt(0)}</b>" (${synStr.length} ký tự)`;
      hintBtn.disabled = true;
      hintBtn.style.opacity = "0.65";
    }
    hintBox.style.display = "block";
  };

  const optionsDiv = document.getElementById("options");
  options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sc-option-btn";
    btn.textContent = `${idx + 1}. ${opt}`;

    btn.onclick = () => {
      if (opt === item.synonym) {
        btn.classList.add("correct");
        optionsDiv.querySelectorAll("button").forEach(b => (b.disabled = true));

        if (typeof currentItem !== "undefined") {
          currentItem = { ...item, resultType: "correct" };
        }

        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
            <p style="margin:5px 0;">
              Từ: <b style="font-size:3em;">${item.word}</b>
              <b style="font-size:2em;color:cyan;">(${item.pronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ: ${item.meaning}</p>
            <p style="margin:5px 0;">
              Đồng nghĩa: <b style="font-size:3em;">${item.synonym}</b>
            </p>
            <p style="margin:5px 0;color:cyan;">
              <b style="font-size:2em;">(${item.synonymPronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ đồng nghĩa: ${item.synonymMeaning || "(chưa có nghĩa)"}</p>
            <p style="margin:5px 0;">
              Câu ví dụ: <b style="font-size:3em;">${item.example || ""}</b><br>
              <b style="font-size:2em;color:cyan;">(${item.examplePronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Dịch câu ví dụ: ${item.translation || "(chưa có dịch)"}</p>
          </div>
        `;
        if (typeof showAlert === "function") showAlert(content);
        if (typeof addPoint === "function") addPoint(item.word);

        if ("speechSynthesis" in window) {
          speechSynthesis.cancel();
          const textsToSpeak = [item.word, item.synonym, item.example].filter(Boolean);

          let index = 0;
          function playNextSpeech() {
            if (index < textsToSpeak.length) {
              const utter = new SpeechSynthesisUtterance(textsToSpeak[index]);
              utter.onend = () => {
                index++;
                playNextSpeech();
              };
              speechSynthesis.speak(utter);
            } else {
              startSynonymChallenge();
            }
          }
          playNextSpeech();
        } else {
          setTimeout(() => startSynonymChallenge(), 900);
        }
      } else {
        btn.classList.add("wrong");

        const wrongItem = validWords.find(w => w.word === opt);
        const meaning = wrongItem ? wrongItem.meaning : "(không có nghĩa trong dữ liệu)";
        const pronounce = wrongItem && wrongItem.pronounce ? wrongItem.pronounce : "chưa có pronounce";
        const example = wrongItem && wrongItem.example ? wrongItem.example : "";
        const examplePronounce = wrongItem && wrongItem.examplePronounce ? wrongItem.examplePronounce : "chưa có pronounce";
        const translation = wrongItem && wrongItem.translation ? wrongItem.translation : "(chưa có dịch)";

        if (typeof currentItem !== "undefined") {
          currentItem = {
            ...item,
            resultType: "wrong",
            wrongChoice: opt,
            wrongExample: example
          };
        }

        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:red;font-size:2em;">❌ Sai! 错误! Cuòwù!, Xo-u-ù!</p>
            <p style="margin:5px 0;">
              Bạn chọn: <b style="font-size:3em;">${opt}</b>
              <b style="font-size:2em;color:cyan;">(${pronounce})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ: ${meaning}</p>
            <p style="margin:5px 0;">
              Câu ví dụ: <b style="font-size:3em;">${example}</b><br>
              <b style="font-size:2em;color:cyan;">(${examplePronounce})</b>
            </p>
            <p style="margin:5px 0;">Dịch câu ví dụ: ${translation}</p>
            <p style="margin:5px 0;color:gray;font-size:1.7em;color:orange;">(Hãy thử chọn lại đáp án khác nhé!)</p>
          </div>
        `;
        if (typeof showAlert === "function") showAlert(content);
        if (typeof speakQueue === "function") {
          speakQueue([opt, example].filter(Boolean));
        }
      }
    };
    optionsDiv.appendChild(btn);
  });
}

// ================================================
// 13. TRÒ CHƠI 13: WORD SCRAMBLE (XẾP CHỮ)
// ================================================
const wsSolvedWords = new Set();
const wsSolvedChars = new Set();
let wsSessionPool = [];
let wsBoardVisible = false;
let wsSnowCleanup = null;

function destroyWordScrambleSnow() {
  if (typeof wsSnowCleanup === "function") {
    try {
      wsSnowCleanup();
    } catch (_) {}
    wsSnowCleanup = null;
  }
  document.querySelectorAll(".ws-snow-canvas").forEach(el => el.remove());
}

function drawDetailedSnowflake(ctx, styleType, radius, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const r = radius;

  switch (styleType % 10) {
    case 0: {
      ctx.lineWidth = Math.max(1.1, r * 0.045);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.13);
        ctx.lineTo(0, -r * 0.85);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(-r * 0.15, -r * 0.84, r * 0.14, 0, Math.PI * 2);
        ctx.arc(r * 0.15, -r * 0.84, r * 0.14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -r * 0.44);
        ctx.quadraticCurveTo(-r * 0.24, -r * 0.48, -r * 0.25, -r * 0.64);
        ctx.moveTo(0, -r * 0.44);
        ctx.quadraticCurveTo(r * 0.24, -r * 0.48, r * 0.25, -r * 0.64);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 1: {
      ctx.lineWidth = Math.max(1.1, r * 0.042);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.98);
        ctx.moveTo(-r * 0.1, -r * 0.86);
        ctx.lineTo(0, -r * 0.98);
        ctx.lineTo(r * 0.1, -r * 0.86);
        ctx.stroke();

        [0.26, 0.5, 0.72].forEach((pos, idx) => {
          const span = r * (0.3 - idx * 0.06);
          const y = -r * pos;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(-span, y - span * 0.65);
          ctx.moveTo(-span * 0.55, y - span * 0.35);
          ctx.lineTo(-span * 0.55, y - span * 0.62);
          ctx.moveTo(0, y);
          ctx.lineTo(span, y - span * 0.65);
          ctx.moveTo(span * 0.55, y - span * 0.35);
          ctx.lineTo(span * 0.55, y - span * 0.62);
          ctx.stroke();
        });
        ctx.restore();
      }
      break;
    }

    case 2: {
      ctx.lineWidth = Math.max(0.95, r * 0.035);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 6);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.42);
        ctx.lineTo(-r * 0.13, -r * 0.72);
        ctx.lineTo(0, -r * 0.96);
        ctx.lineTo(r * 0.13, -r * 0.72);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -r * 0.56, r * 0.035, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 3: {
      ctx.lineWidth = Math.max(1.15, r * 0.044);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-r * 0.48, -r * 0.52);
        ctx.lineTo(0, -r * 0.95);
        ctx.lineTo(r * 0.48, -r * 0.52);
        ctx.closePath();
        ctx.stroke();

        [0.42, 0.62, 0.78].forEach(frac => {
          const halfW = r * (0.48 * (1 - frac * 0.65));
          const yBase = -r * frac;
          ctx.beginPath();
          ctx.moveTo(-halfW, yBase);
          ctx.lineTo(0, yBase - r * 0.16);
          ctx.lineTo(halfW, yBase);
          ctx.stroke();
        });
        ctx.restore();
      }
      break;
    }

    case 4: {
      const rays = 28;
      ctx.lineWidth = Math.max(0.85, r * 0.028);
      for (let i = 0; i < rays; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / rays);
        const outer = i % 2 === 0 ? r * 0.96 : r * 0.56;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.14);
        ctx.lineTo(0, -outer);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 5: {
      ctx.lineWidth = Math.max(1.05, r * 0.042);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-r * 0.44, -r * 0.58);
        ctx.lineTo(0, -r * 0.96);
        ctx.lineTo(r * 0.44, -r * 0.58);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -r * 0.22);
        ctx.lineTo(-r * 0.24, -r * 0.58);
        ctx.lineTo(0, -r * 0.8);
        ctx.lineTo(r * 0.24, -r * 0.58);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 6: {
      ctx.lineWidth = Math.max(1, r * 0.042);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.9);
        ctx.moveTo(-r * 0.24, -r * 0.72);
        ctx.lineTo(0, -r * 0.9);
        ctx.lineTo(r * 0.24, -r * 0.72);
        ctx.moveTo(-r * 0.16, -r * 0.42);
        ctx.lineTo(0, -r * 0.55);
        ctx.lineTo(r * 0.16, -r * 0.42);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 7: {
      ctx.lineWidth = Math.max(0.95, r * 0.036);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.beginPath();
        ctx.moveTo(-r * 0.12, -r * 0.34);
        ctx.lineTo(0, -r * 0.94);
        ctx.lineTo(r * 0.12, -r * 0.34);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 8: {
      ctx.lineWidth = Math.max(1, r * 0.038);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * r * 0.56;
        const py = Math.sin(a) * r * 0.56;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.92);
        ctx.moveTo(-r * 0.18, -r * 0.74);
        ctx.lineTo(0, -r * 0.92);
        ctx.lineTo(r * 0.18, -r * 0.74);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    default: {
      ctx.lineWidth = Math.max(1, r * 0.038);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.52, r * 0.2, r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -r * 0.52, r * 0.08, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
  }

  ctx.restore();
}

function drawCornerOrnaments(ctx, width, height, isDarkMode) {
  const cornerSize = Math.min(34, Math.max(22, Math.min(width, height) * 0.09));
  const inset = cornerSize * 0.95;

  const palette = isDarkMode
    ? [
        { stroke: "rgba(92, 232, 255, 0.96)", fill: "rgba(130, 240, 255, 0.94)" },
        { stroke: "rgba(255, 118, 128, 0.96)", fill: "rgba(255, 155, 162, 0.94)" },
        { stroke: "rgba(210, 145, 255, 0.96)", fill: "rgba(225, 178, 255, 0.94)" },
        { stroke: "rgba(255, 214, 92, 0.96)",  fill: "rgba(255, 228, 138, 0.94)" }
      ]
    : [
        { stroke: "rgba(10, 118, 155, 0.95)",  fill: "rgba(16, 145, 188, 0.94)" },
        { stroke: "rgba(188, 38, 56, 0.95)",   fill: "rgba(212, 56, 74, 0.94)" },
        { stroke: "rgba(116, 48, 176, 0.95)",  fill: "rgba(142, 70, 204, 0.94)" },
        { stroke: "rgba(176, 112, 8, 0.95)",   fill: "rgba(204, 134, 16, 0.94)" }
      ];

  const badgeBg = isDarkMode
    ? "rgba(10, 16, 26, 0.44)"
    : "rgba(255, 255, 255, 0.58)";

  const corners = [
    { x: inset, y: inset, style: 0, rot: 0, colorIdx: 0 },
    { x: width - inset, y: inset, style: 3, rot: Math.PI / 6, colorIdx: 1 },
    { x: inset, y: height - inset, style: 2, rot: -Math.PI / 6, colorIdx: 2 },
    { x: width - inset, y: height - inset, style: 5, rot: Math.PI / 3, colorIdx: 3 }
  ];

  corners.forEach(c => {
    const col = palette[c.colorIdx];
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);

    ctx.fillStyle = badgeBg;
    ctx.beginPath();
    ctx.arc(0, 0, cornerSize * 0.94, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = col.stroke;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, cornerSize * 0.92, 0, Math.PI * 2);
    ctx.stroke();

    drawDetailedSnowflake(ctx, c.style, cornerSize * 0.76, col.stroke);

    ctx.fillStyle = col.fill;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * cornerSize * 0.92,
        Math.sin(a) * cornerSize * 0.92,
        2.1,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.restore();
  });
}

function drawPineTree(ctx, x, y, scale, isDarkMode) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const greenFill = isDarkMode ? "rgba(56, 204, 118, 0.9)" : "rgba(24, 138, 68, 0.92)";
  const greenStroke = isDarkMode ? "rgba(170, 255, 205, 0.95)" : "rgba(12, 82, 38, 0.94)";
  const trunkFill = isDarkMode ? "rgba(186, 122, 72, 0.92)" : "rgba(122, 72, 36, 0.94)";

  ctx.fillStyle = trunkFill;
  ctx.fillRect(-3, 8, 6, 7);

  const tiers = [
    { topY: -16, baseY: -3, halfW: 9 },
    { topY: -8,  baseY: 4,  halfW: 12 },
    { topY: -1,  baseY: 10, halfW: 15 }
  ];

  tiers.forEach(t => {
    ctx.fillStyle = greenFill;
    ctx.strokeStyle = greenStroke;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, t.topY);
    ctx.lineTo(-t.halfW, t.baseY);
    ctx.lineTo(t.halfW, t.baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = isDarkMode ? "rgba(255, 226, 96, 0.98)" : "rgba(235, 168, 12, 0.96)";
  ctx.beginPath();
  ctx.arc(0, -18, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHolidayHouse(ctx, x, y, scale, isDarkMode) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const wallFill = isDarkMode ? "rgba(245, 232, 208, 0.92)" : "rgba(255, 250, 240, 0.95)";
  const roofFill = isDarkMode ? "rgba(238, 72, 72, 0.94)" : "rgba(198, 42, 48, 0.95)";
  const strokeCol = isDarkMode ? "rgba(255, 255, 255, 0.94)" : "rgba(42, 56, 72, 0.92)";
  const windowCol = isDarkMode ? "rgba(255, 216, 85, 0.96)" : "rgba(240, 168, 20, 0.96)";

  ctx.fillStyle = wallFill;
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-11, -2, 22, 14);
  ctx.strokeRect(-11, -2, 22, 14);

  ctx.fillStyle = roofFill;
  ctx.beginPath();
  ctx.moveTo(-15, -2);
  ctx.lineTo(0, -15);
  ctx.lineTo(15, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = windowCol;
  ctx.fillRect(-7, 2, 5, 5);
  ctx.fillRect(2, 2, 5, 5);

  ctx.restore();
}

function drawGiftBox(ctx, x, y, scale, ribbonColor, boxColor, strokeCol) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.fillStyle = boxColor;
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-9, -6, 18, 17);
  ctx.strokeRect(-9, -6, 18, 17);

  ctx.fillRect(-10.5, -8.5, 21, 4);
  ctx.strokeRect(-10.5, -8.5, 21, 4);

  ctx.fillStyle = ribbonColor;
  ctx.fillRect(-2, -8.5, 4, 19.5);
  ctx.fillRect(-9, 1, 18, 3.5);

  ctx.strokeStyle = ribbonColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-3.5, -11, 3, 0, Math.PI * 2);
  ctx.arc(3.5, -11, 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawSnowman(ctx, x, y, scale, isDarkMode) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const snowBody = isDarkMode ? "rgba(248, 252, 255, 0.96)" : "rgba(255, 255, 255, 0.96)";
  const snowOutline = isDarkMode ? "rgba(145, 215, 245, 0.96)" : "rgba(45, 78, 108, 0.94)";
  const scarfCol = isDarkMode ? "rgba(245, 75, 75, 0.96)" : "rgba(205, 38, 45, 0.96)";

  ctx.fillStyle = snowBody;
  ctx.strokeStyle = snowOutline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 7, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -3, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -12, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isDarkMode ? "rgba(52, 66, 86, 0.96)" : "rgba(38, 48, 62, 0.96)";
  ctx.fillRect(-6.5, -17.5, 13, 2.2);
  ctx.fillRect(-4, -23, 8, 5.5);

  ctx.fillStyle = scarfCol;
  ctx.fillRect(-6.5, -7.5, 13, 2.8);
  ctx.fillRect(2, -5, 2.6, 5.5);

  ctx.fillStyle = isDarkMode ? "rgba(20, 28, 38, 0.96)" : "rgba(25, 35, 48, 0.96)";
  ctx.beginPath();
  ctx.arc(-1.8, -12.8, 1.1, 0, Math.PI * 2);
  ctx.arc(1.8, -12.8, 1.1, 0, Math.PI * 2);
  ctx.arc(0, -1, 1.2, 0, Math.PI * 2);
  ctx.arc(0, 4.5, 1.2, 0, Math.PI * 2);
  ctx.arc(0, 9.5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCelebrationFirework(ctx, x, y, scale, elapsedSec, idx, isDarkMode) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";

  const pulse = ((elapsedSec * 1.45 + idx * 0.37) % 1);
  const currentLen = 5 + pulse * 22;
  const fade = 1 - pulse * 0.65;

  const colors = isDarkMode
    ? [
        `rgba(255, 105, 120, ${fade})`,
        `rgba(255, 222, 85, ${fade})`,
        `rgba(95, 238, 255, ${fade})`,
        `rgba(180, 255, 125, ${fade})`
      ]
    : [
        `rgba(218, 38, 62, ${fade})`,
        `rgba(225, 142, 0, ${fade})`,
        `rgba(12, 128, 176, ${fade})`,
        `rgba(32, 152, 74, ${fade})`
      ];

  const rays = 12;
  for (let i = 0; i < rays; i++) {
    const angle = (i * Math.PI * 2) / rays + pulse * 0.35;
    const innerR = currentLen * 0.35;
    const outerR = currentLen;
    const col = colors[i % colors.length];

    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
    ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * outerR, Math.sin(angle) * outerR, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = isDarkMode
    ? `rgba(255, 250, 200, ${Math.min(1, fade + 0.15)})`
    : `rgba(245, 158, 11, ${Math.min(1, fade + 0.15)})`;
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawEdgeMidpoints(ctx, width, height, stage, elapsedSec, isDarkMode) {
  const pad = 22;
  const midpoints = [
    { x: width / 2, y: pad, angle: 0, idx: 0 },
    { x: width - pad, y: height / 2, angle: Math.PI / 2, idx: 1 },
    { x: width / 2, y: height - pad, angle: 0, idx: 2 },
    { x: pad, y: height / 2, angle: -Math.PI / 2, idx: 3 }
  ];

  const scale = Math.min(1, Math.max(0.76, Math.min(width, height) / 420));

  midpoints.forEach(m => {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);

    if (stage === 0) {
      drawPineTree(ctx, -26 * scale, 0, 0.85 * scale, isDarkMode);
      drawHolidayHouse(ctx, 0, 0, 0.9 * scale, isDarkMode);
      drawPineTree(ctx, 26 * scale, 0, 0.85 * scale, isDarkMode);
    } else if (stage === 1) {
      const gift1Col = isDarkMode ? "rgba(235, 68, 82, 0.92)" : "rgba(205, 42, 54, 0.94)";
      const gift2Col = isDarkMode ? "rgba(58, 175, 235, 0.92)" : "rgba(22, 118, 178, 0.94)";
      const ribbonCol = isDarkMode ? "rgba(255, 224, 92, 0.96)" : "rgba(235, 165, 15, 0.96)";
      const strokeCol = isDarkMode ? "rgba(255, 255, 255, 0.92)" : "rgba(42, 56, 72, 0.92)";

      drawGiftBox(ctx, -24 * scale, 1 * scale, 0.85 * scale, ribbonCol, gift1Col, strokeCol);
      drawSnowman(ctx, 0, 0, 0.92 * scale, isDarkMode);
      drawGiftBox(ctx, 24 * scale, 1 * scale, 0.85 * scale, ribbonCol, gift2Col, strokeCol);
    } else {
      drawCelebrationFirework(ctx, 0, 0, 0.95 * scale, elapsedSec, m.idx, isDarkMode);
    }

    ctx.restore();
  });
}

function drawReindeer(ctx, scale, stridePhase, isLead) {
  ctx.save();
  ctx.scale(scale, scale);

  const legSwing = Math.sin(stridePhase) * 5.5;
  const bodyBob = Math.abs(Math.cos(stridePhase)) * 1.4;

  ctx.translate(0, -bodyBob);
  ctx.strokeStyle = "rgba(255, 252, 244, 0.94)";
  ctx.fillStyle = "rgba(214, 158, 108, 0.82)";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(-9, 4);
  ctx.lineTo(-13 - legSwing * 0.7, 12);
  ctx.moveTo(-6, 4);
  ctx.lineTo(-4 + legSwing * 0.7, 12);
  ctx.moveTo(8, 4);
  ctx.lineTo(12 + legSwing, 12);
  ctx.moveTo(5, 4);
  ctx.lineTo(4 - legSwing, 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-13, -1);
  ctx.lineTo(-17, -4);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(9, -2);
  ctx.lineTo(16, -9.5);
  ctx.lineTo(21.5, -7.5);
  ctx.lineTo(19.5, -2);
  ctx.lineTo(11, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(16, -9.5);
  ctx.lineTo(15, -17);
  ctx.moveTo(15.5, -13.5);
  ctx.lineTo(11.5, -16.5);
  ctx.moveTo(15.5, -15);
  ctx.lineTo(19.5, -17.5);
  ctx.stroke();

  ctx.fillStyle = isLead ? "rgba(255, 72, 72, 0.96)" : "rgba(255, 255, 255, 0.94)";
  ctx.beginPath();
  ctx.arc(21.8, -6.2, isLead ? 2.3 : 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSantaAndTenReindeer(ctx, timeSec) {
  ctx.save();
  ctx.scale(0.84, 0.84);
  const stride = timeSec * 12;

  ctx.save();
  ctx.translate(-34, 2);
  ctx.strokeStyle = "rgba(255, 244, 220, 0.94)";
  ctx.fillStyle = "rgba(224, 48, 48, 0.88)";
  ctx.lineWidth = 1.7;

  ctx.beginPath();
  ctx.moveTo(-14, 11);
  ctx.lineTo(12, 11);
  ctx.quadraticCurveTo(17, 11, 18, 6);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-12, 1);
  ctx.lineTo(10, 1);
  ctx.lineTo(14, 7);
  ctx.lineTo(-10, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 202, 56, 0.88)";
  ctx.beginPath();
  ctx.arc(-11, -2, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(238, 52, 52, 0.95)";
  ctx.beginPath();
  ctx.ellipse(-1, -4, 6.2, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
  ctx.beginPath();
  ctx.arc(2.5, -9, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 216, 188, 0.96)";
  ctx.beginPath();
  ctx.arc(1.5, -10.5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(238, 52, 52, 0.96)";
  ctx.beginPath();
  ctx.moveTo(-2, -12);
  ctx.lineTo(3, -19);
  ctx.lineTo(6, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.98)";
  ctx.beginPath();
  ctx.arc(-2.5, -12.5, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const deerCount = 10;
  const spacing = 31;
  const firstDeerX = -4;
  const lastDeerX = firstDeerX + (deerCount - 1) * spacing;

  ctx.strokeStyle = "rgba(255, 248, 215, 0.72)";
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.lineTo(lastDeerX + 12, -2);
  ctx.stroke();

  for (let i = 0; i < deerCount; i++) {
    const dx = firstDeerX + i * spacing;
    const dy = i % 2 === 0 ? -1.5 : 1.5;
    ctx.save();
    ctx.translate(dx, dy);
    drawReindeer(ctx, 0.82, stride + i * 0.75, i === deerCount - 1);
    ctx.restore();
  }

  ctx.restore();
}

function initWordScrambleSnow(cardEl) {
  destroyWordScrambleSnow();
  if (!cardEl) return;

  const canvas = document.createElement("canvas");
  canvas.className = "ws-snow-canvas";
  cardEl.insertBefore(canvas, cardEl.firstChild);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 800;
  let height = 380;

  const updateSize = () => {
    const w = cardEl.clientWidth || cardEl.offsetWidth || 800;
    const h = cardEl.clientHeight || cardEl.offsetHeight || 380;
    if (w > 10 && h > 10) {
      width = w;
      height = h;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    }
  };

  updateSize();
  const isDark = () => document.body.classList.contains("dark-mode");

  const detailedFlakes = Array.from({ length: 14 }, (_, idx) => {
    const isMedium = idx < 6;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: isMedium ? 19 + Math.random() * 13 : 11 + Math.random() * 8,
      styleType: idx % 10,
      speedY: (isMedium ? 0.15 : 0.24) + Math.random() * 0.18,
      speedX: (Math.random() - 0.5) * 0.28,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.004,
      alpha: isMedium ? 0.84 + Math.random() * 0.14 : 0.7 + Math.random() * 0.2
    };
  });

  const microSnow = Array.from({ length: 38 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1.3 + Math.random() * 2.5,
    speedY: 0.28 + Math.random() * 0.5,
    drift: Math.random() * Math.PI * 2,
    driftSpeed: 0.01 + Math.random() * 0.02,
    alpha: 0.45 + Math.random() * 0.45
  }));

  const gradientCircles = Array.from({ length: 16 }, (_, idx) => {
    const hasRing = idx % 2 === 0;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: 10 + Math.random() * 18,
      speedY: 0.11 + Math.random() * 0.16,
      speedX: (Math.random() - 0.5) * 0.15,
      alpha: 0.24 + Math.random() * 0.2,
      hasRing
    };
  });

  window.addEventListener("resize", updateSize);

  let rafId = null;
  let active = true;
  const startTime = performance.now();
  let prevProgress = 0;
  let passCount = 0;

  const getPerimeterPose = (progress, w, h) => {
    const pad = 26;
    const left = pad;
    const right = Math.max(left + 40, w - pad);
    const top = pad;
    const bottom = Math.max(top + 40, h - pad);

    const topLen = right - left;
    const rightLen = bottom - top;
    const bottomLen = right - left;
    const leftLen = bottom - top;
    const total = Math.max(1, topLen + rightLen + bottomLen + leftLen);

    let d = (((progress % 1) + 1) % 1) * total;

    if (d <= topLen) {
      return { x: left + d, y: top, angle: 0 };
    }
    d -= topLen;
    if (d <= rightLen) {
      return { x: right, y: top + d, angle: Math.PI / 2 };
    }
    d -= rightLen;
    if (d <= bottomLen) {
      return { x: right - d, y: bottom, angle: Math.PI };
    }
    d -= bottomLen;
    return { x: left, y: bottom - d, angle: -Math.PI / 2 };
  };

  const renderFrame = (now) => {
    if (!active) return;

    try {
      updateSize();
      ctx.clearRect(0, 0, width, height);

      const elapsedSec = (now - startTime) / 1000;
      const darkMode = isDark();
      const strokeBase = darkMode ? "252, 254, 255" : "248, 252, 255";
      const fillBase = darkMode ? "255, 255, 255" : "242, 249, 255";

      gradientCircles.forEach(c => {
        c.y += c.speedY;
        c.x += c.speedX;
        if (c.y - c.r > height) {
          c.y = -c.r;
          c.x = Math.random() * width;
        }
        if (c.x < -c.r) c.x = width + c.r;
        if (c.x > width + c.r) c.x = -c.r;

        const grad = ctx.createRadialGradient(c.x, c.y, c.r * 0.05, c.x, c.y, c.r);
        grad.addColorStop(0, `rgba(${fillBase}, ${c.alpha})`);
        grad.addColorStop(0.55, `rgba(${fillBase}, ${c.alpha * 0.55})`);
        grad.addColorStop(1, `rgba(${fillBase}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();

        if (c.hasRing) {
          ctx.strokeStyle = `rgba(${strokeBase}, ${c.alpha * 0.75})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r * 0.78, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      detailedFlakes.forEach(f => {
        f.y += f.speedY;
        f.x += f.speedX;
        f.angle += f.spin;

        if (f.y - f.radius * 1.2 > height) {
          f.y = -f.radius * 1.2;
          f.x = Math.random() * width;
        }
        if (f.x < -f.radius * 1.2) f.x = width + f.radius;
        if (f.x > width + f.radius * 1.2) f.x = -f.radius;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        drawDetailedSnowflake(
          ctx,
          f.styleType,
          f.radius,
          `rgba(${strokeBase}, ${f.alpha})`
        );
        ctx.restore();
      });

      microSnow.forEach(s => {
        s.y += s.speedY;
        s.drift += s.driftSpeed;
        s.x += Math.sin(s.drift) * 0.4;

        if (s.y > height + 6) {
          s.y = -6;
          s.x = Math.random() * width;
        }

        ctx.fillStyle = `rgba(${fillBase}, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      const cycleDurationSec = 28;
      const progress = (elapsedSec % cycleDurationSec) / cycleDurationSec;
      if (progress < prevProgress) {
        passCount += 1;
      }
      prevProgress = progress;

      const stage = passCount % 3;
      drawEdgeMidpoints(ctx, width, height, stage, elapsedSec, darkMode);
      drawCornerOrnaments(ctx, width, height, darkMode);

      const pose = getPerimeterPose(progress, width, height);
      ctx.save();
      ctx.globalAlpha = 0.84;
      ctx.translate(pose.x, pose.y);
      ctx.rotate(pose.angle);
      drawSantaAndTenReindeer(ctx, elapsedSec);
      ctx.restore();
    } catch (_) {}

    if (active) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  rafId = requestAnimationFrame(renderFrame);

  wsSnowCleanup = () => {
    active = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", updateSize);
  };
}

function shuffleWordLetters(wordStr) {
  const chars = Array.from(String(wordStr));
  if (chars.length <= 1) return chars.join("");

  let result = chars.join("");
  let attempts = 0;
  while (result.toLowerCase() === String(wordStr).toLowerCase() && attempts < 10) {
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    result = chars.join("");
    attempts++;
  }
  return result;
}

function renderScrambleTiles(scrambledStr) {
  return Array.from(scrambledStr)
    .map(ch => {
      const lowerCh = ch.toLowerCase();
      const isSolvedChar = ch !== " " && wsSolvedChars.has(lowerCh);
      const displayChar = ch === " " ? "␣" : ch;
      const cls = isSolvedChar ? "ws-letter-tile solved-char" : "ws-letter-tile";
      return `<button type="button" class="${cls}" data-char="${ch === " " ? "" : ch}">${displayChar}</button>`;
    })
    .join("");
}

function speakWordScramble(word) {
  if (!word) return;
  if (typeof speakText === "function") {
    speakText(word, "zh-CN");
  } else if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = "zh-CN";
    speechSynthesis.speak(utter);
  }
}

function renderWsWordBoard(boardEl) {
  if (!boardEl) return;

  boardEl.classList.toggle("visible", wsBoardVisible);
  if (!wsBoardVisible) return;

  const solvedCount = wsSessionPool.filter(w =>
    wsSolvedWords.has(String(w.word).trim().toLowerCase())
  ).length;

  const itemsHtml = wsSessionPool
    .map(w => {
      const key = String(w.word).trim().toLowerCase();
      const isSolved = wsSolvedWords.has(key);
      return `<span class="ws-board-item ${isSolved ? "solved" : ""}">${isSolved ? "✓ " : ""}${w.word}</span>`;
    })
    .join("");

  boardEl.innerHTML = `
    <p class="ws-board-label">Bảng từ trong lượt (Đã đoán đúng: ${solvedCount}/${wsSessionPool.length})</p>
    <div class="ws-board-list">${itemsHtml}</div>
  `;
}

function scrollWordScrambleIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function startWordScramble() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có dữ liệu từ vựng trong file JSON!");
    return;
  }

  const allSolvedInSession =
    wsSessionPool.length > 0 &&
    wsSessionPool.every(w => wsSolvedWords.has(String(w.word).trim().toLowerCase()));

  if (wsSessionPool.length === 0 || allSolvedInSession) {
    const pool = [...validWords];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    wsSessionPool = pool.slice(0, Math.min(8, pool.length));
    wsSessionPool.forEach(w => wsSolvedWords.delete(String(w.word).trim().toLowerCase()));
    wsSolvedChars.clear();
  }

  const unsolvedPool = wsSessionPool.filter(
    w => !wsSolvedWords.has(String(w.word).trim().toLowerCase())
  );
  const candidates = unsolvedPool.length > 0 ? unsolvedPool : wsSessionPool;
  const item = candidates[Math.floor(Math.random() * candidates.length)];
  let scrambled = shuffleWordLetters(item.word);

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="ws-wrapper">
      <div id="ws-card" class="card ws-card">
        <h2 class="ws-title">Word Scramble</h2>
        ${item.meaning ? `<p class="ws-meaning">Nghĩa gợi ý: <b>${item.meaning}</b> (${Array.from(String(item.word)).length} ký tự)</p>` : ""}
        <div id="ws-tiles" class="ws-scrambled-box">${renderScrambleTiles(scrambled)}</div>
        <div id="ws-hint-box" class="ws-hint-box"></div>
        <div class="ws-controls">
          <input id="ans" class="ws-input text-area2" placeholder="Nhập từ đúng..." autocomplete="off">
          <button type="button" id="check" class="ws-check-btn">Check</button>
        </div>
        <div class="ws-controls">
          <button type="button" id="ws-shuffle-btn" class="ws-shuffle-btn">🔀 Đảo lại</button>
          <button type="button" id="ws-hint-btn" class="ws-hint-btn">💡 Gợi ý</button>
          <button type="button" id="ws-answer-btn" class="ws-answer-btn">📖 Đáp án</button>
          <button type="button" id="ws-next-btn" class="ws-next-btn">Next ➡️</button>
        </div>
        <div id="ws-word-board" class="ws-word-board"></div>
      </div>
    </div>
  `;

  initWordScrambleSnow(document.getElementById("ws-card"));
  scrollWordScrambleIntoView(container.querySelector(".ws-card"));

  const ansInput = document.getElementById("ans");
  const checkBtn = document.getElementById("check");
  const tilesEl = document.getElementById("ws-tiles");
  const shuffleBtn = document.getElementById("ws-shuffle-btn");
  const hintBtn = document.getElementById("ws-hint-btn");
  const answerBtn = document.getElementById("ws-answer-btn");
  const hintBox = document.getElementById("ws-hint-box");
  const nextBtn = document.getElementById("ws-next-btn");
  const boardEl = document.getElementById("ws-word-board");

  function bindTileClicks() {
    tilesEl.querySelectorAll(".ws-letter-tile").forEach(tile => {
      tile.onclick = () => {
        const ch = tile.dataset.char;
        if (ch) {
          ansInput.value += ch;
        }
        ansInput.focus({ preventScroll: true });
      };
    });
  }

  bindTileClicks();
  renderWsWordBoard(boardEl);
  ansInput.focus({ preventScroll: true });

  shuffleBtn.onclick = () => {
    scrambled = shuffleWordLetters(item.word);
    tilesEl.innerHTML = renderScrambleTiles(scrambled);
    bindTileClicks();
    ansInput.focus({ preventScroll: true });
  };

  let hintStep = 0;
  hintBtn.onclick = () => {
    hintStep += 1;
    const chars = Array.from(String(item.word));
    if (hintStep === 1) {
      hintBox.innerHTML = `Gợi ý 1: Bắt đầu bằng chữ "<b>${chars[0]}</b>"`;
    } else {
      const revealCount = Math.max(1, Math.ceil(chars.length / 2));
      hintBox.innerHTML = `Gợi ý 2: Bắt đầu bằng "<b>${chars.slice(0, revealCount).join("")}...</b>"`;
      hintBtn.disabled = true;
      hintBtn.style.opacity = "0.65";
    }
    hintBox.style.display = "block";
    ansInput.focus({ preventScroll: true });
  };

  answerBtn.onclick = () => {
    wsBoardVisible = !wsBoardVisible;
    renderWsWordBoard(boardEl);
    ansInput.focus({ preventScroll: true });
  };

  nextBtn.onclick = () => {
    startWordScramble();
  };

  function handleCheck() {
    const ans = ansInput.value.trim();
    if (!ans) {
      ansInput.focus({ preventScroll: true });
      return;
    }

    const normalizedTarget = String(item.word).trim().toLowerCase();
    if (ans.toLowerCase() === normalizedTarget) {
      wsSolvedWords.add(normalizedTarget);
      Array.from(normalizedTarget).forEach(ch => {
        if (ch.trim()) {
          wsSolvedChars.add(ch.toLowerCase());
        }
      });

      tilesEl.innerHTML = renderScrambleTiles(scrambled);
      bindTileClicks();
      renderWsWordBoard(boardEl);

      alert("✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè! Từ: " + item.word);
      if (typeof addPoint === "function") {
        addPoint(item.word);
      }
      speakWordScramble(item.word);
      setTimeout(() => {
        startWordScramble();
      }, 700);
    } else {
      alert("❌ Sai! 错误! Cuòwù!, Xo-u-ù!. Đáp án: " + item.word);
      ansInput.focus({ preventScroll: true });
    }
  }

  checkBtn.onclick = handleCheck;

  ansInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleCheck();
    }
  });
}

// =========================================
// 14. TRÒ CHƠI 14: SPELLING BEE (ĐÁNH VẦN)
// =========================================

// Tự điền đường dẫn 4 hình của bạn vào 4 góc tại đây:
const SPELLING_BEE_CORNER_IMAGES = {
  topLeft: "https://www.dropbox.com/scl/fi/1zxz272wb1q1kqbhpun1y/corner-top-left.png?rlkey=0seqtzwznhbley0zz0kd7bc6x&st=ojwasx3e&raw=1",
  topRight: "https://www.dropbox.com/scl/fi/8c64ipeevu78l736ceziu/corner-top-right.png?rlkey=z67l2gw1dc8f9kw1g86ywdw2i&st=4xwlweq9&raw=1",
  bottomLeft: "https://www.dropbox.com/scl/fi/ymq7qeu99v5bx3oqy5ed2/corner-bottom-left.png?rlkey=l2ae3gmull04yfs0znkwenuy0&st=4f2tcmh6&raw=1",
  bottomRight: "https://www.dropbox.com/scl/fi/1uz456fc9mggo8fctgjez/corner-bottom-right.png?rlkey=m8wufqw03t5e4ft2q7zo6s17q&st=aks7rfi9&raw=1"
};

function normalizeDropboxImageUrl(url) {
  if (!url) return "";
  let clean = url.trim();
  if (clean.includes("dropbox.com")) {
    clean = clean.replace("www.dropbox.com", "dl.dropboxusercontent.com");
    clean = clean.replace(/([?&])(raw|dl)=[01]/g, "$1");
    clean = clean.replace(/[?&]+$/, "");
    clean += (clean.includes("?") ? "&" : "?") + "raw=1";
  }
  return clean;
}

function speakSpellingBeeWord(word, rate = 1) {
  if (!word) return;

  if (typeof speakText === "function" && rate === 1) {
    speakText(word, "zh-CN");
    return;
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    const voices = speechSynthesis.getVoices();
    const zhVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("zh"));
    utter.lang = zhVoice ? zhVoice.lang : "zh-CN";
    if (zhVoice) utter.voice = zhVoice;
    utter.rate = rate;
    speechSynthesis.speak(utter);
  }
}

function scrollSpellingBeeIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 75);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function renderSpellingBeeCrystalLights(layerEl) {
  if (!layerEl) return;
  layerEl.innerHTML = "";

  const crystalPalettes = [
    {
      core: "#f5d0fe",
      mid: "#d946ef",
      edge: "#701a75",
      glow: "rgba(217, 70, 239, 0.96)"
    },
    {
      core: "#cffafe",
      mid: "#06b6d4",
      edge: "#155e75",
      glow: "rgba(6, 182, 212, 0.96)"
    },
    {
      core: "#fef9c3",
      mid: "#eab308",
      edge: "#854d0e",
      glow: "rgba(234, 179, 8, 0.96)"
    },
    {
      core: "#ffe4e6",
      mid: "#f43f5e",
      edge: "#9f1239",
      glow: "rgba(244, 63, 94, 0.94)"
    },
    {
      core: "#dcfce7",
      mid: "#22c55e",
      edge: "#166534",
      glow: "rgba(34, 197, 94, 0.94)"
    }
  ];

  // Chia đều cạnh trên & cạnh dưới trong khoảng giữa 2 tinh thể góc (16% -> 84%)
  const topCount = 7;
  const topStartX = 16;
  const topEndX = 84;
  const topStep = (topEndX - topStartX) / (topCount - 1);

  const topLights = Array.from({ length: topCount }, (_, i) => ({
    x: Number((topStartX + i * topStep).toFixed(2)),
    y: i % 2 === 0 ? 3 : 2.5,
    rot: -18 + i * 6
  }));

  const bottomCount = 7;
  const bottomStartX = 16;
  const bottomEndX = 84;
  const bottomStep = (bottomEndX - bottomStartX) / (bottomCount - 1);

  const bottomLights = Array.from({ length: bottomCount }, (_, i) => ({
    x: Number((bottomStartX + i * bottomStep).toFixed(2)),
    y: i % 2 === 0 ? 97 : 97.5,
    rot: 18 - i * 6
  }));

  const sideLights = [
    // Viền trái (4 đèn)
    { x: 2, y: 22, rot: -74 },
    { x: 2.5, y: 41, rot: -86 },
    { x: 2, y: 60, rot: -78 },
    { x: 2.5, y: 79, rot: -68 },

    // Viền phải (4 đèn)
    { x: 98, y: 22, rot: 74 },
    { x: 97.5, y: 41, rot: 86 },
    { x: 98, y: 60, rot: 78 },
    { x: 97.5, y: 79, rot: 68 }
  ];

  const lightPositions = [...topLights, ...bottomLights, ...sideLights];

  lightPositions.forEach((pos, idx) => {
    const pal = crystalPalettes[idx % crystalPalettes.length];
    const bulb = document.createElement("span");
    bulb.className = "sb-crystal-light";
    bulb.style.left = `${pos.x}%`;
    bulb.style.top = `${pos.y}%`;
    bulb.style.setProperty("--rot", `${pos.rot}deg`);
    bulb.style.setProperty("--c-core", pal.core);
    bulb.style.setProperty("--c-mid", pal.mid);
    bulb.style.setProperty("--c-edge", pal.edge);
    bulb.style.setProperty("--c-glow", pal.glow);
    bulb.style.setProperty("--dur", `${(1.4 + (idx % 5) * 0.3).toFixed(2)}s`);
    bulb.style.setProperty("--delay", `${((idx * 0.18) % 1.9).toFixed(2)}s`);
    layerEl.appendChild(bulb);
  });

  // Hạt bụi sáng rải đều theo khoảng cạnh trên & dưới và 2 cạnh bên
  for (let i = 0; i < 32; i++) {
    const pal = crystalPalettes[i % crystalPalettes.length];
    const spark = document.createElement("span");
    spark.className = "sb-spark-dot";

    let x, y;
    const edgeMode = i % 4;
    if (edgeMode === 0) {
      x = 14 + Math.random() * 72;
      y = 0.8 + Math.random() * 4.5;
    } else if (edgeMode === 1) {
      x = 14 + Math.random() * 72;
      y = 94.7 + Math.random() * 4.5;
    } else if (edgeMode === 2) {
      x = 0.6 + Math.random() * 3.5;
      y = 18 + Math.random() * 64;
    } else {
      x = 95.9 + Math.random() * 3.5;
      y = 18 + Math.random() * 64;
    }

    spark.style.left = `${x.toFixed(1)}%`;
    spark.style.top = `${y.toFixed(1)}%`;
    spark.style.setProperty("--s-color", pal.core);
    spark.style.setProperty("--s-glow", pal.glow);
    spark.style.setProperty("--dur", `${(1.2 + Math.random() * 1.5).toFixed(2)}s`);
    spark.style.setProperty("--delay", `${(Math.random() * 1.8).toFixed(2)}s`);
    layerEl.appendChild(spark);
  }
}

function renderSpellingBeeCornerImages() {
  const corners = [
    { id: "sb-corner-tl", rawSrc: SPELLING_BEE_CORNER_IMAGES.topLeft },
    { id: "sb-corner-tr", rawSrc: SPELLING_BEE_CORNER_IMAGES.topRight },
    { id: "sb-corner-bl", rawSrc: SPELLING_BEE_CORNER_IMAGES.bottomLeft },
    { id: "sb-corner-br", rawSrc: SPELLING_BEE_CORNER_IMAGES.bottomRight }
  ];

  corners.forEach(cfg => {
    const el = document.getElementById(cfg.id);
    if (!el) return;

    const src = normalizeDropboxImageUrl(cfg.rawSrc);
    if (!src) {
      el.innerHTML = "";
      el.style.display = "none";
      return;
    }

    el.style.display = "block";
    el.innerHTML = `
      <img
        src="${src}"
        alt=""
        referrerpolicy="no-referrer"
        style="width:100%;height:100%;object-fit:contain;display:block;"
        onerror="this.style.display='none'; console.warn('Không tải được ảnh góc:', this.src);"
      >
    `;
  });
}

function startSpellingBee() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có đủ dữ liệu từ vựng trong file JSON!");
    return;
  }

  const item = validWords[Math.floor(Math.random() * validWords.length)];

  // Quyết định hỏi từ tiếng Trung hay nghĩa tiếng Việt
  const askEnglish = Math.random() < 0.5;

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "75px", "important");
  container.style.setProperty("overflow", "visible", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="sb-bee-wrapper" style="overflow:visible;">
      <div class="sb-bee-pine-frame" style="position:relative;overflow:visible;">
        <div id="sb-bee-lights-layer" class="sb-bee-lights-layer"></div>
        <div id="sb-corner-tl" class="sb-bee-corner-art sb-corner-tl"></div>
        <div id="sb-corner-tr" class="sb-bee-corner-art sb-corner-tr"></div>
        <div id="sb-corner-bl" class="sb-bee-corner-art sb-corner-bl"></div>
        <div id="sb-corner-br" class="sb-bee-corner-art sb-corner-br"></div>
        <div class="card sb-bee-card">
          <h2 class="sb-bee-title">Spelling Bee</h2>
          <span class="sb-bee-badge">${askEnglish ? "Nghe & Gõ từ" : "Nghe & Gõ nghĩa"}</span>
          <p class="sb-bee-prompt">
            ${askEnglish
              ? "Nghe phát âm và gõ lại chính xác từ tiếng Trung"
              : "Nghe từ và gõ lại chính xác nghĩa tiếng Việt"}
          </p>

          <div class="sb-bee-controls">
            <button type="button" id="play" class="sb-bee-play-btn">🔊 Nghe từ</button>
            <button type="button" id="play-slow" class="sb-bee-slow-btn">🐢 Nghe chậm</button>
          </div>

          <div class="sb-bee-controls">
            <input
              id="ans"
              class="sb-bee-input text-area2"
              placeholder="${askEnglish ? "Nhập từ tiếng Trung" : "Nhập nghĩa tiếng Việt"}"
              autocomplete="off"
            >
            <button type="button" id="check" class="sb-bee-check-btn">Check</button>
          </div>

          <div id="sb-bee-hint-box" class="sb-bee-hint-box"></div>
          <p id="result" class="sb-bee-result"></p>

          <div class="sb-bee-controls">
            <button type="button" id="sb-bee-hint-btn" class="sb-bee-hint-btn">💡 Gợi ý</button>
            <button type="button" id="sb-bee-next-btn" class="sb-bee-next-btn">Next ➡️</button>
          </div>
        </div>
      </div>
    </div>
  `;

  renderSpellingBeeCrystalLights(document.getElementById("sb-bee-lights-layer"));
  renderSpellingBeeCornerImages();
  scrollSpellingBeeIntoView(container.querySelector(".sb-bee-pine-frame"));

  const playBtn = document.getElementById("play");
  const slowBtn = document.getElementById("play-slow");
  const ansInput = document.getElementById("ans");
  const checkBtn = document.getElementById("check");
  const hintBtn = document.getElementById("sb-bee-hint-btn");
  const hintBox = document.getElementById("sb-bee-hint-box");
  const nextBtn = document.getElementById("sb-bee-next-btn");
  const result = document.getElementById("result");

  ansInput.focus({ preventScroll: true });
  speakSpellingBeeWord(item.word, 1);

  playBtn.onclick = () => {
    speakSpellingBeeWord(item.word, 1);
    ansInput.focus({ preventScroll: true });
  };

  slowBtn.onclick = () => {
    speakSpellingBeeWord(item.word, 0.65);
    ansInput.focus({ preventScroll: true });
  };

  let hintStep = 0;
  hintBtn.onclick = () => {
    hintStep += 1;
    if (askEnglish) {
      const wordStr = String(item.word);
      if (hintStep === 1) {
        hintBox.innerHTML = `Gợi ý 1: Từ gồm <b>${wordStr.length}</b> ký tự • Nghĩa là "<b>${item.meaning}</b>"`;
      } else {
        hintBox.innerHTML = `Gợi ý 2: Chữ cái đầu là "<b>${wordStr.charAt(0)}</b>" • ${item.pronounce ? `Phiên âm: <b>${item.pronounce}</b>` : `Độ dài: <b>${wordStr.length}</b>`}`;
        hintBtn.disabled = true;
        hintBtn.style.opacity = "0.65";
      }
    } else {
      const meaningStr = String(item.meaning);
      if (hintStep === 1) {
        hintBox.innerHTML = `Gợi ý 1: Nghĩa gồm <b>${meaningStr.length}</b> ký tự • Chữ cái đầu: "<b>${meaningStr.charAt(0)}</b>"`;
      } else {
        const revealCount = Math.max(1, Math.ceil(meaningStr.length / 2));
        hintBox.innerHTML = `Gợi ý 2: Bắt đầu bằng "<b>${meaningStr.slice(0, revealCount)}...</b>"`;
        hintBtn.disabled = true;
        hintBtn.style.opacity = "0.65";
      }
    }
    hintBox.style.display = "block";
    ansInput.focus({ preventScroll: true });
  };

  nextBtn.onclick = () => {
    startSpellingBee();
  };

  function handleCheck() {
    const ans = ansInput.value.trim();

    if (!ans) {
      result.textContent = "⚠️ Hãy nhập đáp án trước khi bấm Check nhé!";
      result.style.color = "#ffa726";
      ansInput.focus({ preventScroll: true });
      return;
    }

    if (askEnglish) {
      if (ans.toLowerCase() === String(item.word).trim().toLowerCase()) {
        result.textContent = `✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè! Từ: ${item.word} → Nghĩa: ${item.meaning}`;
        result.style.color = "#2e7d32";
        if (typeof addPoint === "function") {
          addPoint(item.word);
        }
        speakSpellingBeeWord(item.word, 1);
      } else {
        result.textContent = `❌ Sai! 错误! Cuòwù!, Xo-u-ù!. Đáp án đúng: ${item.word} → Nghĩa: ${item.meaning}`;
        result.style.color = "#d32f2f";
        ansInput.focus({ preventScroll: true });
      }
    } else {
      if (ans.toLowerCase() === String(item.meaning).trim().toLowerCase()) {
        result.textContent = `✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè! Nghĩa: ${item.meaning} ← Từ: ${item.word}`;
        result.style.color = "#2e7d32";
        if (typeof addPoint === "function") {
          addPoint(item.word);
        }
        speakSpellingBeeWord(item.word, 1);
      } else {
        result.textContent = `❌ Sai! 错误! Cuòwù!, Xo-u-ù!. Đáp án đúng: ${item.meaning} ← Từ: ${item.word}`;
        result.style.color = "#d32f2f";
        ansInput.focus({ preventScroll: true });
      }
    }
  }

  checkBtn.onclick = handleCheck;

  ansInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleCheck();
    }
  });
}

// ================================================
// 15. TRÒ CHƠI 15: ANTONYM BATTLE (TỪ TRÁI NGHĨA)
// ================================================
function scrollAntonymBattleIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function startAntonymBattle() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning && item.antonym && item.antonymMeaning
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có dữ liệu từ trái nghĩa trong file JSON!");
    return;
  }

  const item = validWords[Math.floor(Math.random() * validWords.length)];

  // Lấy tối đa 3 đáp án sai khác từ gốc và khác đáp án trái nghĩa đúng
  const wrongPool = validWords
    .map(w => w.word)
    .filter(w => w !== item.antonym && w !== item.word);

  const uniqueWrong = [...new Set(wrongPool)];
  for (let i = uniqueWrong.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniqueWrong[i], uniqueWrong[j]] = [uniqueWrong[j], uniqueWrong[i]];
  }
  const wrongOptions = uniqueWrong.slice(0, 3);

  const options = [item.antonym, ...wrongOptions];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="ab-wrapper">
      <div class="card ab-card">
        <h2 class="ab-title">Antonym Battle</h2>
        <p class="ab-prompt">
          Chọn từ trái nghĩa với: <span class="ab-target-word">${item.word}</span>
        </p>
        <div id="ab-hint-box" class="ab-hint-box"></div>
        <div id="options" class="ab-options"></div>
        <div class="ab-footer">
          <p class="ab-meaning">Nghĩa: <b>${item.meaning}</b></p>
          <div class="ab-actions">
            <button type="button" id="ab-speak-btn" class="ab-speak-btn">🔊 Đọc từ</button>
            <button type="button" id="ab-hint-btn" class="ab-hint-btn">💡 Gợi ý</button>
            <button type="button" id="next-btn" class="ab-next-btn" onclick="startAntonymBattle()">Next ➡️</button>
          </div>
        </div>
      </div>
    </div>
  `;

  scrollAntonymBattleIntoView(container.querySelector(".ab-card"));

  const speakBtn = document.getElementById("ab-speak-btn");
  speakBtn.onclick = () => {
    if (typeof speakText === "function") {
      speakText(item.word);
    } else if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(item.word));
    }
  };

  const hintBtn = document.getElementById("ab-hint-btn");
  const hintBox = document.getElementById("ab-hint-box");
  let hintStep = 0;

  hintBtn.onclick = () => {
    hintStep += 1;
    const antStr = String(item.antonym);
    if (hintStep === 1) {
      hintBox.innerHTML = `Gợi ý 1: Nghĩa của từ trái nghĩa là "<b>${item.antonymMeaning}</b>"`;
    } else {
      hintBox.innerHTML = `Gợi ý 2: Nghĩa "<b>${item.antonymMeaning}</b>" • Bắt đầu bằng chữ "<b>${antStr.charAt(0)}</b>" (${antStr.length} ký tự)`;
      hintBtn.disabled = true;
      hintBtn.style.opacity = "0.65";
    }
    hintBox.style.display = "block";
  };

  const optionsDiv = document.getElementById("options");
  options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ab-option-btn";
    btn.textContent = `${idx + 1}. ${opt}`;

    btn.onclick = () => {
      if (opt === item.antonym) {
        btn.classList.add("correct");
        optionsDiv.querySelectorAll("button").forEach(b => (b.disabled = true));

        if (typeof currentItem !== "undefined") {
          currentItem = { ...item, resultType: "antonym_correct" };
        }
        const antonymExample = item.example || item.antonymExample || "";

        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
            <p style="margin:5px 0;">
              Từ: <b style="font-size:3em;">${item.word}</b>
              <b style="font-size:2em;color:cyan;">(${item.pronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ: ${item.meaning}</p>
            <p style="margin:5px 0;">
              Trái nghĩa: <b style="font-size:3em;">${item.antonym}</b>
            </p>
            <p style="margin:5px 0;color:cyan;">
              <b style="font-size:2em;">(${item.antonymPronounce || item.pronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ trái nghĩa: ${item.antonymMeaning || "(chưa có nghĩa)"}</p>
            <p style="margin:5px 0;">
              Câu ví dụ: <b style="font-size:3em;">${antonymExample}</b><br>
              <b style="font-size:2em;color:cyan;">(${item.examplePronounce || item.antonymExamplePronounce || "chưa có pronounce"})</b>
            </p>
            <p style="margin:5px 0;">Dịch câu ví dụ: ${item.translation || item.antonymTranslation || "(chưa có dịch)"}</p>
          </div>
        `;
        if (typeof showAlert === "function") showAlert(content);
        if (typeof addPoint === "function") addPoint(item.word);

        if ("speechSynthesis" in window) {
          speechSynthesis.cancel();
          const textsToSpeak = [item.word, item.antonym, antonymExample].filter(Boolean);

          let index = 0;
          function playNextSpeech() {
            if (index < textsToSpeak.length) {
              const utter = new SpeechSynthesisUtterance(textsToSpeak[index]);
              utter.onend = () => {
                index++;
                playNextSpeech();
              };
              speechSynthesis.speak(utter);
            } else {
              startAntonymBattle();
            }
          }
          playNextSpeech();
        } else {
          setTimeout(() => startAntonymBattle(), 900);
        }
      } else {
        btn.classList.add("wrong");

        const wrongItem = validWords.find(w => w.word === opt);
        const meaning = wrongItem ? wrongItem.meaning : "(không có nghĩa trong dữ liệu)";
        const pronounce = wrongItem && wrongItem.pronounce ? wrongItem.pronounce : "chưa có pronounce";
        const example = wrongItem && wrongItem.example ? wrongItem.example : "";
        const examplePronounce = wrongItem && wrongItem.examplePronounce ? wrongItem.examplePronounce : "chưa có pronounce";
        const translation = wrongItem && wrongItem.translation ? wrongItem.translation : "(chưa có dịch)";

        if (typeof currentItem !== "undefined") {
          currentItem = {
            ...item,
            resultType: "antonym_wrong",
            wrongChoice: opt,
            wrongExample: example
          };
        }

        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:red;font-size:2em;">❌ Sai! 错误! Cuòwù!, Xo-u-ù!</p>
            <p style="margin:5px 0;">
              Bạn chọn: <b style="font-size:3em;">${opt}</b>
              <b style="font-size:2em;color:cyan;">(${pronounce})</b>
            </p>
            <p style="margin:5px 0;">Nghĩa từ: ${meaning}</p>
            <p style="margin:5px 0;">
              Câu ví dụ: <b style="font-size:3em;">${example}</b><br>
              <b style="font-size:2em;color:cyan;">(${examplePronounce})</b>
            </p>
            <p style="margin:5px 0;">Dịch câu ví dụ: ${translation}</p>
            <p style="margin:5px 0;font-size:1.7em;color:orange;">(Hãy thử chọn lại đáp án khác nhé!)</p>
          </div>
        `;
        if (typeof showAlert === "function") showAlert(content);
        if (typeof speakQueue === "function") {
          speakQueue([opt, example].filter(Boolean));
        }
      }
    };
    optionsDiv.appendChild(btn);
  });
}

// =========================================================
// 16. TRÒ CHƠI 16: QUICK TRANSLATION RACE (ĐUA DỊCH NHANH)
// =========================================================
let qtrActiveInterval = null;

function scrollQuickTranslationRaceIntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function startQuickTranslationRace() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có dữ liệu hợp lệ trong file JSON!");
    return;
  }

  if (qtrActiveInterval) {
    clearInterval(qtrActiveInterval);
    qtrActiveInterval = null;
  }

  const totalQuestions = 10;
  const roundSeconds = 20;
  let score = 0;
  let index = 0;

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="qtr-wrapper">
      <div class="card qtr-card">
        <h2 class="qtr-title">Quick Translation Race</h2>
        <div class="qtr-top-bar">
          <span id="progress">Câu 1/${totalQuestions} • Điểm: 0</span>
          <span id="timer" class="qtr-timer">⏳ ${roundSeconds}s</span>
        </div>
        <div id="quizArea" style="width:100%;"></div>
      </div>
    </div>
  `;

  scrollQuickTranslationRaceIntoView(container.querySelector(".qtr-card"));

  function clearRaceTimer() {
    if (qtrActiveInterval) {
      clearInterval(qtrActiveInterval);
      qtrActiveInterval = null;
    }
  }

  function finishRace() {
    clearRaceTimer();
    const quizArea = document.getElementById("quizArea");
    const progressEl = document.getElementById("progress");
    if (progressEl) {
      progressEl.textContent = `Hoàn thành ${totalQuestions}/${totalQuestions} câu`;
    }

    const rankText =
      score >= 8
        ? "🏆 Tốc độ siêu nhanh! Xuất sắc!"
        : score >= 5
        ? "👍 Khá tốt! Luyện thêm vài lượt nữa nhé!"
        : "💪 Cố gắng lên! Thử lại để phá kỷ lục nào!";

    quizArea.innerHTML = `
      <div class="qtr-summary">
        <p style="margin:6px 0; color:#2e7d32;">🏁 Kết thúc cuộc đua!</p>
        <p style="margin:6px 0;">Điểm số của bạn: <b>${score}/${totalQuestions}</b></p>
        <p style="margin:10px 0 18px 0; font-size:23px;">${rankText}</p>
        <button type="button" id="qtr-restart" class="qtr-restart-btn">🔄 Đua lại từ đầu</button>
      </div>
    `;

    document.getElementById("qtr-restart").onclick = () => {
      startQuickTranslationRace();
    };

    alert("🏁 Kết thúc cuộc đua!\nĐiểm số của bạn: " + score + "/" + totalQuestions);
  }

  function nextQuestion() {
    clearRaceTimer();

    if (index >= totalQuestions) {
      finishRace();
      return;
    }

    const item = validWords[Math.floor(Math.random() * validWords.length)];
    const quizArea = document.getElementById("quizArea");
    const progressEl = document.getElementById("progress");
    const timerEl = document.getElementById("timer");

    progressEl.textContent = `Câu ${index + 1}/${totalQuestions} • Điểm: ${score}`;

    quizArea.innerHTML = `
      <div class="qtr-word-box">
        <span class="qtr-word">${item.word}</span>
        ${item.type ? `<span class="qtr-type">(${item.type})</span>` : ""}
        <button type="button" id="qtr-speak" class="qtr-speak-btn">🔊 Đọc</button>
      </div>
      <div class="qtr-controls" style="margin-top:16px;">
        <input type="text" id="answer" class="qtr-input text-area2" placeholder="Nhập nghĩa tiếng Việt" autocomplete="off">
        <button type="button" id="checkBtn" class="qtr-check-btn">Check</button>
      </div>
    `;

    const answerInput = document.getElementById("answer");
    const checkBtn = document.getElementById("checkBtn");
    const speakBtn = document.getElementById("qtr-speak");

    answerInput.focus({ preventScroll: true });

    speakBtn.onclick = () => {
      if (typeof speakText === "function") {
        speakText(item.word);
      } else if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
        speechSynthesis.speak(new SpeechSynthesisUtterance(item.word));
      }
      answerInput.focus({ preventScroll: true });
    };

    let timeLeft = roundSeconds;
    timerEl.textContent = `⏳ ${timeLeft}s`;
    timerEl.classList.remove("urgent");

    qtrActiveInterval = setInterval(() => {
      timeLeft--;
      timerEl.textContent = `⏳ ${timeLeft}s`;
      if (timeLeft <= 3) {
        timerEl.classList.add("urgent");
      }

      if (timeLeft <= 0) {
        clearRaceTimer();
        alert("❌ Hết giờ! Đáp án: " + item.meaning);
        index++;
        nextQuestion();
      }
    }, 1000);

    function submitAnswer() {
      clearRaceTimer();
      const ans = answerInput.value.trim();

      if (ans.toLowerCase() === String(item.meaning).trim().toLowerCase()) {
        score++;
        alert("✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!\nTừ: " + item.word + "\nNghĩa: " + item.meaning);
        if (typeof addPoint === "function") {
          addPoint(item.word);
        }
      } else {
        alert("❌ Sai! 错误! Cuòwù!, Xo-u-ù!!\nTừ: " + item.word + "\nĐáp án đúng: " + item.meaning);
      }

      index++;
      nextQuestion();
    }

    checkBtn.onclick = submitAnswer;

    answerInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        submitAnswer();
      }
    });
  }

  nextQuestion();
}

// ========================================================
// 17. TRÒ CHƠI 17: QUIZ MULTIPLE CHOICE 2 (TRẮC NGHIỆM 2)
// ========================================================
function scrollQuizMultipleChoice2IntoView(targetEl) {
  const el = targetEl || document.getElementById("game");
  if (!el) return;

  const runScroll = () => {
    if (typeof scrollGameIntoFullView === "function") {
      scrollGameIntoFullView(el);
    }
    const rect = el.getBoundingClientRect();
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
  });
}

function startQuizMultipleChoice2() {
  const validWords = (typeof words !== "undefined" ? words : []).filter(
    item => item && item.word && item.meaning
  );

  if (validWords.length < 4) {
    alert("⚠️ Cần ít nhất 4 từ trong file JSON để chơi!");
    return;
  }

  const item = validWords[Math.floor(Math.random() * validWords.length)];
  const askEnglish = Math.random() < 0.5;

  let questionText, correctAnswer, wrongPool;

  if (askEnglish) {
    questionText = item.word;
    correctAnswer = item.meaning;
    wrongPool = validWords
      .map(w => w.meaning)
      .filter(m => m !== item.meaning);
  } else {
    questionText = item.meaning;
    correctAnswer = item.word;
    wrongPool = validWords
      .map(w => w.word)
      .filter(w => w !== item.word);
  }

  const uniqueWrong = [...new Set(wrongPool)];
  for (let i = uniqueWrong.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniqueWrong[i], uniqueWrong[j]] = [uniqueWrong[j], uniqueWrong[i]];
  }
  const wrongOptions = uniqueWrong.slice(0, 3);

  const options = [correctAnswer, ...wrongOptions];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="mc2-wrapper">
      <div class="card mc2-card">
        <h2 class="mc2-title">Multiple Choice Quiz 2</h2>
        <span class="mc2-mode-badge">${askEnglish ? "Từ → Nghĩa" : "Nghĩa → Từ"}</span>
        <p class="mc2-prompt">
          Chọn đáp án đúng cho: <span class="mc2-question-text">${questionText}</span>
        </p>
        <div id="mc2-hint-box" class="mc2-hint-box"></div>
        <div id="options" class="mc2-options"></div>
        <div class="mc2-footer">
          <button type="button" id="mc2-speak-btn" class="mc2-speak-btn">🔊 Đọc từ</button>
          <button type="button" id="mc2-hint-btn" class="mc2-hint-btn">💡 Gợi ý</button>
          <button type="button" id="mc2-next-btn" class="mc2-next-btn">Next ➡️</button>
        </div>
      </div>
    </div>
  `;

  scrollQuizMultipleChoice2IntoView(container.querySelector(".mc2-card"));

  const speakBtn = document.getElementById("mc2-speak-btn");
  speakBtn.onclick = () => {
    if (typeof speakText === "function") {
      speakText(item.word, "zh-CN");
    } else if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(item.word);
      utter.lang = "zh-CN";
      speechSynthesis.speak(utter);
    }
  };

  const hintBtn = document.getElementById("mc2-hint-btn");
  const hintBox = document.getElementById("mc2-hint-box");
  let hintUsed = false;

  hintBtn.onclick = () => {
    if (hintUsed) return;
    hintUsed = true;
    const ansStr = String(correctAnswer);
    hintBox.innerHTML = `Gợi ý: Đáp án có <b>${ansStr.length}</b> ký tự • Bắt đầu bằng "<b>${ansStr.charAt(0)}</b>"`;
    hintBox.style.display = "block";
    hintBtn.disabled = true;
    hintBtn.style.opacity = "0.65";
  };

  document.getElementById("mc2-next-btn").onclick = () => {
    startQuizMultipleChoice2();
  };

  const optionsDiv = document.getElementById("options");
  options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mc2-option-btn";
    btn.textContent = `${idx + 1}. ${opt}`;

    btn.onclick = () => {
      const isCorrect = opt === correctAnswer;

      if (isCorrect) {
        btn.classList.add("correct");
        optionsDiv.querySelectorAll("button").forEach(b => (b.disabled = true));
        alert("✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!\nCâu hỏi: " + questionText + "\nĐáp án: " + correctAnswer);
        if (typeof addPoint === "function") {
          addPoint(item.word);
        }
      } else {
        btn.classList.add("wrong");
        alert("❌ Sai! 错误! Cuòwù!, Xo-u-ù!!\nCâu hỏi: " + questionText + "\nĐáp án đúng: " + correctAnswer);
      }

      const wordToSpeak = item.word;
      if (wordToSpeak && "speechSynthesis" in window) {
        speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(wordToSpeak);
        utter.lang = "zh-CN";
        utter.onend = () => {
          if (isCorrect) {
            startQuizMultipleChoice2();
          }
        };
        speechSynthesis.speak(utter);
      } else if (isCorrect) {
        startQuizMultipleChoice2();
      }
    };

    optionsDiv.appendChild(btn);
  });
}

// =====================================================================
// 18. TRÒ CHƠI 1 & 2: USAGE NOTE (TIẾNG ANH) & USAGE NOTE (TIẾNG VIỆT)
// =====================================================================

// ===================================================================
// HỖ TRỢ CHUNG CHO CÁC TRÒ CHƠI USAGE NOTE
// ===================================================================

function escapeHtmlText(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Che từ gốc nếu từ đó xuất hiện trực tiếp trong phần giải thích usageNote
function maskTargetWord(text, targetWord) {
  if (!text || !targetWord) return escapeHtmlText(text);
  const safeText = escapeHtmlText(text);
  const escapedWord = targetWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`\\b${escapedWord}\\b`, "gi");
  return safeText.replace(regex, "_____");
}

// Tạo 4 lựa chọn ngẫu nhiên gồm 1 đáp án đúng và 3 từ nhiễu
function buildWordChoices(correctItem, pool) {
  const distractors = pool
    .filter(w => w && w.word && normalizeAnswer(w.word) !== normalizeAnswer(correctItem.word))
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  const options = [correctItem, ...distractors];
  return options.sort(() => Math.random() - 0.5);
}

// Tạo mảng phát âm theo đúng thứ tự: word -> usageNote -> example
function buildUsageNoteSpeakList(item, includeEnglishNote) {
  if (!item) return [];
  const list = [];
  if (item.word) list.push({ text: item.word, lang: "en-US" });
  if (includeEnglishNote && item.usageNote) {
    list.push({ text: item.usageNote, lang: "en-US" });
  }
  if (item.example) list.push({ text: item.example, lang: "en-US" });
  return list;
}

// Đọc phát âm tiếng Anh chuẩn (en-US): từ vựng -> Usage Note (EN) -> câu ví dụ
function speakUsageNoteResult(item, includeEnglishNote) {
  const list = buildUsageNoteSpeakList(item, includeEnglishNote);
  if (list.length === 0) return;

  window.__usageNoteViExpectedList = list;
  window.__usageNoteViLockUntil = Date.now() + 900;

  if (typeof speechSynthesis !== "undefined" && typeof speechSynthesis.cancel === "function") {
    speechSynthesis.cancel();
  }
  speakSequence(list);
}

// Chặn handler khác ghi đè sai thứ tự ngay lúc bấm "Nói lại" ở game VI
(function guardSpeakSequenceOrder() {
  if (typeof window.speakSequence !== "function" || window.speakSequence.__viOrderGuarded) return;

  const rawSpeakSequence = window.speakSequence;
  const guardedSpeakSequence = function (list, ...rest) {
    const gameEl = document.getElementById("game");
    const isViGame = gameEl && gameEl.dataset.activeGame === "usage-note-vi";
    const item = typeof currentItem !== "undefined" ? currentItem : null;

    if (
      isViGame &&
      item &&
      item.resultType === "usage_note_vi_correct" &&
      window.__usageNoteViLockUntil &&
      Date.now() < window.__usageNoteViLockUntil &&
      Array.isArray(window.__usageNoteViExpectedList) &&
      window.__usageNoteViExpectedList.length > 0
    ) {
      return rawSpeakSequence.call(this, window.__usageNoteViExpectedList, ...rest);
    }

    return rawSpeakSequence.call(this, list, ...rest);
  };

  guardedSpeakSequence.__viOrderGuarded = true;
  window.speakSequence = guardedSpeakSequence;
})();

// Kiểm tra xem phần tử click có phải là nút "Nói lại" không
function isReplaySpeakButton(target) {
  if (!target || typeof target.closest !== "function") return false;
  const btn = target.closest("button, button2, [role='button'], a");
  if (!btn) return false;
  const label = (btn.textContent || "").trim().toLowerCase();
  const idOrClass = `${btn.id || ""} ${btn.className || ""}`.toLowerCase();
  return (
    label === "nói lại" ||
    label.includes("nói lại") ||
    idOrClass.includes("speak-again") ||
    idOrClass.includes("replay")
  );
}

// Khi ấn "Nói lại" lúc đang chọn đúng ở game Ghi chú cách dùng (VI), đọc lại đúng trình tự word -> usageNote -> example
(function bindUsageNoteViReplayHook() {
  if (window.__usageNoteViReplayBound) return;
  window.__usageNoteViReplayBound = true;

  document.addEventListener(
    "click",
    event => {
      if (!isReplaySpeakButton(event.target)) return;

      const gameEl = document.getElementById("game");
      const isViGame = gameEl && gameEl.dataset.activeGame === "usage-note-vi";
      const item = typeof currentItem !== "undefined" ? currentItem : null;

      if (isViGame && item && item.resultType === "usage_note_vi_correct") {
        event.preventDefault();
        event.stopImmediatePropagation();
        speakUsageNoteResult(item, true);
      }
    },
    true
  );
})();

// ===================================================================
// HIỆU ỨNG TUYẾT & NHÁNH CHỈA AQUAMAN CHO GAME VI
// ===================================================================

function createFrostedCornerBranchSvg(cornerPos, uid) {
  let transform = "";
  if (cornerPos === "tr") {
    transform = "translate(210, 0) scale(-1, 1)";
  } else if (cornerPos === "bl") {
    transform = "translate(0, 210) scale(1, -1)";
  } else if (cornerPos === "br") {
    transform = "translate(210, 210) scale(-1, -1)";
  }

  const gMain = `aqMain_${uid}`;
  const gProng = `aqProng_${uid}`;
  const gGlass = `aqGlass_${uid}`;
  const gGlow = `aqGlow_${uid}`;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="210" height="210" viewBox="0 0 210 210" style="width:100%;height:100%;display:block;overflow:visible;">
      <defs>
        <linearGradient id="${gMain}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>
          <stop offset="50%" stop-color="#e5f6ff" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#9ad4f5" stop-opacity="0.45"/>
        </linearGradient>
        <linearGradient id="${gProng}" x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="60%" stop-color="#cbeaff" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#84c5ed" stop-opacity="0.38"/>
        </linearGradient>
        <linearGradient id="${gGlass}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.82"/>
          <stop offset="55%" stop-color="#c9e9ff" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#76bce8" stop-opacity="0.22"/>
        </linearGradient>
        <radialGradient id="${gGlow}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#dff3ff" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <g transform="${transform}">
        <path d="M0,2 C28,6 64,14 106,24 C68,26 36,30 0,34 Z" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.65)" stroke-width="0.7"/>
        <path d="M2,8 C36,24 76,48 124,84 C84,68 46,48 2,26 Z" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.65)" stroke-width="0.7"/>
        <path d="M2,12 C18,48 34,88 48,136 C28,96 14,56 2,24 Z" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.65)" stroke-width="0.7"/>

        <path d="M0,6 C14,14 26,24 38,36" fill="none" stroke="url(#${gMain})" stroke-width="4.8" stroke-linecap="round"/>

        <path d="M22,22 C54,14 92,12 134,16" fill="none" stroke="url(#${gProng})" stroke-width="3.2" stroke-linecap="round"/>
        <polygon points="134,16 146,13 139,20 148,22 132,20" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.9)" stroke-width="0.8"/>
        <path d="M74,14 C84,5 96,2 110,3" fill="none" stroke="url(#${gProng})" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M104,14 C113,8 122,7 131,9" fill="none" stroke="url(#${gProng})" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M96,15 C103,21 109,27 114,34" fill="none" stroke="url(#${gProng})" stroke-width="1.5" stroke-linecap="round"/>

        <path d="M28,26 C66,42 108,66 154,102" fill="none" stroke="url(#${gMain})" stroke-width="3.6" stroke-linecap="round"/>
        <polygon points="154,102 167,104 157,109 164,116 149,106" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.92)" stroke-width="0.85"/>
        <path d="M68,45 C84,35 102,32 122,36" fill="none" stroke="url(#${gProng})" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M96,60 C114,54 132,54 150,60" fill="none" stroke="url(#${gProng})" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M108,68 C114,80 119,92 123,106" fill="none" stroke="url(#${gProng})" stroke-width="1.7" stroke-linecap="round"/>

        <path d="M24,30 C46,66 72,106 104,152" fill="none" stroke="url(#${gMain})" stroke-width="3.5" stroke-linecap="round"/>
        <polygon points="104,152 112,163 102,158 101,168 98,153" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.92)" stroke-width="0.85"/>
        <path d="M48,68 C64,66 80,69 96,76" fill="none" stroke="url(#${gProng})" stroke-width="2" stroke-linecap="round"/>
        <path d="M68,100 C84,100 98,105 112,113" fill="none" stroke="url(#${gProng})" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M64,94 C54,104 48,116 44,130" fill="none" stroke="url(#${gProng})" stroke-width="1.7" stroke-linecap="round"/>

        <path d="M18,34 C16,72 19,112 28,156" fill="none" stroke="url(#${gProng})" stroke-width="3.1" stroke-linecap="round"/>
        <polygon points="28,156 31,169 25,161 21,170 23,155" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.9)" stroke-width="0.8"/>
        <path d="M19,78 C31,74 43,75 55,80" fill="none" stroke="url(#${gProng})" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M21,114 C33,113 45,117 56,124" fill="none" stroke="url(#${gProng})" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M20,106 C11,115 6,126 3,138" fill="none" stroke="url(#${gProng})" stroke-width="1.5" stroke-linecap="round"/>

        <polygon points="86,10 93,6 97,12 90,16" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.9)" stroke-width="0.8"/>
        <polygon points="118,34 127,30 130,38 121,42" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.9)" stroke-width="0.8"/>
        <polygon points="115,88 123,84 126,93 118,97" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.88)" stroke-width="0.8"/>
        <polygon points="88,72 96,69 99,77 91,80" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.88)" stroke-width="0.8"/>
        <polygon points="48,76 56,73 59,81 51,84" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.85)" stroke-width="0.8"/>
        <polygon points="48,118 55,115 58,123 51,126" fill="url(#${gGlass})" stroke="rgba(255,255,255,0.85)" stroke-width="0.8"/>

        <circle cx="38" cy="36" r="7" fill="url(#${gGlow})"/>
        <circle cx="96" cy="54" r="6.5" fill="url(#${gGlow})"/>
        <circle cx="68" cy="96" r="6.5" fill="url(#${gGlow})"/>
        <circle cx="22" cy="108" r="6" fill="url(#${gGlow})"/>

        <circle cx="66" cy="16" r="2.2" fill="#ffffff"/>
        <circle cx="112" cy="14" r="2" fill="#ffffff"/>
        <circle cx="82" cy="48" r="2.4" fill="#ffffff"/>
        <circle cx="136" cy="86" r="2.3" fill="#ffffff"/>
        <circle cx="82" cy="120" r="2.2" fill="#ffffff"/>
        <circle cx="24" cy="136" r="2.1" fill="#ffffff"/>
      </g>
    </svg>
  `;
}

function attachUsageNoteViSnowLayers(boxEl) {
  if (!boxEl) return;

  boxEl
    .querySelectorAll(".vi-snow-bg, .vi-snow-edge-top, .vi-snow-edge-bottom, .vi-frost-branches")
    .forEach(el => el.remove());

  const snowBg = document.createElement("div");
  snowBg.className = "vi-snow-bg";

  for (let i = 0; i < 42; i++) {
    const flake = document.createElement("span");
    const size = (Math.random() * 3.4 + 1.2).toFixed(1);
    const alpha = (Math.random() * 0.55 + 0.38).toFixed(2);
    flake.style.cssText = `
      position: absolute;
      left: ${(Math.random() * 96 + 2).toFixed(1)}%;
      top: ${(Math.random() * 90 + 5).toFixed(1)}%;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(255, 255, 255, ${alpha});
      box-shadow: 0 0 ${Math.max(2, Math.round(Number(size) * 2.2))}px rgba(255, 255, 255, 0.9);
      pointer-events: none;
    `;
    snowBg.appendChild(flake);
  }

  for (let c = 0; c < 24; c++) {
    const ring = document.createElement("span");
    const size = (Math.random() * 24 + 8).toFixed(1);
    const alpha = (Math.random() * 0.24 + 0.08).toFixed(2);
    ring.style.cssText = `
      position: absolute;
      left: ${(Math.random() * 92 + 4).toFixed(1)}%;
      top: ${(Math.random() * 88 + 6).toFixed(1)}%;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 255, 255, ${alpha}) 0%, rgba(225, 248, 255, 0.08) 58%, rgba(255, 255, 255, 0) 78%);
      border: 1px solid rgba(255, 255, 255, ${(Number(alpha) * 0.7).toFixed(2)});
      pointer-events: none;
    `;
    snowBg.appendChild(ring);
  }

  const snowTop = document.createElement("div");
  snowTop.className = "vi-snow-edge-top";

  const snowBottom = document.createElement("div");
  snowBottom.className = "vi-snow-edge-bottom";

  const frostBranches = document.createElement("div");
  frostBranches.className = "vi-frost-branches";

  const cornerConfigs = [
    { pos: "tl", style: "left: -12px; top: -12px; width: 164px; height: 164px; opacity: 0.96;" },
    { pos: "tr", style: "right: -12px; top: -12px; width: 164px; height: 164px; opacity: 0.96;" },
    { pos: "bl", style: "left: -12px; bottom: -12px; width: 158px; height: 158px; opacity: 0.92;" },
    { pos: "br", style: "right: -12px; bottom: -12px; width: 158px; height: 158px; opacity: 0.92;" }
  ];

  cornerConfigs.forEach((cfg, idx) => {
    const cornerEl = document.createElement("div");
    cornerEl.className = `vi-frost-corner vi-frost-${cfg.pos}`;
    cornerEl.style.cssText = cfg.style;
    cornerEl.innerHTML = createFrostedCornerBranchSvg(cfg.pos, `${idx}_${Math.floor(Math.random() * 10000)}`);
    frostBranches.appendChild(cornerEl);
  });

  boxEl.appendChild(snowBg);
  boxEl.appendChild(snowTop);
  boxEl.appendChild(snowBottom);
  boxEl.appendChild(frostBranches);
}

// ===================================================================
// HIỆU ỨNG NỀN TRONG SUỐT + 10 LÁ RƠI LA ĐÀ CHẬM RÃI + CÀNH LÁ 4 CẠNH (EN)
// ===================================================================

function createWatercolorLeafClusterSvg(uid, variant) {
  const gDeep = `wcDeep_${uid}`;
  const gMid = `wcMid_${uid}`;
  const gLight = `wcLight_${uid}`;
  const gShadow = `wcShadow_${uid}`;

  const leaf = (x, y, deg, scale, fillId, strokeCol) => `
    <g transform="translate(${x}, ${y}) rotate(${deg}) scale(${scale})">
      <path d="M0,0 C7.5,7 9.5,18.5 6.2,32 C4.2,41 1.8,47 0,51 C-1.8,47 -4.2,41 -6.2,32 C-9.5,18.5 -7.5,7 0,0 Z"
        fill="url(#${fillId})" stroke="${strokeCol}" stroke-width="0.6"/>
      <path d="M0,2 L0,47" fill="none" stroke="rgba(238, 255, 248, 0.68)" stroke-width="0.75" stroke-linecap="round"/>
    </g>
  `;

  if (variant === "corner") {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="0 0 260 260" style="width:100%;height:100%;display:block;overflow:visible;">
        <defs>
          <linearGradient id="${gDeep}" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stop-color="#197658" stop-opacity="0.92"/>
            <stop offset="58%" stop-color="#3fa382" stop-opacity="0.82"/>
            <stop offset="100%" stop-color="#96d7be" stop-opacity="0.62"/>
          </linearGradient>
          <linearGradient id="${gMid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#369b7c" stop-opacity="0.86"/>
            <stop offset="62%" stop-color="#76c5a9" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#c3ecde" stop-opacity="0.52"/>
          </linearGradient>
          <linearGradient id="${gLight}" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stop-color="#78c4a8" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#d8f4ea" stop-opacity="0.28"/>
          </linearGradient>
          <linearGradient id="${gShadow}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#9ad7bf" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#e3f7ef" stop-opacity="0.1"/>
          </linearGradient>
        </defs>

        ${leaf(56, 22, 66, 1.05, gShadow, "none")}
        ${leaf(92, 34, 58, 0.98, gShadow, "none")}
        ${leaf(24, 58, 6, 1.08, gShadow, "none")}
        ${leaf(36, 94, 14, 0.96, gShadow, "none")}
        ${leaf(72, 72, 36, 1.02, gShadow, "none")}

        <path d="M2,2 C38,14 78,24 126,32" fill="none" stroke="rgba(28, 96, 73, 0.75)" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M2,2 C16,42 28,84 38,132" fill="none" stroke="rgba(28, 96, 73, 0.75)" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M24,10 C54,36 82,66 106,102" fill="none" stroke="rgba(45, 118, 92, 0.68)" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M12,42 C42,54 70,70 96,90" fill="none" stroke="rgba(45, 118, 92, 0.65)" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M56,18 C78,26 98,38 116,54" fill="none" stroke="rgba(55, 128, 102, 0.6)" stroke-width="1" stroke-linecap="round"/>

        ${leaf(24, 9, 64, 0.88, gDeep, "rgba(22, 82, 62, 0.4)")}
        ${leaf(48, 15, 56, 0.98, gMid, "rgba(32, 102, 78, 0.35)")}
        ${leaf(74, 21, 50, 0.92, gLight, "rgba(65, 138, 112, 0.3)")}
        ${leaf(98, 26, 58, 0.86, gMid, "rgba(32, 102, 78, 0.35)")}
        ${leaf(120, 31, 46, 0.76, gLight, "rgba(65, 138, 112, 0.3)")}
        ${leaf(62, 18, 18, 0.78, gMid, "rgba(32, 102, 78, 0.35)")}
        ${leaf(92, 25, 24, 0.74, gLight, "rgba(65, 138, 112, 0.3)")}

        ${leaf(8, 24, -14, 0.92, gDeep, "rgba(22, 82, 62, 0.4)")}
        ${leaf(15, 50, -6, 1.04, gMid, "rgba(32, 102, 78, 0.35)")}
        ${leaf(22, 78, -12, 0.95, gLight, "rgba(65, 138, 112, 0.3)")}
        ${leaf(29, 104, -18, 0.86, gMid, "rgba(32, 102, 78, 0.35)")}
        ${leaf(36, 126, -24, 0.76, gLight, "rgba(65, 138, 112, 0.3)")}
        ${leaf(18, 62, 34, 0.8, gMid, "rgba(32, 102, 78, 0.35)")}
        ${leaf(26, 92, 28, 0.74, gLight, "rgba(65, 138, 112, 0.3)")}

        ${leaf(42, 32, 30, 0.92, gDeep, "rgba(22, 82, 62, 0.4)")}
        ${leaf(64, 56, 36, 0.88, gMid, "rgba(32, 102, 78, 0.35)")}
        ${leaf(84, 80, 28, 0.82, gLight, "rgba(65, 138, 112, 0.3)")}
        ${leaf(102, 98, 22, 0.74, gMid, "rgba(32, 102, 78, 0.35)")}
      </svg>
    `;
  }

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="260" height="110" viewBox="0 0 260 110" style="width:100%;height:100%;display:block;overflow:visible;">
      <defs>
        <linearGradient id="${gDeep}" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color="#197658" stop-opacity="0.88"/>
          <stop offset="65%" stop-color="#43a887" stop-opacity="0.76"/>
          <stop offset="100%" stop-color="#9ad8c1" stop-opacity="0.54"/>
        </linearGradient>
        <linearGradient id="${gMid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3ba081" stop-opacity="0.8"/>
          <stop offset="70%" stop-color="#7ec9ae" stop-opacity="0.64"/>
          <stop offset="100%" stop-color="#c9efe1" stop-opacity="0.42"/>
        </linearGradient>
        <linearGradient id="${gLight}" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stop-color="#7bc5aa" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="#daf4eb" stop-opacity="0.22"/>
        </linearGradient>
      </defs>

      <path d="M4,8 C68,14 148,18 254,10" fill="none" stroke="rgba(34, 106, 81, 0.65)" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M36,12 C56,28 74,48 88,72" fill="none" stroke="rgba(48, 122, 96, 0.58)" stroke-width="1" stroke-linecap="round"/>
      <path d="M138,15 C158,32 174,52 188,76" fill="none" stroke="rgba(48, 122, 96, 0.58)" stroke-width="1" stroke-linecap="round"/>
      <path d="M214,13 C228,28 238,46 246,66" fill="none" stroke="rgba(48, 122, 96, 0.55)" stroke-width="0.95" stroke-linecap="round"/>

      ${leaf(22, 10, 14, 0.84, gDeep, "rgba(22, 82, 62, 0.36)")}
      ${leaf(46, 14, 24, 0.92, gMid, "rgba(32, 102, 78, 0.32)")}
      ${leaf(68, 36, 18, 0.82, gLight, "rgba(65, 138, 112, 0.28)")}
      ${leaf(84, 62, 10, 0.74, gMid, "rgba(32, 102, 78, 0.32)")}
      ${leaf(112, 13, 36, 0.88, gDeep, "rgba(22, 82, 62, 0.36)")}
      ${leaf(146, 16, 22, 0.94, gMid, "rgba(32, 102, 78, 0.32)")}
      ${leaf(168, 42, 14, 0.82, gLight, "rgba(65, 138, 112, 0.28)")}
      ${leaf(184, 66, 6, 0.72, gMid, "rgba(32, 102, 78, 0.32)")}
      ${leaf(206, 13, 32, 0.86, gDeep, "rgba(22, 82, 62, 0.36)")}
      ${leaf(234, 12, 18, 0.84, gLight, "rgba(65, 138, 112, 0.28)")}
    </svg>
  `;
}

function createFallingLeafSvg(isWarmGreen) {
  const fill = isWarmGreen ? "#a8dc3c" : "#44bd52";
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="16" viewBox="0 0 22 16" style="width:100%;height:100%;display:block;">
      <path d="M1,8 C4.5,1.8 13,1 21,8 C13,15 4.5,14.2 1,8 Z" fill="${fill}" stroke="rgba(35, 105, 50, 0.32)" stroke-width="0.6"/>
      <path d="M2,8 L19.5,8" fill="none" stroke="rgba(240, 255, 220, 0.65)" stroke-width="0.7" stroke-linecap="round"/>
    </svg>
  `;
}

function observeUsageNoteEnCardVisibility(cardEl) {
  if (!cardEl || typeof IntersectionObserver === "undefined") return;
  if (!window.__usageNoteEnVisibilityObserver) {
    window.__usageNoteEnVisibilityObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("en-leaf-paused");
          } else {
            entry.target.classList.add("en-leaf-paused");
          }
        });
      },
      { rootMargin: "120px 0px" }
    );
  }
  window.__usageNoteEnVisibilityObserver.observe(cardEl);
}

function syncFallingLeafDistances(boxEl, leafBg) {
  if (!boxEl || !leafBg) return;
  const heightPx = Math.max(220, boxEl.clientHeight || boxEl.getBoundingClientRect().height || 420);
  leafBg.style.setProperty("--leaf-fall-dist", `${heightPx}px`);
}

function attachUsageNoteEnBotanicalLayers(boxEl) {
  if (!boxEl) return;

  boxEl.querySelectorAll(".en-leaf-bg, .en-leaf-branches").forEach(el => el.remove());

  const leafBg = document.createElement("div");
  leafBg.className = "en-leaf-bg";

  const leafCount = 10;
  for (let i = 0; i < leafCount; i++) {
    const leafEl = document.createElement("span");
    leafEl.className = "en-falling-leaf";

    const w = (Math.random() * 7 + 12).toFixed(1);
    const h = (Number(w) * 0.72).toFixed(1);
    const leftPct = (6 + i * 8.8 + (Math.random() * 4 - 2)).toFixed(1);
    const duration = (Math.random() * 6 + 12).toFixed(2);
    const delay = (-Math.random() * 16).toFixed(2);
    const opacity = (Math.random() * 0.28 + 0.58).toFixed(2);
    const sway = ((i % 2 === 0 ? 1 : -1) * (Math.random() * 16 + 10)).toFixed(1);
    const rotStart = (Math.random() * 50 - 25).toFixed(0);
    const rotMid = (Math.random() * 70 - 35).toFixed(0);
    const rotEnd = (Math.random() * 60 - 30).toFixed(0);
    const isWarmGreen = i % 3 === 0;

    leafEl.style.cssText = `
      left: ${leftPct}%;
      width: ${w}px;
      height: ${h}px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      --leaf-opacity: ${opacity};
      --leaf-sway: ${sway}px;
      --leaf-rot-start: ${rotStart}deg;
      --leaf-rot-mid: ${rotMid}deg;
      --leaf-rot-end: ${rotEnd}deg;
    `;
    leafEl.innerHTML = createFallingLeafSvg(isWarmGreen);
    leafBg.appendChild(leafEl);
  }

  const leafBranches = document.createElement("div");
  leafBranches.className = "en-leaf-branches";

  const uidBase = Math.floor(Math.random() * 100000);
  const branchParts = [
    {
      style: "left: -10px; top: -10px; width: 215px; height: 215px; opacity: 0.96;",
      svg: createWatercolorLeafClusterSvg(`tl_${uidBase}`, "corner")
    },
    {
      style: "right: -10px; top: -10px; width: 215px; height: 215px; transform: scaleX(-1); opacity: 0.96;",
      svg: createWatercolorLeafClusterSvg(`tr_${uidBase}`, "corner")
    },
    {
      style: "left: -10px; bottom: -10px; width: 205px; height: 205px; transform: scaleY(-1); opacity: 0.92;",
      svg: createWatercolorLeafClusterSvg(`bl_${uidBase}`, "corner")
    },
    {
      style: "right: -10px; bottom: -10px; width: 205px; height: 205px; transform: scale(-1, -1); opacity: 0.92;",
      svg: createWatercolorLeafClusterSvg(`br_${uidBase}`, "corner")
    },
    {
      style: "left: 50%; top: -8px; width: 250px; height: 95px; transform: translateX(-50%); opacity: 0.88;",
      svg: createWatercolorLeafClusterSvg(`topMid_${uidBase}`, "edge")
    },
    {
      style: "left: 50%; bottom: -8px; width: 250px; height: 95px; transform: translateX(-50%) scaleY(-1); opacity: 0.86;",
      svg: createWatercolorLeafClusterSvg(`botMid_${uidBase}`, "edge")
    },
    {
      style: "left: -12px; top: 50%; width: 210px; height: 95px; transform: translateY(-50%) rotate(90deg); opacity: 0.84;",
      svg: createWatercolorLeafClusterSvg(`leftMid_${uidBase}`, "edge")
    },
    {
      style: "right: -12px; top: 50%; width: 210px; height: 95px; transform: translateY(-50%) rotate(-90deg); opacity: 0.84;",
      svg: createWatercolorLeafClusterSvg(`rightMid_${uidBase}`, "edge")
    }
  ];

  branchParts.forEach(part => {
    const el = document.createElement("div");
    el.className = "en-leaf-part";
    el.style.cssText = part.style;
    el.innerHTML = part.svg;
    leafBranches.appendChild(el);
  });

  boxEl.appendChild(leafBg);
  boxEl.appendChild(leafBranches);

  requestAnimationFrame(() => {
    syncFallingLeafDistances(boxEl, leafBg);
  });

  if (boxEl.classList.contains("usage-note-en-card")) {
    observeUsageNoteEnCardVisibility(boxEl);
  }
}

// ===================================================================
// GẮN HIỆU ỨNG CHO ALERT BOX THEO GAME ĐANG CHẠY (EN HOẶC VI)
// ===================================================================

function clearAlertBoxThemeLayers(boxEl) {
  if (!boxEl) return;
  boxEl.classList.remove("vi-snow-alert-box", "en-botanical-alert-box", "usage-note-alert-no-hscroll");
  boxEl
    .querySelectorAll(
      ".vi-snow-bg, .vi-snow-edge-top, .vi-snow-edge-bottom, .vi-frost-branches, .en-leaf-bg, .en-leaf-branches"
    )
    .forEach(el => el.remove());
}

function applyUsageNoteAlertBoxEffect() {
  const gameEl = document.getElementById("game");
  const activeGame = gameEl ? gameEl.dataset.activeGame : "";
  const isUsageNoteGame = activeGame === "usage-note-vi" || activeGame === "usage-note-en";

  const alertBox = document.getElementById("alertBox");
  if (!alertBox) return;

  const innerDialog =
    alertBox.querySelector(".alert-content, .alert-box-content, .modal-content, .popup-content, [role='dialog']") ||
    alertBox;

  if (isUsageNoteGame) {
    alertBox.classList.add("usage-note-alert-no-hscroll");
  } else {
    alertBox.classList.remove("usage-note-alert-no-hscroll");
  }

  if (activeGame === "usage-note-vi") {
    innerDialog.classList.remove("en-botanical-alert-box");
    innerDialog.querySelectorAll(".en-leaf-bg, .en-leaf-branches").forEach(el => el.remove());
    innerDialog.classList.add("vi-snow-alert-box");
    attachUsageNoteViSnowLayers(innerDialog);
  } else if (activeGame === "usage-note-en") {
    innerDialog.classList.remove("vi-snow-alert-box");
    innerDialog.querySelectorAll(".vi-snow-bg, .vi-snow-edge-top, .vi-snow-edge-bottom, .vi-frost-branches").forEach(
      el => el.remove()
    );
    innerDialog.classList.add("en-botanical-alert-box");
    attachUsageNoteEnBotanicalLayers(innerDialog);
  } else {
    clearAlertBoxThemeLayers(alertBox);
    clearAlertBoxThemeLayers(innerDialog);
  }
}

function applyUsageNoteViAlertBoxSnowEffect() {
  applyUsageNoteAlertBoxEffect();
}

// Tự động bắt mọi lần showAlertBox(...) và tự gỡ cờ khi đóng popup
(function bindUsageNoteAlertBoxHook() {
  if (typeof window.showAlertBox === "function" && !window.showAlertBox.__usageNoteThemedWrapped) {
    const originalShowAlertBox = window.showAlertBox;
    const wrappedShowAlertBox = function (...args) {
      const result = originalShowAlertBox.apply(this, args);
      requestAnimationFrame(() => {
        applyUsageNoteAlertBoxEffect();
      });
      return result;
    };
    wrappedShowAlertBox.__usageNoteThemedWrapped = true;
    window.showAlertBox = wrappedShowAlertBox;
  }

  if (!window.__usageNoteCloseCleanupBound) {
    window.__usageNoteCloseCleanupBound = true;
    document.addEventListener("click", event => {
      const btn = event.target && event.target.closest ? event.target.closest("button, button2, [role='button']") : null;
      if (!btn) return;
      const txt = (btn.textContent || "").trim().toLowerCase();
      if (txt === "đóng" || txt === "close") {
        const alertBox = document.getElementById("alertBox");
        if (alertBox) {
          alertBox.classList.remove("usage-note-alert-no-hscroll");
        }
      }
    });
  }
})();

// ===================================================================
// TRÒ CHƠI 1: USAGE NOTE (TIẾNG ANH - "word" & "usageNote")
// ===================================================================

function startUsageNoteEn() {
  const fieldKey = "usageNote";
  const gameId = "usage-note-en";
  const badgeLabel = "📖 Usage Note (EN)";

  if (!Array.isArray(words) || words.length === 0) {
    alert("⚠️ Bạn chưa nhập file JSON!");
    return;
  }

  const validWords = words.filter(
    item => item && item.word && item[fieldKey] && String(item[fieldKey]).trim() !== ""
  );

  if (validWords.length === 0) {
    alert(`⚠️ Không tìm thấy dữ liệu "${fieldKey}" hợp lệ trong file JSON!`);
    return;
  }

  const container = document.getElementById("game");
  container.style.paddingTop = "20px";
  container.dataset.activeGame = gameId;
  container.innerHTML = "";

  if (typeof syncLadybugAlertBoxes === "function") {
    syncLadybugAlertBoxes();
  }

  const shuffled = [...validWords].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 30);

  selected.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card usage-note-card usage-note-en-card";

    const noteContent = maskTargetWord(item[fieldKey], item.word);
    const choices = buildWordChoices(item, validWords);

    const buttonsHtml = choices
      .map(
        choice => `
        <button2 type="button" class="usage-choice-btn usage-note-en-choice-btn" data-word="${escapeHtmlText(choice.word)}"
          style="display:block; width:100%; margin:8px 0; padding:10px 14px; cursor:pointer; font-size:0.95em;">
          <b>${escapeHtmlText(choice.word)}</b>
          <span style="font-size:0.8em; opacity:0.8;">(${escapeHtmlText(choice.type || "")})</span>
        </button2>`
      )
      .join("");

    card.innerHTML = `
      <div class="usage-note-en-badge" style="font-size:0.75em; opacity:0.75; margin-bottom:8px;">
        ${badgeLabel} • Câu ${index + 1}/${selected.length}
      </div>
      <p class="usage-note-en-prompt" style="font-size:0.9em; line-height:1.45; text-align:left; margin:10px 0 16px 0;">
        ${noteContent}
      </p>
      <div class="usage-choices-group usage-note-en-choices-group">
        ${buttonsHtml}
      </div>
    `;

    attachUsageNoteEnBotanicalLayers(card);

    const choiceButtons = card.querySelectorAll(".usage-note-en-choice-btn");
    choiceButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const pickedWord = btn.getAttribute("data-word") || "";
        const isCorrect = normalizeAnswer(pickedWord) === normalizeAnswer(item.word);

        if (isCorrect) {
          btn.style.border = "2px solid lime";
          btn.style.boxShadow = "0 0 10px rgba(0, 255, 0, 0.4)";

          const content = `
            <div style="text-align:center;">
              <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0;">
                Từ: <b style="font-size:2.4em;">${escapeHtmlText(item.word)}</b>
                <b style="font-size:1.6em;color:cyan;">(${escapeHtmlText(item.pronounce || "chưa có pronounce")})</b>
              </p>
              <p style="margin:5px 0;">Nghĩa từ: <b style="color:limegreen;">${escapeHtmlText(item.meaning || "")}</b></p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0; font-size:1.1em; text-align:left;">
                <b>Usage Note (EN):</b> ${escapeHtmlText(item.usageNote || "(trống)")}
              </p>
              <p style="margin:5px 0; font-size:1.1em; text-align:left; color:orange;">
                <b>Ghi chú (VI):</b> ${escapeHtmlText(item.usageNoteTranslation || "(trống)")}
              </p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0;">
                Ví dụ: <b style="font-size:1.6em;">${escapeHtmlText(item.example || "")}</b>
              </p>
              <p style="margin:5px 0;">Dịch ví dụ: ${escapeHtmlText(item.translation || "(chưa có dịch)")}</p>
              <hr style="opacity:0.3; margin:10px 0;">
            </div>
          `;

          showAlertBox(content, item);
          applyUsageNoteAlertBoxEffect();

          if (typeof addPoint === "function") {
            addPoint(item.word);
          }

          currentItem = { ...item, resultType: "quiz_correct" };
          speakUsageNoteResult(item, true);
        } else {
          btn.style.border = "2px solid red";
          btn.style.opacity = "0.7";

          const content = `
            <div style="text-align:center;">
              <p style="margin:5px 0;color:red;font-size:1.5em;">❌ Chưa đúng! 不太对! Bù tài duì!, Put-thài-tuỳ!, Bù-tài-tuỳ!</p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0;">Bạn chọn: <b style="font-size:2.2em;color:orange;">${escapeHtmlText(pickedWord)}</b></p>
              <p style="margin:5px 0;">Đáp án đúng: <b style="font-size:2.2em;color:limegreen;">${escapeHtmlText(item.word)}</b>
                <span style="color:cyan;">(${escapeHtmlText(item.pronounce || "")})</span>
              </p>
              <p style="margin:5px 0;">Nghĩa: <b>${escapeHtmlText(item.meaning || "")}</b></p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0; font-size:1.1em; text-align:left;">
                <b>Usage Note:</b> ${escapeHtmlText(item[fieldKey])}
              </p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:8px 0;font-size:1.3em;color:orange;">(Hãy bấm lại vào từ đúng trên thẻ nhé!)</p>
              <hr style="opacity:0.3; margin:10px 0;">
            </div>
          `;

          showAlertBox(content, item);
          applyUsageNoteAlertBoxEffect();
          currentItem = { ...item, resultType: "quiz_wrong", wrongChoice: pickedWord };
          speakWrongMessage();
        }
      });
    });

    container.appendChild(card);
  });

  triggerScrollToGame(container);
}
window.startUsageNoteEn = startUsageNoteEn;

// ===================================================================
// TRÒ CHƠI 2: USAGE NOTE (TIẾNG VIỆT - "word" & "usageNoteTranslation")
// ===================================================================

function startUsageNoteVi() {
  const fieldKey = "usageNoteTranslation";
  const gameId = "usage-note-vi";
  const badgeLabel = "📘 Ghi chú cách dùng (VI)";

  if (!Array.isArray(words) || words.length === 0) {
    alert("⚠️ Bạn chưa nhập file JSON!");
    return;
  }

  const validWords = words.filter(
    item => item && item.word && item[fieldKey] && String(item[fieldKey]).trim() !== ""
  );

  if (validWords.length === 0) {
    alert(`⚠️ Không tìm thấy dữ liệu "${fieldKey}" hợp lệ trong file JSON!`);
    return;
  }

  const container = document.getElementById("game");
  container.style.paddingTop = "20px";
  container.dataset.activeGame = gameId;
  container.innerHTML = "";

  if (typeof syncLadybugAlertBoxes === "function") {
    syncLadybugAlertBoxes();
  }

  const shuffled = [...validWords].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 30);

  selected.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card usage-note-card usage-note-vi-card";

    const noteContent = maskTargetWord(item[fieldKey], item.word);
    const choices = buildWordChoices(item, validWords);

    const buttonsHtml = choices
      .map(
        choice => `
        <button2 type="button" class="usage-choice-btn usage-note-vi-choice-btn" data-word="${escapeHtmlText(choice.word)}"
          style="display:block; width:100%; margin:8px 0; padding:10px 14px; cursor:pointer; font-size:0.95em;">
          <b>${escapeHtmlText(choice.word)}</b>
          <span style="font-size:0.8em; opacity:0.8;">(${escapeHtmlText(choice.type || "")})</span>
        </button2>`
      )
      .join("");

    card.innerHTML = `
      <div class="usage-note-vi-badge" style="font-size:0.75em; opacity:0.75; margin-bottom:8px;">
        ${badgeLabel} • Câu ${index + 1}/${selected.length}
      </div>
      <p class="usage-note-vi-prompt" style="font-size:0.9em; line-height:1.45; text-align:left; margin:10px 0 16px 0;">
        ${noteContent}
      </p>
      <div class="usage-choices-group usage-note-vi-choices-group">
        ${buttonsHtml}
      </div>
    `;

    attachUsageNoteViSnowLayers(card);

    const choiceButtons = card.querySelectorAll(".usage-note-vi-choice-btn");
    choiceButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const pickedWord = btn.getAttribute("data-word") || "";
        const isCorrect = normalizeAnswer(pickedWord) === normalizeAnswer(item.word);

        if (isCorrect) {
          btn.style.border = "2px solid lime";
          btn.style.boxShadow = "0 0 10px rgba(0, 255, 0, 0.4)";

          const content = `
            <div style="text-align:center;">
              <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!</p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0;">
                Từ: <b style="font-size:2.4em;">${escapeHtmlText(item.word)}</b>
                <b style="font-size:1.6em;color:cyan;">(${escapeHtmlText(item.pronounce || "chưa có pronounce")})</b>
              </p>
              <p style="margin:5px 0;">Nghĩa từ: <b style="color:limegreen;">${escapeHtmlText(item.meaning || "")}</b></p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0; font-size:1.1em; text-align:left;">
                <b>Usage Note (EN):</b> ${escapeHtmlText(item.usageNote || "(trống)")}
              </p>
              <p style="margin:5px 0; font-size:1.1em; text-align:left; color:orange;">
                <b>Ghi chú (VI):</b> ${escapeHtmlText(item.usageNoteTranslation || "(trống)")}
              </p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0;">
                Ví dụ: <b style="font-size:1.6em;">${escapeHtmlText(item.example || "")}</b>
              </p>
              <p style="margin:5px 0;">Dịch ví dụ: ${escapeHtmlText(item.translation || "(chưa có dịch)")}</p>
              <hr style="opacity:0.3; margin:10px 0;">
            </div>
          `;

          showAlertBox(content, item);
          applyUsageNoteAlertBoxEffect();

          if (typeof addPoint === "function") {
            addPoint(item.word);
          }

          currentItem = { ...item, resultType: "usage_note_vi_correct" };
          speakUsageNoteResult(item, true);
        } else {
          btn.style.border = "2px solid red";
          btn.style.opacity = "0.7";

          const content = `
            <div style="text-align:center;">
              <p style="margin:5px 0;color:red;font-size:1.2em;">❌ Chưa đúng! 不太对! Bù tài duì!, Put-thài-tuỳ!, Bù-tài-tuỳ!</p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0;">Bạn chọn: <b style="font-size:2.2em;color:orange;">${escapeHtmlText(pickedWord)}</b></p>
              <p style="margin:5px 0;">Đáp án đúng: <b style="font-size:2.2em;color:limegreen;">${escapeHtmlText(item.word)}</b>
                <span style="color:cyan;">(${escapeHtmlText(item.pronounce || "")})</span>
              </p>
              <p style="margin:5px 0;">Nghĩa: <b>${escapeHtmlText(item.meaning || "")}</b></p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:5px 0; font-size:1.1em; text-align:left;">
                <b>Usage Note:</b> ${escapeHtmlText(item[fieldKey])}
              </p>
              <hr style="opacity:0.3; margin:10px 0;">
              <p style="margin:8px 0;font-size:1.3em;color:orange;">(Hãy bấm lại vào từ đúng trên thẻ nhé!)</p>
              <hr style="opacity:0.3; margin:10px 0;">
            </div>
          `;

          showAlertBox(content, item);
          applyUsageNoteAlertBoxEffect();
          currentItem = { ...item, resultType: "quiz_wrong", wrongChoice: pickedWord };
          speakWrongMessage();
        }
      });
    });

    container.appendChild(card);
  });

  triggerScrollToGame(container);
}
window.startUsageNoteVi = startUsageNoteVi;
