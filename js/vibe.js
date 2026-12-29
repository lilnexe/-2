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

  // Компактный аудиоплеер Яндекс Музыки: только звук, без видеороликов.
  // ID треков и альбомов соответствуют каталогу Яндекс Музыки.
  const tracks = [
    { name: "Романс", track: "34139530", album: "60060" },
    { name: "Моё сердце", track: "34084451", album: "4181557" },
    { name: "Выхода нет", track: "39089632", album: "60058" }
  ];
  let trackIndex = seed % tracks.length;
  const host = document.getElementById("postcardMusic");
  function renderMusic() {
    if (!host) return;
    const track = tracks[trackIndex];
    const yandexTrackUrl = `https://music.yandex.ru/album/${track.album}/track/${track.track}`;
    host.innerHTML = `
      <div class="music-panel">
        <div class="music-title">Фоновая музыка — «${track.name}», Сплин</div>
        <iframe class="music-frame" title="Аудиоплеер Яндекс Музыки: Сплин — ${track.name}"
          src="https://music.yandex.ru/iframe/#track/${track.track}/${track.album}/black/hide/cover/"
          allow="autoplay; encrypted-media" loading="lazy"></iframe>
        <div class="music-controls">
          <button type="button" id="musicPrev">Предыдущая песня</button>
          <button type="button" id="musicNext">Следующая песня</button>
        </div>
        <div class="vibe-footnote">Нажми ▶ в аудиоплеере. После переключения песни её нужно запустить отдельно.</div>
        <a class="music-yandex-link" href="${yandexTrackUrl}" target="_blank" rel="noopener noreferrer">Открыть трек в Яндекс Музыке</a>
      </div>`;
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
      if (card.classList.contains("visible") && !host.querySelector("iframe")) renderMusic();
    });
    observer.observe(card, { attributes: true, attributeFilter: ["class"] });
    if (card.classList.contains("visible")) renderMusic();
  }
  document.addEventListener("slidechange",e=>{ if(e.detail===9) { /* daily page already populated */ } });
})();
