# barra-comentario

Cierre de los reels de Tripiciel: tarjeta «Comentarios» con la barra de comentario estilo Instagram que tipea la palabra clave.

- `barra-comentario.css`: avatar, campo y «Publicar» en una fila flex con `align-items:center`, todo centrado en la vertical del campo.
- `barra-comentario.js`: `barraComentario(t, {palabra, t0})` actualiza placeholder → tipeo con cursor → publicado.
- Markup: `<div id="post"><div id="cm">Comentarios</div><div id="bar"><div id="av"></div><div id="typ"></div><div id="pub">Publicar</div></div></div>`

Corrige el error que venía copiándose de reel en reel (simulacros 01–05, semana-01): el texto y el botón estaban posicionados con `top:0` y `line-height` a mano, y quedaban más arriba que el centro del campo.
Los reels ya publicados no se tocaron; a partir del simulacro 06 se usa este componente.
