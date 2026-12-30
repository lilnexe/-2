/* ФОН ДНЯ: цвета и летающие фигурки меняются каждый день и немного на каждой странице */
(function setupBackground() {
  const PALETTES = [
    ["#2a1228", "#e61e68", "#7b3fa8"], ["#101a33", "#3f6fd6", "#a14fc0"], ["#0f2622", "#1fa98a", "#7f9a2e"],
    ["#2b1712", "#e0702f", "#c23b6a"], ["#1b1236", "#7a55e0", "#2f86c9"], ["#2e0f1c", "#d63a55", "#e08a3c"],
    ["#0c2030", "#2aa6c4", "#4a55c9"], ["#24142e", "#c24fa8", "#e6a23c"]
  ];
  const season = TODAY.m === 12 || TODAY.m <= 2 ? ["❄️", "✨", "🤍"] : TODAY.m <= 5 ? ["🌸", "🌷", "🦋"]
    : TODAY.m <= 8 ? ["☀️", "🍓", "🐚"] : ["🍂", "🍁", "✨"];
  const SHAPES = [season, ["💖", "💕", "💗"], ["⭐", "🌙", "✨"], ["🫧", "🤍", "🫧"], season];
  const [base, a, b] = PALETTES[DAY_IDX % PALETTES.length];
  const shapes = SHAPES[DAY_IDX % SHAPES.length];
  document.body.style.background = `radial-gradient(circle at 50% 35%, ${base} 0%, #0d0611 75%)`;
  const bg = document.getElementById("bg");
  [[a, "-25vmax", "-20vmax"], [b, "45vh", "35vw"]].forEach(([color, top, left]) => {
    const blob = document.createElement("b");
    Object.assign(blob.style, { background: color, top, left });
    bg.appendChild(blob);
  });
  const rnd = mulberry32(DAY_IDX + 101);
  for (let i = 0; i < 16; i++) {
    const f = document.createElement("i");
    f.textContent = shapes[i % shapes.length];
    f.style.left = rnd() * 96 + "%";
    f.style.fontSize = 10 + rnd() * 16 + "px";
    f.style.animationDuration = 14 + rnd() * 18 + "s";
    f.style.animationDelay = -rnd() * 30 + "s";
    bg.appendChild(f);
  }
  document.addEventListener("slidechange", e => { bg.style.filter = `hue-rotate(${(e.detail % 6) * 14 - 35}deg)`; });
})();
