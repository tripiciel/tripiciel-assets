// El abuelo de Carla (panadero desde 1978). Boina, bigote blanco, pelo canoso, chaleco de lana y delantal. Personaje de bloques (Three.js r160).
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#DAD6CF', h: '#B9B4AC', S: '#C89A78', s: '#B58564', W: '#F4F1EA', P: '#20160F', M: '#FFFFFF', m: '#E8E6E1', B: '#2A2D3A', b: '#1F212B',
  V: '#6B4E37', v: '#5A4030', A: '#F2EEE4', J: '#4A4A50', Z: '#2A211B', R: '#A9443A' };
const g = rows => jitter(grid(rows, C), 0.05);
export const SPEC = {
  head: {
    // boina oscura arriba, cejas canosas, bigote blanco ancho (M)
    pz: g(['BBBBBBBB', 'bBBBBBBb', 'HSSSSSSH', 'ShhSShhS', 'SWPSSPWS', 'SSSssSSS', 'SMMMMMMS', 'SSmSSmSS']),
    px: jitter((i, j) => j < 2 ? C.B : j < 5 && i > 3 ? C.H : C.S, 0.05), nx: jitter((i, j) => j < 2 ? C.B : j < 5 && i < 4 ? C.H : C.S, 0.05),
    py: jitter(fill(C.B), 0.06), ny: fill(C.S), nz: jitter((i, j) => j < 2 ? C.B : j < 6 ? C.H : C.s, 0.05),
  },
  torso: {
    pz: g(['VVVAAVVV', 'VVVAAVVV', 'VVAAAAVV', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA']),
    all: jitter(fill(C.V), 0.06), py: fill(C.V), ny: fill(C.A),
  },
  arm: { all: jitter((i, j) => j < 7 ? (j % 2 ? C.V : C.v) : C.S, 0.05), py: fill(C.V), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 3 ? C.A : j < 11 ? C.J : C.Z, 0.06), py: fill(C.J), ny: fill(C.Z) },
  extras(THREE, P) {
    // boina: disco ancho, caída hacia un costado, con el cabito arriba
    const boina = P.box(9.6, 1.6, 9.6, { all: jitter(fill('#2A2D3A'), 0.07) }, .5, 8.5, 0); boina.rotation.z = -.08; P.head.add(boina);
    P.head.add(P.box(1, 1, 1, { all: fill('#1F212B') }, .6, 9.6, 0));
    // bigote con volumen
    P.head.add(P.box(6.4, 1.2, 1, { all: jitter(fill('#FFFFFF'), 0.05) }, 0, 1.6, 4.4));
  },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
