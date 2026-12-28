// Todas las respuestas en una sola página HTML que se vale por sí misma.
// Es lo que se lee seguido, lo que se imprime en A5 y también el archivo que se
// manda: lleva dentro la voz, las fotos y los datos para volver a abrirlo.

import { COLORES, ROSA, ROJO, FUENTES, dibujarPortada, urlEstampado } from './etiquetas.js';
import { contestada, vacia } from './almacen.js';
import { aDataURL, deDataURL, minutos } from './medios.js';

const WEB = 'https://bystreetgfx-boop.github.io/rebobina/';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const parrafos = (t) => t.trim().split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('');
const lineas = (n) => `<div class="lineas" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`;

let letras = null;
async function fuentesDentro() {
  letras ??= (async () => {
    const css = await (await fetch(FUENTES)).text();
    const latinas = [...css.matchAll(/\/\* latin \*\/\s*(@font-face\s*\{[^}]*\})/g)].map((m) => m[1]);
    const listas = await Promise.all(latinas.map(async (b) => {
      const url = /url\((https:[^)]+)\)/.exec(b)[1];
      return b.replace(url, await aDataURL(await (await fetch(url)).blob()));
    }));
    if (!listas.length) throw new Error('sin letras');
    return `<style>${listas.join('\n')}</style>`;
  })();
  try { return await letras; } catch { letras = null; return `<link rel="stylesheet" href="${FUENTES}">`; } // sin conexión se enlazan
}

const CSS = `
:root{--tinta:#1b1a1f;--rojo:${ROJO};--granate:#5e0d20;--boli:#1f3aa8}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:${ROSA};color:var(--tinta);font:400 11.5pt/1.55 Figtree,system-ui,sans-serif}
h2,h3{margin:0;font-family:"Bricolage Grotesque",system-ui,sans-serif;font-weight:800;letter-spacing:-.02em;line-height:1.08;text-wrap:balance}
p{margin:0 0 .7em;overflow-wrap:anywhere}
.todo{max-width:148mm;margin:0 auto;background:#fff}
.portada img{display:block;width:100%}
.dedica{padding:26mm 16mm;font:400 15pt/1.5 Kalam,cursive;color:var(--boli)}.dedica .firma{font-weight:700;font-size:18pt;margin-top:.8em}
.carta{border-top:3mm solid var(--rojo)}
.carta .dibujo{height:52mm;background-size:cover;background-position:center}
.carta .num{padding:9mm 14mm 0;margin:0;font-weight:700;color:var(--granate)}
.carta h2{padding:1mm 14mm 0;font-size:27pt}
.carta .intro{padding:4mm 14mm 9mm;margin:0;font:400 14pt/1.45 Kalam,cursive;color:var(--boli)}
.preg{padding:7mm 14mm 3mm}
.preg h3{font-size:15pt;margin-bottom:.45em;break-after:avoid}
.pista{color:var(--granate);font-size:10pt;margin-bottom:.9em;break-after:avoid}
figure{margin:4mm 0;break-inside:avoid}figure img{display:block;max-width:100%;max-height:120mm;margin:auto}
dl{margin:0}dl div{break-inside:avoid;margin-bottom:.8em}dt{font-weight:700;font-size:10pt;color:var(--granate)}dd{margin:0;font-size:12.5pt}
.aparte{color:var(--granate)}audio{width:100%;margin:.4em 0}.soloimp{display:none}
.lineas i{display:block;height:8.4mm;border-bottom:.25mm solid #cbb2ba}
.hueco{height:100mm;border:.4mm dashed #a5717f;margin-bottom:5mm}
.vacio{padding:20mm 14mm}
.arriba{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:14px;background:var(--rojo)}
.arriba a,.arriba button{border:0;border-radius:8px 8px 5px 5px;padding:13px 18px;background:#f4eee2;color:var(--tinta);box-shadow:0 5px 0 #a89a84;font:700 16px Figtree,system-ui,sans-serif;text-decoration:none;cursor:pointer}
@media(max-width:600px){body{font-size:18px}.preg,.vacio{padding-left:22px;padding-right:22px}.preg h3{font-size:24px}.pista,dt{font-size:16px}dd{font-size:19px}.dedica{padding:44px 22px;font-size:22px}.dedica .firma{font-size:26px}.carta .num{padding:26px 22px 0}.carta h2{padding:2px 22px 0;font-size:36px}.carta .intro{padding:12px 22px 26px;font-size:21px}.carta .dibujo{height:38vw}}
@page{size:A5;margin:15mm 14mm 17mm;@bottom-center{content:counter(page);font:700 9pt Figtree,sans-serif;color:#5e0d20}}
@page plena{margin:0;@bottom-center{content:none}}
@media print{
body,.todo{background:none}.todo{max-width:none}.arriba,audio{display:none!important}.soloimp{display:block}h2,h3,.pista{break-inside:avoid}p{orphans:3;widows:3}.preg:has(figure),.preg:has(dl){break-inside:avoid}
.portada{page:plena;break-after:page;height:209mm;overflow:hidden}.portada img{width:148mm;height:210mm}
.dedica{break-after:page;padding:34mm 4mm 0}
.carta{page:plena;break-before:page;break-after:page;height:209mm;border-top-width:14mm}.carta .dibujo{height:96mm}
.preg{padding:0 0 9mm}.blanco .preg{break-before:page;padding:0}.carta+.preg{break-before:auto}.vacio{padding:0}}
`;

/**
 * @param todas     { id: t } de todo lo contestado, para que al abrirlo se note si falta algún envío
 * @param enBlanco  con renglones, para escribir a mano
 * @param suelto    archivo para mandar: letras y datos dentro, y botones arriba
 */
export async function componer({ titulo, regalo, cintas, respuestas, todas = {}, enBlanco = false, suelto = false }) {
  const hechas = [], cuerpo = [];
  for (const c of cintas) {
    const bloques = [];
    for (const q of c.preguntas) {
      const r = respuestas.get(q.id);
      if (enBlanco) { bloques.push(preguntaEnBlanco(q)); continue; }
      if (!contestada(r)) continue;
      const fotos = await Promise.all(r.fotos.map(async (f) => `<figure><img data-foto="${esc(f.id)}" src="${await aDataURL(f.blob)}" alt="Foto de la respuesta"></figure>`));
      const audios = await Promise.all(r.audios.map(async (a) => `<audio controls data-audio="${esc(a.id)}" src="${await aDataURL(a.blob)}"></audio>`));
      const campos = q.campos.map((n, i) => [n, r.campos[i]]).filter(([, v]) => v?.trim());
      hechas.push({ id: r.id, texto: r.texto, campos: r.campos, persona: r.persona, t: r.t, fotos: r.fotos.map(({ id }) => ({ id })), audios: r.audios.map(({ id, seg }) => ({ id, seg })) });
      bloques.push(`<section class="preg"><h3>${esc(q.t)}</h3>
${r.persona && !r.texto.trim() ? `<p class="aparte">Esta me la cuenta en persona. Aquí la apunto:</p>${lineas(5)}` : ''}
${fotos.join('')}
${campos.length ? `<dl>${campos.map(([n, v]) => `<div><dt>${esc(n)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
${audios.join('')}${audios.length ? `<p class="aparte soloimp">Contada con su voz (${minutos(r.audios.reduce((s, a) => s + (a.seg || 0), 0))}). Se escucha en la cinta.</p>` : ''}
${r.texto.trim() ? parrafos(r.texto) : ''}
</section>`);
    }
    if (bloques.length) cuerpo.push(`<header class="carta"><div class="dibujo" style="background-image:url(${urlEstampado(c.i, 1200, 560)})"></div><p class="num">Cinta ${c.i + 1}</p><h2>${esc(c.titulo)}</h2><p class="intro">${esc(c.intro)}</p></header>${bloques.join('\n')}`);
  }
  const portada = dibujarPortada(titulo, regalo.f, 1240).toDataURL('image/jpeg', 0.88);
  const datos = JSON.stringify({ v: 1, app: 'rebobina', fecha: new Date().toISOString(), regalo, todas, respuestas: hechas }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(titulo)}</title>
${suelto ? await fuentesDentro() : `<link rel="stylesheet" href="${FUENTES}">`}
<style>${CSS}</style></head>
<body class="${enBlanco ? 'blanco' : ''}">
${suelto ? `<div class="arriba"><a href="${WEB}">Escucharlo en el radiocasete</a><button onclick="print()">Imprimir</button></div>` : ''}
<main class="todo">
<div class="portada"><img src="${portada}" alt="${esc(titulo)}"></div>
<section class="dedica">${parrafos(regalo.d)}<p class="firma">${esc(regalo.f)}</p></section>
${cuerpo.join('\n') || '<p class="vacio">Todavía no hay ninguna respuesta. La primera saldrá aquí.</p>'}
</main>
${enBlanco ? '' : `<script type="application/json" id="datos">${datos}</script>`}
</body></html>`;
}

function preguntaEnBlanco(q) {
  const cab = `<h3>${esc(q.t)}</h3>${q.p ? `<p class="pista">${esc(q.p)}</p>` : ''}`;
  if (q.tipo === 'rapidas') return `<section class="preg">${cab}<dl>${q.campos.map((c) => `<div><dt>${esc(c)}</dt><dd>${lineas(2)}</dd></div>`).join('')}</dl></section>`;
  if (q.tipo === 'foto') return `<section class="preg">${cab}<div class="hueco"></div>${lineas(3)}</section>`;
  return `<section class="preg">${cab}${lineas(15)}</section>`;
}

/** Abre un archivo de cintas. Solo se fía de los datos y de las imágenes y audios incrustados. */
export async function leerCopia(archivo) {
  const doc = new DOMParser().parseFromString(await archivo.text(), 'text/html');
  let d = null;
  try { d = JSON.parse(doc.getElementById('datos')?.textContent); } catch { /* no es de aquí */ }
  if (d?.app !== 'rebobina' || !Array.isArray(d.respuestas)) throw new Error(`«${archivo.name}» no es una cinta de tu madre. El archivo bueno se llama «cintas-de-mama-…» y acaba en .html.`);
  const media = (tipo, id) => deDataURL([...doc.querySelectorAll(`[data-${tipo}]`)].find((e) => e.dataset[tipo] === id)?.getAttribute('src'));
  const respuestas = d.respuestas.map((r) => ({
    ...vacia(String(r.id)),
    texto: String(r.texto || ''),
    campos: Object.fromEntries(Object.entries(r.campos || {}).map(([k, v]) => [k, String(v)])),
    persona: !!r.persona,
    t: Number(r.t) || 0,
    fotos: (r.fotos || []).map((f) => ({ id: String(f.id), blob: media('foto', f.id) })).filter((f) => f.blob),
    audios: (r.audios || []).map((a) => ({ id: String(a.id), seg: Number(a.seg) || 0, blob: media('audio', a.id) })).filter((a) => a.blob),
  }));
  const regalo = d.regalo && typeof d.regalo === 'object' ? { f: String(d.regalo.f || '').slice(0, 60), d: String(d.regalo.d || '').slice(0, 500) } : null;
  const todas = Object.fromEntries(Object.entries(d.todas || {}).map(([k, v]) => [k, Number(v) || 0]));
  return { respuestas, regalo, todas };
}
