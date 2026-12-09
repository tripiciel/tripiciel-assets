// Cabezas y bustos realistas por tipo de rostro · Three.js r160 · hecho en código, sin assets externos.
// crearCabeza(THREE, cfg) → {root, head, hairs:{nombre:Mesh}, setHair(nombre), faceBox(camera,W,H), forma, blink(t)}
// La FORMA de la cara cambia la geometría (no solo el contorno): anchos de frente, pómulos, mandíbula y mentón,
// largo de la cara y "cuadratura" (superelipse en la mitad inferior).
// Tipos: ovalada, redonda, cuadrada, alargada, corazon, diamante.
// Cortes: degrade-pompadour, pompadour-alto, lados-volumen, buzz, raya, flequillo, flequillo-lados, largo-textura, textura-lateral, lados-al-ras.
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
function rngf(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const TX = new Map();
function cv(THREE, key, w, h, draw, srgb = true) {
  if (TX.has(key)) return TX.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TX.set(key, t); return t }
function nmap(THREE, key, w, h, drawH, k = 2) {
  if (TX.has(key)) return TX.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); drawH(x, w, h);
  const d = x.getImageData(0, 0, w, h).data, o = x.createImageData(w, h); const H = (i, j) => d[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = (H(i + 1, j) - H(i - 1, j)) * k, dy = (H(i, j + 1) - H(i, j - 1)) * k, l = Math.hypot(dx, dy, 1), q = (j * w + i) * 4;
    o.data[q] = (-dx / l * .5 + .5) * 255; o.data[q + 1] = (dy / l * .5 + .5) * 255; o.data[q + 2] = (1 / l * .5 + .5) * 255; o.data[q + 3] = 255 }
  x.putImageData(o, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; TX.set(key, t); return t }
const skinN = (THREE) => nmap(THREE, 'pores', 512, 512, (x, w, h) => { const R = rngf(3); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
  for (let k = 0; k < 30000; k++) { x.fillStyle = R() < .5 ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.2)'; const s = .6 + R() * 1.3; x.fillRect(R() * w, R() * h, s, s) } }, 1.1);
const hairN = (THREE) => nmap(THREE, 'strands', 256, 512, (x, w, h) => { const R = rngf(9); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
  for (let k = 0; k < 2600; k++) { const X = R() * w; x.strokeStyle = R() < .5 ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.45)'; x.lineWidth = .7 + R(); x.beginPath(); const y0 = R() * h; x.moveTo(X, y0); x.bezierCurveTo(X + (R() - .5) * 8, y0 + 30, X + (R() - .5) * 8, y0 + 60, X + (R() - .5) * 6, y0 + 40 + R() * 120); x.stroke() } }, 3);
function irisTex(THREE, color) {
  return cv(THREE, 'iris-' + color, 512, 256, (x) => { const R = rngf(7); const g0 = x.createLinearGradient(0, 0, 512, 0); g0.addColorStop(0, '#cfa8a0'); g0.addColorStop(.32, '#eee6e0'); g0.addColorStop(.5, '#f3eeea'); g0.addColorStop(.68, '#eee6e0'); g0.addColorStop(1, '#cfa8a0'); x.fillStyle = g0; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = 'rgba(190,70,60,.16)'; for (let k = 0; k < 36; k++) { x.lineWidth = .6; x.beginPath(); let px = R() < .5 ? 150 + R() * 40 : 320 + R() * 40, py = 100 + R() * 56; x.moveTo(px, py); for (let q = 0; q < 4; q++) { px += (px < 256 ? -1 : 1) * (8 + R() * 10); py += (R() - .5) * 10; x.lineTo(px, py) } x.stroke() }
    const c = new THREE.Color(color); const cx = 256, cy = 128, r = 40; const g = x.createRadialGradient(cx, cy, 4, cx, cy, r); g.addColorStop(0, '#' + c.clone().multiplyScalar(.5).getHexString()); g.addColorStop(.55, '#' + c.getHexString()); g.addColorStop(.85, '#' + c.clone().multiplyScalar(.7).getHexString()); g.addColorStop(1, '#' + c.clone().multiplyScalar(.25).getHexString());
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); for (let k = 0; k < 120; k++) { const a = R() * 6.28; x.strokeStyle = `rgba(0,0,0,${R() * .22})`; x.beginPath(); x.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14); x.lineTo(cx + Math.cos(a) * 39, cy + Math.sin(a) * 39); x.stroke() }
    x.fillStyle = '#070504'; x.beginPath(); x.arc(cx, cy, 14, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(cx - 8, cy - 9, 4, 0, 7); x.fill() });
}
// ---------- formas de cara: anchos relativos en y = arriba(1), frente(.45), pómulo(.02), mandíbula(-.5), mentón(-.85) ----------
export const FORMAS = {
  ovalada:  { L: 1.00, top: .88, fr: .97, po: 1.00, ma: .98, me: .84, sq: 0, menton: 1 },
  redonda:  { L: .9,   top: .92, fr: 1.02, po: 1.1, ma: 1.08, me: .98, sq: 0, menton: .6, mejilla: 1.8 },
  cuadrada: { L: .97,  top: .92, fr: 1.02, po: 1.03, ma: 1.07, me: .96, sq: .9, menton: 1.2 },
  alargada: { L: 1.16, top: .84, fr: .9,  po: .9,  ma: .92, me: .8, sq: .25, menton: 1.1 },
  corazon:  { L: 1.0,  top: .96, fr: 1.08, po: 1.0, ma: .84, me: .6, sq: 0, menton: 1.15 },
  diamante: { L: 1.05, top: .76, fr: .84, po: 1.1, ma: .86, me: .64, sq: 0, menton: 1.05, pomulo: 2.2 },
};
function anchoEn(F, y) { // Catmull-Rom sobre los anclajes
  const K = [[1.05, F.top * .8], [.75, F.top], [.45, F.fr], [.02, F.po], [-.55, F.ma], [-.88, F.me], [-1.05, F.me * .95]];
  for (let i = 0; i < K.length - 1; i++) if (y <= K[i][0] && y >= K[i + 1][0]) { const p0 = K[Math.max(0, i - 1)][1], p1 = K[i][1], p2 = K[i + 1][1], p3 = K[Math.min(K.length - 1, i + 2)][1]; const u = (K[i][0] - y) / (K[i][0] - K[i + 1][0]);
    return .5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u) }
  return y > 0 ? F.top * .7 : F.me * .8 }
// deformación de un punto de la esfera unidad → cabeza (metros). f = rasgos individuales.
export const EX = .31, EY = .055;
// apertura del ojo (almendra) en coords de la esfera: q < 1 dentro
export function almendra(x, y) { const sx = x >= 0 ? 1 : -1; const u = (x - sx * EX) / .105 * sx; const v = (y - EY - .012 * u) / (y - EY > 0 ? .046 : .034); const w = 1 - u * u;
  if (w <= .02) return { q: 9, in: false, v }; return { q: Math.abs(v) / Math.pow(w, .65), in: true, v, u } }
export function deformar(F, f, x, y, z) {
  const G = (cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2 / sx + (y - cy) ** 2 / sy));
  // cuadratura de la mitad inferior: superelipse en el plano frontal
  let X = x, Y = y;
  if (F.sq > 0 && y < .1) { const n = 2 + 1.7 * F.sq * ss(.1, -.4, y); const r = Math.hypot(x, y); if (r > 1e-4) { const q = Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n), 1 / n); const k = r / q; const kk = 1 + (k - 1) * .85; X = x * kk; Y = y * kk } }
  const yl = Math.max(-1.05, Math.min(1.05, Y));
  const rx = .074 * f.ancho, ry = .118 * F.L, rz = .098;
  const w = anchoEn(F, yl) / Math.max(.05, anchoEn(F, 0) * 0 + 1);
  let PX = X * rx * w, PY = Y * ry, PZ = z * rz;
  const low = ss(-.15, -1, y);
  if (z < 0) PZ *= 1 - .28 * low; else PZ *= 1 - .07 * low;
  if (z < 0 && y > -.2) PZ *= 1.07; // occipital
  if (y > .2) PZ *= 1 + .03 * (y - .2);
  PX *= 1 - .05 * ss(.65, 1, Math.abs(x)) * ss(-.3, .5, y); // sienes
  if (z > 0) { const fr = Math.pow(Math.max(0, z), 2.2);
    const nose = (G(0, -.2, .013 * f.nariz, .02) * .35 + G(0, -.31, .011 * f.nariz, .008) * .6) * .019 * f.nariz + (G(.095, -.335, .004, .003) + G(-.095, -.335, .004, .003)) * .0065 - G(0, -.375, .006, .0012) * .002;
    PZ += nose * fr;
    if (!f.sinCuenca) PZ -= (G(EX, .06, .03, .014) + G(-EX, .06, .03, .014)) * .007 * fr; // cuencas
    if (!f.sinAlmendra) { const a = almendra(x, y); PZ -= .018 * ss(1.0, .72, a.q) * fr; PZ += .0011 * Math.exp(-((a.q - 1.12) ** 2) / .02) * (a.in ? 1 : 0) * fr }
    PZ += G(0, .19, .22, .005) * .006 * fr * f.ceja;
    PZ += (G(.5, -.12, .03, .02) + G(-.5, -.12, .03, .02)) * .006 * fr * (F.pomulo || 1) * f.pomulo;
    PX *= 1 + (G(.6, -.1, .05, .03) + G(-.6, -.1, .05, .03)) * .04 * ((F.pomulo || 1) - 1);
    PZ += (G(.38, -.42, .03, .03) + G(-.38, -.42, .03, .03)) * .004 * (F.mejilla || 1); // mejillas
    PZ += G(0, -.54, .04, .004) * .0075 * fr; PZ += G(0, -.62, .035, .0035) * .0065 * fr; // labios sup / inf
    PZ -= G(0, -.582, .045, .0004) * .0035 * fr; // comisura
    PZ -= G(0, -.7, .03, .004) * .004 * fr;
    PZ += G(0, -.88, .035, .02) * .01 * fr * f.menton * (F.menton || 1);
    PZ -= G(0, -.44, .003, .003) * .002 * fr; // surco nasolabial (filtrum)
  }
  return [PX, PY, PZ];
}
// ---------- cortes: espesor del casquete (m) según la zona. x,y,z = esfera unidad ----------
// devuelve null si el punto queda fuera de la zona con pelo.
function linea(st, x, y, z) { // línea de nacimiento
  const ax = Math.abs(x); if (z > .25) { const yl = st.frente ?? .5; return y > yl - .08 * ax * 0 + (ax > .55 ? -.25 * ss(.55, .85, ax) : 0) } // frente; patillas bajan a los costados
  if (z > -.3) return y > (ax > .8 ? -.12 : .05) - (z < 0 ? .2 : 0) * 0 - .05 * ss(.25, -.3, z); // costados (sobre la oreja)
  return y > -.5; // nuca
}
export const CORTES = {
  'degrade-pompadour': { frente: .5, th(x, y, z) { const top = ss(.3, .75, y); const fr = ss(.2, .9, z) * ss(.45, .8, y); return .0018 + .011 * top + .02 * fr * top }, fade: true, lift: .5 },
  'pompadour-alto': { frente: .5, th(x, y, z) { const top = ss(.25, .7, y); const fr = ss(0, .9, z) * ss(.4, .8, y); return .003 + .016 * top + .05 * fr * top }, fade: true, lift: 1 },
  'lados-volumen': { frente: .5, th(x, y, z) { const top = ss(.35, .8, y); return .0016 + .026 * top * (1 - .3 * Math.abs(x)) }, fade: true, lift: .4 },
  'buzz': { frente: .52, th() { return .0022 }, fade: false, buzz: true },
  'raya': { frente: .5, th(x, y, z) { const top = ss(.1, .7, y); let t = .003 + .012 * top; if (Math.abs(x - .33) < .035 && y > .4 && z > -.5) t *= .25; return t }, fade: false, raya: .33 },
  'flequillo': { frente: .26, th(x, y, z) { const top = ss(.0, .6, y); return .0025 + .012 * top + .006 * ss(.2, .8, z) * ss(.5, .25, y) }, fade: true, lift: 0 },
  'flequillo-lados': { frente: .26, th(x, y, z) { const top = ss(0, .6, y); return .007 + .01 * top + .006 * ss(.2, .8, z) * ss(.5, .25, y) }, fade: false, lift: 0, lados: true },
  'largo-textura': { frente: .3, th(x, y, z) { const top = ss(-.2, .5, y); return .009 + .014 * top + .008 * ss(.3, .9, z) * ss(.6, .3, y) * ss(-.2, .5, x) }, fade: false, tex: 1, lados: true },
  'textura-lateral': { frente: .48, th(x, y, z) { const top = ss(.3, .75, y); const sd = ss(.6, .95, Math.abs(x)) * ss(-.2, .3, y); return .006 + .014 * top + .012 * sd }, fade: false, tex: 1 },
  'lados-al-ras': { frente: .5, th(x, y, z) { const top = ss(.45, .8, y); return .0012 + .024 * top * ss(.75, .3, Math.abs(x)) }, fade: true, lift: .3 },
};
// ---------- busto ----------
function bustoGeo(THREE, ancho = 1) {
  const pts = [[.0, 0], [.135, 0], [.15, .04], [.158, .09], [.157, .125], [.145, .15], [.115, .168], [.085, .186], [.068, .196], [.064, .205], [.057, .2]].map(([r, y]) => new THREE.Vector2(r * ancho, y));
  const g = new THREE.LatheGeometry(pts, 64); g.scale(1, 1, .58); // sección elíptica (hombros)
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (y > .19) p.setZ(i, z / .58 * (.8 + .2 * ss(.19, .26, y)) * .58 * 1.55 * ss(.18, .21, y) + z * (1 - ss(.18, .21, y))) }
  g.computeVertexNormals(); return g }
export function crearCabeza(THREE, cfg = {}) {
  const c = Object.assign({ forma: 'ovalada', piel: 0xcf9a78, pelo: 0x2a1c14, ojos: 0x4a3020, corte: 'degrade-pompadour', cortes: [], barba: 0, ropa: 0x2b2b2b, cuello: 'redondo', seed: 1, cara: {} }, cfg);
  const F = FORMAS[c.forma]; const f = Object.assign({ ancho: 1, nariz: 1, ceja: 1, pomulo: 1, menton: 1 }, c.cara); const R = rngf(c.seed * 31 + 7);
  const root = new THREE.Group(); const head = new THREE.Group(); root.add(head);
  const mk = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o };
  // --- busto y cuello ---
  const ropa = new THREE.MeshPhysicalMaterial({ color: c.ropa, roughness: .88, sheen: .6, sheenColor: new THREE.Color(c.ropa).lerp(new THREE.Color(0xffffff), .3), sheenRoughness: .8,
    normalMap: nmap(THREE, 'knit', 256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); x.globalAlpha = .12; for (let j = 0; j < h; j += 3) { x.fillStyle = j % 6 ? '#000' : '#fff'; x.fillRect(0, j, w, 1) } }, 2), normalScale: new THREE.Vector2(.5, .5) });
  ropa.normalMap.repeat.set(6, 3);
  const piel = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, normalMap: skinN(THREE), normalScale: new THREE.Vector2(.22, .22), roughness: .64, sheen: .3, sheenColor: new THREE.Color(0xffb8a0), sheenRoughness: .6, clearcoat: 0, envMapIntensity: .6 });
  piel.normalMap.repeat.set(3, 3);
  const skin = new THREE.Color(c.piel);
  const busto = mk(bustoGeo(THREE, .95 + .1 * (F.ma - .8)), ropa); root.add(busto);
  const cuelloG = new THREE.CylinderGeometry(.054, .06, .14, 40, 1, true); cuelloG.translate(0, .262, -.008);
  { const col = new Float32Array(cuelloG.attributes.position.count * 3); for (let i = 0; i < col.length; i += 3) { const k = .86; col[i] = skin.r * k; col[i + 1] = skin.g * k; col[i + 2] = skin.b * k } cuelloG.setAttribute('color', new THREE.BufferAttribute(col, 3)) }
  root.add(mk(cuelloG, piel));
  // --- cabeza ---
  const HY = .328; head.position.set(0, HY, 0);
  const g = new THREE.SphereGeometry(1, 300, 230); const p = g.attributes.position; const col = new Float32Array(p.count * 3);
  const lips = new THREE.Color(c.piel).lerp(new THREE.Color(0x8a3636), .62); const brow = new THREE.Color(c.pelo).multiplyScalar(.9); const stub = new THREE.Color(c.pelo).multiplyScalar(.55);
  const st = CORTES[c.corte];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const [X, Y, Z] = deformar(F, f, x, y, z); p.setXYZ(i, X, Y, Z);
    const C = skin.clone();
    // rubor y zonas más cálidas (mejillas, nariz, orejas) / más frías (mandíbula con barba)
    const G = (cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2 / sx + (y - cy) ** 2 / sy));
    if (z > 0) { C.lerp(new THREE.Color(0xc8604f), .07 * (G(.42, -.3, .02, .02) + G(-.42, -.3, .02, .02) + G(0, -.3, .004, .01)));
      const lip = Math.max(G(0, -.552, .05, .0016), G(0, -.612, .042, .0022)) * ss(.5, .8, z); C.lerp(lips, Math.min(.95, lip * 1.7)); C.lerp(new THREE.Color(0x4a2a22), .35 * (G(.085, -.345, .0012, .0008) + G(-.085, -.345, .0012, .0008)) * ss(.6, .9, z));
      C.lerp(new THREE.Color(0x3a2420), Math.exp(-(x * x / .025 + (y + .583) ** 2 / .00008)) * .6 * ss(.6, .85, z));
      const bw = (Math.exp(-(((x - .31) ** 2 / .012) ** 2 + (y - .2 + .06 * (x - .31) + .25 * (x - .31) ** 2) ** 2 / .0006)) + Math.exp(-(((x + .31) ** 2 / .012) ** 2 + (y - .2 - .06 * (x + .31) + .25 * (x + .31) ** 2) ** 2 / .0006))) * ss(.4, .7, z);
      C.lerp(brow, Math.min(.92, bw * 1.25));
      const am = almendra(x, y); if (am.in) { const up = am.v > 0; C.lerp(new THREE.Color(0x24160f), (up ? .85 : .35) * Math.exp(-((am.q - 1.04) ** 2) / (up ? .012 : .006))); C.lerp(new THREE.Color(0x7a4a3c), .18 * Math.exp(-((am.q - 1.6) ** 2) / .12) * (up ? 1 : 0)); if (am.q < .95) C.set(0x5a2e28) }
    }
    if (c.barba > 0) { const zone = ss(-.25, -.5, y) * ss(-.3, .2, z) * (1 - Math.min(1, Math.max(G(0, -.555, .035, .0015), G(0, -.612, .03, .0018)) * 1.5)); const up = (Math.abs(x) > .55 ? ss(.05, -.2, y) : 1); C.lerp(stub, Math.min(.55, zone * c.barba * up * (.85 + .15 * R()))) }
    col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const cara = mk(g, piel); head.add(cara);
  // ojos
  const sc = new THREE.MeshPhysicalMaterial({ map: irisTex(THREE, c.ojos), roughness: .25, clearcoat: 1, clearcoatRoughness: .05 });
  const ojos = [];
  for (const sx of [1, -1]) { const [ex, ey, ez] = deformar(F, Object.assign({}, f, { sinAlmendra: true }), EX * sx, EY, Math.sqrt(1 - EX * EX - EY * EY)); const e = mk(new THREE.SphereGeometry(.0118, 48, 32), sc); e.rotation.y = -Math.PI / 2; e.position.set(ex * .985, ey, ez - .0118 - .0016); head.add(e); ojos.push(e);
    // párpados superior e inferior
    const lidG = new THREE.SphereGeometry(.0128, 32, 16, 0, Math.PI * 2, 0, Math.PI * .42); const lc = new Float32Array(lidG.attributes.position.count * 3); for (let i = 0; i < lc.length; i += 3) { const k = .9; lc[i] = skin.r * k; lc[i + 1] = skin.g * k; lc[i + 2] = skin.b * k } lidG.setAttribute('color', new THREE.BufferAttribute(lc, 3));
    const lid = mk(lidG, piel); lid.position.copy(e.position); lid.rotation.x = -1.0; head.add(lid); e.userData.lid = lid;
  }
  // orejas
  for (const sx of [1, -1]) { const [ox, oy, oz] = deformar(F, f, .99 * sx, -.02, -.1); const og = new THREE.SphereGeometry(1, 32, 24); og.scale(.006, .028, .017);
    const pp = og.attributes.position; for (let i = 0; i < pp.count; i++) { const y = pp.getY(i), z = pp.getZ(i); pp.setX(i, pp.getX(i) + Math.abs(z) * .3 * (z > 0 ? 1 : 0) + .002 * ss(-.01, .02, y)) } og.computeVertexNormals();
    const oc = new Float32Array(pp.count * 3); const ec = skin.clone().lerp(new THREE.Color(0xc06050), .12); for (let i = 0; i < oc.length; i += 3) { oc[i] = ec.r; oc[i + 1] = ec.g; oc[i + 2] = ec.b } og.setAttribute('color', new THREE.BufferAttribute(oc, 3));
    const o = mk(og, piel); o.position.set(ox * 1.0 + sx * .004, oy, oz - .004); o.rotation.set(0, sx * -.25, sx * .06); head.add(o) }
  // --- pelo: casquete desplazado sobre la superficie ---
  const hairM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, normalMap: hairN(THREE), normalScale: new THREE.Vector2(.9, .9), roughness: .55, sheen: .8, sheenColor: new THREE.Color(c.pelo).lerp(new THREE.Color(0xffffff), .4), sheenRoughness: .4, side: THREE.DoubleSide, alphaHash: true });
  const hairs = {};
  for (const nombre of [c.corte, ...c.cortes]) {
    const S = CORTES[nombre]; const hg = new THREE.SphereGeometry(1, 200, 150); const hp = hg.attributes.position; const keep = new Uint8Array(hp.count); const hc = new Float32Array(hp.count * 4); const hcol = new THREE.Color(c.pelo); const RR = rngf(c.seed * 17 + nombre.length);
    const nrm = new THREE.Vector3(); const fl = S.frente ?? .5;
    // línea de nacimiento continua según el ángulo alrededor de la cabeza (0 = frente, PI = nuca)
    const NODOS = [[0, fl], [.6, fl - .02], [1.05, fl - .1], [1.32, .18], [1.42, -.2], [1.56, -.2], [1.62, .16], [1.95, .16], [2.2, -.3], [Math.PI, -.55]];
    const hl = (ph) => { for (let k = 0; k < NODOS.length - 1; k++) if (ph <= NODOS[k + 1][0]) { const u = (ph - NODOS[k][0]) / (NODOS[k + 1][0] - NODOS[k][0]); return lerp(NODOS[k][1], NODOS[k + 1][1], u) } return -.55 };
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); const ax = Math.abs(x); const ph = Math.abs(Math.atan2(x, z));
      const h0 = hl(ph); const mask = ss(h0 - .035, h0 + .05, y);
      keep[i] = mask > .01 ? 1 : 0;
      let t = S.th(x, y, z); if (S.tex) t *= 1 + .09 * Math.abs(Math.sin(x * 23 + z * 7) * Math.sin(y * 19 + x * 5)) + .08 * (RR() - .5);
      if (S.lados && ax > .7 && y < .3) t += .006 * ss(.3, -.3, y);
      t *= Math.sqrt(mask);
      const [X, Y, Z] = deformar(F, f, x, y, z); nrm.set(X / .074, Y / .118, Z / .098).normalize();
      let ox = X + nrm.x * (t + .0007), oy = Y + nrm.y * (t + .0007), oz = Z + nrm.z * (t + .0007);
      if (S.lift && z > .1 && y > .35) { oy += S.lift * .012 * ss(.35, .8, y) * ss(.1, .8, z) * mask; oz += S.lift * .006 * ss(.5, .9, y) * ss(.2, .9, z) * mask }
      if ((nombre.startsWith('flequillo') || nombre === 'largo-textura') && z > .35 && y < .55) { oz += .0025 * mask; if (nombre === 'largo-textura') ox += .004 * ss(.6, .2, y) * (x > 0 ? 1 : .2) * mask }
      hp.setXYZ(i, ox, oy, oz);
      const C = hcol.clone().multiplyScalar(.82 + .3 * RR());
      if (S.fade) C.lerp(skin.clone().multiplyScalar(.8), .5 * ss(.35, -.05, y) * ss(.45, .7, ax + (z < 0 ? .3 : 0)));
      if (S.buzz) C.lerp(skin.clone().multiplyScalar(.85), .3);
      if (S.raya && Math.abs(x - S.raya) < .02 && y > .4) C.lerp(skin, .6);
      hc[i * 4] = C.r; hc[i * 4 + 1] = C.g; hc[i * 4 + 2] = C.b; hc[i * 4 + 3] = ss(.08, .7, mask) }
    hg.setAttribute('color', new THREE.BufferAttribute(hc, 4));
    const idx = hg.index.array; const ni = []; for (let k = 0; k < idx.length; k += 3) if (keep[idx[k]] && keep[idx[k + 1]] && keep[idx[k + 2]]) ni.push(idx[k], idx[k + 1], idx[k + 2]);
    hg.setIndex(ni); hg.computeVertexNormals(); hg.attributes.uv.array.forEach((v, k, a) => { a[k] = v * (k % 2 ? 3 : 6) });
    const m = mk(hg, hairM); m.visible = nombre === c.corte; head.add(m); hairs[nombre] = m }
  const setHair = (n) => { for (const k in hairs) hairs[k].visible = k === n };
  // puntos de referencia de la cara (en coords de la cabeza) para el contorno
  const ref = { top: deformar(F, f, 0, .62, .78), chin: deformar(F, f, 0, -1, .02), l: null, r: null, frL: deformar(F, f, -.82, .42, .38), frR: deformar(F, f, .82, .42, .38), poL: deformar(F, f, -.97, .02, .2), poR: deformar(F, f, .97, .02, .2), maL: deformar(F, f, -.8, -.55, .2), maR: deformar(F, f, .8, -.55, .2) };
  const v = new THREE.Vector3();
  const proj = (camera, W, H, P, obj = head) => { v.set(P[0], P[1], P[2]); obj.localToWorld(v); v.project(camera); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * H] };
  // caja de la cara completa (pelo incluido) en pantalla: se proyectan los vértices extremos del casquete y la cara
  const extremos = []; { const pp = g.attributes.position; for (let i = 0; i < pp.count; i += 7) extremos.push([pp.getX(i), pp.getY(i), pp.getZ(i)]); for (const k in hairs) { const hp2 = hairs[k].geometry.attributes.position; for (let i = 0; i < hp2.count; i += 23) extremos.push([hp2.getX(i), hp2.getY(i), hp2.getZ(i), k]) } }
  const faceBox = (camera, W, H) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of extremos) { if (e[3] && !hairs[e[3]].visible) continue; const [sx, sy] = proj(camera, W, H, e); x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy) } return { x0, y0, x1, y1 } };
  const blink = (t) => { const ph = (t + c.seed * 1.7) % 4.1; const k = ph < .14 ? Math.sin(ph / .14 * Math.PI) : 0; for (const e of ojos) e.userData.lid.rotation.x = -1.0 + k * 1.5 };
  const look = (yaw, pitch) => { for (const e of ojos) { e.rotation.y = -Math.PI / 2 + yaw; e.rotation.z = pitch } };
  return { root, head, cara, hairs, setHair, faceBox, proj, ref, blink, look, forma: c.forma, F, cfg: c };
}
