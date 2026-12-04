// El papá de Matías. Camisa escocesa, bigote pixel, pelo canoso, jean. Personaje de bloques reutilizable (Three.js r160).
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#8E8A86', h: '#6E6A66', S: '#C9906A', W: '#F4F1EA', P: '#20160F', M: '#3A2A22', R: '#A3262E', r: '#5E1418', K: '#1A1A1A', J: '#2D3A5A', Z: '#4A3324' };
const g = rows => jitter(grid(rows, C), 0.06);
const plaid = jitter((i, j) => (i % 4 === 1 || j % 4 === 1) ? ((i % 4 === 1 && j % 4 === 1) ? C.K : C.r) : C.R, 0.05, 4);
export const SPEC = {
  head: {
    pz: g(['HHHHHHHH', 'HhHHHHhH', 'SSSSSSSS', 'SHHSSHHS', 'SWPSSPWS', 'SSSSSSSS', 'SMMMMMMS', 'SSSSSSSS']),
    px: jitter((i, j) => j < 2 || (j < 5 && i >= 5) ? C.H : C.S, 0.06), nx: jitter((i, j) => j < 2 || (j < 5 && i < 3) ? C.H : C.S, 0.06),
    py: jitter(fill(C.H), 0.08), ny: fill(C.S), nz: jitter((i, j) => j < 5 ? C.H : C.S, 0.06),
  },
  torso: { all: plaid, pz: { fn: plaid, after: (x, S) => { x.fillStyle = '#E8E0D0'; for (let k = 2; k < 12; k += 3) x.fillRect(3.8 * S, k * S + S * .3, S * .4, S * .4); } }, py: fill(C.R), ny: fill(C.R) },
  arm: { all: jitter((i, j) => j < 7 ? plaid(i, j) : C.S, 0.04), py: fill(C.R), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 11 ? C.J : C.Z, 0.06), py: fill(C.J), ny: fill(C.Z) },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
