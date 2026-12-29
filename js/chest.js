/* СУНДУК ДНЯ: случайная фотография милой пары животных */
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

  function show(item) {
    card.textContent = "";
    const photo = CHEST_PHOTOS.find(p => p.id === item.id) || item;
    if (!photo.url) return;
    const img = document.createElement("img");
    img.alt = photo.title || "Милая пара животных";
    img.src = photo.url;
    img.loading = "eager";
    img.onerror = () => {
      img.remove();
      const fallback = document.createElement("div");
      fallback.className = "chest-photo-error";
      fallback.textContent = "Фотография не загрузилась. Попробуй открыть сундук завтра.";
      card.prepend(fallback);
    };
    card.appendChild(img);
    const caption = document.createElement("div");
    caption.className = "chest-photo-caption";
    caption.textContent = photo.title || "Милая пара";
    card.appendChild(caption);
    if (photo.source) {
      const credit = document.createElement("a");
      credit.className = "chest-photo-credit";
      credit.href = photo.source;
      credit.target = "_blank";
      credit.rel = "noopener noreferrer";
      credit.textContent = photo.credit || "Источник фотографии";
      card.appendChild(credit);
    }
    const we = document.createElement("div");
    we.className = "we"; we.textContent = "мы?";
    card.appendChild(we);
    stage.classList.add("open");
    hint.textContent = "Следующий сундук завтра";
  }

  let busy = false;
  chest.onclick = () => {
    if (busy || chestOpenedToday()) return;
    busy = true;
    chest.classList.add("shaking");
    hint.textContent = "Что же там…";
    if (navigator.vibrate) navigator.vibrate([30, 80, 30, 80, 30]);
    setTimeout(() => {
      let seen = read("kat_chest_seen", []).filter(id => CHEST_PHOTOS.some(p => p.id === id));
      if (seen.length >= CHEST_PHOTOS.length) seen = [];
      const fresh = CHEST_PHOTOS.filter(p => !seen.includes(p.id));
      const pick = fresh[Math.floor(Math.random() * fresh.length)];
      const item = { id: pick.id };
      store("kat_chest_seen", JSON.stringify(seen.concat(pick.id)));
      store("kat_chest", JSON.stringify({ day: TODAY_KEY, item }));
      chest.classList.remove("shaking");
      show(pick);
      const box = stage.getBoundingClientRect();
      if (currentSlide === 7) spawnParticles(box.left + box.width / 2, box.bottom - 120, ["✨", "💖", "⭐", "🌸"]);
      busy = false;
    }, 950);
  };

  if (chestOpenedToday()) {
    const saved = read("kat_chest", {}).item;
    // Миграция старых версий: вместо сохранённой пары-эмодзи показать фото.
    if (saved && !saved.id) {
      store("kat_chest", "{}");
    } else if (saved) {
      show(saved);
    }
  }
})();
