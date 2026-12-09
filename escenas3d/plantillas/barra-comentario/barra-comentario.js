// Barra de comentario (ver barra-comentario.css). Markup:
//   <div id="post"><div id="cm">Comentarios</div><div id="bar"><div id="av"></div><div id="typ"></div><div id="pub">Publicar</div></div></div>
// barraComentario(t, {palabra:'LOCAL', t0: inicio del tipeo (s), paso: s por letra, placeholder})
// Antes de t0: placeholder gris. Durante: letras + cursor y «Publicar» activo. Después: el comentario publicado arriba.
export function barraComentario(t, { palabra, t0, paso = .09, placeholder = 'Agregá un comentario…' }) {
  const $ = id => document.getElementById(id); const tp = t0 + palabra.length * paso + .12; const pub = t >= tp;
  const n = pub ? 0 : Math.max(0, Math.min(palabra.length, Math.floor((t - t0) / paso) + 1));
  $('typ').innerHTML = pub ? '' : n > 0 && t >= t0 ? palabra.slice(0, n) + (Math.floor(t * 3) % 2 ? '<span class="car">|</span>' : '') : `<span class="ph">${placeholder}</span>`;
  $('pub').classList.toggle('on', n > 0 && t >= t0 && !pub);
  $('cm').innerHTML = pub ? `Comentarios<div style="margin-top:30px;display:flex;align-items:center;gap:22px"><span style="width:70px;height:70px;border-radius:50%;background:#1786B4;display:inline-block"></span><span style="font:900 60px Inter">${palabra}</span></div>` : 'Comentarios';
}
