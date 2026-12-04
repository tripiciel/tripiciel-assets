// Matías, 23 años, barbero ("Barbería La Esquina", Adrogué). Personaje de bloques reutilizable (Three.js r160).
// Capa negra de barbero, gorra hacia atrás, tatuaje pixel en el antebrazo derecho, máquina de cortar en la mano derecha.
// const M = crear(THREE); scene.add(M.root); M.maquina.visible = true/false; M.punta (Object3D en la punta de la cuchilla)
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#17110D', h: '#2A1E16', S: '#D9A47C', s: '#C48F68', W: '#F4F1EA', P: '#1E140E', M: '#9A5148', B: '#8F6A50',
  K: '#26272D', k: '#34353C', G: '#2E2E35', R: '#C8C8D0', A: '#5B5BF5', T: '#2B3A55', J: '#273046', Z: '#E9E6E0', z: '#1A1A1A', I: '#2C3E6B', i: '#7A2232' };
const g = rows => jitter(grid(rows, C), 0.06);
// tatuaje: rosa pixel en la cara externa del antebrazo
const tat = (i, j) => (j < 4 ? C.K : ([[1, 6], [2, 6], [1, 7], [2, 7], [2, 5], [1, 8], [2, 9], [3, 8], [0, 8]].some(([a, b]) => a === i && b === j) ? ((j <= 7) ? C.i : C.I) : (j > 10 ? C.s : C.S)));
export const SPEC = {
  head: {
    pz: g(['KKKKKKKK', 'HHHHHHHH', 'HSSSSSSH', 'SHHSSHHS', 'SWPSSPWS', 'SSSssSSS', 'BSSMMSSB', 'BBBBBBBB']),
    px: jitter((i, j) => j < 1 ? C.K : j < 3 ? C.H : (j > 5 && i > 4 ? C.B : C.S), 0.06),
    nx: jitter((i, j) => j < 1 ? C.K : j < 3 ? C.H : (j > 5 && i < 3 ? C.B : C.S), 0.06),
    py: jitter(fill(C.K), 0.08), ny: fill(C.S), nz: jitter((i, j) => j < 2 ? C.K : j < 6 ? C.H : C.s, 0.06),
  },
  torso: {
    // capa de barbero negra cerrada al cuello con un broche plateado
    pz: g(['kkkRRkkk', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'KKKKKKKK', 'kkkkkkkk']),
    all: jitter(fill(C.K), 0.05), py: fill(C.k), ny: fill(C.K),
  },
  armR: { all: jitter(tat, 0.04), py: fill(C.K), ny: fill(C.S) },
  arm: { all: jitter((i, j) => j < 4 ? C.K : C.S, 0.05), py: fill(C.K), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 10 ? C.J : j < 11 ? C.Z : C.z, 0.06), py: fill(C.J), ny: fill(C.z) },
  extras(THREE, P) {
    // gorra hacia atrás: copa + visera atrás
    P.head.add(P.box(8.4, 2.2, 8.4, { all: jitter(fill('#1B1B22'), 0.06), pz: jitter((i, j) => (i === 3 || i === 4) && j === 1 ? '#5B5BF5' : '#1B1B22', 0.05) }, 0, 7.4, 0));
    P.head.add(P.box(6, 0.8, 3.5, { all: jitter(fill('#14141A'), 0.05) }, 0, 6.6, -5.6));
    // capa: faldón que cae sobre los hombros y la espalda (más ancho que el torso)
    P.body.add(P.box(10, 9, 5.2, { all: jitter(fill('#2A2B31'), 0.07), pz: jitter((i, j) => (j === 0 ? '#3A3B42' : (i % 3 === 1 ? '#25262B' : '#2E2F36')), 0.06) }, 0, 19.5, 0));
    // máquina de cortar en la mano derecha
    const maq = new THREE.Group(); maq.position.set(0, -11.2, 1.2); maq.rotation.x = -0.25;
    maq.add(P.box(2, 5.5, 2, { all: jitter((i, j) => (j === 2 ? '#5B5BF5' : '#26262C'), 0.05) }, 0, -2, 0));
    maq.add(P.box(2.4, 0.9, 1.2, { all: jitter(fill('#C9CDD4'), 0.04) }, 0, -5.1, 0.2));
    const punta = new THREE.Object3D(); punta.position.set(0, -5.6, 0.2); maq.add(punta);
    P.armR.add(maq); P.maquina = maq; P.punta = punta;
  },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
