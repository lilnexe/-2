/* СУНДУК ДНЯ: свои картинки клади в папку chest, они выпадают первыми */
const CHEST_PHOTOS = [
  { id: "cats-blanket", title: "Кошачья нежность", url: "https://images.unsplash.com/photo-1655776624623-2da32c271a48?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Griffin Taylor / Unsplash", source: "https://unsplash.com/photos/two-cats-cuddling-on-a-blanket-Ln72daSueik" },
  { id: "dogs-blanket", title: "Уютная собачья парочка", url: "https://images.unsplash.com/photo-1771338790656-37f8500cd175?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Christopher Moran / Unsplash", source: "https://unsplash.com/photos/two-dogs-cuddling-on-a-soft-blanket-OGLbSubiERo" },
  { id: "rabbits-field", title: "Два пушистых зайца", url: "https://images.unsplash.com/photo-1776977192882-f1872f9f706e?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Aleksey Rusov / Unsplash", source: "https://unsplash.com/photos/two-rabbits-in-a-grassy-field-yQmKNU7FYYc" },
  { id: "cats-noses", title: "Нос к носу", url: "https://images.unsplash.com/photo-1753622802260-50bdd9fe0d63?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Zoshua Colah / Unsplash", source: "https://unsplash.com/photos/two-cats-are-rubbing-noses-in-an-outdoor-setting-GMf6NdGDk7g" },
  { id: "zebra-couple", title: "Зебровая любовь", url: "https://images.unsplash.com/photo-1506352385411-112dd3a0d814?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Vincent van Zalinge / Unsplash", source: "https://unsplash.com/photos/shallow-focus-photography-of-two-zebra-cuddling-at-the-wildlife-mvTGLyiRqx8" }
];

/* Нарисованные парочки: два зверька, цвет фона и мелочи меняются */
const PALS = {
  cat: ["#f6b26b", "tri", "#fff3e0"], bear: ["#b98260", "round", "#f1d9c3"], bunny: ["#f4eef2", "long", "#ffffff"],
  fox: ["#ee7b3c", "tri", "#fff6ee"], panda: ["#ffffff", "round", "#ffffff"], frog: ["#8fd16a", "eyes", "#d9f5c5"],
  koala: ["#aab2bd", "big", "#e7eaee"], pig: ["#f7a8bd", "tri", "#f48aa6"], dog: ["#d9a066", "flop", "#f7e3c8"],
  penguin: ["#3d4a63", "none", "#ffffff"], hamster: ["#f3c77a", "round", "#fff4dc"], mouse: ["#c9c1cf", "big", "#f6e9f0"]
};
const DUOS = [["cat","cat"],["bear","bunny"],["fox","bunny"],["panda","panda"],["penguin","penguin"],["dog","cat"],["frog","frog"],
  ["koala","koala"],["pig","pig"],["hamster","hamster"],["mouse","cat"],["bear","bear"],["fox","fox"],["dog","dog"],["bunny","bunny"],
  ["panda","bear"],["penguin","bunny"],["frog","mouse"],["koala","hamster"],["pig","dog"],["bear","hamster"],["cat","fox"]];
function drawPal(kind, x, tilt) {
  const [fur, ears, muzzle] = PALS[kind];
  const dark = kind === "panda" ? "#2b2230" : fur;
  const c = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
  const oval = (cx, cy, rx, ry, fill, turn = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${turn} ${cx} ${cy})"/>`;
  let g = oval(0, 62, 38, 34, dark);
  [-1, 1].forEach(k => {
    if (ears === "tri") g += `<path d="M${k * 42} -12 L${k * 36} -56 L${k * 8} -36Z" fill="${fur}"/><path d="M${k * 36} -22 L${k * 33} -44 L${k * 18} -33Z" fill="#ff9bb5"/>`;
    if (ears === "round") g += c(k * 30, -32, 15, dark) + c(k * 30, -32, 7, kind === "panda" ? dark : "#ff9bb5");
    if (ears === "big") g += c(k * 37, -27, 22, fur) + c(k * 37, -27, 13, "#ffb7cb");
    if (ears === "long") g += oval(k * 17, -54, 11, 31, fur, k * 10) + oval(k * 17, -54, 5, 22, "#ff9bb5", k * 10);
    if (ears === "eyes") g += c(k * 22, -32, 16, fur);
  });
  g += oval(0, 0, 45, 40, fur);
  if (ears === "flop") g += oval(-42, 0, 13, 28, "#8a5a38", 18) + oval(42, 0, 13, 28, "#8a5a38", -18);
  if (kind === "penguin") g += oval(-13, -1, 19, 24, muzzle) + oval(13, -1, 19, 24, muzzle) + oval(0, 68, 24, 25, muzzle);
  else g += oval(0, 15, 23, 16, muzzle);
  if (kind === "panda") g += oval(-18, -5, 11, 14, dark, 30) + oval(18, -5, 11, 14, dark, -30);
  const eyeY = ears === "eyes" ? -32 : -4, eyeX = ears === "eyes" ? 22 : 17;
  [-1, 1].forEach(k => { g += c(k * eyeX, eyeY, 6, "#24131f") + c(k * eyeX + 2, eyeY - 2, 2.2, "#fff") + oval(k * 30, 11, 8, 5, "rgba(255,95,140,0.45)"); });
  if (kind === "penguin") g += `<path d="M-9 8 L9 8 L0 19Z" fill="#f6a43c"/>`;
  else g += oval(0, 9, kind === "pig" ? 12 : 6, kind === "pig" ? 8 : 4, kind === "pig" ? "#e86f92" : "#3a2030")
    + `<path d="M-9 19 Q-4 25 0 19 Q4 25 9 19" fill="none" stroke="#3a2030" stroke-width="2.4" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} 100) rotate(${tilt})">${g}</g>`;
}
function drawDuo(n) {
  const [a, b] = DUOS[n % DUOS.length];
  const bg = ["#ffd9e6", "#dcecff", "#e4f7dc", "#fff0c9", "#eadcff"][n % 5];
  const heart = (x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">💗</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200"><rect width="220" height="200" rx="18" fill="${bg}"/>`
    + `<ellipse cx="110" cy="184" rx="96" ry="13" fill="rgba(0,0,0,0.09)"/>`
    + drawPal(a, 68, 8) + drawPal(b, 152, -8) + heart(110, 34, 28) + heart(28, 40, 14) + heart(194, 56, 17) + `</svg>`;
}
const duoSrc = n => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(drawDuo(n));

function chestOpenedToday() {
  try { return JSON.parse(store("kat_chest") || "{}").day === TODAY_KEY; } catch (e) { return false; }
}

(function setupChest() {
  const chest = document.getElementById("chest"), stage = chest.parentNode;
  const card = document.getElementById("chestCard"), hint = document.getElementById("chestHint");
  const read = (k, def) => { try { return JSON.parse(store(k)) || def; } catch (e) { return def; } };

  // картинки из папки chest берём у GitHub и запоминаем на случай отсутствия связи
  const onSite = location.hostname.endsWith(".github.io");
  const owner = onSite ? location.hostname.split(".")[0] : "lilnexe";
  const repo = onSite ? location.pathname.split("/")[1] : "-2";
  const files = fetch(`https://api.github.com/repos/${owner}/${repo}/contents/chest`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(list => {
      const names = list.map(f => f.name).filter(n => /\.(jpe?g|png|gif|webp)$/i.test(n));
      store("kat_chest_files", JSON.stringify(names));
      return names;
    })
    .catch(() => read("kat_chest_files", []));
  function show(item) {
    card.textContent = "";
    const photo = CHEST_PHOTOS.find(p => p.id === item.id);
    const drawing = duoSrc(item.duo !== undefined ? item.duo : DAY_IDX);
    const img = document.createElement("img");
    img.alt = "мы?";
    img.src = item.file ? "chest/" + encodeURIComponent(item.file) : photo ? photo.url : drawing;
    img.onerror = () => { img.onerror = null; img.src = drawing; }; // фото не загрузилось: показываем рисунок
    card.appendChild(img);
    const we = document.createElement("div");
    we.className = "we"; we.textContent = "мы?";
    card.appendChild(we);
    stage.classList.add("open");
    hint.textContent = "Следующий сундук завтра 🤍";
  }

  let busy = false;
  chest.onclick = () => {
    if (busy || chestOpenedToday()) return;
    busy = true;
    chest.classList.add("shaking");
    hint.textContent = "Что же там…";
    if (navigator.vibrate) navigator.vibrate([30, 80, 30, 80, 30]);
    const wait = new Promise(done => setTimeout(done, 950));
    const list = Promise.race([files, new Promise(done => setTimeout(() => done(read("kat_chest_files", [])), 3000))]);
    Promise.all([list, wait]).then(([names]) => {
      const own = names.map(n => ({ key: n, item: { file: n } }));
      const web = CHEST_PHOTOS.map(p => ({ key: p.id, item: { id: p.id } }));
      const drawn = DUOS.map((_, n) => ({ key: "duo" + n, item: { duo: n } }));
      const all = own.concat(drawn, web);
      let seen = read("kat_chest_seen", []).filter(k => all.some(x => x.key === k));
      if (seen.length >= all.length) seen = [];
      let fresh = own.filter(x => !seen.includes(x.key));
      if (!fresh.length) fresh = all.filter(x => !seen.includes(x.key));
      const pick = fresh[Math.floor(Math.random() * fresh.length)];
      store("kat_chest_seen", JSON.stringify(seen.concat(pick.key)));
      store("kat_chest", JSON.stringify({ day: TODAY_KEY, item: pick.item }));
      chest.classList.remove("shaking");
      show(pick.item);
      const box = stage.getBoundingClientRect();
      if (currentSlide === 7) spawnParticles(box.left + box.width / 2, box.bottom - 120, ["✨", "💖", "⭐", "🌸"]);
      busy = false;
    });
  };

  if (chestOpenedToday()) show(read("kat_chest", {}).item || {});
})();
