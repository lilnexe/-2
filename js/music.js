/* МУЗЫКА: играет файлы из папки music. Пока папка пустая, звучит мелодия-шкатулка */
(function setupMusic() {
  const player = document.getElementById("player"), playBtn = document.getElementById("trackPlay");
  const nameEl = document.getElementById("trackName");
  const audio = new Audio();
  audio.preload = "auto";
  let files = [], index = 0, started = false, playing = false, box = null, seed = DAY_IDX + 1;

  const onSite = location.hostname.endsWith(".github.io");
  const owner = onSite ? location.hostname.split(".")[0] : "lilnexe";
  const repo = onSite ? location.pathname.split("/")[1] : "-2";
  const isAudio = n => /\.(mp3|m4a|ogg|wav|aac)$/i.test(n);
  function setList(names) {
    files = shuffle(names.filter(isAudio).sort(), mulberry32(DAY_IDX * 17 + 3));
    index = 0;
    if (!files.length) return;
    stopBox();
    load();
    if (started && playing) play();
  }
  let cached = [];
  try { cached = JSON.parse(store("kat_music") || "[]"); } catch (e) {}
  if (cached.length) setList(cached);
  fetch(`https://api.github.com/repos/${owner}/${repo}/contents/music`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(list => {
      const names = list.map(f => f.name).filter(isAudio);
      store("kat_music", JSON.stringify(names));
      if (names.slice().sort().join() !== cached.filter(isAudio).sort().join()) setList(names);
    })
    .catch(() => {});

  const title = () => files.length ? files[index].replace(/\.[^.]+$/, "") : "Шкатулка дня 🎶";
  function load() { audio.src = "music/" + encodeURIComponent(files[index]); }
  function paint() { playBtn.textContent = playing ? "⏸" : "▶"; nameEl.textContent = title(); }

  /* своя мелодия: тихие «колокольчики», новая каждый день */
  function startBox() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!box) box = { ctx: new AC(), timer: null };
    box.ctx.resume();
    clearInterval(box.timer);
    const rnd = mulberry32(seed * 977);
    const scale = [262, 294, 330, 392, 440, 523, 587, 659, 784];
    const tune = Array.from({ length: 32 }, () => scale[Math.floor(rnd() * scale.length)]);
    let step = 0;
    const note = (freq, gain, len) => {
      const o = box.ctx.createOscillator(), g = box.ctx.createGain(), t = box.ctx.currentTime;
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(box.ctx.destination); o.start(t); o.stop(t + len);
    };
    box.timer = setInterval(() => {
      if (step % 8 === 0) note([131, 110, 87, 98][Math.floor(step / 8) % 4], 0.07, 2.6);
      if (step % 4 !== 3) note(tune[step % tune.length] * 2, 0.05, 1.3);
      step++;
    }, 380);
  }
  function stopBox() { if (box) { clearInterval(box.timer); box.ctx.suspend(); } }

  function play() {
    playing = true;
    if (files.length) {
      stopBox();
      audio.play().catch(() => { playing = false; paint(); });
    } else startBox();
    paint();
  }
  function pause() { playing = false; audio.pause(); stopBox(); paint(); }
  function skip(step) {
    if (files.length) { index = (index + step + files.length) % files.length; load(); }
    else seed += step;
    play();
  }
  let errors = 0;
  audio.addEventListener("playing", () => { errors = 0; });
  audio.addEventListener("ended", () => skip(1));
  audio.addEventListener("error", () => { if (playing && ++errors < files.length) skip(1); else pause(); });
  playBtn.onclick = () => playing ? pause() : play();
  document.getElementById("trackNext").onclick = () => skip(1);
  document.getElementById("trackPrev").onclick = () => skip(-1);

  // звук разрешён только после касания, поэтому запускаем прямо в момент раскрытия цветка
  isoStage.addEventListener("click", () => {
    if (!isBloomed || started) return;
    started = true; player.hidden = false; play();
  });
  let resume = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { resume = playing; if (playing) pause(); }
    else if (resume) play();
  });
})();
