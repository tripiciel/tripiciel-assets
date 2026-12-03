// Personajes de bloques (voxel) para los reels de Tripiciel. Three.js r160.
// Unidades: 1 "pixel" de textura = 1 unidad; el personaje mide 32 de alto y se escala a 2 m (scale 1/16).
// Uso: import {crearPersonaje, posar} from '../_base/voxel.js';
//      const p = crearPersonaje(THREE, SPEC); scene.add(p.root); posar(p, {armRx:-0.4}, t);
export function pixelTex(THREE, w, h, fn, after) {
  const S = 16, cv = document.createElement('canvas'); cv.width = w * S; cv.height = h * S;
  const x = cv.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = fn(i, j); if (c) { x.fillStyle = c; x.fillRect(i * S, j * S, S, S); } }
  if (after) after(x, S);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
// grid: array de strings, cada char una clave de la paleta
export const grid = (rows, pal) => (i, j) => pal[(rows[j] || '')[i]] || null;
export const fill = c => () => c;
// sombreado leve por pixel para que no se vea plano (determinista)
export const jitter = (fn, amt = 0.06, seed = 1) => (i, j) => {
  const c = fn(i, j); if (!c) return c;
  const r = Math.sin((i * 12.9898 + j * 78.233 + seed) * 43758.5453) % 1; const k = 1 + (r - 0.5) * 2 * amt;
  const n = parseInt(c.slice(1), 16); const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
};
function box(THREE, w, h, d, faces, ox = 0, oy = 0, oz = 0) {
  // faces: {px,nx,py,ny,pz,nz} -> fn(i,j) ; tamaños: px/nx (d x h), py/ny (w x d), pz/nz (w x h)
  const dims = { px: [d, h], nx: [d, h], py: [w, d], ny: [w, d], pz: [w, h], nz: [w, h] };
  const mats = ['px', 'nx', 'py', 'ny', 'pz', 'nz'].map(k => {
    const f = faces[k] || faces.all; const [a, b] = dims[k];
    return new THREE.MeshStandardMaterial({ map: pixelTex(THREE, a, b, f.fn || f, f.after), roughness: 0.78, metalness: 0 });
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(ox, oy, oz);
  m.castShadow = true; m.receiveShadow = true; return m;
}
// SPEC: {head:{px,nx,py,ny,pz,nz}, torso:{...}, arm:{...}, leg:{...}, extras:(THREE,parts)=>void}
export function crearPersonaje(THREE, S) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const pivot = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); body.add(g); return g; };
  const head = pivot(0, 24, 0); head.add(box(THREE, 8, 8, 8, S.head, 0, 4, 0));
  const torso = box(THREE, 8, 12, 4, S.torso, 0, 18, 0); body.add(torso);
  const armR = pivot(-6, 23, 0), armL = pivot(6, 23, 0);
  armR.add(box(THREE, 4, 12, 4, S.armR || S.arm, 0, -5, 0)); armL.add(box(THREE, 4, 12, 4, S.armL || S.arm, 0, -5, 0));
  const legR = pivot(-2, 12, 0), legL = pivot(2, 12, 0);
  legR.add(box(THREE, 4, 12, 4, S.leg, 0, -6, 0)); legL.add(box(THREE, 4, 12, 4, S.leg, 0, -6, 0));
  const P = { root, body, head, torso, armR, armL, legR, legL, box: (...a) => box(THREE, ...a) };
  if (S.extras) S.extras(THREE, P);
  root.scale.setScalar(1 / 16); return P;
}
// pose: valores en radianes. armRx/armLx: + hacia atrás, - hacia adelante; armRz/armLz: separar del cuerpo.
export function posar(P, o = {}, t = 0) {
  const g = (k, d = 0) => (o[k] ?? d);
  const br = Math.sin(t * 2.4) * 0.25 * g('breath', 1);
  P.body.position.y = br * 0.4 + g('bob');
  P.head.rotation.set(g('headX'), g('headY'), g('headZ'));
  P.armR.rotation.set(g('armRx'), g('armRy'), g('armRz', 0.06) - br * 0.02);
  P.armL.rotation.set(g('armLx'), g('armLy'), g('armLz', -0.06) + br * 0.02);
  P.legR.rotation.set(g('legRx'), 0, 0); P.legL.rotation.set(g('legLx'), 0, 0);
}
// poses listas (mezclables con mezclarPose)
export const POSES = {
  idle: {},
  saludo: t => ({ armRz: -2.5 - Math.sin(t * 9) * 0.35, armRx: 0, headZ: 0.05 }),
  manoCabeza: t => ({ armRx: -2.5, armRz: 0.55, headX: 0.22, headZ: -0.12 + Math.sin(t * 3) * 0.04 }),
  brazosArriba: t => ({ armRz: -2.6 - Math.sin(t * 10) * 0.1, armLz: 2.6 + Math.sin(t * 10 + 1) * 0.1, bob: Math.abs(Math.sin(t * 5)) * 1.6, headX: -0.15 }),
  celular: () => ({ armRx: -1.25, armRz: -0.35, armLx: -1.2, armLz: 0.35, headX: 0.35 }),
  caminar: t => ({ legRx: Math.sin(t * 10) * 0.6, legLx: -Math.sin(t * 10) * 0.6, armRx: -Math.sin(t * 10) * 0.5, armLx: Math.sin(t * 10) * 0.5 }),
};
export function mezclarPose(a, b, k) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = (a[key] ?? 0) * (1 - k) + (b[key] ?? 0) * k; return o; }
// estrella de 4 puntas (la del logo) dibujada en vector sobre una textura
export function estrella4(x, cx, cy, r, col) {
  x.fillStyle = col; x.beginPath(); const k = r * 0.16;
  x.moveTo(cx, cy - r); x.quadraticCurveTo(cx + k, cy - k, cx + r, cy); x.quadraticCurveTo(cx + k, cy + k, cx, cy + r);
  x.quadraticCurveTo(cx - k, cy + k, cx - r, cy); x.quadraticCurveTo(cx - k, cy - k, cx, cy - r); x.fill();
}
