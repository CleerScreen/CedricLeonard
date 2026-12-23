// Scroll-Szene zur Vorrichtung aus der Bachelorarbeit (Stäubli): Kupplung, Vorrichtung, Kugelbefüllung.
// Die Bauteile stammen aus dem CAD-Modell (3D Builds) und liegen gepackt in kupplung.bin. Maße in mm, z zeigt nach oben.
async function loadParts(THREE, src) {
  // src ist die Adresse der Modelldatei oder gleich ihr Inhalt
  let bytes = src;
  if (typeof src === 'string') { const res = await fetch(src); if (!res.ok) throw new Error('Modell nicht geladen: ' + res.status); bytes = new Uint8Array(await res.arrayBuffer()); }
  // Manche Server entpacken gzip schon selbst
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const dv = new DataView(bytes.buffer, bytes.byteOffset), hl = dv.getUint32(0, true), V = dv.getUint32(4, true), I = dv.getUint32(8, true);
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(12, 12 + hl)));
  let o = 12 + hl;
  const n3 = 3 * V, q = new Uint16Array(n3);
  for (let a = 0, c = 0; a < 3; a++) { let last = 0; for (let i = 0; i < V; i++, c++) { last = (last + (bytes[o + c] | (bytes[o + c + n3] << 8))) & 65535; q[3 * i + a] = last; } }
  o += 2 * n3;
  const nr = new Int8Array(n3);
  for (let a = 0, c = 0; a < 3; a++) for (let i = 0; i < V; i++, c++) nr[3 * i + a] = (bytes[o + c] << 24) >> 24;
  o += n3;
  const ix = new Uint16Array(I); let last = 0;
  for (let i = 0; i < I; i++) { last = (last + (bytes[o + i] | (bytes[o + i + I] << 8))) & 65535; ix[i] = last; }
  const geo = {};
  for (const h of head) {
    const [v0, vn] = h.v, [i0, inn] = h.i, p = new Float32Array(vn * 3);
    for (let i = 0; i < vn * 3; i++) p[i] = q[v0 * 3 + i] * h.s + h.o[i % 3];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nr.slice(v0 * 3, (v0 + vn) * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(ix.slice(i0, i0 + inn), 1));
    geo[h.n] = g;
  }
  return geo;
}

export async function initExplosion(THREE, src) {
  const geo = await loadParts(THREE, src);
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const isLight = () => (root.dataset.theme ? root.dataset.theme === 'light' : matchMedia('(prefers-color-scheme: light)').matches);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- Renderer, Licht, Umgebung ----------
  const box = $('exp-box'), canvas = $('exp-cv');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1.3, 20, 6000); cam.up.set(0, 0, 1);
  const pm = new THREE.PMREMGenerator(renderer), env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x28303c, side: THREE.BackSide })));
  // Lichtflächen wie im Fotostudio: große Decke, zwei Seiten, ein Streifen hinten
  [[0, -3, 13, 16, 10, 0.5, 0xffffff, 2.6], [-13, -5, 4, 0.5, 12, 7, 0xffe6cc, 2.0], [13, -4, 3, 0.5, 10, 6, 0xd4e5ff, 1.6], [0, 13, 5, 20, 0.5, 3, 0xffffff, 2.2], [0, -13, 2, 20, 0.5, 7, 0xe8eefc, 1.25]].forEach(([x, y, z, w, d, h, c, k]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, d, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); env.add(m);
  });
  const rt = pm.fromScene(env, 0.03); scene.environment = rt.texture;
  // three stellt Umgebungen mit y nach oben auf; hier zeigt z nach oben, das Studio ist darum schon in z gebaut
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(-260, -520, 760); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 100, far: 1900 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.6;
  scene.add(key, key.target); key.target.position.set(50, 0, 0);
  const rim = new THREE.DirectionalLight(0xbfd6ff, 1.6); rim.position.set(300, 600, 350); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.3 })); floor.position.z = -133.5; floor.receiveShadow = true; scene.add(floor);

  // ---------- Materialien ----------
  const M = (color, metalness, roughness, o = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...o });
  // Ein Werkstoff für die ganze Vorrichtung, Stahl für alles, was sich dreht, Orange für alles, was man anfasst
  const steel = () => M(0xc6ccd4, 1, 0.3), body = () => M(0x6a7587, 0.55, 0.42), dark = () => M(0x434b57, 0.3, 0.45), orange = () => M(0xff8a2a, 0.05, 0.42);
  const mats = {
    housing: steel, housing_cut: steel, housing_cut_b: steel, swivel: () => M(0xb4bcc6, 1, 0.24), seal: () => M(0x14161a, 0, 0.7), valve: () => M(0xd2a75a, 1, 0.28), spring: () => M(0x9aa3ae, 1, 0.35),
    s_base: body, s_front: body, s_rear: body, s_cover: body, s_rods: () => M(0xe2e6eb, 1, 0.16), s_collars: orange, s_bolts: steel, s_light: () => M(0xff8a2a, 0, 0.4, { emissive: 0xff7a14, emissiveIntensity: 1 }),
    cup: dark, shaft: () => M(0xd3d8de, 1, 0.22), bearings: () => M(0xaab1ba, 1, 0.42), coupler: () => M(0xd7dce2, 1, 0.3),
    motor: dark, motor_metal: () => M(0xcfd5dc, 1, 0.35), controller: () => M(0x1d2026, 0.2, 0.35), display: () => M(0x2a1204, 0, 0.25, { emissive: 0xff7a14, emissiveIntensity: 0.55 }), knob: () => M(0xdfe3e8, 1, 0.25),
    grip: dark, grip_cut: () => M(0x5d6878, 0.1, 0.55), closing_pin: orange, push_rod: () => M(0xd9dde3, 1, 0.25), push_button: orange, rod_spring: () => M(0x9aa3ae, 1, 0.35),
    screwdriver: () => M(0xff8a2a, 0, 0.4), screwdriver_blade: () => M(0xd9dde3, 1, 0.25),
  };
  const mesh = (n) => { const m = new THREE.Mesh(geo[n], mats[n]()); m.castShadow = m.receiveShadow = true; return m; };
  const setAlpha = (o, a) => { o.visible = a > 0.004; o.traverse((c) => { if (!c.isMesh || c.userData.glass) return; const t = a < 0.996; if (c.material.transparent !== t) { c.material.transparent = t; c.material.needsUpdate = true; } c.material.opacity = a; c.castShadow = a > 0.5; }); };
  const group = (...names) => { const g = new THREE.Group(); names.forEach((n) => g.add(typeof n === 'string' ? mesh(n) : n)); scene.add(g); return g; };

  // ---------- Kupplung ----------
  const closed = group('housing'), cutA = group('housing_cut'), cutB = group('housing_cut_b');
  const swivel = group('swivel'), seal = group('seal'), valve = group('valve'), spring = group('spring');
  const N = 32, STEP = (Math.PI * 2) / N, RACE_R = 28.5, BALL = 2.6;
  const ballGeo = new THREE.SphereGeometry(BALL, 20, 14), ballMat = M(0xf1f4f8, 1, 0.1);
  const inst = (n) => { const m = new THREE.InstancedMesh(ballGeo, ballMat, n); m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; };
  const race = [{ x: 8, m: inst(N) }, { x: 22, m: inst(N) }];
  const mat4 = new THREE.Matrix4();
  const put = (im, i, x, y, z, s = 1) => { mat4.makeScale(s, s, s); mat4.setPosition(x, y, z); im.setMatrixAt(i, mat4); };

  // Schraubendreher (bisherige Methode)
  const driver = group('screwdriver', 'screwdriver_blade');
  geo.screwdriver_blade.computeBoundingBox(); const tipZ = geo.screwdriver_blade.boundingBox.min.z;
  driver.children.forEach((c) => { c.position.z = -tipZ; });

  // ---------- Vorrichtung ----------
  const F = {
    base: { g: group('s_base'), from: [0, 0, -160], t: 0 },
    front: { g: group('s_front'), from: [-170, 0, 0], t: 0.12 },
    rods: { g: group('s_rods', 's_collars'), from: [-330, 0, 0], t: 0.26 },
    rear: { g: group('s_rear'), from: [0, 0, 220], t: 0.2 },
    cup: { g: group('cup'), from: [150, 0, 0], t: 0.44 },
    shaft: { g: group('shaft'), from: [210, 0, 0], t: 0.48 },
    bearings: { g: group('bearings', 's_bolts'), from: [0, 0, 190], t: 0.52 },
    coupler: { g: group('coupler'), from: [0, 0, 220], t: 0.6 },
    motor: { g: group('motor', 'motor_metal'), from: [260, 0, 0], t: 0.66 },
    light: { g: group('s_light'), from: [0, 0, 0], t: 0.66 },
  };
  const caseG = group('s_cover', 'controller', 'display', 'knob');
  // Griff: geschlossen und im Schnitt, damit man die Kugeln im Rohr sieht
  const gripFull = mesh('grip'), gripCut = mesh('grip_cut'), pusher = new THREE.Group();
  pusher.add(mesh('push_rod'), mesh('push_button'));
  const grip = group(gripFull, gripCut, 'closing_pin', 'rod_spring', pusher);
  caseG.children[3].position.set(226, -27, 0); // eigene Achse im CAD
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, metalness: 0, roughness: 0.08, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1 });
  const hose = new THREE.Mesh(new THREE.BufferGeometry(), glass); hose.userData.glass = true; hose.renderOrder = 3; scene.add(hose);
  const hoseN = 175, column = inst(hoseN); column.castShadow = false;
  let path = null, pathKey = '';
  // Weg der Kugeln: Trichter, Schlauch, Rohr im Griff, Bohrung
  function buildHose(gx, gz) {
    const k = gx.toFixed(1) + gz.toFixed(1); if (k === pathKey) return; pathKey = k;
    const top = V3(8 + gx, 0, 156 + gz);
    // Der Schlauch verlässt das Bild nach oben, die Herkunft der Kugeln bleibt offen
    const c = new THREE.CatmullRomCurve3([top, V3(8 + gx, 0, 200 + gz), V3(6 + gx * 0.9, 1, 245 + gz * 0.9), V3(-14 + gx * 0.5, 8, 330 + gz * 0.4), V3(-52, 22, 440), V3(-70, 30, 600), V3(-66, 30, 940)], false, 'centripetal');
    hose.geometry.dispose(); hose.geometry = new THREE.TubeGeometry(c, 150, 4.9, 18, false);
    const pts = [V3(8 + gx, 0, RACE_R + gz), ...c.getSpacedPoints(320)]; const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
    path = { pts, len, total: len[len.length - 1] };
  }
  const tmp = V3(0, 0, 0);
  const along = (s) => { let lo = 0, hi = path.len.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path.len[m] <= s) lo = m; else hi = m; } return tmp.copy(path.pts[lo]).lerp(path.pts[hi], clamp((s - path.len[lo]) / (path.len[hi] - path.len[lo] || 1))); };

  // ---------- Beschriftungen ----------
  const labelsEl = $('exp-labels'), labels = [];
  const label = (phase, text, obj, at, up = 1, small = true) => { const el = document.createElement('span'); el.className = 'lbl' + (up > 0 ? '' : ' below'); el.textContent = text; labelsEl.appendChild(el); labels.push({ phase, el, obj, at: V3(...at), up, small }); };
  label('ex', 'Ventil mit Feder', valve, [-100, 0, 33], 1);
  label('ex', 'Gehäuse', closed, [-30, 0, 32], 1);
  label('ex', 'Kugelbahn 1', race[0].m, [8, 0, -31], -1);
  label('ex', 'Kugelbahn 2', race[1].m, [22, 0, 31], 1);
  label('ex', 'Dichtring', seal, [31, 0, -30], -1, false);
  label('ex', 'Drehgelenk', swivel, [50, 0, 34], 1);
  label('fx', 'Aufnahme', F.front.g, [-102, -62, -90], -1);
  label('fx', 'Verbindungsstangen', F.rods.g, [4, -49, -69], -1);
  label('fx', 'Formschluss', F.cup.g, [64, 0, 46], 1);
  label('fx', 'Schrittmotor mit Getriebe', F.motor.g, [230, 0, 22], 1);
  label('fi', 'Durchsichtiger Schlauch', hose, [-10, 7, 318], 1);
  label('fi', 'Push-Button', grip, [-24, 0, 196], 1);
  label('fi', 'Antrieb unter der Haube', caseG, [226, 0, 74], 1, false);

  // ---------- Ablauf ----------
  const story = $('exp-story'), nSteps = story.querySelectorAll('.step').length, bars = story.querySelectorAll('.progress b');
  let prog = 0, goal = 0, W = 1, H = 1, aspect = 1.3, yaw = 0, yawGoal = 0, visible = true;
  const readScroll = () => { const r = story.getBoundingClientRect(); goal = clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  // Kamera-Stationen: [p, Blickpunkt, Winkel (Grad), Höhe (Grad), Breite des Ausschnitts, Höhe des Ausschnitts]
  const SHOTS = [
    [0.00, [-10, 0, 45], -28, 20, 330, 300], [0.10, [-10, 0, 40], -24, 20, 320, 280],
    [0.18, [38, 0, 0], -26, 24, 520, 240], [0.31, [38, 0, 0], -14, 22, 520, 240],
    [0.38, [60, 0, -40], -34, 24, 540, 300], [0.50, [72, 0, -40], 24, 24, 500, 300], [0.58, [70, 0, -30], 22, 24, 520, 330],
    [0.66, [62, 0, 78], 12, 16, 490, 470], [0.71, [4, 0, 85], 10, 16, 200, 265], [0.90, [16, 0, 85], 16, 16, 200, 265],
    [0.97, [62, 0, 58], -30, 19, 520, 460], [1.00, [62, 0, 58], -34, 19, 520, 460]];
  const shot = (p) => { let i = 0; while (i < SHOTS.length - 2 && p > SHOTS[i + 1][0]) i++; const a = SHOTS[i], b = SHOTS[i + 1], t = clamp((p - a[0]) / (b[0] - a[0])), k = t * t * (3 - 2 * t), L = (x, y) => x + (y - x) * k; return { c: a[1].map((v, j) => L(v, b[1][j])), az: L(a[2], b[2]), el: L(a[3], b[3]), w: L(a[4], b[4]), h: L(a[5], b[5]) }; };

  let lastT = 0, spin = 0;
  const cnt = $('exp-cnt'), counter = $('exp-counter'); $('exp-cmax').textContent = String(N * 2);
  function draw(ms) {
    const t = ms / 1000, dt = lastT ? Math.min(0.05, t - lastT) : 0.016; lastT = t;
    prog += (goal - prog) * (reduce ? 1 : Math.min(1, dt * 6)); if (Math.abs(goal - prog) < 1e-5) prog = goal;
    yaw += (yawGoal - yaw) * Math.min(1, dt * 8);
    const p = prog;
    const ex = seg(p, 0.11, 0.2) * (1 - seg(p, 0.31, 0.39));
    const build = clamp((p - 0.36) / 0.15);
    const cased = seg(p, 0.555, 0.62), feedIn = seg(p, 0.585, 0.665);
    const fA = clamp((p - 0.7) / 0.085), turn = clamp((p - 0.785) / 0.055), fB = clamp((p - 0.84) / 0.085);
    const nA = fA * N, nB = fB * N, out = seg(p, 0.925, 0.96);

    // Kupplung: zerlegen, wieder zusammensetzen, im Schnitt befüllen
    const sx = (o, d) => { o.position.x = d * ex; };
    sx(valve, -118); sx(spring, -62); sx(seal, 118); sx(swivel, 142);
    const shell = Math.max(1 - seg(p, 0.1, 0.13), seg(p, 0.36, 0.4) * (1 - seg(p, 0.655, 0.695)), turn > 0 && turn < 1 ? Math.min(seg(turn, 0, 0.22), 1 - seg(turn, 0.78, 1)) : 0, out);
    setAlpha(closed, shell); cutA.visible = turn < 0.5 && shell < 0.996; cutB.visible = turn >= 0.5 && shell < 0.996;
    const half = seg(turn, 0.22, 0.78) * Math.PI;
    if (p > 0.96 && !reduce) spin += dt * 1.1; else spin *= 1 - Math.min(1, dt * 6);
    const th = nA * STEP + half + nB * STEP + spin;
    closed.rotation.x = half;
    for (const o of [swivel, F.cup.g, F.shaft.g, F.coupler.g]) o.rotation.x = th;

    // Kugeln in den Bahnen
    const empty = seg(p, 0.29, 0.345);
    race.forEach((r, k) => {
      const n = k ? nB : nA, base = k ? nA * STEP + half : 0, filling = p > 0.6;
      r.m.position.x = [52, 84][k] * ex;
      for (let j = 0; j < N; j++) {
        const s = filling ? (j <= n && n > 0 ? 1 : 0) : p < 0.11 ? 0 : 1 - empty;
        const a = filling ? th - base - j * STEP : j * STEP;
        put(r.m, j, r.x, -Math.sin(a) * RACE_R, Math.cos(a) * RACE_R, s);
      }
      r.m.instanceMatrix.needsUpdate = true;
    });

    // Schraubendreher schiebt Kugel für Kugel nach
    const dOut = seg(p, 0.075, 0.12), poke = reduce ? 0 : Math.pow(Math.max(0, Math.sin(t * 2.6)), 2);
    setAlpha(driver, 1 - dOut); driver.position.set(8 + dOut * 20, 0, 31 + (1 - poke) * 9 + dOut * 150); driver.rotation.set(0.1, 0.16, 0);

    // Vorrichtung baut sich Teil für Teil auf
    for (const f of Object.values(F)) { const k = seg(build, f.t, f.t + 0.34); setAlpha(f.g, clamp(k * 1.6)); f.g.position.set(...f.from.map((v) => v * (1 - k))); }
    setAlpha(caseG, clamp(cased * 2)); caseG.position.z = (1 - cased) * 230;

    // Griff, Schlauch, Trichter
    const lift = seg(turn, 0, 0.25) * (1 - seg(turn, 0.75, 1)) * 34, gx = seg(turn, 0.25, 0.75) * 14, drop = (1 - feedIn) * 150;
    grip.position.set(gx, 0, lift + drop); 
    setAlpha(grip, clamp(feedIn * 1.6));
    const open = p > 0.68 && p < 0.945; gripFull.visible = feedIn > 0.004 && !open; gripCut.visible = open;
    buildHose(gx, lift); hose.visible = feedIn > 0.3; glass.opacity = 0.26 * clamp((feedIn - 0.3) * 1.5); hose.position.z = drop;
    const running = (fA > 0 && fA < 1) || (fB > 0 && fB < 1), phase = running ? (fB > 0 ? nB : nA) : 0;
    const press = running ? 0.5 - 0.5 * Math.cos(phase * Math.PI / 2) : 0; pusher.position.set(1.9 * press, 0, -7.8 * press);
    const frac = phase - Math.floor(phase), gap = BALL * 2 + 0.35, from = running ? 0 : 20;
    for (let i = 0; i < hoseN; i++) { const s = (i + 1 - frac) * gap; const ok = hose.visible && s > from && s < path.total; if (ok) along(s); put(column, i, tmp.x, tmp.y, tmp.z + drop, ok ? 1 : 0); }
    column.instanceMatrix.needsUpdate = true;
    F.light.g.children[0].material.emissiveIntensity = running && !reduce ? 1.3 + 0.5 * Math.sin(t * 5) : 1.1;

    // Kamera
    const s = shot(p), az = THREE.MathUtils.degToRad(s.az + (reduce ? 0 : Math.sin(t * 0.3) * 1.5)) + yaw, el = THREE.MathUtils.degToRad(s.el);
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), dist = Math.max(s.h / 2 / tan, s.w / 2 / tan / aspect) * 1.12 + 40;
    cam.position.set(s.c[0] + Math.sin(az) * Math.cos(el) * dist, s.c[1] - Math.cos(az) * Math.cos(el) * dist, s.c[2] + Math.sin(el) * dist);
    cam.lookAt(s.c[0], s.c[1], s.c[2]);
    renderer.render(scene, cam);

    // Beschriftungen: im Bild halten, Überlappungen auseinanderschieben
    const on = { ex: ex > 0.9, fx: build >= 1 && cased < 0.02, fi: feedIn > 0.98 && fA < 0.01 && p < 0.7 }, placed = [];
    for (const l of labels) {
      const show = on[l.phase] && (l.small || W > 520); l.el.style.opacity = show ? 1 : 0; if (!show) continue;
      tmp.copy(l.at).add(l.obj.position).project(cam);
      const ax = ((tmp.x + 1) / 2) * W, ay = ((1 - tmp.y) / 2) * H, w = l.el.offsetWidth, h = l.el.offsetHeight;
      const x = clamp(ax, w / 2 + 8, W - w / 2 - 8); let len = 20;
      const hit = () => placed.some((q) => Math.abs(q.x - x) < (q.w + w) / 2 + 6 && Math.abs(q.y - (ay - l.up * (len + h / 2))) < h + 4);
      while (hit() && len < 140) len += 8;
      const y = clamp(ay - l.up * (len + h / 2), h / 2 + 6, H - h / 2 - 26); placed.push({ x, y, w });
      l.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; l.el.style.setProperty('--len', Math.max(0, Math.abs(ay - y) - h / 2) + 'px'); l.el.style.setProperty('--dx', clamp(ax - x, -w / 2 + 6, w / 2 - 6) + 'px');
    }
    bars.forEach((b, i) => { b.style.width = `${clamp(p * (nSteps - 1) - i + 0.5) * 100}%`; });
    counter.style.opacity = p > 0.69 ? 1 : 0; cnt.textContent = String(Math.min(N, Math.floor(nA + 1e-6)) + Math.min(N, Math.floor(nB + 1e-6)));
  }
  let raf = 0, slow = 0, frames = 0, last = 0, ratio = Math.min(2, devicePixelRatio || 1);
  const loop = (ms) => {
    raf = 0; if (!visible) return;
    const d = ms - last; last = ms;
    if (d < 400 && ++frames > 20) { slow = slow * 0.95 + d * 0.05; if (frames > 80 && slow > 30 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.75); frames = 0; slow = 0; renderer.setPixelRatio(ratio); resize(); } }
    draw(ms); raf = requestAnimationFrame(loop);
  };
  function resize() { const r = box.getBoundingClientRect(); W = r.width; H = r.height; renderer.setSize(W, H, false); aspect = W / H; cam.aspect = aspect; cam.updateProjectionMatrix(); if (reduce) draw(performance.now()); }
  const theme = () => { const l = isLight(); floor.material.opacity = l ? 0.2 : 0.42; renderer.toneMappingExposure = l ? 1.1 : 1.0; if (reduce) draw(performance.now()); };

  // Ziehen dreht die Ansicht, senkrechtes Wischen scrollt weiter
  let drag = null; box.style.touchAction = 'pan-y';
  box.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y0: yawGoal }; box.setPointerCapture(e.pointerId); box.classList.add('drag'); });
  box.addEventListener('pointermove', (e) => { if (drag) { yawGoal = clamp(drag.y0 - (e.clientX - drag.x) * 0.008, -2.6, 2.6); if (reduce) { yaw = yawGoal; draw(performance.now()); } } });
  const end = () => { drag = null; box.classList.remove('drag'); }; box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  addEventListener('scroll', () => { readScroll(); if (!drag) yawGoal *= 0.97; if (reduce) draw(performance.now()); }, { passive: true });
  readScroll(); prog = goal; buildHose(0, 0); resize(); theme();
  new ResizeObserver(resize).observe(box);
  new MutationObserver(theme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', theme);
  if (!reduce) { visible = false; new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible && !raf) { lastT = 0; raf = requestAnimationFrame(loop); } }).observe(box); }
  box.classList.add('ready');
}
