// Tripicchio (Tripiciel). Remera violeta #5B5BF5 con la estrella de 4 puntas del logo. Pelo castaño con rulos y barba.
import { crearPersonaje, grid, fill, jitter, estrella4 } from '../_base/voxel.js';
const C = { H: '#6B4226', h: '#82522F', S: '#D59E78', W: '#F4F1EA', P: '#20160F', M: '#8E3F38', D: '#4A2E1C', T: '#5B5BF5', t: '#4A4AD6', J: '#1E1E22', Z: '#7A4A2A', z: '#3A2414' };
const g = rows => jitter(grid(rows, C), 0.06);
const curls = jitter((i, j) => ((i + j) % 3 === 0 ? C.h : C.H), 0.08, 9);
export const SPEC = {
  head: {
    pz: g(['HhHHhHHh', 'HHSHHSHH', 'SSSSSSSS', 'SSSSSSSS', 'SWPSSWPS', 'DSSSSSSD', 'DDDMMDDD', 'DDDDDDDD']),
    px: jitter((i, j) => j < 2 || (i >= 5 && j < 6) ? C.H : (j >= 5 && i < 4 ? C.D : C.S), 0.06),
    nx: jitter((i, j) => j < 2 || (i < 3 && j < 6) ? C.H : (j >= 5 && i >= 4 ? C.D : C.S), 0.06),
    py: curls, ny: fill(C.S), nz: curls,
  },
  torso: {
    pz: { fn: jitter((i, j) => j === 0 && i > 2 && i < 5 ? C.t : C.T, 0.04), after: (x, S) => estrella4(x, 4 * S, 4.4 * S, 2.3 * S, '#F6F2EA') },
    all: jitter(fill(C.T), 0.04), py: fill(C.T), ny: fill(C.t),
  },
  arm: { all: jitter((i, j) => j < 4 ? C.T : C.S, 0.05), py: fill(C.T), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 10 ? C.J : C.Z, 0.06), py: fill(C.J), ny: fill(C.z) },
  extras(THREE, P) { P.head.add(P.box(9, 2, 9, { all: curls }, 0, 8.6, -0.3)); },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
