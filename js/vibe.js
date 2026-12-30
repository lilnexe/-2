/* КАКОЕ ТЫ ЭМОДЗИ ПО ВАЙБУ: новое каждый день */
const VIBES = [
  ["🦦","Выдра-обнимашка","Хочется держаться за лапку и никуда не отпускать."],
  ["🐈","Кошка с характером","Сама придёт, сама уйдёт, но гладить обязательно."],
  ["🥐","Свежий круассан","Тёплая, мягкая и очень аппетитная."],
  ["🐹","Хомяк-запасливый","Вкусняшки спрятаны. Где, не скажет."],
  ["🌷","Тюльпан","Нежная и красивая без всяких усилий."],
  ["🦝","Енот-полуночник","Спать? Нет. Шариться в холодильнике? Да."],
  ["🐼","Панда-ленивец","План на день: лежать красиво."],
  ["🔥","Огонёк","Сегодня лучше не спорить. Просто соглашаться."],
  ["🍓","Клубничка","Сладкая, яркая и чуть с кислинкой."],
  ["🐸","Задумчивая лягушка","Смотрит в одну точку и решает судьбы мира."],
  ["🦢","Лебедь","Грация. Даже когда споткнулась."],
  ["🐺","Волчица","Одна, гордая. Но пиццу всё-таки закажи."],
  ["🧸","Плюшевый мишка","Срочно требуется обнять."],
  ["🌪","Маленький ураган","Успеет всё, включая то, что не просили."],
  ["🐧","Деловой пингвин","Важно ходит и делает вид, что всё под контролем."],
  ["🍩","Пончик","Вся в глазури и хорошем настроении."],
  ["🦊","Хитрая лиса","Что-то задумала. Будьте начеку."],
  ["🌙","Лунный зайчик","Мечтает, вздыхает и красиво молчит."],
  ["🐝","Пчёлка","Жужжит по делам и может укусить."],
  ["🥑","Модное авокадо","Стильная и внутри с сюрпризом."],
  ["🦄","Единорог","Таких больше не выпускают."],
  ["🐙","Осьминожка","Восемь дел сразу, и все недоделаны."],
  ["🍕","Пицца","Все её хотят. Особенно один человек."],
  ["🐢","Черепашка","Не опаздывает, а создаёт интригу."],
  ["⚡","Молния","Бодрая подозрительно с самого утра."],
  ["🦥","Ленивец","Уведомления увидит завтра. Возможно."],
  ["🐇","Зайка","Пушистая тревожка, которой нужна морковка и внимание."],
  ["👑","Королева","Желания исполнять немедленно."],
  ["☁️","Облачко","Мягкая, тихая, возможны осадки в виде капризов."],
  ["🐗","Кабаньеза","Высшая форма вайба. Ест, спит, прекрасна."],
  ["🌻","Подсолнух","Тянется к теплу и сама им светит."],
  ["🐡","Рыба-ёж","Надулась. Лечится шоколадкой."],
  ["🎀","Бантик","Милота уровня «невозможно сердиться»."],
  ["🦉","Мудрая сова","Даст совет, который сама не выполнит."],
  ["🫠","Растаявшая","Устала так, что стала лужицей. Очень симпатичной."],
  ["🐥","Цыплёнок","Маленькая, громкая, требует кушать."],
  ["💎","Бриллиант","Блестит и цену себе знает."],
  ["🍵","Чай с мёдом","Рядом с тобой всё проходит."],
  ["🐬","Дельфинчик","Игривая и подозрительно умная."],
  ["🍄","Грибочек","Сидит тихо в пледе и растёт."]
];
function vibeSeenToday() { return store("kat_vibe") === TODAY_KEY; }
(function setupVibe() {
  const $ = id => document.getElementById(id);
  const reel = $("vibeReel"), go = $("vibeGo");
  const todayIndex = (DAY_IDX * 7) % VIBES.length;
  const [emoji, name, text] = VIBES[todayIndex];
  const rnd = mulberry32(DAY_IDX * 131 + 9);
  const stats = ["Милота", "Вредность", "Сонливость", "Хочет кушать", "Скучает по нему"]
    .map((label, i) => [label, i === 0 || i === 4 ? 100 + Math.floor(rnd() * 900) % 101 : Math.floor(rnd() * 101)]);
  const ADVICE = ["съешь что-нибудь вкусное", "напиши ему первой", "ляг спать пораньше", "надень самое удобное", "потребуй комплимент",
    "сделай селфи, сегодня ты хороша", "выпей воды", "не спорь с Кабаньезой", "включи любимую песню", "разреши себе полениться"];
  const his = VIBES[(DAY_IDX * 11 + 5) % VIBES.length];
  let album = [];
  try { album = JSON.parse(store("kat_vibes") || "[]"); } catch (e) {}
  function paintAlbum() {
    $("vibeCount").textContent = `Коллекция вайбов: ${album.length} из ${VIBES.length}`;
    $("vibeAlbum").textContent = album.map(i => VIBES[i][0]).join(" ");
  }
  function reveal() {
    reel.textContent = emoji;
    reel.classList.remove("spin"); reel.classList.add("pop");
    go.hidden = true; $("vibeResult").hidden = false;
    $("vibeName").textContent = "Сегодня ты: " + name;
    $("vibeText").textContent = text;
    const box = $("vibeStats"); box.textContent = "";
    stats.forEach(([label, value]) => {
      const row = document.createElement("div"); row.className = "stat";
      const l = document.createElement("span"), bar = document.createElement("div"), fill = document.createElement("i"), v = document.createElement("span");
      l.textContent = label; v.textContent = value + "%"; bar.appendChild(fill); row.append(l, bar, v); box.appendChild(row);
      setTimeout(() => { fill.style.width = Math.min(value, 100) + "%"; }, 100);
    });
    $("vibeAdvice").textContent = "💡 Совет дня: " + ADVICE[Math.floor(rnd() * ADVICE.length)];
    $("vibePair").textContent = `💞 Он сегодня ${his[0]} «${his[1]}». Совместимость: ${100 + DAY_IDX % 7 * 100}%`;
    if (!album.includes(todayIndex)) { album.push(todayIndex); store("kat_vibes", JSON.stringify(album)); }
    store("kat_vibe", TODAY_KEY);
    paintAlbum();
  }
  go.onclick = () => {
    go.disabled = true; reel.classList.add("spin");
    let n = 0;
    const tick = () => {
      reel.textContent = VIBES[Math.floor(Math.random() * VIBES.length)][0];
      if (++n < 26) return setTimeout(tick, 50 + n * n * 0.35);
      reveal();
      if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
      if (currentSlide === 9) spawnParticles(window.innerWidth / 2, window.innerHeight * 0.4, [emoji, "✨", "💖"]);
    };
    tick();
  };
  $("vibeSend").onclick = () => sendToHim(`🔮 Мой вайб сегодня: ${emoji} ${name}`, $("vibeSend"));
  paintAlbum();
  if (vibeSeenToday()) reveal();
})();
