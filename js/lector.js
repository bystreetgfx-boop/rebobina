// Lo que oye la hija (/cinta/?leer): el mismo radiocasete con las respuestas dentro.
// Aquí no se graba nada; solo se apunta qué se ha escuchado ya.

import { leerAjuste, ponerAjuste } from './almacen.js';
import { esc } from './lectura.js';
import { minutos } from './medios.js';

export function crearLector({ sitio, preguntas, cintas, de, hecha, pintar, pinta, teclas, oirEnRadio, escena, hoja }) {
  const oidas = leerAjuste(sitio, 'oidas') || {};
  const nueva = (q) => oidas[q.id] !== de(q.id).t;
  const primera = (lista) => lista.find(nueva) || lista[0];

  function portada() {
    const lista = preguntas.filter(hecha);
    if (!lista.length) {
      pintar('vuelta', `
        <h1 tabindex="-1">Aún no hay cintas</h1>
        <p>Cuando tu madre te mande el archivo, ábrelo aquí.</p>
        <a class="boton" href="../">Abrir el archivo</a>`);
      return void escena()?.todas();
    }
    const n = lista.filter(nueva).length, q = primera(lista), todo = n === lista.length;
    pintar('vuelta', `
      <h1 tabindex="-1">Las cintas de tu madre</h1>
      <p>Ha contestado ${lista.length} de ${preguntas.length} preguntas.${n && !todo ? ` Tienes ${n} sin escuchar.` : ''}</p>
      <a class="boton" href="../">Abrir otro archivo</a>`,
    teclas({ a: todo || !n ? `cinta/${cintas[q.cap].id}` : q.id, ico: 'play', txt: todo ? 'Empezar' : n ? 'Ir a lo nuevo' : 'Volver a escucharlas' }));
    escena()?.enMano(q.cap);
  }

  /** Enseña una respuesta. Devuelve lo que hay que hacer al salir de ella. */
  function respuesta(q) {
    const r = de(q.id), c = cintas[q.cap], urls = [];
    const enlace = (b) => { const u = URL.createObjectURL(b); urls.push(u); return u; };
    const todas = preguntas.filter(hecha), i = todas.indexOf(q), ant = todas[i - 1], sig = todas[i + 1];
    const suyas = todas.filter((x) => x.cap === q.cap);
    const campos = q.campos.map((n, k) => [n, r.campos[k]]).filter(([, v]) => v?.trim());
    pintar('respuesta', `
      <p class="donde">${esc(c.titulo)}, ${suyas.indexOf(q) + 1} de ${suyas.length}</p>
      <h1 tabindex="-1">${esc(q.t)}</h1>
      <div class="audios">${r.audios.map((a) => `<div><audio controls preload="metadata" src="${enlace(a.blob)}"></audio><span>${minutos(a.seg || 0)}</span></div>`).join('')}</div>
      <div class="fotos">${r.fotos.map((f) => `<figure><img src="${enlace(f.blob)}" alt="Foto que ha puesto tu madre"></figure>`).join('')}</div>
      ${campos.length ? `<dl class="dicho">${campos.map(([n, v]) => `<div><dt>${esc(n)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${r.texto.trim() ? `<div class="dicho">${r.texto.trim().split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
      ${r.persona ? '<p class="pista">Esta quiere contártela en persona. Pregúntasela cuando os veáis.</p>' : ''}`,
    teclas(
      { a: ant?.cap === q.cap ? ant.id : `cinta/${c.id}`, ico: 'atras', txt: 'Atrás' },
      r.audios.length && { id: 'oir', ico: 'play', txt: 'Escuchar' },
      { a: !sig ? 'final' : sig.cap === q.cap ? sig.id : `cinta/${cintas[sig.cap].id}`, ico: 'sigue', txt: 'Siguiente' },
    ));
    oirEnRadio();
    escena()?.dentro(q.cap, (q.j + 0.4) / c.preguntas.length);
    const b = hoja.querySelector('#oir'), lista = [...hoja.querySelectorAll('audio')];
    if (b) {
      const suena = () => lista.find((a) => !a.paused && !a.ended);
      const rotular = () => { const s = !!suena(); b.setAttribute('aria-pressed', s); b.innerHTML = `${pinta(s ? 'pausa' : 'play')}<span>${s ? 'Pausa' : 'Escuchar'}</span>`; };
      let cual = 0;
      b.onclick = () => { const s = suena(); s ? s.pause() : lista[cual].play(); };
      lista.forEach((a, k) => {
        a.addEventListener('play', () => { cual = k; rotular(); });
        a.addEventListener('pause', rotular);
        a.addEventListener('ended', () => { cual = lista[k + 1] ? k + 1 : 0; if (lista[k + 1]) lista[k + 1].play(); else rotular(); });
      });
    }
    oidas[q.id] = r.t;
    ponerAjuste(sitio, 'oidas', oidas);
    return () => { lista.forEach((a) => a.pause()); urls.forEach(URL.revokeObjectURL); };
  }

  function final() {
    const faltan = preguntas.length - preguntas.filter(hecha).length;
    pintar('final', `
      <h1 tabindex="-1">Hasta aquí ha grabado</h1>
      <p>${faltan ? `Le ${faltan === 1 ? 'queda una pregunta' : `quedan ${faltan} preguntas`}. Cuando te mande más, abre el archivo nuevo igual que este y vas directa a lo que no hayas oído.` : 'Las ha contestado todas.'}</p>
      <button class="boton" data-abrir="leer">Leerlo todo seguido o imprimirlo</button>
      <a class="boton" href="../">Abrir otro archivo</a>`,
    teclas({ a: 'cintas', txt: 'Ver las cintas' }));
    escena()?.pared();
    escena()?.notas();
  }

  return { portada, respuesta, final, primera };
}
