/* Noodle's own art, ported from the app's design files (design/mockup.html): the character, the pens and
   the songs, and the rule that fits a poster title to its measure. Nothing here is new drawing; the website
   shows what the app shows. home.js uses it. */
const N = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const PENS = ["keys", "bass", "bells", "pluck", "pad"];
  const NAMES = { keys: "Keys", bass: "Bass", bells: "Bells", pluck: "Pluck", pad: "Hum" };
  const TILT = { keys: -3, bass: 2, bells: 0, pluck: -2, pad: 3 };
  const ORDER = ["pad", "bass", "keys", "bells", "pluck"];

  /* "Hill behind school": hills (bass), a house (keys), a sun (bells), birds and smoke (pluck), water (hum). 360 x 430. */
  const D = {
    pad:   "M-52,398 q20,-18 44,-2 t44,2 t50,-3 t42,4 t48,-2 t46,1 t44,-2 t50,3 t44,-1 t46,2",
    bass:  "M-46,374 C-30,360 -20,352 -6,338 C28,298 72,266 108,300 C130,322 152,332 176,296 C198,260 234,230 262,262 C290,294 322,320 366,300 C380,294 394,300 410,312",
    keys:  "M207,270 l1,-47 M198,228 l36,-34 l33,31 M261,221 l2,46 M226,267 l1,-23 l16,1 l-1,21",
    bells: "M68,76 C72,50 110,48 121,74 C132,102 110,126 86,120 C64,114 54,92 72,70 M92,40 l2,-17 M125,55 l12,-10 M139,90 l16,3 M122,120 l9,13 M88,135 l-3,15 M58,118 l-13,9 M46,86 l-16,-4 M62,55 l-9,-12",
    pluck: "M176,116 q9,-16 22,-1 q12,-13 21,3 M266,76 q8,-13 18,-1 q10,-10 17,2 M252,188 q-12,-9 -1,-21 q11,-9 -2,-21"
  };
  const SONGS = [
    { t: ["Hill behind", "school"], m: "dusk", when: "Today", len: "0:20", d: D, box: "0 30 360 400", w: 14 },
    { t: ["Nan's", "kettle"], m: "ember", when: "Yesterday", len: "0:16", box: "0 0 180 130", d: {
        keys: "M54,112 l-9,-52 l93,-2 l-7,55 z M58,58 q30,-36 66,-1",
        bass: "M137,70 q27,-3 30,-30 M45,76 q-25,5 -22,32",
        bells: "M80,36 q-13,-11 -1,-23 q11,-11 -2,-22 M106,34 q-12,-12 0,-23 q12,-11 -1,-21",
        pad: "M8,124 q16,-10 30,-1 t30,1 t32,-2 t30,2 t34,-1" } },
    { t: ["Cat on", "the fence"], m: "paper", when: "Saturday", len: "0:24", box: "0 0 180 110", d: {
        bass: "M-6,66 l192,-3 M17,46 l-2,62 M53,49 l1,58 M88,45 l-1,62 M125,48 l2,60 M160,44 l-1,64",
        keys: "M78,46 q-7,-33 13,-40 l-5,-15 l15,10 q8,-3 14,0 l13,-11 l-3,16 q21,8 15,39",
        pad: "M132,42 q29,-7 26,-36",
        bells: "M100,16 h.1 M116,16 h.1" } },
    { t: ["Bus 47 in", "the rain"], m: "night", when: "22 Nov", len: "0:32", box: "0 0 180 110", d: {
        keys: "M30,72 l1,-36 q1,-9 10,-9 l104,2 q10,1 10,10 l-1,35 l-126,-1 M52,40 l21,1 l-1,16 l-21,-1 z M86,41 l21,0 l0,16 l-21,1 z M120,41 l21,1 l-1,16 l-20,-1 z",
        bass: "M53,73 a11,11 0 1,0 22,2 a11,11 0 1,0 -23,-3 M111,74 a11,11 0 1,0 22,1 a11,11 0 1,0 -23,-2",
        pad: "M-10,100 q15,-11 31,-1 t33,1 t31,-2 t34,2 t30,-1 t34,1",
        pluck: "M40,-8 l-7,20 M84,-12 l-9,21 M126,-6 l-7,19 M164,-10 l-8,22 M14,6 l-6,15" } },
    { t: ["Maths was", "boring"], m: "moss", when: "19 Nov", len: "0:12", box: "0 0 180 110", d: {
        bells: "M92,54 a6,6 0 1,1 11,1 a14,13 0 1,1 -27,-2 a22,21 0 1,1 43,3 a29,28 0 1,1 -58,-4",
        pluck: "M-4,22 l17,-15 l19,17 l17,-18 l18,16 l19,-15 l17,17 l18,-17 l19,16 l17,-16",
        pad: "M-10,100 q15,-12 31,-1 t33,1 t31,-2 t34,2 t30,-1 t34,1" } },
    { t: ["Sunday", "swim"], m: "dusk", when: "15 Nov", len: "0:08", box: "0 0 180 110", d: {
        keys: "M-12,84 q19,-96 38,-6 t38,4 t38,-6 t38,4 t38,-4 t38,2", pad: "M-10,104 q15,-11 31,-1 t33,1 t31,-2 t34,2 t30,-1 t34,1" } }
  ];

  /* move a drawing to a new place: scale, then shift */
  const xf = (d, s, tx, ty) => d.replace(/([MLCQSTmlcqst])([^MLCQSTmlcqstAaZzHhVv]*)/g, (m, c, args) => {
    const nums = args.trim().split(/[\s,]+/).filter(Boolean).map(Number), abs = c === c.toUpperCase();
    return c + nums.map((v, i) => (abs ? v * s + (i % 2 ? ty : tx) : v * s).toFixed(1)).join(",") + " ";
  });
  const BIRD1 = "M176,116 q9,-16 22,-1 q12,-13 21,3", BIRD2 = "M266,76 q8,-13 18,-1 q10,-10 17,2", SMOKE = "M252,188 q-12,-9 -1,-21 q11,-9 -2,-21";
  /* the same song laid out wide and low (390 x 200), for a short canvas */
  const LAND = {
    pad: "M-40,186 q14,-12 30,-1 t30,1 t34,-2 t29,3 t33,-1 t32,1 t30,-1 t34,2 t30,-1 t32,1 t30,-2 t33,2 t32,-1 t30,1",
    bass: "M-30,170 C10,160 40,150 70,146 S120,158 150,150 S200,118 225,112 S262,140 285,136 S318,96 336,94 S372,120 420,128",
    keys: xf(D.keys, .5, 219, -37), bells: xf(D.bells, .55, 60, 8),
    pluck: xf(BIRD1, .6, 90, -36) + xf(BIRD2, .6, 100, -16) + xf(SMOKE, .5, 219, -37) };
  /* and tall (360 x 430, the app's own canvas), with the hills and the water run past both edges */
  const TALL = Object.assign({}, D, {
    pad: "M-140,398 q20,-18 44,-2 t44,2 t50,-3 t42,4 t48,-2 t46,1 t44,-2 t50,3 t44,-1 t46,2 t44,-2 t46,2 t44,-1 t46,2",
    bass: "M-130,402 C-100,396 -66,388 -46,374 C-30,360 -20,352 -6,338 C28,298 72,266 108,300 C130,322 152,332 176,296 C198,260 234,230 262,262 C290,294 322,320 366,300 C380,294 394,300 410,312 C430,326 458,334 490,328" });

  /* every "M" starts its own path, so a playhead can count where it crosses each one */
  const split = (d) => d.split(/(?=M)/).map(s => s.trim()).filter(Boolean);
  function strokes(svg, set = D, width) {
    const made = [];
    for (const k of ORDER) if (set[k]) for (const d of split(set[k])) {
      const p = el("path", { d, class: "st", style: `stroke: var(--${k})` }, svg);
      if (width) p.style.strokeWidth = width;
      p.dataset.pen = k; made.push(p);
    }
    return made;
  }

  /* where a playhead at x meets a line: walk the path in small steps and look for the steps that straddle x */
  const sample = (p) => { const L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / 6)), pts = []; for (let i = 0; i <= n; i++) { const t = p.getPointAtLength(L * i / n); pts.push([t.x, t.y]); } return pts; };
  const crossings = (pts, x) => { const ys = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if (a[0] === b[0] || (a[0] - x) * (b[0] - x) > 0) continue; const y = a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); if (!ys.some(v => Math.abs(v - y) < 10)) ys.push(y); } return ys; };

  function noodle(svg, x, top, pen, scale = 1, pose = {}) {
    const look = pose.look || [0.7, 1.0];
    const g = el("g", { class: "nd", transform: `translate(${x} ${top}) scale(${scale})`, style: `--pen: var(--${pen})` }, svg);
    const body = "M0,56 q-11,-10 0,-20 q11,-10 0,-20 q-8,-8 0,-15";
    el("path", { d: body, style: "stroke: var(--deep); stroke-width: 22; fill: none; stroke-linecap: round; stroke-linejoin: round" }, g);
    el("path", { d: body, style: "stroke: var(--pen); stroke-width: 16.5; fill: none; stroke-linecap: round; stroke-linejoin: round" }, g);
    for (const ex of [-4.6, 5]) {
      el("circle", { cx: ex, cy: 1.6, r: 4.3, style: "fill: #fff; stroke: var(--deep); stroke-width: 1.8" }, g);
      el("circle", { cx: ex + look[0], cy: 1.6 + look[1], r: 1.9, style: "fill: var(--deep)" }, g);
    }
    const sing = el("path", { d: "M-6,8.2 h12 a6,7.4 0 0 1 -12,0 z", style: "fill: var(--deep)" }, g);
    const smile = el("path", { d: "M-3.6,9.8 q3.8,3.6 7.6,0", style: "fill: none; stroke: var(--deep); stroke-width: 2; stroke-linecap: round" }, g);
    const mouth = (m) => { sing.style.display = m === "sing" ? "" : "none"; smile.style.display = m === "sing" ? "none" : ""; };
    mouth(pose.mouth || "sing");
    return { g, mouth, pen: (k) => g.style.setProperty("--pen", `var(--${k})`), move: (nx, nt, s = scale) => g.setAttribute("transform", `translate(${nx} ${nt}) scale(${s})`) };
  }

  function pens(row, selected, onPick, eraser) {
    const line = "stroke: var(--deep); stroke-width: 2.5; stroke-linejoin: round";
    const buttons = {};
    for (const k of PENS) {
      const b = document.createElement("button");
      b.className = "pen"; b.type = "button"; b.setAttribute("aria-pressed", k === selected ? "true" : "false");
      const name = document.createElement("span"); name.textContent = NAMES[k]; b.appendChild(name);
      const v = el("svg", { viewBox: "0 0 46 70", "aria-hidden": "true" }, b);
      const g = el("g", { transform: `rotate(${TILT[k]} 23 60)` }, v);
      const off = el("g", { class: "cap-off" }, g);   /* in your hand: the tip shows */
      el("path", { d: "M17,20 L20,5 Q23,1 26,5 L29,20 Z", style: `fill: var(--${k}); ${line}` }, off);
      el("rect", { x: 13, y: 16, width: 20, height: 15, rx: 4, style: `fill: var(--${k}); ${line}` }, off);
      el("rect", { x: 8, y: 28, width: 30, height: 41, rx: 8, style: `fill: var(--${k}); ${line}` }, g);
      el("rect", { x: 8, y: 44, width: 30, height: 12, style: `fill: #fff; ${line}` }, g);
      const on = el("g", { class: "cap-on" }, g);
      el("rect", { x: 5, y: 3, width: 36, height: 31, rx: 10, style: `fill: var(--${k}); ${line}` }, on);
      el("rect", { x: 11, y: 9, width: 5, height: 18, rx: 2.5, style: "fill: #fff; opacity: .5" }, on);
      b.addEventListener("click", () => pick(k));
      buttons[k] = b; row.appendChild(b);
    }
    if (eraser) {    /* the sixth sticker, as in the app: touch a line with it and the whole line lifts */
      const b = document.createElement("button");
      b.className = "pen rubber"; b.type = "button"; b.setAttribute("aria-pressed", "false");
      const name = document.createElement("span"); name.textContent = "Eraser"; b.appendChild(name);
      const v = el("svg", { viewBox: "0 0 46 70", "aria-hidden": "true" }, b), g = el("g", { transform: "rotate(3 23 60)" }, v);
      el("rect", { x: 8, y: 20, width: 30, height: 49, rx: 8, style: `fill: #fff; ${line}` }, g);
      el("path", { d: "M8,40 h30 v21 a8,8 0 0 1 -8,8 h-14 a8,8 0 0 1 -8,-8 z", style: `fill: var(--deep); ${line}` }, g);
      b.addEventListener("click", () => pick("eraser"));
      buttons.eraser = b; row.appendChild(b);
    }
    function pick(k) { for (const p in buttons) buttons[p].setAttribute("aria-pressed", p === k ? "true" : "false"); if (onPick) onPick(k); }
    return buttons;
  }

  /* a song on the wall: a button, because tapping it plays the song */
  function tile(song) {
    const b = document.createElement("button"); b.type = "button"; b.className = "song";
    b.innerHTML = `<span class="tile m-${song.m}${song.m === "paper" ? " dots" : ""}"><span class="title display fit" data-cap=".31">${song.t.map(l => `<span>${l}</span>`).join("")}</span>
      <svg class="art" viewBox="${song.box}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"></svg><span class="tile-go" aria-hidden="true"></span></span>
      <span class="when"><b>${song.when}</b><span>${song.len}</span></span>`;
    strokes(b.querySelector("svg"), song.d, song.w);
    return b;
  }

  /* Poster titles: every line set to the same measure, like a printed gig poster. data-cap is a share of the
     measure; a capped line that is nearly flush tracks out to it, a short one stays ragged (the app's rule). */
  function fit() {
    for (const h of document.querySelectorAll(".fit")) {
      const measure = h.clientWidth; if (measure <= 0) continue;
      const cap = h.dataset.cap ? measure * parseFloat(h.dataset.cap) : Infinity;
      const flushAt = measure * 0.985, info = [];
      for (const line of h.children) {
        line.style.letterSpacing = "";
        let size = 100;
        for (let pass = 0; pass < 4; pass++) {
          line.style.fontSize = size.toFixed(2) + "px";
          const wide = line.getBoundingClientRect().width; if (wide <= 0) break;
          size = Math.min(cap, size * measure / wide);
        }
        size = Math.floor(size * 100) / 100;
        line.style.fontSize = size.toFixed(2) + "px";
        const n = line.textContent.length;
        let gap = n > 1 ? (flushAt - line.getBoundingClientRect().width) / (n - 1) : 0;
        if (gap <= 0.5) gap = 0;
        info.push({ line, size, gap, n });
      }
      /* the app's rule: a line a hair short is tracked out to the measure; a clearly shorter one is tracked
         only when every line of the title can be made flush, otherwise it stays ragged */
      const flush = info.every(i => i.gap <= i.size * 0.1 && i.n > 1);
      for (const i of info) {
        const track = i.gap === 0 || i.gap <= i.size * 0.035 ? i.gap : flush ? i.gap : 0;
        if (track) i.line.style.letterSpacing = (track - 0.006 * i.size).toFixed(2) + "px";
      }
    }
  }
  /* Fit again whenever a line's own width changes: a web font arriving late, a device swapping in its own
     fonts, the text being translated, the window being resized. */
  let watcher = null, queued = 0;
  const later = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(fit); };
  function refit() {
    fit();
    if (!watcher && window.ResizeObserver) {
      watcher = new ResizeObserver(later);
      for (const h of document.querySelectorAll(".fit")) { watcher.observe(h); for (const line of h.children) watcher.observe(line); }
    }
    if (document.fonts) { if (document.fonts.ready) document.fonts.ready.then(later); if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", later); }
  }
  window.addEventListener("resize", later);

  const IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.3v13.4a1 1 0 0 0 1.5.86l11-6.7a1 1 0 0 0 0-1.72l-11-6.7A1 1 0 0 0 8 5.3z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect fill="currentColor" x="6" y="4.5" width="4.4" height="15" rx="1.4"/><rect fill="currentColor" x="13.6" y="4.5" width="4.4" height="15" rx="1.4"/></svg>'
  };
  return { el, PENS, NAMES, D, LAND, TALL, BIRD1, BIRD2, SMOKE, xf, SONGS, split, sample, crossings, strokes, noodle, pens, tile, fit, refit, IC };
})();
