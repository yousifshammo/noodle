/* Noodle's home page: the song you can draw on, the pour between moods, and the posters that play.
   The drawings themselves come from noodle.js. Nothing here talks to any server. */
(() => {
  "use strict";

  /* LAUNCH DAY: put the app's App Store address between the quotes, for example
     "https://apps.apple.com/app/id0000000000". Every "Coming soon" on the page becomes that link,
     and phones get a "Get Noodle" bar once the first screen has scrolled away. */
  const STORE = "";

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const q = new URLSearchParams(location.search);      // ?t=.62 and ?mood=ember hold one frame, for stills
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const calm = reduced || q.has("t") || !!(navigator.connection && navigator.connection.saveData);
  document.documentElement.classList.add("js");
  if (q.has("still")) document.documentElement.classList.add("shot");   // the drawing alone, for the picture shown without JavaScript
  if (q.get("face") === "web") document.documentElement.style.setProperty("--display", '"Archivo", sans-serif');   // see the title as Windows and Android do

  /* a mood: its name, the note it starts on, the five steps a line can land on (so whatever is drawn sounds
     good together), and its ground colour */
  const MOODS = {
    paper: ["Paper", 130.81, [0, 2, 4, 7, 9], "#F6F8F3"],
    dusk:  ["Dusk", 110, [0, 3, 5, 7, 10], "#1D45D8"],
    ember: ["Ember", 164.81, [0, 1, 5, 7, 8], "#C2301C"],
    moss:  ["Moss", 146.83, [0, 2, 3, 7, 9], "#0F6B40"],
    night: ["Night", 164.81, [0, 3, 5, 7, 10], "#15141B"]
  };

  /* ---------- sound: each pen has its own voice; a line's height is its pitch ---------- */
  const Sound = (() => {
    /* wave, loudness, attack, fade, octave */
    const VOICE = { keys: ["triangle", .22, .008, .5, 1], bass: ["sine", .34, .01, .45, .5], bells: ["sine", .16, .004, 1.1, 2], pluck: ["sawtooth", .09, .004, .22, 1], pad: ["sine", .14, .12, 1.3, 1] };
    let ac, out;
    function wake() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        /* on an iPhone, play even when the ringer switch is off, as the app does */
        try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (err) { /* older Safari: the switch decides */ }
        ac = new AC(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
      }
      if (ac.state === "suspended") ac.resume();
    }
    function note(pen, height, mood) {
      if (!ac) return;
      const v = VOICE[pen], m = MOODS[mood], step = Math.round(Math.max(0, Math.min(1, height)) * 12);
      const f = m[1] * v[4] * Math.pow(2, (12 * Math.floor(step / 5) + m[2][step % 5]) / 12);
      const t = ac.currentTime, g = ac.createGain(), o = ac.createOscillator();
      o.type = v[0]; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v[1], t + v[2]); g.gain.exponentialRampToValueAtTime(.0001, t + v[2] + v[3]);
      let last = g;
      if (pen === "pluck") { const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + .2); g.connect(lp); last = lp; }
      o.connect(g); last.connect(out); o.start(t); o.stop(t + v[2] + v[3] + .05);
      if (pen === "bells") { const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.frequency.value = f * 2.76; g2.gain.setValueAtTime(.05, t); g2.gain.exponentialRampToValueAtTime(.0001, t + .4); o2.connect(g2); g2.connect(out); o2.start(t); o2.stop(t + .45); }
    }
    return { wake, note };
  })();

  /* ---------- 1. the song ---------- */
  const hero = $(".hero"), scene = $(".scene"), stage = $(".stage"), back = $(".stage .back"), front = $(".stage .front");
  const wideMq = matchMedia("(min-width: 900px)");
  const D = N.D;
  /* shift and stretch a line: absolute points go through fx and fy, relative steps are scaled */
  const warp = (d, fx, fy, rx, ry) => d.replace(/([MLCQSTmlcqst])([^MLCQSTmlcqstAaZzHhVv]*)/g, (m, c, args) => {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number), abs = c === c.toUpperCase();
    return c + n.map((v, i) => (i % 2 ? (abs ? fy(v) : v * ry) : (abs ? fx(v) : v * rx)).toFixed(1)).join(",") + " ";
  });
  /* the wide song's two long lines, drawn on a sheet 1440 wide; they run far past both edges */
  const WATER = (() => {     // a hand-drawn wave: each rise and fall a little different, none growing out of hand
    const len = [88, 100, 84, 96, 92, 90], amp = [20, 24, 18, 22, 19, 23], end = [2, -3, 3, -2, 1, -1];
    let d = "M-700,696 c30,-20 60,-20 92,0 ";
    for (let i = 0; i < 42; i++) d += `s${Math.round(len[i % 6] * .66)},${amp[i % 6] * (i % 2 ? -1 : 1)} ${len[i % 6]},${end[i % 6]} `;
    return d;
  })();
  const HILLS = "M-700,660 C-560,672 -400,664 -260,656 C-140,648 -30,620 80,598 S270,630 380,616 S560,570 660,540 S800,450 880,442 S1010,540 1090,528 S1200,390 1262,384 S1400,480 1480,500 S1620,540 1720,528 S1900,470 2000,486 S2200,560 2300,540 S2500,500 2600,520";

  /* On a desktop the song fills the first screen, behind the words. Its lines are placed from what is on the
     page: the hills start under the words, the water runs above the pens, the sun sits in the sky between. */
  function composeWide() {
    const r = back.getBoundingClientRect(), s = Math.min(r.width / 1440, 1.2), W = r.width / s, H = r.height / s, ox = (W - 1440) / 2;
    const at = (el) => { const b = el.getBoundingClientRect(); return [(b.top - r.top) / s, (b.bottom - r.top) / s]; };
    const navB = at($(".hero .bar"))[1], wordsB = at($(".words"))[1], dockT = at($(".dock"))[0];
    const B = dockT - 30, T = Math.max(wordsB + 50, Math.min(B - 150, H * .58));
    const ky = Math.max(.4, Math.min(1.25, (B - T) / 118, (B - navB - 200) / 332));   // on a short window the hills flatten, so the house stays under the bar
    const fx = (x) => x + ox, fy = (y) => B - (716 - y) * ky;
    const hs = 1.5 * Math.max(.7, Math.min(1, ky)), hx = fx(1250), hy = fy(384) + 16 * hs / 1.5;          // the house stands on the second hill
    const skyT = navB + 12, room = fy(442) - 46 - skyT, ss = 1.7 * Math.max(.5, Math.min(1, room / 236)), sx = fx(856), sy = skyT + room / 2;
    const gap = fy(598) - wordsB, gy = fy(598) - 34, ga = Math.max(.3, Math.min(1, (gap - 64) / 90));   // the open sky under the words, where the invitation goes
    return {
      kind: "wide", vb: [W, H], par: "xMinYMin meet", sw: 13, ns: 1.6, pip: 1.45, top: navB + 22, bottom: B + 8, startX: fx(1152),
      guide: gap > 96 ? { d: warp("M150,0 q60,-90 124,-10 t124,-14 t124,10", (x) => x, () => gy, 1, ga), x: 44, y: gy - 6, size: 17 } : null,
      set: {
        pad: warp(WATER, fx, fy, 1, ky), bass: warp(HILLS, fx, fy, 1, ky),
        keys: N.xf(D.keys, hs, hx - 234 * hs, hy - 270 * hs), bells: N.xf(D.bells, ss, sx - 92 * ss, sy - 88 * ss),
        pluck: N.xf(N.BIRD1, 1.5, sx + 188 - 264, sy - 9 - 174) + N.xf(N.BIRD2, 1.5, fx(1349) - 399, navB + 56 - 114) + N.xf(N.SMOKE, hs, hx - 234 * hs, hy - 270 * hs)
      }
    };
  }
  /* On a phone the song has its own box under the words: wide and low when the box is short, the app's own
     tall canvas when there is room. */
  const composeLand = () => ({ kind: "land", vb: [390, 200], par: "xMidYMax meet", sw: 6, ns: .82, pip: .8, top: 0, bottom: 196, startX: 299, set: N.LAND,
    guide: { d: "M162,100 q14,-22 30,-5 t30,-3 t30,5 t24,-12", x: 162, y: 74, size: 14 } });
  const composeTall = () => ({ kind: "tall", vb: [360, 430], par: "xMidYMid meet", sw: 9, ns: 1, pip: 1, top: 10, bottom: 416, startX: 326, set: N.TALL,
    guide: { d: "M26,236 q22,-40 48,-6 t48,-6 t40,4", x: 26, y: 188, size: 14 } });
  const kindNow = () => { if (wideMq.matches) return "wide"; const r = back.getBoundingClientRect(); return r.height && r.width / r.height < 1.35 ? "tall" : "land"; };

  let C = null, mood = MOODS[q.get("mood")] ? q.get("mood") : "dusk", pen = "bells", rubbing = false;
  let lines = [], user = [], gone = new Set(), nd, lineEl, pipG, pips = [], guide = null, view = { x0: 0, x1: 1, y0: 0, y1: 1 };

  function measure() {
    const r = back.getBoundingClientRect(), m = back.getScreenCTM(); if (!m || !r.width) return;
    view = { x0: (r.left - m.e) / m.a, x1: (r.right - m.e) / m.a, y0: (r.top - m.f) / m.d, y1: (r.bottom - m.f) / m.d };
  }
  const LOOP = 20000;                                   // 8 bars at 96 bpm is 20 seconds
  let moving = !calm, sound = false, phase = null, phase0 = 0, t0 = 0, lastStep = -1, lastBar = 0, raf = 0, seen = true, popped = -1e9;
  function build(keep) {
    const kind = kindNow(), same = C && C.kind === kind;
    C = kind === "wide" ? composeWide() : kind === "tall" ? composeTall() : composeLand();
    for (const s of [back, front]) { s.setAttribute("viewBox", `0 0 ${C.vb[0].toFixed(1)} ${C.vb[1].toFixed(1)}`); s.setAttribute("preserveAspectRatio", C.par); s.replaceChildren(); }
    measure();
    if (kind === "land") C.top = view.y0 + 6;
    C.lineTop = C.top + 62 * C.ns;
    if (!(keep && same)) { user = []; gone = new Set(); }
    if (phase === null || (!same && !raf)) phase = q.has("t") && q.get("t") !== "start" ? +q.get("t") : (C.startX - view.x0) / (view.x1 - view.x0);   // start where Noodle stands clear of the sun, the birds and the house
    guide = null;
    if (C.guide && !user.length && !gone.size) {       // until the first line: a dotted line and two words, as on the app's first run
      guide = N.el("g", { class: "guide" }, back);
      N.el("path", { d: C.guide.d }, guide);
      const px = back.getScreenCTM().a || 1;             // the words stay the same size on screen however the drawing is scaled
      N.el("text", { x: C.guide.x, y: C.guide.y, "font-size": (Math.min(17, Math.max(13, C.guide.size * px)) / px).toFixed(2) }, guide).textContent = "Draw here.";
    }
    lines = N.strokes(back, C.set, C.sw).map((p, i) => { const s = { pen: p.dataset.pen, pts: N.sample(p), el: p }; if (gone.has(i)) { p.remove(); s.dead = true; } return s; });
    for (const u of user) { u.el = N.el("path", { d: u.d, class: "st", style: `stroke: var(--${u.pen})` }, back); u.el.style.strokeWidth = C.sw; }
    lineEl = N.el("line", { class: "playhead" }, back);
    pipG = N.el("g", {}, back); pips = [];
    nd = N.noodle(front, 0, 0, pen, C.ns);
    frame(performance.now());
  }
  function pip(i, x, y, k, pop) {
    if (!pips[i]) { const g = N.el("g", { class: "pip" }, pipG); N.el("circle", { r: 11, class: "ring" }, g); pips[i] = { g, dot: N.el("circle", { r: 4.6 }, g) }; }
    pips[i].g.style.display = ""; pips[i].g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(C.pip * pop).toFixed(3)})`); pips[i].dot.style.fill = `var(--${k})`;
  }
  const height = (y) => 1 - (y - C.lineTop) / (C.bottom - C.lineTop);

  const bars = $$(".strip i");
  function frame(now) {
    if (moving && raf) phase = (phase0 + (now - t0) / LOOP) % 1;
    const x = view.x0 + phase * (view.x1 - view.x0);
    nd.move(x, C.top);
    lineEl.setAttribute("x1", x); lineEl.setAttribute("x2", x); lineEl.setAttribute("y1", C.lineTop - 4); lineEl.setAttribute("y2", C.bottom);
    const hits = [];
    for (const s of lines.concat(user)) if (!s.dead) for (const y of N.crossings(s.pts, x)) if (y > C.lineTop && y < C.bottom + 24) hits.push([y, s.pen]);
    const step = Math.floor(phase * 64);
    if (step !== lastStep) {
      lastStep = step;
      if (moving && raf && hits.length && step % 2 === 0) popped = now;   // every note is seen as well as heard: the dots jump on the beat
      if (sound && moving) hits.slice(0, 6).forEach(([y, k]) => { if ((k === "bass" && step % 2) || (k === "pad" && step % 4)) return; Sound.note(k, height(y), mood); });
    }
    const pop = 1 + .4 * Math.max(0, 1 - (now - popped) / 170);
    hits.forEach((h, i) => pip(i, x, h[0], h[1], pop));
    for (let i = hits.length; i < pips.length; i++) pips[i].g.style.display = "none";
    nd.mouth(hits.length ? "sing" : "smile");
    const bar = Math.min(8, Math.floor(phase * 8) + 1);
    if (bar !== lastBar) { lastBar = bar; bars.forEach((b, i) => { b.className = i + 1 < bar ? "done" : i + 1 === bar ? "now" : ""; }); }
  }
  /* the loop only runs while the song is on screen and the tab is in front */
  const tick = (now) => { frame(now); raf = requestAnimationFrame(tick); };
  function sync() {
    const want = moving && seen && !document.hidden;
    if (want && !raf) { phase0 = phase; t0 = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!want && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(hero);
  document.addEventListener("visibilitychange", () => { sync(); if (document.hidden) stopTile(); });

  const play = $(".play"), playIc = $(".ic", play), playLabel = $(".label", play);
  function state() { const on = sound && moving; playIc.innerHTML = on ? N.IC.pause : N.IC.play; playLabel.textContent = on ? "Pause" : "Hear it sing"; play.setAttribute("aria-pressed", on ? "true" : "false"); }
  function go(on) { if (on) { Sound.wake(); stopTile(); sound = true; moving = true; } else { sound = false; moving = false; } sync(); state(); }
  const hush = () => { sound = false; state(); };            // a poster is playing: the big song keeps moving, quietly
  play.addEventListener("click", () => go(!(sound && moving)));

  /* Drawing. The listeners sit on the box around the drawing, not on the drawing itself: Safari only sends
     an SVG the touches that land on something painted, and most of a new song is empty sky.
     A mouse draws at once. A finger's line is only kept once it has moved a little, and the box is
     touch-action: pan-y, so a flick up or down on the song scrolls the page as it would anywhere else. */
  let cur = null, heard = 0, rub = false;
  const at = (e) => { const m = back.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  function trace() {
    const r = cur.raw; let d = `M${r[0][0].toFixed(1)},${r[0][1].toFixed(1)}`;
    if (r.length === 1) d += " h.1";
    for (let i = 1; i < r.length - 1; i++) d += ` Q${r[i][0].toFixed(1)},${r[i][1].toFixed(1)} ${((r[i][0] + r[i + 1][0]) / 2).toFixed(1)},${((r[i][1] + r[i + 1][1]) / 2).toFixed(1)}`;
    if (r.length > 1) d += ` L${r[r.length - 1][0].toFixed(1)},${r[r.length - 1][1].toFixed(1)}`;
    cur.d = d; cur.el.setAttribute("d", d);
  }
  function begin() {
    cur.sure = true; go(true);
    if (guide) { guide.remove(); guide = null; }
    cur.el = N.el("path", { class: "st", style: `stroke: var(--${cur.pen})` });
    cur.el.style.strokeWidth = C.sw; back.insertBefore(cur.el, lineEl); trace(); Sound.note(cur.pen, height(cur.raw[0][1]), mood);
  }
  /* the eraser: touch a line and the whole line lifts, as in the app */
  function erase(p) {
    let best = null, near = C.sw * 2.4;
    for (const s of lines.concat(user)) { if (s.dead) continue; for (const pt of s.pts) { const d = Math.hypot(pt[0] - p[0], pt[1] - p[1]); if (d < near) { near = d; best = s; } } }
    if (!best) return;
    best.dead = true; best.el.remove();
    const i = lines.indexOf(best); if (i > -1) gone.add(i); else user.splice(user.indexOf(best), 1);
    if (guide) { guide.remove(); guide = null; }
    if (!raf) frame(performance.now());
  }
  stage.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    if (e.pointerType === "mouse") e.preventDefault();
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* an old browser: it still works while the pointer stays inside */ }
    if (rubbing) { rub = true; erase(at(e)); return; }
    Sound.wake();
    cur = { pen, raw: [at(e)], el: null, sure: false, x: e.clientX, y: e.clientY };
    if (e.pointerType === "mouse") begin();
  });
  stage.addEventListener("pointermove", (e) => {
    if (rub) { erase(at(e)); return; }
    if (!cur) return;
    const p = at(e), l = cur.raw[cur.raw.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 3) return;
    cur.raw.push(p);
    if (!cur.sure) { if (Math.hypot(e.clientX - cur.x, e.clientY - cur.y) < 8) return; begin(); }
    trace();
    if (e.timeStamp - heard > 120) { heard = e.timeStamp; Sound.note(cur.pen, height(p[1]), mood); }
  });
  stage.addEventListener("pointerup", () => {
    rub = false; if (!cur) return;
    if (!cur.sure) begin();                              // a tap: one dot
    Sound.wake();                                        // a finger lifting is what lets an iPhone start the sound
    user.push({ pen: cur.pen, d: cur.d, el: cur.el, pts: N.sample(cur.el) }); cur = null;
  });
  stage.addEventListener("pointercancel", () => { rub = false; if (!cur) return; if (cur.el) cur.el.remove(); cur = null; });   // the page took the gesture: it was a scroll

  N.pens($(".pens"), pen, (k) => {
    rubbing = k === "eraser"; stage.classList.toggle("rubbing", rubbing);
    if (!rubbing) { pen = k; nd.pen(k); Sound.wake(); Sound.note(k, .5, mood); }
  }, true);

  /* ---------- the pour: pick a mood and it comes in from the left behind a wavy edge ---------- */
  const foot = $(".foot"), moodName = $(".mood-name"), theme = $('meta[name="theme-color"]'), swatches = {};
  const paint = (el, k) => { el.className = (el.className.replace(/\bm-\w+\b|\bdots\b/g, " ") + ` m-${k}` + (k === "paper" ? " dots" : "")).replace(/\s+/g, " ").trim(); };
  function label() {
    moodName.textContent = `Mood: ${MOODS[mood][0]}`;
    for (const k in swatches) swatches[k].setAttribute("aria-pressed", k === mood ? "true" : "false");
    if (theme) theme.content = MOODS[mood][3];
    document.body.style.backgroundColor = MOODS[mood][3];   // what shows past the top and the bottom of the page
  }
  function setMood(k, pourIn) {
    if (k === mood) return;
    const old = mood; mood = k;
    if (pourIn) {
      const ghost = scene.cloneNode(true);                    // the first screen as it was, frozen
      ghost.classList.add("ghost", reduced ? "fade" : "pour"); paint(ghost, old);
      ghost.setAttribute("aria-hidden", "true"); ghost.inert = true;
      for (const n of ghost.querySelectorAll("[id]")) n.removeAttribute("id");
      hero.appendChild(ghost);
      ghost.getBoundingClientRect(); ghost.classList.add("pouring");
      setTimeout(() => ghost.remove(), reduced ? 260 : 1150);
    }
    paint(hero, k); paint(scene, k); paint(foot, k); label();
  }
  for (const k in MOODS) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mood"; b.setAttribute("aria-label", MOODS[k][0]);
    b.innerHTML = `<i class="m-${k}${k === "paper" ? " dots" : ""}"></i>`;
    b.addEventListener("click", () => { Sound.wake(); setMood(k, true); });
    swatches[k] = b; $(".swatches").appendChild(b);
  }
  paint(hero, mood); paint(scene, mood); paint(foot, mood); label();
  if (q.has("pour") && MOODS[q.get("pour")]) {                // ?pour=ember&at=.5 holds the pour half way, for stills
    const to = q.get("pour"), g = scene.cloneNode(true); g.classList.add("ghost", "pour"); paint(g, mood); g.inert = true; hero.appendChild(g);
    g.style.webkitMaskPosition = g.style.maskPosition = `${100 - 100 * (+q.get("at") || .5)}% 0`;
    mood = to; paint(hero, to); paint(scene, to); paint(foot, to); label();
  }

  /* ---------- 2. the wall: every poster plays ---------- */
  let playing = null;
  function stopTile() { if (!playing) return; playing.stop(); playing = null; }
  function startTile(btn, song) {
    stopTile(); hush(); Sound.wake();
    const svg = $("svg.art", btn), glyph = $(".tile-go", btn), [x0, y0, w, h] = song.box.split(" ").map(Number);
    const ls = $$("path.st", svg).map((p) => ({ pen: p.dataset.pen, pts: N.sample(p) }));
    const g = N.el("g", {}, svg), line = N.el("line", { class: "playhead", y1: y0 - h, y2: y0 + h + 6 }, g), dots = [], sc = song.w ? 1.7 : .62;
    const began = performance.now(), PASS = 4200; let last = -1, id = 0;
    const step = (now) => {
      const ph = ((now - began) % PASS) / PASS, x = x0 + ph * w, hits = [];
      line.setAttribute("x1", x); line.setAttribute("x2", x);
      for (const s of ls) for (const y of N.crossings(s.pts, x)) hits.push([y, s.pen]);
      hits.forEach(([y, k], i) => {
        if (!dots[i]) { const d = N.el("g", { class: "pip" }, g); N.el("circle", { r: 11, class: "ring" }, d); dots[i] = { g: d, dot: N.el("circle", { r: 4.6 }, d) }; }
        dots[i].g.style.display = ""; dots[i].g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc})`); dots[i].dot.style.fill = `var(--${k})`;
      });
      for (let i = hits.length; i < dots.length; i++) dots[i].g.style.display = "none";
      const st = Math.floor(ph * 24);
      if (st !== last) { last = st; hits.slice(0, 5).forEach(([y, k]) => { if (k === "pad" && st % 3) return; Sound.note(k, 1 - (y - y0) / h, song.m); }); }
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    btn.setAttribute("aria-pressed", "true"); glyph.innerHTML = N.IC.pause;
    playing = { btn, stop() { cancelAnimationFrame(id); g.remove(); btn.setAttribute("aria-pressed", "false"); glyph.innerHTML = N.IC.play; } };
  }
  const rail = $(".rail");
  for (const song of N.SONGS) {
    const b = N.tile(song); b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", `Play ${song.t.join(" ")}. ${MOODS[song.m][0]}, ${song.len}.`);
    $(".tile-go", b).innerHTML = N.IC.play;
    b.addEventListener("click", () => (playing && playing.btn === b ? stopTile() : startTile(b, song)));
    b.setAttribute("data-wd-float", "");                       // every other poster is pasted over the foot of the title, on purpose
    rail.appendChild(b);
  }
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) stopTile(); }).observe(rail);

  /* ---------- 4 and 5: Noodle sits on the Plus poster, and stands on the last title ---------- */
  N.noodle($(".sitter"), 0, 0, "bells", 1, { look: [-1.1, .9], mouth: "smile" });
  N.noodle($(".stander"), 0, 0, "bells", 1, { look: [-1.3, .6], mouth: "smile" });

  /* the one thing to do before the app is out: pass the page on. The phone's own share sheet does the sending. */
  const share = $(".share");
  share.addEventListener("click", async () => {
    const page = { title: "Noodle", text: "Draw a line. Hear it sing.", url: location.origin + location.pathname };
    try {
      if (navigator.share) await navigator.share(page);
      else { await navigator.clipboard.writeText(page.url); share.textContent = "Link copied"; setTimeout(() => { share.textContent = "Send it to a friend"; }, 1800); }
    } catch (err) { /* they closed the sheet */ }
  });

  /* ---------- launch day ---------- */
  if (STORE) {
    document.documentElement.classList.add("has-store");
    const link = (text, cls) => { const a = document.createElement("a"); a.href = STORE; a.className = cls; a.textContent = text; return a; };
    for (const el of $$("[data-soon]")) {
      if (el.dataset.soon === "title") { el.children[0].textContent = "Get Noodle"; el.children[1].textContent = "on the App Store."; share.before(link("Get Noodle", "capsule get-it")); share.classList.add("quiet"); }
      else el.replaceWith(link(el.dataset.soon === "short" ? "Get Noodle" : "Get Noodle on the App Store", el.className));
    }
    const bar = $(".getbar"); bar.appendChild(link("Get Noodle on the App Store", "capsule"));
    new IntersectionObserver(([e]) => bar.classList.toggle("on", !e.isIntersecting)).observe(hero);
    new IntersectionObserver(([e]) => bar.classList.toggle("rest", e.isIntersecting)).observe($(".foot .acts"));   // never two "Get Noodle" buttons at once
  }

  /* ---------- start ---------- */
  N.refit(); build(false); state(); sync();
  /* the song is laid out from where the words and the pens are, so it is laid out again when they move */
  let again = 0;
  const relay = () => { cancelAnimationFrame(again); again = requestAnimationFrame(() => { if (!cur) build(true); }); };
  if (window.ResizeObserver) { const ro = new ResizeObserver(relay); ro.observe($(".words")); ro.observe(stage); }
  window.addEventListener("resize", relay);
})();
