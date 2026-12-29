/* СУНДУК ДНЯ: фото кладутся в папку chest, код менять не нужно */
const CHEST_PAIRS = ["🐧🐧","🐱🐱","🐶🐶","🦊🦊","🐼🐼","🐨🐨","🦦🦦","🐰🐰","🐻🐻","🦢🦢","🐹🐹","🦔🦔","🐥🐥","🐸🐸","🦥🦥","🐢🐢","🐳🐳","🦩🦩","🐝🌷","🐱🐶","🦊🐰","🐻🐝","🐙🐠","🦉🦉","🐞🐞","🦋🦋","🐿️🌰","🐮🐷","🦄🦄","🐗🍝"];

function chestOpenedToday() {
  try { return JSON.parse(store("kat_chest") || "{}").day === TODAY_KEY; } catch (e) { return false; }
}

(function setupChest() {
  const chest = document.getElementById("chest"), stage = chest.parentNode;
  const card = document.getElementById("chestCard"), hint = document.getElementById("chestHint");
  const read = (k, def) => { try { return JSON.parse(store(k)) || def; } catch (e) { return def; } };

  // список картинок из папки chest берём у GitHub, запоминаем на случай отсутствия связи
  const owner = location.hostname.endsWith(".github.io") ? location.hostname.split(".")[0] : "lilnexe";
  const repo = location.hostname.endsWith(".github.io") ? location.pathname.split("/")[1] : "-2";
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
    if (item.file) {
      const img = document.createElement("img");
      img.alt = "мы?"; img.src = "chest/" + encodeURIComponent(item.file);
      card.appendChild(img);
    } else {
      const pair = document.createElement("div");
      pair.className = "pair"; pair.textContent = item.pair;
      card.appendChild(pair);
    }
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
      const pool = names.length ? names : CHEST_PAIRS;
      let seen = read("kat_chest_seen", []).filter(x => pool.includes(x));
      if (seen.length >= pool.length) seen = [];
      const fresh = pool.filter(x => !seen.includes(x));
      const pick = fresh[Math.floor(Math.random() * fresh.length)];
      const item = names.length ? { file: pick } : { pair: pick };
      store("kat_chest_seen", JSON.stringify(seen.concat(pick)));
      store("kat_chest", JSON.stringify({ day: TODAY_KEY, item }));
      chest.classList.remove("shaking");
      show(item);
      const box = stage.getBoundingClientRect();
      if (currentSlide === 7) spawnParticles(box.left + box.width / 2, box.bottom - 120, ["✨", "💖", "⭐", "🌸"]);
    });
  };
  if (chestOpenedToday()) show(read("kat_chest", {}).item);
})();
