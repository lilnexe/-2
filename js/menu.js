/* Главное меню и «игра один раз в день» */
(function setupGameDone() {
  let wins = {};
  try { wins = JSON.parse(store("kat_wins") || "{}"); } catch (e) {}
  if (store("kat_game") !== TODAY_KEY && !wins[TODAY_KEY]) return;
  mazeWon = true; stopTimers(); photoUnlocked = true;
  [document.querySelector(".maze-hud"), mazeGrid, dpadEl, skipBtn, mazeLegend, document.getElementById("altGame")]
    .forEach(n => { if (n) n.style.display = "none"; });
  document.querySelector(".maze-title").textContent = "✅ Игра на сегодня пройдена";
  document.querySelector("#mazeWin div").textContent = "Завтра будет новая 🤍";
  mazeWinEl.classList.add("show");
})();

(function setupMenu() {
  const grid = document.getElementById("menuGrid");
  const ITEMS = [
    [0, "💌", "Послание дня"], [9, "🌟", "Какое ты эмодзи по вайбу?"], [7, "🎁", "Сундук"], [1, "🐗", "Игра дня"], [2, "📸", "Наши фото"],
    [3, "🎡", "Чем заняться"], [4, "💝", "Хочу сейчас"], [5, "🌠", "Сделаем вместе"], [6, "🎯", "Наши цели"]
  ];
  function render() {
    grid.textContent = "";
    ITEMS.forEach(([page, icon, title]) => {
      const b = document.createElement("button");
      const i = document.createElement("span"), mark = document.createElement("b");
      const locked = page === 2 && !photoUnlocked;
      i.textContent = locked ? "🔒" : icon;
      if (page === 1 && photoUnlocked) mark.textContent = "✓";
      if (page === 7) mark.textContent = chestOpenedToday() ? "✓" : "новое!";
      b.append(i, locked ? "Фото: сначала игра" : title, mark);
      b.onclick = () => goToSlide(locked ? 1 : page);
      grid.appendChild(b);
    });
  }
  document.addEventListener("slidechange", e => { if (e.detail === MENU) render(); });
  render();
})();
