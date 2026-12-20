// Scroll-Explosionsansicht: Kupplung und Vorrichtung zur Kugelbefüllung (Bachelorarbeit Stäubli).
// Wird von StaeubliExplosion.astro geladen, sobald der Abschnitt in Sichtweite kommt. Demo: claude/website/kupplung-explosion.html
export function initExplosion(THREE) {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);
  const isLight = () => (root.dataset.theme ? root.dataset.theme === 'light' : matchMedia('(prefers-color-scheme: light)').matches);

  // ---------- Renderer, Szene, Umgebung für Metall-Reflexe ----------
  const box = $('exp-box'), canvas = $('exp-cv');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1.3, 0.1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x1c2430, side: THREE.BackSide })));
  [[0, 12, 0, 18, 2, 18, 0xffffff], [-14, 4, 4, 1, 10, 14, 0xffe2c4], [14, 3, -4, 1, 8, 12, 0xcfe2ff], [0, 3, -14, 14, 6, 1, 0x8899aa]].forEach(([x, y, z, w, h, d, c]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); envScene.add(m); });
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 7, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); key.shadow.bias = -0.0005; scene.add(key);
  scene.add(new THREE.HemisphereLight(0xdfe8f5, 0x20242c, 0.6));

  // ---------- Materialien ----------
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.92, roughness: 0.28 });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x9aa3ae, metalness: 0.9, roughness: 0.38 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a45c, metalness: 0.9, roughness: 0.3 });
  const ballMat = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, metalness: 1.0, roughness: 0.12 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1b1e23, metalness: 0, roughness: 0.75 });
  const alu = new THREE.MeshStandardMaterial({ color: 0xaab4c0, metalness: 0.7, roughness: 0.45 });
  const jawMat = new THREE.MeshStandardMaterial({ color: 0x2f6fd6, metalness: 0.3, roughness: 0.45 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0xff8a2a, metalness: 0, roughness: 0.6 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const drillMat = new THREE.MeshStandardMaterial({ color: 0x2b8a5e, metalness: 0.1, roughness: 0.5 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x23272e, metalness: 0.2, roughness: 0.6 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff9440, emissive: 0xff9440, emissiveIntensity: 0.5 });
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.25 }));
  shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.position.y = -1.95; shadowCatcher.receiveShadow = true; scene.add(shadowCatcher);

  const lathe = (pts, mat, seg = 72) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.rotateZ(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };

  // ---------- Kupplung (vereinfacht), Achse = x ----------
  const coupling = new THREE.Group(); scene.add(coupling);
  const parts = {};
  const part = (name, obj, explode, label) => { const g = new THREE.Group(); g.add(obj); coupling.add(g); parts[name] = { g, explode: new THREE.Vector3(...explode), label }; return g; };

  // Gehäuse (Mutterteil): außen mit Bajonett-Klauen vorne, innen hohl
  const housing = new THREE.Group();
  housing.add(lathe([[0.66, -1.25], [1.02, -1.25], [1.02, -0.95], [0.94, -0.9], [0.94, 0.75], [1.0, 0.8], [1.0, 1.05], [0.66, 1.05], [0.66, -1.25]], steel));
  for (let i = 0; i < 3; i++) { const lug = mk(new THREE.BoxGeometry(0.28, 0.22, 0.34), steelDark); const a = (i / 3) * Math.PI * 2; lug.position.set(-1.15, Math.cos(a) * 1.08, Math.sin(a) * 1.08); lug.rotation.x = a; housing.add(lug); }
  // Befüllbohrungen mit Verschlussschraube
  const boreTop = mk(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24), darkMat); boreTop.position.set(0.15, 0.95, 0); housing.add(boreTop);
  const boreBot = mk(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24), darkMat); boreBot.position.set(0.48, -0.95, 0); housing.add(boreBot);
  for (let i = 0; i < 6; i++) { const r = mk(new THREE.TorusGeometry(0.97, 0.018, 8, 72), steelDark); r.rotation.y = Math.PI / 2; r.position.x = -0.75 + i * 0.22; housing.add(r); }
  part('housing', housing, [0, 0, 0], 'Gehäuse mit Befüllbohrungen');

  // Drehgelenk (Vaterteil) mit Schlauchtülle
  const swivel = new THREE.Group();
  swivel.add(lathe([[0.42, -0.35], [0.64, -0.35], [0.64, 0.05], [0.6, 0.15], [0.64, 0.25], [0.64, 0.38], [0.6, 0.48], [0.64, 0.58], [0.64, 1.1], [0.78, 1.1], [0.78, 1.45], [0.52, 1.5], [0.52, 1.7], [0.56, 1.78], [0.5, 1.86], [0.56, 1.94], [0.5, 2.02], [0.56, 2.1], [0.5, 2.18], [0.5, 2.5], [0.42, 2.5], [0.42, -0.35]], steel));
  for (let i = 0; i < 6; i++) { const f = mk(new THREE.BoxGeometry(0.34, 0.06, 0.18), steelDark); const a = (i / 6) * Math.PI * 2; f.position.set(1.28, Math.cos(a) * 0.8, Math.sin(a) * 0.8); f.rotation.x = a; swivel.add(f); }
  const swivelG = part('swivel', swivel, [3.4, 0, 0], 'Drehgelenk');

  // Kugelbahnen
  const N = 30, BALL_R = 0.055, RACE_R = 0.64;
  const ballGeo = new THREE.SphereGeometry(BALL_R, 16, 12);
  const races = [0.15, 0.48].map((x, k) => {
    const g = new THREE.Group(); const balls = [];
    for (let i = 0; i < N; i++) { const b = new THREE.Mesh(ballGeo, ballMat); b.castShadow = true; const a = (i / N) * Math.PI * 2; b.position.set(x, Math.cos(a) * RACE_R, Math.sin(a) * RACE_R); g.add(b); balls.push(b); }
    return { g, balls, x };
  });
  part('race1', races[0].g, [1.6, 1.5, 0.4], 'Kugelbahn 1');
  part('race2', races[1].g, [2.2, -1.5, -0.4], 'Kugelbahn 2');
  // Dichtringe
  const oring1 = mk(new THREE.TorusGeometry(0.6, 0.04, 12, 64), rubber); oring1.rotation.y = Math.PI / 2; oring1.position.x = 0.78;
  const oring2 = mk(new THREE.TorusGeometry(0.6, 0.04, 12, 64), rubber); oring2.rotation.y = Math.PI / 2; oring2.position.x = 0.92;
  part('oring', (() => { const g = new THREE.Group(); g.add(oring1, oring2); return g; })(), [2.7, 1.0, -0.6], 'Dichtringe');
  // Tellerventil mit Feder
  const valve = new THREE.Group();
  valve.add(lathe([[0, -1.18], [0.56, -1.18], [0.56, -1.1], [0.12, -1.0], [0.07, -0.9], [0.07, -0.2], [0, -0.2]], brass));
  class Helix extends THREE.Curve { getPoint(t, v = new THREE.Vector3()) { const a = t * Math.PI * 2 * 8; return v.set(-0.95 + t * 0.7, Math.cos(a) * 0.2, Math.sin(a) * 0.2); } }
  const spring = mk(new THREE.TubeGeometry(new Helix(), 240, 0.022, 8, false), steelDark);
  part('valve', valve, [-2.9, 0, 0], 'Ventil');
  part('spring', spring, [-2.1, -0.9, 0.3], 'Feder');

  // Schraubendreher (alte Methode, nur in Schritt 1)
  const driver = new THREE.Group();
  const shaft = mk(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 12), steel); shaft.position.y = 0.8; driver.add(shaft);
  const handle = mk(new THREE.CylinderGeometry(0.13, 0.11, 0.7, 16), padMat); handle.position.y = 1.9; driver.add(handle);
  driver.position.set(0.15, 0.95, 0.12); driver.rotation.z = 0.35; scene.add(driver);

  // ---------- Vorrichtung (Prinziplösung 2) ----------
  const fixture = new THREE.Group(); scene.add(fixture);
  const fx = {};
  const fpart = (name, obj, from, label) => { obj.traverse((o) => { if (o.isMesh && o.material !== tubeMat) o.material = o.material.clone(); }); const g = new THREE.Group(); g.add(obj); fixture.add(g); fx[name] = { g, from: new THREE.Vector3(...from), label }; return g; };
  fpart('plate', (() => { const g = new THREE.Group(); const p = mk(new THREE.BoxGeometry(6.4, 0.22, 3.2), alu); p.position.set(0.9, -1.83, 0); g.add(p); for (const [x, z] of [[-2, -1.4], [3.8, -1.4], [-2, 1.4], [3.8, 1.4]]) { const f = mk(new THREE.CylinderGeometry(0.12, 0.14, 0.1, 16), rubber); f.position.set(x, -1.97, z); g.add(f); } return g; })(), [0, -3, 0], 'Grundplatte');
  fpart('rails', (() => { const g = new THREE.Group(); for (const x of [-0.95, -0.25]) { const r = mk(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 20), steel); r.rotation.x = Math.PI / 2; r.position.set(x, -1.55, 0); g.add(r); } return g; })(), [0, -2.5, 0], 'Führungsschienen');
  const jaw = (side) => { const g = new THREE.Group(); const b = mk(new THREE.BoxGeometry(1.0, 1.3, 0.5), jawMat); b.position.set(-0.6, -1.0, 0); g.add(b); const pad = mk(new THREE.BoxGeometry(0.9, 0.7, 0.08), padMat); pad.position.set(-0.6, -0.55, -0.29 * side); g.add(pad); const knob = mk(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 16), steelDark); knob.rotation.x = Math.PI / 2; knob.position.set(-0.6, -1.25, 0.45 * side); g.add(knob); g.position.z = 1.32 * side; return g; };
  fpart('jawA', jaw(1), [0, 0, 2.6], 'Spannbacken');
  fpart('jawB', jaw(-1), [0, 0, -2.6], '');
  // Befüllgriff mit Magazin und Push-Button
  const grip = new THREE.Group();
  const nozzle = mk(new THREE.CylinderGeometry(0.06, 0.09, 0.5, 20), steel); nozzle.position.set(0, 1.27, 0); grip.add(nozzle);
  const collar = mk(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 24), steelDark); collar.position.set(0, 1.56, 0); grip.add(collar);
  const mag = mk(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 24, 1, true), tubeMat); mag.position.set(0, 2.12, 0); grip.add(mag);
  const magBalls = []; for (let i = 0; i < 9; i++) { const mb = new THREE.Mesh(ballGeo, ballMat); mb.position.set(0, 1.68 + i * 0.105, 0); grip.add(mb); magBalls.push(mb); }
  const body = mk(new THREE.CapsuleGeometry(0.24, 0.85, 8, 20), darkMat); body.position.set(0, 2.1, -0.34); grip.add(body);
  for (const y of [1.85, 2.1, 2.35]) { const r = mk(new THREE.TorusGeometry(0.245, 0.02, 8, 32), padMat); r.rotation.x = Math.PI / 2; r.position.set(0, y, -0.34); grip.add(r); }
  const bridge = mk(new THREE.BoxGeometry(0.2, 0.18, 0.4), darkMat); bridge.position.set(0, 2.72, -0.17); grip.add(bridge);
  const capTop = mk(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 24), darkMat); capTop.position.set(0, 2.68, 0); grip.add(capTop);
  const pushBtn = mk(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 24), padMat); pushBtn.position.set(0, 2.8, 0); grip.add(pushBtn);
  grip.position.set(0.15, 0, 0);
  fpart('grip', grip, [0, 3.2, 1.2], 'Befüllgriff mit Push-Button');
  // Kugelvorrat mit durchsichtigem Schlauch bis oben in den Griff
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.75, 1.05, -1.05), new THREE.Vector3(-1.7, 1.9, -1.0), new THREE.Vector3(-1.3, 3.25, -0.7),
    new THREE.Vector3(-0.55, 3.55, -0.25), new THREE.Vector3(-0.05, 3.25, 0), new THREE.Vector3(0.15, 2.95, 0)]);
  const feed = new THREE.Group();
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 120, 0.085, 20, false), tubeMat); feed.add(hose);
  for (const tt of [0.0, 1.0]) { const pt = hoseCurve.getPoint(tt); const clamp = mk(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 20), steelDark); clamp.position.copy(pt); clamp.lookAt(pt.clone().add(hoseCurve.getTangent(tt))); clamp.rotateX(Math.PI / 2); feed.add(clamp); }
  const post = mk(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 16), alu); post.position.set(-1.75, -0.55, -1.05); feed.add(post);
  const bowl = mk(new THREE.LatheGeometry([[0.08, 0], [0.12, 0.02], [0.42, 0.3], [0.46, 0.42], [0.44, 0.42], [0.1, 0.04]].map(([r, y]) => new THREE.Vector2(r, y)), 40), tubeMat); bowl.position.set(-1.75, 0.62, -1.05); feed.add(bowl);
  const heap = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, rr = 0.06 + (i % 7) * 0.045; const hb = new THREE.Mesh(ballGeo, ballMat); hb.position.set(-1.75 + Math.cos(a) * rr, 0.68 + (i % 3) * 0.06 + rr * 0.4, -1.05 + Math.sin(a) * rr); feed.add(hb); heap.push(hb); }
  const hoseBalls = []; for (let i = 0; i < 26; i++) { const hb = new THREE.Mesh(ballGeo, ballMat); feed.add(hb); hoseBalls.push(hb); }
  fpart('feed', feed, [-2.5, 2.5, -1], 'Kugelvorrat mit Schlauch');
  // Antrieb: Schrittmotor (NEMA) im eigenen Gehäuse, zur Kamera offen
  fpart('drive', (() => {
    const g = new THREE.Group();
    const H = new THREE.Group(); H.position.set(3.55, -0.12, 0); g.add(H);
    const wall = (w, h, d, x, y, z, m = jawMat) => { const o = mk(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); H.add(o); return o; };
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: 0.35, roughness: 0.45 });
    wall(1.3, 0.08, 1.2, 0, 0.72, 0, housingMat); wall(1.3, 0.08, 1.2, 0, -0.72, 0, housingMat);
    wall(1.3, 1.52, 0.08, 0, 0, -0.6, housingMat); wall(0.08, 1.52, 1.2, 0.65, 0, 0, housingMat);
    const front = wall(0.08, 1.52, 1.2, -0.65, 0, 0, housingMat);
    for (let i = 0; i < 5; i++) wall(0.9, 0.05, 0.01, 0, 0.45 - i * 0.12, -0.645, darkMat);
    // offene Seite mit Rahmen
    wall(1.3, 0.08, 0.06, 0, 0.72, 0.6, alu); wall(1.3, 0.08, 0.06, 0, -0.72, 0.6, alu); wall(0.06, 1.52, 0.06, 0.65, 0, 0.6, alu); wall(0.06, 1.52, 0.06, -0.65, 0, 0.6, alu);
    // NEMA-Motor: quadratischer Körper, Endkappen, Schrauben
    const motor = new THREE.Group(); motor.position.set(0.05, 0.12, 0); H.add(motor);
    const mbody = mk(new THREE.BoxGeometry(0.55, 0.62, 0.62), new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.3, roughness: 0.5 })); motor.add(mbody);
    for (const x of [-0.31, 0.31]) { const c = mk(new THREE.BoxGeometry(0.07, 0.62, 0.62), steelDark); c.position.x = x; motor.add(c); }
    for (const [y, z] of [[0.24, 0.24], [-0.24, 0.24], [0.24, -0.24], [-0.24, -0.24]]) { const sc = mk(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), steel); sc.rotation.z = Math.PI / 2; sc.position.set(-0.36, y, z); motor.add(sc); }
    const boss = mk(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), steel); boss.rotation.z = Math.PI / 2; boss.position.set(-0.37, 0, 0); motor.add(boss);
    const plug = mk(new THREE.BoxGeometry(0.14, 0.1, 0.18), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.6 })); plug.position.set(0.25, -0.36, 0.2); motor.add(plug);
    const mount = mk(new THREE.BoxGeometry(0.06, 0.9, 0.9), alu); mount.position.set(-0.45, 0.0, 0); H.add(mount);
    const board = mk(new THREE.BoxGeometry(0.6, 0.04, 0.45), new THREE.MeshStandardMaterial({ color: 0x1f7a4a, roughness: 0.6 })); board.position.set(0.15, -0.6, 0.05); H.add(board);
    // Bedienfeld: Start-Taste und LED an der Front zur Kupplung hin
    const startBtn = mk(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20), padMat); startBtn.rotation.z = Math.PI / 2; startBtn.position.set(-0.7, -0.4, 0.38); H.add(startBtn);
    const led = mk(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshStandardMaterial({ color: 0x3ee08f, emissive: 0x3ee08f, emissiveIntensity: 1.2 })); led.position.set(-0.7, -0.2, 0.38); H.add(led);
    // Welle mit Kupplungsstück zum Drehgelenk
    const shaft = mk(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 16), steel); shaft.rotation.z = Math.PI / 2; shaft.position.set(2.82, 0, 0); g.add(shaft);
    const coup = mk(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 24), alu); coup.rotation.z = Math.PI / 2; coup.position.set(2.62, 0, 0); g.add(coup);
    for (let i = 0; i < 3; i++) { const gr = mk(new THREE.TorusGeometry(0.16, 0.012, 6, 24), darkMat); gr.rotation.y = Math.PI / 2; gr.position.set(2.52 + i * 0.1, 0, 0); g.add(gr); }
    const feet = mk(new THREE.BoxGeometry(1.4, 0.14, 1.0), alu); feet.position.set(3.55, -0.96, 0); g.add(feet);
    const legs = mk(new THREE.BoxGeometry(0.9, 0.62, 0.7), housingMat); legs.position.set(3.55, -1.33, 0); g.add(legs);
    return g;
  })(), [3, 0, 0], 'Schrittmotor (NEMA) im Gehäuse');

  // Kugeln im Rohr (laufen, wenn die Befüllung aktiv ist)
  const fall = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(ballGeo, ballMat); b.visible = false; scene.add(b); fall.push(b); }

  // ---------- Beschriftungen ----------
  const labelsEl = $('exp-labels'), labels = [];
  const addLabel = (text, obj, offset) => { if (!text) return; const el = document.createElement('span'); el.className = 'lbl'; el.textContent = text; labelsEl.appendChild(el); labels.push({ el, obj, offset: new THREE.Vector3(...offset), on: false }); return labels[labels.length - 1]; };
  const L = {
    housing: addLabel(parts.housing.label, parts.housing.g, [-0.6, 1.25, 0]),
    swivel: addLabel(parts.swivel.label, parts.swivel.g, [1.2, 1.0, 0]),
    race1: addLabel(parts.race1.label, parts.race1.g, [0.15, 0.85, 0]),
    race2: addLabel(parts.race2.label, parts.race2.g, [0.48, -0.65, 0]),
    oring: addLabel(parts.oring.label, parts.oring.g, [0.85, 0.75, 0]),
    valve: addLabel(parts.valve.label, parts.valve.g, [-1.1, 0.75, 0]),
    spring: addLabel(parts.spring.label, parts.spring.g, [-0.6, -0.45, 0]),
    jawA: addLabel(fx.jawA.label, fx.jawA.g, [-0.6, 0.45, 1.3]),
    rails: addLabel(fx.rails.label, fx.rails.g, [-0.6, -1.75, -1.6]),
    grip: addLabel(fx.grip.label, fx.grip.g, [0.55, 2.35, 0.3]),
    feed: addLabel(fx.feed.label, fx.feed.g, [-1.35, 3.6, -0.7]),
    drive: addLabel(fx.drive.label, fx.drive.g, [3.55, 0.95, 0]),
  };
  const groups = { explode: ['housing', 'swivel', 'race1', 'race2', 'oring', 'valve', 'spring'], fixture: ['jawA', 'rails', 'grip', 'feed', 'drive'] };
  const v3 = new THREE.Vector3();

  // ---------- Zeitleiste über den Scrollfortschritt ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const story = $('exp-story');
  let prog = 0, progGoal = 0;
  function readScroll() {
    const r = story.getBoundingClientRect(), vh = innerHeight;
    progGoal = clamp(-r.top / Math.max(1, r.height - vh));
  }
  addEventListener('scroll', readScroll, { passive: true });

  let swivelAngle = 0, lastT = 0, filled = [0, 0];
  $('exp-cmax').textContent = String(N * 2);
  function frame(tms) {
    const t = tms / 1000, dt = lastT ? Math.min(0.05, t - lastT) : 0.016; lastT = t;
    prog += (progGoal - prog) * (reduce ? 1 : Math.min(1, dt * 6));
    const p = prog;
    // Schritt-Anteile
    const ex = seg(p, 0.18, 0.4) * (1 - seg(p, 0.48, 0.62));       // Explosion hin und zurück
    const fxIn = seg(p, 0.52, 0.72);                                // Vorrichtung baut sich auf
    const fill = clamp((p - 0.74) / 0.22);                          // Befüllung
    // Kupplung
    for (const [name, pt] of Object.entries(parts)) pt.g.position.copy(pt.explode).multiplyScalar(ex);
    // Kugeln fehlen, solange die Vorrichtung noch nicht gefüllt hat
    const showAll = p < 0.48;
    const total = Math.floor(fill * N * 2);
    filled = [Math.min(N, total), Math.max(0, total - N)];
    races.forEach((r, k) => r.balls.forEach((b, i) => { b.visible = showAll || i < filled[k]; }));
    // Drehgelenk und Kugeln drehen sich beim Befüllen
    if (fill > 0 && fill < 1 && !reduce) swivelAngle += dt * 2.2;
    parts.swivel.g.rotation.x = swivelAngle; races.forEach((r) => (r.g.rotation.x = swivelAngle));
    // Schraubendreher nur am Anfang
    driver.visible = p < 0.22;
    driver.rotation.z = 0.35 + Math.sin(t * 3) * 0.12 * (reduce ? 0 : 1);
    driver.position.y = 0.95 - seg(p, 0.12, 0.2) * 0.3;
    // Vorrichtung
    fixture.visible = fxIn > 0.001;
    for (const f of Object.values(fx)) { f.g.position.copy(f.from).multiplyScalar(1 - fxIn); f.g.traverse((o) => { if (o.material && o.material !== tubeMat) { o.material.transparent = fxIn < 1; o.material.opacity = Math.max(0.05, fxIn); } }); }
    // Kugeln im Rohr
    const filling = fill > 0 && fill < 1;
    const flow = filling && !reduce ? (t * 0.35) % (1 / hoseBalls.length) : 0;
    hoseBalls.forEach((hb, i) => { const u = Math.min(1, i / hoseBalls.length + flow); hb.position.copy(hoseCurve.getPoint(u)); hb.visible = fill < 0.999 || i < 4; });
    fall.forEach((b, i) => { b.visible = filling && i < 2; if (b.visible) { const ph = ((t * 1.6 + i * 0.5) % 1); b.position.set(0.15, 1.6 - ph * 0.62, 0); } });
    pushBtn.position.y = 2.8 - (filling && !reduce ? Math.max(0, Math.sin(t * 6.2)) * 0.06 : 0);
    magBalls.forEach((mb, i) => { mb.visible = fill < 0.999 && i < 9 - Math.floor(fill * 6); });
    // Kamera: kreist langsam, zoomt zur Vorrichtung
    const ang = -0.75 + p * 0.9 + Math.sin(t * 0.25) * 0.04;
    const dist = 11.5 + fxIn * 2.2 + ex * 1.8;
    const ctr = new THREE.Vector3(0.6 + fxIn * 0.9 - ex * 0.1, 0.2 + fxIn * 0.3, 0);
    cam.position.set(ctr.x + Math.sin(ang) * dist, ctr.y + 3.2 + fxIn * 1.0, ctr.z + Math.cos(ang) * dist);
    cam.lookAt(ctr);
    renderer.render(scene, cam);
    // Beschriftungen
    const rb = box.getBoundingClientRect();
    const showEx = ex > 0.85, showFx = fxIn > 0.95 && fill < 0.05;
    for (const [k, l] of Object.entries(L)) {
      if (!l) continue;
      const on = (groups.explode.includes(k) && showEx) || (groups.fixture.includes(k) && showFx);
      l.obj.getWorldPosition(v3); v3.add(l.offset).project(cam);
      l.el.style.transform = `translate(${((v3.x + 1) / 2) * rb.width}px, ${((1 - v3.y) / 2) * rb.height - 22}px) translate(-50%, -50%)`;
      l.el.style.opacity = on ? 1 : 0;
    }
    // Fortschritt und Zähler
    document.querySelectorAll('#exp-story .progress b').forEach((b, i) => { b.style.width = `${clamp(p * 4 - i) * 100}%`; });
    $('exp-counter').style.opacity = p > 0.7 ? 1 : 0; $('exp-cnt').textContent = String(p >= 0.96 ? N * 2 : total);
    if (!reduce) requestAnimationFrame(frame);
  }
  function resize() { const r = box.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.fov = cam.aspect < 1 ? 42 : 32; cam.updateProjectionMatrix(); if (reduce) frame(performance.now()); }
  new ResizeObserver(resize).observe(box);
  const applyTheme = () => { shadowCatcher.material.opacity = isLight() ? 0.18 : 0.35; renderer.toneMappingExposure = isLight() ? 1.15 : 1.05; };
  new MutationObserver(applyTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  applyTheme(); readScroll(); resize();
  if (reduce) { addEventListener('scroll', () => frame(performance.now()), { passive: true }); frame(performance.now()); } else requestAnimationFrame(frame);
}
