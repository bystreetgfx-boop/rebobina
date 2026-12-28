// La página de la hija: personaliza y manda el enlace, y abre lo que le llega.

import { FIRMA, DEDICATORIA, codificar } from './config.js';
import { preguntas } from './preguntas.js';
import { cargarLetras, dibujarCinta } from './etiquetas.js';
import { cargar, fusionar, contestada, leerAjuste, ponerAjuste } from './almacen.js';
import { leerCopia } from './lectura.js';

const SITIO = 'recibido';
const $ = (s) => document.querySelector(s);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/* ---------- 1. mandárselo ---------- */
const mio = leerAjuste('hija', 'regalo') || { f: FIRMA, d: DEDICATORIA };
const dedicatoria = $('#dedicatoria'), firma = $('#firma');
dedicatoria.value = mio.d; firma.value = mio.f;
function enlace(extra = '') {
  const r = { f: firma.value.trim() || FIRMA, d: dedicatoria.value.trim() || DEDICATORIA };
  const suyo = r.f !== FIRMA || r.d !== DEDICATORIA;
  return new URL('cinta/' + extra + (suyo ? '#para=' + codificar(r) : ''), location.href.split(/[?#]/)[0]).href;
}
const alDia = () => { ponerAjuste('hija', 'regalo', { f: firma.value, d: dedicatoria.value }); $('#ver').href = enlace('?regalo'); };
[dedicatoria, firma].forEach((x) => x.addEventListener('input', alDia));
alDia();

$('#mandar').onclick = async () => {
  const url = enlace(), aviso = $('#mandado');
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text: 'Mamá, esto es para ti:', url }); aviso.textContent = 'Enviado. Ahora, a esperar.'; return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); aviso.textContent = 'Enlace copiado. Pégaselo en WhatsApp.'; } catch {
    aviso.textContent = 'Copia este enlace y mándaselo: ';
    const a = document.createElement('a'); a.href = a.textContent = url; a.style.overflowWrap = 'anywhere'; aviso.append(a);
  }
};

/* ---------- 2. escucharla ---------- */
const estado = $('#estado');
async function contar() {
  const hechas = [...(await cargar(SITIO)).values()].filter(contestada), oidas = leerAjuste(SITIO, 'oidas') || {};
  const nuevas = hechas.filter((r) => oidas[r.id] !== r.t).length;
  $('#llegadas').hidden = !hechas.length;
  $('#cuenta').textContent = `Ha contestado ${hechas.length} de ${preguntas.length} preguntas.${nuevas ? ` Tienes ${nuevas} sin escuchar.` : ''}`;
}
async function abrir(archivos) {
  if (!archivos.length) return;
  estado.textContent = 'Abriendo…';
  const ids = new Set(preguntas.map((q) => q.id));
  let n = 0, mal = '', todas = {};
  for (const a of archivos) {
    try {
      const x = await leerCopia(a), mapa = await cargar(SITIO);
      n += (await fusionar(SITIO, mapa, x.respuestas.filter((r) => ids.has(r.id)))).length;
      Object.assign(todas, x.todas);
      if (x.regalo) ponerAjuste(SITIO, 'regalo', x.regalo);
    } catch (e) {
      console.error(e);
      mal = e.name === 'QuotaExceededError' ? 'No queda sitio en este aparato para guardar las cintas.' : e.message;
    }
  }
  await contar();
  // El archivo dice todo lo que ella ha contestado: si aquí no está, es que falta algún envío.
  const mapa = await cargar(SITIO), faltan = Object.keys(todas).filter((id) => ids.has(id) && !mapa.has(id)).length;
  estado.textContent = [
    n ? `${plural(n, 'respuesta nueva', 'respuestas nuevas')}.` : mal ? '' : 'Eso ya lo tenías: no trae nada nuevo.',
    faltan ? `Hay ${plural(faltan, 'respuesta', 'respuestas')} de otro envío que no has abierto. Abre también ese archivo o dile que toque «Mandar» y «No me ha llegado».` : '', mal,
  ].filter(Boolean).join(' ');
  if (n && !faltan && !mal) location.href = 'cinta/?leer'; // todo en orden: directa a escuchar
}
$('#archivo').onchange = (e) => { const a = [...e.target.files]; e.target.value = ''; abrir(a); };
addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('encima'); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('encima'); });
addEventListener('drop', (e) => { e.preventDefault(); document.body.classList.remove('encima'); abrir([...e.dataTransfer.files]); });
addEventListener('pageshow', (e) => { if (e.persisted) contar(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
contar().catch(() => { estado.textContent = 'Este navegador no deja guardar (¿ventana de incógnito?). Abre la página en una ventana normal.'; });
await cargarLetras();
$('#cinta').getContext('2d').drawImage(dibujarCinta('Para mamá', -1, 1000, true), 0, 0);
