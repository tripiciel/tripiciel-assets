// Escenas 3D · tienda de ropa de barrio en Lomas de Zamora, a la tarde (Three.js r160). Reutilizable.
// Requiere antes: await PZ.loadAssets(renderer) (../pizzeria), await BB.loadBarberia(renderer) (../barberia) y await loadTienda(renderer) (este archivo).
// Planta: x −3,4..3,4 · z −3,9 (pared del fondo con cubículos de madera) .. 3 (frente: dos vidrieras y la puerta) · techo 3,0 m.
//  · Mostrador: x −3,0..−1,4, z −2,4..−1,8 (alto 0,95) con caja registradora (refs.caja, cajón refs.cajon), bolsas de papel y posnet. Detrás, el lugar de la dueña (z ≈ −2,85).
//  · Percheros metálicos: refs.perchas (prendas colgadas que se hamacan al rozarlas: st.toques).
//  · Mesas de madera con ropa doblada; probadores con cortina (st.cortina = vaivén, st.abierta = [0..1, 0..1] corrida a la izquierda); espejo de pie con reflejo real (refs.espejo, Reflector).
//  · Vidriera izquierda (x −3,3..−0,5): amontonada → ordenada con st.orden 0..1 (quedan 3 prendas iluminadas, refs.spots).
//  · Exterior: vereda, cordón, calle con colectivos (st.colectivo = posición x), edificios enfrente.
//  · Sol de la tarde entrando por las vidrieras con haces y polvo; contraluz azul #1786B4.
// refs.obst: cajas de colisión [{n,x0,x1,z0,z1,y0,y1}] para el A* (planPath de ../ferreteria) y el control de traspasos.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import * as PZ from '../pizzeria/pizzeria.js';
import * as BB from '../barberia/barberia.js';
const { std, sh, ctex, rng, pbrMat } = PZ;
const V = THREE.Vector3;
export const SUN_DIR = new V(-.34, -.4, -.85).normalize();
export const T = {};
const ASSET = new URL('../assets/', import.meta.url).href;
export async function loadTienda(renderer) {
  const L = new THREE.TextureLoader(); const lt = (p, srgb) => new Promise((res, rej) => L.load(ASSET + p, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; res(t) }, undefined, rej));
  const pbr = async id => { const [c, n, r] = await Promise.all([lt(`ambientcg-${id}/${id}_1K-JPG_Color.jpg`, 1), lt(`ambientcg-${id}/${id}_1K-JPG_NormalGL.jpg`), lt(`ambientcg-${id}/${id}_1K-JPG_Roughness.jpg`)]); return { c, n, r } };
  const [piso, tela] = await Promise.all(['WoodFloor041', 'Fabric030'].map(pbr)); Object.assign(T, { piso, tela }); return T;
}
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0) => { const g = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); const o = sh(new THREE.Mesh(g, m)); o.position.set(x, y, z); return o };
const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, s = 20) => { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m)); o.position.set(x, y, z); return o };
function canvasTex(w, h, draw) { const C = ctex(w, h); draw(C.x, w, h); C.t.needsUpdate = true; return C.t }
export const telaMat = (color, o = {}) => { const n = T.tela.n.clone(); n.needsUpdate = true; n.repeat.set(3, 3); const r = T.tela.r.clone(); r.needsUpdate = true; r.repeat.set(3, 3);
  return new THREE.MeshPhysicalMaterial({ color, normalMap: n, normalScale: new THREE.Vector2(.7, .7), roughnessMap: r, roughness: .95, sheen: .6, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .4), sheenRoughness: .7, side: THREE.DoubleSide, ...o }) };
// ---------- prendas ----------
// silueta extruida (remera, camisa, vestido, campera) con pliegues: el origen queda en el gancho de la percha, la prenda cuelga hacia −y, de frente a +z.
const GEO = {};
export function prendaGeo(tipo = 'remera') {
  if (GEO[tipo]) return GEO[tipo];
  const s = new THREE.Shape(); const w = tipo === 'vestido' ? .2 : .23, L = tipo === 'vestido' ? .95 : tipo === 'campera' ? .66 : .62, sl = tipo === 'remera' ? .2 : .52;
  s.moveTo(-.05, -.07); s.quadraticCurveTo(0, -.1, .05, -.07); s.lineTo(w * .82, -.1); s.lineTo(w + sl * .55, -.1 - sl * .72); s.lineTo(w + sl * .55 - .09, -.1 - sl * .78); s.lineTo(w * .98, -.27);
  if (tipo === 'vestido') { s.lineTo(w * .8, -.42); s.lineTo(w * 1.45, -L); s.lineTo(-w * 1.45, -L); s.lineTo(-w * .8, -.42) } else { s.lineTo(w, -L); s.lineTo(-w, -L) }
  s.lineTo(-w * .98, -.27); s.lineTo(-w - sl * .55 + .09, -.1 - sl * .78); s.lineTo(-w - sl * .55, -.1 - sl * .72); s.lineTo(-w * .82, -.1); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .018, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -.009); const p = g.attributes.position; const v = new V();
  // subdividir no hace falta: pliegues por desplazamiento suave en z según x e y (caída de la tela)
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const dy = Math.max(0, -v.y - .1); v.z += .018 * Math.sin(v.x * 21 + v.y * 3) * Math.min(1, dy * 3) + .03 * dy * dy; v.x *= 1 + .05 * dy; p.setXYZ(i, v.x, v.y, v.z) }
  g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.5, uv.getY(i) * 1.5);
  GEO[tipo] = g; return g;
}
const perchaGeo = (() => { let g; return () => { if (g) return g; const c = new THREE.CatmullRomCurve3([new V(-.21, -.11, 0), new V(-.1, -.06, 0), new V(0, -.035, 0), new V(.1, -.06, 0), new V(.21, -.11, 0), new V(-.21, -.11, 0)], true); g = new THREE.TubeGeometry(c, 40, .004, 6, true); return g } })();
export function makePrenda(tipo, color, { etiqueta = null, seed = 1 } = {}) {
  const pv = new THREE.Group(); // pivote en el gancho
  const hk = sh(new THREE.Mesh(new THREE.TorusGeometry(.022, .0028, 6, 16, Math.PI * 1.3), PZ.A.metal ? std({ color: 0xc9ccd0, metalness: 1, roughness: .3 }) : std({ color: 0xccc })));
  hk.rotation.z = -.5; hk.position.y = -.005; pv.add(hk);
  const pm = sh(new THREE.Mesh(perchaGeo(), std({ color: 0x6b4a2e, roughness: .5 }))); pv.add(pm);
  const m = sh(new THREE.Mesh(prendaGeo(tipo), telaMat(color))); m.position.y = -.01; pv.add(m); pv.userData.cuerpo = m;
  if (etiqueta !== null) { const tg = new THREE.Group(); tg.position.set(.17, -.16, .03); pv.add(tg);
    const hilo = sh(new THREE.Mesh(new THREE.CylinderGeometry(.0008, .0008, .05, 4), std({ color: 0xeeeeee }))); hilo.position.y = -.025; tg.add(hilo);
    const card = new THREE.Group(); card.position.y = -.05; tg.add(card);
    const tx = canvasTex(128, 192, (x) => { x.fillStyle = '#f4efe6'; x.fillRect(0, 0, 128, 192); x.fillStyle = '#ddd5c6'; x.beginPath(); x.arc(64, 22, 8, 0, 7); x.fill(); if (etiqueta) { x.fillStyle = '#0A3C55'; x.font = '900 34px Inter'; x.textAlign = 'center'; x.fillText(etiqueta, 64, 112) } });
    const back = canvasTex(128, 192, (x) => { x.fillStyle = '#efe9de'; x.fillRect(0, 0, 128, 192); x.fillStyle = '#ddd5c6'; x.beginPath(); x.arc(64, 22, 8, 0, 7); x.fill() });
    const f = sh(new THREE.Mesh(new THREE.PlaneGeometry(.05, .075), std({ map: tx, roughness: .8 }))); f.position.set(0, -.037, .0008); card.add(f);
    const b = sh(new THREE.Mesh(new THREE.PlaneGeometry(.05, .075), std({ map: back, roughness: .8 }))); b.position.set(0, -.037, -.0008); b.rotation.y = Math.PI; card.add(b);
    pv.userData.etiqueta = card }
  return pv;
}
export function makePilaDoblada(n, colors, R) { const g = new THREE.Group(); let y = 0;
  for (let k = 0; k < n; k++) { const h = .03 + R() * .012; const m = box(.34 + R() * .03, h, .27 + R() * .02, telaMat(colors[(k + (R() * colors.length | 0)) % colors.length]), (R() - .5) * .02, y + h / 2, (R() - .5) * .02, .012); m.rotation.y = (R() - .5) * .06; g.add(m); y += h } g.userData.h = y; return g }

export function makeTiendaRopa({ seed = 9 } = {}) {
  const g = new THREE.Group(); const refs = { obst: [], perchas: [] }; const R = rng(seed);
  const obst = (n, x0, x1, z0, z1, y0 = 0, y1 = 3) => refs.obst.push({ n, x0, x1, z0, z1, y0, y1 });
  const mad = pbrMat(BB.B.madera, [1, 1], { color: 0xd9b48a, roughness: .62 }); const madO = pbrMat(BB.B.madera, [1, 1], { color: 0x9a6a42, roughness: .58 });
  const pared = pbrMat(BB.B.revoque, [3, 1.2], { color: 0xefe6d8, roughness: .95 }); const paredAcento = pbrMat(BB.B.revoque, [3, 1.2], { color: 0x8fa79a, roughness: .95 });
  const cromo = new THREE.MeshPhysicalMaterial({ color: 0xd8dce2, metalness: 1, roughness: .2, clearcoat: .3 }); const negro = std({ color: 0x18191c, roughness: .45 });
  // piso de madera clara
  { const c = T.piso.c.clone(), n = T.piso.n.clone(), r = T.piso.r.clone();[c, n, r].forEach(t => { t.needsUpdate = true; t.repeat.set(3.5, 3.5) });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshStandardMaterial({ map: c, normalMap: n, roughnessMap: r, color: 0xffe8d0, roughness: .55, envMapIntensity: .5 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -.45); fl.receiveShadow = true; g.add(fl); refs.piso = fl }
  const ao = (w, h, x, z, a = .5) => { const s = PZ.makeSombraSuave ? PZ.makeSombraSuave(w, h, a) : null; if (!s) return; s.rotation.x = -Math.PI / 2; s.position.set(x, .003, z); s.renderOrder = 4; g.add(s) };
  // paredes y techo
  g.add(box(7, 3, .2, pared, 0, 1.5, -4.0)); g.add(box(.2, 3, 7.2, paredAcento, -3.5, 1.5, -.45)); g.add(box(.2, 3, 7.2, pared, 3.5, 1.5, -.45));
  g.add(box(7.2, .12, 7.2, std({ color: 0xf2ede4, roughness: .9 }), 0, 3.06, -.45));
  obst('pared-fondo', -3.5, 3.5, -4.1, -3.9); obst('pared-izq', -3.7, -3.4, -4.1, 3.1); obst('pared-der', 3.4, 3.7, -4.1, 3.1);
  // luces de techo (discos)
  const glowM = PZ.glow(0xfff1dc, 2.2); for (const [x, z] of [[-2, -2], [0, -2], [2, -2], [-2, 0], [0, 0], [2, 0], [-2, 1.8], [2, 1.8]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(.09, 24), glowM); d.rotation.x = Math.PI / 2; d.position.set(x, 2.995, z); g.add(d) }
  // ---------- fondo: cubículos de madera con ropa doblada ----------
  const cub = new THREE.Group(); cub.position.set(-1.35, 0, -3.72); g.add(cub); obst('cubiculos', -3.3, .55, -3.95, -3.5);
  for (let k = 0; k <= 5; k++) cub.add(box(.035, 2.3, .4, madO, -1.9 + k * .76, 1.15, 0)); [0.02, .55, 1.1, 1.65, 2.28].forEach(y => cub.add(box(3.84, .035, .4, madO, 0, y, 0)));
  const COLS = [0xe9e4da, 0x2b3a52, 0x9a3b34, 0xc9b28c, 0x5b6f5d, 0x1d1d22, 0xd7a35a, 0x7b8fa8, 0xb4675a, 0xf0e9dc];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const p = makePilaDoblada(3 + (R() * 4 | 0), COLS, R); p.position.set(-1.52 + i * .76, .04 + j * .55, 0); p.scale.setScalar(.95); cub.add(p) }
  // ---------- mostrador ----------
  const mos = new THREE.Group(); mos.position.set(-2.2, 0, -2.1); g.add(mos); refs.mostrador = mos; obst('mostrador', -3.0, -1.4, -2.4, -1.8, 0, .95);
  mos.add(box(1.6, .9, .6, mad, 0, .45, 0)); mos.add(box(1.68, .05, .68, madO, 0, .925, 0, .01));
  for (let k = 0; k < 9; k++) mos.add(box(.012, .8, .01, madO, -.72 + k * .18, .45, .302));
  // caja registradora: cuerpo, teclado inclinado, visor y cajón que sale hacia la dueña (−z)
  const caja = new THREE.Group(); caja.position.set(.2, .95, -.02); mos.add(caja); refs.caja = caja;
  const gris = std({ color: 0x2b2e33, roughness: .4 }), crema = std({ color: 0xe6e1d6, roughness: .5 });
  caja.add(box(.42, .12, .4, gris, 0, .06, 0, .015)); const tec = box(.36, .05, .2, crema, 0, .15, .05, .01); tec.rotation.x = .35; caja.add(tec);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const kk = box(.05, .015, .035, std({ color: j === 3 && i === 3 ? 0x1786B4 : 0x3a3d44, roughness: .5 }), -.12 + i * .075, .18 - j * .012, .1 - j * .04, .004); kk.rotation.x = .35; caja.add(kk) }
  caja.add(cyl(.012, .012, .14, gris, .12, .2, -.12)); const vis = box(.16, .06, .02, gris, .12, .3, -.12); caja.add(vis);
  const vtex = canvasTex(160, 60, x => { x.fillStyle = '#0b2a1c'; x.fillRect(0, 0, 160, 60); x.fillStyle = '#7dffb0'; x.font = '700 34px IBM Plex Mono, monospace'; x.textAlign = 'right'; x.fillText('0.00', 150, 44) });
  const vs = new THREE.Mesh(new THREE.PlaneGeometry(.14, .045), PZ.glow(0xffffff, .9)); vs.material = new THREE.MeshBasicMaterial({ map: vtex, toneMapped: false }); vs.position.set(.12, .3, -.109); vs.rotation.y = Math.PI; caja.add(vs);
  const cajon = new THREE.Group(); cajon.position.set(0, -.07, 0); caja.add(cajon); refs.cajon = cajon;
  cajon.add(box(.4, .07, .38, gris, 0, 0, 0, .008)); const inside = std({ color: 0x15161a, roughness: .7 });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(.36, .005, .3), inside); tray.position.set(0, .03, -.02); cajon.add(tray);
  for (let k = 0; k < 4; k++) cajon.add(box(.006, .035, .3, gris, -.135 + k * .09, .045, -.02)); // separadores vacíos
  cajon.add(box(.12, .02, .01, cromo, 0, 0, -.195));
  // posnet y bolsas de papel
  const pos = new THREE.Group(); pos.position.set(-.45, .95, .12); pos.rotation.y = .3; mos.add(pos); pos.add(box(.08, .03, .16, negro, 0, .015, 0, .01)); const pst = box(.06, .002, .05, std({ color: 0x0f2a3a, emissive: 0x1786B4, emissiveIntensity: .35 }), 0, .031, -.035); pos.add(pst);
  const kraft = pbrMat(PZ.A.carton, [1, 1], { color: 0xd4ab78, roughness: .9 }); refs.bolsas = [];
  const bolsa = (s = 1) => { const b = new THREE.Group(); b.add(box(.26 * s, .32 * s, .12 * s, kraft, 0, .16 * s, 0)); const hc = new THREE.TorusGeometry(.05 * s, .004, 6, 16, Math.PI); for (const z of [-.04, .04]) { const h = sh(new THREE.Mesh(hc, std({ color: 0xb08a5a, roughness: .9 }))); h.position.set(0, .32 * s, z * s); b.add(h) }
    const lg = canvasTex(256, 256, x => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 256, 256); x.strokeStyle = '#6b4a2a'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 70, 0, 7); x.stroke(); x.fillStyle = '#6b4a2a'; x.font = '800 30px Inter'; x.textAlign = 'center'; x.fillText('ROPA', 128, 140) });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(.16 * s, .16 * s), new THREE.MeshStandardMaterial({ map: lg, transparent: true, roughness: .9 })); pl.position.set(0, .17 * s, .061 * s); b.add(pl); return b };
  refs.makeBolsa = bolsa;
  for (let k = 0; k < 3; k++) { const b = bolsa(.9); b.position.set(-.62 + k * .07, .95, -.18 + k * .02); b.rotation.y = .2 * k; mos.add(b) }
  // ---------- percheros metálicos ----------
  const rack = (x0, x1, z, n, prendas) => { const r = new THREE.Group(); g.add(r); const y = 1.52; const L = x1 - x0, cx = (x0 + x1) / 2;
    r.add(cyl(.013, .013, L, cromo, cx, y, z).rotateZ(Math.PI / 2)); r.children[r.children.length - 1].position.set(cx, y, z);
    for (const x of [x0, x1]) { r.add(cyl(.016, .016, y, cromo, x, y / 2, z)); r.add(box(.03, .03, .55, cromo, x, .015, z)); for (const dz of [-.26, .26]) r.add(cyl(.02, .02, .03, negro, x, .015, z + dz)) }
    obst('perchero', x0 - .05, x1 + .05, z - .3, z + .3, 0, 1.6);
    for (let k = 0; k < n; k++) { const tp = prendas[k % prendas.length]; const p = makePrenda(tp[0], tp[1], { etiqueta: '' }); const x = x0 + .12 + k * (L - .24) / (n - 1); p.position.set(x, y + .03, z); p.rotation.y = Math.PI / 2 + (R() - .5) * .12; g.add(p); refs.perchas.push({ p, x, z, k: refs.perchas.length, base: p.rotation.y }) } return r };
  const PR = [['remera', 0xe8e2d6], ['camisa', 0x7b8fa8], ['campera', 0x4a3a2c], ['remera', 0x9a3b34], ['vestido', 0xc98f6a], ['camisa', 0xf0ece4], ['remera', 0x2b3a52], ['vestido', 0x5b6f5d], ['campera', 0x1d1d22], ['remera', 0xd7a35a]];
  rack(1.3, 3.1, .25, 12, PR); refs.rackR = { x0: 1.3, x1: 3.1, z: .25 };
  rack(-3.1, -1.7, .95, 9, PR.slice(3).concat(PR.slice(0, 3))); refs.rackL = { x0: -3.1, x1: -1.7, z: .95 };
  // ---------- mesas con ropa doblada ----------
  const mesa = (x, z, w, d, rot = 0) => { const m = new THREE.Group(); m.position.set(x, 0, z); m.rotation.y = rot; g.add(m); m.add(box(w, .05, d, madO, 0, .78, 0, .01)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.add(box(.05, .76, .05, madO, a * (w / 2 - .06), .38, b * (d / 2 - .06)));
    const nx = Math.floor(w / .4), nz = Math.floor(d / .32); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const p = makePilaDoblada(2 + (R() * 4 | 0), COLS, R); p.position.set(-w / 2 + .22 + i * ((w - .44) / Math.max(1, nx - 1)), .805, -d / 2 + .18 + j * ((d - .36) / Math.max(1, nz - 1))); m.add(p) }
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot)); const hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2; obst('mesa', x - hw, x + hw, z - hd, z + hd, 0, .85); return m };
  refs.mesa1 = mesa(-.65, -1.0, 1.3, .75); refs.mesa2 = mesa(2.1, -1.85, 1.1, .7);
  // ---------- probadores con cortina ----------
  const prob = new THREE.Group(); g.add(prob); obst('probadores', 1.55, 3.4, -3.95, -2.95);
  prob.add(box(.06, 2.2, 1.0, pared, 1.58, 1.1, -3.45)); prob.add(box(.06, 2.2, 1.0, pared, 2.48, 1.1, -3.45)); prob.add(box(1.9, .06, .06, cromo, 2.45, 2.15, -2.97));
  refs.cortinas = [];
  for (const cx of [2.03, 2.94]) { const geo = new THREE.PlaneGeometry(.86, 2.05, 40, 20); const base = geo.attributes.position.array.slice(); const m = sh(new THREE.Mesh(geo, telaMat(0x7a2f2a, { roughness: 1 }))); m.position.set(cx, 1.1, -2.98); prob.add(m); refs.cortinas.push({ m, base, cx });
    for (let k = 0; k < 10; k++) prob.add(cyl(.012, .012, .02, cromo, cx - .4 + k * .089, 2.14, -2.97).rotateX(Math.PI / 2)) }
  // ---------- espejo de pie con reflejo real ----------
  const esp = new THREE.Group(); esp.position.set(.95, 0, -3.55); esp.rotation.y = .75; g.add(esp); refs.espejo = esp; obst('espejo', .55, 1.35, -3.8, -3.35, 0, 2);
  esp.add(box(.78, 1.9, .06, madO, 0, .98, -.02, .015)); const refl = new Reflector(new THREE.PlaneGeometry(.68, 1.78), { textureWidth: 512, textureHeight: 1340, color: 0xc8ccd0, clipBias: .003 }); refl.position.set(0, .98, .015); esp.add(refl); refs.reflector = refl;
  for (const dx of [-.3, .3]) { const pata = box(.05, .05, .5, madO, dx, .03, -.15); esp.add(pata) }
  // ---------- frente: vidrieras, puerta, carteles ----------
  const marco = std({ color: 0x1f2226, roughness: .4, metalness: .6 }); const vidrio = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .08, envMapIntensity: 1.2, depthWrite: false });
  const fz = 3; g.add(box(7, .35, .2, pared, 0, .175, fz)); g.add(box(7, .4, .2, pared, 0, 2.8, fz)); // zócalo y dintel
  for (const x of [-3.42, -.62, .94, 3.42]) g.add(box(.08, 2.6, .14, marco, x, 1.3, fz));
  g.add(box(1.5, .08, .14, marco, .16, 2.34, fz)); g.add(box(1.5, .46, .2, pared, .16, 2.57, fz));
  const vL = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 2.25), vidrio); vL.position.set(-2.02, 1.475, fz); vL.renderOrder = 6; g.add(vL); const vR = vL.clone(); vR.scale.x = 2.4 / 2.72; vR.position.set(2.18, 1.475, fz); g.add(vR); refs.vidrios = [vL, vR];
  obst('frente-izq', -3.5, -.6, 2.9, 3.1); obst('frente-der', .92, 3.5, 2.9, 3.1); obst('puerta-abierta', .84, .96, 1.85, 2.95, 0, 2.3);
  // puerta de vidrio abierta hacia adentro, contra la vidriera derecha
  const puerta = new THREE.Group(); puerta.position.set(.9, 0, 2.92); puerta.rotation.y = -Math.PI / 2; g.add(puerta); refs.puerta = puerta;
  puerta.add(box(.05, 2.28, .05, marco, -.025, 1.14, 0)); puerta.add(box(.05, 2.28, .05, marco, -1.07, 1.14, 0)); puerta.add(box(1.08, .05, .05, marco, -.55, 2.27, 0)); puerta.add(box(1.08, .1, .05, marco, -.55, .05, 0));
  const pv = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.12), vidrio); pv.position.set(-.55, 1.16, 0); puerta.add(pv); puerta.add(box(.02, .3, .03, cromo, -.95, 1.05, .04));
  // campanita sobre la puerta
  const bell = new THREE.Group(); bell.position.set(.16, 2.3, 2.85); g.add(bell); refs.bell = bell; const bc = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 10, 0, 7, 0, 1.9), new THREE.MeshPhysicalMaterial({ color: 0xd4a84a, metalness: 1, roughness: .25 })); bc.position.y = -.05; bell.add(sh(bc));
  // cartel exterior
  const cart = canvasTex(1024, 200, x => { x.fillStyle = '#e9e1d2'; x.fillRect(0, 0, 1024, 200); x.fillStyle = '#3a2e24'; x.font = '800 92px Inter'; x.textAlign = 'center'; x.fillText('TIENDA DE ROPA', 512, 132) });
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(3, .55), std({ map: cart, roughness: .7 })); cartel.position.set(0, 2.77, 3.11); g.add(cartel);
  // ---------- vidriera izquierda: amontonada → 3 prendas ----------
  const vit = new THREE.Group(); g.add(vit); refs.vidriera = vit; obst('vidriera', -3.4, -.66, 2.25, 2.95, 0, 2.6);
  vit.add(box(2.72, .3, .7, madO, -2.03, .15, 2.6)); const fondo = box(2.72, 2.3, .03, paredAcento, -2.03, 1.45, 2.24); vit.add(fondo);
  const maniqui = (color, tipo) => { const m = new THREE.Group(); const blanco = new THREE.MeshPhysicalMaterial({ color: 0xf1ede6, roughness: .3, clearcoat: .6 });
    m.add(cyl(.012, .012, .9, cromo, 0, .75, 0)); m.add(cyl(.14, .16, .02, cromo, 0, .31, 0));
    const tor = new THREE.LatheGeometry([[.001, 1.0], [.12, 1.02], [.15, 1.12], [.13, 1.3], [.165, 1.45], [.15, 1.55], [.06, 1.62], [.05, 1.72], [.001, 1.73]].map(([r, y]) => new THREE.Vector2(r, y)), 32); tor.scale(1, 1, .65);
    m.add(sh(new THREE.Mesh(tor, blanco))); const hd = sh(new THREE.Mesh(new THREE.SphereGeometry(.085, 20, 16), blanco)); hd.scale.set(.85, 1.15, .95); hd.position.y = 1.86; m.add(hd);
    const pr = sh(new THREE.Mesh(prendaGeo(tipo), telaMat(color))); pr.position.set(0, 1.62, .0); pr.scale.set(.78, .8, 2.4); m.add(pr); return m };
  refs.keep = [];
  const k1 = maniqui(0xc98f6a, 'vestido'); k1.position.set(-2.85, 0, 2.6); vit.add(k1); refs.keep.push(k1);
  const k2 = maniqui(0x2b3a52, 'campera'); k2.position.set(-1.12, 0, 2.6); vit.add(k2); refs.keep.push(k2);
  const k3 = makePrenda('camisa', 0xf0ece4, {}); k3.position.set(-2.0, 1.95, 2.55); vit.add(k3); vit.add(cyl(.004, .004, .45, cromo, -2.0, 2.2, 2.55)); refs.keep.push(k3);
  // amontonado: muchas prendas colgadas, pilas, cajas y carteles que salen en cámara rápida
  refs.clutter = []; const CR = rng(77);
  for (let k = 0; k < 34; k++) { let o; const r = CR(); const col = COLS[(CR() * COLS.length) | 0];
    if (r < .45) { o = makePrenda(['remera', 'camisa', 'vestido', 'campera'][k % 4], col, {}); o.position.set(-3.25 + CR() * 2.5, 1.3 + CR() * .95, 2.35 + CR() * .5); o.rotation.set((CR() - .5) * .2, (CR() - .5) * .9, (CR() - .5) * .4); o.scale.setScalar(.8 + CR() * .3) }
    else if (r < .75) { o = makePilaDoblada(3 + (CR() * 5 | 0), COLS, CR); o.position.set(-3.25 + CR() * 2.5, .3, 2.35 + CR() * .5); o.rotation.y = CR() * 3 }
    else if (r < .88) { o = box(.25 + CR() * .2, .18 + CR() * .2, .25, kraft, -3.2 + CR() * 2.45, .4, 2.4 + CR() * .4); o.position.y = .3 + o.geometry.parameters.height / 2; o.rotation.y = CR() }
    else { const tx = canvasTex(256, 160, x => { x.fillStyle = ['#E5243B', '#f3d23a', '#ffffff'][k % 3]; x.fillRect(0, 0, 256, 160); x.fillStyle = '#111'; x.font = '900 70px Inter'; x.textAlign = 'center'; x.fillText(['%', '2x1', 'OFERTA'][k % 3], 128, 105) });
      o = new THREE.Mesh(new THREE.PlaneGeometry(.32, .2), std({ map: tx, roughness: .8, side: THREE.DoubleSide })); o.position.set(-3.2 + CR() * 2.45, .7 + CR() * 1.5, 2.85); o.rotation.z = (CR() - .5) * .5 }
    o.userData.p0 = o.position.clone(); o.userData.r0 = o.rotation.clone(); o.userData.dir = new V((o.position.x + 1.9) * 2 + (CR() - .5) * 2, 1.5 + CR() * 2, -2 - CR() * 2); o.userData.d0 = CR() * .7; vit.add(o); refs.clutter.push(o) }
  // spots de las 3 prendas
  refs.spots = []; for (const k of refs.keep) { const s = new THREE.SpotLight(0xfff0dc, 0, 3.2, .32, .5, 1.4); const wp = new V(); k.getWorldPosition(wp); s.position.set(wp.x, 2.75, 2.75); s.target.position.set(wp.x, wp.y > 1 ? 1.6 : 1.2, wp.z); g.add(s, s.target); refs.spots.push(s) }
  // ---------- exterior ----------
  const ext = new THREE.Group(); g.add(ext); refs.exterior = ext;
  const vereda = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.4), PZ.tilesSucios([12, 1])); vereda.rotation.x = -Math.PI / 2; vereda.position.set(0, .0, 4.8); vereda.receiveShadow = true; ext.add(vereda);
  ext.add(box(40, .16, .25, std({ color: 0xa8a39a, roughness: .9 }), 0, .02, 6.5));
  const asf = pbrMat(PZ.A.asfalto, [16, 3], { roughness: .9 }); const calle = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), asf); calle.rotation.x = -Math.PI / 2; calle.position.set(0, -.12, 10.6); calle.receiveShadow = true; ext.add(calle);
  for (let k = 0; k < 10; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .12), std({ color: 0xe8e2c8, roughness: .8 })); l.rotation.x = -Math.PI / 2; l.position.set(-18 + k * 4, -.115, 10.6); ext.add(l) }
  const lad = pbrMat(PZ.A.ladrillo, [6, 2], { color: 0xd8b8a0 });
  for (let k = 0; k < 7; k++) { const w = 4 + R() * 2, h = 4 + R() * 5; const x = -16 + k * 5.4; const b = box(w, h, 2, k % 2 ? lad : pbrMat(BB.B.revoque, [3, 2], { color: [0xe8d6b8, 0xc9d4d8, 0xe9c9a8][k % 3] }), x, h / 2 - .1, 16); ext.add(b);
    for (let i = 0; i < 2; i++) for (let j = 0; j < Math.floor(h / 1.6); j++) { const wdw = box(.9, 1, .05, std({ color: 0x23303a, roughness: .2, metalness: .3 }), x - w / 4 + i * w / 2, 1.2 + j * 1.6, 14.98); ext.add(wdw) }
    const toldo = box(w * .8, .1, 1, std({ color: [0x9a3b34, 0x2b5a7a, 0x3d6b4a][k % 3], roughness: .8 }), x, 2.6, 14.6); toldo.rotation.x = -.25; ext.add(toldo) }
  for (const x of [-5, 4.6, 11]) { const tr = new THREE.Group(); tr.position.set(x, 0, 6.1); ext.add(tr); tr.add(cyl(.11, .14, 3, std({ color: 0x5a4434, roughness: .9 }), 0, 1.5, 0)); for (let k = 0; k < 7; k++) { const s = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.7 + R() * .4, 1), std({ color: [0x4a6b34, 0x5a7a3e, 0x3e5a2c][k % 3], roughness: .9, flatShading: true }))); s.position.set((R() - .5) * 1.4, 3.1 + R() * 1.1, (R() - .5) * 1.2); tr.add(s) } }
  // colectivo
  const bus = new THREE.Group(); ext.add(bus); refs.colectivo = bus; const busM = std({ color: 0xc8352e, roughness: .35, metalness: .2 }), busC = std({ color: 0xefe6d2, roughness: .4 });
  bus.add(box(11, 1.4, 2.5, busM, 0, 1.0, 0, .08)); bus.add(box(11, 1.1, 2.5, busC, 0, 2.25, 0, .08)); for (let k = 0; k < 8; k++) bus.add(box(1.1, .8, 2.52, std({ color: 0x1e2a33, roughness: .1, metalness: .4 }), -4.6 + k * 1.3, 2.2, 0));
  for (const x of [-3.5, 3.6]) for (const z of [-1.2, 1.2]) { const w = cyl(.5, .5, .3, negro, x, .38, z); w.rotation.x = Math.PI / 2; bus.add(w) } bus.position.set(-30, -.12, 9.3);
  // cielo
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 w;void main(){w=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 w;void main(){float y=max(w.y,0.);vec3 c=mix(vec3(1.0,.82,.62),vec3(.55,.72,.92),pow(y,.6));gl_FragColor=vec4(c*1.15,1.);}' })); sky.position.set(0, 0, 5); ext.add(sky);
  // ---------- luces ----------
  const hemi = new THREE.HemisphereLight(0xdce8ff, 0x6a5440, .55); g.add(hemi);
  const sol = new THREE.DirectionalLight(0xffc88e, 3.6); sol.position.copy(new V(0, 0, 1).addScaledVector(SUN_DIR, -14)); sol.target.position.set(0, 0, 1); g.add(sol, sol.target);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const sc = sol.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 2; sc.far = 30; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; refs.sol = sol;
  const inter = new THREE.PointLight(0xffe7cc, 1.1, 7, 1.5); inter.position.set(0, 2.7, -1); g.add(inter);
  const inter2 = new THREE.PointLight(0xffe7cc, .7, 6, 1.5); inter2.position.set(-2.2, 2.6, -2.2); g.add(inter2);
  const azul = new THREE.PointLight(0x1786B4, 2.4, 6, 1.4); azul.position.set(.4, 2.2, -3.4); g.add(azul); refs.azul = azul; // contraluz azul de marca
  const azul2 = new THREE.SpotLight(0x1786B4, 6, 9, .6, .6, 1.2); azul2.position.set(-3, 2.8, -3.6); azul2.target.position.set(-1, 1, 0); g.add(azul2, azul2.target); refs.azul2 = azul2;
  // ---------- haces de sol por las vidrieras + polvo ----------
  const inBeam = `float beam(vec3 w){float t=(w.z-3.0)/(${SUN_DIR.z.toFixed(4)});vec3 o=w-t*vec3(${SUN_DIR.x.toFixed(4)},${SUN_DIR.y.toFixed(4)},${SUN_DIR.z.toFixed(4)});
    float inWin=(smoothstep(-3.38,-3.3,o.x)*smoothstep(-.66,-.74,o.x)+smoothstep(.98,1.06,o.x)*smoothstep(3.38,3.3,o.x))*smoothstep(.38,.5,o.y)*smoothstep(2.58,2.5,o.y);
    return inWin*step(w.z,2.95)*step(0.,w.y);}`;
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 1 }, t: { value: 0 } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float k,t;varying vec3 w;${inBeam}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float b=beam(w);float fl=.75+.25*n(w.xy*2.+t*.1);gl_FragColor=vec4(vec3(1.,.8,.55)*b*fl*.018*k,1.);}` });
  const slabs = new THREE.Group(); g.add(slabs); refs.slabs = slabs;
  for (let k = 0; k < 22; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(7, 3), beamM); p.position.set(0, 1.5, 2.9 - k * .3); slabs.add(p) }
  slabs.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.renderOrder = 7 } });
  const N = 2600; const pg = new THREE.BufferGeometry(); const pp = new Float32Array(N * 3), ps = new Float32Array(N); const DR = rng(5);
  for (let k = 0; k < N; k++) { pp[k * 3] = -3.3 + DR() * 6.6; pp[k * 3 + 1] = .1 + DR() * 2.7; pp[k * 3 + 2] = -3.6 + DR() * 6.5; ps[k] = DR() }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(ps, 1));
  const dustM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: `attribute float seed;uniform float t;varying float b;${inBeam}void main(){vec3 p=position;p.x+=sin(t*.21+seed*40.)*.14;p.y+=sin(t*.15+seed*23.)*.1;p.z+=cos(t*.18+seed*31.)*.14;
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float lit=beam((modelMatrix*vec4(p,1.)).xyz);b=(.03+lit)*(.3+.7*fract(seed*13.))*(.7+.3*sin(t*3.+seed*90.));gl_PointSize=clamp(2.6*(1.+fract(seed*5.))*(5./-mv.z),1.,10.);}`,
    fragmentShader: 'uniform float k;varying float b;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(c));gl_FragColor=vec4(vec3(1.,.9,.75)*a*b*k,1.);}' });
  const dust = new THREE.Points(pg, dustM); dust.frustumCulled = false; dust.renderOrder = 8; g.add(dust); refs.polvo = dustM;
  g.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && 'envMapIntensity' in o.material && o.material.envMapIntensity === 1) o.material.envMapIntensity = .55 });

  function update(t, st = {}) {
    beamM.uniforms.t.value = t; beamM.uniforms.k.value = st.haz ?? 1; dustM.uniforms.t.value = t; dustM.uniforms.k.value = st.polvo ?? 1; slabs.visible = st.haces ?? true;
    sol.intensity = 3.6 * (st.sol ?? 1);
    // campanita
    const cT = st.campanaT ?? -9; bell.rotation.z = t > cT ? Math.sin((t - cT) * 24) * .45 * Math.exp(-(t - cT) * 2.4) : 0;
    // cajón de la caja: sale 0,24 m hacia la dueña
    cajon.position.z = -(st.cajon ?? 0) * .24;
    // perchas: se hamacan al rozarlas (oscilador amortiguado) + leve aire
    for (const P of refs.perchas) { let rz = .004 * Math.sin(t * 1.3 + P.k), rx = 0; for (const to of (st.toques || [])) { if (to.k !== P.k && Math.abs(to.k - P.k) > 1) continue; const d = t - to.t; if (d < 0) continue; const a = (to.a ?? .25) * (to.k === P.k ? 1 : .35) * Math.exp(-d * 2.2); rz += a * Math.sin(d * 7.5); rx += a * .4 * Math.sin(d * 6 + 1) }
      P.p.rotation.set(rx, P.base, rz); const pull = (st.sacar && st.sacar.k === P.k) ? st.sacar : null; if (pull) { P.p.position.set(P.x + pull.dx, 1.55 + pull.dy, P.z + pull.dz); P.p.rotation.set(pull.rx || 0, P.base + (pull.ry || 0), pull.rz || 0) } else P.p.position.set(P.x, 1.55, P.z) }
    // cortinas: pliegues que se mueven
    const ca = st.cortina ?? .15; for (const C of refs.cortinas) { const p = C.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = C.base[i * 3], y = C.base[i * 3 + 1]; const low = (1.02 - y) / 2.05; p.setZ(i, .045 * Math.sin(x * 34) + ca * .05 * low * Math.sin(t * 2.1 + x * 6 + C.cx) ); const op = (st.abierta || [])[refs.cortinas.indexOf(C)] ?? 0; const xg = -.4 + (x + .43) * .14; const xc = x * (.92 + .06 * Math.cos(x * 34)); p.setX(i, xc + (xg - xc) * op); if (op > 0) p.setZ(i, p.getZ(i) * (1 + 1.4 * op)) } p.needsUpdate = true; C.m.geometry.computeVertexNormals() }
    // vidriera
    const o = st.orden ?? 0; for (const c of refs.clutter) { const u = Math.max(0, Math.min(1, (o * 1.6 - c.userData.d0) / .9)); const e = u * u; c.visible = u < 1; c.position.copy(c.userData.p0).addScaledVector(c.userData.dir, e); c.rotation.set(c.userData.r0.x + e * 3, c.userData.r0.y + e * 2, c.userData.r0.z + e) }
    refs.spots.forEach(s => s.intensity = 14 * Math.max(0, Math.min(1, (o - .75) / .25)));
    bus.position.x = st.colectivo ?? -30;
    refs.reflector.visible = st.espejo ?? true;
  }
  return { group: g, refs, update, SUN_DIR };
}
