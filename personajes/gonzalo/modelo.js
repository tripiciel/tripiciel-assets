// Gonzalo, 31 años, ferretero de Temperley. Personaje de bloques reutilizable (Three.js r160).
// Chaleco de trabajo gris con bolsillos, cinta métrica colgando del bolsillo, lápiz en la oreja, anteojos de seguridad en la frente
// y llave inglesa (P.llave, en la mano derecha; se oculta con P.llave.visible=false). P.manoR / P.manoL: anclas en las palmas.
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#2B1C12', h: '#3A2618', S: '#D8A37C', s: '#C48E68', W: '#F4F1EA', P: '#1E140D', M: '#9A4E42', B: '#3A2A20',
  R: '#5E7FA8', r: '#4E6C92', V: '#6E7276', v: '#5A5E62', K: '#4A4E52', Y: '#E8C23A', J: '#2E3442', Z: '#6B4A2E', z: '#3A2818' };
const g = rows => jitter(grid(rows, C), 0.05);
const chaleco = (i, j) => (i < 2 || i > 5) ? (j % 4 === 3 ? C.v : C.V) : C.R;
export const SPEC = {
  head: {
    // pelo corto oscuro, barba de pocos días (B), ojos y boca
    pz: g(['HHHHHHHH', 'HhHHHHhH', 'SSSSSSSS', 'SHHSSHHS', 'SWPSSPWS', 'SSSssSSS', 'BSSMMSSB', 'SBBBBBBS']),
    px: jitter((i, j) => j < 3 || (j < 5 && i > 4) ? C.H : j > 5 && i > 4 ? C.B : C.S, 0.05),
    nx: jitter((i, j) => j < 3 || (j < 5 && i < 3) ? C.H : j > 5 && i < 3 ? C.B : C.S, 0.05),
    py: jitter(fill(C.H), 0.07), ny: fill(C.S), nz: jitter((i, j) => j < 6 ? C.H : C.s, 0.05),
  },
  torso: {
    // camisa celeste abajo, chaleco gris abierto adelante con dos bolsillos
    pz: { fn: jitter((i, j) => chaleco(i, j), 0.04), after: (x, S) => { x.strokeStyle = '#3E4246'; x.lineWidth = S * .25; x.strokeRect(.4 * S, 6 * S, 1.6 * S, 2.2 * S); x.strokeRect(6 * S, 6 * S, 1.6 * S, 2.2 * S); x.fillStyle = '#E8C23A'; x.fillRect(.5 * S, 2.2 * S, 1.4 * S, .35 * S); x.fillRect(6.1 * S, 2.2 * S, 1.4 * S, .35 * S) } },
    all: jitter(fill(C.V), 0.05), py: fill(C.V), ny: fill(C.K),
  },
  arm: { all: jitter((i, j) => j < 5 ? C.R : C.S, 0.05), py: fill(C.R), ny: fill(C.s) },
  leg: { all: jitter((i, j) => j < 10 ? C.J : j < 11 ? C.Z : C.z, 0.06), py: fill(C.J), ny: fill(C.z) },
  extras(THREE, P) {
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
    // anteojos de seguridad en la frente (lente transparente ámbar y elástico negro)
    const lens = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.5, .5), new THREE.MeshPhysicalMaterial({ color: 0xffd9a0, roughness: .05, transparent: true, opacity: .45, clearcoat: 1 }));
    lens.position.set(0, 6.6, 4.35); P.head.add(lens); const band = new THREE.Mesh(new THREE.BoxGeometry(8.8, .5, 8.8), M(0x151515)); band.position.set(0, 6.6, 0); P.head.add(band);
    // lápiz en la oreja derecha
    const lap = new THREE.Group(); lap.position.set(-4.4, 4.3, .6); lap.rotation.set(.25, 0, 0); P.head.add(lap);
    const lb = new THREE.Mesh(new THREE.BoxGeometry(.55, .55, 4.2), M(0xE8B830)); lap.add(lb); const lt = new THREE.Mesh(new THREE.ConeGeometry(.3, .9, 6), M(0xE9D2A6)); lt.rotation.x = Math.PI / 2; lt.position.z = 2.5; lap.add(lt);
    // cinta métrica: carcasa amarilla en el bolsillo del chaleco con la cinta colgando
    const cm = new THREE.Group(); cm.position.set(-3, 13.6, 2.3); P.body.add(cm);
    const cas = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 1.1), M(0xE8C23A, { roughness: .35 })); cm.add(cas); cas.castShadow = true;
    const cinta = new THREE.Mesh(new THREE.BoxGeometry(.9, 4.5, .08), M(0xF2D24A, { roughness: .4, metalness: .3 })); cinta.position.set(.3, -3.2, .5); cm.add(cinta); P.cinta = cinta;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(1.0, .3, .5), M(0x9a9a9a, { metalness: .9, roughness: .3 })); tip.position.set(.3, -5.5, .7); cm.add(tip);
    // llave inglesa (cromada) en la mano derecha
    const llave = new THREE.Group(); llave.position.set(0, -11, 0); P.armR.add(llave); P.llave = llave;
    const cr = new THREE.MeshPhysicalMaterial({ color: 0xd8dce2, metalness: 1, roughness: .22, clearcoat: .3 });
    const mango = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 9), cr); mango.position.set(0, 0, 3.2); llave.add(mango);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 1.6), cr); cab.position.set(.4, 0, 8.2); llave.add(cab);
    const mand = new THREE.Mesh(new THREE.BoxGeometry(1, 1.1, 2.2), cr); mand.position.set(1.5, 0, 9.6); llave.add(mand);
    const mf = new THREE.Mesh(new THREE.BoxGeometry(1, 1.1, 1.8), cr); mf.position.set(-.7, 0, 9.4); llave.add(mf);
    const rueda = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.3, 12), M(0x888c90, { metalness: .9, roughness: .3 })); rueda.position.set(.4, 0, 7.0); rueda.rotation.z = Math.PI / 2; llave.add(rueda);
    llave.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } });
    for (const [arm, k] of [[P.armR, 'manoR'], [P.armL, 'manoL']]) { const o = new THREE.Object3D(); o.position.set(0, -11.2, 0); arm.add(o); P[k] = o; }
  },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
