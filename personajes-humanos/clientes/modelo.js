// Clientes variados (edad, ropa, altura). CLIENTES[i] = cfg; crear(THREE, i).
import { crearHumano } from '../_base/humano.js';
export const CLIENTES = [
  { nombre: 'mujer-60-tapado', alto: 1.58, mujer: true, piel: 0xdcae8f, pelo: 0x9a948c, ojos: 0x4a3a2a, peinado: 'corto', seed: 101, contextura: 1.1, torso: { color: 0x7a2e3a, tipo: 'saco' }, pant: { color: 0x3a3634, tipo: 'algodon' }, zap: 0x2a1c14, cara: { ancho: 1.0, mandibula: .5, nariz: 1.0, menton: .9 } },
  { nombre: 'chico-20-campera', alto: 1.83, piel: 0x8d5a3d, pelo: 0x0f0b08, ojos: 0x2a1a10, peinado: 'rapado', barba: .3, seed: 102, contextura: .9, torso: { color: 0x2f4f3a, tipo: 'buzo' }, pant: { color: 0x1f2a3c, tipo: 'jean' }, zap: 0xf0eee8, cara: { ancho: .96, mandibula: 1.1, nariz: 1.1 } },
  { nombre: 'mujer-40-camisa', alto: 1.64, mujer: true, piel: 0xb47b58, pelo: 0x1c120c, ojos: 0x2e1d12, peinado: 'recogido', seed: 103, torso: { color: 0x6f8fb0, tipo: 'camisa' }, pant: { color: 0x2a2a30, tipo: 'jean' }, zap: 0x111111, cara: { ancho: 1.0, mandibula: .3, pomulo: 1.2 } },
  { nombre: 'hombre-55-campera', alto: 1.72, piel: 0xcf9d7c, pelo: 0x5c5650, ojos: 0x3a4a5a, peinado: 'corto', barba: .5, seed: 104, contextura: 1.2, torso: { color: 0x5a4632, tipo: 'saco' }, pant: { color: 0x48433c, tipo: 'algodon' }, zap: 0x2a1c14, cara: { ancho: 1.06, mandibula: 1.3, nariz: 1.2, menton: 1.0 } },
  { nombre: 'chica-25-remera', alto: 1.69, mujer: true, piel: 0xe6bfa3, pelo: 0x2e1c10, ojos: 0x55402a, peinado: 'ondulado', seed: 105, contextura: .9, torso: { color: 0xb8462f, tipo: 'algodon', mangaCorta: true }, pant: { color: 0x3a4d6a, tipo: 'jean' }, zap: 0xe9e4dc, cara: { ancho: .94, mandibula: .2, nariz: .85 } },
];
export const crear = (THREE, i, extra = {}) => crearHumano(THREE, { ...CLIENTES[i % CLIENTES.length], ...extra });
