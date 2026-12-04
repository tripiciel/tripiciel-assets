// Escenas 3D · ferretería de barrio en Temperley, al mediodía (Three.js r160). Reutilizable.
// Requiere antes: await PZ.loadAssets(renderer) (../pizzeria) y await BB.loadBarberia(renderer) (../barberia): texturas CC0 ya bajadas.
// Planta: x −3,5..3,5 · z −4,1 (estantería de madera hasta el techo con cajoncitos) .. 3 (frente con la persiana metálica levantada) · techo 3,2 m.
// Mostrador de madera gastada: x −2,1..1,5, z −1,9..−1,3 (alto 0,95). Detrás, el pasillo de Gonzalo (z −3,6..−1,9). Vereda y calle hacia +z.
// makeFerreteria() → {group, refs, update(t, estado)}; estado: frio 0..1 (la luz se enfría), sol 0..1, polvo, campanaT, cajon (0..1 abierto), reflejos.
// refs.obst: cajas de colisión de los muebles [{n,x0,x1,z0,z1,y0,y1}] para el A* y el control de traspasos.
// Sueltos: makeTornillo(), makeTaladro(), makeCanilla().
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as PZ from '../pizzeria/pizzeria.js';
import * as BB from '../barberia/barberia.js';
import { makeReflejo } from '../panaderia/panaderia.js';
const { std, sh, ctex, rng, pbrMat } = PZ;
const V = THREE.Vector3;
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0) => { const g = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); const o = sh(new THREE.Mesh(g, m)); o.position.set(x, y, z); return o };
const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, s = 24) => { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m)); o.position.set(x, y, z); return o };
function canvasTex(w, h, draw) { const T = ctex(w, h); draw(T.x, w, h); T.t.needsUpdate = true; return T.t }
export const SUN_DIR = new V(-.32, -.62, -.72).normalize(); // hacia dónde viaja la luz del sol (entra por la persiana)
export const CR = () => new THREE.MeshPhysicalMaterial({ color: 0xd8dce2, metalness: 1, roughness: .2, clearcoat: .3 });

// metal con rayones (rugosidad variable: los rayones brillan distinto)
function rayonesTex(seed = 3) { return canvasTex(512, 512, (x) => { const R = rng(seed); x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 260; k++) { const a = R() * 6.28, l = 10 + R() * 90, X = R() * 512, Y = R() * 512; x.strokeStyle = `rgba(${R() < .5 ? 40 : 220},${R() < .5 ? 40 : 220},${R() < .5 ? 40 : 220},${.2 + R() * .5})`; x.lineWidth = .5 + R() * 1.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke() }
  for (let k = 0; k < 40; k++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 20 + R() * 60); g.addColorStop(0, 'rgba(60,60,60,.25)'); g.addColorStop(1, 'rgba(60,60,60,0)'); x.save(); x.translate(R() * 512, R() * 512); x.fillStyle = g; x.fillRect(-90, -90, 180, 180); x.restore() } }) }
const RAY = rayonesTex(); RAY.colorSpace = THREE.NoColorSpace; RAY.wrapS = RAY.wrapT = THREE.RepeatWrapping;
export const metalRayado = (color = 0xb8bcc2, o = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: .92, roughness: .32, roughnessMap: RAY, clearcoat: .15, ...o });

// ---------- objetos sueltos ----------
const tornGeo = (() => { const g = new THREE.CylinderGeometry(.0028, .0028, .03, 8); g.translate(0, -.015, 0); const h = new THREE.CylinderGeometry(.0058, .0058, .0035, 6); h.translate(0, .0017, 0);
  const m = new THREE.BufferGeometry(); const pa = [...g.toNonIndexed().attributes.position.array, ...h.toNonIndexed().attributes.position.array]; m.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); m.computeVertexNormals(); return m })();
export const TORN_GEO = tornGeo;
export const TORN_MAT = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: .3, clearcoat: .2 });
export function makeTornillo(s = 1) { const m = sh(new THREE.Mesh(tornGeo, TORN_MAT)); m.scale.setScalar(s); return m }
export function makeTaladro() { const g = new THREE.Group(); const am = std({ color: 0xE8B820, roughness: .38 }), ng = std({ color: 0x1b1c1f, roughness: .6 });
  g.add(box(.26, .085, .075, am, 0, .2, 0, .02)); g.add(box(.07, .18, .065, ng, -.05, .09, 0, .015)); g.add(box(.1, .07, .1, ng, -.06, .0, 0, .015));
  const ch = cyl(.022, .026, .06, CR(), .16, .2, 0, 16); ch.rotation.z = Math.PI / 2; g.add(ch); const br = cyl(.004, .004, .1, CR(), .23, .2, 0, 8); br.rotation.z = Math.PI / 2; g.add(br); return g }
export function makeCanilla() { const g = new THREE.Group(); const m = CR();
  { const cu = cyl(.018, .018, .07, m, 0, 0, 0, 20); cu.rotation.x = Math.PI / 2; g.add(cu) } const pico = new THREE.Group(); g.add(pico); pico.position.set(0, 0, .035);
  const p1 = cyl(.011, .011, .09, m, 0, 0, .045, 16); p1.rotation.x = Math.PI / 2; pico.add(p1); const p2 = cyl(.011, .009, .05, m, 0, -.022, .09, 16); pico.add(p2);
  const vol = new THREE.Group(); vol.position.set(0, .035, -.01); g.add(vol); vol.add(cyl(.006, .006, .03, m, 0, 0, 0, 10)); vol.add(box(.07, .01, .012, m, 0, .018, 0, .004)); g.userData.vol = vol;
  g.userData.boca = new V(0, -.048, .125); return g }

// ---------- local ----------
export function makeFerreteria({ seed = 5 } = {}) {
  const g = new THREE.Group(); const refs = { obst: [] }; const R = rng(seed);
  const obst = (n, x0, x1, z0, z1, y0 = 0, y1 = 3.2) => refs.obst.push({ n, x0, x1, z0, z1, y0, y1 });
  const mad = pbrMat(BB.B.madera, [1, 1], { roughness: .7 }); const madO = pbrMat(BB.B.madera, [1, 1], { color: 0x8a5e3a, roughness: .64 });
  const madV = pbrMat(BB.B.madera, [1, 1], { color: 0x6e4a2e, roughness: .78 });
  const pared = pbrMat(BB.B.revoque, [3, 1.2], { color: 0xd8cdb8, roughness: .95 });
  // piso de cemento alisado con aserrín y manchas (reflector encima, Fresnel bajo)
  const pisoT = canvasTex(1024, 1024, (x) => { const RR = rng(9); x.fillStyle = '#8f8a82'; x.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 160; k++) { const gg = x.createRadialGradient(0, 0, 0, 0, 0, 30 + RR() * 160); const c = RR() < .5 ? '70,66,60' : '160,154,144'; gg.addColorStop(0, `rgba(${c},${.08 + RR() * .12})`); gg.addColorStop(1, `rgba(${c},0)`); x.save(); x.translate(RR() * 1024, RR() * 1024); x.fillStyle = gg; x.fillRect(-200, -200, 400, 400); x.restore() }
    x.strokeStyle = 'rgba(50,48,44,.5)'; x.lineWidth = 2; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(k * 256 + RR() * 6, 0); x.lineTo(k * 256 + RR() * 6, 1024); x.stroke(); x.beginPath(); x.moveTo(0, k * 256); x.lineTo(1024, k * 256 + RR() * 6); x.stroke() }
    for (let k = 0; k < 2500; k++) { x.fillStyle = `rgba(${200 + RR() * 40},${160 + RR() * 30},${100 + RR() * 30},${RR() * .5})`; x.fillRect(RR() * 1024, RR() * 1024, 1 + RR() * 3, 1 + RR() * 2) } });
  pisoT.wrapS = pisoT.wrapT = THREE.RepeatWrapping; pisoT.repeat.set(2.2, 2.2);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(7, 7.2), new THREE.MeshStandardMaterial({ map: pisoT, roughness: .62, metalness: 0, envMapIntensity: .5 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -.004, -.55); fl.receiveShadow = true; g.add(fl);
  const reflPiso = makeReflejo(7, 7.2, { res: 768, k: .22, k0: .05, color: 0xcfc8bc }); reflPiso.rotation.x = -Math.PI / 2; reflPiso.position.set(0, .0015, -.55); g.add(reflPiso); refs.reflPiso = reflPiso;
  // sombras horneadas (contacto) bajo estanterías y mostrador: textura fija pintada una vez
  const ao = (w, h, x, z, a = .55) => { const s = PZ.makeSombraSuave(w, h, a); s.rotation.x = -Math.PI / 2; s.position.set(x, .004, z); s.renderOrder = 4; g.add(s); return s };
  ao(7.2, .9, 0, -3.75, .7); ao(.9, 6.8, -3.2, -.6, .55); ao(.9, 6.8, 3.2, -.6, .55); ao(3.9, .95, -.3, -1.6, .65);
  // paredes y techo
  g.add(box(7.2, 3.2, .2, pared, 0, 1.6, -4.2)); g.add(box(.2, 3.2, 7.4, pared, -3.6, 1.6, -.5)); g.add(box(.2, 3.2, 7.4, pared, 3.6, 1.6, -.5));
  g.add(box(7.4, .12, 7.6, std({ color: 0xe8e2d6, roughness: .9 }), 0, 3.26, -.5));
  for (let k = 0; k < 6; k++) g.add(box(7.2, .12, .1, madV, 0, 3.14, -3.6 + k * 1.3)); // tirantes
  obst('pared-fondo', -3.6, 3.6, -4.3, -4.1); obst('pared-izq', -3.8, -3.5, -4.2, 3.2); obst('pared-der', 3.5, 3.8, -4.2, 3.2);

  // ---------- estantería de madera hasta el techo con cajoncitos rotulados a mano ----------
  const est = new THREE.Group(); est.position.set(0, 0, -3.88); g.add(est); refs.estanteria = est; obst('estanteria-fondo', -3.4, 3.4, -4.1, -3.62, 0, 3.2);
  for (let k = 0; k <= 8; k++) est.add(box(.05, 3.1, .46, madO, -3.35 + k * (6.7 / 8), 1.55, 0)); // parantes
  const repY = [.05, .45, .85, 2.1, 2.5, 2.9]; repY.forEach(y => est.add(box(6.75, .035, .46, madO, 0, y, 0)));
  est.add(box(6.75, 3.1, .02, madV, 0, 1.55, -.22));
  // bloque de cajoncitos (x −1,45..1,45, y 0,87..2,07): frente de una sola textura con rótulos a mano y manijas de bronce instanciadas
  const CX0 = -1.45, CW = .2416, CY0 = .87, CH = .15, NC = 12, NR = 8; refs.cajones = { CX0, CW, CY0, CH, NC, NR };
  const rot = ['TORN. 6x40', 'TARUGOS 8', 'ARANDELAS', 'CLAVOS 2"', 'TUERCAS 1/4', 'MECHAS 6', 'CUERITOS', 'BULONES', 'GRAMPAS', 'TORN. 4x30', 'O-RINGS', 'TEFLÓN', 'PITONES', 'TACOS 10', 'REMACHES', 'ABRAZAD.', 'CLAVOS 1"', 'TORN. 8x60', 'ESPIGAS', 'BISAGRAS', 'LLAVES', 'CANDADOS', 'FICHAS', 'CINTAS'];
  const frT = canvasTex(2048, 1024, (x) => { const RR = rng(4); const cw = 2048 / NC, ch = 1024 / NR;
    for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) { const k = .85 + RR() * .2; x.fillStyle = `rgb(${158 * k | 0},${108 * k | 0},${66 * k | 0})`; x.fillRect(i * cw, j * ch, cw, ch);
      x.strokeStyle = 'rgba(40,24,12,.9)'; x.lineWidth = 6; x.strokeRect(i * cw + 3, j * ch + 3, cw - 6, ch - 6);
      x.save(); x.translate(i * cw + cw / 2, j * ch + ch * .34); x.rotate((RR() - .5) * .08); x.fillStyle = '#efe6cf'; x.fillRect(-cw * .38, -18, cw * .76, 36); x.fillStyle = '#1d2a55'; x.font = `italic 700 ${22 + RR() * 4}px "Comic Sans MS", cursive`; x.textAlign = 'center'; x.fillText(rot[(i + j * 5) % rot.length], 0, 9); x.restore();
      for (let q = 0; q < 30; q++) { x.fillStyle = `rgba(30,18,8,${RR() * .2})`; x.fillRect(i * cw + RR() * cw, j * ch + RR() * ch, 1 + RR() * 4, 1) } } });
  const HERO = { i: 7, j: 3 }; refs.HERO = HERO;
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(NC * CW, NR * CH), std({ map: frT, roughness: .7, envMapIntensity: .4 })); fr.position.set(CX0 + NC * CW / 2, CY0 + NR * CH / 2, .235); fr.receiveShadow = true; est.add(fr);
  { const bron = std({ color: 0xb08a48, metalness: .9, roughness: .35 }); const hg = new THREE.TorusGeometry(.016, .004, 6, 12, Math.PI); const im = new THREE.InstancedMesh(hg, bron, NC * NR); const d = new THREE.Object3D(); let n = 0;
    for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) { d.position.set(CX0 + CW * (i + .5), CY0 + CH * (j + .5) - .03, .245); d.rotation.set(0, 0, Math.PI); d.updateMatrix(); im.setMatrixAt(n++, d.matrix) } im.castShadow = false; est.add(im) }
  // cajoncito héroe: caja real que se desliza por su riel (+z). Tapa del hueco: el hueco oscuro queda a la vista cuando sale.
  const hx = CX0 + CW * (HERO.i + .5), hy = CY0 + CH * (HERO.j + .5); refs.cajonPos = new V(hx, hy, -3.88 + .235);
  { const hole = new THREE.Mesh(new THREE.PlaneGeometry(CW - .01, CH - .01), new THREE.MeshBasicMaterial({ color: 0x0a0705 })); hole.position.set(hx, hy, .236); est.add(hole);
    const cj = new THREE.Group(); cj.position.set(hx, hy, .24); est.add(cj); refs.cajon = cj; const iw = CW - .03, ih = CH - .03, dep = .4;
    const pine = pbrMat(BB.B.madera, [1, 1], { color: 0xb98a5c, roughness: .75 });
    cj.add(box(iw, .012, dep, pine, 0, -ih / 2 + .006, -dep / 2)); for (const s of [-1, 1]) cj.add(box(.012, ih * .8, dep, pine, s * (iw / 2 - .006), -ih / 2 + ih * .4, -dep / 2)); cj.add(box(iw, ih * .8, .012, pine, 0, -ih / 2 + ih * .4, -dep + .006));
    const front = new THREE.Mesh(new THREE.BoxGeometry(CW - .006, CH - .006, .02), [std({ color: 0x8a5a34 }), std({ color: 0x8a5a34 }), std({ color: 0x8a5a34 }), std({ color: 0x8a5a34 }), std({ map: canvasTex(256, 160, x => { x.fillStyle = '#9c6a40'; x.fillRect(0, 0, 256, 160); x.strokeStyle = '#2a180c'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 154); x.fillStyle = '#efe6cf'; x.fillRect(38, 34, 180, 40); x.fillStyle = '#1d2a55'; x.font = 'italic 700 28px "Comic Sans MS", cursive'; x.textAlign = 'center'; x.fillText('TORN. 6x40', 128, 63) }), roughness: .7 }), std({ color: 0x8a5a34 })]);
    front.castShadow = front.receiveShadow = true; front.position.z = .01; cj.add(front); const man = new THREE.Mesh(new THREE.TorusGeometry(.016, .004, 6, 12, Math.PI), std({ color: 0xb08a48, metalness: .9, roughness: .35 })); man.rotation.z = Math.PI; man.position.set(0, -.03, .025); cj.add(man);
    // riel metálico
    for (const s of [-1, 1]) { const r = box(.006, .012, dep, metalRayado(), s * (iw / 2 + .004), -ih / 2 + .02, -dep / 2); cj.add(r) }
    // tornillos adentro (instanciados, apilados con jitter)
    const NT = 260; const it = new THREE.InstancedMesh(tornGeo, TORN_MAT, NT); const d = new THREE.Object3D(); const RR = rng(12);
    for (let k = 0; k < NT; k++) { d.position.set((RR() - .5) * (iw - .03), -ih / 2 + .018 + RR() * .03, -.03 - RR() * (dep - .05)); d.rotation.set(RR() * 6, RR() * 6, Math.PI / 2 + (RR() - .5)); d.updateMatrix(); it.setMatrixAt(k, d.matrix) }
    it.castShadow = it.receiveShadow = true; cj.add(it); refs.cajonTorn = it }
  // contenido de los estantes abiertos: cajas de cartón, latas, rollos, herramientas (instanciado)
  const carton = PZ.cartonLiso ? PZ.cartonLiso() : std({ color: 0xc89a62 });
  const cajaCols = [0xc89a62, 0xb9874e, 0xd8b483, 0x2f5c8a, 0xb23a2a, 0x3d6a4a, 0xe8c23a];
  const shelfItems = (x0, x1, y, depth = .4, zc = 0, grp = est, sd = 1) => { const RR = rng(sd); let x = x0 + .02;
    while (x < x1 - .1) { const t = RR(); const w = .1 + RR() * .2;
      if (t < .45) { const h = .12 + RR() * .2; const c = cajaCols[Math.floor(RR() * cajaCols.length)]; const b = box(w, h, depth * (.6 + RR() * .3), c === 0xc89a62 ? carton : std({ color: c, roughness: .7 }), x + w / 2, y + h / 2 + .018, zc + (RR() - .5) * .04); grp.add(b) }
      else if (t < .75) { const n = 2 + Math.floor(RR() * 2); const r = .045 + RR() * .02; for (let q = 0; q < n; q++) { const can = cyl(r, r, .11, metalRayado([0xd8d4cc, 0xc84a3a, 0x3a6ab0, 0xf2f0e8][Math.floor(RR() * 4)], { roughness: .4 }), x + r + q * 2.05 * r, y + .073, zc, 18); grp.add(can) } x += n * 2.05 * r - w }
      else { const h = .16 + RR() * .12; const b = box(w * .7, h, .08, std({ color: [0xd94a2a, 0x2f5c8a, 0xe8c23a][Math.floor(RR() * 3)], roughness: .5 }), x + w * .35, y + h / 2 + .018, zc + .1); b.rotation.y = (RR() - .5) * .3; grp.add(b) }
      x += w + .02 + RR() * .03 } };
  for (const [y, s] of [[.05, 1], [.45, 2], [2.1, 3], [2.5, 4], [2.9, 5]]) { shelfItems(-3.3, -1.5, y, .38, 0, est, s); shelfItems(1.5, 3.3, y, .38, 0, est, s + 10) }
  shelfItems(-3.3, 3.3, .05, .38, 0, est, 7); shelfItems(-1.45, 1.45, 2.1, .38, 0, est, 8); shelfItems(-1.45, 1.45, 2.5, .38, 0, est, 9);
  // latas de pintura apiladas (pared izquierda, en estantes y en el piso)
  const lata = (x, y, z, c, r = .09, h = .2, sd = 1) => { const L = new THREE.Group(); L.position.set(x, y, z); g.add(L); L.add(cyl(r, r, h, metalRayado(0xcfd2d6, { roughness: .35 }), 0, h / 2, 0, 28));
    const et = new THREE.Mesh(new THREE.CylinderGeometry(r + .001, r + .001, h * .62, 28, 1, true), std({ map: canvasTex(512, 160, x => { x.fillStyle = c; x.fillRect(0, 0, 512, 160); x.fillStyle = '#fff'; x.font = '900 56px Inter'; x.fillText('LÁTEX', 40, 80); x.font = '700 30px Inter'; x.fillText('INTERIOR 4 L', 40, 125); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(330, 20, 150, 120) }), roughness: .5 })); et.position.y = h * .5; L.add(et);
    L.add(cyl(r * .98, r * .98, .008, metalRayado(0xb9bcc0), 0, h + .004, 0, 28)); const ch = new THREE.Mesh(new THREE.TorusGeometry(r * .9, .003, 6, 24, Math.PI), CR()); ch.position.y = h; ch.rotation.y = R() * 3; L.add(ch); return L };
  const lataC = ['#c8263a', '#2f5c8a', '#e8c23a', '#3d8a5a', '#f2f0e8', '#7a4a9a'];
  { const sx = -3.33; for (const y of [.45, .9, 1.35, 1.8, 2.25]) g.add(box(.46, .035, 3.0, madO, sx, y, -1.4)); for (const z of [-2.9, -1.4, .1]) g.add(box(.46, 2.6, .04, madO, sx, 1.3, z)); obst('estante-izq', -3.58, -3.08, -2.95, .15, 0, 2.6);
    let sd = 1; for (const y of [.47, .92, 1.37, 1.82]) for (let z = -2.75; z < -.05; z += .21) { if ((z * 10 | 0) % 7 === 3) continue; lata(sx + (R() - .5) * .04, y + .018, z, lataC[(sd++) % 6]); if (R() < .55) lata(sx + (R() - .5) * .04, y + .225, z + (R() - .5) * .02, lataC[(sd++) % 6]) }
    for (let k = 0; k < 9; k++) { const z = .5 + (k % 3) * .2, lv = Math.floor(k / 3); lata(-3.25 + (k % 2) * .03, lv * .205, z + .05, lataC[k % 6], .1, .2) } obst('latas-piso', -3.4, -3.1, .38, 1.02, 0, .62) }
  // pared derecha: barra con rollos de manguera y cadenas colgando, tablero de herramientas
  { const bx = 3.3; g.add(box(.05, .05, 3.2, CR(), bx, 2.35, -1.2)); for (const z of [-2.7, .3]) g.add(box(.18, .05, .05, CR(), bx + .1, 2.35, z));
    const mang = [0x2f8a4a, 0xd84a2a, 0x2a5ab0, 0xe8c23a]; refs.mangueras = [];
    for (let k = 0; k < 4; k++) { const z = -2.5 + k * .5; const M = new THREE.Group(); M.position.set(bx - .02, 1.95, z); g.add(M); const mm = std({ color: mang[k], roughness: .42 });
      for (let q = 0; q < 6; q++) { const tr = sh(new THREE.Mesh(new THREE.TorusGeometry(.2 - q * .012, .016, 10, 40), mm)); tr.rotation.y = Math.PI / 2; tr.position.set((q - 2.5) * .03, (R() - .5) * .01, 0); M.add(tr) } refs.mangueras.push(M) }
    refs.cadenas = []; const esl = new THREE.TorusGeometry(.016, .0045, 6, 14); const cm = metalRayado(0xa8acb2);
    for (let k = 0; k < 4; k++) { const z = -.4 + k * .17; const n = 22 + k * 4; const im = new THREE.InstancedMesh(esl, cm, n); im.castShadow = true; const d = new THREE.Object3D();
      for (let q = 0; q < n; q++) { d.position.set(bx - .05, 2.33 - q * .026, z); d.rotation.set(0, q % 2 ? Math.PI / 2 : 0, Math.PI / 2); d.scale.set(1, 1.5, 1); d.updateMatrix(); im.setMatrixAt(q, d.matrix) } g.add(im); refs.cadenas.push(im) }
    // tablero perforado con herramientas
    const tab = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0), std({ map: canvasTex(512, 300, x => { x.fillStyle = '#c9b48e'; x.fillRect(0, 0, 512, 300); x.fillStyle = '#5a4630'; for (let i = 0; i < 40; i++) for (let j = 0; j < 22; j++) { x.beginPath(); x.arc(8 + i * 12.6, 8 + j * 13, 2.2, 0, 7); x.fill() } }), roughness: .85 }));
    tab.rotation.y = -Math.PI / 2; tab.position.set(3.48, 1.35, -1.5); g.add(tab);
    for (let k = 0; k < 7; k++) { const t = new THREE.Group(); t.position.set(3.44, 1.6 - (k % 2) * .4, -2.2 + k * .22); g.add(t); t.add(box(.02, .22, .03, [std({ color: 0xc8263a }), std({ color: 0x1b1c1f }), std({ color: 0xe8c23a })][k % 3], 0, -.12, 0)); t.add(box(.02, .1, .06, metalRayado(), 0, .03, 0)) }
    g.add(box(.5, 2.4, .04, madO, 3.33, 1.2, -3.0)); obst('pared-der-cosas', 3.05, 3.6, -3.0, .3, 0, 2.6) }

  // ---------- mostrador de madera gastada ----------
  const mos = new THREE.Group(); mos.position.set(-.3, 0, -1.6); g.add(mos); refs.mostrador = mos; refs.mosTop = .97; obst('mostrador', -2.1, 1.5, -1.9, -1.3, 0, .98);
  const gast = canvasTex(1024, 256, (x) => { const RR = rng(5); x.fillStyle = '#7d5434'; x.fillRect(0, 0, 1024, 256); for (let k = 0; k < 80; k++) { x.strokeStyle = `rgba(${RR() < .5 ? 40 : 160},${RR() < .5 ? 24 : 110},${RR() < .5 ? 12 : 70},${.15 + RR() * .3})`; x.lineWidth = 1 + RR() * 3; x.beginPath(); const y = RR() * 256; x.moveTo(0, y); x.bezierCurveTo(300, y + (RR() - .5) * 20, 700, y + (RR() - .5) * 20, 1024, y + (RR() - .5) * 10); x.stroke() }
    for (let k = 0; k < 30; k++) { const gg = x.createRadialGradient(0, 0, 0, 0, 0, 30 + RR() * 90); gg.addColorStop(0, 'rgba(200,160,110,.35)'); gg.addColorStop(1, 'rgba(200,160,110,0)'); x.save(); x.translate(200 + RR() * 600, 60 + RR() * 140); x.fillStyle = gg; x.fillRect(-120, -120, 240, 240); x.restore() }
    for (let k = 0; k < 40; k++) { x.strokeStyle = 'rgba(30,18,8,.4)'; x.lineWidth = 1; x.beginPath(); const X = RR() * 1024, Y = RR() * 256; x.moveTo(X, Y); x.lineTo(X + (RR() - .5) * 60, Y + (RR() - .5) * 8); x.stroke() } });
  const topM = new THREE.MeshPhysicalMaterial({ map: gast, roughness: .55, clearcoat: .25, clearcoatRoughness: .5 });
  mos.add(box(3.6, .92, .55, madV, 0, .46, 0)); mos.add(box(3.7, .05, .66, topM, 0, .945, 0, .008));
  for (let k = 0; k < 9; k++) mos.add(box(.03, .8, .01, madO, -1.6 + k * .4, .45, .28)); // listones del frente
  mos.add(box(3.6, .1, .02, std({ color: 0x3a2818, roughness: .8 }), 0, .05, .28));
  // balanza de clavos (platillo de acero) a la izquierda, cuaderno de pedidos en el medio
  { const bz = new THREE.Group(); bz.position.set(-1.0, .97, .02); mos.add(bz); refs.balanza = bz; const pm = std({ color: 0x3a5a7a, roughness: .45, metalness: .3 });
    bz.add(box(.32, .07, .24, pm, 0, .035, 0, .015)); bz.add(box(.1, .1, .06, pm, 0, .1, -.08));
    const dial = new THREE.Mesh(new THREE.CircleGeometry(.07, 40), std({ map: canvasTex(256, 256, x => { x.fillStyle = '#f6f1e2'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#222'; x.lineWidth = 3; for (let k = 0; k < 40; k++) { const a = Math.PI * (.85 + k / 40 * 1.3); x.beginPath(); x.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); x.lineTo(128 + Math.cos(a) * (k % 5 ? 88 : 76), 128 + Math.sin(a) * (k % 5 ? 88 : 76)); x.stroke() } x.fillStyle = '#b8402e'; x.font = '900 30px Inter'; x.textAlign = 'center'; x.fillText('kg', 128, 190) }), roughness: .3 }));
    dial.position.set(0, .12, -.048); dial.rotation.y = Math.PI; bz.add(dial); const ag = box(.004, .06, .003, std({ color: 0xb8402e }), 0, .14, -.052); bz.add(ag); refs.aguja = ag;
    const plat = new THREE.Mesh(new THREE.SphereGeometry(.16, 40, 12, 0, Math.PI * 2, Math.PI * .62, Math.PI * .38), metalRayado(0xc9ccd0, { side: THREE.DoubleSide, roughness: .22 })); plat.position.set(0, .23, 0); plat.castShadow = plat.receiveShadow = true; bz.add(plat); refs.platillo = plat;
    refs.platC = new V(-1.3, .97 + .23, -1.58); refs.platR = .16; refs.platRimY = .97 + .23 - .16 * .368 }
  { const cu = new THREE.Group(); cu.position.set(-.15, .975, .06); cu.rotation.y = .2; mos.add(cu);
    cu.add(box(.3, .02, .22, std({ map: canvasTex(512, 380, x => { x.fillStyle = '#f2ecdc'; x.fillRect(0, 0, 512, 380); x.strokeStyle = '#9ab0d0'; x.lineWidth = 2; for (let k = 0; k < 13; k++) { x.beginPath(); x.moveTo(0, 30 + k * 27); x.lineTo(512, 30 + k * 27); x.stroke() } x.strokeStyle = '#d06060'; x.beginPath(); x.moveTo(60, 0); x.lineTo(60, 380); x.stroke(); x.fillStyle = '#1d2a55'; x.font = 'italic 600 24px "Comic Sans MS", cursive'; ['Pedidos', '2 canillas 1/2', 'cuerito x10', 'teflón x3', 'caño 3/4 6 m', 'Sr. Ruiz: llave paso'].forEach((s, k) => x.fillText(s, 72, 50 + k * 54)) }), roughness: .85 }), 0, .01, 0));
    const lap = cyl(.004, .004, .16, std({ color: 0xE8B830 }), .02, .025, .04, 6); lap.rotation.z = Math.PI / 2; lap.rotation.y = .4; cu.add(lap) }
  // caja registradora vieja (derecha) y frasco de caramelos
  { const cj = new THREE.Group(); cj.position.set(1.3, .97, -.05); cj.rotation.y = Math.PI; mos.add(cj); refs.caja = cj; const gm = std({ color: 0x5a6068, metalness: .6, roughness: .4 });
    cj.add(box(.36, .1, .32, gm, 0, .05, 0, .01)); const kb = box(.36, .16, .22, gm, 0, .16, -.04, .01); kb.rotation.x = -.5; cj.add(kb); cj.add(box(.26, .13, .08, gm, 0, .3, -.14, .01)) }
  // banco de pruebas con la canilla (a la derecha del mostrador): tablita, caño vertical, canilla sobre una palangana
  { const bp = new THREE.Group(); bp.position.set(1.25, .97, -1.62); g.add(bp); refs.banco = bp; const cm2 = CR();
    bp.add(box(.3, .02, .26, madO, 0, .01, 0)); bp.add(box(.03, .3, .03, madO, 0, .15, -.1)); const cano = cyl(.012, .012, .22, metalRayado(0xc0c4c8), 0, .12, -.07, 14); bp.add(cano);
    const codo = cyl(.014, .014, .05, cm2, 0, .24, -.05, 14); codo.rotation.x = Math.PI / 2; bp.add(codo);
    const can = makeCanilla(); can.position.set(0, .24, -.02); bp.add(can); refs.canilla = can;
    const pal = new THREE.Mesh(new THREE.CylinderGeometry(.1, .075, .07, 40, 1, true), metalRayado(0xd0d4d8, { side: THREE.DoubleSide, roughness: .15 })); pal.position.set(0, .055, .1); pal.castShadow = pal.receiveShadow = true; bp.add(pal); bp.add(cyl(.075, .075, .004, metalRayado(0xd0d4d8), 0, .022, .1, 40));
    const agua = new THREE.Mesh(new THREE.CircleGeometry(.088, 48), new THREE.MeshPhysicalMaterial({ color: 0x9fb8c8, roughness: .02, metalness: 0, transmission: 0, transparent: true, opacity: .55, clearcoat: 1, envMapIntensity: 1.6 })); agua.rotation.x = -Math.PI / 2; agua.position.set(0, .05, .1); bp.add(agua); refs.agua = agua;
    refs.palC = new V(1.25, .97 + .05, -1.52); obst('banco', 1.08, 1.42, -1.78, -1.38, 0, 1.4) }
  // aserrín y viruta en el piso cerca del mostrador
  { const as = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshStandardMaterial({ map: canvasTex(1024, 640, x => { const RR = rng(15); x.clearRect(0, 0, 1024, 640); for (let k = 0; k < 6000; k++) { x.fillStyle = `rgba(${210 + RR() * 30},${170 + RR() * 30},${110 + RR() * 30},${RR() * .6})`; const r = RR(); x.fillRect(512 + (RR() - .5) * 1024 * r, 320 + (RR() - .5) * 640 * r, 1 + RR() * 3, 1 + RR() * 2) } }), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    as.rotation.x = -Math.PI / 2; as.position.set(-1.2, .003, -2.6); as.renderOrder = 4; g.add(as) }

  // ---------- frente: persiana metálica levantada, cartel de chapa, vereda al sol ----------
  const paredF = pbrMat(BB.B.revoque, [2, 1], { color: 0xe2d6bf, roughness: .95 }); const OP = { x0: -2.35, x1: 2.35, y1: 2.6 }; refs.OP = OP;
  g.add(box(1.25, 3.2, .3, paredF, -2.975, 1.6, 3.1)); g.add(box(1.25, 3.2, .3, paredF, 2.975, 1.6, 3.1)); g.add(box(4.7, .6, .3, paredF, 0, 2.9, 3.1));
  obst('frente-izq', -3.6, -2.35, 2.95, 3.25); obst('frente-der', 2.35, 3.6, 2.95, 3.25);
  { const ac = metalRayado(0x9aa0a6, { roughness: .4 }); for (const s of [-1, 1]) g.add(box(.08, 2.6, .1, ac, s * 2.39, 1.3, 3.02)); // guías
    const rollo = cyl(.22, .22, 4.9, metalRayado(0x8a9096), 0, 2.78, 2.98, 32); rollo.rotation.z = Math.PI / 2; g.add(rollo);
    g.add(box(4.9, .16, .06, metalRayado(0x7a8086), 0, 2.58, 3.05)); // labio de la persiana con su manija
    const cand = box(.05, .07, .03, std({ color: 0xb08a48, metalness: .9, roughness: .3 }), .8, 2.5, 3.09); g.add(cand) }
  // umbral
  g.add(box(4.7, .03, .3, std({ color: 0x6a6660, roughness: .8 }), 0, .015, 3.1));
  // campanita colgada del marco
  { const bell = new THREE.Group(); bell.position.set(2.1, 2.5, 2.85); g.add(bell); const brass = std({ color: 0xc8a050, metalness: 1, roughness: .25 });
    bell.add(cyl(.004, .004, .12, std({ color: 0x222 }), 0, -.06, 0)); const bc = sh(new THREE.Mesh(new THREE.CylinderGeometry(.022, .055, .075, 24, 1, true), brass)); bc.material.side = THREE.DoubleSide; bc.position.y = -.15; bell.add(bc); refs.bell = bell }
  const ext = new THREE.Group(); g.add(ext); refs.exterior = ext;
  // cartel de chapa pintado "FERRETERÍA" sobre la persiana (afuera)
  { const ct = canvasTex(1536, 300, x => { const RR = rng(3); x.fillStyle = '#1f4f8a'; x.fillRect(0, 0, 1536, 300); x.strokeStyle = '#f2e6c8'; x.lineWidth = 14; x.strokeRect(24, 24, 1488, 252);
      x.fillStyle = '#f6eed8'; x.font = '900 170px Inter'; x.textAlign = 'center'; x.fillText('FERRETERÍA', 768, 210);
      for (let k = 0; k < 220; k++) { x.fillStyle = `rgba(${120 + RR() * 60},${70 + RR() * 30},${30},${RR() * .5})`; x.beginPath(); x.arc(RR() * 1536, RR() * 300, 1 + RR() * 7, 0, 7); x.fill() }
      for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(110,60,20,${.2 + RR() * .3})`; x.lineWidth = 2 + RR() * 3; const X = RR() * 1536; x.beginPath(); x.moveTo(X, 270 + RR() * 30); x.lineTo(X + (RR() - .5) * 10, 300); x.stroke() } });
    const ch = new THREE.Mesh(new THREE.BoxGeometry(4.2, .82, .02), [std({ color: 0x555 }), std({ color: 0x555 }), std({ color: 0x555 }), std({ color: 0x555 }), new THREE.MeshPhysicalMaterial({ map: ct, roughness: .5, metalness: .35, clearcoat: .3 }), std({ color: 0x777b80, metalness: .7 })]);
    ch.position.set(0, 3.42, 3.28); ch.castShadow = true; ext.add(ch); ext.add(box(4.8, .9, .3, paredF, 0, 3.45, 3.12));
    for (const s of [-1, 1]) ext.add(cyl(.01, .01, .2, CR(), s * 1.9, 3.42, 3.22)) }
  { const v = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.3), pbrMat(PZ.A.tiles, [26, 2.2], { color: 0xc2bcb0, roughness: .8 })); v.rotation.x = -Math.PI / 2; v.position.set(0, .012, 4.9); v.receiveShadow = true; ext.add(v) }
  ext.add(box(40, .15, .2, std({ color: 0x9a968e, roughness: .9 }), 0, .02, 6.5));
  { const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), pbrMat(PZ.A.asfalto, [10, 2.2], { color: 0x8a8580, roughness: .7 })); road.rotation.x = -Math.PI / 2; road.position.set(0, -.04, 11); road.receiveShadow = true; ext.add(road);
    for (let k = -8; k < 8; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .1), std({ color: 0xe8e2d0, roughness: .8 })); l.rotation.x = -Math.PI / 2; l.position.set(k * 2.6, -.035, 11); ext.add(l) } }
  ext.add(box(40, .15, .2, std({ color: 0x9a968e, roughness: .9 }), 0, .02, 15.5)); { const v2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 3), pbrMat(PZ.A.tiles, [26, 2], { color: 0xb0aaa0, roughness: .85 })); v2.rotation.x = -Math.PI / 2; v2.position.set(0, .03, 17); ext.add(v2) }
  ext.add(box(1.2, 3.8, .3, paredF, -4.2, 1.9, 3.15)); ext.add(box(1.2, 3.8, .3, paredF, 4.2, 1.9, 3.15));
  const casa = (x, z, w, h, col, ry = 0, sd = 1) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; ext.add(c); const RR = rng(sd);
    c.add(box(w, h, .4, pbrMat(BB.B.revoque, [w / 2, h / 2], { color: col, roughness: .95 }), 0, h / 2, 0)); c.add(box(w + .2, .18, .6, std({ color: 0xe3dccf, roughness: .9 }), 0, h + .09, .1));
    c.add(box(w, .55, .06, pbrMat(PZ.A.ladrillo, [w / 1.2, .4], { roughness: .9 }), 0, .27, .22));
    for (let k = 0; k < Math.floor(w / 2.4); k++) { const wx = -w / 2 + 1.3 + k * 2.4;
      c.add(box(1.0, 1.25, .08, std({ color: 0x1a1d22, roughness: .15, metalness: .3 }), wx, 1.75, .2)); c.add(box(1.15, .08, .16, std({ color: 0xe9e4da }), wx, 1.08, .24));
      for (let b = 0; b < 6; b++) c.add(box(.025, 1.25, .025, std({ color: 0x222, metalness: .5, roughness: .5 }), wx - .45 + b * .18, 1.75, .27));
      if (RR() < .6) c.add(box(1.2, .6, .5, std({ color: [0x3d6a4a, 0x6a3d3a, 0x3a4d6a, 0xd8a43a][Math.floor(RR() * 4)], roughness: .7 }), wx, 2.6, .45)) }
    if (w > 6) { c.add(box(2.4, 2.1, .06, std({ color: 0x6e6a64, roughness: .5, metalness: .5 }), w / 2 - 1.6, 1.05, .22)) }
    c.traverse(o => o.castShadow = false); return c };
  casa(-9.6, 3.4, 9, 3.6, 0xd9cbb0, 0, 2); casa(10.6, 3.4, 11, 3.8, 0xc7b8a2, 0, 3);
  [[-14, 0xe0d2b8], [-6, 0xcfb99a], [1.5, 0xd8c6a8], [9, 0xb9c4c8], [16, 0xdccdb4]].forEach(([x, c], k) => casa(x, 18.6, 7.4, 3.4 + (k % 2) * .8, c, Math.PI, 10 + k));
  { const car = new THREE.Group(); car.position.set(4.6, 0, 7.6); ext.add(car); const pin = new THREE.MeshPhysicalMaterial({ color: 0xe8e4dc, metalness: .5, roughness: .25, clearcoat: 1 });
    car.add(box(3.9, .62, 1.7, pin, 0, .55, 0, .18)); car.add(box(2.1, .5, 1.5, new THREE.MeshPhysicalMaterial({ color: 0x15181d, metalness: .2, roughness: .05, clearcoat: 1 }), -.2, 1.07, 0, .15));
    for (const [x, z] of [[-1.25, -.82], [1.25, -.82], [-1.25, .82], [1.25, .82]]) { const w = cyl(.33, .33, .22, std({ color: 0x151515, roughness: .8 }), x, .33, z, 24); w.rotation.x = Math.PI / 2; car.add(w) } }
  refs.arboles = []; const tronco = std({ color: 0x4a3a2c, roughness: .95 }); const hojaG = new THREE.PlaneGeometry(.16, .1); const hojaM = new THREE.MeshStandardMaterial({ color: 0x5a7a32, roughness: .8, side: THREE.DoubleSide });
  for (const [x, z, s] of [[-6.5, 5.8, 1.1], [6.8, 5.8, 1.15], [-9, 16.4, 1.3], [-2, 16.4, 1.2], [6, 16.4, 1.25]]) { const tg = new THREE.Group(); tg.position.set(x, 0, z); ext.add(tg); tg.add(cyl(.09 * s, .15 * s, 3.2 * s, tronco, 0, 1.6 * s, 0, 10));
    const NL = 1400; const il = new THREE.InstancedMesh(hojaG, hojaM, NL); const d = new THREE.Object3D(); const RR = rng(x * 7 + z);
    for (let k = 0; k < NL; k++) { const a = RR() * 6.28, rr = Math.pow(RR(), .5) * 1.6 * s, hh = (RR() - .35) * 1.5 * s; d.position.set(Math.cos(a) * rr, 3.7 * s + hh * (1 - rr / (2 * s)), Math.sin(a) * rr * .9); d.rotation.set(RR() * 3, RR() * 3, RR() * 3); d.scale.setScalar(.7 + RR() * .7); d.updateMatrix(); il.setMatrixAt(k, d.matrix); il.setColorAt(k, new THREE.Color().setHSL(.22 + RR() * .06, .45, .25 + RR() * .14)) }
    il.castShadow = true; tg.add(il); refs.arboles.push(tg) }
  ext.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && 'envMapIntensity' in o.material) { o.material = o.material.clone(); o.material.envMapIntensity = .6 } });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { frio: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float frio;varying vec3 p;void main(){float y=clamp(p.y,0.,1.);vec3 hz=mix(vec3(1.65,1.6,1.45),vec3(1.0,1.08,1.2),frio);vec3 zt=mix(vec3(.42,.68,1.3),vec3(.45,.55,.75),frio);gl_FragColor=vec4(mix(hz,zt,pow(y,.45)),1.);}' }));
  sky.position.set(0, 0, 5); ext.add(sky);

  // ---------- luces: sol de mediodía (sombras dinámicas) que entra por la persiana, rebote cálido, tubos apagados ----------
  const hemi = new THREE.HemisphereLight(0xdce8ff, 0x5a4c40, .5); g.add(hemi); refs.hemi = hemi;
  const sol = new THREE.DirectionalLight(0xfff4e6, 3.4); sol.position.copy(new V(0, 0, 0).addScaledVector(SUN_DIR, -14)).add(new V(0, 0, 1)); sol.target.position.set(0, 0, 1); g.add(sol, sol.target);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const sc = sol.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 6; sc.bottom = -6; sc.near = 2; sc.far = 30; sol.shadow.bias = -.0005; sol.shadow.normalBias = .03; sol.shadow.radius = 3; refs.sol = sol;
  const bounce = new THREE.PointLight(0xffe2c4, .7, 6, 1.6); bounce.position.set(-.2, .6, 1.2); g.add(bounce); refs.bounce = bounce; // luz que rebota del piso al sol
  const fill = new THREE.PointLight(0xfff0dc, .6, 5, 1.6); fill.position.set(-.5, 2.6, -2.6); g.add(fill); refs.fill = fill;
  for (const z of [-2.6, -.4]) { g.add(box(1.3, .04, .1, std({ color: 0xeeeeee, emissive: 0xffffff, emissiveIntensity: .15 }), -.3, 3.1, z)) }

  // ---------- haces de luz (láminas aditivas a lo largo del rayo) + polvo y aserrín flotando, brillante solo dentro del haz ----------
  const inBeam = `float beam(vec3 w){float t=(w.z-3.0)/(${SUN_DIR.z.toFixed(4)});vec3 o=w-t*vec3(${SUN_DIR.x.toFixed(4)},${SUN_DIR.y.toFixed(4)},${SUN_DIR.z.toFixed(4)});
    float ex=smoothstep(${OP.x0.toFixed(2)},${(OP.x0 + .25).toFixed(2)},o.x)*smoothstep(${OP.x1.toFixed(2)},${(OP.x1 - .25).toFixed(2)},o.x);float ey=smoothstep(.0,.2,o.y)*smoothstep(${OP.y1.toFixed(2)},${(OP.y1 - .2).toFixed(2)},o.y);return ex*ey*step(0.,t);}`;
  refs.inBeamGLSL = inBeam;
  const beamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 1 }, t: { value: 0 } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float k,t;varying vec3 w;${inBeam}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){if(w.y<0.||w.z>3.05||w.z<-3.6)discard;float b=beam(w);float d=clamp((3.05-w.z)/5.,0.,1.);float stre=.55+.45*n(vec2(w.x*3.+w.y*1.2,t*.15));gl_FragColor=vec4(vec3(1.,.93,.78)*b*(1.-d*.75)*stre*.032*k,1.);}` });
  const slabs = new THREE.Group(); g.add(slabs); refs.slabs = slabs;
  for (let k = 0; k < 26; k++) { const z = 2.95 - k * .24; const p = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4), beamM); p.position.set(0, 1.6, z); slabs.add(p) }
  for (let k = 0; k < 18; k++) { const x = -3.3 + k * .39; const p = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4), beamM); p.rotation.y = Math.PI / 2; p.position.set(x, 1.6, -.4); slabs.add(p) }
  slabs.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.renderOrder = 7 } });
  const NP = 2600; const pg = new THREE.BufferGeometry(); const pp = new Float32Array(NP * 3), ps = new Float32Array(NP); const RR = rng(77);
  for (let i = 0; i < NP; i++) { pp[i * 3] = -3.2 + RR() * 6.4; pp[i * 3 + 1] = .05 + RR() * 3.0; pp[i * 3 + 2] = -3.5 + RR() * 6.5; ps[i] = RR() }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(ps, 1));
  const dustM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: `attribute float seed;uniform float t;varying float b;varying float big;${inBeam}void main(){vec3 p=position;p.x+=sin(t*.21+seed*40.)*.14;p.y+=sin(t*.15+seed*23.)*.1-mod(t*.01+seed,1.)*.06;p.z+=cos(t*.18+seed*31.)*.14;
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float lit=beam((modelMatrix*vec4(p,1.)).xyz);big=step(.82,fract(seed*7.));b=(.04+lit)*(.3+.7*fract(seed*13.))*(.7+.3*sin(t*3.+seed*90.));gl_PointSize=clamp((2.2+big*2.2)*(1.+fract(seed*5.))*(5./-mv.z),1.,11.);}`,
    fragmentShader: 'uniform float k;varying float b;varying float big;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(c));vec3 col=mix(vec3(1.,.95,.85),vec3(1.,.82,.55),big);gl_FragColor=vec4(col*a*b*k*1.1,1.);}' });
  const dust = new THREE.Points(pg, dustM); dust.frustumCulled = false; dust.renderOrder = 8; g.add(dust); refs.polvo = dustM;
  g.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && 'envMapIntensity' in o.material && o.material.envMapIntensity === 1) o.material.envMapIntensity = .6 });
  // sombras: lo fijo ya tiene su sombra de contacto horneada; al sol solo le hacen sombra el frente, el mostrador, la estantería y lo que se mueve
  g.traverse(o => { if (o.isMesh && o.castShadow) o.castShadow = false }); refs.shadowCasters = [];
  const keepShadow = o => { o.traverse(q => { if (q.isMesh || q.isInstancedMesh) q.castShadow = true }) };
  [mos, est, refs.banco, refs.cajon].forEach(keepShadow); g.children.filter(o => o.isMesh && o.position.z > 2.9).forEach(keepShadow); refs.mangueras.forEach(keepShadow); refs.cadenas.forEach(o => o.castShadow = true);

  const cSol = new THREE.Color(0xfff0d8), cFrio = new THREE.Color(0xbfd2ff);
  function update(t, st = {}) {
    const fr = st.frio ?? 0, ks = st.sol ?? 1; sky.material.uniforms.frio.value = fr;
    sol.intensity = 3.4 * ks * (1 - .7 * fr); sol.color.copy(cSol).lerp(cFrio, fr); hemi.color.set(0xcfe0ff).lerp(new THREE.Color(0x9ab0e0), fr); hemi.intensity = .5 - .15 * fr;
    bounce.intensity = .7 * ks * (1 - .7 * fr); bounce.color.set(0xffd6a8).lerp(cFrio, fr); fill.intensity = .6 * (1 - .3 * fr); fill.color.set(0xffe2c0).lerp(cFrio, fr);
    beamM.uniforms.k.value = (st.haz ?? 1) * ks * (1 - .8 * fr); beamM.uniforms.t.value = t; dustM.uniforms.t.value = t; dustM.uniforms.k.value = (st.polvo ?? 1) * (1 - .6 * fr);
    const cT0 = st.campanaT ?? -9; refs.bell.rotation.z = Math.sin((t - cT0) * 22) * .4 * Math.exp(-Math.max(0, t - cT0) * 2.2) * (t > cT0 ? 1 : 0);
    refs.cajon.position.z = .24 + (st.cajon ?? 0) * .36;
    refs.cadenas.forEach((c, k) => { c.rotation.x = Math.sin(t * 1.1 + k) * .004 });
    const rf = st.reflejos || {}; reflPiso.visible = rf.piso ?? true; slabs.visible = st.haces ?? true;
  }
  return { group: g, refs, update };
}

// ---------- A* sobre una grilla del piso (para que los personajes RODEEN los muebles) ----------
// obst: [{x0,x1,z0,z1}] · margen: radio del personaje + 0,30 m · devuelve una lista de puntos suavizada (curva) en metros.
export function planPath(obst, from, to, { margen = .5, cell = .05, xr = [-3.4, 3.4], zr = [-3.6, 6.2] } = {}) {
  const nx = Math.round((xr[1] - xr[0]) / cell), nz = Math.round((zr[1] - zr[0]) / cell); const blocked = new Uint8Array(nx * nz);
  const X = i => xr[0] + (i + .5) * cell, Z = j => zr[0] + (j + .5) * cell;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = X(i), z = Z(j); for (const o of obst) { if (x > o.x0 - margen && x < o.x1 + margen && z > o.z0 - margen && z < o.z1 + margen) { blocked[j * nx + i] = 1; break } } }
  const I = x => Math.max(0, Math.min(nx - 1, Math.floor((x - xr[0]) / cell))), J = z => Math.max(0, Math.min(nz - 1, Math.floor((z - zr[0]) / cell)));
  const s = J(from.z) * nx + I(from.x), e = J(to.z) * nx + I(to.x); blocked[s] = 0; blocked[e] = 0;
  const gS = new Float32Array(nx * nz).fill(1e9), came = new Int32Array(nx * nz).fill(-1), open = [s]; const inOpen = new Uint8Array(nx * nz); gS[s] = 0; inOpen[s] = 1;
  const hh = k => { const i = k % nx, j = (k / nx) | 0; return Math.hypot(i - e % nx, j - ((e / nx) | 0)) };
  const fS = new Float32Array(nx * nz).fill(1e9); fS[s] = hh(s);
  while (open.length) { let bi = 0; for (let q = 1; q < open.length; q++) if (fS[open[q]] < fS[open[bi]]) bi = q; const c = open.splice(bi, 1)[0]; inOpen[c] = 0; if (c === e) break;
    const ci = c % nx, cj = (c / nx) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= nx || nj >= nz) continue; const n = nj * nx + ni; if (blocked[n]) continue;
      if (di && dj && (blocked[cj * nx + ni] || blocked[nj * nx + ci])) continue; const ng = gS[c] + (di && dj ? 1.4142 : 1); if (ng < gS[n]) { gS[n] = ng; came[n] = c; fS[n] = ng + hh(n); if (!inOpen[n]) { open.push(n); inOpen[n] = 1 } } } }
  if (came[e] < 0 && e !== s) throw new Error('A*: sin camino');
  let pts = []; for (let k = e; k >= 0; k = came[k]) { pts.push(new V(X(k % nx), 0, Z((k / nx) | 0))); if (k === s) break } pts.reverse(); pts[0] = new V(from.x, 0, from.z); pts[pts.length - 1] = new V(to.x, 0, to.z);
  // simplificación con línea de visión (sobre la grilla bloqueada) y suavizado Chaikin → recorrido curvo
  const free = (a, b) => { const n = Math.ceil(a.distanceTo(b) / (cell * .5)); for (let q = 0; q <= n; q++) { const p = a.clone().lerp(b, q / n); if (blocked[J(p.z) * nx + I(p.x)]) return false } return true };
  const simp = [pts[0]]; let a = 0; while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !free(pts[a], pts[b])) b--; simp.push(pts[b]); a = b }
  let c = simp; for (let it = 0; it < 3; it++) { const o = [c[0]]; for (let q = 0; q < c.length - 1; q++) { const A = c[q], B = c[q + 1]; o.push(A.clone().lerp(B, .25), A.clone().lerp(B, .75)) } o.push(c[c.length - 1]); c = o }
  const L = [0]; for (let q = 1; q < c.length; q++) L.push(L[q - 1] + c[q].distanceTo(c[q - 1]));
  return { pts: c, len: L[L.length - 1], at(d) { d = Math.max(0, Math.min(L[L.length - 1], d)); let q = 1; while (q < L.length - 1 && L[q] < d) q++; const u = (d - L[q - 1]) / Math.max(1e-6, L[q] - L[q - 1]); const p = c[q - 1].clone().lerp(c[q], u); const dir = c[q].clone().sub(c[q - 1]); return { p, yaw: Math.atan2(dir.x, dir.z) } }, blocked, nx, nz };
}
