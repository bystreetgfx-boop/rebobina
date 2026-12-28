// Lo que ve la madre (y, con ?leer, lo que oye la hija).

import { TITULO, FIRMA, DEDICATORIA, descodificar } from './config.js';
import { cintas, preguntas } from './preguntas.js';
import { urlCinta } from './etiquetas.js';
import { urlPegatina } from './pegatinas.js';
import { cargar, guardar, fusionar, contestada, vacia, apuntarBorrador, leerAjuste, ponerAjuste } from './almacen.js';
import { componer, leerCopia, esc } from './lectura.js';
import { dictar, grabar, prepararFoto, hayDictado, hayGrabadora, minutos } from './medios.js';
import { crearLector } from './lector.js';

const leyendo = new URLSearchParams(location.search).has('leer');
const sitio = leyendo ? 'recibido' : 'mama'; // lo recibido se guarda aparte de lo escrito en este aparato
const porId = new Map(preguntas.map((q) => [q.id, q]));

const $ = (s, d = document) => d.querySelector(s);
const hoja = $('#hoja'), aviso = $('#aviso');
let respuestas = new Map();
let escena = null;
let cerrarVista = null; // guarda y para el micrófono al salir de una pregunta
let sinGuardar = false;
let ultimaGrabacion = null; // promesa: se cumple cuando la voz ya está guardada

const de = (id) => respuestas.get(id) || vacia(id);
const hecha = (q) => contestada(respuestas.get(q.id));
const cuantas = (c) => c.preguntas.filter(hecha).length;
const total = () => preguntas.filter(hecha).length;
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const ir = (h) => { if (location.hash === '#' + h) mostrar(); else location.hash = h; };
const regalo = () => leerAjuste(sitio, 'regalo') || { f: FIRMA, d: DEDICATORIA };
const pideCalma = matchMedia('(prefers-reduced-motion: reduce)').matches;
let quieto = pideCalma && !leerAjuste('todos', 'animado');

/* ---------- las teclas de abajo ---------- */
const RELLENO = {
  play: '<path d="M7 4.5v15l12.5-7.5z"/>', atras: '<path d="M12 5v14L2.5 12zM21.5 5v14L12 12z"/>', sigue: '<path d="M2.5 5v14L12 12zM12 5v14l9.5-7z"/>',
  rec: '<circle cx="12" cy="12" r="8"/>', stop: '<path d="M5.5 5.5h13v13h-13z"/>', pausa: '<path d="M6 5h4.2v14H6zM13.800 5H18v14h-4.200z"/>',
  mandar: '<path d="M2.500 3.500 22 12 2.500 20.500 5.500 13.200 14 12 5.500 10.800z"/>',
};
const pinta = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${RELLENO[n]}</svg>`;
const tecla = ({ ico, txt, a, id, clase = '', off }) => `<button class="tecla ${clase}" ${a ? `data-ir="${a}"` : ''} ${id ? `id="${id}"` : ''} ${off ? 'disabled' : ''}>${ico ? pinta(ico) : ''}<span>${txt}</span></button>`;
const teclas = (...t) => `<nav class="teclas">${t.filter(Boolean).map((x, _, l) => tecla(l.length === 1 ? { ...x, clase: 'sola ' + (x.clase || '') } : x)).join('')}</nav>`;
const TRAZO = {
  foto: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4Z"/><circle cx="12" cy="13" r="3.400"/>',
  letras: '<path d="M4 6h16M4 11h16M4 16h9"/>',
};
const trazo = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${TRAZO[n]}</svg>`;

/* ---------- avisos ---------- */
let relojAviso;
function avisar(texto, seg = 5) {
  ($('dialog[open]') || document.body).append(aviso);
  aviso.textContent = texto;
  aviso.classList.add('ver');
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => aviso.classList.remove('ver'), seg * 1000);
}

/* ---------- guardar ---------- */
async function salvar(r) {
  r.t = Date.now();
  respuestas.set(r.id, r);
  try {
    await guardar(sitio, r);
    sinGuardar = false;
    return true;
  } catch (e) {
    console.error(e);
    sinGuardar = true;
    avisar('Este navegador no está dejando guardar. Toca Mandar, arriba, antes de cerrar la página.', 12);
    return false;
  }
}
function pegar(id) {
  const q = porId.get(id), puesta = hecha(q);
  escena?.pegatina(q.n, puesta);
  rotularBarra();
  if (puesta && !leerAjuste(sitio, 'primera')) {
    ponerAjuste(sitio, 'primera', true);
    avisar('Primera pegatina. Cada respuesta deja una en la pared.', 6);
  }
}
addEventListener('beforeunload', (e) => { if (sinGuardar) e.preventDefault(); });
const rotularBarra = () => { $('[data-ir="mandar"]').hidden = leyendo || !total(); }; // solo cuando ya hay algo que mandar

function pintar(nombre, html, abajo = '') {
  document.body.dataset.vista = nombre;
  hoja.innerHTML = `<div class="cuerpo">${html}</div>${abajo}`;
  scrollTo(0, 0);
  rotularBarra();
  $('h1', hoja)?.focus({ preventScroll: true });
}

/* ---------- vistas ---------- */
let puesta = false;
function verRegalo() {
  puesta = false;
  pintar('regalo', `
    <h1 tabindex="-1">Una cinta para ti</h1>
    <p class="etiqueta">De: ${esc(regalo().f.replace(/^Tu /, 'tu '))}</p>`,
  teclas({ id: 'poner', ico: 'play', txt: 'Poner la cinta' }));
  rotularMovimiento();
  escena?.regalo();
  $('#poner').onclick = ponerRegalo;
}
async function ponerRegalo() {
  if (puesta) return;
  puesta = true;
  $('#poner').disabled = true;
  hoja.classList.add('fuera');
  ponerAjuste(sitio, 'abierto', true);
  await Promise.race([escena?.ponerRegalo(), new Promise((ok) => setTimeout(ok, 3200))]);
  hoja.classList.remove('fuera');
  ir('dedicatoria');
}

function verDedicatoria() {
  const r = regalo();
  pintar('dedicatoria', `
    <h1 tabindex="-1">${esc(TITULO)}</h1>
    <div class="mano">${r.d.split(/\n+/).filter((p) => p.trim()).map((p) => `<p>${esc(p)}</p>`).join('')}<p class="firma">${esc(r.f)}</p></div>`,
  teclas({ a: `cinta/${cintas[0].id}`, ico: 'play', txt: 'Empezar' }));
  escena?.ponerRegalo(true);
}

function verVuelta() {
  const n = total(), ultima = porId.get(leerAjuste(sitio, 'ultima')) || preguntas[0];
  pintar('vuelta', `
    <h1 tabindex="-1">Hola otra vez</h1>
    <p>${n ? `Llevas ${plural(n, 'respuesta', 'respuestas')}. ` : ''}Te quedaste en esta pregunta:</p>
    <p class="cita">${esc(ultima.t)}</p>`,
  teclas({ a: ultima.id, ico: 'play', txt: 'Seguir' }));
  escena?.enMano(ultima.cap);
}

const listaPreguntas = (lista, c) => `<ul class="preguntas" style="--peg:url(${urlPegatina(c.i)})">${lista.map((q) => `<li><button data-ir="${q.id}"><i class="${hecha(q) ? 'puesta' : ''}"></i><span>${esc(q.t)}</span></button></li>`).join('')}</ul>`;

function verCinta(c) {
  const n = cuantas(c), lista = leyendo ? c.preguntas.filter(hecha) : c.preguntas;
  const sig = leyendo ? lector.primera(lista) : c.preguntas.find((q) => !hecha(q)) || c.preguntas[0];
  pintar('cinta', `
    <p class="donde">Cinta ${c.i + 1} de ${cintas.length}</p>
    <h1 tabindex="-1">${esc(c.titulo)}</h1>
    <p>${esc(c.intro)}</p>
    ${!leyendo && !total() ? `<p class="pista">Sale una pregunta cada vez. ${hayGrabadora ? 'Tocas Grabar y me lo cuentas, o lo escribes.' : 'Me lo escribes.'} Se guarda solo, y la que no quieras contestar la pasas.</p>` : ''}
    ${sig ? '' : '<p class="pista">Esta cinta está en blanco todavía.</p>'}
    ${total() && lista.length ? `<details class="mas"><summary>Elegir una pregunta</summary>${listaPreguntas(lista, c)}</details>` : ''}`,
  teclas(sig ? { a: sig.id, ico: 'play', txt: leyendo ? 'Escuchar esta cinta' : n ? 'Seguir' : 'Darle al play' } : { a: 'cintas', txt: 'Ver las cintas' }));
  escena?.enMano(c.i);
}

function verCintas() {
  pintar('cintas', `
    <h1 tabindex="-1">Las doce cintas</h1>
    <ol class="cintas">${cintas.map((c) => { const n = cuantas(c); return `<li><button data-ir="cinta/${c.id}" ${leyendo && !n ? 'disabled' : ''}><img src="${urlCinta(c.i, c.titulo)}" alt=""><b>${c.i + 1}. ${esc(c.titulo)}</b><small>${n} de ${c.preguntas.length}</small></button></li>`; }).join('')}</ol>
    <button class="boton" data-abrir="leer">Leerlo todo seguido o imprimirlo</button>
    ${leyendo ? '' : `<details class="mas"><summary>He cambiado de móvil o se me ha borrado</summary>
      <div class="opciones"><p>Pídeme los archivos que me has mandado y ábrelos aquí. Vuelve todo.</p>
      <label class="boton" for="traer">Abrir mis cintas</label><input type="file" id="traer" multiple></div></details>`}`);
  if (!leyendo) $('#traer').onchange = recuperar;
  escena?.todas();
}

/* ---------- mandar ---------- */
const TOPE = 30e6; // Android no comparte archivos de más de 50 MB, y al convertirlo crece un tercio
const pesa = (r) => [...r.fotos, ...r.audios].reduce((s, x) => s + x.blob.size, 2000);
const contestadas = () => preguntas.filter(hecha).map((q) => de(q.id));
const sinMandar = () => { const e = leerAjuste(sitio, 'enviado') || {}; return contestadas().filter((r) => e[r.id] !== r.t); };
const sePuedeCompartir = () => { try { return !!navigator.canShare?.({ files: [new File(['x'], 'cintas.html', { type: 'text/html' })] }); } catch { return false; } };

const TECLA_MANDAR = { id: 'mandar', ico: 'mandar', txt: 'Preparando…', off: true };
const AYUDA = '<div id="ayuda" class="pista" role="status"></div>';

function verMandar() {
  const nuevas = sinMandar();
  if (!nuevas.length) {
    pintar('mandar', `
      <h1 tabindex="-1">Ya me lo has mandado todo</h1>
      <p>Cuando grabes algo más, vuelve aquí y me llega solo lo nuevo.</p>
      <button class="boton" id="otra-vez">No me ha llegado: mandarlo todo otra vez</button>`,
    teclas({ a: 'cintas', txt: 'Ver las cintas' }));
    $('#otra-vez').onclick = () => { ponerAjuste(sitio, 'enviado', {}); verMandar(); };
  } else {
    pintar('mandar', `
      <h1 tabindex="-1">Mándame lo que llevas</h1>
      <p>${nuevas.length === 1 ? 'Va una respuesta' : `Van ${nuevas.length} respuestas`}, con la voz y las fotos. Da igual que esté a medias.</p>${AYUDA}`,
    teclas(TECLA_MANDAR));
    prepararEnvio();
  }
  escena?.pared();
}

function verFin(c) {
  const sig = cintas[c.i + 1];
  if (!cuantas(c)) return location.replace(`#cinta/${sig.id}`); // se la ha saltado entera
  const nuevas = sinMandar().length;
  pintar('fin', `
    <h1 tabindex="-1">Cinta terminada</h1>
    <p>«${esc(c.titulo)}» ya está grabada. ${nuevas ? 'Mándamela y la voy escuchando mientras tú sigues.' : ''}</p>${AYUDA}`,
  teclas(nuevas && TECLA_MANDAR, { a: `cinta/${sig.id}`, ico: 'sigue', txt: 'Siguiente cinta' }));
  escena?.pared();
  escena?.notas();
  if (nuevas) prepararEnvio();
}

function verFinal() {
  if (!total()) return verVuelta();
  const nuevas = sinMandar().length;
  pintar('final', `
    <h1 tabindex="-1">Fin de la última cinta</h1>
    <div class="mano"><p>Gracias por contármelo, mamá. Voy a ponerlas muchas veces.</p><p class="firma">${esc(regalo().f)}</p></div>
    ${nuevas ? `<p>Falta que me ${nuevas === 1 ? 'mandes la última respuesta' : `mandes ${nuevas} respuestas`}.</p>` : ''}${AYUDA}`,
  teclas(nuevas && TECLA_MANDAR, { a: 'cintas', txt: 'Ver las cintas' }));
  escena?.pared();
  escena?.notas();
  if (nuevas) prepararEnvio();
}

async function archivoCintas(lote) {
  const html = await componer({ ...datos(), respuestas: new Map(lote.map((r) => [r.id, r])), todas: Object.fromEntries(contestadas().map((r) => [r.id, r.t])), suelto: true });
  const h = new Date(), f = [h.getFullYear(), h.getMonth() + 1, h.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  return new File([html], `cintas-de-mama-${f}.html`, { type: 'text/html' });
}

// Se monta al entrar en la pantalla: el móvil solo deja compartir justo después del toque.
async function prepararEnvio() {
  const b = $('#mandar'), ayuda = $('#ayuda'), rotulo = $('span', b);
  b.disabled = true;
  try {
    await ultimaGrabacion;
    const compartir = sePuedeCompartir(), nuevas = sinMandar();
    let lote = contestadas();
    if (compartir) { // va lo nuevo, y si pesa mucho, por partes
      lote = [];
      let peso = 0;
      for (const r of nuevas) { peso += pesa(r); if (lote.length && peso > TOPE) break; lote.push(r); }
    }
    const quedan = compartir ? nuevas.length - lote.length : 0;
    const a = await archivoCintas(lote);
    if (!b.isConnected) return;
    rotulo.textContent = quedan ? 'Mandar una parte' : 'Mandar';
    if (compartir && !ayuda.textContent) ayuda.textContent = 'Toca Mandar, elige WhatsApp y búscame.';
    b.onclick = async () => {
      if (!compartir) return descargar(a, ayuda);
      try {
        await navigator.share({ files: [a], title: TITULO });
        const e = leerAjuste(sitio, 'enviado') || {};
        lote.forEach((r) => { e[r.id] = r.t; });
        ponerAjuste(sitio, 'enviado', e);
        if (quedan) { ayuda.textContent = 'Pesaba mucho y va por partes. Toca otra vez para mandar la siguiente.'; rotulo.textContent = 'Preparando…'; prepararEnvio(); }
        else { ayuda.textContent = '¡Mandado!'; b.disabled = true; rotulo.textContent = 'Mandado'; }
      } catch (e) {
        if (e.name === 'AbortError') return; // ha cerrado el menú sin elegir
        console.error(e);
        descargar(await archivoCintas(contestadas()), ayuda);
      }
    };
  } catch (e) {
    console.error(e);
    if (!b.isConnected) return;
    rotulo.textContent = 'Volver a intentarlo';
    b.onclick = () => { rotulo.textContent = 'Preparando…'; prepararEnvio(); };
    ayuda.textContent = 'No he podido prepararlo. Tus respuestas siguen guardadas.';
  }
  b.disabled = false;
}

function descargar(a, ayuda) {
  const u = URL.createObjectURL(a), e = document.createElement('a');
  e.href = u; e.download = a.name; e.click();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  ayuda.innerHTML = `<p>Está en la carpeta Descargas. Ahora:</p><ol><li>Abre WhatsApp o tu correo y búscame.</li><li>Adjunta el archivo <b>${esc(a.name)}</b>.</li></ol>`;
}

async function recuperar(e) {
  const archivos = [...e.target.files];
  e.target.value = '';
  let n = 0;
  try {
    for (const a of archivos) {
      const x = await leerCopia(a);
      const nuevas = await fusionar(sitio, respuestas, x.respuestas.filter((r) => porId.has(r.id)));
      n += nuevas.length;
      nuevas.forEach((r) => pegar(r.id));
    }
    mostrar();
    avisar(n ? `He recuperado ${plural(n, 'respuesta', 'respuestas')}.` : 'Ya lo tenías todo aquí.', 7);
  } catch (err) { console.error(err); avisar(err.message || 'No he podido abrir ese archivo.', 9); }
}

/* ---------- la pregunta ---------- */
function verPregunta(q) {
  const c = cintas[q.cap], guardada = de(q.id);
  const r = { ...guardada, campos: { ...guardada.campos }, fotos: [...guardada.fotos], audios: [...guardada.audios] };
  const ant = preguntas[q.n - 1], sig = preguntas[q.n + 1];
  const irAnt = ant?.cap === q.cap ? ant.id : `cinta/${c.id}`;
  const irSig = !sig ? 'final' : sig.cap === q.cap ? sig.id : `fin/${c.id}`;
  ponerAjuste(sitio, 'ultima', q.id);

  const esFoto = q.tipo === 'foto', rapida = q.tipo === 'rapidas';
  const entrada = '<input type="file" id="foto" accept="image/*" multiple>';
  const opciones = [
    esFoto ? '' : `<label class="opcion" for="foto">${trazo('foto')}<span>Poner una foto</span></label>${entrada}`,
    hayDictado && !rapida ? `<button class="opcion" id="dictar" aria-pressed="false">${trazo('letras')}<span>Hablar y que se escriba solo</span></button>` : '',
    q.tipo === 'larga' ? `<label class="opcion"><input type="checkbox" id="persona" ${r.persona ? 'checked' : ''}><span>Esta te la cuento en persona</span></label>` : '',
  ].join('');
  pintar('pregunta', `
    <p class="donde">${esc(c.titulo)}, ${q.j + 1} de ${c.preguntas.length}</p>
    <h1 id="t" tabindex="-1">${esc(q.t)}</h1>
    ${q.p ? `<p class="pista">${esc(q.p)}</p>` : ''}
    <div id="audios" class="audios"></div>
    <div id="fotos" class="fotos"></div>
    ${esFoto ? `<label class="subir" for="foto">${trazo('foto')}<span>Elegir o hacer una foto</span></label>${entrada}` : ''}
    ${rapida ? `<div class="campos">${q.campos.map((n, i) => `<label>${esc(n)}<input data-campo="${i}" value="${esc(r.campos[i] || '')}" autocomplete="off"></label>`).join('')}</div>`
      : `<textarea id="texto" aria-labelledby="t" rows="${esFoto ? 2 : 3}" placeholder="${esFoto ? 'Quién sale, dónde era…' : hayGrabadora ? 'Si prefieres escribirlo, aquí' : 'Escribe aquí'}">${esc(r.texto)}</textarea>`}
    <p id="estado" role="status"></p>
    ${opciones ? `<details class="mas" ${r.persona || c.id === 'malas' ? 'open' : ''}><summary>Más formas de contestar</summary><div class="opciones">${opciones}</div></details>` : ''}`,
  teclas({ a: irAnt, ico: 'atras', txt: 'Atrás' }, hayGrabadora && { id: 'grabar', ico: 'rec', txt: 'Grabar', clase: 'rec' }, { a: irSig, ico: 'sigue', txt: sig ? 'Siguiente' : 'Terminar' }));
  escena?.dentro(q.cap, (q.j + 0.4) / c.preguntas.length);

  const estado = $('#estado');
  let pendiente = 0, tocado = false, parar = null, grabadora = null, viva = true, despierto = null;
  const urls = [];

  const ya = async () => {
    clearTimeout(pendiente);
    if (!tocado) return;
    tocado = false;
    const bien = await salvar(r);
    if (viva) estado.textContent = bien ? 'Guardado' : 'Sin guardar';
  };
  const cambiar = () => {
    tocado = true;
    r.t = Date.now();
    apuntarBorrador(sitio, r);
    clearTimeout(pendiente);
    pendiente = setTimeout(ya, 600);
  };
  const cerrarCambio = () => ya().then(() => pegar(q.id));

  const texto = $('#texto');
  const crecer = () => { if (texto && !CSS.supports('field-sizing', 'content')) { texto.style.height = 'auto'; texto.style.height = texto.scrollHeight + 4 + 'px'; } };
  if (texto) { crecer(); texto.addEventListener('input', () => { r.texto = texto.value; crecer(); cambiar(); }); }
  hoja.querySelectorAll('[data-campo]').forEach((i) => i.addEventListener('input', () => { r.campos[i.dataset.campo] = i.value; cambiar(); }));
  hoja.querySelectorAll('textarea,[data-campo]').forEach((i) => {
    i.addEventListener('focus', () => escena?.ritmo(true));
    i.addEventListener('blur', () => { escena?.ritmo(false); cerrarCambio(); });
  });
  $('#persona')?.addEventListener('change', (e) => { r.persona = e.target.checked; cambiar(); cerrarCambio(); });

  const adjuntos = () => {
    urls.splice(0).forEach(URL.revokeObjectURL);
    const enlace = (b) => { const u = URL.createObjectURL(b); urls.push(u); return u; };
    $('#fotos').innerHTML = r.fotos.map((f) => `<figure><img src="${enlace(f.blob)}" alt="Foto que has puesto"><button data-quitar="fotos" data-id="${esc(f.id)}">Quitar</button></figure>`).join('');
    $('#audios').innerHTML = r.audios.map((a) => `<div><audio controls preload="metadata" src="${enlace(a.blob)}"></audio><span>Grabado, ${minutos(a.seg || 0)}</span><button data-quitar="audios" data-id="${esc(a.id)}">Borrar</button></div>`).join('');
    oirEnRadio();
    hoja.querySelectorAll('[data-quitar]').forEach((b) => (b.onclick = () => {
      const que = b.dataset.quitar;
      if (!confirm(que === 'fotos' ? '¿Quitar esta foto?' : '¿Borrar esta grabación? No se puede recuperar.')) return;
      r[que] = r[que].filter((x) => x.id !== b.dataset.id);
      cambiar(); cerrarCambio(); adjuntos();
    }));
  };
  adjuntos();

  $('#foto').addEventListener('change', async (e) => {
    const lista = [...e.target.files];
    e.target.value = '';
    for (const a of lista) {
      try { r.fotos.push(await prepararFoto(a)); } catch { avisar(`No he podido abrir «${a.name}». Prueba con otra foto.`, 8); }
    }
    cambiar(); await cerrarCambio();
    if (viva) { adjuntos(); $('#fotos').scrollIntoView({ block: 'center' }); }
  });

  const bDictar = $('#dictar'), bGrabar = $('#grabar');
  if (bDictar) bDictar.onclick = () => {
    if (parar) return parar();
    grabadora?.parar();
    const rotular = (on) => { bDictar.setAttribute('aria-pressed', on); $('span', bDictar).textContent = on ? 'Te escucho. Toca para parar' : 'Hablar y que se escriba solo'; };
    try {
      parar = dictar(texto, {
        alEscribir: () => texto.dispatchEvent(new Event('input')),
        alParar: (m) => { parar = null; if (viva) rotular(false); if (m) avisar(m, 8); cerrarCambio(); },
      });
      rotular(true);
    } catch { avisar('Aquí no funciona. Toca Grabar y me lo cuentas con tu voz.', 8); }
  };
  const rotularGrabar = (on, txt) => { bGrabar.setAttribute('aria-pressed', on); bGrabar.innerHTML = `${pinta(on ? 'stop' : 'rec')}<span>${txt}</span>`; };
  if (bGrabar) bGrabar.onclick = async () => {
    if (grabadora) return grabadora.parar();
    parar?.();
    hoja.querySelectorAll('audio').forEach((a) => a.pause());
    bGrabar.disabled = true;
    try {
      let vozGuardada;
      grabadora = await grabar({
        cadaSegundo: (s) => { if (viva && grabadora) $('span', bGrabar).textContent = `Parar ${minutos(s)}`; },
        alAcabar: async (a) => {
          grabadora = null;
          despierto?.release().catch(() => {});
          escena?.grabar(null);
          if (viva) rotularGrabar(false, 'Grabar');
          if (a) {
            r.audios.push(a);
            tocado = true; await cerrarCambio();
            if (viva) { adjuntos(); $('#audios').scrollIntoView({ block: 'center' }); }
          }
          vozGuardada();
        },
      });
      ultimaGrabacion = new Promise((ok) => { vozGuardada = ok; });
      if (!viva) grabadora.parar();
      else {
        rotularGrabar(true, 'Parar 0:00');
        escena?.grabar(grabadora.nivel);
        despierto = await navigator.wakeLock?.request('screen').catch(() => null); // que no se apague la pantalla a media historia
      }
    } catch (e) {
      console.warn(e);
      avisar('No me deja usar el micrófono. Puedes escribirlo, o darle permiso en el candado que hay junto a la dirección.', 10);
    }
    bGrabar.disabled = false;
  };

  cerrarVista = () => {
    parar?.();
    grabadora?.parar();
    cerrarCambio();
    viva = false;
    urls.forEach(URL.revokeObjectURL);
    escena?.ritmo(false);
  };
  cerrarVista.ya = ya;
  // Si entra una llamada o se bloquea el móvil, lo grabado hasta ahí se guarda.
  cerrarVista.oculta = () => { ya(); if (matchMedia('(pointer: coarse)').matches) grabadora?.parar(); };
}
addEventListener('pagehide', () => cerrarVista?.oculta?.());
document.addEventListener('visibilitychange', () => { if (document.hidden) cerrarVista?.oculta?.(); });

/** Cuando suena una grabación, suena por el radiocasete. */
function oirEnRadio() {
  const lista = [...hoja.querySelectorAll('audio')];
  const mirar = () => escena?.sonar(lista.some((a) => a.isConnected && !a.paused && !a.ended));
  lista.forEach((a) => {
    a.addEventListener('play', () => { lista.forEach((x) => x !== a && x.pause()); mirar(); });
    ['pause', 'ended'].forEach((e) => a.addEventListener(e, mirar));
  });
  mirar();
}

/* ---------- leer e imprimir ---------- */
const dLeer = $('#d-leer');
const datos = () => ({ titulo: TITULO, regalo: regalo(), cintas, respuestas });
async function abrirLectura(enBlanco = false) {
  await cerrarVista?.ya?.();
  if (!dLeer.open) dLeer.showModal();
  $('#en-blanco').checked = enBlanco;
  const marco = $('#marco');
  marco.srcdoc = '<p style="font:18px sans-serif;padding:40px;text-align:center">Un momento…</p>';
  marco.srcdoc = await componer({ ...datos(), enBlanco });
}
$('#en-blanco').onchange = (e) => abrirLectura(e.target.checked);
$('#imprimir').onclick = async () => {
  const w = $('#marco').contentWindow;
  await w.document.fonts?.ready;
  w.focus();
  w.print();
};

/* ---------- movimiento: se respeta lo que pida el aparato, y aquí se puede cambiar ---------- */
function rotularMovimiento() {
  $('#movimiento').hidden = !pideCalma;
  $('#movimiento').textContent = quieto ? 'Activar animaciones' : 'Quitar animaciones';
}
$('#movimiento').onclick = () => {
  quieto = !quieto;
  ponerAjuste('todos', 'animado', !quieto);
  escena?.movimiento(!quieto);
  rotularMovimiento();
};

/* ---------- navegación ---------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ir],[data-abrir],[data-cerrar]');
  if (!b) return;
  if (b.dataset.ir !== undefined) ir(b.dataset.ir);
  if (b.dataset.abrir === 'leer') abrirLectura();
  if (b.dataset.cerrar !== undefined) b.closest('dialog').close();
});

const lector = leyendo ? crearLector({ sitio, preguntas, cintas, de, hecha, pintar, pinta, teclas, oirEnRadio, escena: () => escena, hoja }) : null;

/** El enlace trae dentro la firma y la dedicatoria: se apuntan y se limpia la dirección. */
function leerEnlace() {
  const m = /^#para=([\w.-]+)$/.exec(location.hash), r = m && !leyendo && descodificar(m[1]);
  if (r) ponerAjuste(sitio, 'regalo', r);
  if (m) history.replaceState(null, '', location.pathname + location.search);
}

function mostrar() {
  cerrarVista?.();
  cerrarVista = null;
  escena?.sonar(false);
  leerEnlace();
  const h = decodeURIComponent(location.hash.slice(1));
  const cual = (pre) => h.startsWith(pre) && cintas.find((x) => x.id === h.slice(pre.length));
  const q = porId.get(h);
  if (leyendo) {
    if (h === 'final') return lector.final();
    if (q && hecha(q)) { cerrarVista = lector.respuesta(q); return; }
  } else {
    if (!leerAjuste(sitio, 'abierto')) return verRegalo();
    if (h === 'dedicatoria') return verDedicatoria();
    if (h === 'final') return verFinal();
    if (h === 'mandar' && total()) return verMandar();
    if (cual('fin/')?.i < cintas.length - 1) return verFin(cual('fin/'));
    if (q) return verPregunta(q);
  }
  if (h === 'cintas') return verCintas();
  if (cual('cinta/')) return verCinta(cual('cinta/'));
  return leyendo ? lector.portada() : verVuelta();
}
addEventListener('hashchange', mostrar);

/* ---------- arranque ---------- */
async function arrancar() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js').catch(() => {});
  if (leyendo) {
    document.title = 'Las cintas de mamá';
    $('#en-blanco').closest('label').hidden = true;
  } else if (new URLSearchParams(location.search).has('regalo')) { // para volver a ver el principio
    ponerAjuste(sitio, 'abierto', false);
    history.replaceState(null, '', location.pathname + location.hash);
  }
  try { respuestas = await cargar(sitio); } catch (e) {
    console.error(e);
    sinGuardar = true;
    avisar('Este navegador no deja guardar (¿ventana de incógnito?). Abre el enlace en una ventana normal.', 15);
  }
  navigator.storage?.persist?.().catch(() => {});
  try {
    const { crearEscena } = await import('./escena.js');
    escena = await crearEscena({
      canvas: $('#escena'), cintas, preguntas, quieto,
      alTocarCinta: () => $('.teclas .sola')?.click(),
      alTocarPegatina: (q) => ir(q.id),
    });
    preguntas.forEach((q) => { if (hecha(q)) escena.pegatina(q.n, true, false); });
    window.__escena = escena;
  } catch (e) { // sin 3D funciona igual, en plano
    console.error(e);
    document.body.classList.add('plano');
  }
  rotularMovimiento();
  mostrar();
}
arrancar();
