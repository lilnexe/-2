/* Ежедневный вайб и музыкальная открытка */
(() => {
  const themes = [
    ["#32172b","#111326","rgba(164,55,112,.24)"],
    ["#241b42","#171326","rgba(115,79,180,.22)"],
    ["#15352f","#101b2c","rgba(54,142,119,.20)"],
    ["#40251d","#1b1426","rgba(190,105,58,.20)"],
    ["#173149","#17152e","rgba(65,129,180,.22)"],
    ["#3b1b2b","#19152e","rgba(177,64,116,.22)"],
    ["#29351d","#171c2b","rgba(121,151,64,.18)"]
  ];
  const vibes = [
    ["☀️","Солнышко","Тёплый, светлый вайб. Рядом с тобой даже обычный день становится лучше."],
    ["🦋","Лёгкость","Немного волшебства, свободы и приятных неожиданностей."],
    ["🌷","Нежность","Мягкое настроение, забота и уют в каждой мелочи."],
    ["✨","Искра","Сегодня ты — маленькое чудо, которое невозможно не заметить."],
    ["🐈","Уютный хаос","Милая загадка: то спокойствие, то внезапное приключение."],
    ["🌙","Мечтательница","Тихий, красивый вайб человека с целой вселенной внутри."],
    ["🍓","Сладкое настроение","Яркость, очарование и желание радоваться мелочам."],
    ["🌈","Радуга","Ты умеешь добавлять красок даже в самый обычный день."],
    ["🪻","Спокойствие","Нежный и гармоничный вайб. Сегодня всё может идти своим темпом."],
    ["🔥","Огонёк","Энергия, характер и настроение, которое заряжает окружающих."]
  ];
  const parts = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const seed = Number(parts.replaceAll("-",""));
  const theme = themes[seed % themes.length];
  document.documentElement.style.setProperty("--daily-bg-a",theme[0]);
  document.documentElement.style.setProperty("--daily-bg-b",theme[1]);
  document.documentElement.style.setProperty("--daily-glow",theme[2]);
  const vibe = vibes[(seed * 7) % vibes.length];
  const set = (id,value) => { const el=document.getElementById(id); if(el) el.textContent=value; };
  set("vibeDate",new Intl.DateTimeFormat("ru-RU",{timeZone:"Europe/Moscow",day:"numeric",month:"long"}).format(new Date()));
  set("vibeEmoji",vibe[0]); set("vibeName",vibe[1]); set("vibeDescription",vibe[2]);

  // Музыкальная подборка: проверенные в каталоге Яндекс Музыки треки Сплина.
  const tracks = [
    { name: "Романс", artist: "Сплин", track: "34139530", album: "60060" },
    { name: "Моё сердце", artist: "Сплин", track: "34084451", album: "4181557" },
    { name: "Выхода нет", artist: "Сплин", track: "39089632", album: "60058" },
    { name: "Орбит без сахара", artist: "Сплин", track: "492231", album: "52263" },
    { name: "Феллини", artist: "Сплин", track: "34084454", album: "4181557" },
    { name: "Династия", artist: "MEDKID & VILIAN", search: "Династия MEDKID VILIAN" }
  ];
  const moreSplin = [
    "Линия жизни", "Танцуй!", "Весь этот бред", "Дочь самурая", "Мы сидели и курили",
    "Бонни и Клайд", "Остаёмся зимовать", "Пластмассовая жизнь", "Новые люди",
    "Скажи", "Моя любовь", "Звезда рок-н-ролла", "Пой мне ещё", "Лабиринт",
    "Тепло родного дома", "Когда пройдёт 100 лет", "Дыши легко", "Письмо",
    "Вниз головой", "Ковчег", "Прочь из моей головы", "Шато Марго"
  ];
  let trackIndex = seed % tracks.length;
  let userInteracted = false;
  const host = document.getElementById("postcardMusic");
  function renderMusic() {
    if (!host) return;
    const track = tracks[trackIndex];
    const isSearch = Boolean(track.search);
    const yandexTrackUrl = isSearch
      ? `https://music.yandex.ru/search?text=${encodeURIComponent(track.search)}`
      : `https://music.yandex.ru/album/${track.album}/track/${track.track}`;
    host.innerHTML = `
      <div class="music-panel">
        <div class="music-title">Музыка — «${track.name}», ${track.artist}</div>
        ${isSearch ? `
          <div class="music-search-note">Открой трек в Яндекс Музыке и запусти воспроизведение.</div>
        ` : userInteracted ? `
          <iframe class="music-frame" title="Аудиоплеер Яндекс Музыки: ${track.artist} — ${track.name}"
            src="https://music.yandex.ru/iframe/#track/${track.track}/${track.album}/black/hide/cover/?autoplay=1"
            allow="autoplay; encrypted-media" allowfullscreen></iframe>
        ` : `
          <button type="button" class="music-start" id="musicStart">Включить музыку</button>
        `}
        <div class="music-controls">
          <button type="button" id="musicPrev">Предыдущая песня</button>
          <button type="button" id="musicNext">Следующая песня</button>
        </div>
        <div class="vibe-footnote">${isSearch ? "Эта композиция открывается через поиск Яндекс Музыки." : userInteracted ? "Плеер запускается автоматически после первого действия на странице." : "Браузер запрещает звук до первого действия. Нажми «Включить музыку» один раз — дальше плеер будет запускаться сам при переключении песен."}</div>
        <a class="music-yandex-link" href="${yandexTrackUrl}" target="_blank" rel="noopener noreferrer">${isSearch ? "Найти «Династию» в Яндекс Музыке" : "Открыть трек в Яндекс Музыке"}</a>
        <details class="music-more">
          <summary>Ещё песни Сплина</summary>
          <div class="music-more-list">${moreSplin.map(name => `<a href="https://music.yandex.ru/search?text=${encodeURIComponent("Сплин " + name)}" target="_blank" rel="noopener noreferrer">${name}</a>`).join("")}</div>
          <a class="music-artist-link" href="https://music.yandex.ru/artist/161243" target="_blank" rel="noopener noreferrer">Вся дискография Сплина в Яндекс Музыке</a>
        </details>
      </div>`;
    const startButton = host.querySelector("#musicStart");
    if (startButton) startButton.addEventListener("click", () => { userInteracted = true; renderMusic(); });
    host.querySelector("#musicPrev").addEventListener("click", () => {
      trackIndex = (trackIndex + tracks.length - 1) % tracks.length;
      renderMusic();
    });
    host.querySelector("#musicNext").addEventListener("click", () => {
      trackIndex = (trackIndex + 1) % tracks.length;
      renderMusic();
    });
  }
  // Открываем музыкальный блок вместе с открыткой, а не только при отдельном
  // нажатии на сердечко: цветок может показать открытку автоматически.
  const card = document.getElementById("loveCard");
  if (card && host) {
    const observer = new MutationObserver(() => {
      if (card.classList.contains("visible") && !host.querySelector("iframe") && !host.querySelector(".music-start")) renderMusic();
    });
    observer.observe(card, { attributes: true, attributeFilter: ["class"] });
    if (card.classList.contains("visible")) renderMusic();
  }
  document.addEventListener("slidechange",e=>{ if(e.detail===9) { /* daily page already populated */ } });
})();
