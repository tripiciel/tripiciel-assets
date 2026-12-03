// Maciel (Tripiciel). Remera violeta #5B5BF5 con la estrella de 4 puntas del logo. Pelo negro corto y anteojos.
import { crearPersonaje, grid, fill, jitter, estrella4 } from '../_base/voxel.js';
const C = { H: '#141414', S: '#EDC39C', G: '#1E1E28', W: '#F4F1EA', P: '#20160F', M: '#9C4E45', T: '#5B5BF5', t: '#4A4AD6', J: '#3A4258', Z: '#F2F2F2', z: '#2A2A2A' };
const g = rows => jitter(grid(rows, C), 0.06);
export const SPEC = {
  head: {
    pz: g(['HHHHHHHH', 'HHHHHHHH', 'SSSSSSSS', 'SGGGGGGS', 'SGWPGWPS', 'SSSSSSSS', 'SSSMMSSS', 'SSSSSSSS']),
    px: jitter((i, j) => j < 2 || (j < 4 && i >= 4) ? C.H : (j === 3 && i < 3 ? C.G : C.S), 0.06),
    nx: jitter((i, j) => j < 2 || (j < 4 && i < 4) ? C.H : (j === 3 && i > 4 ? C.G : C.S), 0.06),
    py: jitter(fill(C.H), 0.08), ny: fill(C.S), nz: jitter((i, j) => j < 5 ? C.H : C.S, 0.06),
  },
  torso: {
    pz: { fn: jitter((i, j) => j === 0 && i > 2 && i < 5 ? C.t : C.T, 0.04), after: (x, S) => estrella4(x, 4 * S, 4.4 * S, 2.3 * S, '#F6F2EA') },
    all: jitter(fill(C.T), 0.04), py: fill(C.T), ny: fill(C.t),
  },
  arm: { all: jitter((i, j) => j < 4 ? C.T : C.S, 0.05), py: fill(C.T), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 10 ? C.J : j < 11 ? C.Z : C.z, 0.06), py: fill(C.J), ny: fill(C.z) },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
