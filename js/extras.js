/* Сюрпризы, кнопка «Скучаю», колесо, вишлист */

function bestStreak() {
  const best = Math.max(Number(store("kat_best")) || 0, getStreak());
  store("kat_best", String(best));
  return best;
}
function sendToHim(text, btn, onSent) {
  if (PREVIEW) { btn.textContent = "Это просмотр, не отправлено"; return; }
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Отправляю…";
  // no-cors: ответ Google прочитать нельзя, ошибка будет только если нет связи
  fetch(SEND_URL, { method: "POST", mode: "no-cors", body: text })
    .then(() => { btn.textContent = "Отправлено ✓"; if (onSent) onSent(); })
    .catch(e => { btn.textContent = "Не отправилось (нет связи: " + e.message + "). Нажми ещё раз"; })
    .finally(() => { btn.disabled = false; setTimeout(() => { if (btn.textContent === "Отправлено ✓") btn.textContent = label; }, 3000); });
}
const extraEl = document.getElementById("extra"), extraBody = document.getElementById("extraBody");
function el(tag, cls, text, parent = extraBody) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  parent.appendChild(n);
  return n;
}
const TABS = {
  coupon() {
    const any = DAY_IDX % 6 === 0;
    const text = any ? ANY_WISH[(DAY_IDX / 6) % ANY_WISH.length] : COUPONS[(DAY_IDX - Math.floor(DAY_IDX / 6) - 1) % COUPONS.length];
    el("h3", "", "Купон на сегодня");
    el("div", "ticket", text);
    const b = el("button", "act", "Использовать купон 💌");
    b.onclick = () => sendToHim("🎟 Использую купон: " + text, b, () => store("kat_coupon", TODAY_KEY));
    if (store("kat_coupon") === TODAY_KEY) b.textContent = "Отправить ещё раз 💌";
    el("div", "extra-note", "Действует только сегодня. Завтра будет новый.");
    el("div", "extra-note", `🥚 Пасхалки: ${eggsFound().length % EGG_GOAL} из ${EGG_GOAL}`);
    if (eggCoupons() > 0) {
      el("div", "ticket", "❓ Купон: один любой вопрос любого характера. Я отвечу честно.");
      const t = el("textarea");
      t.placeholder = "Твой вопрос…";
      t.maxLength = 1000;
      const send = el("button", "act", "Задать вопрос 💌");
      send.onclick = () => {
        if (!t.value.trim()) return t.focus();
        sendToHim("❓ Купон на любой вопрос: " + t.value.trim(), send, () => {
          store("kat_eggs_used", String((Number(store("kat_eggs_used")) || 0) + 1));
          setTimeout(() => showTab("coupon"), 1500);
        });
      };
    }
  },
  question() {
    const q = QUESTIONS[DAY_IDX % QUESTIONS.length];
    el("h3", "", q);
    const t = el("textarea");
    t.placeholder = "Напиши ответ…";
    t.value = store("kat_answer_" + TODAY_KEY) || "";
    t.oninput = () => store("kat_answer_" + TODAY_KEY, t.value);
    t.maxLength = 1000;
    const send = el("button", "act", "Отправить ему 💌");
    send.onclick = () => { if (t.value.trim()) sendToHim(q + "\n— " + t.value.trim(), send); else t.focus(); };
  },
  letters() {
    el("h3", "", "Открой, когда…");
    const list = el("div", "env-list"), out = el("div", "letter");
    Object.keys(LETTERS).forEach(name => {
      let i = DAY_IDX;
      el("button", "", name, list).onclick = () => { out.textContent = LETTERS[name][i++ % LETTERS[name].length]; };
    });
  },
  rewards() {
    const best = bestStreak();
    el("h3", "", `🔥 Серия сейчас: ${getStreak()} дн. Лучшая: ${best} дн.`);
    el("div", "extra-note", "День засчитывается, когда ты проходишь игру дня.");
    const list = el("div", "env-list"), out = el("div", "letter");
    REWARDS.forEach(r => {
      const open = best >= r.days;
      el("button", "", (open ? "🎁 " : "🔒 ") + r.title, list).onclick = () => {
        out.textContent = open ? r.text : `Ещё ${r.days - getStreak()} дн. подряд, и откроется 🤫`;
      };
    });
  }
};
function showTab(name) {
  extraBody.textContent = "";
  document.querySelectorAll("[data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === name));
  TABS[name]();
}
document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => showTab(b.dataset.tab));
/* ===================== КНОПКА «СКУЧАЮ» ===================== */
const missBtn = document.getElementById("missBtn");
missBtn.onclick = () => {
  if (Date.now() - Number(store("kat_miss") || 0) < 60000) {
    missBtn.textContent = "Уже отправлено 🤍";
    setTimeout(() => { missBtn.textContent = "🥺 Скучаю"; }, 2000);
    return;
  }
  const time = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Moscow" });
  sendToHim("🥺 Катя скучает (" + time + " по Москве)", missBtn, () => store("kat_miss", String(Date.now())));
};
if (new Date(Date.UTC(TODAY.y, TODAY.m - 1, TODAY.d)).getUTCDay() === 6 && DAY_IDX >= 366 && !(TODAY.m === 5 && TODAY.d === 8)) {
  const block = document.createElement("div");
  block.className = "memory";
  block.textContent = "💭 Помнишь? " + MEMORIES[Math.floor((DAY_IDX - 366) / 7) % MEMORIES.length];
  loveCard.insertBefore(block, document.getElementById("nextTimer"));
}

document.getElementById("extraOpen").onclick = () => { extraEl.classList.add("open"); showTab("coupon"); };
document.getElementById("extraClose").onclick = () => extraEl.classList.remove("open");
(function setupWheel() {
  const canvas = document.getElementById("wheel"), ctx = canvas.getContext("2d");
  const cats = document.getElementById("wheelCats"), spinBtn = document.getElementById("spinBtn");
  const result = document.getElementById("wheelResult"), send = document.getElementById("wheelSend");
  const COLORS = ["#e61e68", "#8c3a78", "#ff6fa5", "#5e2348"];
  const N = 12;
  let cat = "all", sectors = [], angle = 0, spinning = false, chosen = "";
  const pool = () => cat === "all" ? Object.values(WHEEL).flatMap(c => c.items) : WHEEL[cat].items;
  const icon = item => item.split(" ")[0];
  function recent() { try { return JSON.parse(store("kat_wheel") || "[]"); } catch (e) { return []; } }
  function draw() {
    ctx.clearRect(0, 0, 600, 600);
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / N;
      ctx.beginPath(); ctx.moveTo(300, 300); ctx.arc(300, 300, 292, a, a + 2 * Math.PI / N); ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length]; ctx.fill();
      ctx.strokeStyle = "rgba(255,225,238,0.6)"; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(300, 300); ctx.rotate((i + 0.5) * 2 * Math.PI / N);
      ctx.font = "46px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
      ctx.fillText(icon(sectors[i]), 0, -225); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(300, 300, 62, 0, 2 * Math.PI); ctx.fillStyle = "#2a1228"; ctx.fill();
    ctx.font = "54px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff"; ctx.fillText("🐗", 300, 304);
  }
  function refill() {
    const all = pool(), seen = recent();
    let fresh = all.filter(x => !seen.includes(x));
    if (fresh.length < N) fresh = all.slice();
    sectors = shuffle(fresh, Math.random).slice(0, N);
    draw();
  }
  [["all", "✨ Всё"]].concat(Object.keys(WHEEL).map(k => [k, WHEEL[k].label])).forEach(([key, label]) => {
    const b = document.createElement("button");
    b.textContent = label;
    if (key === cat) b.className = "on";
    b.onclick = () => {
      if (spinning) return;
      cat = key;
      cats.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      send.hidden = true; result.textContent = "Крути, и я подскажу занятие 🤍";
      refill();
    };
    cats.appendChild(b);
  });
  spinBtn.onclick = () => {
    if (spinning) return;
    spinning = true; spinBtn.disabled = true; send.hidden = true;
    result.textContent = "Крутится…";
    refill();
    const win = Math.floor(Math.random() * N), step = 360 / N;
    const target = (360 - (win + 0.5) * step) % 360;
    angle += 1800 + ((target - angle % 360) + 360) % 360;
    canvas.style.transform = `rotate(${angle}deg)`;
    setTimeout(() => {
      spinning = false; spinBtn.disabled = false; spinBtn.textContent = "Крутить ещё 🔄";
      chosen = sectors[win];
      result.textContent = chosen;
      send.hidden = false; send.disabled = false; send.textContent = "Прислать ему 💌";
      store("kat_wheel", JSON.stringify(recent().concat(chosen).slice(-20)));
      if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
      if (currentSlide === 3) spawnParticles(window.innerWidth / 2, window.innerHeight * 0.65, ["🎉", "✨", icon(chosen)]);
    }, 4100);
  };
  send.onclick = () => sendToHim("🎡 Колесо выбрало: " + chosen, send);
  refill();
})();
(function setupWishlist() {
  const list = document.getElementById("wishList"), form = document.getElementById("wishForm");
  const input = document.getElementById("wishInput"), send = document.getElementById("wishSend");
  const status = document.getElementById("wishStatus");
  let saved = {};
  try { saved = JSON.parse(store("kat_wishlist") || "{}"); } catch (e) {}
  if (saved.day !== TODAY_KEY) saved = { day: TODAY_KEY, picked: [], own: [], sent: false };
  const save = () => store("kat_wishlist", JSON.stringify(saved));
  function changed() {
    saved.sent = false; save(); status.textContent = "";
    send.textContent = "Отправить ему 💌";
  }
  function render() {
    list.textContent = "";
    WISHES.concat(saved.own).forEach(wish => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = wish;
      if (saved.picked.includes(wish)) b.className = "on";
      b.onclick = () => {
        const i = saved.picked.indexOf(wish);
        if (i < 0) saved.picked.push(wish); else saved.picked.splice(i, 1);
        b.classList.toggle("on", i < 0);
        changed();
      };
      list.appendChild(b);
    });
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return input.focus();
    const wish = "✨ " + text;
    if (!saved.own.includes(wish)) saved.own.push(wish);
    if (!saved.picked.includes(wish)) saved.picked.push(wish);
    input.value = ""; input.blur();
    changed(); render();
  };
  send.onclick = () => {
    if (input.value.trim()) form.requestSubmit();
    if (!saved.picked.length) { status.textContent = "Сначала выбери хотя бы одно желание 🤍"; return; }
    status.textContent = "";
    sendToHim("💝 Вишлист Кати на сегодня:\n• " + saved.picked.join("\n• "), send, () => {
      saved.sent = true; save();
      status.textContent = "Сегодняшний список отправлен. Можно изменить и отправить снова.";
    });
  };
  if (saved.sent) status.textContent = "Сегодняшний список уже отправлен 🤍";
  render();
})();
