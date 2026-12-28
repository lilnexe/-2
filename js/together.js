/* Страницы «Сделаем вместе» и «Наши цели» */
(function setupBucket() {
  const list = document.getElementById("bucketList"), cats = document.getElementById("bucketCats");
  const count = document.getElementById("bucketCount"), bar = document.getElementById("bucketBar");
  const send = document.getElementById("bucketSend");
  const read = key => { try { return JSON.parse(store(key) || "[]"); } catch (e) { return []; } };
  const ticked = new Set(read("kat_bucket")), sent = new Set(read("kat_bucket_sent"));
  const all = Object.values(BUCKET).flat();
  const isDone = w => BUCKET_DONE.includes(w) || ticked.has(w);
  let cat = Object.keys(BUCKET)[0];
  function progress() {
    const done = all.filter(isDone).length;
    count.textContent = `Выполнено ${done} из ${all.length}`;
    bar.style.width = `${done / all.length * 100}%`;
  }
  function render() {
    list.textContent = "";
    BUCKET[cat].forEach(wish => {
      const row = document.createElement("button");
      const paint = () => {
        row.className = "check-row" + (isDone(wish) ? " done" : "");
        row.textContent = (isDone(wish) ? "✅ " : "⬜ ") + wish;
        row.setAttribute("aria-pressed", isDone(wish));
      };
      row.onclick = (e) => {
        if (BUCKET_DONE.includes(wish)) return;
        if (ticked.has(wish)) ticked.delete(wish);
        else { ticked.add(wish); spawnParticles(e.clientX, e.clientY, ["✅", "💖", "✨"]); }
        store("kat_bucket", JSON.stringify([...ticked]));
        send.textContent = "Прислать ему новые галочки 💌";
        paint(); progress();
      };
      paint(); list.appendChild(row);
    });
    list.scrollTop = 0;
  }
  Object.keys(BUCKET).forEach(name => {
    const b = document.createElement("button");
    b.textContent = name;
    if (name === cat) b.className = "on";
    b.onclick = () => {
      cat = name;
      cats.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      render();
    };
    cats.appendChild(b);
  });
  send.onclick = () => {
    const fresh = [...ticked].filter(w => !sent.has(w)).slice(0, 20);
    if (!fresh.length) { send.textContent = "Новых галочек пока нет 🤍"; return; }
    sendToHim("✅ Катя отметила выполненное:\n• " + fresh.join("\n• "), send, () => {
      fresh.forEach(w => sent.add(w));
      store("kat_bucket_sent", JSON.stringify([...sent]));
    });
  };
  progress(); render();
})();

(function setupGoals() {
  const { y, m, d } = CONFIG.START;
  const DAY = 86400000;
  const start = Date.UTC(y, m - 1, d), today = Date.UTC(TODAY.y, TODAY.m - 1, TODAY.d);
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };
  const days = n => `${n} ${plural(n, "день", "дня", "дней")}`;
  const goals = [];
  [100, 200, 300, 500, 700, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 7777, 10000, 15000, 20000, 25000, 30000, 36500]
    .forEach(n => goals.push({ title: `${days(n)} вместе`, time: start + n * DAY }));
  [[1, "1 месяц"], [3, "3 месяца"], [6, "Полгода"], [18, "Полтора года"]]
    .forEach(([n, title]) => goals.push({ title: `${title} вместе`, time: Date.UTC(y, m - 1 + n, d) }));
  const years = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  for (let n = 15; n <= 100; n += 5) years.push(n);
  years.forEach(n => goals.push({ title: `${n} ${plural(n, "год", "года", "лет")} вместе`, time: Date.UTC(y + n, m - 1, d) }));
  goals.sort((a, b) => a.time - b.time);

  const passed = Math.round((today - start) / DAY);
  const reached = goals.filter(g => g.time <= today).length;
  document.getElementById("goalCount").textContent = `Мы вместе ${days(Math.max(0, passed))} • пройдено ${reached} из ${goals.length}`;
  const list = document.getElementById("goalList");
  const next = goals.find(g => g.time > today);
  goals.forEach(g => {
    const left = Math.round((g.time - today) / DAY);
    const row = document.createElement("div");
    row.className = "goal" + (left <= 0 ? " done" : "") + (g === next ? " next" : "");
    const name = document.createElement("span"), when = document.createElement("span"), date = document.createElement("small");
    name.textContent = (left <= 0 ? "✅ " : g === next ? "🎯 " : "🔒 ") + g.title;
    const t = new Date(g.time);
    date.textContent = `${t.getUTCDate()} ${MONTHS_RU[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
    name.appendChild(date);
    when.textContent = left > 0 ? `через ${days(left)}` : left === 0 ? "сегодня! 🎉" : "пройдено";
    row.append(name, when);
    list.appendChild(row);
  });
})();
