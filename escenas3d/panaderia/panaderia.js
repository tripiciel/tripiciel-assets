// Escenas 3D · panadería de barrio en José Mármol, de madrugada (Three.js r160). Reutilizable.
// Requiere antes: await PZ.loadAssets(renderer) de ../pizzeria/pizzeria.js y await BB.loadBarberia(renderer) de ../barberia/barberia.js
// (texturas CC0 ya bajadas: Tiles107, Metal011, Wood066, Plaster003, Cardboard002, Asphalt031, Bricks105, humo Kenney).
// Planta: x −3,5..3,5 · z −4,1 (pared de azulejos con el horno) .. 3 (vidriera a la calle) · techo 3,1 m. Calle hacia +z.
// makePanaderia() → {group, refs, update(t, estado)}; estado: dia 0..1 (madrugada → mañana de sol), tarde 0..1, horno 0..1,
// puertaHorno 0..1 (la puerta del piso del medio baja), puerta (rad), campanaT, reloj ('4:00'), reflejos {piso, vitrina}.
// Sueltos: makeMedialuna({seed, mordida}), makeBandeja({n, seed}), makeFactura(tipo), makeTorta(), makePan().
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import * as PZ from '../pizzeria/pizzeria.js';
import * as BB from '../barberia/barberia.js';
const { std, sh, ctex, rng, pbrMat } = PZ;
const V = THREE.Vector3;
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0) => { const g = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); const o = sh(new THREE.Mesh(g, m)); o.position.set(x, y, z); return o };
const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, s = 24) => { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m)); o.position.set(x, y, z); return o };
function canvasTex(w, h, draw) { const T = ctex(w, h); draw(T.x, w, h); T.t.needsUpdate = true; return T.t }

// ---------- reflector semitransparente (vidrio de la vitrina / piso encerado) ----------
// Reflector de three con un sombreador que deja pasar lo de atrás: alfa = fuerza del reflejo (más fuerte en ángulo rasante, Fresnel).
const RShader = { name: 'ReflectorAlpha', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, k: { value: .35 }, k0: { value: .08 } },
  vertexShader: 'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;varying vec3 vN;void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: 'uniform vec3 color;uniform sampler2D tDiffuse;uniform float k,k0;varying vec4 vUv;varying vec3 vW;varying vec3 vN;void main(){vec4 b=texture2DProj(tDiffuse,vUv);vec3 v=normalize(cameraPosition-vW);float f=k0+(k-k0)*pow(1.-abs(dot(v,vN)),3.);gl_FragColor=vec4(b.rgb*color,f);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' };
export function makeReflejo(w, h, { res = 512, k = .35, k0 = .08, color = 0xffffff } = {}) {
  const r = new Reflector(new THREE.PlaneGeometry(w, h), { textureWidth: res, textureHeight: Math.round(res * h / w), color, clipBias: .003, shader: RShader });
  r.material.transparent = true; r.material.depthWrite = false; r.material.uniforms.k.value = k; r.material.uniforms.k0.value = k0; r.renderOrder = 3; return r;
}

// ---------- medialuna con volumen: hojaldre en capas, almíbar brillante, puntas tostadas, mordida opcional ----------
const layerTex = canvasTex(512, 128, (x) => { const R = rng(17); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 90; i++) { const u = R() * 512; x.strokeStyle = `rgba(${R() < .5 ? 30 : 210},${R() < .5 ? 30 : 210},${R() < .5 ? 30 : 210},${.25 + R() * .35})`; x.lineWidth = .8 + R() * 2.2; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 10, 40, u - 10, 90, u + 4, 128); x.stroke() } });
layerTex.wrapS = layerTex.wrapT = THREE.RepeatWrapping; layerTex.colorSpace = THREE.NoColorSpace;
export const MEDIALUNA_MAT = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, metalness: 0, clearcoat: .9, clearcoatRoughness: .18, bumpMap: layerTex, bumpScale: 1.4, sheen: .3, sheenColor: new THREE.Color(0xffd08a) });
const MIGA_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
const gcache = new Map();
export function medialunaGeo(seed = 1, mordida = 0) {
  const key = seed + '|' + mordida; if (gcache.has(key)) return gcache.get(key);
  const R = rng(seed * 13 + 1); const NU = 72, NV = 22; const span = Math.PI * (1.05 + R() * .12); const Rad = .043 + R() * .006; const maxR = .021 + R() * .003;
  const uEnd = 1 - mordida; const P = [], C = [], UV = [], I = [];
  const cBase = new THREE.Color(0xd38f3a), cToast = new THREE.Color(0x8e4a17), cPale = new THREE.Color(0xeab86a), tmp = new THREE.Color();
  const ring = (u) => { const a = -span / 2 + span * u; const c = new V(Math.sin(a) * Rad, 0, -Math.cos(a) * Rad); const tg = new V(Math.cos(a), 0, Math.sin(a)); const nIn = new V(-Math.sin(a), 0, Math.cos(a)); return { c, tg, nIn } };
  const rad = (u) => { const env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), .62); const ridge = 1 + .13 * Math.pow(Math.abs(Math.sin(u * Math.PI * 5.5 + .4)), 1.5) + .02 * Math.sin(u * 140); return Math.max(.0025, maxR * env * ridge) };
  for (let i = 0; i <= NU; i++) { const u = uEnd * i / NU; const { c, nIn } = ring(u); const r = rad(u); const up = new V(0, 1, 0);
    const toast = Math.pow(1 - Math.sin(Math.PI * u), 3) + .5 * Math.pow(Math.abs(Math.sin(u * Math.PI * 5.5 + .4)), 6);
    for (let j = 0; j <= NV; j++) { const v = j / NV; const th = v * Math.PI * 2; let cx = Math.cos(th), cy = Math.sin(th);
      const yy = cy > 0 ? cy * .78 : cy * .32; // panza achatada abajo
      const p = c.clone().addScaledVector(nIn, -cx * r).addScaledVector(up, yy * r + r * .32);
      P.push(p.x, p.y, p.z); UV.push(u * 6, v);
      tmp.copy(cBase).lerp(cToast, Math.min(1, toast * .8 + Math.max(0, cy) * .18)).lerp(cPale, cy < -.2 ? .45 : 0); if (cy < -.6) tmp.lerp(new THREE.Color(0x6e3a12), .5);
      C.push(tmp.r, tmp.g, tmp.b) } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  let miga = null;
  if (mordida > 0) { // tapa irregular con miga clara y alvéolos (la mordida)
    const { c, tg, nIn } = ring(uEnd); const r = rad(uEnd); const RP = [c.x, c.y + r * .3, c.z], RC = [.93, .82, .6], RI = []; const RR = rng(seed + 99); const N = 26;
    for (let k = 0; k <= N; k++) { const th = k / N * Math.PI * 2; const cx = Math.cos(th), cy = Math.sin(th); const jag = .78 + RR() * .22; const yy = cy > 0 ? cy * .78 : cy * .32;
      const p = c.clone().addScaledVector(nIn, -cx * r * jag).add(new V(0, yy * r * jag + r * .32, 0)).addScaledVector(tg, (RR() - .5) * .006);
      RP.push(p.x, p.y, p.z); const hole = RR() < .3 ? .78 : 1; RC.push(.95 * hole, .84 * hole, .62 * hole); if (k > 0) RI.push(0, k, k + 1) }
    miga = new THREE.BufferGeometry(); miga.setAttribute('position', new THREE.Float32BufferAttribute(RP, 3)); miga.setAttribute('color', new THREE.Float32BufferAttribute(RC, 3)); miga.setIndex(RI); miga.computeVertexNormals() }
  const out = { g, miga }; gcache.set(key, out); return out;
}
export function makeMedialuna({ seed = 1, mordida = 0 } = {}) { const grp = new THREE.Group(); const G = medialunaGeo(seed, mordida); const m = sh(new THREE.Mesh(G.g, MEDIALUNA_MAT)); grp.add(m);
  if (G.miga) { const mm = sh(new THREE.Mesh(G.miga, MIGA_MAT)); mm.material.side = THREE.DoubleSide; grp.add(mm) } grp.userData.mesh = m; return grp }
const ALU = () => new THREE.MeshPhysicalMaterial({ color: 0xb9bcc0, metalness: .9, roughness: .38, clearcoat: .2 });
export function makeBandeja({ n = 12, seed = 3, w = .6, d = .4, filas = 3 } = {}) { const g = new THREE.Group(); const m = ALU(); const R = rng(seed);
  g.add(box(w, .006, d, m, 0, .003, 0)); for (const s of [-1, 1]) { g.add(box(w, .022, .006, m, 0, .011, s * d / 2)); g.add(box(.006, .022, d, m, s * w / 2, .011, 0)) }
  // manchas de manteca/horneado en la bandeja
  const stain = new THREE.Mesh(new THREE.PlaneGeometry(w * .96, d * .94), new THREE.MeshStandardMaterial({ map: canvasTex(256, 192, (x) => { x.clearRect(0, 0, 256, 192); for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(120,70,20,${.05 + R() * .12})`; x.beginPath(); x.ellipse(R() * 256, R() * 192, 6 + R() * 18, 4 + R() * 10, R() * 3, 0, 7); x.fill() } }), transparent: true, roughness: .5, metalness: .5, depthWrite: false }));
  stain.rotation.x = -Math.PI / 2; stain.position.y = .0065; g.add(stain);
  const items = []; const cols = Math.ceil(n / filas);
  for (let k = 0; k < n; k++) { const r = k % filas, c = Math.floor(k / filas); const ml = makeMedialuna({ seed: 1 + (k % 5) });
    ml.position.set(-w / 2 + w * (c + .5) / cols + (R() - .5) * .02, .006, -d / 2 + d * (r + .5) / filas + (R() - .5) * .02); ml.rotation.y = (R() - .5) * .6 + (r % 2 ? Math.PI : 0); g.add(ml); items.push(ml) }
  g.userData.items = items; return g }
// facturas de la vitrina
const azucar = new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: .95 });
export function makeFactura(tipo, seed = 1) { const g = new THREE.Group(); const R = rng(seed);
  if (tipo === 'bola') { const b = sh(new THREE.Mesh(new THREE.SphereGeometry(.035, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xc98a45, roughness: .7, sheen: 1, sheenColor: new THREE.Color(0xffffff) }))); b.scale.y = .8; b.position.y = .028; g.add(b);
    const s = new THREE.Mesh(new THREE.SphereGeometry(.0355, 20, 14, 0, Math.PI * 2, 0, 1.2), azucar); s.scale.y = .8; s.position.y = .028; g.add(s) }
  else if (tipo === 'vigilante') { const b = sh(new THREE.Mesh(new RoundedBoxGeometry(.13, .03, .045, 3, .014), MEDIALUNA_MAT)); b.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(b.geometry.attributes.position.count).fill(0).flatMap(() => [.78, .5, .22]), 3)); b.position.y = .016; g.add(b);
    const q = sh(new THREE.Mesh(new THREE.BoxGeometry(.1, .008, .016), new THREE.MeshPhysicalMaterial({ color: 0xbb2a1e, roughness: .25, clearcoat: 1 }))); q.position.y = .034; g.add(q) }
  else if (tipo === 'canoncito') { const b = sh(new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .11, 16), MEDIALUNA_MAT)); b.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(b.geometry.attributes.position.count).fill(0).flatMap(() => [.82, .55, .25]), 3)); b.rotation.z = Math.PI / 2; b.position.y = .018; g.add(b);
    for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0x8a4a22, roughness: .3, clearcoat: .8 })); d.position.set(s * .056, .018, 0); g.add(d) } }
  else { const ml = makeMedialuna({ seed }); g.add(ml) }
  g.rotation.y = (R() - .5) * .5; return g }
export function makeTorta(seed = 1) { const g = new THREE.Group(); const R = rng(seed);
  g.add(cyl(.11, .11, .07, std({ color: 0x6a3a1e, roughness: .8 }), 0, .035, 0, 40)); g.add(cyl(.112, .112, .03, std({ color: 0xf5efe4, roughness: .5 }), 0, .085, 0, 40));
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const f = sh(new THREE.Mesh(new THREE.SphereGeometry(.014, 12, 8), new THREE.MeshPhysicalMaterial({ color: 0xc81e2a, roughness: .25, clearcoat: 1 }))); f.scale.y = 1.25; f.position.set(Math.cos(a) * .085, .108, Math.sin(a) * .085); g.add(f) }
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const r = new THREE.Mesh(new THREE.TorusGeometry(.008, .004, 6, 10), std({ color: 0xf5efe4, roughness: .5 })); r.position.set(Math.cos(a) * .106, .1, Math.sin(a) * .106); r.rotation.x = Math.PI / 2; g.add(r) } return g }
export function makePan(seed = 1) { const g = new THREE.Group(); const R = rng(seed);
  const b = sh(new THREE.Mesh(new THREE.CapsuleGeometry(.028, .22, 6, 16), new THREE.MeshPhysicalMaterial({ color: 0xc4843f, roughness: .62, sheen: .5, sheenColor: new THREE.Color(0xffe3b0) }))); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, .8); b.position.y = .024; g.add(b);
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.035, .004, .012), std({ color: 0xead2a0, roughness: .9 })); c.position.set(-.09 + k * .06, .049, 0); c.rotation.y = .6; g.add(c) } return g }

// ---------- texturas propias ----------
function tilesTex(col = '#efe6d2', n = 10) { return canvasTex(1024, 1024, (x) => { const R = rng(21); const s = 1024 / n; x.fillStyle = '#b9ad98'; x.fillRect(0, 0, 1024, 1024);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = new THREE.Color(col); const k = .94 + R() * .08; x.fillStyle = `rgb(${c.r * 255 * k | 0},${c.g * 255 * k | 0},${c.b * 255 * k * .98 | 0})`; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    const gg = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gg.addColorStop(0, 'rgba(255,255,255,.10)'); gg.addColorStop(1, 'rgba(0,0,0,.05)'); x.fillStyle = gg; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6) }
  for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(110,90,60,${R() * .06})`; x.beginPath(); x.arc(R() * 1024, R() * 1024, 10 + R() * 60, 0, 7); x.fill() } }) }
function pisoTex() { return canvasTex(1024, 1024, (x) => { const R = rng(31); const n = 8, s = 128; // calcáreo: damero terracota y crema con flor central
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const b = (i + j) % 2; x.fillStyle = b ? `rgb(${150 + R() * 12},${72 + R() * 8},${48 + R() * 6})` : `rgb(${226 + R() * 8},${214 + R() * 8},${190 + R() * 8})`; x.fillRect(i * s, j * s, s, s);
    if (!b) { x.fillStyle = 'rgba(150,72,48,.5)'; x.beginPath(); x.moveTo(i * s + 64, j * s + 34); x.lineTo(i * s + 94, j * s + 64); x.lineTo(i * s + 64, j * s + 94); x.lineTo(i * s + 34, j * s + 64); x.fill() }
    for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(${b ? 255 : 80},${b ? 230 : 60},${b ? 200 : 40},${R() * .06})`; x.fillRect(i * s + R() * s, j * s + R() * s, 2 + R() * 5, 2 + R() * 5) } }
  x.strokeStyle = 'rgba(90,80,66,.8)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(1024, i * s); x.stroke() }
  for (let k = 0; k < 50; k++) { const gg = x.createRadialGradient(0, 0, 0, 0, 0, 40 + R() * 110); gg.addColorStop(0, `rgba(250,246,236,${.04 + R() * .08})`); gg.addColorStop(1, 'rgba(250,246,236,0)'); x.save(); x.translate(R() * 1024, R() * 1024); x.fillStyle = gg; x.fillRect(-160, -160, 320, 320); x.restore() } }) }
export function harinaTex(seed = 4, dens = 1) { return canvasTex(1024, 512, (x) => { const R = rng(seed); x.clearRect(0, 0, 1024, 512);
  for (let k = 0; k < 70 * dens; k++) { const gg = x.createRadialGradient(0, 0, 0, 0, 0, 20 + R() * 120); const a = .15 + R() * .35; gg.addColorStop(0, `rgba(252,250,244,${a})`); gg.addColorStop(1, 'rgba(252,250,244,0)'); x.save(); x.translate(R() * 1024, R() * 512); x.scale(1, .6 + R() * .8); x.fillStyle = gg; x.fillRect(-160, -160, 320, 320); x.restore() }
  for (let k = 0; k < 4000 * dens; k++) { x.fillStyle = `rgba(255,255,250,${R() * .5})`; x.fillRect(R() * 1024, R() * 512, 1 + R() * 2, 1 + R() * 2) } }) }
// dígitos de reloj rojo (7 segmentos)
const SEG = { '0': 'abcfed', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
function draw7(x, s, ox, oy, w, h, on, off) { const t = w * .16; const seg = { a: [ox + t, oy, w - 2 * t, t], b: [ox + w - t, oy + t, t, h / 2 - 1.5 * t], c: [ox + w - t, oy + h / 2 + t / 2, t, h / 2 - 1.5 * t], d: [ox + t, oy + h - t, w - 2 * t, t], e: [ox, oy + h / 2 + t / 2, t, h / 2 - 1.5 * t], f: [ox, oy + t, t, h / 2 - 1.5 * t], g: [ox + t, oy + h / 2 - t / 2, w - 2 * t, t] };
  for (const k in seg) { x.fillStyle = (SEG[s] || '').includes(k) ? on : off; x.fillRect(...seg[k]) } }

// ---------- local ----------
export function makePanaderia({ seed = 7 } = {}) {
  const g = new THREE.Group(); const refs = {}; const R = rng(seed); const cr = BB.CROMO();
  const mad = pbrMat(BB.B.madera, [1, 1], { roughness: .72 }); const madO = pbrMat(BB.B.madera, [1, 1], { color: 0x7a5236, roughness: .62 });
  const acero = pbrMat(PZ.A.metal, [2, 2], { color: 0xc9ccd0, metalness: .85, roughness: .32 }); const aceroO = pbrMat(PZ.A.metal, [1, 1], { color: 0x55585e, metalness: .8, roughness: .4 });
  const pared = pbrMat(BB.B.revoque, [3, 1.2], { color: 0xd9ccb2, roughness: .95 });
  // piso calcáreo (semitransparente encima de un reflector: piso encerado que refleja personas y horno)
  const reflPiso = makeReflejo(7, 7.2, { res: 768, k: .3, k0: .09, color: 0xd8cfc0 }); reflPiso.rotation.x = -Math.PI / 2; reflPiso.position.set(0, -.002, -.55); g.add(reflPiso); refs.reflPiso = reflPiso;
  const pm = new THREE.MeshStandardMaterial({ map: pisoTex(), roughness: .5, metalness: 0, envMapIntensity: .6 }); pm.map.wrapS = pm.map.wrapT = THREE.RepeatWrapping; pm.map.repeat.set(2.6, 2.6);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(7, 7.2), pm); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -.006, -.55); fl.receiveShadow = true; g.add(fl); refs.piso = fl;
  // el reflector va ENCIMA del piso con alfa bajo (Fresnel): así el piso recibe sombras y además refleja
  reflPiso.position.y = .0015;
  // harina en el piso junto a la mesa
  { const h = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ map: harinaTex(8, .5), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); h.rotation.x = -Math.PI / 2; h.position.set(-.5, .003, -1.3); h.renderOrder = 4; g.add(h) }
  // paredes: fondo de azulejos crema hasta 2,2 m y revoque arriba
  const az = pbrMat(PZ.A.tiles, [5, 2.2], { color: 0xf1e4c6, roughness: .35 }); az.map = tilesTex('#f3e7cc', 12); az.map.wrapS = az.map.wrapT = THREE.RepeatWrapping; az.map.repeat.set(3, 1.3);
  g.add(box(7, 2.2, .2, az, 0, 1.1, -4.2)); g.add(box(7, .9, .2, pared, 0, 2.65, -4.2));
  const azL = az.clone(); azL.map = az.map.clone(); azL.map.repeat.set(3, 1.3); azL.map.needsUpdate = true;
  g.add(box(.2, 2.2, 7.2, azL, -3.6, 1.1, -.5)); g.add(box(.2, .9, 7.2, pared, -3.6, 2.65, -.5)); g.add(box(.2, 3.1, 7.2, pared, 3.6, 1.55, -.5));
  g.add(box(7.2, .1, 7.4, std({ color: 0xeee8dc, roughness: .9 }), 0, 3.15, -.5));
  g.add(box(7, .05, .04, std({ color: 0x8a6a4a, roughness: .5 }), 0, 2.2, -4.09)); // guarda
  // ---------- horno industrial de acero con 3 pisos y puertas de vidrio ----------
  const H = new THREE.Group(); H.position.set(-1.45, 0, -3.55); g.add(H); refs.horno = H; // frente del horno en z = −3,55 + 0,5 = −3,05
  const HW = 1.8, HD = 1.0; const dekY = [.62, 1.12, 1.62]; const dekH = .42;
  for (const s of [-1, 1]) H.add(box(.06, 2.15, HD, acero, s * (HW / 2 - .03), 1.075, 0)); H.add(box(HW, .06, HD, acero, 0, 2.12, 0)); H.add(box(HW, .06, HD, acero, 0, .37, 0)); H.add(box(HW, 2.15, .04, aceroO, 0, 1.075, -HD / 2 + .02));
  for (const [x, z] of [[-.8, -.4], [.8, -.4], [-.8, .4], [.8, .4]]) H.add(cyl(.03, .03, .34, aceroO, x, .17, z, 12));
  // interior de cada piso: piedra refractaria abajo, resistencias incandescentes arriba, paredes oscuras con hollín
  const piedra = std({ color: 0x6b5446, roughness: .95 }); const hollin = std({ color: 0x2a221d, roughness: .9, side: THREE.DoubleSide });
  const resM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .35, .08).multiplyScalar(2.2), toneMapped: false }); refs.resM = resM;
  refs.pisos = [];
  dekY.forEach((y0, k) => { const d = new THREE.Group(); d.position.y = y0; H.add(d); refs.pisos.push(d);
    d.add(box(HW - .14, .03, HD - .08, piedra, 0, -dekH / 2 + .015, 0)); d.add(box(HW - .14, .02, HD - .08, hollin, 0, dekH / 2 - .01, 0));
    for (let i = 0; i < 5; i++) { const rr = cyl(.006, .006, HW - .2, resM, 0, dekH / 2 - .035, -.35 + i * .17, 8); rr.rotation.z = Math.PI / 2; rr.castShadow = false; d.add(rr) }
    for (const s of [-1, 1]) d.add(box(.01, dekH, HD - .08, hollin, s * (HW / 2 - .075), 0, 0)); d.add(box(HW - .14, dekH, .01, hollin, 0, 0, -HD / 2 + .05));
    d.add(box(HW, .07, HD, acero, 0, dekH / 2 + .035, 0)); });
  // puertas (bisagra abajo; la del piso del medio se abre en el plano 1)
  const vidrioH = new THREE.MeshPhysicalMaterial({ color: 0xffc08a, roughness: .06, metalness: 0, transparent: true, opacity: .14, envMapIntensity: .8, depthWrite: false });
  refs.puertasH = dekY.map((y0, k) => { const piv = new THREE.Group(); piv.position.set(0, y0 - dekH / 2, HD / 2 + .015); H.add(piv);
    const door = new THREE.Group(); piv.add(door); const w = HW - .1, h = dekH;
    door.add(box(w, .07, .035, acero, 0, .035, 0)); door.add(box(w, .07, .035, acero, 0, h - .035, 0)); door.add(box(.12, h, .035, acero, -w / 2 + .06, h / 2, 0)); door.add(box(.12, h, .035, acero, w / 2 - .06, h / 2, 0));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - .24, h - .14), vidrioH); gl.position.set(0, h / 2, .005); door.add(gl);
    const man = cyl(.014, .014, w * .7, cr, 0, h - .02, .06, 16); man.rotation.z = Math.PI / 2; door.add(man); for (const s of [-1, 1]) door.add(box(.02, .02, .06, cr, s * w * .33, h - .02, .03));
    return piv });
  // panel de control con perillas y display
  { const p = box(.32, 1.4, .06, aceroO, HW / 2 + .19, 1.3, HD / 2 - .05); H.add(p); for (let k = 0; k < 4; k++) { const kn = cyl(.035, .035, .03, std({ color: 0x151515, roughness: .4 }), HW / 2 + .19, 1.8 - k * .22, HD / 2 + .0); kn.rotation.x = Math.PI / 2; H.add(kn) }
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(.2, .08), new THREE.MeshBasicMaterial({ map: canvasTex(256, 100, (x) => { x.fillStyle = '#100'; x.fillRect(0, 0, 256, 100); draw7(x, '2', 40, 18, 40, 64, '#ff4a2a', '#2a0805'); draw7(x, '2', 100, 18, 40, 64, '#ff4a2a', '#2a0805'); draw7(x, '0', 160, 18, 40, 64, '#ff4a2a', '#2a0805'); x.fillStyle = '#ff4a2a'; x.fillRect(212, 20, 12, 12) }), toneMapped: false })); disp.position.set(HW / 2 + .19, 2.0, HD / 2 - .015); H.add(disp) }
  // campana extractora
  H.add(box(HW + .3, .25, 1.2, acero, 0, 2.4, .1)); H.add(box(.5, .6, .5, acero, 0, 2.8, -.1));
  // luz del horno (naranja) adentro y al frente
  const hornoL = new THREE.PointLight(0xff7a2a, 4, 4.5, 1.6); hornoL.position.set(-1.45, 1.1, -2.75); g.add(hornoL); refs.hornoL = hornoL;
  const hornoIn = new THREE.PointLight(0xff8a3a, 1.2, 1.4, 1.5); hornoIn.position.set(-1.45, 1.12, -3.5); g.add(hornoIn); refs.hornoIn = hornoIn;
  // bandejas adentro de los pisos (la del medio es la que sale)
  refs.bandejasHorno = dekY.map((y0, k) => { const b = makeBandeja({ n: 12, seed: 11 + k, w: .62, d: .42 }); b.position.set(-1.45 + (k === 1 ? 0 : (k ? .45 : -.45)) * 0 , y0 - dekH / 2 + .03, -3.5); g.add(b); return b });
  for (const k of [0, 2]) { const b2 = makeBandeja({ n: 12, seed: 31 + k, w: .62, d: .42 }); b2.position.set(-1.45 - .7 + 1.4 * (k / 2), dekY[k] - dekH / 2 + .03, -3.5); b2.scale.setScalar(.95); g.add(b2); refs.bandejasHorno[k].position.x = -1.45 + (k ? -.35 : .35) }
  // ---------- mesa de madera enharinada con bollos ----------
  const mesa = new THREE.Group(); mesa.position.set(-.55, 0, -1.35); g.add(mesa); refs.mesa = mesa; refs.mesaTop = .92;
  mesa.add(box(1.9, .07, .95, mad, 0, .885, 0, .01)); for (const [x, z] of [[-.88, -.4], [.88, -.4], [-.88, .4], [.88, .4]]) mesa.add(box(.07, .85, .07, madO, x, .425, z)); mesa.add(box(1.7, .04, .8, madO, 0, .2, 0));
  const har = new THREE.Mesh(new THREE.PlaneGeometry(1.86, .92), new THREE.MeshStandardMaterial({ map: harinaTex(3, 1), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); har.rotation.x = -Math.PI / 2; har.position.y = .9215; har.receiveShadow = true; mesa.add(har);
  const masaM = new THREE.MeshPhysicalMaterial({ color: 0xf2e3c4, roughness: .55, sheen: .2, sheenColor: new THREE.Color(0xffffff), clearcoat: .05, roughness: .75 });
  refs.bollos = []; for (let k = 0; k < 6; k++) { const b = sh(new THREE.Mesh(new THREE.SphereGeometry(.06, 24, 16), masaM)); b.scale.set(1, .62, 1); b.position.set(.25 + (k % 3) * .17, .955, -.25 + Math.floor(k / 3) * .17); mesa.add(b); refs.bollos.push(b) }
  // masa grande que se amasa (se deforma en el plano 3)
  const masa = sh(new THREE.Mesh(new THREE.SphereGeometry(.15, 40, 24), masaM)); masa.scale.set(1.2, .45, .9); masa.position.set(-.35, .96, .05); mesa.add(masa); refs.masa = masa;
  { const pal = new THREE.Group(); pal.position.set(-.1, .945, .3); pal.rotation.y = .3; mesa.add(pal); const p = cyl(.032, .032, .42, madO, 0, 0, 0, 24); p.rotation.z = Math.PI / 2; pal.add(p); for (const s of [-1, 1]) { const m = cyl(.014, .014, .12, madO, s * .27, 0, 0, 12); m.rotation.z = Math.PI / 2; pal.add(m) } refs.palote = pal }
  { const bolsa = box(.28, .38, .18, pbrMat(PZ.A.carton, [1, 1], { color: 0xf0ebe0, roughness: .95 }), .78, 1.1, .3, .02); bolsa.rotation.y = -.3; mesa.add(bolsa);
    const et = new THREE.Mesh(new THREE.PlaneGeometry(.22, .16), std({ map: canvasTex(256, 180, (x) => { x.fillStyle = '#efe9dc'; x.fillRect(0, 0, 256, 180); x.fillStyle = '#1f3f7a'; x.font = '900 52px Inter'; x.textAlign = 'center'; x.fillText('HARINA', 128, 80); x.font = '700 30px Inter'; x.fillText('0000 · 25 kg', 128, 130) }), roughness: .9 })); et.position.set(.78 + Math.sin(-.3) * .091, 1.12, .3 + Math.cos(-.3) * .091); et.rotation.y = -.3; mesa.add(et) }
  // ---------- tacho de basura ----------
  const tacho = new THREE.Group(); tacho.position.set(.95, 0, -2.45); g.add(tacho); refs.tacho = tacho;
  { const tm = std({ color: 0x3a4048, roughness: .5, metalness: .4, side: THREE.DoubleSide }); tacho.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(.22, .19, .62, 32, 1, true), tm))).position.y = .31; tacho.add(cyl(.19, .19, .02, tm, 0, .01, 0, 32));
    tacho.add(sh(new THREE.Mesh(new THREE.TorusGeometry(.22, .012, 8, 40), tm))).rotation.x = Math.PI / 2; tacho.children[2].position.y = .62;
    const bolsaN = new THREE.Mesh(new THREE.CylinderGeometry(.215, .18, .6, 32, 1, true), std({ color: 0x15161a, roughness: .35, side: THREE.DoubleSide })); bolsaN.position.y = .32; tacho.add(bolsaN);
    const lid = new THREE.Group(); lid.position.set(0, .63, -.22); tacho.add(lid); lid.add(cyl(.225, .225, .02, tm, 0, 0, .22, 32)); lid.rotation.x = -1.7; refs.tachoTapa = lid }
  // ---------- reloj digital rojo en la pared ----------
  const relojT = ctex(512, 200); refs.relojT = relojT; refs.relojS = '';
  const reloj = new THREE.Group(); reloj.position.set(.95, 2.45, -4.08); g.add(reloj); reloj.add(box(.62, .26, .05, std({ color: 0x111114, roughness: .4 }), 0, 0, 0, .015));
  const relojM = new THREE.Mesh(new THREE.PlaneGeometry(.56, .21), new THREE.MeshBasicMaterial({ map: relojT.t, toneMapped: false })); relojM.position.z = .026; reloj.add(relojM); refs.reloj = reloj;
  const relojL = new THREE.PointLight(0xff2a1a, .25, 1.2, 2); relojL.position.set(.95, 2.45, -3.85); g.add(relojL);
  function setReloj(s) { if (refs.relojS === s) return; refs.relojS = s; const x = relojT.x; x.fillStyle = '#0b0303'; x.fillRect(0, 0, 512, 200); const d = s.replace(':', ''); const n = d.length; const W = 70, Hh = 130, gap = 22; let ox = 256 - (n * W + (n - 1) * gap + 30) / 2;
    for (let i = 0; i < n; i++) { if (i === n - 2) { x.fillStyle = '#ff2a1a'; x.fillRect(ox, 70, 14, 14); x.fillRect(ox, 120, 14, 14); ox += 30 } draw7(x, d[i], ox, 35, W, Hh, '#ff2a1a', '#2a0603'); ox += W + gap } relojT.t.needsUpdate = true }
  refs.setReloj = setReloj; setReloj('4:00');
  // calendario en la pared
  { const cal = new THREE.Mesh(new THREE.PlaneGeometry(.42, .6), std({ map: canvasTex(420, 600, (x) => { x.fillStyle = '#f4efe4'; x.fillRect(0, 0, 420, 600); x.fillStyle = '#b8402e'; x.fillRect(0, 0, 420, 250); x.fillStyle = '#f4efe4'; x.font = '900 46px Inter'; x.textAlign = 'center'; x.fillText('MOLINO SAN JOSÉ', 210, 120); x.font = '700 30px Inter'; x.fillText('harinas desde 1950', 210, 170);
    x.fillStyle = '#222'; x.font = '900 40px Inter'; x.fillText('JUNIO', 210, 300); x.font = '600 26px Inter'; for (let k = 0; k < 30; k++) { x.fillStyle = k % 7 === 6 ? '#b8402e' : '#333'; x.fillText(String(k + 1), 50 + (k % 7) * 53, 350 + Math.floor(k / 7) * 50) } }), roughness: .85 })); cal.position.set(2.15, 1.75, -4.09); g.add(cal) }
  // estante con frascos y bandejas apiladas en la pared izquierda
  for (const y of [1.45, 1.9]) g.add(box(.35, .04, 2.4, madO, -3.32, y, -1.0));
  for (let k = 0; k < 7; k++) { const j = cyl(.06, .06, .2, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transparent: true, opacity: .3, clearcoat: 1 }), -3.3, 1.57, -2.0 + k * .32, 24); g.add(j); g.add(cyl(.055, .055, .14, std({ color: [0xf2e8d0, 0x5a2a14, 0xe8c050, 0xd94a2a][k % 4], roughness: .7 }), -3.3, 1.54, -2.0 + k * .32, 20)) }
  for (let k = 0; k < 6; k++) { const b = box(.6, .02, .4, ALU(), -3.25, 1.935 + k * .03, -.6); b.rotation.y = Math.PI / 2; g.add(b) }
  // carro de bandejas (rack) junto al horno
  { const rk = new THREE.Group(); rk.position.set(.15, 0, -3.45); g.add(rk); for (const [x, z] of [[-.33, -.23], [.33, -.23], [-.33, .23], [.33, .23]]) { rk.add(box(.025, 1.75, .025, acero, x, .9, z)); rk.add(cyl(.03, .03, .03, std({ color: 0x111 }), x, .03, z, 12)) }
    for (let k = 0; k < 6; k++) { const b = makeBandeja({ n: k < 3 ? 12 : 0, seed: 50 + k, w: .62, d: .42 }); b.position.y = .35 + k * .24; rk.add(b) } refs.rack = rk }
  // ---------- mostrador con caja registradora antigua, balanza y bolsas de papel madera ----------
  const mos = new THREE.Group(); mos.position.set(3.05, 0, -1.2); g.add(mos); refs.mostrador = mos;
  mos.add(box(.75, .95, 2.6, madO, 0, .475, 0)); mos.add(box(.85, .05, 2.7, mad, 0, .975, 0));
  { const cj = new THREE.Group(); cj.position.set(0, 1.0, .55); cj.rotation.y = -Math.PI / 2; mos.add(cj); const brz = std({ color: 0x8a6a3a, metalness: .9, roughness: .35 });
    cj.add(box(.42, .1, .38, brz, 0, .05, 0, .01)); const kb = box(.42, .2, .26, brz, 0, .18, -.04, .01); kb.rotation.x = -.5; cj.add(kb);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const k = cyl(.016, .016, .025, std({ color: j === 0 ? 0xb8402e : 0xf2ede2, roughness: .4 }), -.16 + i * .064, .27 - j * .05, .04 - j * .045, 12); k.rotation.x = -.5; cj.add(k) }
    cj.add(box(.3, .16, .1, brz, 0, .34, -.17, .01)); const vis = new THREE.Mesh(new THREE.PlaneGeometry(.22, .07), new THREE.MeshBasicMaterial({ map: canvasTex(256, 80, x => { x.fillStyle = '#1a1208'; x.fillRect(0, 0, 256, 80); x.fillStyle = '#f2e3b0'; x.font = '900 50px Inter'; x.textAlign = 'center'; x.fillText('$ 0,00', 128, 60) }), toneMapped: false })); vis.position.set(0, .36, -.118); vis.rotation.y = Math.PI; cj.add(vis); refs.caja = cj }
  { const bz = new THREE.Group(); bz.position.set(0, 1.0, -.2); bz.rotation.y = -Math.PI / 2; mos.add(bz); const pm2 = std({ color: 0xd8d2c4, roughness: .35, metalness: .2 });
    bz.add(box(.34, .06, .28, pm2, 0, .03, 0, .015)); bz.add(box(.08, .3, .08, pm2, 0, .2, -.06)); const dial = new THREE.Mesh(new THREE.CircleGeometry(.12, 40), std({ map: canvasTex(256, 256, x => { x.fillStyle = '#f6f1e2'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#222'; x.lineWidth = 3; for (let k = 0; k < 40; k++) { const a = Math.PI * (.85 + k / 40 * 1.3); x.beginPath(); x.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); x.lineTo(128 + Math.cos(a) * (k % 5 ? 90 : 80), 128 + Math.sin(a) * (k % 5 ? 90 : 80)); x.stroke() } x.fillStyle = '#b8402e'; x.font = '900 26px Inter'; x.textAlign = 'center'; x.fillText('kg', 128, 180); x.strokeStyle = '#b8402e'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 128); x.lineTo(90, 60); x.stroke() }), roughness: .3 }));
    dial.position.set(0, .3, -.015); bz.add(dial); bz.add(sh(new THREE.Mesh(new THREE.TorusGeometry(.125, .012, 10, 40), pm2))).position.set(0, .3, -.015); bz.add(cyl(.15, .14, .02, cr, 0, .4, -.04, 40)) }
  { const kraft = pbrMat(PZ.A.carton, [1, 1], { color: 0xc89a62, roughness: .9 }); for (let k = 0; k < 9; k++) { const b = box(.22, .012, .34, kraft, -.05 + (R() - .5) * .02, 1.0 + k * .013, -.95 + (R() - .5) * .02); b.rotation.y = (R() - .5) * .15; mos.add(b) }
    for (let k = 0; k < 3; k++) { const b = box(.16, .26, .1, kraft, -.1, 1.13, -1.1 + k * .18, .006); mos.add(b) } }
  // ---------- vitrina de facturas, tortas y pan (vidrio con reflejo real) ----------
  const vit = new THREE.Group(); vit.position.set(.9, 0, 1.1); g.add(vit); refs.vitrina = vit;
  vit.add(box(2.6, .8, .7, madO, 0, .4, 0)); vit.add(box(2.64, .03, .74, mad, 0, .815, 0));
  const vG = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, metalness: 0, transparent: true, opacity: .1, envMapIntensity: 1.3, depthWrite: false, side: THREE.DoubleSide });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(2.56, .62), vG); top.rotation.x = -Math.PI / 2; top.position.set(0, 1.32, -.02); vit.add(top); refs.vitrinaTopY = 1.32;
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(2.56, .52), vG); fr.position.set(0, 1.075, .33); fr.rotation.x = -.18; vit.add(fr);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(.7, .5), vG); sd.rotation.y = Math.PI / 2; sd.position.set(s * 1.28, 1.07, 0); vit.add(sd) }
  for (const x of [-1.28, 1.28]) for (const z of [-.33, .33]) vit.add(box(.02, .5, .02, cr, x, 1.07, z)); vit.add(box(2.6, .02, .02, cr, 0, 1.32, .33)); vit.add(box(2.6, .02, .02, cr, 0, 1.32, -.33));
  // reflejo real en el frente de la vitrina (se ve desde el lado del cliente)
  const reflV = makeReflejo(2.54, .5, { res: 640, k: .5, k0: .1 }); reflV.position.set(0, 1.075, .334); reflV.rotation.x = -.18; vit.add(reflV); refs.reflVitrina = reflV;
  // reflejo del vidrio de arriba (se ve desde atrás del mostrador)
  const reflT = makeReflejo(2.54, .6, { res: 512, k: .4, k0: .07 }); reflT.rotation.x = -Math.PI / 2; reflT.position.set(0, 1.3215, -.02); vit.add(reflT); refs.reflVitrinaTop = reflT;
  vit.add(box(2.5, .015, .6, std({ color: 0xf3efe6, roughness: .6 }), 0, .835, 0)); vit.add(box(2.5, .012, .3, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transparent: true, opacity: .2 }), 0, 1.06, -.13));
  const tipos = ['bola', 'vigilante', 'canoncito', 'medialuna'];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const f = makeFactura(tipos[(i + j) % 4], i * 3 + j); f.position.set(-1.1 + i * .16, .845, .02 + j * .18); vit.add(f) }
  for (let i = 0; i < 9; i++) { const f = makeFactura(tipos[(i + 2) % 4], 40 + i); f.position.set(-1.12 + i * .14, 1.068, -.13); vit.add(f) }
  for (const x of [.9, 1.12]) { const t = makeTorta(x * 10); t.position.set(x, .842, .08); t.scale.setScalar(.85); vit.add(t) }
  // canasto de pan atrás del mostrador
  { const can = new THREE.Group(); can.position.set(-2.95, 0, .8); g.add(can); can.add(box(.6, .5, .45, pbrMat(BB.B.madera, [1, 1], { color: 0xa57a4a, roughness: .85 }), 0, .25, 0)); for (let k = 0; k < 7; k++) { const p = makePan(k); p.position.set(-.18 + (k % 3) * .18, .5 + Math.floor(k / 3) * .05, -.1 + (k % 2) * .18); p.rotation.y = R() * .6; p.rotation.z = (R() - .5) * .4; can.add(p) } }
  // ---------- frente: vidriera y puerta con campanita ----------
  const paredF = pbrMat(BB.B.revoque, [2, 1], { color: 0xe3d8c2, roughness: .95 }); const fm = std({ color: 0x2a2620, roughness: .55, metalness: .3 });
  g.add(box(7.2, .6, .25, paredF, 0, .3, 3.12)); g.add(box(7.2, .45, .25, paredF, 0, 2.95, 3.12)); g.add(box(.3, 2.2, .25, paredF, -3.35, 1.7, 3.12)); g.add(box(.25, 2.2, .25, paredF, 1.93, 1.7, 3.12)); g.add(box(.25, 3.1, .25, paredF, 3.38, 1.55, 3.12));
  for (const x of [-3.18, -1.55, .1, 1.8]) g.add(box(.06, 2.1, .1, fm, x, 1.65, 3.0)); g.add(box(5.0, .06, .1, fm, -.69, 2.3, 3.0)); g.add(box(5.0, .08, .12, fm, -.69, .64, 3.0)); g.add(box(5.0, .06, .1, fm, -.69, 2.69, 3.0));
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, metalness: 0, transparent: true, opacity: .06, envMapIntensity: 1.2, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.98, 2.05), glassM); glass.position.set(-.69, 1.665, 3.0); g.add(glass); refs.vidrio = glass;
  const vin = canvasTex(1024, 300, (x) => { x.fillStyle = 'rgba(246,238,220,.94)'; x.font = '900 112px Inter'; x.textAlign = 'center'; x.fillText('PANADERÍA', 512, 125); x.font = '700 62px Inter'; x.fillText('LA ESPIGA · DESDE 1978', 512, 220); x.fillRect(262, 250, 500, 6) });
  const vinM = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .47), new THREE.MeshStandardMaterial({ map: vin, transparent: true, roughness: .4, side: THREE.DoubleSide })); vinM.position.set(-1.6, 2.0, 3.012); vinM.rotation.y = Math.PI; g.add(vinM);
  const door = new THREE.Group(); door.position.set(3.24, 0, 3.0); g.add(door);
  for (const [w, h, x, y] of [[1.16, .12, -.58, .06], [1.16, .37, -.58, 2.31], [.1, 2.5, -.05, 1.25], [.1, 2.5, -1.11, 1.25]]) door.add(box(w, h, .05, fm, x, y, 0));
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(.95, 2.0), glassM); dg.position.set(-.58, 1.15, .0); door.add(dg); door.add(cyl(.015, .015, .4, cr, -1.0, 1.1, .08)); refs.door = door;
  const bell = new THREE.Group(); bell.position.set(2.55, 2.68, 2.85); g.add(bell); const brass = std({ color: 0xc8a050, metalness: 1, roughness: .25 });
  bell.add(cyl(.004, .004, .12, std({ color: 0x222 }), 0, -.06, 0)); const bc = sh(new THREE.Mesh(new THREE.CylinderGeometry(.02, .05, .07, 24, 1, true), brass)); bc.material.side = THREE.DoubleSide; bc.position.y = -.15; bell.add(bc); refs.bell = bell;
  // lámparas colgantes cálidas
  refs.lamparas = []; for (const [x, z] of [[-.55, -1.35], [1.0, 1.0], [2.6, -1.2]]) { const lg = new THREE.Group(); lg.position.set(x, 3.1, z); g.add(lg); lg.add(cyl(.004, .004, .75, std({ color: 0x111 }), 0, -.37, 0));
    const sd = sh(new THREE.Mesh(new THREE.CylinderGeometry(.05, .26, .22, 32, 1, true), std({ color: 0xe9e2d0, roughness: .4, metalness: .1, side: THREE.DoubleSide }))); sd.position.y = -.84; lg.add(sd);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.04, 16, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffcf96).multiplyScalar(2.0), toneMapped: false })); bulb.position.y = -.9; lg.add(bulb);
    const pl = new THREE.PointLight(0xffd8b0, 1.1, 4.5, 1.7); pl.position.set(x, 2.15, z); g.add(pl); refs.lamparas.push(pl) }
  // luz cenital que proyecta sombras (tubo del techo)
  const key = new THREE.SpotLight(0xffe6c8, 4, 7.5, 1.05, .7, 1.6); key.position.set(.2, 3.02, -.9); key.target.position.set(-.3, 0, -1.1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = .3; key.shadow.camera.far = 8; key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .02; g.add(key, key.target); refs.key = key;
  // ---------- exterior: vereda, calle de José Mármol, farol encendido, casas con detalle ----------
  const ext = new THREE.Group(); g.add(ext); refs.exterior = ext;
  { const v = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.3), pbrMat(PZ.A.tiles, [26, 2.2], { color: 0xb3aea4, roughness: .8 })); v.rotation.x = -Math.PI / 2; v.position.set(0, .01, 4.85); v.receiveShadow = true; ext.add(v) }
  ext.add(box(40, .15, .2, std({ color: 0x8f8b84, roughness: .9 }), 0, .02, 6.45));
  { const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), pbrMat(PZ.A.asfalto, [10, 2.2], { color: 0x7d7874, roughness: .7 })); road.rotation.x = -Math.PI / 2; road.position.set(0, -.04, 11); road.receiveShadow = true; ext.add(road);
    for (let k = -8; k < 8; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .1), std({ color: 0xd8d2c0, roughness: .8 })); l.rotation.x = -Math.PI / 2; l.position.set(k * 2.6, -.035, 11); ext.add(l) } }
  ext.add(box(40, .15, .2, std({ color: 0x8f8b84, roughness: .9 }), 0, .02, 15.5)); { const v2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 3), pbrMat(PZ.A.tiles, [26, 2], { color: 0xa39d92, roughness: .85 })); v2.rotation.x = -Math.PI / 2; v2.position.set(0, .03, 17); ext.add(v2) }
  // fachada propia y vecinas
  ext.add(box(1.0, 3.6, .3, paredF, -4.0, 1.8, 3.15)); ext.add(box(1.4, 3.6, .3, paredF, 4.2, 1.8, 3.15)); ext.add(box(7.4, .7, .3, paredF, 0, 3.45, 3.15));
  { const cart = canvasTex(1024, 128, x => { x.fillStyle = '#3a2418'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#F6EEDC'; x.font = '900 74px Inter'; x.textAlign = 'center'; x.fillText('PANADERÍA LA ESPIGA', 512, 92) }); const cm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, .55), std({ map: cart, roughness: .5 })); cm.position.set(-.6, 3.45, 3.31); ext.add(cm) }
  refs.ventanasLuz = [];
  const casa = (x, z, w, h, col, ry = 0, sd = 1) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; ext.add(c); const RR = rng(sd);
    c.add(box(w, h, .4, pbrMat(BB.B.revoque, [w / 2, h / 2], { color: col, roughness: .95 }), 0, h / 2, 0)); c.add(box(w + .2, .18, .6, std({ color: 0xe3dccf, roughness: .9 }), 0, h + .09, .1));
    c.add(box(w, .55, .06, pbrMat(PZ.A.ladrillo, [w / 1.2, .4], { roughness: .9 }), 0, .27, .22)); // zócalo de ladrillo
    for (let k = 0; k < Math.floor(w / 2.4); k++) { const wx = -w / 2 + 1.3 + k * 2.4; const lit = RR() < .45;
      const vm = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: .25, metalness: .2, emissive: lit ? 0xffb066 : 0x000000, emissiveIntensity: lit ? 1.2 : 0 }); if (lit) refs.ventanasLuz.push(vm);
      c.add(box(1.0, 1.25, .08, vm, wx, 1.75, .2)); c.add(box(1.15, .08, .16, std({ color: 0xe9e4da }), wx, 1.08, .24));
      for (let b = 0; b < 6; b++) c.add(box(.025, 1.25, .025, std({ color: 0x222, metalness: .5, roughness: .5 }), wx - .45 + b * .18, 1.75, .27)); // reja
      if (RR() < .5) c.add(box(1.1, .5, .05, std({ color: [0x3d6a4a, 0x6a3d3a, 0x3a4d6a][Math.floor(RR() * 3)], roughness: .6 }), wx, 2.55, .26)) } // persiana/toldo
    if (w > 6) { c.add(box(2.4, 2.1, .06, std({ color: 0x6e6a64, roughness: .5, metalness: .5 }), w / 2 - 1.6, 1.05, .22)); for (let k = 0; k < 14; k++) c.add(box(2.4, .02, .03, std({ color: 0x55524d }), w / 2 - 1.6, .1 + k * .14, .26)) } // portón de garage
    c.traverse(o => o.castShadow = false); return c };
  casa(-9.5, 3.4, 9, 3.6, 0xd9cbb0, 0, 2); casa(10.5, 3.4, 11, 3.8, 0xc7b8a2, 0, 3);
  [[-14, 0xe0d2b8], [-6, 0xcfb99a], [1.5, 0xd8c6a8], [9, 0xb9c4c8], [16, 0xdccdb4]].forEach(([x, c], k) => casa(x, 18.6, 7.4, 3.4 + (k % 2) * .8, c, Math.PI, 10 + k));
  // auto estacionado
  { const car = new THREE.Group(); car.position.set(-3.6, 0, 7.6); ext.add(car); const pin = new THREE.MeshPhysicalMaterial({ color: 0x8a2a2a, metalness: .6, roughness: .3, clearcoat: 1 });
    car.add(box(3.9, .62, 1.7, pin, 0, .55, 0, .18)); car.add(box(2.1, .5, 1.5, new THREE.MeshPhysicalMaterial({ color: 0x15181d, metalness: .2, roughness: .05, clearcoat: 1 }), -.2, 1.07, 0, .15));
    for (const [x, z] of [[-1.25, -.82], [1.25, -.82], [-1.25, .82], [1.25, .82]]) { const w = cyl(.33, .33, .22, std({ color: 0x151515, roughness: .8 }), x, .33, z, 24); w.rotation.x = Math.PI / 2; car.add(w); const ll = cyl(.18, .18, .23, cr, x, .33, z, 16); ll.rotation.x = Math.PI / 2; car.add(ll) }
    for (const s of [-1, 1]) car.add(box(.05, .12, .3, new THREE.MeshBasicMaterial({ color: s < 0 ? 0x661010 : 0xddd6c4 }), s * 1.96, .7, .55)); }
  // árboles con mucho follaje (hojas instanciadas)
  refs.arboles = []; const tronco = std({ color: 0x4a3a2c, roughness: .95 }); const hojaG = new THREE.PlaneGeometry(.16, .1); const hojaM = new THREE.MeshStandardMaterial({ color: 0x4e6a2e, roughness: .8, side: THREE.DoubleSide });
  for (const [x, z, s] of [[-6.5, 5.7, 1.1], [5.6, 5.7, 1.15], [-9, 16.4, 1.3], [-2, 16.4, 1.2], [6, 16.4, 1.25], [12.5, 5.7, 1.1]]) { const tg = new THREE.Group(); tg.position.set(x, 0, z); ext.add(tg); const tr = cyl(.09 * s, .15 * s, 3.2 * s, tronco, 0, 1.6 * s, 0, 10); tr.rotation.z = .05; tg.add(tr);
    for (let b = 0; b < 4; b++) { const br = cyl(.03 * s, .06 * s, 1.4 * s, tronco, 0, 0, 0, 8); br.position.set(Math.cos(b * 1.7) * .4 * s, 3.2 * s, Math.sin(b * 1.7) * .4 * s); br.rotation.set(Math.sin(b * 1.7) * .7, 0, -Math.cos(b * 1.7) * .7); tg.add(br) }
    const NL = 1400; const il = new THREE.InstancedMesh(hojaG, hojaM, NL); const d = new THREE.Object3D(); const RR = rng(x * 7 + z);
    for (let k = 0; k < NL; k++) { const a = RR() * 6.28, rr = Math.pow(RR(), .5) * 1.6 * s, hh = (RR() - .35) * 1.5 * s; d.position.set(Math.cos(a) * rr, 3.7 * s + hh * (1 - rr / (2 * s)), Math.sin(a) * rr * .9); d.rotation.set(RR() * 3, RR() * 3, RR() * 3); d.scale.setScalar(.7 + RR() * .7); d.updateMatrix(); il.setMatrixAt(k, d.matrix); il.setColorAt(k, new THREE.Color().setHSL(.22 + RR() * .06, .45, .22 + RR() * .14)) }
    il.castShadow = true; tg.add(il); refs.arboles.push(tg) }
  // postes de luz y cables (catenarias)
  const cableM = std({ color: 0x15151a, roughness: .6 });
  const postes = [[-7.8, 6.1], [1.6, 6.1], [11, 6.1], [-4, 16.2], [7, 16.2]]; for (const [x, z] of postes) ext.add(cyl(.08, .12, 7.5, std({ color: 0x6a5a48, roughness: .9 }), x, 3.75, z, 10));
  const cat = (a, b, sag = .45) => { const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24; const p = a.clone().lerp(b, u); p.y -= Math.sin(Math.PI * u) * sag; pts.push(p) } const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .008, 5), cableM); ext.add(t) };
  for (let k = 0; k < 2; k++) { cat(new V(postes[k][0], 7.2, postes[k][1]), new V(postes[k + 1][0], 7.2, postes[k + 1][1])); cat(new V(postes[k][0], 6.8, postes[k][1]), new V(postes[k + 1][0], 6.8, postes[k + 1][1]), .6) }
  cat(new V(1.6, 7.0, 6.1), new V(-4, 7.0, 16.2), .9); cat(new V(1.6, 6.6, 6.1), new V(1.4, 3.2, 3.32), .25);
  // farol de la calle encendido (luz de sodio)
  const farol = new THREE.Group(); farol.position.set(3.8, 0, 6.15); ext.add(farol); farol.add(cyl(.06, .09, 5.2, std({ color: 0x2a2d33, metalness: .6, roughness: .4 }), 0, 2.6, 0, 12));
  { const arm = cyl(.035, .035, 1.4, std({ color: 0x2a2d33, metalness: .6 }), 0, 0, 0, 8); arm.rotation.x = Math.PI / 2 - .2; arm.position.set(0, 5.15, .6); farol.add(arm); farol.add(box(.32, .1, .55, std({ color: 0x2a2d33, metalness: .6 }), 0, 5.25, 1.25)) }
  const farolB = new THREE.Mesh(new THREE.BoxGeometry(.26, .03, .45), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .62, .25).multiplyScalar(3), toneMapped: false })); farolB.position.set(0, 5.19, 1.25); farol.add(farolB); refs.farolB = farolB;
  const farolL = new THREE.SpotLight(0xffa04a, 40, 14, .9, .6, 1.6); farolL.position.set(3.8, 5.1, 7.4); farolL.target.position.set(3.8, 0, 6.6); ext.add(farolL, farolL.target); refs.farolL = farolL;
  { const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, x => { const gg = x.createRadialGradient(64, 64, 0, 64, 64, 64); gg.addColorStop(0, 'rgba(255,190,110,.9)'); gg.addColorStop(.25, 'rgba(255,160,80,.35)'); gg.addColorStop(1, 'rgba(255,140,60,0)'); x.fillStyle = gg; x.fillRect(0, 0, 128, 128) }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.set(3.8, 5.1, 7.4); halo.scale.set(1.6, 1.6, 1); ext.add(halo); refs.farolHalo = halo }
  ext.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && 'envMapIntensity' in o.material && !refs.ventanasLuz.includes(o.material)) { o.material = o.material.clone(); o.material.envMapIntensity = .12; refs.extMats = refs.extMats || []; refs.extMats.push(o.material) } });
  // cielo: madrugada azul oscuro → mañana de sol
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { dia: { value: 0 }, tarde: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float dia,tarde;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}void main(){float y=clamp(p.y,0.,1.);vec3 hz=mix(vec3(.55,.45,.62),vec3(1.6,1.45,1.2),dia);vec3 zt=mix(vec3(.025,.05,.16),vec3(.35,.6,1.25),dia);hz=mix(hz,vec3(1.7,.9,.45),tarde);zt=mix(zt,vec3(.3,.35,.6),tarde);vec3 c=mix(hz,zt,pow(y,.42));float st=step(.9985,h(floor(p*420.)))*(1.-dia)*(1.-tarde)*smoothstep(.15,.5,y);gl_FragColor=vec4(c+st*.8,1.);}' }));
  sky.position.set(0, 0, 5); ext.add(sky); refs.cielo = sky;
  // luces: hemisférica fría de madrugada, sol de la mañana que entra por la vidriera
  const hemi = new THREE.HemisphereLight(0x5a72c0, 0x1e1a18, .3); g.add(hemi); refs.hemi = hemi;
  const amb = new THREE.AmbientLight(0x4a5a8a, .15); g.add(amb); refs.amb = amb;
  const sol = new THREE.DirectionalLight(0xffe0b0, 0); sol.position.set(-4, 7, 14); sol.target.position.set(.5, 0, -.5); g.add(sol, sol.target); refs.sol = sol;
  // ---------- harina flotando en la luz del horno ----------
  const NP = 1100; const pg = new THREE.BufferGeometry(); const pp = new Float32Array(NP * 3), ps = new Float32Array(NP); const RR = rng(77);
  for (let i = 0; i < NP; i++) { pp[i * 3] = -2.8 + RR() * 3.6; pp[i * 3 + 1] = .5 + RR() * 2.2; pp[i * 3 + 2] = -3.0 + RR() * 3.0; ps[i] = RR() }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(ps, 1));
  const dustM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: 'attribute float seed;uniform float t;varying float b;void main(){vec3 p=position;p.x+=sin(t*.21+seed*40.)*.12;p.y+=sin(t*.15+seed*23.)*.09-mod(t*.012+seed,1.)*.05;p.z+=cos(t*.18+seed*31.)*.12;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;'
      + 'float lit=exp(-pow(length(p.xz-vec2(-1.45,-2.6))/1.6,2.))+.25;b=lit*(.35+.65*fract(seed*13.));gl_PointSize=clamp(2.4*(1.+fract(seed*5.)*1.4)*(5./-mv.z),1.,8.);}',
    fragmentShader: 'uniform float k;varying float b;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(c));gl_FragColor=vec4(vec3(1.,.78,.5)*a*b*k*.5,1.);}' });
  const dust = new THREE.Points(pg, dustM); dust.frustumCulled = false; dust.renderOrder = 6; g.add(dust); refs.polvo = dustM;
  g.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && 'envMapIntensity' in o.material && o.material.envMapIntensity === 1) o.material.envMapIntensity = .5 });
  // ---------- estado ----------
  const cDawn = new THREE.Color(0x6f86c8), cDay = new THREE.Color(0xffe7c8), cT = new THREE.Color(0xffb070);
  function update(t, st = {}) {
    const dia = st.dia ?? 0, tarde = st.tarde ?? 0, ho = st.horno ?? 1; sky.material.uniforms.dia.value = dia; sky.material.uniforms.tarde.value = tarde;
    hemi.color.copy(cDawn).lerp(cDay, dia).lerp(cT, tarde); hemi.intensity = .3 + .6 * dia + .25 * tarde; amb.intensity = .15 + .1 * dia;
    sol.intensity = 5.5 * dia + 2.5 * tarde; sol.color.set(0xffe0b0).lerp(cT, tarde); sol.castShadow = false;
    farolL.intensity = 40 * (1 - dia) * (1 - tarde * .7); farolB.material.color.setRGB(1, .62, .25).multiplyScalar(.15 + 2.85 * (1 - dia) * (1 - tarde * .7)); refs.farolHalo.material.opacity = (1 - dia) * (1 - tarde * .6);
    refs.ventanasLuz.forEach(m => m.emissiveIntensity = 1.2 * (1 - dia) * (1 - tarde));
    (refs.extMats || []).forEach(m => m.envMapIntensity = .12 + .5 * dia);
    const fl = 1 + .06 * Math.sin(t * 7.3) + .04 * Math.sin(t * 13.1); hornoL.intensity = 2.2 * ho * fl; hornoIn.intensity = .7 * ho * fl; resM.color.setRGB(1, .35, .08).multiplyScalar(.3 + 1.2 * ho * fl);
    refs.lamparas.forEach(p => p.intensity = (st.lamp ?? 1.1)); key.intensity = 4 * (st.key ?? 1.0) * (1 + .3 * dia);
    refs.puertasH[1].rotation.x = (st.puertaHorno ?? 0) * Math.PI / 2 * .98;
    door.rotation.y = st.puerta ?? 0; const cT0 = st.campanaT ?? -9; bell.rotation.z = Math.sin((t - cT0) * 22) * .35 * Math.exp(-Math.max(0, t - cT0) * 2.2) * (t > cT0 ? 1 : 0);
    if (st.reloj) setReloj(st.reloj);
    dustM.uniforms.t.value = t; dustM.uniforms.k.value = (st.polvo ?? 1);
    refs.arboles.forEach((c, k) => { c.rotation.z = Math.sin(t * .8 + k) * .01 });
    const rf = st.reflejos || {}; reflPiso.visible = rf.piso ?? true; reflV.visible = rf.vitrina ?? false; reflT.visible = rf.vitrinaTop ?? false;
  }
  return { group: g, refs, update };
}
