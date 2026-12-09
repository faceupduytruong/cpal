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

const WRONG_ANSWER_SPEECH = "Not quite—that's not the right answer. Try picking another word!";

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
function syncLadybugAlertBoxes() {
  const shouldShow = isVnMeaningActive();
  ["messageBox", "alertBox"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("has-ladybug-glass", shouldShow);
  });
}

function showAlertBox(htmlContent, fallbackItem) {
  syncLadybugAlertBoxes();

  if (typeof showAlert === "function") {
    showAlert(htmlContent);
    syncLadybugAlertBoxes();
    return;
  }

  // Fallback nếu trang chưa có hàm showAlert()
  const box = document.getElementById("messageBox") || document.getElementById("alertBox");
  const overlay = document.getElementById("overlay");
  if (box) {
    box.classList.toggle("has-ladybug-glass", isVnMeaningActive());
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
      <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác!</p>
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
  showAlertBox(content, item);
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

// Chỉ gắn class con bọ cho card thuộc trò chơi Nghĩa tiếng Việt
function syncLadybugCards(root) {
  if (!isVnMeaningActive()) {
    syncLadybugAlertBoxes();
    return;
  }
  const scope = root || document.getElementById("game");
  if (!scope) return;
  const cards = scope.matches?.(".vn-meaning-card")
    ? [scope]
    : scope.querySelectorAll(".vn-meaning-card");
  cards.forEach((card) => {
    card.classList.add("has-ladybug-glass");
  });
  syncLadybugAlertBoxes();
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
          syncLadybugCards(node);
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
  const selected = shuffled.slice(0, 30);  // 20 câu trắc nghiệm

  const container = document.getElementById("game");
  container.style.paddingTop = "20px";
  container.dataset.activeGame = "vn-meaning";
  container.innerHTML = "";

  selected.forEach(item => {
    const card = document.createElement("div");
    card.className = "card vn-meaning-card has-ladybug-glass";

    card.innerHTML = `
      <p><b>${item.word}</b> (${item.type || ""})</p>
      <p><i>${item.example || ""}</i></p>
      <input type="text" class="quiz-input" placeholder="Nghĩa tiếng Việt ?">
      <button2 type="button">Check</button2>
    `;

    const inputEl = card.querySelector("input");
    const checkBtn = card.querySelector("button2");

    const runCheck = () => {
      const userValue = inputEl.value.trim();

      if (normalizeAnswer(userValue) === normalizeAnswer(item.meaning)) {
        const content = `
          <div style="text-align:center;">
            <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Chính xác!</p>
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

        showAlertBox(content, item);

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

        showAlertBox(content, item);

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

  syncLadybugCards(container);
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
      syncLadybugCards(gameEl);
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
let fillBlankObserver = null;
let fillBlankBoxObserver = null;

// =================================================================
// HỖ TRỢ TẠO NỀN 50 BÔNG TUYẾT + 50 VÒNG TRÒN (MỖI KIỂU LẶP 3 LẦN)
// =================================================================
function createSnowGlassSVG(cardWidth = 650, cardHeight = 260) {
  const w = Math.max(320, Math.round(cardWidth));
  const h = Math.max(220, Math.round(cardHeight));
  const ns = "http://www.w3.org/2000/svg";

  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "snow-glass-overlay");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("preserveAspectRatio", "none");

  const defs = document.createElementNS(ns, "defs");

  // --- 17 KIỂU BÔNG TUYẾT (gradient, mờ ảo, nhạt mờ, ánh nổi, bóng bẩy...) ---
  const snowStyleConfigs = [
    { id: "sn0",  stroke: "#ffffff", op: 0.92, sw: 2.1, type: 1, glow: true  }, // Ánh nổi sắc nét
    { id: "sn1",  stroke: "#f4fbff", op: 0.42, sw: 1.8, type: 2, glow: false }, // Nhạt mờ tinh thể
    { id: "sn2",  stroke: "#ffffff", op: 0.78, sw: 2.0, type: 3, glow: true  }, // Bóng bẩy sao tuyết
    { id: "sn3",  stroke: "#eaf6ff", op: 0.34, sw: 1.6, type: 4, glow: false }, // Mờ ảo bông 6 cánh
    { id: "sn4",  stroke: "#ffffff", op: 0.88, sw: 2.2, type: 5, glow: true  }, // Ánh nổi hoa tuyết
    { id: "sn5",  stroke: "#f0f9ff", op: 0.48, sw: 1.7, type: 6, glow: false }, // Gradient nhạt
    { id: "sn6",  stroke: "#ffffff", op: 0.84, sw: 1.9, type: 7, glow: true  }, // Bóng bẩy nhiều nhánh
    { id: "sn7",  stroke: "#e6f4ff", op: 0.30, sw: 1.5, type: 8, glow: false }, // Rất nhạt mờ
    { id: "sn8",  stroke: "#ffffff", op: 0.90, sw: 2.0, type: 9, glow: true  }, // Ánh nổi tròn đều
    { id: "sn9",  stroke: "#f8fcff", op: 0.54, sw: 1.8, type: 10, glow: false }, // Mờ ảo vừa
    { id: "sn10", stroke: "#ffffff", op: 0.82, sw: 2.1, type: 11, glow: true }, // Bóng bẩy viền sáng
    { id: "sn11", stroke: "#edf8ff", op: 0.38, sw: 1.6, type: 12, glow: false }, // Nhạt mờ tinh tế
    { id: "sn12", stroke: "#ffffff", op: 0.86, sw: 1.9, type: 13, glow: true }, // Ánh nổi cánh kép
    { id: "sn13", stroke: "#e8f5ff", op: 0.32, sw: 1.5, type: 14, glow: false }, // Mờ ảo sâu
    { id: "sn14", stroke: "#ffffff", op: 0.94, sw: 2.2, type: 15, glow: true }, // Bóng bẩy rực rỡ
    { id: "sn15", stroke: "#f5fbff", op: 0.50, sw: 1.7, type: 16, glow: false }, // Nhạt mờ dịu nhẹ
    { id: "sn16", stroke: "#ffffff", op: 0.80, sw: 1.9, type: 17, glow: true }  // Ánh nổi hoa băng
  ];

  // --- 17 KIỂU VÒNG TRÒN (gradient, mờ ảo, nhạt mờ, ánh nổi, bóng bẩy...) ---
  const circleStyleConfigs = [
    { id: "ci0",  mode: "bokeh-soft",  op: 0.45 }, // Mờ ảo tỏa đều
    { id: "ci1",  mode: "ring-glow",   op: 0.72 }, // Ánh nổi viền sáng
    { id: "ci2",  mode: "glossy-orb",  op: 0.82 }, // Bóng bẩy có điểm highlight
    { id: "ci3",  mode: "faint-mist",  op: 0.28 }, // Nhạt mờ sương tuyết
    { id: "ci4",  mode: "grad-halo",   op: 0.62 }, // Gradient vòng hào quang
    { id: "ci5",  mode: "double-ring", op: 0.68 }, // Ánh nổi vòng đôi
    { id: "ci6",  mode: "pearl-shine", op: 0.85 }, // Bóng bẩy ngọc trai
    { id: "ci7",  mode: "soft-blur",   op: 0.35 }, // Mờ ảo nhẹ
    { id: "ci8",  mode: "grad-core",   op: 0.65 }, // Gradient tâm sáng
    { id: "ci9",  mode: "faint-ring",  op: 0.32 }, // Nhạt mờ viền mỏng
    { id: "ci10", mode: "glow-orb",    op: 0.78 }, // Ánh nổi cầu sáng
    { id: "ci11", mode: "glossy-ring", op: 0.80 }, // Bóng bẩy viền bóng
    { id: "ci12", mode: "mist-orb",    op: 0.26 }, // Nhạt mờ sâu
    { id: "ci13", mode: "grad-frost",  op: 0.58 }, // Gradient băng giá
    { id: "ci14", mode: "spark-ring",  op: 0.86 }, // Bóng bẩy lấp lánh
    { id: "ci15", mode: "halo-soft",   op: 0.42 }, // Mờ ảo vòng rộng
    { id: "ci16", mode: "ice-glow",    op: 0.74 }  // Ánh nổi băng trắng
  ];

  // Tạo defs cho 17 kiểu bông tuyết
  snowStyleConfigs.forEach(cfg => {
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
      const dx = Math.cos(ang) * 14;
      const dy = Math.sin(ang) * 14;
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", (-dx).toFixed(2));
      line.setAttribute("y1", (-dy).toFixed(2));
      line.setAttribute("x2", dx.toFixed(2));
      line.setAttribute("y2", dy.toFixed(2));
      g.appendChild(line);

      const nx = Math.cos(ang) * 8;
      const ny = Math.sin(ang) * 8;
      const perpX = -Math.sin(ang) * 4.5;
      const perpY = Math.cos(ang) * 4.5;

      const b1 = document.createElementNS(ns, "line");
      b1.setAttribute("x1", nx.toFixed(2));
      b1.setAttribute("y1", ny.toFixed(2));
      b1.setAttribute("x2", (nx + Math.cos(ang - 0.65) * 5.2).toFixed(2));
      b1.setAttribute("y2", (ny + Math.sin(ang - 0.65) * 5.2).toFixed(2));
      g.appendChild(b1);

      const b2 = document.createElementNS(ns, "line");
      b2.setAttribute("x1", (-nx).toFixed(2));
      b2.setAttribute("y1", (-ny).toFixed(2));
      b2.setAttribute("x2", (-nx - Math.cos(ang - 0.65) * 5.2).toFixed(2));
      b2.setAttribute("y2", (-ny - Math.sin(ang - 0.65) * 5.2).toFixed(2));
      g.appendChild(b2);

      if (variant === 0 || variant === 2) {
        const dot = document.createElementNS(ns, "circle");
        dot.setAttribute("cx", dx.toFixed(2));
        dot.setAttribute("cy", dy.toFixed(2));
        dot.setAttribute("r", cfg.glow ? "1.8" : "1.3");
        dot.setAttribute("fill", cfg.stroke);
        dot.setAttribute("fill-opacity", cfg.op);
        g.appendChild(dot);
      }

      if (variant === 1 || variant === 3) {
        const tip = document.createElementNS(ns, "line");
        tip.setAttribute("x1", (nx + perpX * 0.5).toFixed(2));
        tip.setAttribute("y1", (ny + perpY * 0.5).toFixed(2));
        tip.setAttribute("x2", (nx + Math.cos(ang + 0.7) * 4.2).toFixed(2));
        tip.setAttribute("y2", (ny + Math.sin(ang + 0.7) * 4.2).toFixed(2));
        g.appendChild(tip);
      }
    }

    if (variant === 2 || variant === 3) {
      const hex = document.createElementNS(ns, "polygon");
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const ka = (k * 60 * Math.PI) / 180;
        pts.push(`${(Math.cos(ka) * 5.5).toFixed(1)},${(Math.sin(ka) * 5.5).toFixed(1)}`);
      }
      hex.setAttribute("points", pts.join(" "));
      hex.setAttribute("stroke-width", "1.1");
      g.appendChild(hex);
    }

    defs.appendChild(g);
  });

  // Tạo defs cho 17 kiểu vòng tròn
  circleStyleConfigs.forEach(cfg => {
    const g = document.createElementNS(ns, "g");
    g.setAttribute("id", cfg.id);
    g.setAttribute("opacity", cfg.op);

    if (cfg.mode.includes("bokeh") || cfg.mode.includes("mist") || cfg.mode.includes("blur") || cfg.mode.includes("halo")) {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", "0");
      c.setAttribute("cy", "0");
      c.setAttribute("r", "16");
      c.setAttribute("fill", "#ffffff");
      c.setAttribute("fill-opacity", "0.24");
      c.setAttribute("stroke", "#ffffff");
      c.setAttribute("stroke-width", "1");
      c.setAttribute("stroke-opacity", "0.45");
      g.appendChild(c);
    } else if (cfg.mode.includes("grad") || cfg.mode.includes("ice")) {
      const c1 = document.createElementNS(ns, "circle");
      c1.setAttribute("cx", "0");
      c1.setAttribute("cy", "0");
      c1.setAttribute("r", "16");
      c1.setAttribute("fill", "#ffffff");
      c1.setAttribute("fill-opacity", "0.14");
      c1.setAttribute("stroke", "#ffffff");
      c1.setAttribute("stroke-width", "1.6");
      c1.setAttribute("stroke-opacity", "0.75");
      g.appendChild(c1);

      const c2 = document.createElementNS(ns, "circle");
      c2.setAttribute("cx", "0");
      c2.setAttribute("cy", "0");
      c2.setAttribute("r", "9");
      c2.setAttribute("fill", "#ffffff");
      c2.setAttribute("fill-opacity", "0.22");
      g.appendChild(c2);
    } else if (cfg.mode.includes("glossy") || cfg.mode.includes("pearl") || cfg.mode.includes("spark")) {
      const base = document.createElementNS(ns, "circle");
      base.setAttribute("cx", "0");
      base.setAttribute("cy", "0");
      base.setAttribute("r", "16");
      base.setAttribute("fill", "#ffffff");
      base.setAttribute("fill-opacity", "0.22");
      base.setAttribute("stroke", "#ffffff");
      base.setAttribute("stroke-width", "1.5");
      base.setAttribute("stroke-opacity", "0.85");
      g.appendChild(base);

      const hi = document.createElementNS(ns, "circle");
      hi.setAttribute("cx", "-5");
      hi.setAttribute("cy", "-5");
      hi.setAttribute("r", "4.2");
      hi.setAttribute("fill", "#ffffff");
      hi.setAttribute("fill-opacity", "0.78");
      g.appendChild(hi);
    } else {
      const outer = document.createElementNS(ns, "circle");
      outer.setAttribute("cx", "0");
      outer.setAttribute("cy", "0");
      outer.setAttribute("r", "16");
      outer.setAttribute("fill", "none");
      outer.setAttribute("stroke", "#ffffff");
      outer.setAttribute("stroke-width", "1.8");
      g.appendChild(outer);

      const inner = document.createElementNS(ns, "circle");
      inner.setAttribute("cx", "0");
      inner.setAttribute("cy", "0");
      inner.setAttribute("r", "11");
      inner.setAttribute("fill", "#ffffff");
      inner.setAttribute("fill-opacity", "0.15");
      inner.setAttribute("stroke", "#ffffff");
      inner.setAttribute("stroke-width", "0.9");
      inner.setAttribute("stroke-opacity", "0.65");
      g.appendChild(inner);
    }

    defs.appendChild(g);
  });

  svg.appendChild(defs);

  const snowPool = [];
  snowStyleConfigs.forEach(cfg => {
    snowPool.push(cfg.id, cfg.id, cfg.id);
  });
  snowPool.pop();

  const circlePool = [];
  circleStyleConfigs.forEach(cfg => {
    circlePool.push(cfg.id, cfg.id, cfg.id);
  });
  circlePool.pop();

  const snowPoints = [
    [14, h - 12, 1.15, 10], [42, h - 18, 0.9, -15], [72, h - 10, 1.25, 22], [105, h - 24, 0.8, 8],
    [138, h - 14, 1.1, -20], [172, h - 28, 0.78, 14], [206, h - 12, 1.2, -8], [242, h - 22, 0.88, 25],
    [278, h - 14, 1.05, -14], [314, h - 26, 0.82, 12], [352, h - 12, 1.18, -24], [390, h - 20, 0.92, 16],
    [428, h - 14, 1.12, -10], [466, h - 26, 0.84, 19], [504, h - 12, 1.22, -18], [542, h - 22, 0.9, 11],
    [578, h - 14, 1.08, -22], [614, h - 25, 0.82, 15], [w - 16, h - 12, 1.2, -12], [w - 46, h - 18, 0.92, 20],
    [12, 14, 1.2, 15], [34, 34, 0.9, -12], [10, 62, 1.08, 25], [44, 78, 0.78, -18],
    [14, 105, 1.15, 10], [48, 125, 0.82, -22], [12, 152, 1.1, 18], [42, 175, 0.85, -10],
    [14, 202, 1.18, 22], [46, 225, 0.8, -16], [18, h - 42, 0.95, 14],
    [w - 12, 14, 1.2, -15], [w - 34, 34, 0.9, 12], [w - 10, 62, 1.08, -25], [w - 44, 78, 0.78, 18],
    [w - 14, 105, 1.15, -10], [w - 48, 125, 0.82, 22], [w - 12, 152, 1.1, -18], [w - 42, 175, 0.85, 10],
    [w - 14, 202, 1.18, -22], [w - 46, 225, 0.8, 16], [w - 20, h - 42, 0.95, -14],
    [72, 14, 0.95, 12], [155, 12, 0.82, -15], [275, 12, 0.78, 18],
    [w - 72, 14, 0.95, -12], [w - 155, 12, 0.82, 15], [w - 275, 12, 0.78, -18], [w * 0.5, 10, 0.75, 8],
    [w * 0.25, h - 16, 0.95, 14]
  ];

  const circlePoints = [
    [24, h - 22, 1.15], [58, h - 12, 0.72], [92, h - 28, 0.95], [126, h - 14, 0.68],
    [160, h - 24, 1.1], [195, h - 12, 0.76], [230, h - 26, 0.92], [266, h - 14, 0.7],
    [302, h - 22, 1.05], [338, h - 12, 0.74], [375, h - 26, 0.98], [412, h - 14, 0.68],
    [450, h - 24, 1.12], [488, h - 12, 0.75], [526, h - 26, 0.94], [564, h - 14, 0.72],
    [602, h - 22, 1.05], [w - 24, h - 22, 1.15], [w - 58, h - 12, 0.74], [w - 94, h - 26, 0.96],
    [22, 22, 1.12], [54, 48, 0.72], [18, 84, 0.96], [52, 108, 0.66],
    [20, 136, 1.05], [56, 162, 0.72], [20, 188, 0.98], [54, 214, 0.68],
    [24, h - 54, 0.85], [58, h - 42, 0.65],
    [w - 22, 22, 1.12], [w - 54, 48, 0.72], [w - 18, 84, 0.96], [w - 52, 108, 0.66],
    [w - 20, 136, 1.05], [w - 56, 162, 0.72], [w - 20, 188, 0.98], [w - 54, 214, 0.68],
    [w - 24, h - 54, 0.85], [w - 58, h - 42, 0.65],
    [96, 18, 0.88], [136, 10, 0.62], [220, 14, 0.75], [330, 12, 0.64],
    [w * 0.5, 14, 0.7], [w - 96, 18, 0.88], [w - 136, 10, 0.62], [w - 220, 14, 0.75],
    [w - 330, 12, 0.64], [w * 0.38, 10, 0.58]
  ];

  circlePoints.slice(0, 50).forEach(([cx, cy, sc], idx) => {
    const useEl = document.createElementNS(ns, "use");
    useEl.setAttribute("href", `#${circlePool[idx]}`);
    useEl.setAttribute("transform", `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) scale(${sc})`);
    svg.appendChild(useEl);
  });

  snowPoints.slice(0, 50).forEach(([sx, sy, sc, rot], idx) => {
    const useEl = document.createElementNS(ns, "use");
    useEl.setAttribute("href", `#${snowPool[idx]}`);
    useEl.setAttribute("transform", `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${rot}) scale(${sc})`);
    svg.appendChild(useEl);
  });

  return svg;
}

// Kiểm tra xem hiện tại có đang ở đúng Trò chơi 3 (Điền chỗ trống) không
function isFillBlankActive() {
  const gameEl = document.getElementById("game");
  if (!gameEl) return false;
  return (
    gameEl.dataset.activeGame === "fill-blank" &&
    gameEl.querySelector(".card.has-snow-glass") !== null
  );
}

// Gắn hoặc gỡ SVG tuyết + vòng tròn trên #messageBox và #alertBox theo trạng thái Trò chơi 3
function syncSnowAlertBoxes() {
  const active = isFillBlankActive();
  ["messageBox", "alertBox"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const existingSvg = el.querySelector(":scope > .snow-glass-overlay");
    if (!active) {
      el.classList.remove("has-snow-glass");
      if (existingSvg) existingSvg.remove();
      return;
    }

    el.classList.add("has-snow-glass");
    const rect = el.getBoundingClientRect();
    const w = Math.round(rect.width) || (id === "alertBox" ? 1100 : 1250);
    const h = Math.round(rect.height) || (id === "alertBox" ? 600 : 585);

    if (!existingSvg) {
      el.prepend(createSnowGlassSVG(w, h));
    } else if (existingSvg.getAttribute("viewBox") !== `0 0 ${w} ${h}`) {
      existingSvg.remove();
      el.prepend(createSnowGlassSVG(w, h));
    }
  });
}

// Theo dõi khi #messageBox hoặc #alertBox hiển thị/đổi class để đồng bộ tuyết + vòng tròn
function attachFillBlankBoxObserver() {
  if (fillBlankBoxObserver) {
    fillBlankBoxObserver.disconnect();
    fillBlankBoxObserver = null;
  }

  fillBlankBoxObserver = new MutationObserver(() => {
    syncSnowAlertBoxes();
  });

  ["messageBox", "alertBox"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      fillBlankBoxObserver.observe(el, {
        attributes: true,
        attributeFilter: ["style", "class"]
      });
    }
  });
}

// Theo dõi #game; nếu người dùng bấm sang trò chơi khác thì gỡ ngay hiệu ứng tuyết ở hộp thoại
function attachFillBlankGameObserver(container) {
  if (fillBlankObserver) {
    fillBlankObserver.disconnect();
    fillBlankObserver = null;
  }
  if (!container) return;

  fillBlankObserver = new MutationObserver(() => {
    if (!isFillBlankActive()) {
      container.dataset.activeGame = "";
      syncSnowAlertBoxes();
      fillBlankObserver.disconnect();
      fillBlankObserver = null;
    }
  });

  fillBlankObserver.observe(container, {
    childList: true,
    subtree: true
  });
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

  const shuffled = [...validWords].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, Math.min(30, shuffled.length));

  const container = document.getElementById("game");
  if (!container) return;

  container.dataset.activeGame = "fill-blank";
  container.innerHTML = "";
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  selected.forEach(item => {
    const sentenceWithBlank = item.example.replace(item.word, "_____");
    const card = document.createElement("div");
    card.className = "card has-snow-glass";
    card.innerHTML = `
      <p class="sentence">${sentenceWithBlank}</p>
      <input type="text" class="quiz-input" placeholder="Điền từ tiếng Trung">
      <button2 type="button">Check</button2>
    `;

    const cardWidth = card.getBoundingClientRect().width || 650;
    const cardHeight = card.getBoundingClientRect().height || 260;
    card.prepend(createSnowGlassSVG(cardWidth, cardHeight));

    const input = card.querySelector("input");
    const btn = card.querySelector("button2");
    const sentenceEl = card.querySelector(".sentence");

    btn.onclick = () => {
      if (input.value.trim().toLowerCase() === String(item.word).trim().toLowerCase()) {
        if (typeof showCustomAlert === "function") {
          showCustomAlert(item);
        } else {
          showMessage(item);
        }
        setTimeout(syncSnowAlertBoxes, 0);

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
            <p style="margin:5px 0;">Đáp án đúng: <b>${item.word}</b></p>
          </div>
        `;
        showAlertBox(content, item);
        setTimeout(syncSnowAlertBoxes, 0);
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

    container.appendChild(card);
  });

  syncSnowAlertBoxes();
  attachFillBlankGameObserver(container);
  attachFillBlankBoxObserver();

  const rect = container.getBoundingClientRect();
  const targetY = rect.top + window.scrollY;
  window.scrollTo({ top: targetY, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", () => {
  attachFillBlankBoxObserver();
  const gameEl = document.getElementById("game");
  if (gameEl) {
    if (isFillBlankActive()) {
      attachFillBlankGameObserver(gameEl);
      syncSnowAlertBoxes();
    } else {
      syncSnowAlertBoxes();
    }
  }

  document.addEventListener("click", () => {
    setTimeout(syncSnowAlertBoxes, 0);
  });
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
      <div class="card sq-card" style="width:min(1080px, 92vw); margin:0 auto;">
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
  `;

  scrollSpeedQuizIntoView(container.querySelector(".sq-card"));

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

function speakHangmanAnswer(item, fallbackText) {
  const textToSpeak = (item && item.example) ? item.example : fallbackText;
  if (!textToSpeak) return false;

  if (typeof speakResult === "function" && item) {
    speakResult(item);
    return true;
  }

  if (typeof speakText === "function") {
    speakText(textToSpeak, "en");
    return true;
  }

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    const voices = speechSynthesis.getVoices();
    const enVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en"));
    utter.lang = enVoice ? enVoice.lang : "en-US";
    if (enVoice) utter.voice = enVoice;
    utter.rate = 0.95;
    speechSynthesis.speak(utter);
    return true;
  }

  return false;
}

function startHangman(item) {
  const container = document.getElementById("game");
  if (!container) return;

  if (!item) {
    const validWords = (typeof words !== "undefined" ? words : []).filter(
      w => w && w.word && w.meaning
    );
    if (validWords.length === 0) {
      container.innerHTML = `<div class="card hangman-card"><p class="hangman-meaning">Chưa có dữ liệu  (words) để chơi Hangman.</p></div>`;
      return;
    }
    item = validWords[Math.floor(Math.random() * validWords.length)];
  }

  const targetWord = String(item.word);
  let hiddenArr = Array.from(targetWord).map(ch => (ch === " " ? " " : "_"));
  let lives = 6;
  const guessedLetters = new Set();

  container.innerHTML = `
    <div class="card hangman-card">
      <img src="${HM_TOP_LEFT_IMG}" alt="Hangman Top Left" class="hm-corner hm-corner-left" />
      <img src="${HM_TOP_RIGHT_IMG}" alt="Hangman Top Right" class="hm-corner hm-corner-right" />
      <img src="${HM_CORNER_BOTTOM_LEFT_IMG}" alt="Hangman Bottom Left Corner" class="hm-corner hm-corner-bottom-left" />
      <img src="${HM_CORNER_BOTTOM_RIGHT_IMG}" alt="Hangman Bottom Right Corner" class="hm-corner hm-corner-bottom-right" />
      <h2 class="hangman-title">Hangman (Letter #${hangmanRound})</h2>
      <p class="hangman-meaning">Nghĩa: <b>${item.meaning}</b></p>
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
  `;

  if (typeof scrollGameIntoFullView === "function") {
    scrollGameIntoFullView(container.querySelector(".hangman-card"));
  }

  const letterInput = document.getElementById("letter");
  const guessBtn = document.getElementById("guess");
  const hiddenEl = document.getElementById("hidden");
  const livesEl = document.getElementById("lives");
  const controlsEl = document.getElementById("hangman-controls");

  letterInput.focus();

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

    if (guessedLetters.has(raw)) {
      alert(`⚠️ Bạn đã đoán chữ "${raw.toUpperCase()}" rồi!`);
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

    if (currentHidden.toLowerCase() === targetWord.toLowerCase()) {
      guessBtn.disabled = true;
      letterInput.disabled = true;

      if (typeof addPoint === "function") {
        addPoint(`hangman-r${hangmanRound}-${targetWord}`);
      }

      const wordText = item.word || "";
      const meaningText = item.meaning || "(chưa có nghĩa)";
      const exampleText = item.example || "(chưa có câu ví dụ)";
      const exampleTranslationText = item.exampleTranslation || item.translation || "(chưa có dịch câu ví dụ)";

      if (typeof currentItem !== "undefined") {
        currentItem = { ...item, resultType: "correct" };
      }

      if (typeof showAlert === "function") {
        showAlert(`
          <div style="text-align:center;">
            <p style="margin:5px 0;color:lime;font-size:1.5em;">✅ Bạn thắng! (+1 điểm)</p>
            <p style="margin:8px 0;">Từ: <b style="color:orange;font-size:3em;">${wordText}</b></p>
            <p style="font-size:2em;color:cyan;"><b style="color:cyan;">(${item.pronounce || "chưa có pronounce"})</b></p>
            <p style="margin:6px 0;;">Nghĩa: <b>${meaningText}</b></p>
            <p style="margin:8px 0;">Câu ví dụ: <b style="font-size:3em;">${exampleText}</b></p>
            <p style="font-size:2em;color:cyan;"><b style="color:cyan;">(${item.examplePronounce || "chưa có pronounce"})</b></p>
            <p style="margin:6px 0;">Dịch câu ví dụ: <b>${exampleTranslationText}</b></p>
          </div>
        `);
      } else {
        alert(
          `✅ Bạn thắng! (+1 điểm)\n` +
          `Từ (word): ${wordText}\n` +
          `Nghĩa (meaning): ${meaningText}\n` +
          `Câu ví dụ (example): ${exampleText}\n` +
          `Dịch câu ví dụ (exampleTranslation): ${exampleTranslationText}`
        );
      }

      speakHangmanAnswer(item, targetWord);

      setTimeout(() => {
        goToNextWord();
      }, 1500);
    } else if (lives <= 0) {
      hiddenEl.textContent = targetChars.join(" ");
      alert("❌ Thua! Từ đúng là: " + targetWord);
      showNextButton();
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
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(triggerScroll, 60);
    setTimeout(triggerScroll, 220);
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
      <div class="card sb-card" style="width:min(1080px, 92vw); margin:0 auto;">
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
  `;

  scrollSentenceBuilderIntoView(container.querySelector(".sb-card"));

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
          <p class="mc-subtitle">Chưa có từ vựng để chơi Memory Cards.</p>
        </div>
      </div>
    `;
    scrollMemoryCardsIntoView(container.querySelector(".mc-card"));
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
        <h2 class="mc-title">Memory Cards</h2>
        <p class="mc-subtitle">Lượt #${memoryRound} — Ghép ${selectedPairs.length} cặp từ & nghĩa</p>
        <div id="memory-board" class="memory-board"></div>
      </div>
    </div>
  `;

  const mcCard = container.querySelector(".mc-card");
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
      resultEl.innerHTML = `<span style="color:#d32f2f;">❌ Nghĩa chưa đúng! Thử lại hoặc bấm Gợi ý nhé!</span>`;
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

      resultEl.innerHTML = `<span style="color:#2e7d32;">✅ Chính xác hoàn toàn! Từ: <b>${item.word}</b> — Nghĩa: <b>${item.meaning}</b></span>`;

      if (typeof addPoint === "function") {
        addPoint(item.word);
      }

      alert("✅ Chính xác! 正确! Zhèngquè!, Châng-chuyê!, Châng-chuyè!\nTừ: " + item.word + "\nNghĩa: " + item.meaning);

      setTimeout(() => {
        startListeningQuiz();
      }, 650);
    } else {
      resultEl.innerHTML = `<span style="color:#d32f2f;">❌ Từ tiếng Anh chưa đúng! Nghe lại và thử lại nhé!</span>`;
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
// 11. TRÒ CHƠI 11: CATERGORY SORT (PHÂN LOẠI TỪ)
// ================================================
function normalizeCategoryType(rawType) {
  const t = String(rawType || "").trim().toLowerCase();
  if (t === "noun" || t === "n" || t === "danh từ") return "noun";
  if (t === "verb" || t === "v" || t === "động từ") return "verb";
  if (t === "adj" || t === "adjective" || t === "a" || t === "tính từ") return "adj";
  return "";
}

function speakCategoryWord(word) {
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

function scrollCategorySortIntoView(targetEl) {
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

function startCategorySort() {
  const rawWords = typeof words !== "undefined" ? words : [];
  const validWords = rawWords.filter(
    item => item && item.word && item.type && item.meaning && normalizeCategoryType(item.type)
  );

  if (validWords.length === 0) {
    alert("⚠️ Không có đủ dữ liệu từ vựng (word, type, meaning) để chơi Category Sort!");
    return;
  }

  const targetTotal = 20;
  const batchSize = 4;

  // Tạo danh sách 20 từ (lặp lại pool nếu kho từ có ít hơn 20 từ)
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

  const container = document.getElementById("game");
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="cs-wrapper">
      <div class="card cs-card">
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
            <div id="nounBox" class="dropBox"></div>
          </div>
          <div class="cs-column">
            <h3 class="cs-col-title">Verb</h3>
            <div id="verbBox" class="dropBox"></div>
          </div>
          <div class="cs-column">
            <h3 class="cs-col-title">Adjective</h3>
            <div id="adjBox" class="dropBox"></div>
          </div>
        </div>
        <div class="cs-footer">
          <span class="cs-status">Hoàn thành đủ ${targetTotal} từ để nhận +1 điểm tổng</span>
          <button type="button" id="cs-next-btn" class="cs-next-btn">Next ➡️</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("cs-next-btn").onclick = () => {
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
        meaning: item.meaning
      };

      const wordEl = document.createElement("div");
      wordEl.className = "cs-word-chip";
      wordEl.draggable = true;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = item.word;

      const speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.className = "cs-mini-speak";
      speakBtn.textContent = "🔊";
      speakBtn.title = "Nghe phát âm";
      speakBtn.onclick = (e) => {
        e.stopPropagation();
        speakCategoryWord(item.word);
      };

      wordEl.appendChild(labelSpan);
      wordEl.appendChild(speakBtn);

      const chipEntry = { payload: chipPayload, element: wordEl };

      wordEl.ondragstart = e => {
        selectedChipObj = chipEntry;
        e.dataTransfer.setData("text/plain", JSON.stringify(chipPayload));
      };

      wordEl.onclick = () => {
        const isAlreadySelected = wordEl.classList.contains("selected");
        clearChipSelection();
        if (!isAlreadySelected) {
          wordEl.classList.add("selected");
          selectedChipObj = chipEntry;
        }
      };

      wordListEl.appendChild(wordEl);
    });
  }

  function evaluateDrop(data, box, targetType, matchedEntry) {
    if (!data || !data.word) return;

    if (data.type === targetType) {
      const el = document.createElement("div");
      el.className = "cs-dropped-item";
      el.style.color = "#2e7d32";
      el.textContent = `${data.word} → ${data.meaning}`;
      box.appendChild(el);

      if (matchedEntry && matchedEntry.element && matchedEntry.element.parentNode) {
        matchedEntry.element.remove();
      }
      clearChipSelection();

      completedCount++;
      updateStatus();

      alert("✅ Đúng! " + data.word + " là từ duy nhất cần tìm kiếm");
      speakCategoryWord(data.word);

      if (completedCount >= targetTotal) {
        if (typeof addPoint === "function") {
          addPoint(`category-sort-completed-${Date.now()}`);
        }
        setTimeout(() => {
          alert(`🎉 Chúc mừng! Bạn đã hoàn thành đủ ${targetTotal}/${targetTotal} từ của Category Sort và được cộng +1 điểm vào điểm tổng!`);
          startCategorySort();
        }, 450);
        return;
      }

      // Khi hết 4 từ của đợt hiện tại thì tự động nạp 4 từ tiếp theo, giữ nguyên các từ đã đúng ở 3 cột
      if (wordListEl.children.length === 0) {
        batchStartIndex += batchSize;
        renderCurrentBatch();
      }
    } else {
      wrongCount++;
      updateStatus();
      clearChipSelection();

      alert("❌ Sai! 错误! Cuòwù!, Xo-u-ù!! " + data.word + " (" + data.meaning + ") không phải là từ duy nhất cần tìm trong danh sách");
    }
  }

  function setupDrop(boxId, type) {
    const box = document.getElementById(boxId);

    box.ondragover = e => {
      e.preventDefault();
      box.classList.add("drag-over");
    };

    box.ondragleave = () => {
      box.classList.remove("drag-over");
    };

    box.ondrop = e => {
      e.preventDefault();
      box.classList.remove("drag-over");

      let data = null;
      const rawText = e.dataTransfer.getData("text/plain");
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch (_) {
          data = null;
        }
      }

      let matchedEntry = null;
      if (selectedChipObj && selectedChipObj.payload && data && selectedChipObj.payload.word === data.word) {
        matchedEntry = selectedChipObj;
      }
      if (!data && selectedChipObj) {
        data = selectedChipObj.payload;
        matchedEntry = selectedChipObj;
      }

      evaluateDrop(data, box, type, matchedEntry);
    };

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
      <div class="card ws-card">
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
    const targetY = Math.max(0, rect.top + window.scrollY - 20);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  requestAnimationFrame(() => {
    setTimeout(runScroll, 50);
    setTimeout(runScroll, 220);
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
  container.style.setProperty("padding-top", "20px", "important");
  container.style.boxSizing = "border-box";

  container.innerHTML = `
    <div class="sb-bee-wrapper">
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
  `;

  scrollSpellingBeeIntoView(container.querySelector(".sb-bee-card"));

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
