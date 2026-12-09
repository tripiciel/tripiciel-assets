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
  // mapa equirectangular del globo: esclerótica blanca con venitas y borde rosado, iris de ~12° de radio angular en el frente (u=.5)
  return cvTex(THREE, 'iris2-' + color, 512, 256, (x) => { const R = rngf(7); const g0 = x.createLinearGradient(0, 0, 512, 0); g0.addColorStop(0, '#d9b8b0'); g0.addColorStop(.3, '#f1ebe6'); g0.addColorStop(.5, '#f6f2ee'); g0.addColorStop(.7, '#f1ebe6'); g0.addColorStop(1, '#d9b8b0'); x.fillStyle = g0; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = 'rgba(190,70,60,.18)'; for (let k = 0; k < 40; k++) { x.lineWidth = .6; x.beginPath(); let px = R() < .5 ? 150 + R() * 40 : 320 + R() * 40, py = 100 + R() * 56; x.moveTo(px, py); for (let q = 0; q < 4; q++) { px += (px < 256 ? -1 : 1) * (8 + R() * 10); py += (R() - .5) * 10; x.lineTo(px, py) } x.stroke() }
    const c = new THREE.Color(color); const cx = 256, cy = 128, rx = 30, ry = 30; const g = x.createRadialGradient(cx, cy, 4, cx, cy, rx); g.addColorStop(0, '#' + c.clone().multiplyScalar(.45).getHexString()); g.addColorStop(.55, '#' + c.getHexString()); g.addColorStop(.85, '#' + c.clone().multiplyScalar(.75).getHexString()); g.addColorStop(1, '#' + c.clone().multiplyScalar(.3).getHexString());
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); for (let k = 0; k < 120; k++) { const a = R() * 6.28; x.strokeStyle = `rgba(0,0,0,${R() * .22})`; x.beginPath(); x.moveTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); x.lineTo(cx + Math.cos(a) * 29, cy + Math.sin(a) * 29); x.stroke() }
    x.fillStyle = '#070504'; x.beginPath(); x.ellipse(cx, cy, 11, 11, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,14,10,.85)'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.stroke() }, true);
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
function headGeo(THREE, f, ws = 72, hs = 56) {
  const g = new THREE.SphereGeometry(1, ws, hs); const p = g.attributes.position; const v = new THREE.Vector3();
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

// ---------- cuerpo continuo: campo de distancia (elipsoides + conos redondeados unidos con mínimo suave) → surface nets → SkinnedMesh ----------
function sdEll(x, y, z, rx, ry, rz) { const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz) }
function sdRC(px, py, pz, a, b, r1, r2) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; const l2 = bx * bx + by * by + bz * bz; const rr = r1 - r2; const a2 = l2 - rr * rr; const il2 = 1 / l2;
  const qx = px - a[0], qy = py - a[1], qz = pz - a[2]; const y = qx * bx + qy * by + qz * bz; const z = y - l2;
  const xx = qx * l2 - bx * y, xy = qy * l2 - by * y, xz = qz * l2 - bz * y; const x2 = xx * xx + xy * xy + xz * xz; const y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25 };
// prims: {b: hueso, t:'e'|'c', p:[x,y,z] / a,b, r:[rx,ry,rz] / r1,r2, k}
export function campoCuerpo(THREE, J, prims) {
  const inv = {}; for (const P of prims) if (!inv[P.b]) { const m = new THREE.Matrix4().copy(J[P.b].matrixWorld).invert(); inv[P.b] = m.elements }
  const d = new Float64Array(prims.length);
  const f = (x, y, z, out) => { let D = 1e9;
    for (let i = 0; i < prims.length; i++) { const P = prims[i], e = inv[P.b]; const lx = e[0] * x + e[4] * y + e[8] * z + e[12], ly = e[1] * x + e[5] * y + e[9] * z + e[13], lz = e[2] * x + e[6] * y + e[10] * z + e[14];
      const di = P.t === 'e' ? sdEll(lx - P.p[0], ly - P.p[1], lz - P.p[2], P.r[0], P.r[1], P.r[2]) : sdRC(lx, ly, lz, P.a, P.bb, P.r1, P.r2); d[i] = di; D = i ? smin(D, di, P.k || .03) : di }
    if (out) out.set(d); return D };
  return f;
}
export function mallaCuerpo(THREE, J, prims, box, h, region) {
  const f = campoCuerpo(THREE, J, prims);
  const [x0, y0, z0, x1, y1, z1] = box; const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
  const F = new Float32Array(nx * ny * nz); const I = (i, j, k) => i + nx * (j + ny * k);
  // grilla gruesa primero (paso 4h); solo se evalúa fino cerca de la superficie
  const Q = 4, mx = Math.ceil((nx - 1) / Q) + 1, my = Math.ceil((ny - 1) / Q) + 1, mz = Math.ceil((nz - 1) / Q) + 1; const G = new Float32Array(mx * my * mz); const IG = (i, j, k) => i + mx * (j + my * k);
  for (let k = 0; k < mz; k++) for (let j = 0; j < my; j++) for (let i = 0; i < mx; i++) G[IG(i, j, k)] = f(x0 + i * Q * h, y0 + j * Q * h, z0 + k * Q * h);
  const lim = Q * h * 1.8;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const gi = Math.min(mx - 2, i / Q | 0), gj = Math.min(my - 2, j / Q | 0), gk = Math.min(mz - 2, k / Q | 0); const u = i / Q - gi, vv = j / Q - gj, w = k / Q - gk;
    const c00 = G[IG(gi, gj, gk)] * (1 - u) + G[IG(gi + 1, gj, gk)] * u, c10 = G[IG(gi, gj + 1, gk)] * (1 - u) + G[IG(gi + 1, gj + 1, gk)] * u, c01 = G[IG(gi, gj, gk + 1)] * (1 - u) + G[IG(gi + 1, gj, gk + 1)] * u, c11 = G[IG(gi, gj + 1, gk + 1)] * (1 - u) + G[IG(gi + 1, gj + 1, gk + 1)] * u;
    const est = (c00 * (1 - vv) + c10 * vv) * (1 - w) + (c01 * (1 - vv) + c11 * vv) * w;
    F[I(i, j, k)] = Math.abs(est) > lim ? est : f(x0 + i * h, y0 + j * h, z0 + k * h) }
  const CX = nx - 1, CY = ny - 1, CZ = nz - 1; const cell = new Int32Array(CX * CY * CZ).fill(-1); const C = (i, j, k) => i + CX * (j + CY * k);
  const E = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const x = a ^ b; if (x === 1 || x === 2 || x === 4) E.push([a, b]) }
  const pos = []; const v = new Float32Array(8);
  for (let k = 0; k < CZ; k++) for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = F[I(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2 & 1))]; if (v[c] < 0) m |= 1 << c }
    if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2 & 1) + ((b >> 2 & 1) - (a >> 2 & 1)) * t; n++ }
    cell[C(i, j, k)] = pos.length / 3; pos.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h) }
  const tri = [];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = F[I(i, j, k)] < 0;
    if (a !== (F[I(i + 1, j, k)] < 0)) { const q = [C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k)].map(c => cell[c]); tri.push(q[0], q[1], q[2], q[0], q[2], q[3]) }
    if (a !== (F[I(i, j + 1, k)] < 0)) { const q = [C(i - 1, j, k - 1), C(i, j, k - 1), C(i, j, k), C(i - 1, j, k)].map(c => cell[c]); tri.push(q[0], q[1], q[2], q[0], q[2], q[3]) }
    if (a !== (F[I(i, j, k + 1)] < 0)) { const q = [C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k)].map(c => cell[c]); tri.push(q[0], q[1], q[2], q[0], q[2], q[3]) } }
  // proyectar al nivel cero, normales por gradiente
  const nv = pos.length / 3; const nor = new Float32Array(nv * 3); const e = h * .5; const dd = new Float64Array(prims.length);
  for (let s = 0; s < nv; s++) { let x = pos[s * 3], y = pos[s * 3 + 1], z = pos[s * 3 + 2];
    { const D = f(x, y, z); const gx = f(x + e, y, z) - D, gy = f(x, y + e, z) - D, gz = f(x, y, z + e) - D; const l = Math.hypot(gx, gy, gz) || 1; x -= gx / l * D; y -= gy / l * D; z -= gz / l * D; nor[s * 3] = gx / l; nor[s * 3 + 1] = gy / l; nor[s * 3 + 2] = gz / l }
    pos[s * 3] = x; pos[s * 3 + 1] = y; pos[s * 3 + 2] = z }
  // orientar triángulos según la normal
  for (let t = 0; t < tri.length; t += 3) { const A = tri[t], B = tri[t + 1], Cc = tri[t + 2];
    const ux = pos[B * 3] - pos[A * 3], uy = pos[B * 3 + 1] - pos[A * 3 + 1], uz = pos[B * 3 + 2] - pos[A * 3 + 2], wx = pos[Cc * 3] - pos[A * 3], wy = pos[Cc * 3 + 1] - pos[A * 3 + 1], wz = pos[Cc * 3 + 2] - pos[A * 3 + 2];
    const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx; if (cx * nor[A * 3] + cy * nor[A * 3 + 1] + cz * nor[A * 3 + 2] < 0) { tri[t + 1] = Cc; tri[t + 2] = B } }
  // pesos: mínimo suave de las distancias de cada primitiva, agrupado por hueso
  const names = [...new Set(prims.map(p => p.b))]; const bi = Object.fromEntries(names.map((n, i) => [n, i]));
  const sI = new Uint16Array(nv * 4), sW = new Float32Array(nv * 4), reg = new Uint8Array(nv), uv = new Float32Array(nv * 2); const w = new Float64Array(names.length);
  for (let s = 0; s < nv; s++) { const x = pos[s * 3], y = pos[s * 3 + 1], z = pos[s * 3 + 2]; f(x, y, z, dd); let mn = 1e9; for (let i = 0; i < prims.length; i++) mn = Math.min(mn, dd[i]);
    w.fill(0); for (let i = 0; i < prims.length; i++) w[bi[prims[i].b]] += Math.exp(-(dd[i] - mn) / (prims[i].suave || .014));
    const ord = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4); let tot = 0; ord.forEach(o => tot += w[o]);
    ord.forEach((o, q) => { sI[s * 4 + q] = o; sW[s * 4 + q] = w[o] / tot }); reg[s] = region(names[ord[0]], x, y, z);
    uv[s * 2] = (x + z) * 4; uv[s * 2 + 1] = y * 3 }
  return { pos: new Float32Array(pos), nor, tri, sI, sW, reg, uv, names, f };
}

// cinta (o solapa) apoyada sobre la superficie: proyecta cada punto al campo del cuerpo (pose de enlace) con separación "off"; ancho "wd" tangente a la piel
function cintaSobre(THREE, J, bone, pts, wd, off, modo) {
  const B = J[bone]; const f = J.campo; const w = new THREE.Vector3(), n = new THREE.Vector3(); const e = .0008; const C = [], N = [];
  for (const p0 of pts) { w.copy(p0); B.localToWorld(w);
    if (modo === 1) { // solapa: rayo desde adelante hacia atrás
      for (let k = 0; k < 400 && f(w.x, w.y, w.z) > off; k++) w.z -= .0008 }
    for (let it = 0; it < 8; it++) { const D = f(w.x, w.y, w.z) - off; n.set(f(w.x + e, w.y, w.z) - f(w.x - e, w.y, w.z), f(w.x, w.y + e, w.z) - f(w.x, w.y - e, w.z), f(w.x, w.y, w.z + e) - f(w.x, w.y, w.z - e)).normalize(); w.addScaledVector(n, -D) }
    C.push(B.worldToLocal(w.clone())); N.push(n.clone()) }
  const pos = [], uv = [], ind = []; const t = new THREE.Vector3(), sd = new THREE.Vector3();
  C.forEach((p, i) => { t.copy(C[Math.min(C.length - 1, i + 1)]).sub(C[Math.max(0, i - 1)]).normalize(); sd.crossVectors(t, N[i]).normalize().multiplyScalar(wd);
    pos.push(p.x - sd.x, p.y - sd.y, p.z - sd.z, p.x + sd.x, p.y + sd.y, p.z + sd.z); uv.push(i / (C.length - 1) * 4, 0, i / (C.length - 1) * 4, 1); if (i) { const a = i * 2; ind.push(a - 2, a - 1, a, a - 1, a + 1, a) } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); g.userData.centro = C; return g;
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
  const grp = (name, parent, x = 0, y = 0, z = 0) => { const g = new THREE.Bone(); g.name = name; g.position.set(x, y, z); parent.add(g); J[name] = g; return g };
  // ---------- medidas ----------
  const hipH = .93 * S, kneeH = .49 * S, ankH = .075 * S, shH = 1.44 * S, neckH = 1.5 * S;
  const thighL = hipH - .05 * S - kneeH, shinL = kneeH - ankH; const shW = (c.mujer ? .175 : .195) * S * (0.94 + .06 * W);
  const hips = grp('hips', root, 0, hipH, 0);
  const spine = grp('spine', hips, 0, .02 * S, 0);
  const chest = grp('chest', spine, 0, .3 * S, 0);
  // ---------- cuello y cabeza ----------
  const neck = grp('neck', chest, 0, neckH - hipH - .32 * S - .02 * S, -.01);
  const head = grp('head', neck, 0, .072 * S, .008 * S);
  const H0pose = (p) => { Object.values(J).forEach(b => b.isBone && b.rotation.set(0, 0, 0)); J.shL.rotation.z = p.shZL; J.shR.rotation.z = -p.shZR };
  // ---------- esqueleto de brazos y piernas ----------
  for (const sd of [1, -1]) { const L = sd > 0 ? 'L' : 'R';
    const sh = grp('sh' + L, chest, sd * (shW - .012 * S), (shH - hipH - .32 * S) - .035 * S, -.01); const el = grp('el' + L, sh, 0, -.29 * S, 0); grp('wr' + L, el, 0, -.25 * S, 0);
    const hp = grp('hip' + L, hips, sd * .088 * S * W, -.05 * S, 0); const kn = grp('kn' + L, hp, 0, -thighL, 0); grp('an' + L, kn, 0, -shinL, 0) }
  // ---------- cuerpo continuo (una sola malla con piel: hombros, axilas, cadera y cuello sin costuras) ----------
  {
    const mu = c.mujer, Wc = (mu ? .9 : 1) * (.94 + .06 * W), pz = c.panza || 0; const s3 = (a) => a.map(q => q * S);
    const sw = shW - .012 * S; const loose = c.pant.tipo === 'jean' ? 1 : 1.06; const sl = c.torso.tipo === 'saco' || c.torso.tipo === 'buzo' ? 1.08 : 1;
    const P = [
      { b: 'hips', t: 'e', p: s3([0, -.03, 0]), r: s3([.165 * W * (mu ? 1.07 : 1), .12, .115 * W]), k: .06 * S },
      { b: 'hips', t: 'e', p: s3([.064, -.08, -.04]), r: s3([.082 * W, .09, .08 * W * (mu ? 1.1 : 1)]), k: .04 * S },
      { b: 'hips', t: 'e', p: s3([-.064, -.08, -.04]), r: s3([.082 * W, .09, .08 * W * (mu ? 1.1 : 1)]), k: .04 * S },
      { b: 'spine', t: 'e', p: s3([0, .14, .008 + .03 * pz]), r: s3([.148 * W * (mu ? .88 : 1) * (1 + .12 * pz), .15, (.1 + .05 * pz) * W]), k: .07 * S },
      { b: 'chest', t: 'e', p: s3([0, .0, 0]), r: s3([.158 * Wc * sl, .17, .108 * (mu ? .95 : 1)]), k: .06 * S },
      { b: 'chest', t: 'e', p: s3([0, .115, -.01]), r: [sw * .93, .07 * S, .092 * S], k: .05 * S },
      { b: 'chest', t: 'c', a: s3([0, .2, -.025]), bb: [sw - .03 * S, .155 * S, -.02 * S], r1: .058 * S, r2: .045 * S, k: .04 * S },
      { b: 'chest', t: 'c', a: s3([0, .2, -.025]), bb: [-(sw - .03 * S), .155 * S, -.02 * S], r1: .058 * S, r2: .045 * S, k: .04 * S },
      ...(mu ? [[.058], [-.058]].map(([x]) => ({ b: 'chest', t: 'e', p: s3([x, .035, .072]), r: s3([.064, .06, .052]), k: .035 * S }))
        : [[.065], [-.065]].map(([x]) => ({ b: 'chest', t: 'e', p: s3([x, .07, .06]), r: s3([.072, .052, .045]), k: .035 * S }))),
      { b: 'neck', t: 'c', a: s3([0, -.05, -.012]), bb: s3([0, .085, .0]), r1: .056 * S * (mu ? .84 : 1), r2: .046 * S * (mu ? .84 : 1), k: .035 * S },
    ];
    for (const L of ['L', 'R']) {
      P.push({ b: 'sh' + L, t: 'e', p: s3([0, -.04, 0]), r: s3([.05 * sl, .075, .054 * sl]), k: .035 * S },
        { b: 'sh' + L, t: 'c', a: s3([0, -.02, 0]), bb: s3([0, -.27, 0]), r1: .047 * S * sl * (mu ? .9 : 1), r2: .037 * S * sl * (mu ? .9 : 1), k: .025 * S },
        { b: 'sh' + L, t: 'e', p: s3([0, -.15, .01]), r: s3([.036, .08, .039]).map(q => q * (mu ? .88 : 1) * sl), k: .025 * S },
        { b: 'el' + L, t: 'c', a: s3([0, .01, 0]), bb: s3([0, -.235, 0]), r1: .038 * S * (mu ? .9 : 1) * sl, r2: .027 * S * (mu ? .9 : 1), k: .02 * S },
        { b: 'el' + L, t: 'e', p: s3([0, -.07, .002]), r: s3([.042, .085, .037]).map(q => q * (mu ? .88 : 1) * sl), k: .025 * S },
        { b: 'hip' + L, t: 'c', a: s3([0, .02, 0]), bb: [0, -thighL, 0], r1: .09 * S * W * loose, r2: .057 * S * loose, k: .04 * S },
        { b: 'hip' + L, t: 'e', p: s3([0, -.16, .022]), r: s3([.072 * W, .17, .07]).map(q => q * loose), k: .03 * S },
        { b: 'kn' + L, t: 'c', a: s3([0, .0, 0]), bb: [0, -shinL + .01 * S, 0], r1: .056 * S * loose, r2: .044 * S * loose, k: .025 * S },
        { b: 'kn' + L, t: 'e', p: s3([0, -.13, -.022]), r: s3([.054, .11, .056]).map(q => q * loose), k: .03 * S });
    }
    // pose de enlace: brazos en A (separados del torso)
    H0pose({ shZL: .42, shZR: .42, elXL: 0, elXR: 0, wrYL: 1.35, wrYR: 1.35 }); root.updateMatrixWorld(true);
    const beltY = hipH + .015 * S; const mangaCorta = !!c.torso.mangaCorta; const v3 = new V();
    const NL = (z) => z > 0 ? .198 : .222; // escote (y local del pecho)
    const region = (b, x, y, z) => { if (b === 'neck' || b === 'head') return (y - chestY) / S < NL(z) - .03 ? 1 : 0; if ((b === 'chest') && (y - chestY) / S >= NL(z) && Math.hypot(x, z + .012 * S) < .085 * S) return 0; if (b.startsWith('el')) return mangaCorta ? 0 : 3;
      if (b.startsWith('sh')) { if (!mangaCorta) return 3; v3.set(x, y, z); J[b].worldToLocal(v3); return v3.y < -.12 * S ? 0 : 3 }
      if (b.startsWith('hip') || b.startsWith('kn')) return 2; if (y < beltY) return 2; const ly = (y - chestY) / S, ax = Math.abs(x) / S;
      if (c.torso.tipo === 'saco' && z > 0 && ly < .215 && ly > -.36 && ax < .03 + .035 * Math.max(0, Math.min(1, (ly + .36) / .57))) return 4;
      if (c.torso.tipo === 'camisa' && z > 0 && ax < .004 && ly < .2) return 5;
      if (c.torso.tipo === 'campera' && z > 0 && ax < .005) return 5; return 1 };
    const chestY = new V().setFromMatrixPosition(J.chest.matrixWorld).y;
    const M = mallaCuerpo(THREE, J, P, [-.55 * S, .02 * S, -.26 * S, .55 * S, 1.62 * S, .26 * S], .0105 * S, region);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(M.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(M.uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(M.sI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(M.sW, 4));
    const groups = [[], [], [], [], [], []]; for (let t = 0; t < M.tri.length; t += 3) { const r = [M.reg[M.tri[t]], M.reg[M.tri[t + 1]], M.reg[M.tri[t + 2]]]; const rr = r[0] === r[1] || r[0] === r[2] ? r[0] : r[1]; groups[rr].push(M.tri[t], M.tri[t + 1], M.tri[t + 2]) }
    const idx = []; groups.forEach((gr, m) => { g.addGroup(idx.length, gr.length, m); idx.push(...gr) }); g.setIndex(idx);
    const body = new THREE.SkinnedMesh(g, [piel, top, pant, manga, new THREE.MeshPhysicalMaterial({ color: c.torso.interior ?? 0xf2f0ea, roughness: .9, normalMap: clothMaps(THREE, 'algodon'), normalScale: new THREE.Vector2(.5, .5), sheen: .5, sheenColor: new THREE.Color(0xffffff) }), (() => { const q = top.clone(); q.color = new THREE.Color(c.torso.color).multiplyScalar(.62); return q })()]); body.castShadow = body.receiveShadow = true; body.frustumCulled = false; root.add(body);
    body.bind(new THREE.Skeleton(M.names.map(n => J[n])), body.matrixWorld); J.body = body; J.campo = M.f;
    // punto de la superficie (en coordenadas del hueso) siguiendo un rayo desde adentro
    J.frente = (bone, x, y, dir = 1, off = 0) => { const o = new V(); for (let z = .3 * S; z > -.3 * S; z -= .0015 * S) { o.set(x, y, z * dir); const w = J[bone].localToWorld(o.clone()); if (M.f(w.x, w.y, w.z) < 0) return z * dir + dir * off } return 0 };
    // proyecta un punto (coordenadas del hueso) a la superficie + separación
    // dobladillos que tapan el borde entre telas: cintura (remera sobre pantalón) y manga corta
    { const ring = (bone, y, r, n = 48) => { const q = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; q.push(new V(Math.sin(a) * r, y, Math.cos(a) * r)) } return q };
      const wb = mk(cintaSobre(THREE, J, 'hips', ring('hips', .015 * S, .24 * S), .011 * S, .0035 * S, 0), top); J.hips.add(wb);
      { const q = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; q.push(new V(Math.sin(a) * .075 * S, (Math.cos(a) > 0 ? .198 : .222) * S + (Math.cos(a) > 0 ? 0 : 0), Math.cos(a) * .075 * S - .012 * S)) }
        if (c.torso.tipo !== 'buzo' && c.torso.tipo !== 'camisa') J.chest.add(mk(cintaSobre(THREE, J, 'chest', q, .008 * S, .003 * S, 0), c.torso.tipo === 'saco' ? new THREE.MeshPhysicalMaterial({ color: c.torso.interior ?? 0xf2f0ea, roughness: .9 }) : top)) }
      if (c.torso.mangaCorta) for (const L of ['L', 'R']) J['sh' + L].add(mk(cintaSobre(THREE, J, 'sh' + L, ring('sh' + L, -.12 * S, .09 * S, 24), .008 * S, .003 * S, 0), manga)) }
    J.sobre = (bone, p, off) => { const w = J[bone].localToWorld(p.clone()); const e = .001; for (let it = 0; it < 6; it++) { const D = M.f(w.x, w.y, w.z) - off; const gx = M.f(w.x + e, w.y, w.z) - M.f(w.x - e, w.y, w.z), gy = M.f(w.x, w.y + e, w.z) - M.f(w.x, w.y - e, w.z), gz = M.f(w.x, w.y, w.z + e) - M.f(w.x, w.y, w.z - e); const l = Math.hypot(gx, gy, gz) || 1; w.x -= gx / l * D; w.y -= gy / l * D; w.z -= gz / l * D } return J[bone].worldToLocal(w) };
  }
  const hg = headGeo(THREE, f, 96, 72); hg.scale(S, S, S); head.scale.setScalar(1.06);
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
  for (const sd of [-1, 1]) { const eg = new THREE.Group(); eg.position.set(sd * .074 * S * f.ancho, HC - .004 * S, -.008 * S); eg.rotation.set(0, sd * (Math.PI / 2 - .45), sd * -.12); head.add(eg);
    const lobe = mk(new THREE.SphereGeometry(.03 * S, 20, 14), piel); lobe.scale.set(.62, 1, .28); lobe.position.z = .003 * S; eg.add(lobe); // concha
    const rim = mk(new THREE.TorusGeometry(.024 * S, .0055 * S, 8, 28, Math.PI * 1.55), piel); rim.scale.set(.7, 1.15, 1); rim.rotation.z = -Math.PI * .25; rim.position.z = .006 * S; eg.add(rim); // hélix
    const lb = mk(new THREE.SphereGeometry(.009 * S, 10, 8), piel); lb.scale.set(1, 1.2, .6); lb.position.set(0, -.026 * S, .004 * S); eg.add(lb) } // lóbulo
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
    const hl = c.peinado === 'rapado' ? .55 : c.peinado === 'recogido' ? .62 : .66; const melena = c.peinado === 'melena'; // hasta dónde baja adelante
    const cg = headGeo(THREE, f, 200, 150); const p = cg.attributes.position; const v = new V(); const keep = [];
    const idx = cg.index.array; const nidx = []; const ca = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const y = v.y / .118, z = v.z / .1, x = v.x / .079; const front = z > .55 && y < hl - .2 + .6 * (1 - Math.abs(x)) * 0 ; const side = Math.abs(x) > .8 && y < -.05 && z > -.3; const hline = .5 - .34 * x * x + .06 * (c.peinado === 'recogido') - .05 * (c.peinado === 'ondulado');
      // alfa suave por vértice (línea de pelo curva, sin escalones): alphaTest la recorta interpolada
      let a = 1; if (z > .1) a = Math.min(a, (y - hline) / .05 + .5); a = Math.min(a, (y - (-.72 + .67 * ss(-.5, .1, z) + .15 * ss(-.2, .3, z))) / .06 + .5); if (Math.abs(x) > .55 && z > -.25) a = Math.min(a, (y - .22) / .05 + .5);
      a = Math.max(0, Math.min(1, a)); ca[i * 4] = ca[i * 4 + 1] = ca[i * 4 + 2] = 1; ca[i * 4 + 3] = a; keep[i] = a > 0 || true;
      if (c.peinado === 'calvo') { a = Math.max(0, Math.min(a, (.12 - y - .25 * Math.max(0, z)) / .05 + .5)); ca[i * 4 + 3] = a }
      if (c.peinado === 'melena') { a = Math.max(a, Math.min(1, (z < .45 ? 1 : 0) * ((y + .95) / .05))); ca[i * 4 + 3] = Math.max(0, Math.min(1, a)) }
      const th = { rapado: 1.025, ondulado: 1.09, rulos: 1.16, melena: 1.1, calvo: 1.02, rodete: 1.05 }[c.peinado] || 1.06;
      const tuft = .012 * Math.sin(x * 23 + y * 7) * Math.sin(y * 19 - z * 11) + .008 * Math.sin(x * 41 - z * 37 + y * 13);
      const bump = c.peinado === 'ondulado' ? 1 + .025 * Math.sin(x * 18) * Math.sin(y * 15 + z * 9) : c.peinado === 'rulos' ? 1 + .05 * Math.abs(Math.sin(x * 26 + z * 5) * Math.sin(y * 24 + x * 3) * Math.sin(z * 22 - y * 4)) : c.peinado === 'rapado' || c.peinado === 'calvo' ? 1 : 1 + tuft;
      if (c.peinado === 'melena' && y < -.1) { const k = ss(-.1, -.95, y); v.x *= 1 + .18 * k; v.z = v.z * (1 + .12 * k) - .01 * k } p.setXYZ(i, v.x * th * bump, v.y * th * (y > 0 ? 1.03 : 1) * bump + .003, v.z * th * bump - .002) }
    for (let k = 0; k < idx.length; k += 3) if (keep[idx[k]] && keep[idx[k + 1]] && keep[idx[k + 2]]) nidx.push(idx[k], idx[k + 1], idx[k + 2]);
    cg.setIndex(nidx); cg.setAttribute('color', new THREE.BufferAttribute(ca, 4)); cg.scale(S, S, S); cg.computeVertexNormals(); const capM = hairM.clone(); capM.vertexColors = true; capM.alphaTest = .5; const cap = mk(cg, capM); cap.position.y = HC; head.add(cap); J.hair = cap;
    if (c.peinado === 'rodete') { const bun = mk(new THREE.SphereGeometry(.036 * S, 20, 14), hairM); bun.scale.set(1, .85, .9); bun.position.set(0, HC + .085 * S, -.085 * S); head.add(bun) }
    if (c.peinado === 'recogido') { // cola de caballo atada atrás + gomita
      const tie = mk(new THREE.TorusGeometry(.012 * S, .004 * S, 8, 16), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .6 })); tie.position.set(0, HC + .03 * S, -.1 * S); tie.rotation.x = .3; head.add(tie);
      const tail = new THREE.Group(); tail.position.copy(tie.position); head.add(tail); J.tail = tail;
      const cu = new THREE.CatmullRomCurve3([new V(0, 0, 0), new V(0, -.04, -.03), new V(0, -.1, -.035), new V(0, -.17, -.02), new V(0, -.22, .0)].map(q => q.multiplyScalar(S)));
      const tg = new THREE.TubeGeometry(cu, 24, .02 * S, 12); const tp = tg.attributes.position; // afinar hacia la punta
      const vv = new V(); for (let i = 0; i < tp.count; i++) { vv.fromBufferAttribute(tp, i); const u = Math.max(0, Math.min(1, -vv.y / (.22 * S))); const cc = cu.getPointAt(u); const k = 1 - .75 * u * u + .25 * Math.sin(u * Math.PI) ; tp.setXYZ(i, cc.x + (vv.x - cc.x) * k, vv.y, cc.z + (vv.z - cc.z) * k) }
      tg.computeVertexNormals(); tail.add(mk(tg, hairM));
    }
  }
  // barba / sombra de barba por color de vértice con alfa
  if (c.barba > 0) {
    const bgG = headGeo(THREE, f); const p = bgG.attributes.position; const col = new Float32Array(p.count * 4); const v = new V(); const R = rngf(c.seed * 9 + 1);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const x = v.x / .079, y = v.y / .118, z = v.z / .1;
      let a = ss(-.25, -.5, y) * ss(-.35, .2, z) ; a *= 1 - Math.exp(-(x * x / .02 + (y + .56) ** 2 / .006)) * .9; // sin pelo sobre los labios
      a = Math.max(a, Math.exp(-(x * x / .05 + (y + .47) ** 2 / .002)) * ss(.3, .8, z)); // bigote
      a *= c.barba * .7 * (.75 + .25 * R()) * ss(.95, .55, Math.abs(x)); col[i * 4] = hairCol.r * .7; col[i * 4 + 1] = hairCol.g * .7; col[i * 4 + 2] = hairCol.b * .7; col[i * 4 + 3] = Math.min(1, a);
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
    const cordM = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: .7 });
    for (const sd of [-1, 1]) { const cd = mk(new THREE.CylinderGeometry(.003 * S, .003 * S, .12 * S, 6), cordM); cd.position.set(sd * .03 * S, .14 * S, J.frente('chest', sd * .03 * S, .14 * S, 1, .004 * S)); cd.rotation.x = -.35; chest.add(cd) }
    if (c.logoTex) { // monograma TL bordado en un círculo, lado izquierdo del pecho
      const lg = mk(new THREE.CircleGeometry(.026 * S, 40), new THREE.MeshStandardMaterial({ map: c.logoTex, roughness: .8, transparent: true, normalMap: clothMaps(THREE, 'punto'), normalScale: new THREE.Vector2(.6, .6) }));
      lg.position.set(.072 * S, .1 * S, J.frente('chest', .072 * S, .1 * S, 1, .0025 * S)); lg.rotation.y = .3; lg.rotation.x = -.25; chest.add(lg); J.logo = lg }
  }
  if (c.torso.tipo === 'saco') { // blazer abierto sobre remera blanca: panel blanco en V + solapas
    const lapM = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c.torso.color).multiplyScalar(.9), roughness: .85, normalMap: clothMaps(THREE, 'saco'), side: THREE.DoubleSide });
    for (const sd of [-1, 1]) { const pts = []; for (let i = 0; i <= 16; i++) { const ly = .215 - i / 16 * .4; const ax = .03 + .035 * (ly + .36) / .57; pts.push([sd * ax * S, ly * S]) }
      chest.add(mk(cintaSobre(THREE, J, 'chest', pts.map(([x, y]) => new V(x + sd * .011 * S, y, .2 * S)), .022 * S, .004 * S, 1), lapM)) }
    const btn = mk(new THREE.CylinderGeometry(.006 * S, .006 * S, .004 * S, 12), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: .4 })); btn.rotation.x = Math.PI / 2; btn.position.set(.075 * S, -.15 * S, J.frente('chest', .075 * S, -.15 * S, 1, .003 * S)); chest.add(btn);
  }
  if (c.torso.tipo === 'camisa') { const col = mk(new THREE.TorusGeometry(.06 * S, .008 * S, 6, 24), top); col.rotation.x = Math.PI / 2 - .2; col.scale.set(1, .7, 1); col.position.set(0, .205 * S, 0); chest.add(col) }
  if (c.cinta) { // cinta métrica apoyada sobre nuca, trapecios y pecho: cada punto proyectado a la superficie del cuerpo + 5 mm
    const cm = new THREE.MeshStandardMaterial({ map: cvTex(THREE, 'cinta', 512, 16, (x, w, h) => { x.fillStyle = '#f2c230'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1b1b'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 1, i % 40 ? 4 : 8) }), roughness: .5, side: THREE.DoubleSide });
    const path = []; const ctrl = (sd) => [[0, .228, -.1], [sd * .035, .236, -.09], [sd * .06, .232, -.05], [sd * .07, .21, .0], [sd * .074, .17, .06], [sd * .076, .1, .1], [sd * .076, .0, .12], [sd * .074, -.11, .12]];
    const cu = new THREE.CatmullRomCurve3([...ctrl(-1).reverse(), ...ctrl(1).slice(1)].map(q => new V(...q).multiplyScalar(S)));
    const g = cintaSobre(THREE, J, 'chest', cu.getPoints(60), .0095 * S, .005 * S, 0); const cmm = mk(g, cm); chest.add(cmm); J.cinta = cmm; J.cintaPts = g.userData.centro;
  }
  // ---------- manos: palma con espesor, dedos de 3 falanges que se afinan, nudillos, uñas, pulgar desde el costado ----------
  const handFinger = []; const nailM = new THREE.MeshPhysicalMaterial({ color: skinCol.clone().lerp(new THREE.Color(0xf0cfc4), .3), roughness: .35, clearcoat: .4 });
  if (!c.torso.mangaCorta) for (const L of ['L', 'R']) { const cuff = mk(new THREE.TorusGeometry(.029 * S, .006 * S, 8, 20), manga); cuff.rotation.x = Math.PI / 2; cuff.position.y = -.232 * S; J['el' + L].add(cuff) }
  for (const sd of [1, -1]) { const L = sd > 0 ? 'L' : 'R'; const wr = J['wr' + L]; const m = sd; const hs = c.mujer ? .9 : 1;
    const pg = new THREE.SphereGeometry(1, 28, 20); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const sx = Math.sign(x) * Math.pow(Math.abs(x), .55), sy = Math.sign(y) * Math.pow(Math.abs(y), .7), sz = Math.sign(z) * Math.pow(Math.abs(z), .85);
      p.setXYZ(i, sx * .04 * S * hs * (1 - .12 * sy), sy * .047 * S * hs, sz * .0145 * S * hs * (1 - .2 * Math.max(0, -sy)) + (z > 0 ? -.002 * S * sx * sx : 0)) } pg.computeVertexNormals() }
    const palm = mk(pg, piel); palm.position.y = -.05 * S * hs; wr.add(palm);
    const then = mk(new THREE.SphereGeometry(1, 16, 12), piel); then.scale.set(.019 * S * hs, .03 * S * hs, .015 * S * hs); then.position.set(m * .024 * S * hs, -.042 * S * hs, .006 * S); then.rotation.z = m * .35; wr.add(then);
    const FL = [.078, .087, .081, .064].map(q => q * S * hs), FR = [.0098, .0103, .0097, .0086].map(q => q * S * hs * (c.mujer ? .9 : 1));
    const fingers = [];
    for (let k = 0; k < 4; k++) { const fx = m * (.028 - k * .0185) * S * hs; const by = (-.094 + [.003, 0, .002, .008][k]) * S * hs;
      const fg = new THREE.Group(); fg.position.set(fx, by, -.001 * S); fg.userData.rz = m * (1.5 - k) * .045; fg.rotation.z = fg.userData.rz; wr.add(fg);
      const kn = mk(new THREE.SphereGeometry(FR[k] * 1.08, 12, 10), piel); kn.position.set(0, .002 * S, -.003 * S); fg.add(kn);
      const segs = []; let par = fg; const lens = [.47, .29, .24].map(q => q * FL[k]); const tap = [1, .87, .76];
      for (let q = 0; q < 3; q++) { const g = q ? new THREE.Group() : fg; if (q) { g.position.y = -lens[q - 1]; par.add(g) }
        const r = FR[k] * tap[q]; const cg = new THREE.CapsuleGeometry(r, Math.max(.001, lens[q] - r * .6), 4, 10).translate(0, -lens[q] / 2, 0); cg.scale(1, 1, .9); g.add(mk(cg, piel));
        if (q === 2) { const nl = mk(new THREE.SphereGeometry(1, 10, 8), nailM); nl.scale.set(r * .7, lens[q] * .3, r * .2); nl.position.set(0, -lens[q] * .64, -r * .86); g.add(nl) }
        segs.push(g); par = g }
      fingers.push(segs) }
    const th = new THREE.Group(); th.position.set(m * .03 * S * hs, -.02 * S * hs, .01 * S); th.userData.base = [-.35, 0, m * .62]; th.rotation.set(...th.userData.base); wr.add(th);
    const TL = [.042, .033, .027].map(q => q * S * hs), TR = [.0128, .0112, .0098].map(q => q * S * hs); const tsegs = []; let par = th;
    for (let q = 0; q < 3; q++) { const g = q ? new THREE.Group() : th; if (q) { g.position.y = -TL[q - 1]; par.add(g) }
      const cg = new THREE.CapsuleGeometry(TR[q], Math.max(.001, TL[q] - TR[q] * .6), 4, 10).translate(0, -TL[q] / 2, 0); cg.scale(1, 1, .88); g.add(mk(cg, piel));
      if (q === 2) { const nl = mk(new THREE.SphereGeometry(1, 10, 8), nailM); nl.scale.set(TR[q] * .7, TL[q] * .3, TR[q] * .2); nl.position.set(0, -TL[q] * .62, -TR[q] * .86); g.add(nl) }
      tsegs.push(g); par = g }
    handFinger.push({ L, fingers, thumb: tsegs });
  }
  // ---------- zapatos ----------
  for (const sd of [1, -1]) { const L = sd > 0 ? 'L' : 'R'; const an = J['an' + L]; const kn = J['kn' + L];
    const hem = mk(new THREE.TorusGeometry(.046 * S, .007 * S, 6, 20), pant); hem.rotation.x = Math.PI / 2; hem.position.y = -shinL + .022 * S; kn.add(hem);
    const fg = new THREE.SphereGeometry(1, 24, 14); { const p = fg.attributes.position; const v = new V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const y = Math.max(-.55, v.y); p.setXYZ(i, v.x * .047 * S * (1 + .15 * v.z), (y + .55) * .05 * S - .075 * S, v.z * .135 * S + .055 * S) } fg.computeVertexNormals() }
    an.add(mk(fg, zap)); const so = mk(new THREE.SphereGeometry(1, 24, 10), suela); so.scale.set(.052 * S, .011 * S, .143 * S); so.position.set(0, -.071 * S, .055 * S); an.add(so);
    J['sole' + L] = [new V(0, -.082 * S, -.08 * S), new V(0, -.082 * S, .19 * S), new V(.045 * S, -.08 * S, .05 * S), new V(-.045 * S, -.08 * S, .05 * S)];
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
      const cu = g('curl' + L, .25), gp = g('grip' + L, 0); const hf = handFinger.find(h => h.L === L);
      hf.fingers.forEach((sg3, k) => { const cc = Math.min(1.25, cu + gp * .15 * k); sg3[0].rotation.set(-cc * 1.0, 0, sg3[0].userData.rz * (1 - .6 * cc)); sg3[1].rotation.x = -cc * 1.35; sg3[2].rotation.x = -cc * .95 });
      const tb = hf.thumb[0].userData.base; hf.thumb[0].rotation.set(tb[0] - .25 * cu - .7 * gp, tb[1] - sg * .5 * gp, tb[2] - sg * .3 * gp); hf.thumb[1].rotation.x = -.35 * cu - .3 * gp; hf.thumb[2].rotation.x = -.45 * cu - .35 * gp;
    }
    if (J.tail) J.tail.rotation.set(g('tailX'), 0, g('tailZ'));
  };
  // IK de dos huesos: lleva la muñeca a T (mundo); el codo apunta hacia "pole" (mundo). Se llama después de pose().
  H.ik = (L, T, pole) => { const sh = J['sh' + L], el = J['el' + L], wr = J['wr' + L]; root.updateMatrixWorld(true);
    const S0 = sh.getWorldPosition(new V()); const l1 = .29 * S, l2 = .25 * S; const d = Math.min(l1 + l2 - 1e-4, Math.max(Math.abs(l1 - l2) + 1e-4, T.distanceTo(S0)));
    const th = Math.PI - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)))); el.rotation.set(-th, 0, 0); root.updateMatrixWorld(true);
    const W = wr.getWorldPosition(new V()); const a = W.sub(S0).normalize(), b = T.clone().sub(S0).normalize();
    const sq = sh.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromUnitVectors(a, b)); const pq = sh.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
    sh.quaternion.copy(pq.clone().multiply(sq)); root.updateMatrixWorld(true);
    if (pole) { const E = el.getWorldPosition(new V()).sub(S0); E.addScaledVector(b, -E.dot(b)); const P = pole.clone().sub(S0); P.addScaledVector(b, -P.dot(b));
      if (E.lengthSq() > 1e-8 && P.lengthSq() > 1e-8) { const ang = E.angleTo(P) * Math.sign(new V().crossVectors(E, P).dot(b)); sq.premultiply(new THREE.Quaternion().setFromAxisAngle(b, ang)); sh.quaternion.copy(pq.clone().multiply(sq)); root.updateMatrixWorld(true) } }
    return wr.getWorldPosition(new V()).distanceTo(T) };
  // orienta la muñeca en el mundo
  H.wristWorld = (L, q) => { const wr = J['wr' + L]; wr.quaternion.copy(wr.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); root.updateMatrixWorld(true) };
  // centro de la palma en el mundo (punto de agarre)
  H.palma = (L, out = new V()) => J['wr' + L].localToWorld(out.set(0, -.055 * S, .018 * S));
  // cinta métrica: separación mínima (m) entre la cinta y cuello/cabeza en la pose actual (negativo = traspaso)
  H.cintaLibre = () => { if (!J.cintaPts) return 1; root.updateMatrixWorld(true); const nk = J.neck, hd = J.head; const a = nk.localToWorld(new V(0, -.03 * S, -.012 * S)), b = nk.localToWorld(new V(0, .085 * S, 0)); let mn = 1;
    const ab = b.clone().sub(a); const L2 = ab.lengthSq(); const w = new V(), hp = new V();
    for (const p of J.cintaPts) { J.chest.localToWorld(w.copy(p)); const u = Math.max(0, Math.min(1, w.clone().sub(a).dot(ab) / L2)); const r = .056 * S * (c.mujer ? .84 : 1) * (1 - u) + .046 * S * (c.mujer ? .84 : 1) * u; mn = Math.min(mn, w.distanceTo(a.clone().addScaledVector(ab, u)) - r);
      hd.worldToLocal(hp.copy(w)); hp.y -= HC; mn = Math.min(mn, Math.hypot(hp.x / (.085 * S), hp.y / (.12 * S), hp.z / (.105 * S)) * .085 * S - .085 * S) } return mn };
  H.expr = (e = {}) => { const sm = e.smile || 0, wo = e.worry || 0, su = e.surprise || 0;
    lips.forEach(m => { m.morphTargetInfluences[0] = sm; m.morphTargetInfluences[1] = wo; m.morphTargetInfluences[2] = su }); inner.scale.y = .05 + su * .9 + sm * .15; inner.position.y = (-.002 - .003 * su) * S;
    brows.forEach(({ g, sd }) => { g.position.y = HC + .024 * S + (.005 * su + .002 * wo) * S; g.rotation.z = sd * (.18 * wo - .05 * su) * -1 });
    eyes.forEach(E => E.wide = su); H._sm = sm };
  // parpadeo cada 3–5 s (determinista por seed) + mirada
  const R = rngf(c.seed * 31 + 7); const BL = []; { let tt = R() * 2; while (tt < 120) { BL.push(tt); tt += 3 + R() * 2 } }
  H.blinkAt = BL;
  H.blink = (t, look = { x: 0, y: 0 }) => { let cl = 0; for (const b of BL) { const d = t - b; if (d > -.01 && d < .16) cl = Math.max(cl, Math.sin(Math.PI * d / .16)) } const sm = H._sm || 0;
    eyes.forEach(E => { const w = E.wide || 0; E.up.rotation.x = -.22 - .3 * w + (1.2 + .3 * w) * cl + .1 * sm; E.lo.rotation.x = Math.PI + .42 + .1 * w - .4 * cl - .25 * sm; E.ball.rotation.set(look.y || 0, -Math.PI / 2 + (look.x || 0), 0) }) };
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
  // de pie relajado: cambio de peso lento (cadera que se corre y bascula, pecho que compensa), respiración, brazos sueltos que acompañan, cabeza que sigue
  quieto: (t = 0, s = 0) => { const w = Math.sin(t * .55 + s * 1.7), br = Math.sin(t * 1.65 + s), sw = Math.sin(t * .9 + s * 2.3);
    return { hipX: .018 * w, hipRZ: .035 * w, hipRY: .03 * sw, spZ: -.02 * w, chZ: -.025 * w, chY: -.025 * sw, chX: .012 * br + .02, hipY: -.006 - .004 * Math.abs(w) + .002 * br,
      thZL: .02 - .035 * w, thZR: .02 + .035 * w, knXL: .05 + .09 * Math.max(0, w), knXR: .05 + .09 * Math.max(0, -w), thXL: -.03 - .06 * Math.max(0, w), thXR: -.03 - .06 * Math.max(0, -w), ftXL: .06 * Math.max(0, w), ftXR: .06 * Math.max(0, -w),
      shZL: .1 + .015 * br, shZR: .1 + .015 * br, shXL: .04 * sw + .03, shXR: -.04 * sw + .03, elXL: -.22 - .04 * br, elXR: -.24 + .03 * br, wrZL: .08, wrZR: .08, hdY: .06 * Math.sin(t * .4 + s) + .02 * sw, hdZ: .03 * w, nkX: .04 + .01 * br, curlL: .38, curlR: .42, tailX: .05 * sw, tailZ: .06 * w } },
  // fase ph en radianes (2π = un ciclo de dos pasos). Pelvis y hombros rotan en contra, el brazo acompaña con retardo en el codo, la columna y la cabeza compensan.
  caminar: (ph, k = 1) => { const sL = Math.sin(ph), sR = Math.sin(ph + Math.PI); const knee = p => .08 + .62 * Math.pow(Math.max(0, Math.cos(p + .5)), 1.6);
    return { thXL: -.42 * sL * k, thXR: -.42 * sR * k, knXL: knee(ph) * k + .04, knXR: knee(ph + Math.PI) * k + .04, ftXL: (.15 * Math.max(0, -Math.cos(ph)) - .1 * Math.max(0, sL)) * k, ftXR: (.15 * Math.max(0, -Math.cos(ph + Math.PI)) - .1 * Math.max(0, sR)) * k,
      shXL: (.34 * sL + .04) * k, shXR: (.34 * sR + .04) * k, elXL: -.22 - .3 * Math.max(0, -Math.sin(ph - .5)) * k, elXR: -.22 - .3 * Math.max(0, -Math.sin(ph + Math.PI - .5)) * k, shZL: .1 + .03 * k, shZR: .1 + .03 * k, wrZL: .1, wrZR: .1,
      hipY: -.024 * Math.abs(Math.cos(ph)) * k, hipRY: .1 * sL * k, hipRZ: .045 * Math.cos(ph) * k, hipX: .012 * Math.cos(ph) * k, spY: -.05 * sL * k, chY: -.09 * sL * k, chX: .05 * k + .015 * Math.cos(2 * ph) * k, chZ: -.025 * Math.cos(ph) * k,
      hdY: .1 * sL * k, hdZ: .02 * Math.cos(ph) * k, nkX: .03, curlL: .35, curlR: .35, tailX: .12 * Math.sin(2 * ph - .8) * k, tailZ: .1 * Math.cos(ph - .5) * k } },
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
