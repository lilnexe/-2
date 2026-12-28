/* Послание дня, цветок, переходы между страницами */

/* ===================== ВРЕМЯ (МСК) ===================== */
/* Просмотр любой даты: добавь к адресу ?date=2027-02-27. Ничего не сохраняется и не отправляется */
function previewParts() {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(new URLSearchParams(location.search).get("date") || "");
  if (!m) return null;
  const t = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
  if (t.getUTCMonth() !== m[2] - 1 || t.getUTCDate() !== +m[3]) return null;
  return { y: +m[1], m: +m[2], d: +m[3] };
}
const PREVIEW = previewParts();
const previewStore = {};
function mskParts() {
  if (PREVIEW) return PREVIEW;
  const t = new Date(Date.now() + 3 * 3600000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
function dayIndex(p) { return Math.floor((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(2026, 0, 1)) / 86400000); }
function dateKey(p) { return p.y + "-" + p.m + "-" + p.d; }
function store(k, v) {
  if (PREVIEW) { if (v === undefined && k in previewStore) return previewStore[k]; if (v !== undefined) { previewStore[k] = String(v); return null; } }
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
if (PREVIEW) {
  const note = document.createElement("div");
  note.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:999;background:#ffe08a;color:#2a1228;font-size:12px;text-align:center;padding:2px";
  note.textContent = "Просмотр даты: ничего не сохраняется и не отправляется";
  document.body.appendChild(note);
  document.body.style.paddingBottom = "20px";
}
const TODAY = mskParts();
const TODAY_KEY = dateKey(TODAY);
const DAY_IDX = Math.max(0, dayIndex(TODAY));

const MONTHS_RU = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
function pluralMonths(n) {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return "месяц";
  if (a >= 2 && a <= 4 && (b < 10 || b >= 20)) return "месяца";
  return "месяцев";
}

function getAnniversaryText(months) {
  if (ANNIVERSARY_MESSAGES[months]) return ANNIVERSARY_MESSAGES[months];
  return `💞 Уже ${months} ${pluralMonths(months)} вместе! Каждый месяц с тобой — это подарок. Спасибо за тепло, смех и нежность. Люблю тебя, Катя! ❤️`;
}

function getHolidayText(day, month) {
  if (CONFIG.HIS_BIRTHDAY && CONFIG.HIS_BIRTHDAY.d === day && CONFIG.HIS_BIRTHDAY.m === month) {
    return `🎁 Сегодня мой день рождения, но лучший подарок для меня — ты. Спасибо, что ты есть, Катюша! 💖`;
  }
  return HOLIDAY_MESSAGES[day + "-" + month] || null;
}

function getDailyMessage(idx) {
  const d = ((idx % 365) + 365) % 365;
  if (d % 5 === 0) {
    const j = d / 5;
    const pool = OPENERS.concat(JOKE_ONLY_OPENERS);
    return pool[(j + Math.floor(j / JOKING_CORES.length)) % pool.length] + JOKING_CORES[j % JOKING_CORES.length];
  }
  const n = d - Math.floor(d / 5) - 1;
  return OPENERS[n % OPENERS.length] + NORMAL_CORES[n % NORMAL_CORES.length];
}

function getTodayLoveData() {
  const { d: day, m: month, y: year } = TODAY;
  const dateLabel = `${day} ${MONTHS_RU[month - 1]} ${year}`;

  if (month === 5 && day === 8) {
    return { isSpecial: true, badge: `🎂 ${dateLabel} — День рождения Кати!`, tag: "Особое поздравление с Днём рождения 🎉", text: BIRTHDAY_MESSAGE };
  }

  if (day === 25) {
    const months = (year - CONFIG.START.y) * 12 + (month - CONFIG.START.m);
    if (months >= 0) {
      const tag = months === 0 ? "25 ноября — начало нашей истории ❤️"
        : months === 12 ? "Год вместе ❤️" : `${months} ${pluralMonths(months)} вместе ❤️`;
      let text = months === 0
        ? `💞 Сегодня особенный день — день, когда началась наша история! Люблю тебя, Катя! ❤️`
        : getAnniversaryText(months);
      const extra = getHolidayText(day, month);
      if (extra) text += "\n\n" + extra;
      return { isSpecial: true, badge: `💞 ${dateLabel} — Наша особая дата!`, tag, text };
    }
  }

  const h = getHolidayText(day, month);
  if (h) {
    return { isSpecial: true, badge: `🎉 ${dateLabel} — Сегодня праздник!`, tag: "Особенное праздничное послание ✨", text: h };
  }

  const block = Math.floor(DAY_IDX / 20);
  // в блоке 18 редкий день назначен вручную: 29 декабря 2026
  const rareDay = block === 18 ? DAY_IDX === 362 : DAY_IDX % 20 === Math.floor(mulberry32(block * 7919 + 13)() * 20);
  if (location.hash === "#rare" || rareDay) {
    return { isSpecial: false, isRare: true, badge: `🌸 ${dateLabel}`, tag: "✨ Редкое послание ✨", text: RARE_MESSAGES[block % RARE_MESSAGES.length] };
  }

  return { isSpecial: false, badge: `🌸 ${dateLabel}`, tag: "Послание на сегодня", text: getDailyMessage(DAY_IDX) };
}

/* ===================== ЗАПОЛНЕНИЕ КАРТОЧКИ ===================== */
const todayData = getTodayLoveData();
const dateBadge = document.getElementById("dateBadge");
const loveCard = document.getElementById("loveCard");
dateBadge.textContent = todayData.badge;
if (todayData.isSpecial) { dateBadge.classList.add("special"); loveCard.classList.add("special-card"); }
if (todayData.isRare) loveCard.classList.add("rare-card");
document.getElementById("loveCardTag").textContent = todayData.tag;
document.getElementById("loveCardText").textContent = todayData.text;

const momentImg = document.getElementById("momentImg");
momentImg.src = DAILY_PHOTOS[DAY_IDX % DAILY_PHOTOS.length];
document.getElementById("photoCaption").textContent = GIFT_CAPTIONS[DAY_IDX % GIFT_CAPTIONS.length];

window.addEventListener("load", () => setTimeout(() => document.getElementById("loader").classList.add("hidden"), 450));

/* ===================== ЦВЕТОК ===================== */
const isoScene = document.getElementById("isoScene");
const isoStage = document.getElementById("isoStage");
const hintText = document.getElementById("hintText");
const heartBtn = document.getElementById("heartBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const navStatus = document.getElementById("navStatus");
const outerPetals = [], innerPetals = [];

for (let i = 0; i < 8; i++) {
  const p = document.createElement("div"); p.className = "petal";
  p.dataset.angle = (360 / 8) * i; isoScene.appendChild(p); outerPetals.push(p);
}
for (let i = 0; i < 6; i++) {
  const p = document.createElement("div"); p.className = "petal petal-inner";
  p.dataset.angle = (360 / 6) * i + 25; isoScene.appendChild(p); innerPetals.push(p);
}
function setBloom(progress) {
  outerPetals.forEach(p => { p.style.transform = `rotateZ(${p.dataset.angle}deg) rotateX(${68 - progress * 56}deg) scale(${0.72 + progress * 0.34})`; });
  innerPetals.forEach(p => { p.style.transform = `rotateZ(${p.dataset.angle}deg) rotateX(${75 - progress * 48}deg) scale(${0.68 + progress * 0.32})`; });
}
setBloom(0);

function spawnParticles(x, y, emojis = ["🌸","💖","✨","💕"]) {
  for (let i = 0; i < 7; i++) {
    const el = document.createElement("div");
    el.className = "particle";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = `${x + (Math.random() - 0.5) * 90}px`;
    el.style.top = `${y + (Math.random() - 0.5) * 40}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }
}

const MAX_CLICKS = todayData.isSpecial ? 4 : 2;
let bloomClicks = 0, isBloomed = false;

function finishBloom(instant) {
  isBloomed = true;
  setBloom(1);
  isoStage.classList.add("bloomed");
  hintText.textContent = "Вот моё послание для тебя 💌";
  store("kat_bloom", TODAY_KEY);
  updateNav();
  const show = () => {
    loveCard.classList.add("visible");
    if (todayData.isRare) {
      spawnParticles(window.innerWidth / 2, window.innerHeight * 0.6, ["✨","🌟","💛","👑"]);
      if (navigator.vibrate) navigator.vibrate([30, 50, 30, 50, 80]);
    }
  };
  if (instant) show();
  else setTimeout(show, 700);
}

hintText.textContent = `Нажимай на бутон, чтобы он распустился ✨`;

isoStage.addEventListener("click", (e) => {
  if (isBloomed) return;
  bloomClicks++;
  if (navigator.vibrate) navigator.vibrate(15);
  setBloom(Math.min(bloomClicks / MAX_CLICKS, 1));
  spawnParticles(e.clientX || window.innerWidth / 2, e.clientY || 220);
  if (bloomClicks >= MAX_CLICKS) {
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
    finishBloom(false);
  } else {
    hintText.textContent = `Ещё чуть-чуть... (${bloomClicks}/${MAX_CLICKS}) ✨`;
  }
});

heartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  loveCard.classList.add("visible");
  hintText.textContent = todayData.isSpecial ? "Сегодня особенный день! ✨💖" : "Новое послание ждёт тебя каждый день 🌸";
  spawnParticles(e.clientX || window.innerWidth / 2, e.clientY || 180,
    todayData.isSpecial ? ["🎂","💖","✨","🥂","🌸"] : ["❤️","🌸","✨","💌"]);
});

/* ===================== НАВИГАЦИЯ ===================== */
let currentSlide = 0, photoUnlocked = false;
const slides = [0, 1, 2, 3, 4, 5, 6].map(i => document.getElementById("slide" + i));

function updateNav() {
  prevBtn.disabled = currentSlide === 0;
  nextBtn.disabled = !isBloomed || currentSlide === slides.length - 1 || (currentSlide === 1 && !photoUnlocked);
  if (!isBloomed) navStatus.textContent = "Сначала раскрой цветок 🌸";
  else if (currentSlide === 1 && !photoUnlocked) navStatus.textContent = "2 / 3 • Пройди игру, чтобы открыть фото";
  else navStatus.textContent = `${currentSlide + 1} / ${slides.length}` + (currentSlide === 0 ? " • Листай дальше →" : "");
}

function goToSlide(index) {
  if (index < 0 || index >= slides.length) return;
  if (!isBloomed && index > 0) return;
  if (index >= 2 && !photoUnlocked) return;
  slides.forEach((s, i) => {
    s.classList.remove("active", "prev-out");
    if (i === index) s.classList.add("active"); else if (i < index) s.classList.add("prev-out");
  });
  currentSlide = index;
  updateNav();
}
prevBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
nextBtn.addEventListener("click", () => goToSlide(currentSlide + 1));
updateNav();

/* ===================== ТАЙМЕР ДО НОВОГО ПОСЛАНИЯ ===================== */
const nextTimerEl = document.getElementById("nextTimer");
function tickNextTimer() {
  const left = 86400000 - ((Date.now() + 3 * 3600000) % 86400000);
  const s = Math.floor(left / 1000);
  const p = (n) => String(n).padStart(2, "0");
  nextTimerEl.textContent = `⏳ Новое послание через ${p(Math.floor(s / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`;
  if (dateKey(mskParts()) !== TODAY_KEY && !window.__reloading) { window.__reloading = true; location.reload(); }
}
tickNextTimer();
setInterval(tickNextTimer, 1000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) tickNextTimer(); });
window.addEventListener("pageshow", tickNextTimer);
