// El hermano de Gonzalo: buzo de fútbol (rojo con franja blanca y número), gorra hacia atrás y celular en la mano (P.cel). Bloques, Three.js r160.
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#1C130D', S: '#D19C76', s: '#BC8862', W: '#F4F1EA', P: '#1E140D', M: '#8E4A40', R: '#C8263A', r: '#A81E30', F: '#F4F1EA', G: '#1E2A44', J: '#22252C', z: '#EDEDED' };
const g = rows => jitter(grid(rows, C), 0.05);
export const SPEC = {
  head: {
    pz: g(['GGGGGGGG', 'HHHHHHHH', 'SSSSSSSS', 'SHHSSHHS', 'SWPSSPWS', 'SSSssSSS', 'SSSMMSSS', 'SSSSSSSS']),
    px: jitter((i, j) => j < 1 ? C.G : j < 4 && i > 3 ? C.H : C.S, 0.05), nx: jitter((i, j) => j < 1 ? C.G : j < 4 && i < 4 ? C.H : C.S, 0.05),
    py: jitter(fill(C.G), 0.06), ny: fill(C.S), nz: jitter((i, j) => j < 2 ? C.G : j < 5 ? C.H : C.s, 0.05),
  },
  torso: {
    pz: { fn: jitter((i, j) => j === 3 ? C.F : C.R, 0.04), after: (x, S) => { x.fillStyle = '#F4F1EA'; x.font = `900 ${S * 4.5}px Inter`; x.textAlign = 'center'; x.fillText('10', 4 * S, 9.6 * S) } },
    nz: { fn: jitter((i, j) => j === 3 ? C.F : C.R, 0.04), after: (x, S) => { x.fillStyle = '#F4F1EA'; x.font = `900 ${S * 5}px Inter`; x.textAlign = 'center'; x.fillText('10', 4 * S, 9.8 * S) } },
    all: jitter((i, j) => j === 3 ? C.F : C.R, 0.05), py: fill(C.R), ny: fill(C.r),
  },
  arm: { all: jitter((i, j) => j === 3 ? C.F : j < 10 ? C.R : C.S, 0.05), py: fill(C.R), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 10 ? C.J : C.z, 0.06), py: fill(C.J), ny: fill(C.z) },
  extras(THREE, P) {
    const v = P.box(8.4, .8, 3.2, { all: fill('#1E2A44') }, 0, 8.2, -5.2); P.head.add(v);
    const cel = new THREE.Group(); cel.position.set(0, -11.4, 1.0); P.armL.add(cel); P.cel = cel;
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, .4, 4.6), new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: .2, clearcoat: 1 })); cel.add(b);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 4.2), new THREE.MeshBasicMaterial({ color: 0x9fb8ff, toneMapped: true })); sc.rotation.x = -Math.PI / 2; sc.position.y = .21; cel.add(sc);
  },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
