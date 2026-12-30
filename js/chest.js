/* СУНДУК ДНЯ: свои картинки клади в папку chest, они выпадают первыми */
const CHEST_PHOTOS = [
  { id: "cats-blanket", title: "Кошачья нежность", url: "https://images.unsplash.com/photo-1655776624623-2da32c271a48?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Griffin Taylor / Unsplash", source: "https://unsplash.com/photos/two-cats-cuddling-on-a-blanket-Ln72daSueik" },
  { id: "dogs-blanket", title: "Уютная собачья парочка", url: "https://images.unsplash.com/photo-1771338790656-37f8500cd175?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Christopher Moran / Unsplash", source: "https://unsplash.com/photos/two-dogs-cuddling-on-a-soft-blanket-OGLbSubiERo" },
  { id: "rabbits-field", title: "Два пушистых зайца", url: "https://images.unsplash.com/photo-1776977192882-f1872f9f706e?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Aleksey Rusov / Unsplash", source: "https://unsplash.com/photos/two-rabbits-in-a-grassy-field-yQmKNU7FYYc" },
  { id: "cats-noses", title: "Нос к носу", url: "https://images.unsplash.com/photo-1753622802260-50bdd9fe0d63?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Zoshua Colah / Unsplash", source: "https://unsplash.com/photos/two-cats-are-rubbing-noses-in-an-outdoor-setting-GMf6NdGDk7g" },
  { id: "zebra-couple", title: "Зебровая любовь", url: "https://images.unsplash.com/photo-1506352385411-112dd3a0d814?auto=format&fit=crop&fm=jpg&q=85&w=1400", credit: "Vincent van Zalinge / Unsplash", source: "https://unsplash.com/photos/shallow-focus-photography-of-two-zebra-cuddling-at-the-wildlife-mvTGLyiRqx8" }
];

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
  const PAIRS = ["🐧🐧", "🐱🐱", "🦊🦊", "🐼🐼", "🦦🦦", "🐰🐰"];

  function show(item) {
    card.textContent = "";
    const photo = CHEST_PHOTOS.find(p => p.id === item.id);
    const src = item.file ? "chest/" + encodeURIComponent(item.file) : photo && photo.url;
    const emoji = () => {
      const pair = document.createElement("div");
      pair.className = "pair"; pair.textContent = PAIRS[DAY_IDX % PAIRS.length];
      return pair;
    };
    if (src) {
      const img = document.createElement("img");
      img.alt = "мы?"; img.src = src;
      img.onerror = () => img.replaceWith(emoji());
      card.appendChild(img);
    } else card.appendChild(emoji());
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
      const all = own.concat(web);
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
