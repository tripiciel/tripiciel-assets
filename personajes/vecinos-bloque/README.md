# Personaje de bloques: vecinos-bloque

- `modelo.js`: modelo Three.js r160, depende de `../_base/voxel.js`. Uso: `const P = crear(THREE)` (vecinos: `crear(THREE, semilla, {bolsas:true, pelo:"largo"})`), luego `posar(P, POSES.x(t), t)`.
- Hecho para pruebas/simulacro-04 (panadería de José Mármol). Escala recomendada: 0,82/16 (1,64 m) para que la cabeza no llene los planos cerrados.
