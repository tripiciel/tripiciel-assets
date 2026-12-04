// El papá de Gonzalo (ferretería de Temperley desde 1991). Guardapolvo azul, pelo canoso, bigote. Personaje de bloques (Three.js r160).
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#CFCBC3', h: '#ABA69E', S: '#C8977A', s: '#B38366', W: '#F4F1EA', P: '#20160F', M: '#E6E2DA', A: '#2F4F8F', a: '#26417A', b: '#F2EEE4', J: '#3A3A40', z: '#2A211B' };
const g = rows => jitter(grid(rows, C), 0.05);
export const SPEC = {
  head: {
    pz: g(['HHHHHHHH', 'HhSSSShH', 'SSSSSSSS', 'ShhSShhS', 'SWPSSPWS', 'SSSssSSS', 'SMMMMMMS', 'SSSSSSSS']),
    px: jitter((i, j) => j < 2 || (j < 5 && i > 4) ? C.H : C.S, 0.05), nx: jitter((i, j) => j < 2 || (j < 5 && i < 3) ? C.H : C.S, 0.05),
    py: jitter((i, j) => (i > 2 && i < 6 && j > 2 && j < 6) ? C.S : C.H, 0.06), ny: fill(C.S), nz: jitter((i, j) => j < 6 ? C.H : C.s, 0.05),
  },
  torso: { pz: { fn: jitter((i, j) => i === 3 || i === 4 ? (j % 3 === 1 ? C.b : C.a) : C.A, 0.04), after: (x, S) => { x.strokeStyle = '#1E3366'; x.lineWidth = S * .25; x.strokeRect(.5 * S, 7 * S, 2 * S, 2.2 * S) } }, all: jitter(fill(C.A), 0.05), py: fill(C.A), ny: fill(C.a) },
  arm: { all: jitter((i, j) => j < 9 ? C.A : C.S, 0.05), py: fill(C.A), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 4 ? C.A : j < 10 ? C.J : C.z, 0.06), py: fill(C.A), ny: fill(C.z) },
  extras(THREE, P) { P.body.add(P.box(8.6, 4, 4.6, { all: jitter(fill(C.A), 0.05) }, 0, 10.5, 0)); },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
