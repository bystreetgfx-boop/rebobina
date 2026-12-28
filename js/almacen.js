// Guardado en el propio aparato (IndexedDB). Nada sale de aquí
// salvo que la persona envíe o descargue una copia.

const BD = 'rebobina';
let bd = null;

const pedir = (r) => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });

function abrir() {
  bd ??= new Promise((ok, mal) => {
    const r = indexedDB.open(BD, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('respuestas', { keyPath: 'clave' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
  return bd;
}

export const vacia = (id) => ({ id, texto: '', campos: {}, persona: false, fotos: [], audios: [], t: 0 });

export const contestada = (r) =>
  !!r && (!!r.texto?.trim() || Object.values(r.campos || {}).some((v) => v.trim()) || r.persona || r.fotos?.length > 0 || r.audios?.length > 0);

export async function cargar(libro) {
  const db = await abrir();
  const rango = IDBKeyRange.bound(libro + ':', libro + ':\uffff');
  const filas = await pedir(db.transaction('respuestas').objectStore('respuestas').getAll(rango));
  const mapa = new Map(filas.map(({ clave, ...r }) => [r.id, { ...vacia(r.id), ...r }]));
  // Si la página se cerró a media frase, el borrador va por delante de lo guardado.
  const b = leerAjuste(libro, 'borrador');
  if (b && b.t > (mapa.get(b.id)?.t || 0)) {
    const r = { ...(mapa.get(b.id) || vacia(b.id)), texto: b.texto, campos: b.campos, t: b.t };
    mapa.set(b.id, r);
    await guardar(libro, r);
  }
  return mapa;
}

export async function guardar(libro, r) {
  const db = await abrir();
  const tx = db.transaction('respuestas', 'readwrite');
  tx.objectStore('respuestas').put({ ...r, clave: `${libro}:${r.id}` });
  return new Promise((ok, mal) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => mal(tx.error); });
}

/** Añade lo que trae un archivo sin perder nada: de cada respuesta se queda la más reciente. Devuelve las que han cambiado. */
export async function fusionar(libro, mapa, filas) {
  const nuevas = filas.filter((r) => r.t > (mapa.get(r.id)?.t || 0));
  for (const r of nuevas) { await guardar(libro, r); mapa.set(r.id, r); }
  return nuevas;
}

/** Escritura inmediata del texto que se está tecleando. */
export const apuntarBorrador = (libro, r) => ponerAjuste(libro, 'borrador', { id: r.id, texto: r.texto, campos: r.campos, t: r.t });

export function leerAjuste(libro, k) {
  try { return JSON.parse(localStorage.getItem(`${BD}:${libro}:${k}`)); } catch { return null; }
}
export function ponerAjuste(libro, k, v) {
  try { localStorage.setItem(`${BD}:${libro}:${k}`, JSON.stringify(v)); } catch { /* sin espacio o en privado */ }
}
