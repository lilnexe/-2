/* Ежедневный вайб и музыкальная открытка */
(() => {
  const themes = [
    ["#f8dce8","#dcecff","rgba(255,255,255,.62)"],
    ["#e4dcff","#ffe4d8","rgba(255,255,255,.58)"],
    ["#d9f0e5","#dce8ff","rgba(255,255,255,.62)"],
    ["#ffe7c9","#f6dce9","rgba(255,255,255,.58)"],
    ["#d8e9f5","#e9ddff","rgba(255,255,255,.62)"],
    ["#f6dce0","#e6e2ff","rgba(255,255,255,.6)"],
    ["#d9e8d2","#f7e7c9","rgba(255,255,255,.58)"]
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

  const tracks = [
    ["Моя любовь","43ScNT79o50"],
    ["Романс","29lSd5ucOOI"],
    ["Выхода нет","SDTD4pL0mLc"],
    ["Орбит без сахара","t-OvHZbID5s"]
  ];
  let trackIndex = seed % tracks.length;
  const host = document.getElementById("postcardMusic");
  function renderMusic(autoplay=false) {
    if(!host) return;
    const [name,id]=tracks[trackIndex];
    host.innerHTML = `<div class="music-panel"><div class="music-title">Музыка для этой открытки — «${name}», Сплин</div><iframe class="music-frame" title="Сплин — ${name}" src="https://www.youtube-nocookie.com/embed/${id}?rel=0${autoplay?'&autoplay=1':''}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><div class="music-controls"><button type="button" id="musicPrev">Предыдущая</button><button type="button" id="musicNext">Следующая</button></div><div class="vibe-footnote">Нажми на видео, чтобы включить звук. Треки воспроизводятся через YouTube.</div></div>`;
    host.querySelector("#musicPrev").addEventListener("click",()=>{trackIndex=(trackIndex+tracks.length-1)%tracks.length;renderMusic(true)});
    host.querySelector("#musicNext").addEventListener("click",()=>{trackIndex=(trackIndex+1)%tracks.length;renderMusic(true)});
  }
  const heart=document.getElementById("heartBtn");
  if(heart) heart.addEventListener("click",()=>renderMusic(true));
  document.addEventListener("slidechange",e=>{ if(e.detail===9) { /* daily page already populated */ } });
  // expose menu item without changing existing navigation logic
  const menu=document.getElementById("menuGrid");
  if(menu) {
    const b=document.createElement("button");
    const i=document.createElement("span"), t=document.createTextNode("Какое ты эмодзи по вайбу?");
    i.textContent="🌟"; b.append(i,t);
    b.addEventListener("click",()=>goToSlide(9));
    menu.append(b);
  }
})();
