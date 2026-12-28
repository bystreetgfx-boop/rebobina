// Textos por defecto. La hija puede cambiar la firma y la dedicatoria desde la
// portada, sin tocar nada aquí: viajan dentro del enlace que le manda a su madre
// (detrás de la almohadilla, así que ni GitHub ni nadie más los recibe).

export const TITULO = 'Mamá, rebobina';
export const FIRMA = 'Tu hija';
export const DEDICATORIA = 'Mamá, sé de memoria cómo eres de madre. Ahora quiero saber cómo eres tú.\nDale a grabar y cuéntamelo como te salga, que nadie te va a corregir.';
export const MAX_DEDICATORIA = 500;

/** { f: firma, d: dedicatoria } ⇄ texto para el enlace. Acaba en «z» para que WhatsApp no se coma el último signo. */
export function codificar(r) {
  const b = new TextEncoder().encode(JSON.stringify(r));
  return btoa(String.fromCharCode(...b)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '.') + 'z';
}
export function descodificar(s) {
  try {
    const t = atob(s.slice(0, -1).replace(/-/g, '+').replace(/\./g, '/'));
    const r = JSON.parse(new TextDecoder().decode(Uint8Array.from(t, (c) => c.charCodeAt(0))));
    return { f: String(r.f || FIRMA).slice(0, 60), d: String(r.d || DEDICATORIA).slice(0, MAX_DEDICATORIA) };
  } catch { return null; }
}
