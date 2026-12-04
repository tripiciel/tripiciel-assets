# Panadería de barrio (escena 3D reutilizable)

`panaderia.js` (Three.js r160). `makePanaderia(THREE, opts)` devuelve el grupo y referencias: horno con puertas y luz interna, mesa enharinada con masa/bollos/palote, vitrina de vidrio con reflejo, mostrador, caja, puerta con campanita, lámparas cálidas, exterior de vereda con árboles y farol, cielo.

- `update(t, st)`: `dia` (0 madrugada azul → 1 día), `tarde`, `horno`, `puertaHorno`, `puerta`, `campanaT`, `reloj`, `reflejos{piso,vitrina,vitrinaTop}`, `lamp`, `key`.
- Utilidades: `makeReflejo` (reflector con Fresnel/alpha), `makeMedialuna`, `makeBandeja`, `makeFactura`, `makeTorta`, `makePan`, `harinaTex`, `MEDIALUNA_MAT`, `medialunaGeo(seed, mordida)`.
- Texturas: procedurales + las CC0 ya presentes en `escenas3d/assets/` (ambientCG). Sin descargas nuevas.
- Usada en: `pruebas/simulacro-04`.
