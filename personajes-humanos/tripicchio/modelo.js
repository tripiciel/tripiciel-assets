// Tripicchio (Tripiciel, ~26): buzo azul marino #0A3C55 con el monograma TL bordado en un círculo, pelo castaño claro ondulado, afeitado, anteojos de marco fino, cara más angosta. Siempre igual.
import { crearHumano } from '../_base/humano.js';
export const CFG = { alto: 1.74, piel: 0xe0b394, pelo: 0x7a5434, ojos: 0x4f6a3a, peinado: 'ondulado', barba: .18, seed: 23, contextura: .92, anteojos: 0x2a2a2e,
  torso: { color: 0x0A3C55, tipo: 'buzo' }, pant: { color: 0x3b3f46, tipo: 'algodon' }, zap: 0xe8e6e0,
  cara: { ancho: .93, mandibula: .8, nariz: 1.15, ceja: .9, pomulo: 1.0, menton: 1.2 } };
export const crear = (THREE, extra = {}) => crearHumano(THREE, { ...CFG, ...extra });
