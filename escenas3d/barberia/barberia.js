// Escenas 3D · barbería de barrio en Adrogué al atardecer (Three.js r160). Reutilizable.
// Requiere antes: await PZ.loadAssets(renderer) de ../pizzeria/pizzeria.js (texturas base) y await loadBarberia(renderer).
// Planta: x −3,5..3,5 · z −4 (pared de ladrillo) .. 3 (vidriera a la calle) · techo 3,1 m. Calle hacia +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import * as PZ from '../pizzeria/pizzeria.js';
const { std, sh, ctex, rng, pbrMat } = PZ;
export const B = {};
const ASSET = new URL('../assets/', import.meta.url).href;
const tl = new THREE.TextureLoader();
const lt = (p, srgb) => new Promise((res, rej) => tl.load(ASSET + p, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; res(t) }, undefined, rej));
export async function loadBarberia(renderer) {
  const pbr = async id => { const [c, n, r] = await Promise.all([lt(`ambientcg-${id}/${id}_1K-JPG_Color.jpg`, 1), lt(`ambientcg-${id}/${id}_1K-JPG_NormalGL.jpg`), lt(`ambientcg-${id}/${id}_1K-JPG_Roughness.jpg`)]); return { c, n, r } };
  const [cuero, madera, revoque] = await Promise.all(['Leather037', 'Wood066', 'Plaster003'].map(pbr)); Object.assign(B, { cuero, madera, revoque });
  const hdr = await new RGBELoader().loadAsync(ASSET + 'polyhaven-venice_sunset/venice_sunset_1k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer); B.env = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose(); return B;
}
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0) => { const g = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); const o = sh(new THREE.Mesh(g, m)); o.position.set(x, y, z); return o };
const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, s = 24) => { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m)); o.position.set(x, y, z); return o };
export const CROMO = () => new THREE.MeshPhysicalMaterial({ color: 0xd8dce2, metalness: 1, roughness: .16, clearcoat: .3 });
// ---------- sillón de barbero (cuero y cromo) ----------
export function makeSillon({ color = 0x3a1a16 } = {}) {
  const g = new THREE.Group(), top = new THREE.Group(); g.add(top); const cr = CROMO();
  const cu = pbrMat(B.cuero, [1, 1], { color, roughness: .55 }); const cu2 = pbrMat(B.cuero, [1, 1], { color, roughness: .6 });
  g.add(cyl(.3, .33, .05, cr, 0, .025, 0, 40)); g.add(cyl(.07, .09, .32, cr, 0, .2, 0));
  top.position.y = .36;
  top.add(cyl(.2, .2, .06, std({ color: 0x1c1c1e, metalness: .6, roughness: .4 }), 0, .02, 0));
  top.add(box(.56, .13, .56, cu, 0, .16, 0, .05));
  const back = box(.54, .7, .11, cu2, 0, .58, -.27, .05); back.rotation.x = -.12; top.add(back);
  top.add(cyl(.012, .012, .25, cr, 0, 1.0, -.33)); top.add(box(.3, .13, .09, cu, 0, 1.15, -.34, .04));
  for (const s of [-1, 1]) { top.add(box(.07, .05, .46, cu, s * .32, .38, .02, .02)); top.add(cyl(.012, .012, .2, cr, s * .32, .27, .2)); top.add(cyl(.012, .012, .2, cr, s * .32, .27, -.18)); }
  const fr = box(.4, .02, .16, cr, 0, -.14, .44); top.add(fr); const bar = cyl(.012, .012, .3, cr, 0, -.01, .38); bar.rotation.x = .6; top.add(bar);
  return { group: g, top };
}
function canvasTex(w, h, draw) { const T = ctex(w, h); draw(T.x, w, h); T.t.needsUpdate = true; return T.t }
function checkerTex() {
  return canvasTex(1024, 1024, (x) => { const R = rng(5); const n = 8, s = 128;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const b = (i + j) % 2; const v = b ? 22 + R() * 8 : 222 + R() * 10; x.fillStyle = `rgb(${v},${v - (b ? 0 : 4)},${v - (b ? -2 : 12)})`; x.fillRect(i * s, j * s, s, s);
      for (let k = 0; k < 140; k++) { x.fillStyle = `rgba(${b ? 255 : 60},${b ? 255 : 50},${b ? 255 : 40},${R() * .05})`; x.fillRect(i * s + R() * s, j * s + R() * s, 2 + R() * 6, 2 + R() * 6) } }
    x.strokeStyle = 'rgba(70,62,52,.85)'; x.lineWidth = 4; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(1024, i * s); x.stroke() }
    for (let k = 0; k < 40; k++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 60 + R() * 120); g.addColorStop(0, `rgba(110,95,70,${.04 + R() * .06})`); g.addColorStop(1, 'rgba(110,95,70,0)'); x.save(); x.translate(R() * 1024, R() * 1024); x.fillStyle = g; x.fillRect(-180, -180, 360, 360); x.restore() } })
}
function roughTex() { return canvasTex(512, 512, (x) => { const R = rng(9); x.fillStyle = '#5a5a5a'; x.fillRect(0, 0, 512, 512); for (let k = 0; k < 90; k++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 30 + R() * 90); const v = R() < .5 ? 40 : 130; g.addColorStop(0, `rgba(${v},${v},${v},.5)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.save(); x.translate(R() * 512, R() * 512); x.fillStyle = g; x.fillRect(-130, -130, 260, 260); x.restore() } x.strokeStyle = '#d0d0d0'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke() } }) }
function labelTex(bg, fg, txt, seed) { return canvasTex(256, 256, (x) => { x.fillStyle = bg; x.fillRect(0, 0, 256, 256); x.fillStyle = fg; x.fillRect(0, 70, 256, 110); x.fillStyle = bg; x.font = '900 46px Inter'; x.textAlign = 'center'; x.fillText(txt, 128, 140); x.font = '600 22px Inter'; x.fillText('BARBER CO.', 128, 172) }) }
// ---------- local ----------
export function makeBarberia({ seed = 3 } = {}) {
  const g = new THREE.Group(); const refs = {}; const R = rng(seed); const cr = CROMO();
  const mad = pbrMat(B.madera, [1, 1], { roughness: .7 }); const madO = pbrMat(B.madera, [1, 1], { color: 0x6a4a35, roughness: .6 });
  const pared = pbrMat(B.revoque, [3, 2], { color: 0xc9c2b2, roughness: .95 }); const paredF = pbrMat(B.revoque, [2, 1], { color: 0xd8cdb6, roughness: .95 });
  // piso damero pulido
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), std({ map: checkerTex(), roughnessMap: roughTex(), roughness: .55, metalness: 0, envMapIntensity: .7 })); fl.material.map.repeat.set(2.73, 2.73); fl.material.roughnessMap.repeat.set(5.4, 5.4); fl.material.map.wrapS = fl.material.map.wrapT = fl.material.roughnessMap.wrapS = fl.material.roughnessMap.wrapT = THREE.RepeatWrapping;
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -.5); fl.receiveShadow = true; g.add(fl);
  // paredes
  const lad = pbrMat(PZ.A.ladrillo, [3.5, 1.6], { roughness: .9 }); g.add(box(7, 3.1, .2, lad, 0, 1.55, -4.1));
  const L = box(.2, 3.1, 7, pared, -3.6, 1.55, -.5); g.add(L); const Rw = box(.2, 3.1, 7, pared, 3.6, 1.55, -.5); g.add(Rw);
  g.add(box(7.2, .1, 7.2, std({ color: 0xe9e4da, roughness: .9 }), 0, 3.15, -.5));
  // zócalo de madera
  g.add(box(.04, .9, 7, madO, -3.49, .45, -.5)); g.add(box(.04, .9, 3.2, madO, 3.49, .45, 1.4));
  // frente: vidriera y puerta (marco negro)
  const fm = std({ color: 0x1b1d22, roughness: .5, metalness: .4 });
  g.add(box(7.2, .6, .25, paredF, 0, .3, 3.12)); g.add(box(7.2, .45, .25, paredF, 0, 2.95, 3.12));
  g.add(box(.3, 2.2, .25, paredF, -3.35, 1.7, 3.12)); g.add(box(.25, 2.2, .25, paredF, 1.93, 1.7, 3.12)); g.add(box(.25, 3.1, .25, paredF, 3.38, 1.55, 3.12));
  for (const x of [-3.18, -1.55, .1, 1.8]) g.add(box(.06, 2.1, .1, fm, x, 1.65, 3.0)); g.add(box(5.0, .06, .1, fm, -.69, 2.3, 3.0)); g.add(box(5.0, .08, .12, fm, -.69, .64, 3.0)); g.add(box(5.0, .06, .1, fm, -.69, 2.69, 3.0));
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, metalness: 0, transparent: true, opacity: .07, envMapIntensity: 1.2, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.98, 2.05), glassM); glass.position.set(-.69, 1.665, 3.0); g.add(glass); refs.vidrio = glass;
  // vinilo en el vidrio
  const vin = canvasTex(1024, 256, (x) => { x.fillStyle = 'rgba(246,242,234,.92)'; x.font = '900 120px Inter'; x.textAlign = 'center'; x.fillText('BARBERÍA', 512, 130); x.font = '700 60px Inter'; x.fillText('LA ESQUINA', 512, 215) });
  const vinM = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .375), new THREE.MeshStandardMaterial({ map: vin, transparent: true, roughness: .4 })); vinM.position.set(-1.5, 1.95, 3.012); vinM.rotation.y = Math.PI; vinM.material.side = THREE.DoubleSide; g.add(vinM);
  // puerta (bisagra en x=3.25)
  const door = new THREE.Group(); door.position.set(3.24, 0, 3.0); g.add(door);
  door.add(box(1.16, 2.5, .05, fm, -.58, 1.25, 0)); const dg = new THREE.Mesh(new THREE.PlaneGeometry(.95, 2.0), glassM); dg.position.set(-.58, 1.35, .03); door.add(dg);
  door.children[0].material = fm; { const hole = box(.95, 2.0, .06, new THREE.MeshBasicMaterial({ colorWrite: false }), -.58, 1.35, 0); hole.castShadow = false; hole.renderOrder = -1; }
  door.add(cyl(.015, .015, .4, cr, -1.05, 1.1, .08)); refs.door = door;
  // la hoja de la puerta: marco con hueco (4 listones) en vez de placa llena
  door.remove(door.children[0]); for (const [w, h, x, y] of [[1.16, .12, -.58, .06], [1.16, .37, -.58, 2.31], [.1, 2.5, -.05, 1.25], [.1, 2.5, -1.11, 1.25]]) door.add(box(w, h, .05, fm, x, y, 0));
  // campanita sobre la puerta (adentro)
  const bell = new THREE.Group(); bell.position.set(2.55, 2.68, 2.85); g.add(bell); const brass = std({ color: 0xc8a050, metalness: 1, roughness: .25 });
  bell.add(cyl(.004, .004, .12, std({ color: 0x222 }), 0, -.06, 0)); const bc = sh(new THREE.Mesh(new THREE.CylinderGeometry(.02, .05, .07, 24, 1, true), brass)); bc.material.side = THREE.DoubleSide; bc.position.y = -.15; bell.add(bc); refs.bell = bell;
  // espejos (reflejo real) sobre la mesada de la pared izquierda
  const mir = new Reflector(new THREE.PlaneGeometry(4.0, 1.3), { textureWidth: 1024, textureHeight: 340, color: 0xb8bcc0, clipBias: .003 }); mir.position.set(-3.475, 1.72, -1.1); mir.rotation.y = Math.PI / 2; g.add(mir); refs.espejo = mir;
  for (const z of [-3.12, -1.1, .92]) g.add(box(.04, 1.42, .05, cr, -3.46, 1.72, z)); for (const y of [1.04, 2.4]) g.add(box(.04, .05, 4.1, cr, -3.46, y, -1.1));
  // mesada bajo el espejo
  g.add(box(.48, .06, 4.3, mad, -3.26, .93, -1.1)); g.add(box(.44, .88, 4.2, std({ color: 0x2a2523, roughness: .6 }), -3.28, .45, -1.1));
  for (const z of [-2.6, -1.6, -.6, .4]) g.add(box(.02, .7, .02, cr, -3.05, .45, z));
  // utilería de la mesada: frascos, rociadores, peines, tijeras, toallas
  const props = new THREE.Group(); g.add(props);
  const jar = (x, z, liq) => { const gj = new THREE.Group(); gj.position.set(x, .96, z); const gm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, transmission: 0, transparent: true, opacity: .25, clearcoat: 1 });
    gj.add(cyl(.07, .07, .26, gm, 0, .13, 0, 32)); gj.add(cyl(.064, .064, .2, std({ color: liq, roughness: .1, transparent: true, opacity: .8 }), 0, .1, 0, 32)); gj.add(cyl(.074, .074, .03, cr, 0, .275, 0, 32));
    for (let k = 0; k < 4; k++) { const c = box(.012, .2, .004, std({ color: 0x111 }), (k - 1.5) * .02, .17, 0); c.rotation.z = (k - 1.5) * .15; gj.add(c) } props.add(gj); return gj };
  refs.frasco = jar(-3.2, -2.75, 0x1f7fd0); jar(-3.2, .65, 0x1f7fd0);
  const bottle = (x, z, col, h = .2, lab = 'POMADA') => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(u < .7 ? .035 : u < .8 ? .035 - (u - .7) * .2 : .015, u * h)) } const b = sh(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), new THREE.MeshPhysicalMaterial({ color: col, roughness: .15, clearcoat: 1, metalness: 0 }))); b.position.set(x, .96, z); props.add(b);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(.0355, .0355, h * .35, 24, 1, true), std({ map: labelTex('#F6F2EA', '#' + new THREE.Color(col).getHexString(), lab), roughness: .5 })); l.position.set(x, .96 + h * .35, z); props.add(l); return b };
  [[-2.4, 0x7a2a1a], [-2.3, 0x1d1d1d], [-2.2, 0xc69a3a], [-.3, 0x2b4a2a], [-.2, 0x8a8a8a]].forEach(([z, c], k) => bottle(-3.25, z, c, .16 + (k % 3) * .04, ['TÓNICO', 'POMADA', 'AFTER', 'CERA', 'GEL'][k]));
  for (let k = 0; k < 3; k++) props.add(box(.3, .06, .22, std({ color: [0xf4f1ea, 0xe8e2d4, 0x2a2a2e][k], roughness: .95 }, ), -3.2, .99 + k * .06, -1.75, .02));
  const comb = box(.16, .004, .03, std({ color: 0x151515, roughness: .4 }), -3.1, .965, -2.05); comb.rotation.y = .4; props.add(comb);
  // estantes de la pared derecha con productos
  for (const y of [1.25, 1.65, 2.05]) { g.add(box(.3, .04, 2.6, mad, 3.34, y, -2.4)); for (let k = 0; k < 9; k++) { const z = -3.55 + k * .29 + R() * .05; const c = [0x7a2a1a, 0x1d1d1d, 0xc69a3a, 0x2b4a2a, 0x3d5a99, 0xe0d8c8][Math.floor(R() * 6)];
      if (R() < .55) bottle(3.3, z, c, .14 + R() * .1, ['POMADA', 'CERA', 'TÓNICO', 'SHAMPOO'][Math.floor(R() * 4)]).position.y = y + .02, props.children[props.children.length - 1].position.y = y + .02 + .06;
      else { const tin = cyl(.05, .05, .05, std({ color: c, metalness: .7, roughness: .3 }), 3.3, y + .045, z, 24); props.add(tin) } } }
  // mostrador de recepción (madera) con caja registradora
  const mos = new THREE.Group(); mos.position.set(2.75, 0, .55); g.add(mos);
  mos.add(box(1.1, 1.0, .55, madO, 0, .5, 0)); mos.add(box(1.2, .05, .65, mad, 0, 1.025, 0)); refs.mostrador = mos; refs.mostradorTop = 1.05;
  // banco de espera con revistas
  g.add(box(.45, .06, 1.4, mad, 3.25, .48, 1.9)); for (const z of [1.3, 2.5]) g.add(box(.4, .46, .06, fm, 3.25, .23, z));
  for (let k = 0; k < 3; k++) { const m = box(.22, .01, .3, std({ color: [0xb23a48, 0x3d5a99, 0xd9a43a][k], roughness: .7 }), 3.25, .515 + k * .01, 1.7 + k * .05); m.rotation.y = k * .3; g.add(m) }
  // planta
  { const p = new THREE.Group(); p.position.set(-3.0, 0, 2.5); g.add(p); p.add(cyl(.18, .14, .4, std({ color: 0xb85c38, roughness: .8 }), 0, .2, 0)); const lm = std({ color: 0x2f5a2a, roughness: .7 });
    for (let k = 0; k < 14; k++) { const l = sh(new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 6), lm)); l.scale.set(.5, 1.8, .2); const a = k * 2.4; l.position.set(Math.cos(a) * .12, .55 + (k % 4) * .1, Math.sin(a) * .12); l.rotation.set(Math.sin(a) * .6, a, Math.cos(a) * .6); p.add(l) } }
  // cuadros y reloj en la pared derecha
  const poster = (txt, sub, col) => canvasTex(512, 640, (x) => { x.fillStyle = '#efe7d6'; x.fillRect(0, 0, 512, 640); x.fillStyle = col; x.fillRect(30, 30, 452, 580); x.fillStyle = '#efe7d6'; x.font = '900 86px Inter'; x.textAlign = 'center'; x.fillText(txt, 256, 300); x.font = '700 38px Inter'; x.fillText(sub, 256, 370) });
  [[.2, 'FADE', 'DEGRADÉ', '#2a2a2e'], [1.0, 'BARBA', 'Y BIGOTE', '#7a2a1a']].forEach(([z, a, b, c]) => { const f = box(.03, .62, .5, std({ color: 0x1b1b1b, roughness: .4 }), 3.48, 2.0, z); g.add(f); const p = new THREE.Mesh(new THREE.PlaneGeometry(.45, .56), std({ map: poster(a, b, c), roughness: .5 })); p.position.set(3.46, 2.0, z); p.rotation.y = -Math.PI / 2; g.add(p) });
  { const c = new THREE.Mesh(new THREE.CircleGeometry(.17, 40), std({ map: canvasTex(256, 256, x => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#111'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.fillRect(128 + Math.cos(a) * 105 - 4, 128 + Math.sin(a) * 105 - 4, 8, 8) } x.lineWidth = 8; x.strokeStyle = '#111'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 40); x.stroke(); x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 128 - 85); x.stroke() }) })); c.position.set(0, 2.6, -3.99); c.position.set(3.48, 2.65, -.6); c.rotation.y = -Math.PI / 2; g.add(c); g.add(cyl(.18, .18, .03, std({ color: 0x1b1b1b }), 3.49, 2.65, -.6).rotateZ(Math.PI / 2)) }
  // lámparas colgantes
  refs.lamparas = []; for (const [x, z] of [[-1.8, -2.2], [-1.8, .1], [1.2, -1.2]]) { const lg = new THREE.Group(); lg.position.set(x, 3.1, z); g.add(lg); lg.add(cyl(.004, .004, .7, std({ color: 0x111 }), 0, -.35, 0));
    const sd = sh(new THREE.Mesh(new THREE.ConeGeometry(.2, .2, 32, 1, true), std({ color: 0x1c1c1e, metalness: .6, roughness: .35, side: THREE.DoubleSide }))); sd.position.y = -.78; lg.add(sd);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc98a).multiplyScalar(2.2), toneMapped: false })); bulb.position.y = -.86; lg.add(bulb);
    const pl = new THREE.PointLight(0xffc48a, 2.0, 6, 1.7); pl.position.set(x, 2.2, z); g.add(pl); refs.lamparas.push(pl) }
  // neón violeta en la pared de ladrillo
  const neonT = ctex(1024, 384); { const x = neonT.x; x.clearRect(0, 0, 1024, 384); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 13; x.font = 'italic 900 170px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('BARBERÍA', 560, 170);
    x.lineWidth = 11; const cx = 120, cy = 175, r = 95, k = r * .16; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx + k, cy - k, cx + r, cy); x.quadraticCurveTo(cx + k, cy + k, cx, cy + r); x.quadraticCurveTo(cx - k, cy + k, cx - r, cy); x.quadraticCurveTo(cx - k, cy - k, cx, cy - r); x.stroke();
    x.lineWidth = 8; x.beginPath(); x.moveTo(250, 300); x.lineTo(900, 300); x.stroke(); neonT.t.needsUpdate = true }
  const neonM = new THREE.MeshBasicMaterial({ map: neonT.t, transparent: true, color: 0x26242e, toneMapped: false, depthWrite: false });
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .9), neonM); neon.position.set(.3, 2.25, -3.95); g.add(neon);
  const neonHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .9), new THREE.MeshBasicMaterial({ map: neonT.t, transparent: true, color: 0x000000, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); neonHalo.position.set(.3, 2.25, -3.96); neonHalo.scale.set(1.08, 1.2, 1); g.add(neonHalo);
  g.add(box(2.6, 1.05, .02, new THREE.MeshPhysicalMaterial({ color: 0x0c0c12, roughness: .1, transparent: true, opacity: .5 }), .3, 2.25, -3.985));
  const neonL = new THREE.PointLight(0x5B5BF5, 0, 7, 1.4); neonL.position.set(.3, 2.2, -3.3); g.add(neonL);
  refs.neon = { mesh: neon, halo: neonHalo, light: neonL, pos: new THREE.Vector3(.3, 2.25, -3.9) };
  // ---------- exterior: vereda, calle arbolada de Adrogué, casas bajas ----------
  const ext = new THREE.Group(); g.add(ext); refs.exterior = ext;
  ext.add(Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(40, 3.2), pbrMat(PZ.A.tiles, [16, 1.3], { color: 0xb8b2a6, roughness: .85 })), { receiveShadow: true }).rotateX(-Math.PI / 2).translateY(-4.85).translateZ(.01));
  ext.children[0].position.set(0, .01, 4.85);
  ext.add(box(40, .15, .2, std({ color: 0x8f8b84, roughness: .9 }), 0, .02, 6.45));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), pbrMat(PZ.A.asfalto, [10, 2.2], { color: 0x8a8480, roughness: .8 })); road.rotation.x = -Math.PI / 2; road.position.set(0, -.04, 11); road.receiveShadow = true; ext.add(road);
  ext.add(box(40, .15, .2, std({ color: 0x8f8b84, roughness: .9 }), 0, .02, 15.5)); const ve2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 3), std({ color: 0x9c968a, roughness: .9 })); ve2.rotation.x = -Math.PI / 2; ve2.position.set(0, .03, 17); ext.add(ve2);
  // fachada exterior (encima de la vidriera: cartel) y laterales del local
  ext.add(box(1.0, 3.6, .3, paredF, -4.0, 1.8, 3.15)); ext.add(box(1.4, 3.6, .3, paredF, 4.2, 1.8, 3.15));
  ext.add(box(7.4, .7, .3, paredF, 0, 3.45, 3.15));
  const cart = canvasTex(1024, 128, x => { x.fillStyle = '#14161c'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#F6F2EA'; x.font = '900 78px Inter'; x.textAlign = 'center'; x.fillText('BARBERÍA LA ESQUINA', 512, 94) });
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, .55), std({ map: cart, roughness: .5 })); cm.position.set(-.6, 3.45, 3.31); ext.add(cm);
  // casas vecinas a los costados y enfrente
  const casa = (x, z, w, h, col, ry = 0) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; ext.add(c); c.add(box(w, h, .4, pbrMat(B.revoque, [w / 2, h / 2], { color: col, roughness: .95 }), 0, h / 2, 0));
    for (let k = 0; k < Math.floor(w / 2.2); k++) { const wx = -w / 2 + 1.2 + k * 2.2; c.add(box(1.0, 1.3, .1, std({ color: 0x20252c, roughness: .2, metalness: .3 }), wx, 1.7, .2)); c.add(box(1.1, .08, .14, std({ color: 0xe9e4da }), wx, 1.02, .22)) } c.traverse(o => o.castShadow = false); return c };
  casa(-9.5, 3.4, 9, 3.6, 0xd9cbb0); casa(10.5, 3.4, 11, 3.8, 0xc7b8a2);
  [[-14, 0xe0d2b8], [-6, 0xcfb99a], [1.5, 0xd8c6a8], [9, 0xc9b49a], [16, 0xdccdb4]].forEach(([x, c], k) => casa(x, 18.6, 7.4, 3.4 + (k % 2) * .8, c, Math.PI));
  // árboles de la vereda (tipa / plátano) que filtran el sol
  refs.arboles = []; const tronco = std({ color: 0x4a3a2c, roughness: .95 }); const hoja = [std({ color: 0x4f6a2a, roughness: .8 }), std({ color: 0x6a7f35, roughness: .8 }), std({ color: 0x3c5524, roughness: .8 })];
  for (const [x, z, s] of [[-6.5, 5.6, 1.1], [-1.2, 5.7, 1.0], [5.2, 5.6, 1.15], [-9, 16.4, 1.3], [-2, 16.4, 1.2], [6, 16.4, 1.25]]) { const tg = new THREE.Group(); tg.position.set(x, 0, z); ext.add(tg); const tr = cyl(.09 * s, .14 * s, 3.2 * s, tronco, 0, 1.6 * s, 0, 10); tr.rotation.z = .05; tg.add(tr);
    const cop = new THREE.Group(); cop.position.y = 3.4 * s; tg.add(cop); for (let k = 0; k < 26; k++) { const l = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(.35 + R() * .3, 0), hoja[k % 3])); l.position.set((R() - .5) * 2.8 * s, (R() - .3) * 1.4 * s, (R() - .5) * 2.4 * s); l.rotation.set(R() * 3, R() * 3, 0); cop.add(l) } refs.arboles.push(cop) }
  // faroles
  for (const x of [-4, 6]) { ext.add(cyl(.05, .07, 4.2, std({ color: 0x2a2d33, metalness: .6, roughness: .4 }), x, 2.1, 6.1, 10)); ext.add(box(.4, .12, .25, std({ color: 0x2a2d33, metalness: .6 }), x, 4.15, 5.95)) }
  // poste de barbero giratorio junto a la puerta
  const poleT = ctex(256, 512); { const x = poleT.x; x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 256, 512); x.lineWidth = 46; for (let k = -6; k < 12; k++) { x.strokeStyle = k % 2 ? '#c8202e' : '#1f3f9a'; x.beginPath(); x.moveTo(-40, k * 90); x.lineTo(296, k * 90 + 220); x.stroke() } poleT.t.wrapS = poleT.t.wrapT = THREE.RepeatWrapping; poleT.t.repeat.set(1, 1.6); poleT.t.needsUpdate = true }
  const pole = new THREE.Group(); pole.position.set(3.75, 1.85, 3.5); ext.add(pole); pole.add(cyl(.09, .09, .75, std({ map: poleT.t, roughness: .3, emissiveMap: poleT.t, emissive: 0xffffff, emissiveIntensity: .25 }), 0, 0, 0, 32));
  pole.add(cyl(.105, .105, .75, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, transparent: true, opacity: .18, clearcoat: 1 }), 0, 0, 0, 32));
  for (const y of [-.42, .42]) pole.add(cyl(.12, .12, .08, cr, 0, y, 0, 32)); pole.add(new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cr)).position.y = .46; pole.add(box(.05, .05, .25, cr, 0, 0, -.18)); refs.poste = poleT.t;
  // cielo del atardecer (domo)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { cool: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float cool;varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 a=mix(vec3(2.4,1.25,.55),vec3(.9,.95,1.25),cool);vec3 b=mix(vec3(.38,.5,.85),vec3(.22,.3,.6),cool);vec3 c=mix(a,b,pow(h,.45));float s=pow(max(dot(p,normalize(vec3(.3,.2,1.))),0.),60.)*4.*(1.-cool);gl_FragColor=vec4(c+vec3(1.,.7,.35)*s,1.);}' }));
  sky.position.set(0, 0, 5); ext.add(sky); refs.cielo = sky;
  // ---------- luces ----------
  const sol = new THREE.DirectionalLight(0xffb066, 6.0); sol.position.set(3.2, 4.4, 12); sol.target.position.set(-.6, 0, -1.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 30 }); sol.shadow.radius = 4; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; g.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight(0xffd7b0, 0x2a2018, .45); g.add(hemi);
  refs.sol = sol; refs.hemi = hemi;
  // haces de luz (volumen aditivo por paño de vidriera) y polvo en el aire
  const dir = sol.target.position.clone().sub(sol.position).normalize(); refs.solDir = dir;
  const shaftM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 1 }, t: { value: 0 } },
    vertexShader: 'attribute float u;varying float vu;varying vec3 wp;void main(){vu=u;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform float k,t;varying float vu;varying vec3 wp;float h(float x){return fract(sin(x)*43758.5453);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}void main(){float a=pow(clamp(1.-vu,0.,1.),1.6)*smoothstep(0.,.08,vu);float st=.55+.45*n(wp.x*3.1+wp.z*1.7+t*.15);float fl=smoothstep(0.,.25,wp.y);gl_FragColor=vec4(vec3(1.,.72,.42)*a*st*k*.035*fl,1.);}' });
  const panes = []; for (const [x0, x1] of [[-3.15, -1.58], [-1.52, .07], [.13, 1.77]]) for (const [y0, y1] of [[.68, 2.27], [2.33, 2.66]]) panes.push([x0, x1, y0, y1]);
  refs.haces = []; for (const [x0, x1, y0, y1] of panes) { const Lg = 7.5; const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector3(x, y, 2.99)); const e = c.map(v => v.clone().addScaledVector(dir, Lg));
    const P = [], U = []; const quad = (a, b, cc, d, ua, ub, uc, ud) => { P.push(...a.toArray(), ...b.toArray(), ...cc.toArray(), ...a.toArray(), ...cc.toArray(), ...d.toArray()); U.push(ua, ub, uc, ua, uc, ud) };
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(c[i], c[j], e[j], e[i], 0, 0, 1, 1) }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('u', new THREE.Float32BufferAttribute(U, 1)); const m = new THREE.Mesh(geo, shaftM); m.frustumCulled = false; m.renderOrder = 5; g.add(m); refs.haces.push(m) }
  refs.hazMat = shaftM;
  const NP = 900; const pg = new THREE.BufferGeometry(); const pp = new Float32Array(NP * 3), ps = new Float32Array(NP); const RR = rng(77);
  for (let i = 0; i < NP; i++) { pp[i * 3] = -3.3 + RR() * 6.6; pp[i * 3 + 1] = .2 + RR() * 2.8; pp[i * 3 + 2] = -3.8 + RR() * 6.7; ps[i] = RR() }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(ps, 1));
  const dustM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 }, sd: { value: dir } },
    vertexShader: 'attribute float seed;uniform float t;uniform vec3 sd;varying float b;void main(){vec3 p=position;p.x+=sin(t*.23+seed*40.)*.12;p.y+=sin(t*.17+seed*23.)*.1+fract(seed*7.+t*.01)*.0;p.z+=cos(t*.19+seed*31.)*.12;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;'
      + 'vec3 q=p-sd*((p.z-3.)/sd.z);float lit=step(-3.15,q.x)*step(q.x,1.77)*step(.68,q.y)*step(q.y,2.66);b=mix(.12,1.,lit)*(.4+.6*fract(seed*13.));gl_PointSize=clamp(2.6*(1.+fract(seed*5.)*1.5)*(5./-mv.z),1.,9.);}',
    fragmentShader: 'uniform float k;varying float b;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(c));gl_FragColor=vec4(vec3(1.,.8,.55)*a*b*k*.55,1.);}' });
  const dust = new THREE.Points(pg, dustM); dust.frustumCulled = false; dust.renderOrder = 6; g.add(dust); refs.polvo = dustM;
  g.traverse(o => { if (o.isMesh && o.material && 'envMapIntensity' in o.material && o.material.envMapIntensity === 1) o.material.envMapIntensity = .45 });
  // estado
  function update(t, st = {}) {
    const neonK = st.neon ?? 0; const flick = st.neonFlicker ?? 1; const nk = neonK * flick;
    neonM.color.setRGB(.15 + nk * 1.0, .15 + nk * 1.0, .2 + nk * 2.6); neonM.color.lerp(new THREE.Color(.15, .15, .2), 0);
    neonHalo.material.color.setRGB(nk * .25, nk * .25, nk * .9); neonL.intensity = nk * 9;
    refs.poste.offset.y = -t * .55; refs.arboles.forEach((c, k) => { c.rotation.z = Math.sin(t * .8 + k) * .015; c.rotation.x = Math.sin(t * .6 + k * 2) * .012 });
    const cool = st.cool ?? 0; sky.material.uniforms.cool.value = cool;
    sol.color.setRGB(1, .69, .4).lerp(new THREE.Color(.55, .65, 1), cool); sol.intensity = (st.sol ?? 6) * (1 - .65 * cool);
    hemi.color.setRGB(1, .84, .69).lerp(new THREE.Color(.55, .65, .95), cool); hemi.intensity = .45 - .1 * cool;
    refs.lamparas.forEach(p => p.intensity = (st.lamp ?? 2) * (1 - .55 * cool));
    shaftM.uniforms.t.value = t; shaftM.uniforms.k.value = (st.haz ?? 1) * (1 - .8 * cool); dustM.uniforms.t.value = t; dustM.uniforms.k.value = (st.polvo ?? 1) * (1 - .5 * cool);
    door.rotation.y = st.puerta ?? 0; bell.rotation.z = Math.sin((t - (st.campanaT ?? -9)) * 22) * .35 * Math.exp(-Math.max(0, t - (st.campanaT ?? -9)) * 2.2) * (t > (st.campanaT ?? 99) ? 1 : 0);
  }
  return { group: g, refs, update };
}
