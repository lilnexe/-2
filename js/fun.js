/* РАЗВЛЕЧЕНИЯ: ловля вкусняшек, шар судьбы, пупырка */
(function setupCatch() {
  const $ = id => document.getElementById(id);
  const field = $("catchField"), kab = $("catchKab"), over = $("catchOver");
  let items = [], x = 0.5, score = 0, lives = 3, start = 0, last = 0, spawnAt = 0, running = false;
  const best = () => Number(store("kat_catch")) || 0;
  const showBest = () => { $("catchBest").textContent = `Рекорд: ${best()}`; };
  const rank = s => s >= 60 ? "Легенда холодильника 👑" : s >= 40 ? "Шеф-повар Кабаньеза 👨‍🍳" : s >= 20 ? "Уверенный едок 🍕" : "Кабаньеза остался голодным 🥺";
  function hud(left) {
    $("catchScore").textContent = "⭐ " + score;
    $("catchLives").textContent = "❤️".repeat(Math.max(lives, 0)) || "💔";
    $("catchTime").textContent = "⏳ " + Math.max(0, Math.ceil(left));
  }
  function move(e) {
    const r = field.getBoundingClientRect();
    x = Math.min(0.94, Math.max(0.06, (e.clientX - r.left) / r.width));
    kab.style.left = x * 100 + "%";
  }
  field.addEventListener("pointerdown", move);
  field.addEventListener("pointermove", move);
  function finish() {
    running = false;
    items.forEach(i => i.node.remove()); items = [];
    const record = score > best();
    if (record) store("kat_catch", String(score));
    showBest();
    over.hidden = false;
    $("catchMsg").textContent = `${record ? "🏆 Новый рекорд! " : ""}Счёт: ${score}. ${rank(score)}`;
    $("catchStart").textContent = "Ещё раз";
    $("catchSend").hidden = false;
  }
  function frame(now) {
    if (!running) return;
    if (currentSlide !== 10 || document.hidden) return finish();
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const passed = (now - start) / 1000, h = field.clientHeight, w = field.clientWidth;
    if (now > spawnAt) {
      spawnAt = now + Math.max(280, 700 - passed * 12);
      const roll = Math.random();
      const type = roll < 0.22 ? ["🌶️", 0] : roll < 0.27 ? ["🎁", 5] : [["🍕", "🍩", "💖", "🍓", "🍫"][Math.floor(Math.random() * 5)], 1];
      const node = document.createElement("i"); node.textContent = type[0]; field.insertBefore(node, over);
      items.push({ node, points: type[1], x: 0.08 + Math.random() * 0.84, y: -30, speed: h * (0.34 + passed * 0.008) });
    }
    items = items.filter(i => {
      i.y += i.speed * dt;
      i.node.style.top = i.y + "px"; i.node.style.left = i.x * 100 + "%";
      if (i.y > h - 62 && i.y < h - 16 && Math.abs(i.x - x) * w < 34) {
        if (i.points) score += i.points; else { lives--; if (navigator.vibrate) navigator.vibrate(120); }
        i.node.remove(); return false;
      }
      if (i.y > h) { i.node.remove(); return false; }
      return true;
    });
    hud(40 - passed);
    if (lives <= 0 || passed >= 40) return finish();
    requestAnimationFrame(frame);
  }
  $("catchStart").onclick = () => {
    score = 0; lives = 3; over.hidden = true; running = true;
    start = last = performance.now(); spawnAt = 0;
    hud(40); requestAnimationFrame(frame);
  };
  $("catchSend").onclick = () => sendToHim(`🐗 Я набрала ${score} в «Лови вкусняшки», рекорд ${best()}!`, $("catchSend"));
  showBest();
})();

(function setupBall() {
  const ball = document.getElementById("ball"), text = document.getElementById("ballText");
  const ANSWERS = ["Да, и даже не сомневайся", "Кабаньеза говорит: да 🐗", "Нет. Но шоколадку съешь", "Спроси после еды", "Звёзды за, соседи против",
    "Определённо да 💖", "Ой, нет-нет-нет", "Только если он тебя поцелует", "Шансы как найти пульт с первого раза", "100%, записывай",
    "Сначала поспи", "Да, но это секрет", "Мой хрюк подсказывает: нет", "Всё будет, не торопи", "Спроси у него, он знает", "Конечно, ты же королева",
    "Возможно. Очень возможно", "Не сегодня", "Да, если пришлёшь селфи", "Шар ушёл обедать, повтори"];
  let busy = false;
  ball.onclick = () => {
    if (busy) return;
    busy = true; ball.classList.add("shake"); text.style.opacity = 0;
    if (navigator.vibrate) navigator.vibrate([30, 60, 30, 60, 30]);
    setTimeout(() => {
      text.textContent = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];
      text.style.opacity = 1; ball.classList.remove("shake"); busy = false;
    }, 1300);
  };
})();

(function setupBubbles() {
  const grid = document.getElementById("bubbles"), msg = document.getElementById("bubbleMsg"), count = document.getElementById("bubbleCount");
  const PRIZES = ["Тебе положен поцелуй 😘", "Ты сегодня очень красивая ✨", "Купон на обнимашки 🤗", "Задание: пришли ему селфи 📸",
    "Задание: напиши ему три смайлика без объяснений", "Он тебя любит. Это официально ❤️", "Можно покапризничать 5 минут 👑",
    "Кабаньеза передаёт хрюк 🐗", "Съешь вкусное, это приказ 🍫", "Улыбнись, тебе идёт 🌸"];
  let total = Number(store("kat_bubbles")) || 0, audio = null;
  const showCount = () => { count.textContent = `Всего лопнуто: ${total}`; };
  function popSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = audio || new AC(); audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.setValueAtTime(500 + Math.random() * 200, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.08);
    g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.1);
  }
  function sheet() {
    grid.textContent = "";
    msg.textContent = "В некоторых пузырях что-то спрятано…";
    const special = new Set(shuffle(Array.from({ length: 36 }, (_, i) => i), Math.random).slice(0, 4));
    for (let i = 0; i < 36; i++) {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Лопнуть пузырь");
      b.onclick = () => {
        if (b.classList.contains("popped")) return;
        b.classList.add("popped"); popSound();
        if (navigator.vibrate) navigator.vibrate(12);
        total++; store("kat_bubbles", String(total)); showCount();
        if (special.has(i)) { b.textContent = "💝"; msg.textContent = PRIZES[Math.floor(Math.random() * PRIZES.length)]; }
      };
      grid.appendChild(b);
    }
  }
  document.getElementById("bubbleNew").onclick = sheet;
  showCount(); sheet();
})();
