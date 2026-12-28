// Voz y fotos: dictado, grabación y reducción de imágenes.

const Reconocer = window.SpeechRecognition || window.webkitSpeechRecognition;
export const hayDictado = !!Reconocer;
export const hayGrabadora = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

const MOTIVOS = {
  'not-allowed': 'El navegador no tiene permiso para usar el micrófono. Actívalo en el candado que hay junto a la dirección.',
  'service-not-allowed': 'En este navegador no funciona el dictado. Toca «Grabar» y lo cuentas con tu voz.',
  'audio-capture': 'No se encuentra ningún micrófono.',
  network: 'En este navegador no funciona el dictado. Toca «Grabar» y lo cuentas con tu voz.',
};

/** Escribe en el campo lo que se va diciendo. Devuelve la función que lo para. */
export function dictar(campo, { alEscribir, alParar }) {
  let activo = true, silencios = 0, base = campo.value.replace(/\s+$/, ''), propio = false;
  const r = new Reconocer();
  r.lang = 'es-ES';
  r.interimResults = true;
  r.continuous = false; // en Android el modo continuo repite frases; se reinicia a mano

  const unir = (a, b) => (a && b ? a + (/[\n]$/.test(a) ? '' : ' ') + b : a + b);
  r.onresult = (e) => {
    silencios = 0;
    const dicho = [...e.results].map((x) => x[0].transcript).join('').trim();
    const inicio = !base || /[.!?\n]$/.test(base);
    propio = true;
    campo.value = unir(base, inicio ? dicho.charAt(0).toUpperCase() + dicho.slice(1) : dicho);
    alEscribir();
    propio = false;
  };
  const parar = (aviso) => {
    if (!activo) return;
    activo = false;
    campo.removeEventListener('input', tecleo);
    try { r.stop(); } catch { /* ya estaba parado */ }
    alParar(aviso);
  };
  const tecleo = () => { if (!propio) parar(); };
  r.onerror = (e) => {
    if (e.error === 'no-speech') return void silencios++;
    if (e.error !== 'aborted') parar(MOTIVOS[e.error] || 'El dictado se ha cortado. Vuelve a intentarlo.');
  };
  r.onend = () => {
    if (!activo) return;
    if (silencios >= 2) return parar();
    base = campo.value.replace(/\s+$/, '');
    try { r.start(); } catch { parar(); }
  };
  campo.addEventListener('input', tecleo);
  r.start();
  return () => parar();
}

/** Graba la voz. Devuelve { parar } y avisa cada segundo. */
export async function grabar({ cadaSegundo, alAcabar }) {
  const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
  const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const g = new MediaRecorder(flujo, tipo ? { mimeType: tipo, audioBitsPerSecond: 64000 } : undefined);
  const trozos = [], inicio = Date.now();
  const nivel = medidor(flujo);
  const reloj = setInterval(() => cadaSegundo(Math.round((Date.now() - inicio) / 1000)), 500);
  g.ondataavailable = (e) => e.data.size && trozos.push(e.data);
  g.onstop = () => {
    clearInterval(reloj);
    nivel.cerrar();
    flujo.getTracks().forEach((t) => t.stop());
    const blob = new Blob(trozos, { type: (g.mimeType || 'audio/webm').split(';')[0] });
    alAcabar(blob.size ? { id: nuevoId(), blob, seg: Math.round((Date.now() - inicio) / 1000) } : null);
  };
  g.start(1000);
  return { nivel: nivel.leer, parar: () => g.state !== 'inactive' && g.stop() };
}

/** Volumen de 0 a 1 de lo que entra por el micrófono. */
function medidor(flujo) {
  try {
    const ac = new AudioContext(), an = ac.createAnalyser(), d = new Uint8Array(256);
    an.fftSize = 256;
    ac.createMediaStreamSource(flujo).connect(an);
    return {
      leer() { an.getByteTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 70); },
      cerrar: () => ac.close().catch(() => {}),
    };
  } catch { return { leer: () => 0.3, cerrar() {} }; }
}

export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export async function prepararFoto(archivo, max = 1800) {
  const img = await createImageBitmap(archivo);
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  img.close?.();
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.86));
  return { id: nuevoId(), blob };
}

export const aDataURL = (blob) => new Promise((ok, mal) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = mal; l.readAsDataURL(blob); });

/** Al revés, sin fetch para que funcione también sin conexión. */
export function deDataURL(url) {
  const m = /^data:((?:image|audio|video)\/[\w.+-]+)[^,]*;base64,(.*)$/s.exec(url || '');
  if (!m) return null;
  const bin = atob(m[2]), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new Blob([b], { type: m[1] });
}

export const minutos = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
