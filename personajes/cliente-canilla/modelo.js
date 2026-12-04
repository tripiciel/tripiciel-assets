// Cliente de bloques con una canilla rota en la mano (P.canilla, en la mano izquierda). Campera verde, pelo canoso corto. Three.js r160.
import { crearPersonaje, grid, fill, jitter } from '../_base/voxel.js';
const C = { H: '#BDB8AF', S: '#E0AE8A', s: '#C99A76', W: '#F4F1EA', P: '#20160F', M: '#9A5448', T: '#3F6B4A', t: '#335A3D', J: '#4A4034', z: '#2A2018' };
const g = rows => jitter(grid(rows, C), 0.05);
export const SPEC = {
  head: {
    pz: g(['HHHHHHHH', 'HSSSSSSH', 'SSSSSSSS', 'SHHSSHHS', 'SWPSSPWS', 'SSSssSSS', 'SSMMMMSS', 'SSSSSSSS']),
    px: jitter((i, j) => j < 2 || (j < 4 && i > 4) ? C.H : C.S, 0.05), nx: jitter((i, j) => j < 2 || (j < 4 && i < 3) ? C.H : C.S, 0.05),
    py: jitter(fill(C.H), 0.07), ny: fill(C.S), nz: jitter((i, j) => j < 5 ? C.H : C.s, 0.05),
  },
  torso: { pz: { fn: jitter((i, j) => i === 3 || i === 4 ? C.t : C.T, 0.04) }, all: jitter(fill(C.T), 0.05), py: fill(C.T), ny: fill(C.t) },
  arm: { all: jitter((i, j) => j < 10 ? C.T : C.S, 0.05), py: fill(C.T), ny: fill(C.S) },
  leg: { all: jitter((i, j) => j < 10 ? C.J : C.z, 0.06), py: fill(C.J), ny: fill(C.z) },
  extras(THREE, P) {
    const can = new THREE.Group(); can.position.set(0, -12.2, 1.2); P.armL.add(can); P.canilla = can;
    const cr = new THREE.MeshPhysicalMaterial({ color: 0xcfd3d8, metalness: 1, roughness: .28, clearcoat: .2 });
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 3.4, 16), cr); cu.rotation.x = Math.PI / 2; can.add(cu);
    const pi = new THREE.Mesh(new THREE.CylinderGeometry(.5, .45, 2.4, 12), cr); pi.position.set(0, -1.2, 1.6); can.add(pi);
    const vo = new THREE.Mesh(new THREE.BoxGeometry(2.6, .5, .5), cr); vo.position.set(0, 1.4, -.6); can.add(vo);
    can.traverse(o => { if (o.isMesh) o.castShadow = true });
  },
};
export const crear = THREE => crearPersonaje(THREE, SPEC);
