# tienda-ropa

Tienda de ropa de barrio (Lomas de Zamora, tarde) para three.js r160.

- `tienda-ropa.js` exporta `loadTienda`, `makeTiendaRopa`, `makePrenda`, `prendaGeo`, `telaMat`, `makePilaDoblada` y `SUN_DIR`.
- Contenido: puerta de vidrio abierta (hueco x −0,6..0,9) con obstáculo propio, percheros, mesa1 (−0,65, −1,0), mesa2, probadores con cortina, espejo Reflector, vidriera con estado amontonado→ordenado (`st.orden`) y spots, vereda con colectivo, haces de sol, polvo y luces #1786B4.
- Devuelve obstáculos para el A* (`planPath` de escenas3d/ferreteria).
- Texturas: ambientcg-WoodFloor041 y ambientcg-Fabric030 (CC0).
