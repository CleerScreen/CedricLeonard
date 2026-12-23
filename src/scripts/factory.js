// Methoden-Fabrik: animierte 3D-Fabrik (Three.js). Wird von Factory.astro erst geladen, wenn der Abschnitt in Sichtweite kommt.
// Quelle und Demo: Website-Labor (Projekt claude/website/methoden-fabrik.html).
export function initFactory(THREE) {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');

  // ================= Szenen =================
  const STATIONS = [
    { id: 'tor', name: 'Lieferanten-Tor', method: 'Lieferantenrisiken im Blick', badge: 'done',
      text: 'Jeder LKW trägt eine kleine Ampel. Grün heißt unkritisch, Rot heißt genauer hinschauen, etwa bei Umwelt- oder Menschenrechtsrisiken in der Lieferkette.',
      where: 'Beiersdorf: ESG-Risikomonitoring für 1.600 Lieferanten, nach Kategorien bis in die dritte Lieferstufe.' },
    { id: 'lager', name: 'Kanban-Regal', method: 'Kanban und Bestandsprognose', badge: 'done',
      text: 'Im Regal stehen Kisten mit farbigen Karten. Wird eine Kiste entnommen, wandert ihre Karte an die Tafel daneben. Der Routenzug sieht das und bringt genau diesen Nachschub.',
      where: 'Stäubli: Prognosetool für den Warenbestand von 12 Maschinen, als Grundlage der Budgetplanung.' },
    { id: 'cnc', name: 'Fertigung', method: 'Lean und 5S', badge: 'done',
      text: 'Jedes Werkzeug hat an der Wand einen aufgemalten Umriss, die Fläche um die Maschine ist gelb markiert. Fehlt etwas, sieht man es sofort.',
      where: 'Stäubli: Grundpraktikum in CNC-Fertigung, Montage und Qualitätsmanagement, inklusive Inventur und Kommissionierung.' },
    { id: 'druck', name: '3D-Druck', method: 'Planung nach Strompreis', badge: 'done', toggle: 'price',
      text: '3D-Drucker brauchen viel Strom, und der Preis schwankt über den Tag. Mit der Planung laufen die Drucker, wenn Strom günstig ist oder das Solardach liefert. Die Anzeige an der Zelle zeigt den aktuellen Preis.',
      where: 'Masterarbeit am Fraunhofer IAPT: Druckaufträge so planen, dass die Stromkosten sinken. Dafür habe ich den Stromverbrauch von 12 3D-Druckern gemessen.' },
    { id: 'montage', name: 'Montage', method: 'Poka-Yoke: Fehler unmöglich machen', badge: 'done', toggle: 'proto',
      text: 'Die Vorrichtung ist so geformt, dass ein Teil nur richtig herum hineinpasst. Kommt eines verdreht an, leuchtet die Lampe rot und es wird gedreht, bevor es weitergeht. Mit der neuen Vorrichtung geht die Montage außerdem schneller.',
      where: 'Stäubli, Bachelorarbeit: eigene Vorrichtung konstruiert und gebaut, 47 % schneller als Ungeübte von Hand, 22 % schneller als ein geübter Monteur.' },
    { id: 'qs', name: 'Prüfung', method: 'Andon und Ishikawa', badge: 'know',
      text: 'Jedes Teil läuft durch den Prüfbogen. Ist eines fehlerhaft, springt die Ampel auf Gelb, das Teil landet in der roten Kiste und am Whiteboard wird mit der Fischgräte nach der Ursache gesucht.',
      where: 'Aus dem Studium und dem Qualitätsmanagement im Praktikum bei Stäubli, Six Sigma White Belt.' },
    { id: 'meeting', name: 'Shopfloor-Meeting', method: 'Kennzahlen im Team besprechen', badge: 'done',
      text: 'Regelmäßig trifft sich das Team kurz am Board: Was lief gut, wo hakt es, wer kümmert sich? Die Zahlen am Board haben alle mit mir zu tun.',
      where: 'Beiersdorf: Kennzahlen und Reporting für Management und Einkauf. Hanseatic Consulting: Projektleitung mit regelmäßigen Abstimmungen im Team.' },
    { id: 'leitstand', name: 'Leitstand', method: 'Dashboards, Prozesse, Automatisierung', badge: 'done',
      text: 'Auf dem großen Bildschirm läuft live, was in der Fabrik passiert. An der Wand hängt der Prozessplan, ein kleiner Software-Roboter erledigt die Routinearbeit.',
      where: 'Beiersdorf: Power-BI-Dashboards für 250 Kolleginnen und Kollegen im Einkauf, automatisiertes Reporting, KI-Workshop für 15 Führungskräfte. Hanseatic Consulting: 21 Prozesse modelliert, 20 % weniger manueller Aufwand in der Rechnungsprüfung.' },
    { id: 'versand', name: 'Versand', method: 'Materialfluss sichtbar machen', badge: 'done', toggle: 'spaghetti',
      text: 'Die Palette füllt sich mit fertigen Teilen. Mit dem Schalter erscheinen alle Laufwege als Linien, wie in einem Spaghetti-Diagramm. So sieht man, wo Wege lang oder verschlungen sind.',
      where: 'Stäubli: Materialfluss-Simulation für den Reinraum einer neuen Produktreihe.' },
    { id: 'zug', name: 'Routenzug', method: 'Routenzug und Gemba Walk', badge: 'know',
      text: 'Ein kleiner Zug fährt feste Runden und bringt Material, statt dass jeder selbst holt. Auf dem grünen Weg geht jemand mit Klemmbrett durch die Halle und sammelt Ideen, was besser laufen kann.',
      where: 'Lean-Methoden aus dem Studium, Schwerpunkt Operations und Supply Chain Management.' },
  ];
  const BADGE = { done: 'angewendet', know: 'aus dem Studium' };

  // ================= Fabrikpalette =================
  const PAL = {
    dark: { bg: '#0b0e13', floor: '#141a22', floor2: '#10151c', walk: '#1d6a4b', mark: '#ffd23f', machine: '#2f6fd6', machineDark: '#1f4fa3', panel: '#c9d2de', robot: '#ff8a2a', steel: '#46546a', steel2: '#6a7a90', belt: '#1a2029', carton: '#c9935a', wood: '#8a6a45', solar: '#1f3d70', truck: '#e9eef4', trailer: '#2f6fd6', road: '#1c222b', skin: '#e3b48f', pants: '#2a3442', helmet: '#ffd23f', helmetW: '#f4f6f8', shirt1: '#2f6fd6', shirt2: '#ff8a2a', shirt3: '#1db584', shirt4: '#e2557f', card1: '#4da3ff', card2: '#ff6fae', card3: '#ffd23f', g: '#3ee08f', y: '#ffd23f', r: '#ff5a5a', glass: '#0f1b2b', white: '#f3f1ea', bin: '#d64545', accent: '#ff9440', ok: '#4fd1a5', line: '#232c38', emis: 0.55, hemi: 1.45, sun: 1.7 },
    light: { bg: '#f6f4ef', floor: '#e4e0d6', floor2: '#d9d4c8', walk: '#8fcfae', mark: '#d9a200', machine: '#2f6fd6', machineDark: '#1f4fa3', panel: '#e3e8ee', robot: '#f07a12', steel: '#9aa5b3', steel2: '#7d8a9a', belt: '#4b5563', carton: '#c08a50', wood: '#9a7a52', solar: '#23416f', truck: '#ffffff', trailer: '#2f6fd6', road: '#7b828c', skin: '#e3b48f', pants: '#3b4656', helmet: '#f2c200', helmetW: '#ffffff', shirt1: '#2f6fd6', shirt2: '#f07a12', shirt3: '#14a374', shirt4: '#d94673', card1: '#3d8fe8', card2: '#ec5d9c', card3: '#f2c200', g: '#1fbf6c', y: '#f2c200', r: '#e04545', glass: '#2a3b52', white: '#ffffff', bin: '#d64545', accent: '#cf650f', ok: '#138a65', line: '#dcd7cc', emis: 0.25, hemi: 1.9, sun: 1.9 },
  };
  let P = PAL.dark;
  const isLight = () => (root.dataset.theme ? root.dataset.theme === 'light' : matchMedia('(prefers-color-scheme: light)').matches);

  // ================= Simulation =================
  const DAY = 48, CHEAP = 90;
  const hourOf = (t) => ((t / DAY) * 24) % 24;
  const priceAt = (h) => {
    const g = (c, w) => Math.exp(-((h - c) ** 2) / w);
    return Math.max(8, 95 + 75 * g(8, 3) + 115 * g(19, 4.5) - 85 * g(13, 6) - 18 * g(3, 5) - 18 * g(27, 5));
  };
  const S = { t: 12, speed: 1, proto: false, price: false, spaghetti: false, shipped: 0, rejected: 0, stock: 12, buffer: 8, energyCost: 0, partsMade: 0, doneTimes: [], selected: null, spawnCount: 0, andonUntil: -1, pokaUntil: -1, fishUntil: -1 };
  const LINE = [
    { id: 'lager', x: -10.6, cycle: 1.0 }, { id: 'cnc', x: -6.4, cycle: 2.2 }, { id: 'druck', x: -2.2, cycle: 0.8 },
    { id: 'montage', x: 1.9, cycle: 3.0 }, { id: 'qs', x: 5.9, cycle: 1.4 }, { id: 'versand', x: 11.4, cycle: 0.9 },
  ].map((s) => ({ ...s, busy: null }));
  const IDX = Object.fromEntries(LINE.map((s, i) => [s.id, i]));

  // ================= Renderer und Szene =================
  const view = $('view'), canvas = $('cv');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 200);
  const BASE_T = new THREE.Vector3(-2.0, 0, -2.0), MEET_T = new THREE.Vector3(4.2, 0.9, 4.0);
  const target = BASE_T.clone();
  const zoom = { on: false, k: 0 };
  let baseFw = 14.6, aspectNow = 1.6;
  let az = Math.PI / 4 + 0.08, azGoal = az;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 1.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 90 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  // Materialien mit Palettenschlüssel, werden beim Themenwechsel umgefärbt
  const MATS = [];
  const M = (key, o = {}) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.05, ...o }); m.userData.key = key; MATS.push(m); return m; };
  const E = (key, k = 1, o = {}) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.4, ...o }); m.userData.key = key; m.userData.emis = k; MATS.push(m); return m; };
  const mat = {
    floor: M('floor', { roughness: 0.95 }), floor2: M('floor2', { roughness: 0.95 }), walk: M('walk', { roughness: 0.9 }), mark: E('mark', 0.6, { roughness: 0.8 }),
    machine: M('machine', { roughness: 0.45, metalness: 0.2 }), machineDark: M('machineDark', { roughness: 0.5, metalness: 0.2 }), panel: M('panel', { roughness: 0.5 }),
    robot: M('robot', { roughness: 0.45, metalness: 0.15 }), steel: M('steel', { roughness: 0.55, metalness: 0.35 }), steel2: M('steel2', { roughness: 0.5, metalness: 0.35 }),
    belt: M('belt', { roughness: 0.9 }), carton: M('carton', { roughness: 0.85 }), wood: M('wood', { roughness: 0.9 }), solar: M('solar', { roughness: 0.25, metalness: 0.6 }),
    truck: M('truck', { roughness: 0.4 }), trailer: M('trailer', { roughness: 0.5 }), road: M('road', { roughness: 0.95 }), skin: M('skin', { roughness: 0.8 }), pants: M('pants'),
    helmet: M('helmet', { roughness: 0.4 }), helmetW: M('helmetW', { roughness: 0.4 }), card1: M('card1'), card2: M('card2'), card3: M('card3'),
    g: E('g', 1.4), y: E('y', 1.4), r: E('r', 1.6), gDim: M('g', { transparent: true, opacity: 0.25 }), yDim: M('y', { transparent: true, opacity: 0.25 }), rDim: M('r', { transparent: true, opacity: 0.25 }),
    glass: E('glass', 0.3, { roughness: 0.15, metalness: 0.4 }), white: M('white', { roughness: 0.6 }), bin: M('bin'), glow: E('accent', 1.2), okGlow: E('ok', 1.0),
    shirt1: M('shirt1'), shirt2: M('shirt2'), shirt3: M('shirt3'), shirt4: M('shirt4'),
  };
  function recolor() {
    P = isLight() ? PAL.light : PAL.dark;
    scene.background = new THREE.Color(P.bg);
    for (const m of MATS) {
      m.color.set(P[m.userData.key]);
      if (m.userData.emis != null) { m.emissive.set(P[m.userData.key]); m.emissiveIntensity = m.userData.emis * P.emis * (m.userData.key === 'mark' ? 0.6 : 1); }
    }
    hemi.color.set(isLight() ? 0xffffff : 0xd6deea); hemi.groundColor.set(isLight() ? 0xbdb6a8 : 0x1c222c);
    if (grid) grid.material.color.set(P.line);
    redrawTextures(true);
  }

  // Hilfsfunktionen für Geometrie
  const box = (w, h, d, m, x, y, z, parent = scene, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const cyl = (rt, rb, h, m, x, y, z, parent = scene, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
  const sph = (r, m, x, y, z, parent = scene, seg = 16) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const group = (x, y, z, parent = scene, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
  const flat = (w, d, m, x, z, y = 0.006, parent = scene) => box(w, 0.012, d, m, x, y, z, parent, false);
  const canvasTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, t, x: c.getContext('2d') }; };
  const screenMat = (tex) => new THREE.MeshBasicMaterial({ map: tex.t, toneMapped: false });

  // Andon-Säule: drei Leuchten übereinander
  function andon(x, y, z, parent) {
    const g = group(x, y, z, parent);
    cyl(0.04, 0.04, 0.6, mat.steel2, 0, 0.3, 0, g, 8);
    const lights = {};
    [['g', 0.68], ['y', 0.82], ['r', 0.96]].forEach(([k, yy]) => { lights[k] = cyl(0.09, 0.09, 0.13, mat[k + 'Dim'], 0, yy, 0, g, 14); });
    cyl(0.07, 0.07, 0.04, mat.steel2, 0, 1.05, 0, g, 12);
    return { g, set(state) { for (const k of ['g', 'y', 'r']) lights[k].material = state === k ? mat[k] : mat[k + 'Dim']; } };
  }

  // Figur mit Helm
  function person(shirt, helmet = mat.helmet) {
    const g = new THREE.Group();
    const legs = [-0.11, 0.11].map((lx) => { const pv = group(lx, 0.74, 0, g); box(0.17, 0.74, 0.2, mat.pants, 0, -0.37, 0, pv); box(0.19, 0.08, 0.27, mat.steel, 0, -0.72, 0.03, pv); return pv; });
    box(0.5, 0.62, 0.3, shirt, 0, 1.06, 0, g);
    box(0.52, 0.06, 0.32, mat.y, 0, 0.98, 0, g, false); // Warnstreifen
    const arms = [-0.33, 0.33].map((ax) => { const pv = group(ax, 1.33, 0, g); box(0.13, 0.56, 0.15, shirt, 0, -0.28, 0, pv); sph(0.075, mat.skin, 0, -0.6, 0, pv, 10); return pv; });
    sph(0.17, mat.skin, 0, 1.56, 0, g, 16);
    const hel = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), helmet); hel.position.y = 1.6; hel.castShadow = true; g.add(hel);
    cyl(0.23, 0.23, 0.025, helmet, 0, 1.6, 0.03, g, 18);
    g.scale.setScalar(0.82);
    scene.add(g);
    return { g, legs, arms, walk: 0 };
  }
  function animPerson(p, moving, dt, pose) {
    p.walk += moving ? dt * 9 : 0;
    const s = moving ? Math.sin(p.walk) * 0.55 : 0;
    p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s;
    p.arms[0].rotation.x = -s * 0.8;
    p.arms[1].rotation.x = pose === 'point' ? -2.5 : pose === 'write' ? -1.1 : s * 0.8;
    if (pose === 'write') p.arms[0].rotation.x = -1.0;
  }
  function moveTo(obj, tx, tz, speed, dt) {
    const dx = tx - obj.position.x, dz = tz - obj.position.z, d = Math.hypot(dx, dz);
    if (d < 0.02) return true;
    const st = Math.min(d, speed * dt);
    obj.position.x += (dx / d) * st; obj.position.z += (dz / d) * st;
    obj.rotation.y = Math.atan2(dx, dz);
    return false;
  }

  // ================= Halle =================
  const FX0 = -16.5, FX1 = 15.5, FZ0 = -8.4, FZ1 = 6.4;
  box(FX1 - FX0, 0.1, FZ1 - FZ0, mat.floor, (FX0 + FX1) / 2, -0.05, (FZ0 + FZ1) / 2, scene, false).receiveShadow = true;
  const grid = new THREE.GridHelper(32, 32, 0x555555, 0x555555);
  grid.scale.z = (FZ1 - FZ0) / 32; grid.position.set((FX0 + FX1) / 2, 0.004, (FZ0 + FZ1) / 2);
  grid.material.transparent = true; grid.material.opacity = 0.28; scene.add(grid);
  // Gehweg (grün) und Hallenkante
  flat(30.5, 0.9, mat.walk, -0.6, 2.75);
  for (let x = -15.2; x < 14.8; x += 1.4) flat(0.55, 0.05, mat.white, x, 2.75, 0.014);
  box(FX1 - FX0, 0.5, 0.12, mat.steel, (FX0 + FX1) / 2, 0.25, FZ0, scene);
  box(0.12, 0.5, FZ1 - FZ0, mat.steel, FX1, 0.25, (FZ0 + FZ1) / 2, scene);
  // Stützen der Halle
  for (const x of [-14, -7, 0, 7, 14]) { box(0.35, 3.6, 0.35, mat.steel, x, 1.8, FZ0 + 0.25); box(0.38, 0.35, 0.38, mat.y, x, 0.18, FZ0 + 0.25, scene, false); }

  // Routenzug-Runde (gelbe gestrichelte Linie)
  const LOOP = { x0: -14.1, x1: 14.4, z0: -7.4, z1: 1.75, r: 1.2 };
  const loopPts = (() => {
    const { x0, x1, z0, z1, r } = LOOP, pts = [];
    const arc = (cx, cz, a0, a1) => { for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * (i / 10); pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r)); } };
    pts.push(new THREE.Vector3(x0 + r, 0, z1)); pts.push(new THREE.Vector3(x1 - r, 0, z1));
    arc(x1 - r, z1 - r, Math.PI / 2, 0); pts.push(new THREE.Vector3(x1, 0, z0 + r));
    arc(x1 - r, z0 + r, 0, -Math.PI / 2); pts.push(new THREE.Vector3(x0 + r, 0, z0));
    arc(x0 + r, z0 + r, -Math.PI / 2, -Math.PI); pts.push(new THREE.Vector3(x0, 0, z1 - r));
    arc(x0 + r, z1 - r, Math.PI, Math.PI / 2);
    return pts;
  })();
  const loopLen = [0]; for (let i = 1; i < loopPts.length; i++) loopLen.push(loopLen[i - 1] + loopPts[i].distanceTo(loopPts[i - 1]));
  const LOOP_L = loopLen[loopLen.length - 1];
  const loopAt = (s) => {
    s = ((s % LOOP_L) + LOOP_L) % LOOP_L;
    let i = 1; while (loopLen[i] < s) i++;
    const a = loopPts[i - 1], b = loopPts[i], f = (s - loopLen[i - 1]) / (loopLen[i] - loopLen[i - 1] || 1);
    return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, ang: Math.atan2(b.x - a.x, b.z - a.z) };
  };
  for (let s = 0; s < LOOP_L; s += 0.9) { const p = loopAt(s), q = loopAt(s + 0.45); const d = box(0.45, 0.012, 0.07, mat.mark, (p.x + q.x) / 2, 0.012, (p.z + q.z) / 2, scene, false); d.rotation.y = p.ang + Math.PI / 2; }

  // ================= Förderband =================
  const BELT_Y = 0.74;
  box(25.2, 0.16, 1.1, mat.belt, -0.4, BELT_Y - 0.08, 0);
  box(25.2, 0.2, 0.08, mat.steel2, -0.4, BELT_Y, 0.58); box(25.2, 0.2, 0.08, mat.steel2, -0.4, BELT_Y, -0.58);
  for (let x = -12.8; x <= 12.0; x += 2.07) { box(0.1, 0.62, 0.1, mat.steel, x, 0.31, 0.5); box(0.1, 0.62, 0.1, mat.steel, x, 0.31, -0.5); box(0.1, 0.08, 1.1, mat.steel, x, 0.12, 0); }
  const beltMarks = []; for (let i = 0; i < 23; i++) beltMarks.push(box(0.05, 0.005, 0.95, mat.steel, -12.9 + i * 1.1, BELT_Y + 0.003, 0, scene, false));

  const anchors = {}, pickables = [], ringSpots = {};
  const mark = (id, obj) => obj.traverse((o) => { if (o.isMesh) { o.userData.station = id; pickables.push(o); } });

  // ================= 1 Lieferanten-Tor =================
  const gTor = group(-14.9, 0, 3.9);
  box(0.25, 3.0, 0.25, mat.steel, 0, 1.5, -1.6, gTor); box(0.25, 3.0, 0.25, mat.steel, 0, 1.5, 1.6, gTor); box(0.3, 0.4, 3.5, mat.steel, 0, 3.05, 0, gTor);
  for (let i = 0; i < 6; i++) box(0.06, 0.16, 3.0, mat.panel, 0.05, 2.75 - i * 0.18, 0, gTor);
  for (let i = 0; i < 8; i++) box(0.04, 0.18, 0.5, i % 2 ? mat.y : mat.pants, 0.16, 0.12, -1.6 + i * 0.45, gTor, false);
  const road = box(9, 0.02, 2.6, mat.road, -19.4, 0.002, 3.9, scene, false);
  for (let x = -23; x < -15.5; x += 1.6) flat(0.8, 0.08, mat.white, x, 3.9, 0.016);
  const truck = group(-22, 0, 3.9);
  const trailer = group(0, 0, 0, truck);
  box(3.6, 1.55, 1.5, mat.trailer, -0.6, 1.25, 0, trailer); box(3.62, 0.08, 1.52, mat.white, -0.6, 2.05, 0, trailer, false);
  const cab = group(1.75, 0, 0, truck);
  box(1.0, 1.25, 1.45, mat.truck, 0, 1.0, 0, cab); box(0.04, 0.5, 1.2, mat.glass, 0.51, 1.3, 0, cab, false);
  for (const wx of [-1.7, -0.4, 1.7]) for (const wz of [-0.68, 0.68]) { const w = cyl(0.3, 0.3, 0.2, mat.pants, wx, 0.3, wz, truck, 14); w.rotation.x = Math.PI / 2; }
  const truckLight = sph(0.15, mat.g, 1.75, 1.82, 0, truck, 14);
  const truckState = { mode: 'in', wait: 0, color: 'g' };
  mark('tor', gTor); mark('tor', truck);
  anchors.tor = new THREE.Vector3(-14.9, 3.6, 3.9); ringSpots.tor = [-15.2, 3.9, 2.2];

  // ================= 2 Kanban-Regal =================
  const gLag = group(-10.6, 0, -2.7);
  for (const sx of [-1.75, 1.75]) { box(0.1, 2.6, 0.12, mat.steel2, sx, 1.3, -0.45, gLag); box(0.1, 2.6, 0.12, mat.steel2, sx, 1.3, 0.45, gLag); }
  for (const sy of [0.2, 1.05, 1.9]) box(3.6, 0.06, 1.0, mat.steel, 0, sy, 0, gLag);
  for (const sy of [0.2, 1.05, 1.9]) box(3.6, 0.08, 0.04, mat.y, 0, sy + 0.02, 0.51, gLag, false);
  const bins = [], cardColors = [mat.card1, mat.card2, mat.card3];
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 6), col = i % 6;
    const b = group(-1.42 + col * 0.57, row === 0 ? 0.24 : 1.09, 0.08, gLag);
    box(0.5, 0.42, 0.75, cardColors[col % 3], 0, 0.21, 0, b);
    box(0.22, 0.14, 0.02, mat.white, 0, 0.27, 0.385, b, false);
    bins.push(b);
  }
  // Kanban-Tafel mit zurückgegebenen Karten
  const kBoard = group(2.3, 0, 0.1, gLag);
  box(0.08, 1.9, 0.08, mat.steel2, 0, 0.95, 0, kBoard); box(0.9, 0.9, 0.06, mat.white, 0, 1.75, 0, kBoard);
  const kCards = []; for (let i = 0; i < 12; i++) { const c = box(0.17, 0.2, 0.02, cardColors[i % 3], -0.3 + (i % 4) * 0.2, 2.03 - Math.floor(i / 4) * 0.26, 0.05, kBoard, false); c.visible = false; kCards.push(c); }
  mark('lager', gLag);
  anchors.lager = new THREE.Vector3(-10.6, 3.2, -2.7); ringSpots.lager = [-10.2, -2.7, 2.6];

  // ================= 3 Fertigung mit 5S =================
  const gCnc = group(-6.4, 0, -2.5);
  box(2.6, 0.25, 1.8, mat.machineDark, 0, 0.125, 0, gCnc);
  box(2.5, 1.55, 1.7, mat.machine, 0, 1.0, 0, gCnc);
  box(2.52, 0.12, 1.72, mat.panel, 0, 1.82, 0, gCnc);
  box(1.4, 0.85, 0.04, mat.glass, -0.3, 1.05, 0.86, gCnc, false);
  box(1.5, 0.08, 0.06, mat.panel, -0.3, 1.52, 0.88, gCnc, false);
  const cncCtrl = box(0.45, 0.7, 0.12, mat.panel, 0.95, 1.15, 0.9, gCnc);
  box(0.32, 0.25, 0.02, mat.okGlow, 0.95, 1.3, 0.97, gCnc, false);
  const spindle = box(0.16, 0.45, 0.16, mat.steel2, -0.3, 1.25, 0.3, gCnc);
  const cncAndon = andon(1.05, 1.88, -0.55, gCnc); cncAndon.set('g');
  for (const [w, d, x, z] of [[3.4, 0.08, 0, 1.3], [3.4, 0.08, 0, -1.3], [0.08, 2.6, -1.7, 0], [0.08, 2.6, 1.7, 0]]) flat(w, d, mat.mark, x, z, 0.012, gCnc);
  // Schattenwand mit Werkzeug-Umrissen
  const shadow = group(-2.25, 0, 0, gCnc, Math.PI / 2);
  box(1.6, 1.5, 0.06, mat.white, 0, 1.25, 0, shadow);
  box(0.08, 0.9, 0.08, mat.steel2, -0.7, 0.45, 0, shadow); box(0.08, 0.9, 0.08, mat.steel2, 0.7, 0.45, 0, shadow);
  const tools = [[-0.45, 1.55, 0.1, 0.55], [-0.15, 1.5, 0.08, 0.45], [0.15, 1.55, 0.12, 0.5], [0.45, 1.5, 0.09, 0.4], [-0.3, 0.92, 0.35, 0.12], [0.25, 0.92, 0.4, 0.1]];
  tools.forEach(([tx, ty, tw, th], i) => { box(tw + 0.06, th + 0.06, 0.005, mat.pants, tx, ty, 0.034, shadow, false); if (i !== 3) box(tw, th, 0.04, i % 2 ? mat.robot : mat.steel2, tx, ty, 0.06, shadow, false); });
  mark('cnc', gCnc);
  anchors.cnc = new THREE.Vector3(-6.4, 2.95, -2.5); ringSpots.cnc = [-6.9, -2.5, 2.4];

  // ================= 4 3D-Druck-Zelle =================
  const gDr = group(-2.2, 0, -4.9);
  flat(5.6, 3.0, mat.floor2, 0, 0, 0.008, gDr);
  const printers = [];
  for (let i = 0; i < 3; i++) {
    const p = group(-1.7 + i * 1.7, 0, 0, gDr);
    box(1.15, 0.3, 1.15, mat.panel, 0, 0.15, 0, p);
    for (const [px, pz] of [[-0.53, -0.53], [0.53, -0.53], [-0.53, 0.53], [0.53, 0.53]]) box(0.07, 1.25, 0.07, mat.steel, px, 0.92, pz, p);
    box(1.15, 0.1, 1.15, mat.panel, 0, 1.58, 0, p);
    box(1.0, 1.0, 0.02, mat.glass, 0, 0.95, 0.53, p, false).material = new THREE.MeshStandardMaterial({ color: 0x9fc3ff, transparent: true, opacity: 0.12, roughness: 0.1 });
    box(0.85, 0.04, 0.85, mat.belt, 0, 0.32, 0, p);
    const part = cyl(0.17, 0.21, 1, mat.glow, 0, 0.34, 0, p, 16); part.scale.y = 0.01;
    const gantry = box(1.0, 0.06, 0.08, mat.steel2, 0, 1.0, 0, p);
    const head = box(0.2, 0.16, 0.2, mat.robot, 0, 1.0, 0, p);
    const led = box(0.12, 0.05, 0.02, mat.gDim, 0.35, 0.16, 0.58, p, false);
    printers.push({ g: p, part, head, gantry, led, on: false, prog: Math.random() * 0.8 });
  }
  // Solardach über der Zelle
  const roof = group(0, 0, 0, gDr);
  for (const [px, pz] of [[-2.7, -1.3], [2.7, -1.3], [-2.7, 1.3], [2.7, 1.3]]) box(0.12, 2.7, 0.12, mat.steel, px, 1.35, pz, roof);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const pn = box(1.3, 0.05, 1.25, mat.solar, -2.0 + i * 1.33, 2.78 + j * 0.28, -0.65 + j * 1.3, roof); pn.rotation.x = -0.22; }
  // Preisanzeige
  const priceTex = canvasTex(256, 128);
  const priceSign = group(2.95, 0, 1.4, gDr, -0.3);
  box(0.08, 1.8, 0.08, mat.steel2, 0, 0.9, 0, priceSign);
  const pScreen = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.06), [mat.belt, mat.belt, mat.belt, mat.belt, screenMat(priceTex), mat.belt]);
  pScreen.position.set(0, 2.0, 0); pScreen.castShadow = true; priceSign.add(pScreen);
  // Puffer am Band
  const bufRack = group(-2.2, 0, -1.55);
  box(1.8, 0.5, 0.7, mat.steel, 0, 0.25, 0, bufRack);
  const bufParts = []; for (let i = 0; i < 12; i++) bufParts.push(cyl(0.11, 0.13, 0.22, mat.glow, -0.7 + (i % 6) * 0.28, 0.62 + Math.floor(i / 6) * 0.26, (i % 2) * 0.12 - 0.06, bufRack, 12));
  mark('druck', gDr); mark('druck', bufRack);
  anchors.druck = new THREE.Vector3(-2.2, 3.7, -4.9); ringSpots.druck = [-2.2, -4.3, 3.3];

  // ================= 5 Montage mit Poka-Yoke =================
  const gMo = group(1.9, 0, -2.1);
  box(2.6, 0.08, 1.3, mat.panel, 0, 0.95, 0, gMo);
  for (const [px, pz] of [[-1.2, -0.55], [1.2, -0.55], [-1.2, 0.55], [1.2, 0.55]]) box(0.08, 0.95, 0.08, mat.steel2, px, 0.47, pz, gMo);
  // Vorrichtung mit Nut (Poka-Yoke)
  const fix = group(-0.6, 0.99, 0.15, gMo);
  box(0.7, 0.2, 0.7, mat.machine, 0, 0.1, 0, fix);
  box(0.42, 0.06, 0.42, mat.belt, 0, 0.2, 0, fix, false);
  box(0.12, 0.08, 0.2, mat.robot, 0.2, 0.22, 0, fix, false);
  const protoRing = box(0.76, 0.03, 0.76, mat.okGlow, 0, 0.005, 0, fix, false); protoRing.visible = false;
  const pokaLamp = sph(0.08, mat.gDim, -0.32, 0.32, -0.3, fix, 12);
  // Roboterarm (orange)
  const armG = group(0.65, 0.99, -0.25, gMo);
  cyl(0.22, 0.26, 0.18, mat.steel, 0, 0.09, 0, armG);
  const a1 = group(0, 0.18, 0, armG); cyl(0.13, 0.15, 0.22, mat.robot, 0, 0.11, 0, a1);
  const a2 = group(0, 0.22, 0, a1); box(0.12, 0.85, 0.14, mat.robot, 0, 0.42, 0, a2); sph(0.1, mat.steel2, 0, 0, 0, a2, 12);
  const a3 = group(0, 0.85, 0, a2); box(0.1, 0.1, 0.7, mat.robot, 0, 0, 0.35, a3); sph(0.09, mat.steel2, 0, 0, 0, a3, 12);
  box(0.16, 0.1, 0.06, mat.steel2, 0, -0.05, 0.72, a3);
  mark('montage', gMo);
  anchors.montage = new THREE.Vector3(1.9, 2.9, -2.1); ringSpots.montage = [1.9, -2.0, 2.0];

  // ================= 6 Prüfung mit Andon und Ishikawa =================
  const gQs = group(5.9, 0, 0);
  box(0.16, 2.0, 0.16, mat.panel, 0, 1.0, 0.85, gQs); box(0.16, 2.0, 0.16, mat.panel, 0, 1.0, -0.85, gQs);
  box(0.36, 0.26, 1.95, mat.machine, 0, 2.05, 0, gQs);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  beam.rotation.y = Math.PI / 2; beam.position.set(0, 1.35, 0); gQs.add(beam);
  const qsAndon = andon(0.4, 2.18, -0.8, gQs); qsAndon.set('g');
  const rejectBin = group(0.9, 0, 1.25, gQs);
  box(0.8, 0.5, 0.6, mat.bin, 0, 0.25, 0, rejectBin);
  const rejBoxes = []; for (let i = 0; i < 4; i++) { const b = box(0.3, 0.2, 0.25, mat.r, -0.18 + (i % 2) * 0.36, 0.55, -0.12 + Math.floor(i / 2) * 0.26, rejectBin, false); b.visible = false; rejBoxes.push(b); }
  // Whiteboard mit Fischgräte
  const fishTex = canvasTex(320, 200);
  const wb = group(0.2, 0, -2.3, gQs);
  box(0.06, 1.0, 0.06, mat.steel2, -0.7, 0.5, 0, wb); box(0.06, 1.0, 0.06, mat.steel2, 0.7, 0.5, 0, wb);
  const wbScreen = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.05), [mat.steel2, mat.steel2, mat.steel2, mat.steel2, screenMat(fishTex), mat.steel2]);
  wbScreen.position.set(0, 1.45, 0); wbScreen.castShadow = true; wb.add(wbScreen);
  mark('qs', gQs);
  anchors.qs = new THREE.Vector3(5.9, 2.9, -0.4); ringSpots.qs = [5.9, -0.6, 2.2];

  // ================= 7 Shopfloor-Meeting =================
  const gMeet = group(4.6, 0, 4.35, scene, Math.PI / 4);
  flat(3.6, 2.4, mat.floor2, 0, 0.5, 0.008, gMeet);
  const meetTex = canvasTex(512, 300);
  box(0.08, 1.2, 0.08, mat.steel2, -1.0, 0.6, 0, gMeet); box(0.08, 1.2, 0.08, mat.steel2, 1.0, 0.6, 0, gMeet);
  const mBoard = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.35, 0.06), [mat.steel2, mat.steel2, mat.steel2, mat.steel2, screenMat(meetTex), mat.steel2]);
  mBoard.position.set(0, 1.75, 0); mBoard.castShadow = true; gMeet.add(mBoard);
  box(0.6, 0.05, 0.3, mat.steel2, 0.9, 1.0, 0.15, gMeet);
  mark('meeting', gMeet);
  anchors.meeting = new THREE.Vector3(4.6, 3.0, 4.35); ringSpots.meeting = [4.9, 4.7, 2.2];
  const meetSpot = (i) => { const v = new THREE.Vector3(-0.9 + i * 0.6, 0, 1.15 + Math.abs(i - 1.5) * 0.12); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4); return [4.6 + v.x, 4.35 + v.z]; };
  const workers = [
    { p: person(mat.shirt1), home: [-10.6, 1.35] }, { p: person(mat.shirt3), home: [-6.4, 1.35] },
    { p: person(mat.shirt2), home: [1.9, 1.35] }, { p: person(mat.shirt4), home: [5.2, 1.35] },
  ];
  workers.forEach((w) => { w.p.g.position.set(w.home[0], 0, w.home[1]); w.p.g.rotation.y = Math.PI; });
  const gemba = { p: person(mat.shirt1, mat.helmetW), i: 0, wait: 0, dir: 1 };
  gemba.p.g.position.set(-12, 0, 2.75);
  box(0.24, 0.3, 0.03, mat.white, 0, -0.62, 0.08, gemba.p.arms[0], false);

  // ================= 8 Leitstand =================
  const gLs = group(9.6, 0, -5.2);
  flat(4.8, 3.0, mat.floor2, 0, 0, 0.008, gLs);
  box(3.0, 0.08, 1.0, mat.panel, 0, 0.92, 0.35, gLs);
  box(0.08, 0.9, 0.8, mat.steel, -1.4, 0.46, 0.35, gLs); box(0.08, 0.9, 0.8, mat.steel, 1.4, 0.46, 0.35, gLs);
  const dashTex = canvasTex(640, 380);
  box(0.12, 1.3, 0.12, mat.steel, 0, 1.6, -0.35, gLs);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.72, 0.08), [mat.belt, mat.belt, mat.belt, mat.belt, screenMat(dashTex), mat.belt]);
  dash.position.set(0, 2.3, -0.3); dash.castShadow = true; gLs.add(dash);
  box(0.5, 0.32, 0.04, mat.okGlow, -1.0, 1.15, 0.2, gLs, false); box(0.5, 0.32, 0.04, mat.glow, 1.0, 1.15, 0.2, gLs, false);
  const bpmnTex = canvasTex(400, 220);
  const bpmn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 2.2), [screenMat(bpmnTex), mat.steel2, mat.steel2, mat.steel2, mat.steel2, mat.steel2]);
  bpmn.position.set(-2.3, 1.6, 0); bpmn.castShadow = true; gLs.add(bpmn);
  box(0.06, 1.0, 0.06, mat.steel2, -2.3, 0.5, -0.9, gLs); box(0.06, 1.0, 0.06, mat.steel2, -2.3, 0.5, 0.9, gLs);
  // Software-Roboter
  const bot = group(1.85, 0.96, 0.55, gLs);
  box(0.36, 0.3, 0.3, mat.white, 0, 0.15, 0, bot);
  box(0.28, 0.16, 0.02, mat.glass, 0, 0.17, 0.16, bot, false);
  const eyeL = box(0.05, 0.05, 0.01, mat.okGlow, -0.06, 0.18, 0.172, bot, false), eyeR = box(0.05, 0.05, 0.01, mat.okGlow, 0.06, 0.18, 0.172, bot, false);
  cyl(0.015, 0.015, 0.12, mat.steel2, 0, 0.36, 0, bot, 6); sph(0.035, mat.glow, 0, 0.43, 0, bot, 8);
  const papers = []; for (let i = 0; i < 3; i++) papers.push(box(0.22, 0.012, 0.3, mat.white, -0.5 - i * 0.02, 0.97 + i * 0.012, 0.55, gLs, false));
  mark('leitstand', gLs);
  anchors.leitstand = new THREE.Vector3(9.6, 3.6, -5.2); ringSpots.leitstand = [9.4, -5.0, 2.6];

  // ================= 9 Versand =================
  const gVs = group(11.6, 0, -2.4);
  box(1.6, 0.16, 1.3, mat.wood, 0, 0.08, 0, gVs);
  for (const z of [-0.5, 0, 0.5]) box(1.6, 0.04, 0.2, mat.wood, 0, 0.18, z, gVs, false);
  const pallet = []; for (let i = 0; i < 12; i++) { const b = box(0.46, 0.36, 0.52, mat.carton, -0.5 + (i % 3) * 0.5, 0.38 + Math.floor(i / 6) * 0.37, -0.3 + (Math.floor(i / 3) % 2) * 0.6, gVs); b.visible = false; pallet.push(b); }
  const truck2 = group(13.6, 0, -2.4, scene, 0);
  box(1.4, 0.3, 0.9, mat.robot, 0, 0.3, 0, truck2); box(0.5, 1.1, 0.9, mat.robot, 0.55, 0.85, 0, truck2); box(0.04, 1.4, 0.06, mat.steel2, -0.65, 0.9, 0.3, truck2); box(0.04, 1.4, 0.06, mat.steel2, -0.65, 0.9, -0.3, truck2);
  mark('versand', gVs); mark('versand', truck2);
  anchors.versand = new THREE.Vector3(11.9, 2.2, -2.4); ringSpots.versand = [12.2, -2.4, 1.7];

  // ================= 10 Routenzug =================
  const train = [];
  const tractor = group(0, 0, 0); box(0.9, 0.4, 0.6, mat.robot, 0, 0.32, 0, tractor); box(0.4, 0.5, 0.55, mat.robot, -0.15, 0.75, 0, tractor); box(0.04, 0.3, 0.5, mat.glass, 0.06, 0.82, 0, tractor, false); sph(0.07, mat.y, -0.15, 1.05, 0, tractor, 10);
  train.push(tractor);
  for (let i = 0; i < 2; i++) { const c = group(0, 0, 0); box(0.95, 0.12, 0.62, mat.steel2, 0, 0.3, 0, c); box(0.4, 0.3, 0.4, cardColors[i], -0.2, 0.51, 0, c); box(0.35, 0.3, 0.4, cardColors[i + 1], 0.22, 0.51, 0, c); train.push(c); }
  train.forEach((t) => t.traverse((o) => { if (o.isMesh) { o.castShadow = true; } }));
  const zug = { s: LOOP_L * 0.12, wait: 0 };
  const lagerStopS = (() => { let best = 0, bd = 1e9; for (let s = 0; s < LOOP_L; s += 0.1) { const p = loopAt(s); const d = Math.hypot(p.x + 10.6, p.z - 1.75); if (d < bd) { bd = d; best = s; } } return best; })();
  train.forEach((t) => mark('zug', t));
  anchors.zug = new THREE.Vector3(0, 1.6, 0); ringSpots.zug = null;

  // ================= Spaghetti-Laufwege =================
  const spag = new THREE.Group(); spag.visible = false; scene.add(spag);
  const spagLine = (pts, color) => { const g = new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, 0.05, z))); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 })); spag.add(l); return l; };
  const wig = (pts, amp = 0.25) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1]; for (let k = 0; k < 8; k++) { const f = k / 8; out.push([x0 + (x1 - x0) * f + Math.sin((i * 8 + k) * 1.7) * amp * 0.4, z0 + (z1 - z0) * f + Math.cos((i * 8 + k) * 1.3) * amp]); } } out.push(pts[pts.length - 1]); return out; };
  const spagSets = [
    [wig([[-15, 3.9], [-12.6, 2.2], [-11, -1.2], [-10.6, -1.6], [-12.4, 0.2]]), '#4da3ff'],
    [wig([[-10.6, 1.35], [-6.4, 1.6], [1.9, 1.5], [4.6, 3.6], [5.2, 1.35], [-6.4, 1.2], [4.4, 3.8], [-10.6, 1.35]], 0.35), '#ff6fae'],
    [wig([[-12, 2.75], [12, 2.75], [-12, 2.6]], 0.15), '#ffd23f'],
    [loopPts.map((p) => [p.x, p.z]), '#ff8a2a'],
    [wig([[-12.6, 0], [12.6, 0], [12.2, -1.6], [6.8, 1.3]], 0.12), '#3ee08f'],
  ];
  spagSets.forEach(([pts, c]) => spagLine(pts, c));

  // ================= Auswahl-Ring =================
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 64), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; scene.add(ring);

  // ================= Texturen =================
  function drawPrice(info) {
    const { x, c, t } = priceTex; const W = c.width, H = c.height;
    x.fillStyle = '#0b1017'; x.fillRect(0, 0, W, H);
    const cheap = info.price < CHEAP;
    x.fillStyle = cheap ? '#3ee08f' : info.price > 150 ? '#ff5a5a' : '#ffd23f';
    x.font = '600 44px "JetBrains Mono Variable", "JetBrains Mono", monospace'; x.fillText(fmt(info.price / 10) + ' ct', 16, 56);
    x.font = '500 20px "Inter Variable", Inter, sans-serif'; x.fillText(cheap ? 'günstig' : info.price > 150 ? 'teuer' : 'mittel', 16, 84);
    x.strokeStyle = '#ff9440'; x.lineWidth = 3; x.beginPath();
    for (let i = 0; i <= 48; i++) { const hh = i / 2, px = 150 + (hh / 24) * 96, py = 110 - (priceAt(hh) / 230) * 90; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    const hn = info.h; x.fillStyle = '#fff'; x.beginPath(); x.arc(150 + (hn / 24) * 96, 110 - (priceAt(hn) / 230) * 90, 5, 0, Math.PI * 2); x.fill();
    t.needsUpdate = true;
  }
  function drawFish(alert) {
    const { x, c, t } = fishTex; const W = c.width, H = c.height;
    x.fillStyle = '#f7f6f1'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#1b2330'; x.lineWidth = 4; x.beginPath(); x.moveTo(30, 100); x.lineTo(240, 100); x.stroke();
    x.beginPath(); x.moveTo(240, 70); x.lineTo(290, 100); x.lineTo(240, 130); x.closePath(); x.fillStyle = alert ? '#ff5a5a' : '#1b2330'; x.fill();
    x.lineWidth = 3; x.strokeStyle = '#2f6fd6';
    [[70, 1], [130, 1], [190, 1], [70, -1], [130, -1], [190, -1]].forEach(([bx, s]) => { x.beginPath(); x.moveTo(bx, 100); x.lineTo(bx - 30, 100 - s * 60); x.stroke(); });
    x.fillStyle = '#1b2330'; x.font = '500 15px "Inter Variable", Inter, sans-serif';
    [['Mensch', 30, 28], ['Maschine', 90, 28], ['Material', 150, 28], ['Methode', 30, 186], ['Messung', 90, 186], ['Umwelt', 150, 186]].forEach(([l, lx, ly]) => x.fillText(l, lx, ly));
    if (alert) { x.fillStyle = '#ff5a5a'; x.font = '600 16px "Inter Variable", Inter, sans-serif'; x.fillText('Ursache?', 222, 160); }
    t.needsUpdate = true;
  }
  const startDate = new Date(2027, 0, 15);
  const daysLeft = () => Math.max(0, Math.ceil((startDate - new Date()) / 864e5));
  function drawMeeting() {
    const { x, c, t } = meetTex; const W = c.width, H = c.height;
    x.fillStyle = '#f3f1ea'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1b2330'; x.font = '600 24px "Space Grotesk Variable", "Space Grotesk", sans-serif'; x.fillText('Shopfloor-Board · Cedric', 18, 34);
    const d = daysLeft();
    const tiles = [[d > 0 ? d + ' Tage' : 'ab sofort', 'bis startklar', '#2fbf71'], ['7.474 km', 'Hamburg–Peking', '#2f6fd6'], ['250', 'nutzen Dashboards', '#ff8a2a'], ['1.600', 'Lieferanten im Blick', '#ff5a5a'],
      ['47 %', 'schneller montiert', '#ff8a2a'], ['21', 'Prozesse modelliert', '#2f6fd6'], ['15', 'im KI-Workshop', '#a78bfa'], ['12', '3D-Drucker gemessen', '#2fbf71']];
    tiles.forEach(([v, l, col], i) => {
      const tx = 14 + (i % 4) * 124, ty = 50 + Math.floor(i / 4) * 122;
      x.fillStyle = '#ffffff'; x.fillRect(tx, ty, 116, 110); x.fillStyle = col; x.fillRect(tx, ty, 116, 8);
      x.fillStyle = '#1b2330'; x.font = '600 24px "JetBrains Mono Variable", "JetBrains Mono", monospace'; x.fillText(v, tx + 8, ty + 50);
      x.fillStyle = '#4a5566'; x.font = '400 14px "Inter Variable", Inter, sans-serif'; x.fillText(l, tx + 8, ty + 80);
    });
    t.needsUpdate = true;
  }
  function drawBpmn() {
    const { x, c, t } = bpmnTex; const W = c.width, H = c.height;
    x.fillStyle = '#f7f6f1'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#1b2330'; x.lineWidth = 3; x.fillStyle = '#1b2330'; x.font = '500 14px "Inter Variable", Inter, sans-serif';
    const node = (cx, cy, kind, label) => {
      x.beginPath();
      if (kind === 'start' || kind === 'end') { x.arc(cx, cy, 16, 0, Math.PI * 2); x.lineWidth = kind === 'end' ? 6 : 3; x.stroke(); x.lineWidth = 3; }
      else if (kind === 'gate') { x.moveTo(cx, cy - 20); x.lineTo(cx + 20, cy); x.lineTo(cx, cy + 20); x.lineTo(cx - 20, cy); x.closePath(); x.stroke(); }
      else { x.fillStyle = '#dbe8ff'; x.fillRect(cx - 42, cy - 22, 84, 44); x.strokeRect(cx - 42, cy - 22, 84, 44); x.fillStyle = '#1b2330'; x.fillText(label, cx - 34, cy + 5); }
    };
    const arrow = (x0, y0, x1, y1) => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - 9 * Math.cos(a - 0.4), y1 - 9 * Math.sin(a - 0.4)); x.lineTo(x1 - 9 * Math.cos(a + 0.4), y1 - 9 * Math.sin(a + 0.4)); x.fill(); };
    node(30, 110, 'start'); arrow(46, 110, 70, 110); node(112, 110, 'task', 'Prüfen'); arrow(154, 110, 180, 110); node(200, 110, 'gate');
    arrow(200, 90, 200, 55); arrow(200, 55, 252, 55); node(294, 55, 'task', 'Freigabe'); arrow(220, 110, 252, 165); node(294, 165, 'task', 'Klären');
    arrow(336, 55, 366, 100); arrow(336, 165, 366, 120); node(380, 110, 'end');
    t.needsUpdate = true;
  }
  const dashHist = [];
  function drawDash() {
    const { x, c, t } = dashTex; const W = c.width, H = c.height;
    x.fillStyle = '#0b1017'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#8b97a7'; x.font = '500 22px "JetBrains Mono Variable", "JetBrains Mono", monospace'; x.fillText('LEITSTAND', 28, 44);
    const tp = Math.round(S.doneTimes.length * 2);
    [['Durchsatz', tp + '/min'], ['Versendet', String(S.shipped)], ['Ausschuss', String(S.rejected)]].forEach(([l, v], i) => { x.fillStyle = '#8b97a7'; x.font = '400 18px "Inter Variable", Inter, sans-serif'; x.fillText(l, 28 + i * 200, 92); x.fillStyle = '#e8ecf1'; x.font = '600 34px "JetBrains Mono Variable", "JetBrains Mono", monospace'; x.fillText(v, 28 + i * 200, 132); });
    dashHist.push(tp); if (dashHist.length > 24) dashHist.shift();
    const bx = 28, by = H - 40, bw = 300, bh = 150;
    dashHist.forEach((v, i) => { const hh = Math.min(1, v / 40) * bh; x.fillStyle = '#4da3ff'; x.fillRect(bx + i * (bw / 24), by - hh, bw / 24 - 3, hh); });
    const cx = 360, cw = W - cx - 28;
    x.fillStyle = 'rgba(62,224,143,.18)'; x.fillRect(cx, by - (CHEAP / 230) * bh, cw, (CHEAP / 230) * bh);
    x.beginPath(); for (let i = 0; i <= 48; i++) { const hh = i / 2, px = cx + (hh / 24) * cw, py = by - (priceAt(hh) / 230) * bh; i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.strokeStyle = '#ff9440'; x.lineWidth = 3; x.stroke();
    const hn = hourOf(S.t); x.fillStyle = '#e8ecf1'; x.beginPath(); x.arc(cx + (hn / 24) * cw, by - (priceAt(hn) / 230) * bh, 7, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#8b97a7'; x.font = '400 16px "Inter Variable", Inter, sans-serif'; x.fillText('Strompreis heute', cx, by - bh - 10);
    t.needsUpdate = true;
  }
  let texT = -9;
  function redrawTextures(force, info) {
    if (!force && S.t - texT < 0.5) return; texT = S.t;
    const i = info || { h: hourOf(S.t), price: priceAt(hourOf(S.t)) };
    drawPrice(i); drawFish(S.t < S.fishUntil); drawDash(); if (force) { drawMeeting(); drawBpmn(); }
  }

  // ================= Produkte =================
  const PROD_GEO = new THREE.BoxGeometry(0.5, 0.4, 0.54);
  const products = [], rejecting = [];
  function spawn() {
    S.spawnCount++;
    const m = new THREE.Mesh(PROD_GEO, new THREE.MeshStandardMaterial({ color: P.carton, roughness: 0.8 }));
    m.castShadow = true; m.receiveShadow = true;
    box(0.52, 0.05, 0.1, mat.pants, 0, 0.2, 0, m, false); // Klebeband
    box(0.08, 0.1, 0.18, mat.robot, 0.27, 0.05, 0, m, false); // Markierung für die richtige Richtung
    const cap = cyl(0.11, 0.13, 0.18, mat.glow, -0.08, 0.29, 0, m, 12); cap.visible = false;
    const wrong = S.spawnCount % 6 === 0, defect = S.spawnCount % 11 === 0;
    const p = { x: -13, stage: 0, state: 'move', left: 0, mesh: m, cap, wrong, defect, rot: wrong ? Math.PI : 0, checked: false };
    m.position.set(p.x, BELT_Y + 0.2, 0); m.rotation.y = p.rot; scene.add(m); products.push(p);
  }

  // ================= Simulationsschritt =================
  function step(dt) {
    S.t += dt;
    const h = hourOf(S.t), price = priceAt(h);
    // Lieferanten-LKW
    if (truckState.mode === 'in') { truck.position.x = Math.min(-16.9, truck.position.x + 3.2 * dt); if (truck.position.x >= -16.9) { truckState.mode = 'dock'; truckState.wait = 4; } }
    else if (truckState.mode === 'dock') { truckState.wait -= dt; if (truckState.wait <= 0) truckState.mode = 'out'; }
    else if (truckState.mode === 'out') { truck.position.x -= 3.2 * dt; if (truck.position.x < -24) { truckState.mode = 'in'; const r = Math.random(); truckState.color = r < 0.65 ? 'g' : r < 0.88 ? 'y' : 'r'; } }
    // Routenzug, hält am Kanban-Regal und füllt nach
    if (zug.wait > 0) { zug.wait -= dt; if (zug.wait <= 0) { S.stock = 12; zug.s = (lagerStopS + 0.05) % LOOP_L; } }
    else {
      const before = zug.s; zug.s = (zug.s + 3.0 * dt) % LOOP_L;
      const crossed = before <= lagerStopS ? zug.s >= lagerStopS || zug.s < before : zug.s >= lagerStopS && zug.s < before;
      if (crossed && S.stock < 12) { zug.s = lagerStopS; zug.wait = 2.2; }
    }
    // Neues Teil aus dem Regal
    const last = products[products.length - 1];
    if (S.stock > 0 && (!last || last.x > -11.9) && !LINE[0].busy) { spawn(); S.stock--; }
    LINE[IDX.montage].cycle = S.proto ? 3.0 / 1.47 : 3.0;
    // Produkte
    const v = 2.6, gap = 0.82;
    for (let i = 0; i < products.length; i++) {
      const p = products[i], ahead = products[i - 1];
      if (p.state === 'work') {
        p.left -= dt;
        const st = LINE[p.stage];
        if (st.id === 'montage' && p.rot !== 0) { p.rot = Math.max(0, p.rot - dt * 2.4); }
        if (p.left <= 0) {
          st.busy = null;
          if (st.id === 'druck') p.cap.visible = true;
          if (st.id === 'qs') { if (p.defect) { p.state = 'reject'; continue; } p.checked = true; }
          p.stage++; p.state = 'move';
        }
        continue;
      }
      if (p.state === 'reject') continue;
      const tgt = p.stage < LINE.length ? LINE[p.stage].x : 13.0;
      const lim = ahead && ahead.state !== 'reject' ? ahead.x - gap : Infinity;
      p.x = Math.min(p.x + v * dt, tgt, lim);
      if (p.stage < LINE.length && p.x >= tgt - 1e-4) {
        const st = LINE[p.stage];
        const need = st.id === 'druck' ? S.buffer >= 1 : true;
        if (!st.busy && need) {
          st.busy = p; p.state = 'work'; p.left = st.cycle;
          if (st.id === 'druck') S.buffer -= 1;
          if (st.id === 'montage' && p.wrong) { p.left += 0.9; S.pokaUntil = S.t + 0.9; }
          if (st.id === 'qs' && p.defect) { S.andonUntil = S.t + 3; S.fishUntil = S.t + 6; }
        }
      }
    }
    // Ausschuss in die rote Kiste
    for (let i = products.length - 1; i >= 0; i--) if (products[i].state === 'reject') { const p = products.splice(i, 1)[0]; p.mesh.material.color.set(P.r); p.k = 0; rejecting.push(p); }
    for (let i = rejecting.length - 1; i >= 0; i--) { const p = rejecting[i]; p.k += dt * 1.6; if (p.k >= 1) { scene.remove(p.mesh); p.mesh.material.dispose(); rejecting.splice(i, 1); S.rejected++; } }
    while (products.length && products[0].stage >= LINE.length && products[0].x >= 12.99) {
      const p = products.shift(); scene.remove(p.mesh); p.mesh.material.dispose(); S.shipped++; S.doneTimes.push(S.t);
    }
    S.doneTimes = S.doneTimes.filter((t) => S.t - t < 30);
    // 3D-Druck
    const cheap = price < CHEAP;
    const want = S.price ? (S.buffer < 11.5 && (cheap || S.buffer < 3)) : S.buffer < 11.5;
    for (const pr of printers) {
      pr.on = want;
      if (pr.on) { pr.prog += dt / 4.2; S.energyCost += (price / 1000) * 1.2 * dt * (24 / DAY); if (pr.prog >= 1) { pr.prog = 0; if (S.buffer < 12) { S.buffer += 1; S.partsMade += 1; } } }
    }
    // Figuren: Shopfloor-Meeting alle 22 s
    const ph = S.t % 22, atMeeting = zoom.on || ph < 11;
    workers.forEach((w, i) => {
      const [tx, tz] = atMeeting ? meetSpot(i) : w.home;
      const arrived = moveTo(w.p.g, tx, tz, 2.2, dt);
      w.moving = !arrived;
      if (arrived) w.p.g.rotation.y = atMeeting ? Math.PI / 4 + Math.PI : Math.PI;
      w.pose = arrived && atMeeting && (zoom.on || ph > 4) && i === (zoom.on ? Math.floor(S.t / 4) : Math.floor(S.t / 22)) % 4 ? 'point' : null;
    });
    // Gemba Walk entlang des Gehwegs mit Halt an den Stationen
    const stops = [-10.6, -6.4, -2.2, 1.9, 5.9, 11.4];
    if (gemba.wait > 0) { gemba.wait -= dt; gemba.moving = false; }
    else {
      const tx = stops[gemba.i];
      const arrived = moveTo(gemba.p.g, tx, 2.75, 1.3, dt);
      gemba.moving = !arrived;
      if (arrived) { gemba.wait = 2.2; gemba.p.g.rotation.y = Math.PI; gemba.i += gemba.dir; if (gemba.i >= stops.length || gemba.i < 0) { gemba.dir *= -1; gemba.i += 2 * gemba.dir; } }
    }
    return { h, price, cheap };
  }

  // ================= Darstellung =================
  function render(info, time, dt, realDt = 0.016) {
    for (const p of products) {
      p.mesh.position.x = p.x; p.mesh.rotation.y = p.rot;
      const st = p.state === 'work' ? LINE[p.stage] : null;
      p.mesh.position.y = BELT_Y + 0.2 + (st && st.id === 'montage' ? Math.abs(Math.sin(time * 6)) * 0.05 : 0);
      if (p.checked) p.mesh.material.color.set(P.ok);
    }
    for (const p of rejecting) { p.mesh.position.set(5.9 + 0.9 * p.k, BELT_Y + 0.2 - 0.2 * p.k + Math.sin(p.k * Math.PI) * 0.4, 1.25 * p.k); }
    const shift = (S.t * 1.2) % 1.1; beltMarks.forEach((m, i) => { m.position.x = -12.9 + ((i * 1.1 + shift) % 25.3); });
    // Lieferanten
    truckLight.material = mat[truckState.color];
    // Kanban
    bins.forEach((b, i) => { const vis = i < S.stock; const s = THREE.MathUtils.lerp(b.scale.x, vis ? 1 : 0.001, 0.25); b.scale.setScalar(s); b.visible = s > 0.01; });
    kCards.forEach((c, i) => { c.visible = i < 12 - S.stock; });
    // CNC
    const cncBusy = !!LINE[IDX.cnc].busy;
    spindle.position.y = 1.25 + (cncBusy ? Math.sin(time * 12) * 0.08 : 0);
    // Drucker
    for (const pr of printers) {
      pr.part.scale.y = Math.max(0.01, pr.prog * 0.9); pr.part.position.y = 0.34 + pr.part.scale.y / 2;
      pr.part.visible = pr.on || pr.prog > 0.02;
      const hx = pr.on ? Math.sin(time * 5 + pr.g.position.x) * 0.3 : 0, hz = pr.on ? Math.cos(time * 4.3 + pr.g.position.x) * 0.3 : 0;
      pr.head.position.set(hx, 0.5 + pr.part.scale.y + 0.08, hz); pr.gantry.position.set(0, pr.head.position.y + 0.02, hz);
      pr.led.material = pr.on ? mat.g : mat.gDim;
    }
    bufParts.forEach((b, i) => { b.visible = i < Math.floor(S.buffer); });
    // Montage
    protoRing.visible = S.proto;
    pokaLamp.material = S.t < S.pokaUntil ? mat.r : mat.g;
    const mBusy = !!LINE[IDX.montage].busy, spd = S.proto ? 5 : 3.2;
    a1.rotation.y = mBusy ? Math.sin(time * spd) * 1.0 : a1.rotation.y * 0.95;
    a2.rotation.x = mBusy ? 0.35 + Math.sin(time * spd * 1.3) * 0.25 : 0.35;
    a3.rotation.x = mBusy ? 0.6 + Math.sin(time * spd * 1.1) * 0.3 : 0.6;
    // Prüfung
    qsAndon.set(S.t < S.andonUntil ? 'y' : 'g');
    beam.material.color.set(S.t < S.andonUntil ? P.r : P.ok);
    beam.material.opacity = LINE[IDX.qs].busy ? 0.26 + Math.sin(time * 14) * 0.08 : 0.04;
    rejBoxes.forEach((b, i) => { b.visible = i < S.rejected % 5; });
    // Leitstand
    eyeL.scale.y = eyeR.scale.y = Math.sin(time * 1.3) > 0.97 ? 0.15 : 1;
    bot.rotation.y = Math.sin(time * 0.8) * 0.6;
    papers.forEach((pp, i) => { pp.position.x = -0.5 - i * 0.02 + ((time * 0.4 + i * 0.33) % 1) * 1.6; });
    // Versand
    pallet.forEach((b, i) => { b.visible = i < S.shipped % 13; });
    // Figuren
    workers.forEach((w) => animPerson(w.p, w.moving, dt, w.pose));
    animPerson(gemba.p, gemba.moving, dt, gemba.wait > 0 ? 'write' : null);
    // Routenzug
    train.forEach((t, k) => { const p = loopAt(zug.s - k * 1.05); t.position.set(p.x, 0, p.z); t.rotation.y = p.ang - Math.PI / 2; });
    anchors.zug.set(train[0].position.x, 1.7, train[0].position.z);
    spag.visible = S.spaghetti;
    // Licht
    const h = info.h, day = Math.max(0, Math.sin(((h - 6) / 12) * Math.PI)), ang = ((h - 6) / 12) * Math.PI;
    sun.position.set(target.x - Math.cos(ang) * 18, 8 + day * 12, target.z + 11); sun.target.position.copy(target);
    sun.intensity = P.sun * (0.75 + day * 0.4); hemi.intensity = P.hemi;
    // Kamera
    const zg = zoom.on ? 1 : 0;
    zoom.k = reduce ? zg : zoom.k + Math.sign(zg - zoom.k) * Math.min(Math.abs(zg - zoom.k), realDt * 0.75);
    const e = zoom.k < 0.5 ? 2 * zoom.k * zoom.k : 1 - Math.pow(-2 * zoom.k + 2, 2) / 2;
    target.lerpVectors(BASE_T, MEET_T, e);
    const fwNow = baseFw + (4.4 - baseFw) * e;
    cam.left = -fwNow; cam.right = fwNow; cam.top = fwNow / aspectNow; cam.bottom = -fwNow / aspectNow; cam.updateProjectionMatrix();
    if (zoom.on) azGoal = Math.PI / 4;
    az += (azGoal - az) * (reduce ? 1 : 0.12);
    cam.position.set(target.x + Math.sin(az) * 32, target.y + 23, target.z + Math.cos(az) * 32); cam.lookAt(target);
    const ov = $('board-ov'), show = zoom.on && zoom.k > 0.92;
    if (ov.classList.contains('on') !== show) { ov.classList.toggle('on', show); ov.setAttribute('aria-hidden', String(!show)); if (show) $('wclose').focus({ preventScroll: true }); }
    // Ring
    const rs = S.selected && ringSpots[S.selected];
    if (S.selected === 'zug') { ring.visible = true; ring.position.set(train[1].position.x, 0.03, train[1].position.z); ring.scale.setScalar(1.6); }
    else if (rs) { ring.visible = true; ring.position.set(rs[0], 0.03, rs[1]); ring.scale.setScalar(rs[2]); }
    else ring.visible = false;
    ring.material.color.set(P.accent);
    redrawTextures(false, info);
    renderer.render(scene, cam);
    placeLabels(); updateKpis(info);
  }

  // ================= Beschriftungen =================
  const labelsEl = $('labels'), tags = {};
  STATIONS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tag'; b.id = 'tag-' + s.id; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<b>${i + 1}</b><span class="nm">${s.name}</span>`; b.setAttribute('aria-label', `Szene ${i + 1}: ${s.name}`);
    b.addEventListener('click', (e) => { e.stopPropagation(); select(s.id); });
    labelsEl.appendChild(b); tags[s.id] = b;
  });
  const v3 = new THREE.Vector3();
  function placeLabels() {
    const r = view.getBoundingClientRect();
    for (const s of STATIONS) { v3.copy(anchors[s.id]).project(cam); tags[s.id].style.transform = `translate(${((v3.x + 1) / 2) * r.width}px, ${((1 - v3.y) / 2) * r.height}px) translate(-50%, -100%)`; }
  }

  // ================= Kennzahlen =================
  let kpiT = -1;
  function updateKpis(info) {
    if (kpiT >= 0 && S.t - kpiT < 0.25) return; kpiT = S.t;
    const hh = Math.floor(info.h), mm = Math.floor(((info.h - hh) * 60) / 15) * 15;
    $('k-time').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    $('k-price').textContent = `${fmt(info.price / 10)} ct`;
    $('k-sig').className = 'sig ' + (info.cheap ? 'cheap' : info.price > 150 ? 'dear' : '');
    $('k-tp').textContent = `${Math.round(S.doneTimes.length * 2)} / Min.`;
    const mi = IDX.montage;
    $('k-queue').textContent = String(products.filter((p) => p.stage === mi && p.state !== 'work' && p.x > LINE[mi - 1].x + 0.1).length);
    $('k-cost').textContent = S.partsMade > 3 ? `${fmt((S.energyCost / S.partsMade) * 100)} ct` : '–';
    $('k-ship').textContent = String(S.shipped);
  }

  // ================= Seitenleiste =================
  const side = $('side');
  const TOGGLES = {
    proto: ['Neue Vorrichtung einsetzen', 'Montage 47 % schneller als Ungeübte'],
    price: ['3D-Druck nach Strompreis planen', 'Drucken, wenn Strom günstig ist'],
    spaghetti: ['Laufwege einblenden', 'Spaghetti-Diagramm über der Halle'],
  };
  const toggleHtml = (k) => `<button type="button" class="toggle" id="tg-${k}" data-kind="${k}" aria-pressed="${S[k]}"><span>${TOGGLES[k][0]}<small>${TOGGLES[k][1]}</small></span><span class="sw" aria-hidden="true"></span></button>`;
  function renderSide() {
    if (!S.selected) {
      side.innerHTML = `<div><p class="kicker">Zehn Szenen</p><h2>Vom Tor bis zum Versand</h2></div>
        <ol class="list">${STATIONS.map((s, i) => `<li><button type="button" data-go="${s.id}"><b>${i + 1}</b><span>${s.name}<em>${s.method}</em></span></button></li>`).join('')}</ol>
        ${toggleHtml('proto')}${toggleHtml('price')}`;
    } else {
      const i = STATIONS.findIndex((s) => s.id === S.selected), s = STATIONS[i];
      side.innerHTML = `<button type="button" class="back" data-go="">Alle Szenen</button>
        <div><p class="kicker">Szene ${i + 1} · ${s.name}</p><h2>${s.method}</h2></div>
        <span class="badge ${s.badge}">${BADGE[s.badge]}</span>
        <p>${s.text}</p>
        ${s.toggle ? toggleHtml(s.toggle) : ''}
        ${s.id === 'meeting' ? (zoom.on ? '<button type="button" class="open-board" id="sb-close">Zurück zur Fabrik</button>' : '<button type="button" class="open-board" id="sb-open">Board öffnen</button>') : ''}
        <div class="where"><span>${s.badge === 'done' ? 'Wo ich das angewendet habe' : 'Woher ich das kenne'}</span><p>${s.where}</p></div>`;
    }
    side.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => select(b.dataset.go || null)));
    const so = side.querySelector('#sb-open'), sc = side.querySelector('#sb-close');
    if (so) so.addEventListener('click', openBoard); if (sc) sc.addEventListener('click', closeBoard);
    side.querySelectorAll('.toggle').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.kind; S[k] = !S[k];
      if (k === 'price') { S.energyCost = 0; S.partsMade = 0; }
      b.setAttribute('aria-pressed', String(S[k]));
      if (reduce) frame(0);
    }));
  }
  function openBoard() { zoom.on = true; view.classList.add('zoomed'); if (S.selected !== 'meeting') select('meeting', true); else renderSide(); if (reduce) frame(0); }
  function closeBoard() { zoom.on = false; view.classList.remove('zoomed'); renderSide(); if (reduce) frame(0); const t = tags.meeting; if (t) t.focus({ preventScroll: true }); }
  function select(id, fromBoard) {
    if (id === 'meeting' && !fromBoard && !zoom.on) { S.selected = 'meeting'; openBoard(); for (const s of STATIONS) tags[s.id].setAttribute('aria-pressed', String(s.id === 'meeting')); return; }
    if (id !== 'meeting' && zoom.on) { zoom.on = false; view.classList.remove('zoomed'); }
    S.selected = id || null;
    for (const s of STATIONS) tags[s.id].setAttribute('aria-pressed', String(s.id === S.selected));
    renderSide(); if (reduce) frame(0);
  }

  // ================= Eingabe =================
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null;
  view.addEventListener('pointerdown', (e) => { if (zoom.on || e.target.closest('.board-ov')) return; down = { x: e.clientX, y: e.clientY, az: azGoal, moved: false }; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 5) { down.moved = true; view.classList.add('drag'); }
    if (down.moved) azGoal = Math.max(Math.PI / 4 - 0.8, Math.min(Math.PI / 4 + 0.8, down.az - dx * 0.006));
    if (reduce) frame(0);
  });
  addEventListener('pointerup', (e) => {
    if (!down) return; view.classList.remove('drag');
    if (!down.moved && e.target === canvas) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      const hit = ray.intersectObjects(pickables, false)[0];
      if (hit) select(hit.object.userData.station);
    }
    down = null;
  });

  // ================= Größe, Schleife, Start =================
  function resize() {
    const r = view.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false);
    aspectNow = r.width / r.height; baseFw = aspectNow < 1.2 ? 15.5 : 14.6;
    const fw = baseFw; cam.left = -fw; cam.right = fw; cam.top = fw / aspectNow; cam.bottom = -fw / aspectNow; cam.updateProjectionMatrix();
    if (reduce) frame(0);
  }
  let info = step(0), raf = 0, lastT = 0, visible = true;
  function frame(t) {
    const time = t / 1000; let dt = 0;
    if (!reduce && lastT) { dt = Math.min(0.05, time - lastT) * S.speed; if (dt > 0) { const n = Math.ceil(dt / 0.02); for (let i = 0; i < n; i++) info = step(dt / n); } }
    const realDt = lastT ? Math.min(0.05, time - lastT) : 0.016;
    lastT = time; render(info, reduce ? 0 : time, dt, realDt);
  }
  function loop(t) { frame(t); raf = requestAnimationFrame(loop); }
  function start() { if (!reduce && !raf && visible && !document.hidden) { lastT = 0; raf = requestAnimationFrame(loop); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(view);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  new ResizeObserver(resize).observe(view);
  document.querySelectorAll('[data-sp]').forEach((b) => b.addEventListener('click', () => {
    S.speed = Number(b.dataset.sp); document.querySelectorAll('[data-sp]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
  }));
  new MutationObserver(() => { recolor(); if (reduce) frame(0); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { recolor(); if (reduce) frame(0); });

  recolor();
  for (let i = 0; i < 1200; i++) info = step(0.02); // Vorlauf: Linie ist beim Öffnen schon gefüllt
  if (reduce) { workers.forEach((w) => { w.moving = false; }); gemba.moving = false; }
  const TILES = [
    [() => (daysLeft() > 0 ? daysLeft() + ' Tage' : 'ab sofort'), 'bis ich startklar bin', 'frühester Start am 15.01.2027', '#2fbf71'],
    [() => '7.474 km', 'Hamburg bis Peking, Luftlinie', 'Auslandssemester an der Beijing Normal University', '#2f6fd6'],
    [() => '250', 'Kolleginnen und Kollegen nutzen meine Dashboards', 'Beiersdorf, Einkauf', '#ff8a2a'],
    [() => '1.600', 'Lieferanten im Risikomonitoring', 'Beiersdorf, ESG bis zur dritten Lieferstufe', '#ff5a5a'],
    [() => '47 %', 'schneller als Ungeübte von Hand', 'Stäubli, eigener Prototyp', '#ff8a2a'],
    [() => '21', 'Prozesse aufgenommen und modelliert', 'Hanseatic Consulting', '#2f6fd6'],
    [() => '15', 'Führungskräfte im KI-Workshop, inklusive CPO', 'Beiersdorf', '#a78bfa'],
    [() => '12', '3D-Drucker gemessen', 'Masterarbeit, nur die Anzahl', '#2fbf71'],
  ];
  $('wtiles').innerHTML = TILES.map(([v, l, src, c]) => `<div class="wtile" style="--c:${c}"><strong>${v()}</strong><span>${l}</span><small>${src}</small></div>`).join('');
  $('wclose').addEventListener('click', closeBoard);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && zoom.on) closeBoard(); });
  renderSide(); resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => redrawTextures(true));
  if (reduce) frame(0); else start();
}
