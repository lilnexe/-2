/* Лабиринт и игры дня */

/* ===================== ИГРА «КАБАНЬЕЗЕ» ===================== */
function mazeTheme() {
  const { y, m, d } = TODAY, wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (m === 5 && d === 8) return { item: "🎁", goal: "🎂", bad: "🎈", title: "🐗 Кабаньеза спешит на твой день рождения!", win: "Ура! Кабаньеза успел с тортом! 🐗🎂" };
  if (d === 25) return { item: "🌹", goal: "💝", bad: "🌵", title: "🐗 Кабаньеза несёт тебе цветы!", win: "Ура! Цветы доставлены! 🐗💝" };
  if ((m === 12 && d >= 20) || (m === 1 && d <= 8)) return { item: "🍊", goal: "🎄", bad: "⛄", title: "🐗 Помоги Кабаньезе донести мандарины до ёлки!", win: "Ура! Мандарины под ёлкой! 🐗🎄" };
  if (wd === 0 || wd === 6) return { item: "🍓", goal: "🍰", bad: "🐝", title: "🐗 Выходные! Кабаньеза идёт за тортиком", win: "Ура! Тортик у Кабаньезы! 🐗🍰" };
  return { item: "🍅", goal: "🍝", bad: "🌶️", title: "🐗 Помоги Кабаньезе добраться до 🍝!", win: "Ура! Кабаньезе сыт и доволен! 🐗🍝" };
}
const TH = mazeTheme();
document.querySelector(".maze-title").textContent = TH.title;
document.querySelector("#mazeWin div").textContent = TH.win;
const SIZE = 11;
const pasta = { x: 10, y: 10 };
const mazeGrid = document.getElementById("mazeGrid");
const mazeWinEl = document.getElementById("mazeWin");
const giftBtn = document.getElementById("giftBtn");
const ingredientsHud = document.getElementById("ingredientsHud");
const timerHud = document.getElementById("timerHud");
const movesHud = document.getElementById("movesHud");
const mazeLegend = document.getElementById("mazeLegend");
const dpadEl = document.getElementById("dpad");
const skipBtn = document.getElementById("skipBtn");
function bfsDist(grid, sx, sy) {
  const dist = Array.from({ length: SIZE }, () => Array(SIZE).fill(-1));
  dist[sy][sx] = 0;
  const q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift();
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && grid[ny][nx] === 0 && dist[ny][nx] < 0) {
        dist[ny][nx] = dist[y][x] + 1; q.push([nx, ny]);
      }
    });
  }
  return dist;
}

function buildLevel(seed) {
  const rnd = mulberry32(seed);
  const g = Array.from({ length: SIZE }, () => Array(SIZE).fill(1));
  const vis = new Set(["0,0"]); g[0][0] = 0;
  const stack = [[0, 0]];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = [[2,0],[-2,0],[0,2],[0,-2]].map(([dx, dy]) => [x + dx, y + dy, dx, dy])
      .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE && !vis.has(nx + "," + ny));
    if (!nb.length) { stack.pop(); continue; }
    const [nx, ny, dx, dy] = nb[Math.floor(rnd() * nb.length)];
    g[y + dy / 2][x + dx / 2] = 0; g[ny][nx] = 0;
    vis.add(nx + "," + ny); stack.push([nx, ny]);
  }
  const walls = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    if (g[y][x] === 1 && ((x % 2 === 1 && y % 2 === 0) || (x % 2 === 0 && y % 2 === 1))) walls.push([x, y]);
  }
  shuffle(walls, rnd).slice(0, 16).forEach(([x, y]) => { g[y][x] = 0; });

  const dist = bfsDist(g, 0, 0);
  const cells = [];
  for (let y = 0; y < SIZE; y += 2) for (let x = 0; x < SIZE; x += 2) {
    if ((x || y) && !(x === pasta.x && y === pasta.y) && dist[y][x] >= 8) cells.push({ x, y });
  }
  shuffle(cells, rnd);
  const toms = [];
  for (const c of cells) {
    if (toms.length === 3) break;
    if (toms.every(t => Math.abs(t.x - c.x) + Math.abs(t.y - c.y) >= 6)) toms.push(c);
  }
  for (const c of cells) { if (toms.length === 3) break; if (!toms.includes(c)) toms.push(c); }

  const runs = [];
  const addRun = (cellsRun) => {
    for (let i = 0; i + 2 < cellsRun.length; i++) {
      const seg = cellsRun.slice(i, Math.min(i + 5, cellsRun.length));
      if (seg.length >= 3 && seg.every(c => dist[c.y][c.x] >= 8 && !(Math.abs(c.x - pasta.x) + Math.abs(c.y - pasta.y) <= 2))) { runs.push(seg); break; }
    }
  };
  for (let y = 0; y < SIZE; y++) {
    let cur = [];
    for (let x = 0; x <= SIZE; x++) {
      if (x < SIZE && g[y][x] === 0) cur.push({ x, y }); else { if (cur.length >= 3) addRun(cur); cur = []; }
    }
  }
  for (let x = 0; x < SIZE; x++) {
    let cur = [];
    for (let y = 0; y <= SIZE; y++) {
      if (y < SIZE && g[y][x] === 0) cur.push({ x, y }); else { if (cur.length >= 3) addRun(cur); cur = []; }
    }
  }
  shuffle(runs, rnd);
  const chosen = [];
  for (const r of runs) {
    if (chosen.length === 2) break;
    const a = r[0];
    if (chosen.every(c => Math.abs(c[0].x - a.x) + Math.abs(c[0].y - a.y) >= 5)) chosen.push(r);
  }
  const peppers = chosen.map(r => {
    const horiz = r[0].y === r[1].y;
    return { x: r[0].x, y: r[0].y, dx: horiz ? 1 : 0, dy: horiz ? 0 : 1,
      minX: Math.min(r[0].x, r[r.length - 1].x), maxX: Math.max(r[0].x, r[r.length - 1].x),
      minY: Math.min(r[0].y, r[r.length - 1].y), maxY: Math.max(r[0].y, r[r.length - 1].y),
      sx: r[0].x, sy: r[0].y, sdx: horiz ? 1 : 0, sdy: horiz ? 0 : 1 };
  });
  return { grid: g, tomatoes: toms, peppers };
}

const level = buildLevel(TODAY.y * 10000 + TODAY.m * 100 + TODAY.d);
const maze = level.grid;

let kab, tomatoes, peppers, collectedCount, movesCount, timeLeft;
let mazeTimer = null, pepperTimer = null, mazeStarted = false, mazeWon = false;
let explored = new Set(), invulnUntil = 0, failCount = 0;

const cellEls = [];
for (let i = 0; i < SIZE * SIZE; i++) { const c = document.createElement("div"); c.className = "cell fog"; mazeGrid.appendChild(c); cellEls.push(c); }

function revealAround(cx, cy) {
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (Math.abs(dx) + Math.abs(dy) <= 3) {
      const nx = cx + dx, ny = cy + dy;
      if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) explored.add(nx + "," + ny);
    }
  }
}

function getStreak() {
  let wins = {};
  try { wins = JSON.parse(store("kat_wins") || "{}"); } catch (e) {}
  let n = 0;
  const t = new Date(Date.UTC(TODAY.y, TODAY.m - 1, TODAY.d));
  if (!wins[TODAY_KEY]) t.setUTCDate(t.getUTCDate() - 1);
  while (wins[dateKey({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() })]) { n++; t.setUTCDate(t.getUTCDate() - 1); }
  return n;
}
function saveWin(sec, moves) {
  let wins = {};
  try { wins = JSON.parse(store("kat_wins") || "{}"); } catch (e) {}
  wins[TODAY_KEY] = { s: sec, m: moves };
  store("kat_wins", JSON.stringify(wins));
}

function updateHud() {
  ingredientsHud.textContent = `${TH.item} ${collectedCount}/3`;
  timerHud.textContent = `⏳ ${timeLeft}с`;
  movesHud.textContent = `👣 ${movesCount}`;
}

function idleLegend() {
  const st = getStreak();
  mazeLegend.textContent = `Собери 3 ${TH.item}, избегай ${TH.bad} и найди ${TH.goal} в тумане!` + (st ? ` 🔥 Серия: ${st} дн.` : "");
}

function stopTimers() { clearInterval(mazeTimer); clearInterval(pepperTimer); mazeTimer = pepperTimer = null; }

function resetAttempt(keepFog) {
  stopTimers();
  kab = { x: 0, y: 0 };
  tomatoes = level.tomatoes.map(t => ({ x: t.x, y: t.y, collected: false }));
  peppers = level.peppers.map(p => ({ ...p, x: p.sx, y: p.sy, dx: p.sdx, dy: p.sdy }));
  collectedCount = 0; movesCount = 0; timeLeft = CONFIG.TIME_LIMIT;
  mazeStarted = false; invulnUntil = 0;
  if (!keepFog) explored = new Set();
  revealAround(0, 0);
  timerHud.classList.remove("warning");
  idleLegend();
  updateHud(); renderMaze();
}

function startMaze() {
  if (mazeStarted || mazeWon) return;
  mazeStarted = true;
  mazeLegend.textContent = "Вперёд! Таймер пошёл ⏱️";
  mazeTimer = setInterval(() => {
    timeLeft--; updateHud();
    if (timeLeft <= 10) timerHud.classList.add("warning");
    if (timeLeft <= 0) {
      stopTimers();
      failCount++;
      mazeGrid.classList.add("shake");
      setTimeout(() => mazeGrid.classList.remove("shake"), 400);
      resetAttempt(true);
      mazeLegend.textContent = "⏰ Время вышло! Но карта запомнилась — пробуем ещё раз!";
      if (failCount >= 2) skipBtn.classList.add("show");
    }
  }, 1000);
  pepperTimer = setInterval(() => {
    peppers.forEach(p => {
      let nx = p.x + p.dx, ny = p.y + p.dy;
      if (nx < p.minX || nx > p.maxX || ny < p.minY || ny > p.maxY) {
        p.dx = -p.dx; p.dy = -p.dy; nx = p.x + p.dx; ny = p.y + p.dy;
      }
      p.x = nx; p.y = ny;
    });
    checkPepperHit(); renderMaze();
  }, CONFIG.PEPPER_MS);
}

function checkPepperHit() {
  if (Date.now() < invulnUntil || mazeWon) return;
  if (peppers.some(p => p.x === kab.x && p.y === kab.y)) {
    mazeGrid.classList.add("shake");
    setTimeout(() => mazeGrid.classList.remove("shake"), 350);
    kab = { x: 0, y: 0 };
    invulnUntil = Date.now() + CONFIG.INVULN_MS;
    setTimeout(renderMaze, CONFIG.INVULN_MS + 50);
    revealAround(0, 0); updateHud();
    mazeLegend.textContent = `Ой! ${TH.bad} отбросил Кабаньезе на старт (всё собранное осталось с тобой)!`;
    if (navigator.vibrate) navigator.vibrate(60);
  }
}

function renderMaze() {
  const inv = Date.now() < invulnUntil;
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const c = cellEls[y * SIZE + x];
    let cls = "cell", txt = "";
    const vis = explored.has(x + "," + y) || mazeWon;
    if (!vis) cls += " fog";
    else if (maze[y][x] === 1) cls += " wall";
    else if (kab.x === x && kab.y === y) { txt = "🐗"; if (inv) cls += " invuln"; }
    else if (!mazeWon && peppers.some(p => p.x === x && p.y === y)) txt = TH.bad;
    else if (tomatoes.some(t => !t.collected && t.x === x && t.y === y)) txt = TH.item;
    else if (pasta.x === x && pasta.y === y && !mazeWon) {
      if (collectedCount < 3) { cls += " locked-door"; txt = "🔒"; } else txt = TH.goal;
    }
    if (c.className !== cls) c.className = cls;
    if (c.textContent !== txt) c.textContent = txt;
  }
}

function unlockPhoto() { photoUnlocked = true; updateNav(); }

function winGame(auto) {
  mazeWon = true; stopTimers();
  dpadEl.style.display = "none";
  skipBtn.classList.remove("show");
  mazeWinEl.classList.add("show");
  unlockPhoto(); renderMaze();
  if (!auto) {
    const sec = CONFIG.TIME_LIMIT - timeLeft;
    saveWin(sec, movesCount);
    bestStreak();
    const st = getStreak();
    mazeLegend.textContent = `Победа за ${sec} сек и ${movesCount} шагов!` + (st > 1 ? ` 🔥 Серия: ${st} дн.` : "");
    spawnParticles(window.innerWidth / 2, window.innerHeight / 2, [TH.goal,"🐗","🎉","💖",TH.item]);
  }
}

function moveKabanyeze(dx, dy) {
  if (mazeWon || currentSlide !== 1) return;
  const nx = kab.x + dx, ny = kab.y + dy;
  if (nx < 0 || nx >= SIZE || ny < 0 || ny >= SIZE || maze[ny][nx] === 1) return;
  if (!mazeStarted) startMaze();
  kab = { x: nx, y: ny };
  movesCount++;
  revealAround(nx, ny);

  const tomato = tomatoes.find(t => !t.collected && t.x === nx && t.y === ny);
  if (tomato) {
    tomato.collected = true; collectedCount++;
    spawnParticles(window.innerWidth / 2, window.innerHeight / 2, [TH.item,"✨","🐗"]);
    mazeLegend.textContent = collectedCount === 3 ? `🎉 Всё собрано! Замок с ${TH.goal} снят!` : `Отлично! Собрано ${TH.item} ${collectedCount} из 3!`;
  }
  checkPepperHit();

  if (kab.x === pasta.x && kab.y === pasta.y) {
    if (collectedCount < 3) mazeLegend.textContent = `🔒 Нужны все 3 ${TH.item}! (Сейчас ${collectedCount}/3)`;
    else winGame(false);
  }
  updateHud(); renderMaze();
}

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
document.querySelectorAll("#dpad button").forEach((btn) => {
  let hold = null;
  const stop = () => { clearInterval(hold); hold = null; };
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const [dx, dy] = DIRS[btn.dataset.dir];
    moveKabanyeze(dx, dy);
    stop();
    hold = setInterval(() => moveKabanyeze(dx, dy), 170);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, stop));
  btn.addEventListener("contextmenu", e => e.preventDefault());
  if (!window.PointerEvent) btn.addEventListener("click", () => moveKabanyeze(...DIRS[btn.dataset.dir]));
});

document.addEventListener("keydown", (e) => {
  const k = e.key;
  if (extraEl.classList.contains("open") || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (currentSlide === 1) {
    const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
    if (map[k]) { e.preventDefault(); moveKabanyeze(...DIRS[map[k]]); }
  } else {
    if (k === "ArrowRight") goToSlide(currentSlide + 1);
    if (k === "ArrowLeft") goToSlide(currentSlide - 1);
  }
});

let tx = 0, ty = 0;
mazeGrid.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
mazeGrid.addEventListener("touchend", (e) => {
  const t = e.changedTouches[0];
  const dx = t.clientX - tx, dy = t.clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) moveKabanyeze(dx > 0 ? 1 : -1, 0); else moveKabanyeze(0, dy > 0 ? 1 : -1);
}, { passive: true });

document.getElementById("resetMazeBtn").addEventListener("click", () => { resetAttempt(true); });
skipBtn.addEventListener("click", () => { unlockPhoto(); skipBtn.classList.remove("show"); goToSlide(2); });
giftBtn.addEventListener("click", () => { goToSlide(2); spawnParticles(window.innerWidth / 2, window.innerHeight / 2, ["📸","💖","✨"]); });

resetAttempt(false);

/* ===================== УТРО И ВЕЧЕР (по Москве) ===================== */
const HOUR = new Date(Date.now() + 3 * 3600000).getUTCHours();
document.getElementById("greet").textContent =
  HOUR >= 5 && HOUR < 12 ? "Доброе утро ❤️" : (HOUR >= 21 || HOUR < 5) ? "Сладких снов ❤️" : "";

function altWin(text, title) {
  document.querySelector("#mazeWin div").textContent = title;
  mazeWinEl.classList.add("show");
  unlockPhoto();
  saveWin(0, 0); bestStreak();
  const st = getStreak();
  mazeLegend.textContent = text + (st > 1 ? ` 🔥 Серия: ${st} дн.` : "");
  spawnParticles(window.innerWidth / 2, window.innerHeight / 2, ["🎉","💖","📸","✨"]);
}

(function setupDayGame() {
  const wd = new Date(Date.UTC(TODAY.y, TODAY.m - 1, TODAY.d)).getUTCDay();
  // один случайный день в каждые две недели, отсчёт с 28 декабря 2026
  const fortnight = Math.floor((DAY_IDX - 361) / 14);
  const isQuizDay = fortnight >= 0 && DAY_IDX === 361 + fortnight * 14 + Math.floor(mulberry32(fortnight * 6151 + 29)() * 14);
  if (!isQuizDay && wd !== 3 && wd !== 5) return;
  mazeWon = true; stopTimers();
  [document.querySelector(".maze-hud"), mazeGrid, dpadEl, skipBtn].forEach(n => n.style.display = "none");
  const box = document.createElement("div"); box.id = "altGame";
  mazeWinEl.parentNode.insertBefore(box, mazeWinEl);
  mazeWinEl.parentNode.insertBefore(mazeLegend, mazeWinEl);
  const rnd = mulberry32(DAY_IDX * 31 + 7);
  const title = document.querySelector(".maze-title");
  const add = (tag, cls, text, parent) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; parent.appendChild(n); return n; };

  if (!isQuizDay && wd === 3) {
    title.textContent = "📸 Найди пару: наши фото";
    mazeLegend.textContent = "Открывай по две карточки";
    const photos = shuffle(DAILY_PHOTOS.map((_, i) => i), rnd).slice(0, 6);
    const grid = add("div", "pairs", "", box);
    let open = [], found = 0, busy = false;
    shuffle(photos.concat(photos), rnd).forEach(id => {
      const card = add("button", "", "💗", grid);
      card.dataset.id = id;
      card.onclick = () => {
        if (busy || card.firstElementChild) return;
        card.textContent = "";
        add("img", "", "", card).src = DAILY_PHOTOS[id];
        open.push(card);
        if (open.length < 2) return;
        const [a, b] = open; open = [];
        if (a.dataset.id === b.dataset.id) {
          if (++found === 6) altWin("Все пары найдены!", "Ты помнишь нас наизусть 📸");
        } else {
          busy = true;
          setTimeout(() => { a.textContent = b.textContent = "💗"; busy = false; }, 800);
        }
      };
    });
    return;
  }

  if (isQuizDay) {
    title.textContent = "🤔 Насколько ты меня знаешь?";
    const [question, right, wrong] = ABOUT_ME[fortnight % ABOUT_ME.length];
    add("div", "quote", question, box);
    const answers = add("div", "answers", "", box);
    mazeLegend.textContent = "Любой ответ засчитывается в серию 😌";
    shuffle(wrong.concat(right), rnd).forEach(option => {
      add("button", "", option, answers).onclick = () => {
        const ok = option === right;
        box.textContent = "";
        add("div", "quote", `${question}\n${right}`, box).style.whiteSpace = "pre-line";
        altWin(ok ? "Правильно! 🎯" : "Теперь будешь знать 😌", ok ? "Ты меня знаешь! ❤️" : "Не угадала, но серия сохранена 🤍");
      };
    });
    return;
  }

  title.textContent = "💬 Что было в чате?";
  const fmt = d => { const [day, m] = d.split(".").map(Number); return `${day} ${MONTHS_RU[m - 1]}`; };
  const list = shuffle(QUOTES.slice(), rnd).slice(0, 5);
  let i = 0, score = 0;
  function ask() {
    box.textContent = "";
    const [date, author, text] = list[i];
    add("div", "quote", `«${text}»`, box);
    const q = add("div", "", "Кто это написал?", box);
    const answers = add("div", "answers", "", box);
    mazeLegend.textContent = `Сообщение ${i + 1} из ${list.length}`;
    const choose = (options, right, next) => {
      answers.textContent = "";
      options.forEach(([label, value]) => {
        add("button", "", label, answers).onclick = () => {
          const ok = value === right;
          if (ok) score++;
          next(ok);
        };
      });
    };
    choose([["Ты", "her"], ["Он", "me"]], author, ok => {
      q.textContent = (ok ? "Верно! " : "Неа. ") + "А когда?";
      const others = shuffle([...new Set(QUOTES.map(x => x[0]))].filter(d => d !== date), rnd).slice(0, 2);
      choose(shuffle(others.concat(date), rnd).map(d => [fmt(d), d]), date, ok2 => {
        q.textContent = ok2 ? "Точно! 🎯" : `Это было ${fmt(date)}`;
        answers.textContent = "";
        add("button", "", "Дальше →", answers).onclick = () => {
          if (++i < list.length) return ask();
          box.textContent = "";
          altWin(`Твой счёт: ${score} из ${list.length * 2}`, "Архивариус нашей переписки 💬");
        };
      });
    });
  }
  ask();
})();


/* ===================== ПАСХАЛКИ: одна на каждые 3 дня, на случайной странице. 10 штук = купон на любой вопрос ===================== */
const EGG_GOAL = 10;
const EGG_WINDOW = Math.floor(DAY_IDX / 3);
function eggsFound() { try { return JSON.parse(store("kat_eggs") || "[]"); } catch (e) { return []; } }
function eggCoupons() { return Math.floor(eggsFound().length / EGG_GOAL) - (Number(store("kat_eggs_used")) || 0); }
(function hideEgg() {
  if (eggsFound().includes(EGG_WINDOW)) return;
  const rnd = mulberry32(EGG_WINDOW * 9973 + 5);
  const page = Math.floor(rnd() * 3);
  const spots = [
    [{ left: "0", top: "3%" }, { right: "0", top: "3%" }, { left: "0", top: "30%" }, { right: "0", top: "30%" }],
    [{ left: "0", bottom: "8%" }, { right: "0", bottom: "8%" }],
    [{ left: "0", top: "1%" }, { right: "0", top: "1%" }, { left: "0", bottom: "1%" }, { right: "0", bottom: "1%" }]
  ][page];
  const egg = document.createElement("button");
  egg.className = "egg";
  egg.textContent = ["🥚", "🍓", "🐾", "🌷", "⭐"][Math.floor(rnd() * 5)];
  egg.setAttribute("aria-label", "Пасхалка");
  Object.assign(egg.style, spots[Math.floor(rnd() * spots.length)]);
  slides[page].appendChild(egg);
  egg.onclick = (e) => {
    e.stopPropagation();
    const found = eggsFound();
    if (!found.includes(EGG_WINDOW)) found.push(EGG_WINDOW);
    store("kat_eggs", JSON.stringify(found));
    egg.remove();
    spawnParticles(e.clientX, e.clientY, ["✨", "🥚", "💖"]);
    const full = found.length % EGG_GOAL === 0;
    const toast = document.createElement("div");
    toast.className = "egg-toast";
    toast.textContent = full
      ? "🎉 Все 10 пасхалок! Купон на любой вопрос ждёт в «Сюрпризы» → «Купон»"
      : `Пасхалка найдена! ${found.length % EGG_GOAL} из ${EGG_GOAL}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), full ? 5000 : 2200);
  };
})();
