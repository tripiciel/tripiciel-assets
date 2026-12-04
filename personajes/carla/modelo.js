// Carla, 29 años, panadera (panadería de barrio en José Mármol). Personaje de bloques reutilizable (Three.js r160).
// Delantal blanco con harina, pañuelo en la cabeza, harina pixel en los cachetes y en las manos.
// const C = crear(THREE); scene.add(C.root); posar(C, POSES.x(t), t). C.manoR / C.manoL: Object3D en la palma (para bandejas).
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#4A2A1A', h: '#5E3824', S: '#E2AE88', s: '#CF9873', W: '#F4F1EA', P: '#21150E', M: '#B5574B', F: '#FBF8F1', f: '#EDE8DE',
  K: '#C2553A', k: '#A84530', T: '#7A5A8C', t: '#6A4C7B', A: '#F7F4EC', a: '#E6E0D3', J: '#2F3A52', Z: '#E6E2DA', z: '#2B2420', E: '#9A6A4E' };
const g = rows => jitter(grid(rows, C), 0.05);
// harina en el delantal: manchas claras deterministas
const delantal = (i, j) => { const r = Math.abs(Math.sin(i * 37.1 + j * 11.7) * 9137) % 1; return r < 0.18 ? C.F : r < 0.32 ? C.a : C.A; };
export const SPEC = {
  head: {
    // pañuelo terracota arriba, flequillo castaño, ojos, harina pixel en los cachetes (F), boca
    pz: g(['KKKKKKKK', 'KkKKKKkK', 'HHSSSSHH', 'SHHSSHHS', 'SWPSSPWS', 'FSSssSSF', 'SFSMMSFS', 'SSSSSSSS']),
    px: jitter((i, j) => j < 2 ? C.K : j < 5 && i > 3 ? C.H : C.S, 0.05), nx: jitter((i, j) => j < 2 ? C.K : j < 5 && i < 4 ? C.H : C.S, 0.05),
    py: jitter(fill(C.K), 0.07), ny: fill(C.S), nz: jitter((i, j) => j < 3 ? C.K : j < 7 ? C.H : C.s, 0.05),
  },
  torso: {
    // remera lila bajo un delantal blanco con harina (pechera + tiras al cuello)
    pz: g(['TAATTAAT', 'TAAAAAAT', 'TAAAAAAT', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'aaaaaaaa']),
    all: jitter((i, j) => j > 6 && j < 8 ? C.a : C.T, 0.05), py: fill(C.T), ny: fill(C.A),
  },
  arm: { all: jitter((i, j) => j < 3 ? C.T : (j > 9 && (i + j) % 3 === 0) ? C.F : C.S, 0.05), py: fill(C.T), ny: fill(C.f) },
  leg: { all: jitter((i, j) => j < 4 ? C.A : j < 10 ? C.J : j < 11 ? C.Z : C.z, 0.06), py: fill(C.A), ny: fill(C.z) },
  extras(THREE, P) {
    // pañuelo: copa con volumen y nudo atrás
    P.head.add(P.box(8.6, 2.6, 8.6, { all: jitter((i, j) => (i + j) % 5 === 0 ? '#D8735A' : '#C2553A', 0.06) }, 0, 7.5, 0));
    P.head.add(P.box(3, 2, 1.6, { all: jitter(fill('#A84530'), 0.06) }, 0, 6.2, -4.9));
    // pollera del delantal (más ancha que el torso, con harina) y bolsillo
    const fd = { all: jitter((i, j) => delantal(i, j), 0.03), pz: { fn: jitter((i, j) => delantal(i, j), 0.03), after: (x, S) => { x.strokeStyle = '#D9D2C2'; x.lineWidth = S * .3; x.strokeRect(2.6 * S, 1.2 * S, 3.6 * S, 2.2 * S); } } };
    P.body.add(P.box(9, 7, 4.6, fd, 0, 9.2, .2));
    // anclas en las palmas (para bandejas o masa)
    for (const [arm, k] of [[P.armR, 'manoR'], [P.armL, 'manoL']]) { const o = new THREE.Object3D(); o.position.set(0, -11.2, 0); arm.add(o); P[k] = o; }
  },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
