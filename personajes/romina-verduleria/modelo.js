// Romina, 26 años, "Verdulería La Rosa" (Burzaco). Personaje de bloques reutilizable.
// const R = crear(THREE); scene.add(R.root); R.crate.visible = true/false (cajón de tomates en la mano izquierda)
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#3A2216', h: '#2A170E', S: '#E3B08A', W: '#F4F1EA', P: '#2B1A10', M: '#A4524A', B: '#E58F86',
  T: '#EFE9DC', A: '#2E9A49', a: '#237A39', K: '#26843D', R: '#E5243B', J: '#2B3550', Z: '#1C1C1C' };
const g = (rows) => jitter(grid(rows, C), 0.07);
export const SPEC = {
  head: {
    pz: g(['HHHHHHHH', 'HhHHHHhH', 'HSSSSSSH', 'SSSSSSSS', 'SWPSSPWS', 'SSSSSSSS', 'SBSMMSBS', 'SSSSSSSS']),
    px: jitter((i, j) => j < 2 || i >= 4 ? C.H : C.S, 0.07), nx: jitter((i, j) => j < 2 || i < 4 ? C.H : C.S, 0.07),
    py: jitter(fill(C.H), 0.08), ny: fill(C.S), nz: jitter(fill(C.H), 0.08),
  },
  torso: {
    pz: g(['TATTTTAT', 'TATTTTAT', 'TAAAAAAT', 'TAAAARAT', 'AAAAAAAA', 'AAAAAAAA', 'AAKKKKAA', 'AAKKKKAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'aaaaaaaa']),
    nz: jitter((i, j) => j === 7 ? C.a : C.T, 0.05), px: jitter((i, j) => j < 4 ? C.T : C.A, 0.06), nx: jitter((i, j) => j < 4 ? C.T : C.A, 0.06),
    py: fill(C.T), ny: fill(C.A),
  },
  arm: { all: jitter((i, j) => j < 3 ? C.T : C.S, 0.05), py: fill(C.T), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 10 ? C.J : C.Z, 0.06), py: fill(C.J), ny: fill(C.Z) },
  extras(THREE, P) {
    // colita de pelo atada
    P.head.add(P.box(3, 2, 1, { all: fill('#E5243B') }, 0, 6, -4.5));
    P.head.add(P.box(2, 6, 2, { all: jitter(fill(C.H), 0.1) }, 0, 2.6, -5.4));
    // cajón de tomates en la mano izquierda
    const crate = new THREE.Group(); crate.position.set(1, -12, 3);
    const wood = jitter((i, j) => (j % 3 === 2 ? '#7A4F2A' : '#B07A45'), 0.1, 3);
    crate.add(P.box(10, 5, 7, { all: wood, py: fill('#5A3A1E') }, 0, 0, 0));
    const tom = { all: jitter((i, j) => (i === 0 && j === 0 ? '#F57A6A' : '#D9232E'), 0.05, 5), py: (i, j) => (i === 1 && j === 1 ? '#2E9A49' : '#D9232E') };
    [[-3, 2], [0, 2], [3, 2], [-3, -1], [0, -1], [3, -1], [-1.5, 0.5], [1.5, 0.5]].forEach(([x, z], k) =>
      crate.add(P.box(3, 3, 3, tom, x, 3 + (k > 5 ? 1.6 : 0), z)));
    P.armL.add(crate); P.crate = crate;
  },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
