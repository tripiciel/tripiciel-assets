# personajes-humanos

Humanos procedurales para three.js r160 (sin modelos de terceros).

- `_base/humano.js`: `crearHumano(THREE, cfg)` arma un esqueleto de grupos con cabeza deformada, morphs de labios, parpadeo, pelo con línea de nacimiento recortada y extremidades en cápsula. También exporta `apoyarPies`, `alturaPies`, `POSES` (quieto, caminar, señalar, mirarCelular, doblarRopa, saludar, festejar, tomarPrenda, grabar, manosCaja), `mezclar` y `sumar`.
- `sofia/`, `maciel/` (barba, buzo navy con monograma TL), `tripicchio/` (anteojos, pelo ondulado, buzo navy con TL), `clientes/` (5 clientes variados).
- Uso de referencia: pruebas/simulacro-06/_work/scene.js.
- Limitación: todavía se leen como CG estilizado, no fotorrealistas.
