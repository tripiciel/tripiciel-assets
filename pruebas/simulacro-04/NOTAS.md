# Simulacro 04 · «Esta es Carla» (Minecraft + realismo) · notas

Prueba interna, fuera de la cola de publicación. Historia de ejemplo: Carla, la panadería y todas las cifras son inventadas y van marcadas como ejemplo.

## Entregables
- `reel.mp4`: 1080x1920, 30 fps, 47,70 s, H.264 en dos pasadas a unos 6,3 Mbps, AAC 256k a 48 kHz, +faststart.
- `portada.jpg`: Carla con la bandeja humeante, la luz del horno de frente, un contraluz violeta y el título «NADIE COMPRABA SUS MEDIALUNAS».
- `caption.txt`: el texto exacto del pedido.
- `guion.md`: texto dicho, tabla de planos y filtro de 3 preguntas.
- `voz-recortada.wav`: −14,1 LUFS, pico −1,0 dBFS (de `voz-recortada-sin-normalizar.wav`).
- Reutilizables:
  - `personajes/carla`, `personajes/abuelo-carla` y `personajes/vecinos-bloque`, cada uno con su README;
  - `escenas3d/panaderia` (panaderia.js + README).
- Fila nueva en `GANCHOS.md`.

## QC técnico del reel.mp4
- Decodificación completa: 0 errores.
- Audio: −14,0 LUFS integrados, true peak −1,3 dBFS. La música queda 18 dB bajo la voz (RMS).
- Dos pasadas con los mismos ajustes y `-fastfirstpass 0`: no aparece el aviso «slice=P / 2pass B».
- `audio_check.py` con los cortes del 04:
  - 1) sin tonos sostenidos de más de 1 s;
  - 2) sin energía estacionaria por encima de 6 kHz;
  - 3) sin clics en los 11 cortes.
- Sonidos: solo cortos y con caída (puerta del horno, bocanadas, golpes de masa, bandeja al tacho, pops, golpes secos, campanita, crujido, ticks del contador, dos notificaciones suaves, festejo corto, tecleo). Sin whooshes, sin pitidos, sin colchón de ruido.

## Voz
- La voz es la de voz.mp3, transcrita con WhisperX y con los silencios recortados: 37 cortes, ningún silencio de más de 0,15 s, 47,69 s en total.
- Correcciones de la transcripción:
  - Tripiquio → Tripicchio;
  - guión → guion;
  - «¿Crees» → «¿Querés» (supuesto);
  - Comenta → Comentá;
  - «Media luna» → MEDIALUNA;
  - 8.000 y 61.000 conservan el punto.

## Planos (s)
0–3,37 horno (libre) · 3,37–10,0 Polaroid + píldoras (3.ª) · 10,0–12,33 amasado (1.ª) · 12,33–13,93 tacho 18:00 (3.ª) · 13,93–17,36 celular «30 vistas» + «0 MENSAJES» (libre) · 17,36–20,50 vecino + globo + sello (3.ª) · 20,50–24,23 campanita (libre) · 24,23–30,30 grabación + GANCHO/GUION/EDICIÓN (3.ª) · 30,30–33,62 celular REC + macro del mordisco (1.ª) · 33,62–39,89 contador + notificaciones, amanece (libre) · 39,89–42,52 fila + AGOTADO (3.ª) · 42,52–47,70 cierre MEDIALUNA.

## Cuadros revisados a tamaño completo
- Del reel.mp4 final: 1,5 · 2,7 · 3,6 · 5,9 · 7,1 · 8,2 · 9,5 · 10,4 · 12,9 · 14,6 · 15,5 · 16,9 · 18,2 · 19,0 · 22,5 · 26,0 · 28,6 · 29,4 · 30,2 · 30,7 · 31,5 · 32,6 · 34,0 · 35 · 37 · 39 · 40,6 · 42,3 · 44,0 · 46,5 · 47,4 s.
- La revisión cubre la tarjeta de cierre, el contador, las notificaciones, cada momento de píldoras, los planos en primera persona y los sellos.
- El globo del vecino quedaba tapado por el marco de la vidriera: se corrigió (se dibuja encima) y el tramo 17,2–20,6 s se volvió a renderizar.
- Las píldoras, los sellos y el contador quedan dentro de y 200–1620. Excepción: el reloj «7:12» del celular en 8a toca el borde superior. Es parte de la pantalla, no un gráfico con información.

## Control de palabras
grep (palabra completa, sin distinguir mayúsculas) de IA / inteligencia artificial / voz sintética / herramientas automáticas / Parte en caption, guion, escena, HTML, personajes y escena reutilizable: 0 resultados. Todas las cifras llevan «(ejemplo)». Los subtítulos son las palabras dichas.

## Assets (CC0, sin cuentas)
No se descargó nada nuevo: se reusaron las texturas ambientCG CC0 que ya estaban en `escenas3d/assets/`, más texturas procedurales. Los personajes son vóxeles hechos en código. Sin Mixamo.

## Render
- Three.js r160 headless con Playwright, en tandas de 180 cuadros, puerto 9084, 2 subsamples para el motion blur.
- 1431 cuadros en 784 s (13 min 4 s), más unos 30 s de la corrección del plano 5.

## 03 vs 04
Qué mejoró:
- Cabezas más chicas en los planos cerrados; ninguna cámara apoyada sobre una cabeza.
- Brazos en primera persona más finos.
- Pantallas de celular legibles: notificaciones y REC nítidos.
- Reflejos reales en el piso y en el vidrio de la vitrina.
- Calle con árboles, farol y fachadas con ventanas, menos geométrica.
- Globo de diálogo y sellos extruidos.
- Codificación sin el aviso de 2pass.
- Luz de madrugada fría afuera contra el horno cálido adentro, y amanecer en 8a.

Qué todavía se ve a render:
- Los cuerpos de bloque grandes en primer plano (Maciel en 6b y en la fila de 8b).
- El bloom fuerte del horno y de la vitrina (8b, 4).
- El vapor en capas.
- «30 vistas (ejemplo)» en el celular de 4 se lee tenue: la palabra «ejemplo» casi no se ve.
- En 7 la pantalla del celular que graba se confunde con el fondo, porque muestra la misma escena.

## Desvíos
- Voseo y voz de ElevenLabs: BLOQUE-BASE pide es-MX-JorgeNeural sin voseo, pero se usó la voz.mp3 entregada.
- −14 LUFS, como pide el brief, contra los −17 a −15 de BLOQUE-BASE.
- Portada con texto, como pide el brief.
- «¿Crees» → «¿Querés»: corrección supuesta, Whisper escuchó «Crees».
- No se descargaron assets nuevos.
- Duración: 47,7 s.
