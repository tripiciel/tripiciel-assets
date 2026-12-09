# Barbería · video de prueba "El mejor corte según tu tipo de rostro" · notas

Video de prueba gratis para un cliente. No lleva marca de la agencia y no va a ninguna cola de publicación.

## Entregables
| Archivo | Estado |
|---|---|
| reel.mp4 | 1080x1920, 30 fps, 47,50 s, H.264 dos pasadas a 6 Mbps, AAC 256k 48 kHz, +faststart (36,9 MB) |
| portada.jpg | las 6 cabezas en semicírculo con sus contornos, título «¿QUÉ CORTE TE QUEDA SEGÚN TU CARA?» |
| caption.txt | texto pedido, literal |
| guion.md | texto locutado y tabla de bloques |
| voz.mp3 / voz-recortada.wav | voz es-MX-JorgeNeural a +15 % |
| CREDITOS.md | sonidos y música hechos en código |
| personajes-humanos/cabezas-rostro/cabeza.js | cabeza reutilizable por tipo de rostro |

## Voz
- Edge TTS, es-MX-JorgeNeural, rate +15 %, texto exacto del pedido.
- Recorte: silencedetect −30 dB / 0,12 s, máximo 0,08 s entre palabras y 0,12 s entre frases, fundido de 10 ms, sin atempo extra.
- Voz recortada: 46,98 s. Ningún silencio de más de 0,15 s.

## QC técnico
- Duración 47,50 s (ffprobe), dentro de 45–55 s.
- −14,0 LUFS integrados, pico verdadero −1,4 dBFS.
- Música 18 dB bajo la voz (−34,4 contra −16,4 LUFS), con ducking; ganancia de la voz estática.
- audio_check: sin tonos sostenidos, sin energía estacionaria por encima de 6 kHz, sin clics en el arranque ni en los 39 cortes de voz.
- Ping de 0,27 s con caída; zumbido de máquina de 0,32 s. Sin pitidos.
- Render 3D: 175 s, más la codificación.

## Control de superposición (cuadro por cuadro)
- 0 fallas en 1425 cuadros: interfaz contra caras, interfaz contra interfaz, zona y 200–1620 y choques entre bustos.
- Excepciones a propósito: la insignia «1» pegada al botón de comentar, y las tarjetas del contraste mientras entran desde abajo.

## Revisión visual
- 95 fotogramas (uno cada 0,5 s) en hojas de contacto, más primeros planos de las 6 caras.
- Subtítulos legibles, ninguna cara tapada, tabla resumen completa y legible durante 1,85 s.
- Búsqueda de palabras: 0 apariciones de IA, Parte ni nombres o marca de la agencia.

## Puntos débiles
- Las cabezas se ven como figuras de arcilla en 3D estilizado: piel pareja, nariz marcada, labios poco definidos, ojos sin pestañas.
- Los cortes con textura (corazón y diamante) parecen gorros tejidos; el flequillo de la cara alargada parece un casco.
- El contorno cobre va un cuadro atrasado respecto de la cámara en el reel (corregido en el código y en la portada, sin volver a renderizar el reel).
- Las miniaturas de la tabla y la fila del bloque 4 son chicas.

## Desvíos
- No se encontró en los archivos el análisis del reel de referencia de perfumes; se siguió la descripción del pedido.
- La voz marca los tiempos: el gancho dura 4,72 s en vez de 6 y los bloques por rostro van de 3,2 a 4,3 s.
- La «frente destacada» del contraste es una flecha roja hacia la frente, para no tapar la cara.
