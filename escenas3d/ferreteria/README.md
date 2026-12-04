# Ferretería de barrio (Temperley)

`makeFerreteria()` → `{ group, refs, update(t, st) }`. Hecha en código, sin assets externos.

- Estanterías de madera hasta el techo con cajoncitos rotulados a mano, mangueras y cadenas colgando, latas de pintura apiladas.
- Mostrador gastado con balanza de clavos (`refs.platC`), cuaderno de pedidos y caja registradora (`refs.caja`).
- Cajoncito protagonista `refs.cajon` (se desliza 0,36 m por su riel).
- Banco de pruebas con canilla (`refs.canilla`, `refs.agua`, `refs.palC`).
- Persiana metálica levantada, cartel de chapa «FERRETERÍA», vereda, casas y árboles.
- Luz de mediodía con haces y polvo o aserrín que solo brilla dentro del rayo.
- `st`: `frio` (0–1 enfría la luz), `sol`, `polvo`, `haz`, `campanaT`, `cajon`, `reflejos`.
- Colisiones: `refs.obst` (cajas AABB) y `planPath(a, b, margen)` (A* sobre una grilla de 5 cm del piso, suavizado Chaikin).
- Exporta además `makeTornillo`, `makeTaladro`, `makeCanilla`, `metalRayado`, `SUN_DIR`.
- Usada en pruebas/simulacro-05.
