// Personajes humanos realistas (Tripiciel) · Three.js r160 · hecho en código, sin assets externos.
// crearHumano(THREE, cfg) → H = {root, J (articulaciones), pose(p), expr({smile,worry,surprise}), blink(t), lookAt(dirLocal), feet(), cfg}
// Proporciones reales (alto 1,55–1,90 m; cabeza ≈ 1/7,5 del alto), cabeza de una sola malla deformada (mandíbula, pómulos, nariz, cuencas),
// ojos con iris y córnea, párpados que parpadean, cejas y labios con expresiones (morph targets: sonrisa, preocupación, sorpresa),
// pelo en casquete + mechones/cola, barba por color de vértice, ropa con normal map de arrugas y tejido, manos con dedos.
// Rig: grupos jerárquicos (cadera → columna → pecho → cuello → cabeza; hombro → codo → muñeca; cadera → rodilla → tobillo).
// POSES: caminar(fase), quieto(t), señalar, mirarCelular, doblarRopa(t), saludar(t), festejar(t), girar… → objetos de ángulos.
// Los pies se apoyan con apoyarPies(H, y): el punto más bajo de las suelas queda en el piso cada cuadro.

const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
function rngf(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const TEXC = new Map();
function cvTex(THREE, key, w, h, draw, srgb = true) {
  if (TEXC.has(key)) return TEXC.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TEXC.set(key, t); return t;
}
// normal map desde un mapa de alturas pintado en canvas
function heightToNormal(THREE, key, w, h, drawH, k = 2) {
  if (TEXC.has(key)) return TEXC.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); drawH(x, w, h);
  const d = x.getImageData(0, 0, w, h).data; const o = x.createImageData(w, h);
  const H = (i, j) => d[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (H(i + 1, j) - H(i - 1, j)) * k, dy = (H(i, j + 1) - H(i, j - 1)) * k; const l = Math.hypot(dx, dy, 1); const q = (j * w + i) * 4;
    o.data[q] = (-dx / l * .5 + .5) * 255; o.data[q + 1] = (dy / l * .5 + .5) * 255; o.data[q + 2] = (1 / l * .5 + .5) * 255; o.data[q + 3] = 255;
  }
  x.putImageData(o, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TEXC.set(key, t); return t;
}
// ---------- texturas compartidas ----------
function skinMaps(THREE) {
  const nrm = heightToNormal(THREE, 'skinN', 512, 512, (x, w, h) => { const R = rngf(3); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 26000; k++) { x.fillStyle = R() < .5 ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.25)'; const s = .6 + R() * 1.4; x.fillRect(R() * w, R() * h, s, s) } }, 1.2);
  const col = cvTex(THREE, 'skinC', 512, 512, (x, w, h) => { const R = rngf(4); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 9000; k++) { x.fillStyle = `rgba(${150 + R() * 60 | 0},${90 + R() * 40 | 0},${80 + R() * 30 | 0},${R() * .06})`; const s = 1 + R() * 5; x.fillRect(R() * w, R() * h, s, s) } });
  return { nrm, col };
}
function clothMaps(THREE, kind = 'algodon') {
  const nrm = heightToNormal(THREE, 'cloth-' + kind, 512, 512, (x, w, h) => { const R = rngf(kind.length * 7); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    // arrugas suaves (pliegues) + trama del tejido
    for (let k = 0; k < 46; k++) { const cx = R() * w, cy = R() * h, L = 60 + R() * 160, a = (R() - .5) * 1.2 + (kind === 'jean' ? 0 : Math.PI / 2 * (R() < .3)); x.save(); x.translate(cx, cy); x.rotate(a);
      const g = x.createLinearGradient(0, -10, 0, 10); g.addColorStop(0, 'rgba(128,128,128,0)'); g.addColorStop(.5, R() < .5 ? 'rgba(200,200,200,.55)' : 'rgba(50,50,50,.5)'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, L, 8 + R() * 8, 0, 0, 7); x.fill(); x.restore() }
    const step = kind === 'jean' ? 3 : kind === 'punto' ? 4 : 2; x.globalAlpha = kind === 'saco' ? .05 : .07;
    for (let j = 0; j < h; j += step) { x.fillStyle = j / step % 2 ? '#000' : '#fff'; x.fillRect(0, j, w, 1) }
    for (let i = 0; i < w; i += step) { x.fillStyle = i / step % 2 ? '#000' : '#fff'; x.fillRect(i, 0, 1, h) } x.globalAlpha = 1 }, kind === 'jean' ? 3 : 2.2);
  return nrm;
}
function hairTex(THREE, base) {
  return cvTex(THREE, 'hair-' + base, 256, 512, (x, w, h) => { const R = rngf(base.length * 13); const c = new THREE.Color(base); const hx = c.getHexString(); x.fillStyle = '#' + hx; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 1800; k++) { const X = R() * w, l = 40 + R() * 200; const b = R() < .5 ? .55 + R() * .3 : 1.2 + R() * .5; x.strokeStyle = `rgba(${Math.min(255, c.r * 255 * b) | 0},${Math.min(255, c.g * 255 * b) | 0},${Math.min(255, c.b * 255 * b) | 0},${.25 + R() * .5})`; x.lineWidth = .6 + R(); x.beginPath(); x.moveTo(X, R() * h); x.bezierCurveTo(X + (R() - .5) * 10, R() * h, X + (R() - .5) * 10, R() * h, X + (R() - .5) * 8, R() * h + l); x.stroke() } });
}
function irisTex(THREE, color) {
  return cvTex(THREE, 'iris-' + color, 128, 128, (x) => { const R = rngf(7); x.fillStyle = '#f3efe9'; x.fillRect(0, 0, 128, 128);
    const c = new THREE.Color(color); const g = x.createRadialGradient(64, 64, 6, 64, 64, 30); g.addColorStop(0, '#' + c.clone().multiplyScalar(.5).getHexString()); g.addColorStop(.6, '#' + c.getHexString()); g.addColorStop(1, '#' + c.clone().multiplyScalar(.35).getHexString());
    x.fillStyle = g; x.beginPath(); x.arc(64, 64, 30, 0, 7); x.fill(); for (let k = 0; k < 90; k++) { const a = R() * 6.28; x.strokeStyle = `rgba(0,0,0,${R() * .25})`; x.beginPath(); x.moveTo(64 + Math.cos(a) * 11, 64 + Math.sin(a) * 11); x.lineTo(64 + Math.cos(a) * 29, 64 + Math.sin(a) * 29); x.stroke() }
    x.fillStyle = '#080605'; x.beginPath(); x.arc(64, 64, 11, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,14,10,.8)'; x.lineWidth = 2; x.beginPath(); x.arc(64, 64, 30, 0, 7); x.stroke() }, true);
}

// ---------- geometrías ----------
// segmento de miembro colgando hacia −Y desde la articulación: perfil torneado (sección elíptica con escala)
function limbGeo(THREE, len, r0, r1, bulge = 0.08, sz = 1, seg = 20) {
  // cápsula afinada: tapas semiesféricas que se solapan con la articulación (sin bolas ni estrangulamientos en codos y rodillas)
  const pts = []; for (let k = 6; k >= 1; k--) { const a = k / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(.001, r0 * Math.cos(a)), r0 * .85 * Math.sin(a))) }
  const N = 14; for (let i = 0; i <= N; i++) { const u = i / N; let r = r0 + (r1 - r0) * u; r *= 1 + bulge * Math.sin(Math.PI * Math.pow(u, .8)); pts.push(new THREE.Vector2(r, -u * len)) }
  for (let k = 1; k <= 6; k++) { const a = k / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(.001, r1 * Math.cos(a)), -len - r1 * .85 * Math.sin(a))) }
  const g = new THREE.LatheGeometry(pts, seg); g.scale(1, 1, sz); g.computeVertexNormals(); return g;
}
// cabeza: esfera deformada (una sola malla). z+ = frente.
function headGeo(THREE, f) {
  const g = new THREE.SphereGeometry(1, 72, 56); const p = g.attributes.position; const v = new THREE.Vector3();
  const G = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2 / sx + (y - cy) ** 2 / sy));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const x = v.x, y = v.y, z = v.z; let rx = .08 * f.ancho, ry = .114, rz = .1;
    let X = x * rx, Y = y * ry, Z = z * rz;
    // mandíbula y mentón (más angosto abajo y adelante)
    const low = ss(-.2, -1, y); X *= 1 - (.2 - .07 * f.mandibula) * Math.pow(low, 1.4); if (z < 0) Z *= 1 - .3 * low; else Z *= 1 - .05 * low;
    X *= 1 + .05 * ss(-.1, .5, y) * (1 - ss(.7, 1, y)); // cráneo más ancho arriba
    if (y < -.75 && z > 0) Y = -ry * (.75 + (Math.abs(y) - .75) * .7); // mentón menos puntiagudo
    // nuca y cráneo más ancho atrás arriba
    if (z < 0 && y > -.2) Z *= 1.05;
    // aplanar los costados (sienes)
    X *= 1 - .06 * ss(.6, 1, Math.abs(x)) * ss(-.3, .5, y);
    if (z > 0) {
      const fr = Math.pow(Math.max(0, z), 2);
      // nariz: dorso que crece hacia la punta (y −0,32) + aletas
      const nose = (G(x, y, 0, -.12, .006 * f.nariz, .07) * .55 + G(x, y, 0, -.3, .012 * f.nariz, .012) * .42) * .026 * f.nariz + (G(x, y, .1, -.33, .006, .006) + G(x, y, -.1, -.33, .006, .006)) * .006;
      Z += nose * fr;
      Z -= (G(x, y, .34, .06, .02, .012) + G(x, y, -.34, .06, .02, .012)) * .012 * fr; // cuencas
      Z += G(x, y, 0, .2, .2, .006) * .006 * fr * f.ceja; // arco ciliar
      Z += (G(x, y, .55, -.12, .03, .02) + G(x, y, -.55, -.12, .03, .02)) * .006 * fr * f.pomulo; // pómulos
      Z += G(x, y, 0, -.56, .05, .01) * .008 * fr; // labios
      Z -= G(x, y, 0, -.66, .03, .004) * .004 * fr; // surco bajo el labio
      Z += G(x, y, 0, -.86, .03, .02) * .01 * fr * f.menton; // mentón
    }
    p.setXYZ(i, X, Y, Z);
  }
  g.computeVertexNormals(); return g;
}

export function crearHumano(THREE, cfg = {}) {
  const c = Object.assign({ alto: 1.72, mujer: false, piel: 0xc98f6c, pelo: 0x2b1d14, ojos: 0x5a3b22, peinado: 'corto', barba: 0, seed: 1,
    torso: { color: 0x0A3C55, tipo: 'buzo' }, pant: { color: 0x2b3a52, tipo: 'jean' }, zap: 0x1d1d1f, cara: {}, contextura: 1 }, cfg);
  const f = Object.assign({ ancho: 1, mandibula: c.mujer ? .3 : 1, nariz: 1, ceja: c.mujer ? .6 : 1, pomulo: 1, menton: 1 }, c.cara);
  const V = THREE.Vector3; const S = c.alto / 1.75; const W = c.contextura;
  const root = new THREE.Group(); root.name = 'humano';
  const sk = skinMaps(THREE);
  const skinCol = new THREE.Color(c.piel);
  const piel = new THREE.MeshPhysicalMaterial({ color: skinCol, map: sk.col, normalMap: sk.nrm, normalScale: new THREE.Vector2(.25, .25), roughness: .52, sheen: .35, sheenColor: new THREE.Color(0xff8a70), sheenRoughness: .6, clearcoat: .05, clearcoatRoughness: .5 });
  const pielCara = piel.clone(); pielCara.vertexColors = true;
  const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m };
  const cloth = (o) => { const kind = o.tipo === 'jean' ? 'jean' : o.tipo === 'saco' ? 'saco' : o.tipo === 'buzo' ? 'punto' : 'algodon';
    return new THREE.MeshPhysicalMaterial({ color: o.color, normalMap: clothMaps(THREE, kind), normalScale: new THREE.Vector2(.6, .6), roughness: kind === 'jean' ? .85 : .9, sheen: kind === 'jean' ? .1 : .5, sheenColor: new THREE.Color(o.color).lerp(new THREE.Color(0xffffff), .35), sheenRoughness: .8 }) };
  const top = cloth(c.torso), pant = cloth(c.pant); const manga = c.torso.manga ? cloth({ color: c.torso.manga, tipo: c.torso.tipo }) : top;
  const zap = new THREE.MeshStandardMaterial({ color: c.zap, roughness: .55 }); const suela = new THREE.MeshStandardMaterial({ color: 0xe9e5dc, roughness: .8 });
  const J = {};
  const grp = (name, parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); J[name] = g; return g };
  // ---------- medidas ----------
  const hipH = .93 * S, kneeH = .49 * S, ankH = .075 * S, shH = 1.44 * S, neckH = 1.5 * S;
  const thighL = hipH - .05 * S - kneeH, shinL = kneeH - ankH; const shW = (c.mujer ? .175 : .195) * S * (0.94 + .06 * W);
  const hips = grp('hips', root, 0, hipH, 0);
  const spine = grp('spine', hips, 0, .02 * S, 0);
  // torso torneado (cadera → hombros) en la tela de arriba
  { const pr = c.mujer ? [[0, .165], [.08, .158], [.2, .132], [.28, .14], [.36, .16], [.43, .165], [.48, .155], [.51, .115], [.535, .065], [.55, .05]] : [[0, .152], [.1, .15], [.2, .152], [.3, .168], [.38, .182], [.44, .19], [.48, .176], [.51, .13], [.535, .075], [.55, .055]];
    const pts = [new THREE.Vector2(.001, -.06 * S)]; pr.forEach(([y, r]) => pts.push(new THREE.Vector2(r * S * (y < .5 ? W : 1), y * S - .04 * S))); pts.push(new THREE.Vector2(.001, .515 * S));
    const g = new THREE.LatheGeometry(pts, 40); g.scale(1, 1, .6); g.computeVertexNormals(); const m = mk(g, top); spine.add(m); J.torsoMesh = m;
    // pelvis (pantalón)
    const pg = new THREE.LatheGeometry([new THREE.Vector2(.001, -.13 * S), new THREE.Vector2(.12 * S * W, -.12 * S), new THREE.Vector2(.158 * S * W, -.06 * S), new THREE.Vector2(.16 * S * W, .02 * S), new THREE.Vector2(.001, .03 * S)], 36); pg.scale(1, 1, .66); pg.computeVertexNormals(); hips.add(mk(pg, pant));
    // cinturón
    const bl = mk(new THREE.TorusGeometry(.157 * S * W, .012, 8, 40), new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: .5 })); bl.rotation.x = Math.PI / 2; bl.scale.set(1, .66, 1); bl.position.y = .005; hips.add(bl);
  }
  const chest = grp('chest', spine, 0, .3 * S, 0);
  // ---------- cuello y cabeza ----------
  const neck = grp('neck', chest, 0, neckH - hipH - .32 * S - .02 * S, -.01);
  neck.add(mk(limbGeo(THREE, .13 * S, .056 * S, .062 * S, 0, .95).translate(0, .1 * S, -.005), piel));
  const head = grp('head', neck, 0, .09 * S, .005);
  const hg = headGeo(THREE, f); hg.scale(S, S, S);
  { // color de vértices: mejillas, nariz y labios más rojizos, ojeras suaves
    const p = hg.attributes.position; const col = new Float32Array(p.count * 3); const v = new V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).divideScalar(S); const x = v.x / .079, y = v.y / .118; let r = 1, g = 1, b = 1;
      if (v.z > 0) { const ch = Math.exp(-((Math.abs(x) - .5) ** 2 / .03 + (y + .2) ** 2 / .03)); const no = Math.exp(-(x * x / .01 + (y + .3) ** 2 / .01)); const li = Math.exp(-(x * x / .04 + (y + .56) ** 2 / .002));
        r += .02 * ch; g -= .07 * ch + .05 * no + .25 * li; b -= .06 * ch + .05 * no + .2 * li; const oj = Math.exp(-((Math.abs(x) - .36) ** 2 / .01 + (y + .03) ** 2 / .003)); r -= .08 * oj; g -= .1 * oj; b -= .06 * oj }
      col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b }
    hg.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  const HC = .098 * S; // centro de la cabeza sobre la articulación
  const headM = mk(hg, pielCara); headM.position.y = HC; head.add(headM); J.headMesh = headM;
  // orejas
  for (const sd of [-1, 1]) { const e = mk(new THREE.SphereGeometry(.03 * S, 16, 12), piel); e.scale.set(.32, 1, .62); e.position.set(sd * .077 * S * f.ancho, HC + .0, -.006); e.rotation.y = sd * .3; head.add(e) }
  // ojos: globo con iris, córnea brillante, párpados
  const eyes = []; const irisM = new THREE.MeshPhysicalMaterial({ map: irisTex(THREE, '#' + new THREE.Color(c.ojos).getHexString()), roughness: .3, clearcoat: 1, clearcoatRoughness: .05 });
  const lidM = piel.clone(); lidM.color = skinCol.clone().multiplyScalar(.93);
  const eyeR = .0118 * S;
  for (const sd of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(sd * .032 * S * f.ancho, HC + .006 * S, .077 * S); head.add(eg);
    const ball = mk(new THREE.SphereGeometry(eyeR, 24, 16), irisM); ball.rotation.y = -Math.PI / 2; eg.add(ball); // la textura queda centrada hacia z+
    const up = mk(new THREE.SphereGeometry(eyeR * 1.12, 24, 10, 0, Math.PI * 2, 0, Math.PI * .5), lidM); eg.add(up);
    const lo = mk(new THREE.SphereGeometry(eyeR * 1.1, 24, 8, 0, Math.PI * 2, 0, Math.PI * .5), lidM); lo.rotation.x = Math.PI; eg.add(lo);
    // pestañas: línea oscura en el borde del párpado superior
    const lash = mk(new THREE.TorusGeometry(eyeR * 1.12, .0009 * S, 4, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: .8 })); up.add(lash); lash.rotation.x = Math.PI / 2;
    eyes.push({ g: eg, ball, up, lo, sd });
  }
  // cejas: tubo curvo
  const hairCol = new THREE.Color(c.pelo); const browM = new THREE.MeshStandardMaterial({ color: hairCol.clone().multiplyScalar(.8), roughness: .9 });
  const brows = [];
  for (const sd of [-1, 1]) { const cu = new THREE.CatmullRomCurve3([new V(-.016, -.001, 0), new V(-.004, .003, .002), new V(.01, .003, .001), new V(.02, -.003, -.004)].map(p => new V(p.x * sd, p.y, p.z).multiplyScalar(S)));
    const b = mk(new THREE.TubeGeometry(cu, 12, .0022 * S * (c.mujer ? .8 : 1.25), 6), browM); b.scale.set(1, 1, 1); const bg = new THREE.Group(); bg.position.set(sd * .033 * S * f.ancho, HC + .024 * S, .086 * S); bg.add(b); head.add(bg); brows.push({ g: bg, sd }) }
  // boca: labios con morph targets (0 sonrisa, 1 preocupación, 2 sorpresa)
  const lipM = new THREE.MeshPhysicalMaterial({ color: skinCol.clone().lerp(new THREE.Color(0xa0453c), c.mujer ? .45 : .22), roughness: .42, clearcoat: c.mujer ? .3 : .1, sheen: .3, sheenColor: new THREE.Color(0xff9a8a) });
  const lipCurve = (k, upper, sm = 0, wo = 0, su = 0) => { const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1; const corner = Math.pow(Math.abs(u), 2);
      let y = (upper ? .0035 * (1 - u * u) + .0012 : -.004 * (1 - u * u) - .0008) + corner * (.006 * sm - .004 * wo); if (su) y += (upper ? .004 : -.009) * (1 - u * u) * su;
      const x = u * (.0185 + .004 * sm - .003 * su) * (c.mujer ? .95 : 1); P.push(new V(x, y, -corner * .008)) } return new THREE.CatmullRomCurve3(P.map(p => p.multiplyScalar(S))) };
  const mouth = new THREE.Group(); mouth.position.set(0, HC - .066 * S, .088 * S); head.add(mouth);
  const lips = [];
  for (const upper of [true, false]) { const R0 = upper ? .0024 : .0031; const base = new THREE.TubeGeometry(lipCurve(0, upper), 24, R0 * S, 8);
    const morph = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(([a, b, d]) => new THREE.Float32BufferAttribute(new THREE.TubeGeometry(lipCurve(0, upper, a, b, d), 24, R0 * S, 8).attributes.position.array, 3));
    base.morphAttributes.position = morph; const m = mk(base, lipM); m.scale.z = .6; mouth.add(m); m.updateMorphTargets(); lips.push(m) }
  const inner = mk(new THREE.CircleGeometry(.012 * S, 20), new THREE.MeshStandardMaterial({ color: 0x2a0f0d, roughness: .9 })); inner.position.set(0, -.002 * S, -.002); inner.scale.set(1.6, .05, 1); mouth.add(inner);
  // pelo: casquete (copia del cráneo un poco más grande, solo arriba/atrás) + estilo
  const hTex = hairTex(THREE, '#' + hairCol.getHexString());
  const hairM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: hTex, roughness: .55, sheen: .6, sheenColor: hairCol.clone().lerp(new THREE.Color(0xffffff), .4), sheenRoughness: .4, side: THREE.DoubleSide });
  {
    const hl = c.peinado === 'rapado' ? .55 : c.peinado === 'recogido' ? .62 : .66; // hasta dónde baja adelante
    const cg = headGeo(THREE, f); const p = cg.attributes.position; const v = new V(); const keep = [];
    const idx = cg.index.array; const nidx = []; const ca = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const y = v.y / .118, z = v.z / .1, x = v.x / .079; const front = z > .55 && y < hl - .2 + .6 * (1 - Math.abs(x)) * 0 ; const side = Math.abs(x) > .8 && y < -.05 && z > -.3; const hline = .5 - .34 * x * x + .06 * (c.peinado === 'recogido') - .05 * (c.peinado === 'ondulado');
      // alfa suave por vértice (línea de pelo curva, sin escalones): alphaTest la recorta interpolada
      let a = 1; if (z > .1) a = Math.min(a, (y - hline) / .05 + .5); a = Math.min(a, (y - (-.72 + .67 * ss(-.5, .1, z) + .15 * ss(-.2, .3, z))) / .06 + .5); if (Math.abs(x) > .55 && z > -.25) a = Math.min(a, (y - .22) / .05 + .5);
      a = Math.max(0, Math.min(1, a)); ca[i * 4] = ca[i * 4 + 1] = ca[i * 4 + 2] = 1; ca[i * 4 + 3] = a; keep[i] = a > 0 || true;
      const th = c.peinado === 'rapado' ? 1.025 : c.peinado === 'ondulado' ? 1.09 : 1.06; const bump = c.peinado === 'ondulado' ? 1 + .025 * Math.sin(x * 18) * Math.sin(y * 15 + z * 9) : 1; p.setXYZ(i, v.x * th * bump, v.y * th * (y > 0 ? 1.03 : 1) * bump + .003, v.z * th * bump - .002) }
    for (let k = 0; k < idx.length; k += 3) if (keep[idx[k]] && keep[idx[k + 1]] && keep[idx[k + 2]]) nidx.push(idx[k], idx[k + 1], idx[k + 2]);
    cg.setIndex(nidx); cg.setAttribute('color', new THREE.BufferAttribute(ca, 4)); cg.scale(S, S, S); cg.computeVertexNormals(); const capM = hairM.clone(); capM.vertexColors = true; capM.alphaTest = .5; const cap = mk(cg, capM); cap.position.y = HC; head.add(cap); J.hair = cap;
    if (c.peinado === 'recogido') { // cola de caballo atada atrás + gomita
      const tie = mk(new THREE.TorusGeometry(.012 * S, .004 * S, 8, 16), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .6 })); tie.position.set(0, HC + .03 * S, -.1 * S); tie.rotation.x = .3; head.add(tie);
      const tail = new THREE.Group(); tail.position.copy(tie.position); head.add(tail); J.tail = tail;
      const cu = new THREE.CatmullRomCurve3([new V(0, 0, 0), new V(0, -.04, -.03), new V(0, -.1, -.035), new V(0, -.17, -.02), new V(0, -.22, .0)].map(q => q.multiplyScalar(S)));
      const tg = new THREE.TubeGeometry(cu, 24, .02 * S, 12); const tp = tg.attributes.position; // afinar hacia la punta
      const vv = new V(); for (let i = 0; i < tp.count; i++) { vv.fromBufferAttribute(tp, i); const u = Math.max(0, Math.min(1, -vv.y / (.22 * S))); const cc = cu.getPointAt(u); const k = 1 - .75 * u * u + .25 * Math.sin(u * Math.PI) ; tp.setXYZ(i, cc.x + (vv.x - cc.x) * k, vv.y, cc.z + (vv.z - cc.z) * k) }
      tg.computeVertexNormals(); tail.add(mk(tg, hairM));
      // mechones sueltos en las sienes
      for (const sd of [-1, 1]) { const m = new THREE.CatmullRomCurve3([new V(sd * .07, .035, .05), new V(sd * .079, -.0, .045), new V(sd * .077, -.04, .04)].map(q => q.multiplyScalar(S))); const st = mk(new THREE.TubeGeometry(m, 10, .0028 * S, 5), hairM); st.position.y = HC; head.add(st) }
    }
  }
  // barba / sombra de barba por color de vértice con alfa
  if (c.barba > 0) {
    const bgG = headGeo(THREE, f); const p = bgG.attributes.position; const col = new Float32Array(p.count * 4); const v = new V(); const R = rngf(c.seed * 9 + 1);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const x = v.x / .079, y = v.y / .118, z = v.z / .1;
      let a = ss(-.25, -.5, y) * ss(-.35, .2, z) ; a *= 1 - Math.exp(-(x * x / .02 + (y + .56) ** 2 / .006)) * .9; // sin pelo sobre los labios
      a = Math.max(a, Math.exp(-(x * x / .05 + (y + .47) ** 2 / .002)) * ss(.3, .8, z)); // bigote
      a *= c.barba * (.75 + .25 * R()); col[i * 4] = hairCol.r * .7; col[i * 4 + 1] = hairCol.g * .7; col[i * 4 + 2] = hairCol.b * .7; col[i * 4 + 3] = Math.min(1, a);
      p.setXYZ(i, v.x * 1.012, v.y * 1.005, v.z * 1.014) }
    bgG.setAttribute('color', new THREE.BufferAttribute(col, 4)); bgG.scale(S, S, S);
    const bm = new THREE.Mesh(bgG, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: .95, map: hTex, depthWrite: false })); bm.position.y = HC; bm.renderOrder = 2; head.add(bm);
  }
  // anteojos opcionales
  if (c.anteojos) { const fm = new THREE.MeshStandardMaterial({ color: c.anteojos, roughness: .35, metalness: .2 });
    for (const sd of [-1, 1]) { const r = mk(new THREE.TorusGeometry(.017 * S, .0016 * S, 6, 28), fm); r.scale.set(1.15, .85, 1); r.position.set(sd * .033 * S, HC + .006 * S, .099 * S); head.add(r);
      const arm = mk(new THREE.BoxGeometry(.002 * S, .002 * S, .09 * S), fm); arm.position.set(sd * .078 * S, HC + .01 * S, .055 * S); head.add(arm) }
    const br = mk(new THREE.CylinderGeometry(.0014 * S, .0014 * S, .016 * S, 6), fm); br.rotation.z = Math.PI / 2; br.position.set(0, HC + .012 * S, .102 * S); head.add(br) }
  // ---------- ropa del torso: detalles ----------
  if (c.torso.tipo === 'buzo') {
    const hood = mk(new THREE.TorusGeometry(.085 * S, .03 * S, 12, 32, Math.PI * 1.3), top); hood.rotation.set(Math.PI / 2 + .35, 0, Math.PI * .85 - Math.PI); hood.position.set(0, .23 * S, -.035 * S); hood.scale.set(1, 1.05, .7); chest.add(hood);
    const pocket = mk(new THREE.BoxGeometry(.2 * S, .1 * S, .012 * S), top); pocket.position.set(0, -.08 * S, .102 * S * W); chest.add(pocket);
    const cordM = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: .7 });
    for (const sd of [-1, 1]) { const cd = mk(new THREE.CylinderGeometry(.003 * S, .003 * S, .12 * S, 6), cordM); cd.position.set(sd * .03 * S, .14 * S, .09 * S); cd.rotation.x = -.15; chest.add(cd) }
    if (c.logoTex) { // monograma TL bordado en un círculo, lado izquierdo del pecho
      const lg = mk(new THREE.CircleGeometry(.026 * S, 40), new THREE.MeshStandardMaterial({ map: c.logoTex, roughness: .8, transparent: true, normalMap: clothMaps(THREE, 'punto'), normalScale: new THREE.Vector2(.6, .6) }));
      lg.position.set(.072 * S, .13 * S, .1 * S); lg.rotation.y = .35; lg.rotation.x = -.1; chest.add(lg); J.logo = lg }
  }
  if (c.torso.tipo === 'saco') { // blazer abierto sobre remera blanca: panel blanco en V + solapas
    const tee = new THREE.MeshPhysicalMaterial({ color: 0xf2f0ea, roughness: .9, normalMap: clothMaps(THREE, 'algodon'), sheen: .5, sheenColor: new THREE.Color(0xffffff) });
    const sh = new THREE.Shape(); sh.moveTo(-.06, .2); sh.lineTo(.06, .2); sh.lineTo(.035, -.2); sh.lineTo(-.035, -.2); sh.closePath();
    const tp = mk(new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false }).scale(S, S, S), tee); tp.position.set(0, .02 * S, .098 * S * W); tp.rotation.x = -.08; chest.add(tp);
    const lapM = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c.torso.color).multiplyScalar(.92), roughness: .85, normalMap: clothMaps(THREE, 'saco') });
    for (const sd of [-1, 1]) { const l = mk(new THREE.BoxGeometry(.035 * S, .2 * S, .008 * S), lapM); l.position.set(sd * .06 * S, .09 * S, .1 * S * W); l.rotation.set(-.1, sd * .25, sd * -.22); chest.add(l) }
    const btn = mk(new THREE.CylinderGeometry(.006 * S, .006 * S, .004 * S, 12), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: .4 })); btn.rotation.x = Math.PI / 2; btn.position.set(.04 * S, -.12 * S, .1 * S * W); chest.add(btn);
  }
  if (c.torso.tipo === 'camisa') { const col = mk(new THREE.TorusGeometry(.06 * S, .008 * S, 6, 24), top); col.rotation.x = Math.PI / 2 - .2; col.scale.set(1, .7, 1); col.position.set(0, .205 * S, 0); chest.add(col) }
  if (c.cinta) { // cinta métrica colgada del cuello
    const cm = new THREE.MeshStandardMaterial({ map: cvTex(THREE, 'cinta', 512, 16, (x, w, h) => { x.fillStyle = '#f2c230'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1b1b'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 1, i % 40 ? 4 : 8) }), roughness: .5, side: THREE.DoubleSide });
    for (const sd of [-1, 1]) { const cu = new THREE.CatmullRomCurve3([new V(0, .265, -.045), new V(sd * .055, .26, -.01), new V(sd * .075, .2, .07), new V(sd * .07, .06, .105), new V(sd * .068, -.08, .108)].map(q => q.multiplyScalar(S)));
      const pts = cu.getPoints(30); const g = new THREE.BufferGeometry(); const pos = [], uv = [], ind = []; const wd = .009 * S;
      pts.forEach((p, i) => { pos.push(p.x - wd, p.y, p.z, p.x + wd, p.y, p.z); uv.push(i / 30, 0, i / 30, 1); if (i) { const a = i * 2; ind.push(a - 2, a - 1, a, a - 1, a + 1, a) } });
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); chest.add(mk(g, cm)) }
  }
  // ---------- brazos ----------
  const armMat = manga; const handFinger = [];
  for (const sd of [1, -1]) { const L = sd > 0 ? 'L' : 'R';
    const sh = grp('sh' + L, chest, sd * (shW - .012 * S), (shH - hipH - .32 * S) - .035 * S, -.01);
    
    sh.add(mk(limbGeo(THREE, .29 * S, .05 * S, .038 * S, .06, .9), armMat));
    const el = grp('el' + L, sh, 0, -.29 * S, 0); 
    const longS = c.torso.mangaCorta ? false : true;
    el.add(mk(limbGeo(THREE, .25 * S, .038 * S, .028 * S, .1, .85), longS ? armMat : piel));
    if (longS) { const cuff = mk(new THREE.TorusGeometry(.029 * S, .007 * S, 8, 20), armMat); cuff.rotation.x = Math.PI / 2; cuff.position.y = -.235 * S; el.add(cuff) }
    const wr = grp('wr' + L, el, 0, -.25 * S, 0); 
    const palm = mk(new THREE.BoxGeometry(.075 * S, .085 * S, .028 * S), piel); palm.geometry = (() => { const g = new THREE.SphereGeometry(1, 16, 12); g.scale(.038 * S, .048 * S, .015 * S); return g })(); palm.position.y = -.045 * S; wr.add(palm);
    const fingers = [];
    for (let k = 0; k < 4; k++) { const fx = (-.026 + k * .0175) * S * (sd > 0 ? -1 : 1); const fl = [.075, .085, .08, .063][k] * S; const fg = new THREE.Group(); fg.position.set(fx, -.088 * S, 0); wr.add(fg);
      const a = mk(new THREE.CapsuleGeometry(.0078 * S, fl * .45, 4, 8).translate(0, -fl * .25, 0), piel); fg.add(a); const b = new THREE.Group(); b.position.y = -fl * .5; fg.add(b); b.add(mk(new THREE.CapsuleGeometry(.0072 * S, fl * .38, 4, 8).translate(0, -fl * .2, 0), piel)); fingers.push([fg, b]) }
    const th = new THREE.Group(); th.position.set(.032 * S * (sd > 0 ? 1 : -1), -.03 * S, .012 * S); th.rotation.z = sd * .6; wr.add(th); th.add(mk(new THREE.CapsuleGeometry(.0085 * S, .04 * S, 4, 8).translate(0, -.025 * S, 0), piel)); fingers.push([th, null]);
    handFinger.push({ L, fingers });
  }
  // ---------- piernas ----------
  for (const sd of [1, -1]) { const L = sd > 0 ? 'L' : 'R';
    const hp = grp('hip' + L, hips, sd * .088 * S * W, -.05 * S, 0);
    hp.add(mk(limbGeo(THREE, thighL, .082 * S * W, .055 * S, .06, .92), pant));
    const kn = grp('kn' + L, hp, 0, -thighL, 0); 
    kn.add(mk(limbGeo(THREE, shinL, .056 * S, .042 * S, .05, .95), pant));
    const hem = mk(new THREE.TorusGeometry(.045 * S, .008 * S, 6, 20), pant); hem.rotation.x = Math.PI / 2; hem.position.y = -shinL + .02 * S; kn.add(hem);
    const an = grp('an' + L, kn, 0, -shinL, 0); 
    const fg = new THREE.SphereGeometry(1, 24, 14); { const p = fg.attributes.position; const v = new V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const y = Math.max(-.55, v.y); p.setXYZ(i, v.x * .047 * S * (1 + .15 * v.z), (y + .55) * .05 * S - .075 * S, v.z * .135 * S + .055 * S) } fg.computeVertexNormals() }
    an.add(mk(fg, zap)); const so = mk(new THREE.BoxGeometry(.1 * S, .016 * S, .27 * S), suela); so.position.set(0, -.07 * S, .055 * S); an.add(so);
    J['sole' + L] = [new V(0, -.078 * S, -.08 * S), new V(0, -.078 * S, .19 * S), new V(.045 * S, -.078 * S, .05 * S), new V(-.045 * S, -.078 * S, .05 * S)];
  }
  // ---------- API ----------
  const H = { root, J, cfg: c, S, eyes, lips, brows, fingers: handFinger, mouthInner: inner, materiales: { piel, top, pant } };
  H.pose = (p = {}) => {
    const g = (k, d = 0) => p[k] ?? d;
    hips.position.set(g('hipX'), hipH + g('hipY'), g('hipZ')); hips.rotation.set(g('hipRX'), g('hipRY'), g('hipRZ'));
    spine.rotation.set(g('spX'), g('spY'), g('spZ')); chest.rotation.set(g('chX'), g('chY'), g('chZ')); neck.rotation.set(g('nkX'), g('nkY'), 0); head.rotation.set(g('hdX'), g('hdY'), g('hdZ'));
    for (const [L, sg] of [['L', 1], ['R', -1]]) {
      J['sh' + L].rotation.set(g('shX' + L), g('shY' + L) * sg, (g('shZ' + L, .08)) * sg); J['el' + L].rotation.set(g('elX' + L, -.12), g('elY' + L) * sg, 0); J['wr' + L].rotation.set(g('wrX' + L), (g('wrY' + L) - 1.35) * sg, g('wrZ' + L) * sg);
      J['hip' + L].rotation.set(g('thX' + L), g('thY' + L) * sg, g('thZ' + L, .02) * sg); J['kn' + L].rotation.set(g('knX' + L, .02), 0, 0); J['an' + L].rotation.set(g('ftX' + L), 0, 0);
      const cu = g('curl' + L, .25); const hf = handFinger.find(h => h.L === L); hf.fingers.forEach(([a, b], k) => { if (b) { a.rotation.x = -cu * 1.1; b.rotation.x = -cu * 1.3 } else a.rotation.x = -cu * .6 })
    }
    if (J.tail) J.tail.rotation.set(g('tailX'), 0, g('tailZ'));
  };
  H.expr = (e = {}) => { const sm = e.smile || 0, wo = e.worry || 0, su = e.surprise || 0;
    lips.forEach(m => { m.morphTargetInfluences[0] = sm; m.morphTargetInfluences[1] = wo; m.morphTargetInfluences[2] = su }); inner.scale.y = .05 + su * .9 + sm * .15; inner.position.y = (-.002 - .003 * su) * S;
    brows.forEach(({ g, sd }) => { g.position.y = HC + .024 * S + (.005 * su + .002 * wo) * S; g.rotation.z = sd * (.18 * wo - .05 * su) * -1 });
    eyes.forEach(E => E.wide = su); H._sm = sm };
  // parpadeo cada 3–5 s (determinista por seed) + mirada
  const R = rngf(c.seed * 31 + 7); const BL = []; { let tt = R() * 2; while (tt < 120) { BL.push(tt); tt += 3 + R() * 2 } }
  H.blinkAt = BL;
  H.blink = (t, look = { x: 0, y: 0 }) => { let cl = 0; for (const b of BL) { const d = t - b; if (d > -.01 && d < .16) cl = Math.max(cl, Math.sin(Math.PI * d / .16)) } const sm = H._sm || 0;
    eyes.forEach(E => { const w = E.wide || 0; E.up.rotation.x = -.5 - .25 * w + (1.45 + .25 * w) * cl + .1 * sm; E.lo.rotation.x = Math.PI + .55 + .1 * w - .5 * cl - .25 * sm; E.ball.rotation.set(look.y || 0, -Math.PI / 2 + (look.x || 0), 0) }) };
  H.expr({}); H.blink(0); H.pose({});
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } });
  return H;
}
// apoya los pies: el punto más bajo de las suelas queda en y=floor
const _v = { };
export function apoyarPies(THREE, H, floor = 0) {
  H.root.updateMatrixWorld(true); let m = 1e9; const v = new THREE.Vector3();
  for (const L of ['L', 'R']) for (const p of H.J['sole' + L]) { v.copy(p); H.J['an' + L].localToWorld(v); m = Math.min(m, v.y) }
  H.root.position.y += floor - m; H.root.updateMatrixWorld(true); H.footY = floor; return m;
}
export function alturaPies(THREE, H) { H.root.updateMatrixWorld(true); let m = 1e9; const v = new THREE.Vector3(); for (const L of ['L', 'R']) for (const p of H.J['sole' + L]) { v.copy(p); H.J['an' + L].localToWorld(v); m = Math.min(m, v.y) } return m }

// ---------- poses (ángulos en radianes; animación clave propia) ----------
export const POSES = {
  quieto: (t = 0, s = 0) => ({ chX: .015 * Math.sin(t * 1.6 + s), hipY: -.004 + .003 * Math.sin(t * 1.6 + s), shZL: .1, shZR: .1, elXL: -.18, elXR: -.18, hdY: .05 * Math.sin(t * .4 + s), nkX: .04, curlL: .35, curlR: .35, knXL: .04, knXR: .04, thXL: -.02, thXR: -.02 }),
  // fase ph en radianes (2π = un ciclo de dos pasos). Las piernas: pierna adelante = thX negativo.
  caminar: (ph, k = 1) => { const sL = Math.sin(ph), sR = Math.sin(ph + Math.PI); const knee = p => .06 + .62 * Math.pow(Math.max(0, Math.cos(p + .5)), 1.6);
    return { thXL: -.4 * sL * k, thXR: -.4 * sR * k, knXL: knee(ph) * k + .03, knXR: knee(ph + Math.PI) * k + .03, ftXL: (.15 * Math.max(0, -Math.cos(ph)) - .1 * Math.max(0, sL)) * k, ftXR: (.15 * Math.max(0, -Math.cos(ph + Math.PI)) - .1 * Math.max(0, sR)) * k,
      shXL: .32 * sL * k, shXR: .32 * sR * k, elXL: -.2 - .18 * Math.max(0, -sL) * k, elXR: -.2 - .18 * Math.max(0, -sR) * k, shZL: .1, shZR: .1, hipY: -.022 * Math.abs(Math.cos(ph)) * k, hipRY: .08 * sL * k, chY: -.1 * sL * k, chX: .04 * k, hipRZ: .03 * Math.cos(ph) * k, curlL: .35, curlR: .35, nkX: .03 } },
  señalar: (side = 'R', a = 1) => ({ ['shX' + side]: -1.25 * a, ['shZ' + side]: .25 * a, ['elX' + side]: -.1, ['curl' + side]: .1, chY: (side === 'R' ? .12 : -.12) * a }),
  mirarCelular: (a = 1) => ({ shXR: -.35 * a, shZR: .05, elXR: -1.6 * a, wrXR: .2 * a, shXL: -.2 * a, elXL: -1.2 * a, nkX: .35 * a, hdX: .25 * a, curlR: .55, curlL: .4 }),
  doblarRopa: (t, a = 1) => { const w = Math.sin(t * 3.2); return { spX: .22 * a, shXL: (-.75 + .2 * w) * a, shXR: (-.75 - .2 * w) * a, shZL: (.12 + .1 * w) * a, shZR: (.12 - .1 * w) * a, elXL: (-.8 - .2 * w) * a, elXR: (-.8 + .2 * w) * a, nkX: .3 * a, hdX: .2 * a, curlL: .5, curlR: .5 } },
  saludar: (t, a = 1) => ({ shXR: -.3 * a, shZR: 2.35 * a, elXR: 0, elYR: 0, wrZR: .35 * Math.sin(t * 9) * a, curlR: .02, hdZ: -.05 * a, chZ: .03 * a }),
  festejar: (t, a = 1) => ({ shXL: -.25 * a, shXR: -.25 * a, shZL: 2.7 * a, shZR: 2.7 * a, elXL: -.25 * a, elXR: -.25 * a, curlL: .7, curlR: .7, hipY: .03 * Math.abs(Math.sin(t * 6)) * a, hdX: -.15 * a, nkX: -.1 * a }),
  tomarPrenda: (a = 1, side = 'R') => ({ ['shX' + side]: -1.0 * a, ['shZ' + side]: .15, ['elX' + side]: -.55 * a, ['curl' + side]: .5, nkX: .12 * a }),
  grabar: (a = 1) => ({ shXR: -1.3 * a, shZR: .12, elXR: -.75 * a, shXL: -1.2 * a, shZL: .2, elXL: -.85 * a, wrXR: .1, curlR: .6, curlL: .6, nkX: .05 }),
  manosCaja: (a = 1) => ({ shXL: -.75 * a, shXR: -.75 * a, elXL: -.55 * a, elXR: -.55 * a, shZL: .2, shZR: .2, nkX: .45 * a, hdX: .2 * a, spX: .15 * a, curlL: .3, curlR: .3 }),
};
export function mezclar(a, b, k) { const o = { ...a }; for (const q in b) o[q] = (a[q] ?? 0) * (1 - k) + b[q] * k; for (const q in a) if (!(q in b)) o[q] = a[q] * (1 - k) + (q.startsWith('shZ') ? .08 : q.startsWith('elX') ? -.12 : 0) * k; return o }
export function sumar(...ps) { const o = {}; for (const p of ps) for (const q in p) o[q] = (o[q] ?? 0) + p[q]; return o }
