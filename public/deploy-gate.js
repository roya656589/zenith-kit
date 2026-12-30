const CLEARED_KEY = "zenith-sudoku-cleared";
const NOTICE_ID = "sudoku-gate-notice";
const NOTICE_TEXT =
  "Contract deployment is locked until you finish a full Sudoku game, so play a full round on the Sudoku page and then come back here";

export function isSudokuGameCleared() {
  try {
    return localStorage.getItem(CLEARED_KEY) === "done";
  } catch {
    return false;
  }
}

export function consumeSudokuGameClearance() {
  try {
    localStorage.removeItem(CLEARED_KEY);
  } catch {
    return;
  }
}

export function markSudokuGameCleared() {
  try {
    localStorage.setItem(CLEARED_KEY, "done");
  } catch {
    return;
  }
  hideSudokuGateNotice();
}

export function hideSudokuGateNotice() {
  const existing = document.getElementById(NOTICE_ID);
  if (existing) existing.remove();
}

export function showSudokuGateNotice(text = NOTICE_TEXT) {
  if (!document.body) return;
  hideSudokuGateNotice();
  const panel = document.createElement("div");
  panel.id = NOTICE_ID;
  panel.setAttribute("role", "alert");
  panel.setAttribute("aria-live", "assertive");
  panel.style.cssText = [
    "position:fixed",
    "top:16px",
    "left:50%",
    "transform:translateX(-50%)",
    "z-index:2147483000",
    "width:min(92vw,34rem)",
    "display:flex",
    "align-items:flex-start",
    "gap:0.75rem",
    "padding:0.9rem 1rem",
    "border-radius:0.75rem",
    "border:1px solid rgba(180,83,9,0.45)",
    "border-left:5px solid #b45309",
    "background:#fffdf5",
    "color:#3f2d05",
    "box-shadow:0 12px 32px rgba(15,23,42,0.22)",
    "font-family:inherit",
    "font-size:0.9rem",
    "line-height:1.5",
  ].join(";");
  const message = document.createElement("p");
  message.style.cssText = "margin:0;flex:1 1 auto";
  message.textContent = text;
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss this message");
  close.textContent = "\u00d7";
  close.style.cssText = [
    "flex:0 0 auto",
    "border:0",
    "background:transparent",
    "color:inherit",
    "font-size:1.25rem",
    "line-height:1",
    "cursor:pointer",
    "padding:0 0.15rem",
  ].join(";");
  close.addEventListener("click", hideSudokuGateNotice);
  panel.append(message, close);
  document.body.appendChild(panel);
  window.setTimeout(hideSudokuGateNotice, 15000);
}

export function guardContractDeployment() {
  if (isSudokuGameCleared()) return true;
  showSudokuGateNotice();
  if (location.hash !== "#/" && location.hash !== "#" && location.hash !== "") {
    location.hash = "#/";
  }
  window.setTimeout(() => {
    const game = document.getElementById("play-game");
    if (game && typeof game.scrollIntoView === "function") {
      game.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, 400);
  return false;
}
