// Hintergrund des Einstiegs: Punktkarte Europa–Asien mit Hamburg, Peking und Flugbogen.
// Die Logos steigen schon während des Drucks aus ihrer Stadt auf und schweben blass im Hintergrund;
// in der Nähe des Zeigers werden sie heller (im hellen Design ganz nah farbig). Demo: claude/website/hero-skyline.html
import MASK from '../data/eurasia-mask.json';

export function initHeroMap() {
  const hero = document.getElementById('hero');
  const mc = document.getElementById('hero-map');
  const layer = document.getElementById('hero-logos');
  if (!hero || !mc || !layer) return;
  const mx = mc.getContext('2d');
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const hex = (v) => { let s = (v || '').trim().replace('#', ''); if (s.length === 3) s = s.split('').map((c) => c + c).join(''); const n = parseInt(s || '888888', 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  let muted = [139, 151, 167], accent = [255, 148, 64], light = false, dpr = 1;
  const readColors = () => { const cs = getComputedStyle(root); muted = hex(cs.getPropertyValue('--muted')); accent = hex(cs.getPropertyValue('--accent')); const bg = hex(cs.getPropertyValue('--bg')); light = (bg[0] * 299 + bg[1] * 587 + bg[2] * 114) / 1000 > 140; };

  // Zeiger wie in Background.astro (ohne Maus wandert ein „Geist“ über die Seite)
  const ptr = { x: innerWidth * 0.66, y: innerHeight * 0.4, tx: innerWidth * 0.66, ty: innerHeight * 0.4, last: -1e9, inside: false };
  const onPtr = (e) => { ptr.tx = e.clientX; ptr.ty = e.clientY; ptr.last = performance.now(); ptr.inside = true; };
  addEventListener('pointermove', onPtr, { passive: true }); addEventListener('pointerdown', onPtr, { passive: true });
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) ptr.inside = false; });
  let ghost = 1;
  const movePtr = (t) => {
    const idle = !ptr.inside || t - ptr.last > 2600;
    ghost += ((idle ? 1 : 0) - ghost) * 0.03;
    const gx = innerWidth * (0.62 + 0.26 * Math.cos(t * 0.00031)), gy = innerHeight * (0.42 + 0.2 * Math.sin(t * 0.00047));
    ptr.x += (ptr.tx * (1 - ghost) + gx * ghost - ptr.x) * 0.16; ptr.y += (ptr.ty * (1 - ghost) + gy * ghost - ptr.y) * 0.16;
  };

  // ---------- Karte ----------
  const HH = [9.99, 53.55], BJ = [116.4, 39.9];
  let M = null;
  const buildMap = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = hero.clientWidth, h = hero.clientHeight, narrow = w < 700;
    const lon0 = narrow ? -2 : -14, lon1 = narrow ? 126 : 150, st = narrow ? 2 : 1;
    // Breit: Karte rechts so groß, dass Hamburg rechts neben dem Einleitungstext liegt
    let mw = w, left = 0;
    if (!narrow) {
      const lead = hero.querySelector('.lead'), hr = hero.getBoundingClientRect();
      const textRight = lead ? lead.getBoundingClientRect().right - hr.left : w * 0.5;
      const fHH = (HH[0] - lon0) / (lon1 - lon0);
      mw = clamp((w - textRight - 40) / (1 - fHH), w * 0.4, w * 0.62); left = w - mw;
    }
    const pitch = mw / ((lon1 - lon0) / st), rowP = pitch * 1.12;
    const rows = MASK.rows.length, mh = Math.ceil((rows / st) * rowP) + 10;
    mc.width = mw * dpr; mc.height = mh * dpr; mc.style.width = mw + 'px'; mc.style.height = mh + 'px'; mc.style.left = left + 'px';
    mx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = (lon, lat) => [(lon - lon0) / st * pitch + pitch / 2, (MASK.LAT0 - lat) / st * rowP + rowP / 2];
    const pts = [];
    for (let r = 0; r < rows; r += st) for (let c = 0; c < MASK.rows[r].length; c += st) {
      const lon = MASK.LON0 + c, lat = MASK.LAT0 - r;
      if (lon < lon0 || lon > lon1 || MASK.rows[r][c] !== '1') continue;
      const [x, y] = P(lon, lat); pts.push({ x, y });
    }
    M = { w: mw, mh, left, pts, hh: P(...HH), bj: P(...BJ), top: h - mh, rDot: Math.max(1.1, pitch * 0.22), narrow };
  };
  let revealT0 = -1;
  const drawMap = (t) => {
    mx.clearRect(0, 0, M.w, M.mh);
    const rect = mc.getBoundingClientRect();
    const px = ptr.x - rect.left, py = ptr.y - rect.top;
    const rev = revealT0 < 0 ? 0 : reduce ? 1e9 : (t - revealT0) * 0.9;
    const base = light ? 0.34 : 0.3, R = 130;
    mx.fillStyle = rgba(muted, base); mx.beginPath(); const hot = [];
    for (const p of M.pts) {
      const dr = Math.hypot(p.x - M.hh[0], p.y - M.hh[1]);
      if (dr > rev) continue;
      const edge = clamp((rev - dr) / 120);
      const d = Math.hypot(px - p.x, py - p.y); let f = d < R ? 1 - d / R : 0; f *= f;
      if (f > 0.03 || edge < 1) hot.push([p, f, edge]); else mx.rect(p.x - M.rDot, p.y - M.rDot, M.rDot * 2, M.rDot * 2);
    }
    mx.fill();
    for (const [p, f, edge] of hot) {
      mx.fillStyle = f > 0.03 ? rgba(accent, Math.min(0.9, 0.15 + f * 0.8)) : rgba(muted, base * edge + (1 - edge) * 0.8);
      mx.beginPath(); mx.arc(p.x, p.y, M.rDot * (1 + f * 1.1 + (1 - edge) * 0.8), 0, Math.PI * 2); mx.fill();
    }
    const vis = clamp((rev - Math.hypot(M.bj[0] - M.hh[0], M.bj[1] - M.hh[1])) / 300);
    if (vis > 0) {
      const [ax, ay] = M.hh, [bx, by] = M.bj, cx = (ax + bx) / 2, cy = Math.min(ay, by) - (bx - ax) * 0.32;
      mx.save(); mx.globalAlpha = vis * 0.75; mx.strokeStyle = rgba(accent, 1); mx.lineWidth = 1.4; mx.setLineDash([3, 7]); mx.lineDashOffset = reduce ? 0 : -t * 0.02;
      mx.beginPath(); mx.moveTo(ax, ay); mx.quadraticCurveTo(cx, cy, bx, by); mx.stroke(); mx.restore();
      const u = reduce ? 0.25 : ((t / 1000) % 10) / 10, s = u < 0.5 ? u * 2 : (1 - u) * 2, k = 0.5 - 0.5 * Math.cos(s * Math.PI);
      const q = (k2) => [(1 - k2) * (1 - k2) * ax + 2 * (1 - k2) * k2 * cx + k2 * k2 * bx, (1 - k2) * (1 - k2) * ay + 2 * (1 - k2) * k2 * cy + k2 * k2 * by];
      const [qx, qy] = q(k), [nx, ny] = q(clamp(k + (u < 0.5 ? 0.01 : -0.01)));
      mx.save(); mx.globalAlpha = vis; mx.translate(qx, qy); mx.rotate(Math.atan2(ny - qy, nx - qx)); mx.fillStyle = rgba(accent, 1);
      mx.beginPath(); mx.moveTo(10, 0); mx.lineTo(-7, -6); mx.lineTo(-4, 0); mx.lineTo(-7, 6); mx.closePath(); mx.fill(); mx.restore();
    }
    [[M.hh, 'HAMBURG', 1], [M.bj, 'PEKING · 北京', vis]].forEach(([c, label, a]) => {
      if (a <= 0) return;
      const pulse = reduce ? 0.4 : (t / 1600) % 1;
      mx.save(); mx.globalAlpha = a;
      mx.strokeStyle = rgba(accent, 0.6 * (1 - pulse)); mx.lineWidth = 1.5; mx.beginPath(); mx.arc(c[0], c[1], 4 + pulse * 18, 0, Math.PI * 2); mx.stroke();
      mx.fillStyle = rgba(accent, 1); mx.beginPath(); mx.arc(c[0], c[1], 4, 0, Math.PI * 2); mx.fill();
      mx.fillStyle = rgba(muted, 0.9); mx.font = `500 ${M.narrow ? 10 : 11}px "JetBrains Mono Variable", ui-monospace, monospace`; mx.fillText(label, c[0] + 10, c[1] + 18);
      mx.restore();
    });
  };

  // ---------- Logos ----------
  const items = [...layer.querySelectorAll('.bl')].map((el) => ({
    el, col: el.querySelector('.col'), city: el.dataset.city,
    rest: el.dataset.rest.split(',').map(Number), restN: el.dataset.restN.split(',').map(Number),
  }));
  let flyT0 = -1;
  const drawLogos = (t) => {
    const w = hero.clientWidth, h = hero.clientHeight, hr = hero.getBoundingClientRect();
    items.forEach((b, i) => {
      const ew = b.el.offsetWidth, eh = b.el.offsetHeight;
      const r = M.narrow ? b.restN : b.rest;
      const rx = r[0] * w - (M.narrow ? 0 : ew / 2), ry = Math.min(r[1] * h, h - eh - 20) - eh / 2;
      const c = b.city === 'bj' ? M.bj : M.hh, sx = M.left + c[0] - ew / 2, sy = M.top + c[1] - eh / 2;
      const e = flyT0 < 0 ? 0 : reduce ? 1 : easeOut(clamp((t - flyT0 - i * 260) / 1500));
      const bob = reduce ? 0 : Math.sin(t * 0.0007 + i * 1.7) * 5 * e;
      const x = lerp(sx, rx, e), y = lerp(sy, ry, e) + bob - Math.sin(e * Math.PI) * 60;
      const d = Math.hypot(ptr.x - (hr.left + x + ew / 2), ptr.y - (hr.top + y + eh / 2));
      const near = clamp(1 - d / (M.narrow ? 140 : 240)), n2 = near * near;
      const base = light ? 0.24 : 0.2;
      b.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(lerp(0.25, 1, e) * (1 + n2 * 0.08)).toFixed(3)})`;
      b.el.style.opacity = (clamp(e * 2) * (base + (0.95 - base) * n2)).toFixed(3);
      if (b.col) b.col.style.opacity = light ? clamp((near - 0.55) * 3).toFixed(3) : '0'; // farbig nur auf hellem Grund lesbar
    });
  };

  // ---------- Ablauf ----------
  let raf = 0, visible = true;
  const loop = (t) => { if (!reduce) movePtr(t); drawMap(t); drawLogos(t); raf = visible && !reduce ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const rebuild = () => { buildMap(); kick(); };
  readColors(); buildMap();
  new ResizeObserver(rebuild).observe(hero);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
  new MutationObserver(() => { readColors(); kick(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { readColors(); kick(); });
  new IntersectionObserver((es) => { visible = es.some((e) => e.isIntersecting); if (visible) kick(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) kick(); });
  // Logos fliegen gleichzeitig mit dem Druck los (kurz nach dem Start, damit Hamburg auf der Karte schon da ist)
  const onStart = () => { const now = performance.now(); revealT0 = now + (reduce ? 0 : 500); flyT0 = now + (reduce ? 0 : 650); kick(); };
  const onDone = () => { if (flyT0 < 0) flyT0 = performance.now(); kick(); if (reduce) setTimeout(kick, 50); };
  addEventListener('hero:print-start', onStart);
  addEventListener('hero:printed', onDone);
  if (window.__heroState === 'printing') onStart();
  if (window.__heroState === 'done') { onStart(); onDone(); }
  kick();
}
