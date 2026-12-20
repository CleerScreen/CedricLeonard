// Scroll-Geschichte Rechnungsprüfung: Papier → Ist-Prozess (BPMN) → Streichliste → digitaler Soll-Prozess.
// Wird von InvoiceStory.astro geladen. Typisches, vereinfachtes Beispiel, nicht der Kundenprozess. Demo: claude/website/rechnungspruefung.html
// Zwei Layouts: quer (Bahnen als Zeilen) und hochkant fürs Handy (Bahnen als Spalten, Ablauf von oben nach unten).
export function initInvoice() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.getElementById('rp-svg');
  const story = document.getElementById('rp-story');
  if (!svg || !story) return;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const lerp = (a, b, t) => a + (b - a) * t;
  const el = (tag, attrs = {}, parent = svg, text) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text != null) e.textContent = text; parent.appendChild(e); return e; };

  // ---------- Modell (Koordinaten im Querformat 1000 × 640) ----------
  const N = [
    { id: 'start', type: 'start', ist: [175, 140], soll: [170, 170], label: 'Rechnung kommt an', sLabel: 'Rechnung im Postfach' },
    { id: 't1', type: 'task', ist: [255, 140], soll: null, label: 'Eingangs-|stempel', note: 'Stempel!' },
    { id: 't2', type: 'task', ist: [335, 140], soll: [262, 170], label: 'Scannen und|ablegen', sLabel: 'Aus Postfach|auslesen', auto: true, note: 'scannen' },
    { id: 't3', type: 'task', ist: [415, 260], soll: null, label: 'Daten|abtippen', note: 'abtippen' },
    { id: 't4', type: 'task', ist: [495, 260], soll: [362, 170], label: 'Pflicht-|angaben prüfen', sLabel: 'Pflicht-|angaben prüfen', auto: true, note: 'USt-ID?' },
    { id: 't5', type: 'task', ist: [575, 380], soll: null, label: 'Bestellung|suchen', note: 'Best.-Nr.??' },
    { id: 't6', type: 'task', ist: [655, 380], soll: [462, 170], label: 'Waren-|eingang prüfen', sLabel: 'Abgleich mit|Bestellung', auto: true, note: 'Menge ok' },
    { id: 'gw', type: 'gw', ist: [735, 260], soll: [562, 170], label: 'Abweichung?', sLabel: 'Abweichung?' },
    { id: 't7', type: 'task', ist: [735, 380], soll: [562, 330], label: 'Klären per|Telefon', sLabel: 'Abweichung|klären', note: 'anrufen' },
    { id: 't8', type: 'task', ist: [815, 500], soll: null, label: 'Laufmappe|weiterreichen', note: 'Laufmappe' },
    { id: 't9', type: 'task', ist: [895, 500], soll: [672, 470], label: 'Unter-|schreiben', sLabel: 'Freigabe|per Klick', note: 'Unterschrift' },
    { id: 't10', type: 'task', ist: [895, 260], soll: [782, 170], label: 'Buchen', sLabel: 'Buchung|vorschlagen', auto: true, note: 'buchen' },
    { id: 'end', type: 'end', ist: [960, 260], soll: [880, 170], label: 'bezahlt', sLabel: 'bezahlt' },
  ];
  const byId = Object.fromEntries(N.map((n) => [n.id, n]));
  const E_IST = [['start', 't1'], ['t1', 't2'], ['t2', 't3'], ['t3', 't4'], ['t4', 't5'], ['t5', 't6'], ['t6', 'gw'], ['gw', 't7', 'ja'], ['gw', 't8', 'nein'], ['t7', 't8'], ['t8', 't9'], ['t9', 't10'], ['t10', 'end']];
  const E_SOLL = [['start', 't2'], ['t2', 't4'], ['t4', 't6'], ['t6', 'gw'], ['gw', 't10', 'nein'], ['gw', 't7', 'ja'], ['t7', 't9'], ['t9', 't10'], ['t10', 'end']];
  const IST_X = [...new Set(N.map((n) => n.ist[0]))].sort((a, b) => a - b);
  const SOLL_X = [...new Set(N.filter((n) => n.soll).map((n) => n.soll[0]))].sort((a, b) => a - b);
  const KPI = [['Handarbeitsschritte im Beispiel', 10, 2], ['Übergaben im Normalfall', 5, 0]];

  // ---------- Layouts ----------
  const LAYOUT = {
    wide: {
      w: 1000, h: 640, tw: 74, th: 44, vertical: false, kpiBoxes: true,
      istLanes: [['Poststelle', 20, 80, 960, 120], ['Buchhaltung', 20, 200, 960, 120], ['Einkauf', 20, 320, 960, 120], ['Kostenstelle', 20, 440, 960, 120]],
      sollLanes: [['Automatisch · Power Automate', 20, 80, 960, 180], ['Buchhaltung', 20, 260, 960, 140], ['Fachbereich', 20, 400, 960, 140]],
      ist: (n) => n.ist, soll: (n) => n.soll,
      desk: (i) => { const col = i % 5, row = Math.floor(i / 5); return [250 + col * 128 + (row % 2) * 40 + Math.sin(i * 2.3) * 18, 210 + row * 170 + Math.cos(i * 1.7) * 22, Math.sin(i * 1.9) * 14]; },
      title: [34, 56], deskTitle: 'Rechnungsprüfung heute: Papier, Stempel, Laufmappe',
    },
    tall: {
      w: 480, h: 700, tw: 92, th: 40, vertical: true, kpiBoxes: false,
      istLanes: [['Poststelle', 20, 70, 110, 616], ['Buchhaltung', 130, 70, 110, 616], ['Einkauf', 240, 70, 110, 616], ['Kostenstelle', 350, 70, 110, 616]],
      sollLanes: [['Power Automate', 20, 70, 160, 616], ['Buchhaltung', 180, 70, 140, 616], ['Fachbereich', 320, 70, 140, 616]],
      ist: (n) => [75 + Math.floor((n.ist[1] - 80) / 120) * 110, 118 + IST_X.indexOf(n.ist[0]) * 54],
      soll: (n) => { if (!n.soll) return null; const lane = n.soll[1] < 260 ? 0 : n.soll[1] < 400 ? 1 : 2; return [[100, 250, 390][lane], 118 + SOLL_X.indexOf(n.soll[0]) * 66]; },
      desk: (i) => { const col = i % 3, row = Math.floor(i / 3); return [95 + col * 145 + Math.sin(i * 2.3) * 10, 170 + row * 132 + Math.cos(i * 1.7) * 12, Math.sin(i * 1.9) * 12]; },
      title: [20, 30], deskTitle: 'Rechnungsprüfung heute',
    },
  };

  let L, nodes, layers, kpiText, subText, token, routeMain, routeExc;
  const half = (n) => (n.type === 'task' ? [L.tw / 2, L.th / 2] : n.type === 'gw' ? [22, 22] : [16, 16]);
  function pathFor(A, B, a, b) {
    const [hwA, hhA] = half(a), [hwB, hhB] = half(b);
    const sx = Math.sign(B[0] - A[0]) || 1, sy = Math.sign(B[1] - A[1]) || 1;
    if (Math.abs(A[0] - B[0]) < 4) return `M${A[0]} ${A[1] + sy * hhA} V${B[1] - sy * hhB}`;
    if (Math.abs(A[1] - B[1]) < 4) return `M${A[0] + sx * hwA} ${A[1]} H${B[0] - sx * hwB}`;
    if (!L.vertical) { const mx = B[0] - sx * (hwB + 14); return `M${A[0] + sx * hwA} ${A[1]} H${mx} V${B[1]} H${B[0] - sx * hwB}`; }
    const my = (A[1] + sy * hhA + B[1] - sy * hhB) / 2; return `M${A[0]} ${A[1] + sy * hhA} V${my} H${B[0]} V${B[1] - sy * hhB}`;
  }

  function build(mode) {
    L = LAYOUT[mode];
    svg.textContent = '';
    svg.setAttribute('viewBox', `0 0 ${L.w} ${L.h}`);
    svg.dataset.mode = mode;
    const defs = el('defs');
    [['rp-arr', 'var(--muted)'], ['rp-arr2', 'var(--accent-2)']].forEach(([id, c]) => { const m = el('marker', { id, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs); el('path', { d: 'M0 0 L10 5 L0 10 z', fill: c }, m); });
    const sh = el('filter', { id: 'rp-sh', x: '-20%', y: '-20%', width: '140%', height: '150%' }, defs);
    el('feDropShadow', { dx: '0', dy: '4', stdDeviation: '5', 'flood-color': '#000', 'flood-opacity': '.3' }, sh);

    // Schreibtisch mit Requisiten
    const desk = el('g');
    el('rect', { x: 0, y: 0, width: L.w, height: L.h, class: 'rp-desk' }, desk);
    const props = mode === 'wide'
      ? { folders: [60, 120], stamp: [860, 70], folder: [830, 470], cup: [120, 520] }
      : { folders: null, stamp: [400, 52], folder: [330, 600], cup: [60, 650] };
    if (props.folders) [['#2f6fd6', 0], ['#e2557f', 40], ['#1db584', 80]].forEach(([c, dx]) => { const x = props.folders[0] + dx, y = props.folders[1]; el('rect', { x, y, width: 34, height: 150, rx: 3, fill: c }, desk); el('circle', { cx: x + 17, cy: y + 112, r: 8, fill: 'var(--rp-paper)' }, desk); el('rect', { x: x + 6, y: y + 18, width: 22, height: 40, fill: 'var(--rp-paper)', opacity: 0.8 }, desk); });
    { const [x, y] = props.stamp; el('rect', { x, y: y + 40, width: 70, height: 26, rx: 5, fill: '#3a4656' }, desk); el('rect', { x: x + 25, y, width: 20, height: 42, rx: 6, fill: '#c0392b' }, desk); el('ellipse', { cx: x + 35, cy: y - 4, rx: 16, ry: 9, fill: '#c0392b' }, desk); }
    { const [x, y] = props.folder; const tr = `rotate(-8 ${x + 65} ${y + 48})`; el('rect', { x, y, width: 130, height: 96, rx: 6, fill: '#c0392b', transform: tr }, desk); el('text', { x: x + 22, y: y + 55, class: 'rp-hand', style: 'fill:#fff', transform: tr }, desk, 'Umlauf'); }
    { const [x, y] = props.cup; el('circle', { cx: x, cy: y, r: 34, fill: '#f4f1e8' }, desk); el('circle', { cx: x, cy: y, r: 26, fill: '#5a3a22' }, desk); }
    el('text', { x: mode === 'wide' ? L.w / 2 : L.title[0], y: mode === 'wide' ? 52 : L.title[1], 'text-anchor': mode === 'wide' ? 'middle' : 'start', class: 'rp-title' }, desk, L.deskTitle);

    // Bahnen
    const laneGroup = (lanes, title, sub, auto) => {
      const g = el('g');
      lanes.forEach(([name, x, y, w, h], k) => {
        el('rect', { x, y, width: w, height: h, class: 'rp-lane' }, g);
        const t = L.vertical ? el('text', { x: x + w / 2, y: y + 20, 'text-anchor': 'middle', class: 'rp-lane-label' }, g, name) : el('text', { x: x + 14, y: y + 22, class: 'rp-lane-label' }, g, name);
        if (auto && k === 0) t.style.fill = 'var(--rp-bot)';
      });
      el('text', { x: L.title[0], y: L.title[1], class: 'rp-title' }, g, title);
      const s = L.vertical ? el('text', { x: L.title[0], y: L.title[1] + 20, class: 'rp-sub' }, g, sub) : el('text', { x: 966, y: 56, 'text-anchor': 'end', class: 'rp-sub' }, g, sub);
      return [g, s];
    };
    const [lanesIst] = laneGroup(L.istLanes, 'Ist-Prozess (BPMN 2.0)', '10 Handarbeitsschritte · 5 Übergaben');
    const [lanesSoll, sollSub] = laneGroup(L.sollLanes, 'Soll-Prozess (digital)', '2 Handarbeitsschritte · im Normalfall 0 Übergaben', true);
    subText = null;
    if (L.vertical) { // hochkant: dynamische Zählung statt Kennzahlkästen
      lanesIst.querySelector('.rp-sub').remove(); sollSub.remove();
      subText = el('text', { x: L.title[0], y: L.title[1] + 20, class: 'rp-sub' });
    }

    // Kanten
    const edges = (list, which, cls, marker) => {
      const g = el('g');
      list.forEach(([a, b, lab]) => {
        const A = L[which](byId[a]), B = L[which](byId[b]);
        el('path', { d: pathFor(A, B, byId[a], byId[b]), class: cls, 'marker-end': `url(#${marker})` }, g);
        if (lab) {
          const horiz = Math.abs(A[1] - B[1]) < 4, vert = Math.abs(A[0] - B[0]) < 4;
          const x = horiz ? (A[0] + B[0]) / 2 : vert ? A[0] + 8 : (A[0] + B[0]) / 2 + 8;
          const y = horiz ? A[1] - 7 : (A[1] + B[1]) / 2 + 4;
          el('text', { x, y, class: 'rp-edge-label', 'text-anchor': horiz ? 'middle' : 'start' }, g, lab);
        }
      });
      return g;
    };
    const edgesIst = edges(E_IST, 'ist', 'rp-edge', 'rp-arr');
    const edgesSoll = edges(E_SOLL, 'soll', 'rp-edge rp-soll', 'rp-arr2');

    // Knoten
    let deskI = 0;
    nodes = N.map((n) => {
      const g = el('g');
      const o = { n, g, ist: L.ist(n), soll: L.soll(n) };
      if (n.type === 'task') {
        o.desk = L.desk(deskI++);
        const paper = el('g', { filter: 'url(#rp-sh)' }, g);
        el('rect', { x: -42, y: -56, width: 84, height: 112, rx: 3, class: 'rp-paper' }, paper);
        el('text', { x: -32, y: -38, class: 'rp-paper-head' }, paper, 'RECHNUNG');
        for (let i = 0; i < 6; i++) el('line', { x1: -32, x2: i % 3 === 2 ? 4 : 30, y1: -24 + i * 11, y2: -24 + i * 11, class: 'rp-paper-line' }, paper);
        el('rect', { x: 8, y: 32, width: 24, height: 10, fill: '#c9c2b2' }, paper);
        el('text', { x: -36, y: 52, class: 'rp-hand', transform: 'rotate(-6)' }, paper, n.note);
        const task = el('g', {}, g);
        const box = el('rect', { x: -L.tw / 2, y: -L.th / 2, width: L.tw, height: L.th, rx: 9, class: 'rp-task' }, task);
        const lab = el('text', { 'text-anchor': 'middle', class: 'rp-label' }, task);
        const l2 = el('text', { 'text-anchor': 'middle', class: 'rp-label' }, task);
        const strike = el('line', { x1: -L.tw / 2 + 4, y1: L.th / 2 - 4, x2: L.tw / 2 - 4, y2: -L.th / 2 + 4, class: 'rp-strike' }, task);
        const bot = el('g', { transform: `translate(${L.tw / 2 - 4} ${-L.th / 2 + 2})` }, task);
        el('circle', { r: 9, class: 'rp-bot' }, bot); el('text', { 'text-anchor': 'middle', y: 3.5, class: 'rp-bot-ink' }, bot, 'A');
        Object.assign(o, { paper, task, box, lab, l2, strike, bot });
      } else if (n.type === 'gw') {
        o.task = el('g', {}, g); el('path', { d: 'M0 -22 L22 0 L0 22 L-22 0 Z', class: 'rp-gw' }, o.task); el('text', { 'text-anchor': 'middle', y: 6, class: 'rp-label', style: 'font-size:16px' }, o.task, '×');
        o.lab = L.vertical ? el('text', { x: -28, y: -14, 'text-anchor': 'end', class: 'rp-edge-label' }, o.task) : el('text', { 'text-anchor': 'middle', y: -30, class: 'rp-edge-label' }, o.task);
      } else {
        o.task = el('g', {}, g); el('circle', { r: 16, class: 'rp-event' + (n.type === 'end' ? ' rp-end' : '') }, o.task);
        o.lab = L.vertical ? el('text', { x: 24, y: 4, class: 'rp-edge-label' }, o.task) : el('text', { 'text-anchor': 'middle', y: 32, class: 'rp-edge-label' }, o.task);
      }
      return o;
    });

    // Kennzahlen
    const kpi = el('g'); kpiText = [];
    if (L.kpiBoxes) KPI.forEach(([l], i) => { const x = 560 + i * 210; el('rect', { x, y: 572, width: 196, height: 52, rx: 10, class: 'rp-kpi-box' }, kpi); el('text', { x: x + 12, y: 592, class: 'rp-kpi-label' }, kpi, l); kpiText.push(el('text', { x: x + 12, y: 614, class: 'rp-kpi-val' }, kpi, '')); });

    // Rechnung als Token im Soll-Prozess
    token = el('g');
    el('rect', { x: -9, y: -12, width: 18, height: 24, rx: 2, fill: 'var(--rp-paper)', stroke: 'var(--accent)', 'stroke-width': 2 }, token);
    el('line', { x1: -5, x2: 5, y1: -4, y2: -4, stroke: 'var(--accent)', 'stroke-width': 1.5 }, token); el('line', { x1: -5, x2: 5, y1: 1, y2: 1, stroke: 'var(--accent)', 'stroke-width': 1.5 }, token);
    routeMain = ['start', 't2', 't4', 't6', 'gw', 't10', 'end'].map((id) => L.soll(byId[id]));
    routeExc = ['start', 't2', 't4', 't6', 'gw', 't7', 't9', 't10', 'end'].map((id) => L.soll(byId[id]));
    layers = { desk, lanesIst, lanesSoll, edgesIst, edgesSoll, kpi };
  }

  const setLabel = (o, text) => {
    if (o.n.type !== 'task') { o.lab.textContent = text.replace('|', ' '); return; }
    const [a, b] = text.split('|');
    o.lab.textContent = a; o.l2.textContent = b || '';
    o.lab.setAttribute('y', b ? -2 : 4); o.l2.setAttribute('y', L.vertical ? 13 : 11);
  };
  const routeLen = (r) => r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0);
  const along = (r, u) => { let d = u * routeLen(r); for (let i = 1; i < r.length; i++) { const l = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); if (d <= l) { const f = d / l; return [lerp(r[i - 1][0], r[i][0], f), lerp(r[i - 1][1], r[i][1], f)]; } d -= l; } return r[r.length - 1]; };

  // ---------- Zeitleiste ----------
  let prog = 0, goal = 0, lastT = 0, running = false, visible = false;
  const bars = [...document.querySelectorAll('#rp-box .progress b')];
  const readScroll = () => { const r = story.getBoundingClientRect(); goal = clamp((64 - r.top) / Math.max(1, r.height - (innerHeight - 64))); };

  function render(t, dt) {
    prog += (goal - prog) * (reduce ? 1 : Math.min(1, dt * 6));
    const p = prog;
    const toIst = seg(p, 0.12, 0.34), cut = seg(p, 0.42, 0.54), toSoll = seg(p, 0.58, 0.76), flow = p > 0.8 ? 1 : 0;
    layers.desk.style.opacity = 1 - toIst;
    layers.lanesIst.style.opacity = toIst * (1 - toSoll);
    layers.lanesSoll.style.opacity = toSoll;
    layers.edgesIst.style.opacity = seg(p, 0.26, 0.36) * (1 - seg(p, 0.5, 0.6));
    layers.edgesSoll.style.opacity = seg(p, 0.72, 0.8);
    nodes.forEach((o) => {
      const n = o.n, d = o.desk || [o.ist[0], o.ist[1], 0];
      let x = lerp(d[0], o.ist[0], toIst), y = lerp(d[1], o.ist[1], toIst), r = lerp(d[2], 0, toIst), op = n.type === 'task' ? 1 : toIst, sc = 1;
      if (o.soll) { x = lerp(x, o.soll[0], toSoll); y = lerp(y, o.soll[1], toSoll); }
      else { if (L.vertical) x += toSoll * 60; else y += toSoll * 120; op *= 1 - toSoll; sc = 1 - toSoll * 0.4; }
      o.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${sc.toFixed(3)})`);
      o.g.style.opacity = op;
      if (o.paper) { o.paper.style.opacity = 1 - toIst; o.task.style.opacity = toIst; }
      if (o.box) {
        const willCut = !o.soll;
        o.box.setAttribute('class', 'rp-task' + (willCut && cut > 0.5 ? ' rp-cut' : '') + (n.auto && toSoll > 0.5 ? ' rp-auto' : ''));
        o.strike.style.opacity = willCut ? cut : 0;
        o.bot.style.opacity = n.auto ? seg(toSoll, 0.6, 1) : 0;
      }
      const lbl = toSoll > 0.5 && n.sLabel ? n.sLabel : n.label;
      if (o._lbl !== lbl) { setLabel(o, lbl); o._lbl = lbl; }
    });
    const vals = KPI.map(([, a, b]) => Math.round(lerp(a, b, toSoll)));
    layers.kpi.style.opacity = clamp((p - 0.3) * 6);
    kpiText.forEach((tx, i) => { tx.textContent = String(vals[i]); });
    if (subText) { subText.textContent = `Handarbeitsschritte ${vals[0]} · Übergaben ${vals[1]}`; subText.style.opacity = toIst; }
    token.style.opacity = flow;
    if (flow) { const cyc = reduce ? 0.55 : (t * 0.16) % 2; const exc = cyc >= 1; const [tx, ty] = along(exc ? routeExc : routeMain, exc ? cyc - 1 : cyc); token.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)})`); }
    bars.forEach((b, i) => { b.style.width = `${clamp(p * 5 - i) * 100}%`; });
  }
  function frame(tms) {
    const t = tms / 1000, dt = lastT ? Math.min(0.05, t - lastT) : 0.016; lastT = t;
    render(t, dt);
    if (visible && !reduce) requestAnimationFrame(frame); else running = false;
  }
  const kick = () => { if (!running && !reduce) { running = true; lastT = 0; requestAnimationFrame(frame); } };

  const mq = matchMedia('(max-width: 640px)');
  const rebuild = () => { build(mq.matches ? 'tall' : 'wide'); readScroll(); prog = goal; render(performance.now() / 1000, 0.016); };
  mq.addEventListener('change', rebuild);
  rebuild();
  addEventListener('scroll', () => { readScroll(); if (reduce) render(performance.now() / 1000, 1); }, { passive: true });
  addEventListener('resize', readScroll, { passive: true });
  new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); if (visible) kick(); }).observe(story);
}
