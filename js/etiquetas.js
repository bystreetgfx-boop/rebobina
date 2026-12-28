// Las cintas dibujadas en plano: sirven de textura en 3D, en las listas y al imprimir.

export const FUENTES = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700..800&family=Figtree:wght@400;600;700&family=Kalam:wght@400;700&display=swap';
export const ROSA = '#f6a9be', ROJO = '#d92e22', TINTA = '#1b1a1f';

// carcasa, fondo de la etiqueta, y los dos colores del dibujo
export const COLORES = [
  ['#f1ede4', '#ffffff', '#2447c9', '#f24c3d'],
  ['#1e1d26', '#fff6dd', '#ffc93c', '#f24c3d'],
  ['#2447c9', '#ffffff', '#ff8fb1', '#1b2a6b'],
  ['#12a594', '#fff6dd', '#ffc93c', '#1e1d26'],
  ['#f24c3d', '#ffffff', '#ffc93c', '#7c1220'],
  ['#f1ede4', '#ffffff', '#12a594', '#ff8fb1'],
  ['#ffc93c', '#ffffff', '#2447c9', '#f24c3d'],
  ['#7f8596', '#f4f4f6', '#1e1d26', '#ffc93c'],
  ['#1b2a6b', '#e9efff', '#8fb8ff', '#1b2a6b'],
  ['#ff8a3d', '#ffffff', '#2447c9', '#ffc93c'],
  ['#6b3fa0', '#ffffff', '#ff8fb1', '#ffc93c'],
  ['#1e1d26', '#ffffff', '#f24c3d', '#12a594'],
];

export function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }
export const cargarLetras = () => Promise.race([
  Promise.all(['800 40px "Bricolage Grotesque"', '700 40px Kalam', '400 40px Kalam', '700 20px Figtree'].map((f) => document.fonts.load(f, 'Mañá'))),
  new Promise((ok) => setTimeout(ok, 3000)),
]);

const TAU = Math.PI * 2;
const franjas = (g, x, y, w, h, n, f) => { for (let i = 0; i < n; i++) f(i, y + (h / n) * i, h / n); };
/* Doce dibujos, uno por cinta. Se pintan recortados al rectángulo de la etiqueta. */
const DIBUJOS = [
  (g, x, y, w, h, a, b) => { franjas(g, x, y, w, h, 7, (i, yy, hh) => { g.fillStyle = i % 2 ? b : a; if (i % 3 !== 2) g.fillRect(x, yy + hh * 0.2, w, hh * 0.6); }); },
  (g, x, y, w, h, a, b) => { g.fillStyle = a; g.fillRect(x, y, w, h); g.fillStyle = b; for (let i = 0; i < 18; i++) { g.save(); g.translate(x + w / 2, y + h * 1.05); g.rotate(-Math.PI + (i * Math.PI) / 9 + 0.09); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -w * 0.075); g.lineTo(w, w * 0.075); g.fill(); g.restore(); } },
  (g, x, y, w, h, a, b) => { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 3 ? a : b; g.beginPath(); g.arc(x + (i + 0.5) * (w / 9), y + (j + 0.5) * (h / 4), h * 0.1, 0, TAU); g.fill(); } },
  (g, x, y, w, h, a, b) => { g.lineWidth = h * 0.13; for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? b : a; g.beginPath(); for (let i = -1; i <= 14; i++) g.lineTo(x + (i * w) / 12, y + h * (0.1 + k * 0.27) + (i % 2 ? h * 0.12 : -h * 0.06)); g.stroke(); } },
  (g, x, y, w, h, a, b) => { for (let k = 6; k > 0; k--) { g.fillStyle = k % 2 ? a : b; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.5, (k * w) / 11, 0, TAU); g.fill(); } },
  (g, x, y, w, h, a, b) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.beginPath(); g.arc(x + (i + 0.5) * s, y + j * s * 0.72 + s * 0.5, s * 0.46, 0, Math.PI, (i + j) % 2 === 0); g.fill(); } },
  (g, x, y, w, h, a, b) => { g.fillStyle = a; g.fillRect(x, y, w / 2, h); g.fillStyle = b; g.fillRect(x + w / 2, y, w / 2, h); g.lineWidth = h * 0.05; g.strokeStyle = '#fff'; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(x + w / 2, y + h / 2, i * h * 0.2, 0, TAU); g.stroke(); } },
  (g, x, y, w, h, a, b) => { for (let i = -4; i < 16; i++) { g.fillStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(x + (i * w) / 12, y + h); g.lineTo(x + ((i + 1) * w) / 12, y + h); g.lineTo(x + ((i + 4) * w) / 12, y); g.lineTo(x + ((i + 3) * w) / 12, y); g.fill(); } },
  (g, x, y, w, h, a, b) => { g.fillStyle = b; g.fillRect(x, y, w, h); g.fillStyle = a; for (let i = 0; i < 46; i++) { const r = 2 + ((i * 7) % 5); g.beginPath(); g.arc(x + ((i * 173) % 997) / 997 * w, y + ((i * 359) % 991) / 991 * h, r * h * 0.006, 0, TAU); g.fill(); } g.fillStyle = '#e9efff'; g.beginPath(); g.arc(x + w * 0.84, y + h * 0.3, h * 0.17, 0, TAU); g.fill(); g.fillStyle = b; g.beginPath(); g.arc(x + w * 0.81, y + h * 0.25, h * 0.15, 0, TAU); g.fill(); },
  (g, x, y, w, h, a, b) => { const cs = [a, b, '#ff8fb1', '#12a594']; for (let i = 0; i < 40; i++) { g.save(); g.translate(x + ((i * 211) % 401) / 401 * w, y + ((i * 97) % 211) / 211 * h); g.rotate(i * 1.7); g.fillStyle = cs[i % 4]; g.fillRect(-h * 0.08, -h * 0.022, h * 0.16, h * 0.044); g.restore(); } },
  (g, x, y, w, h, a, b) => { const s = w / 10; for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i * 3 + j) % 4 < 2 ? a : b; g.beginPath(); if ((i + j) % 2) { g.moveTo(x + i * s, y + j * s * 0.8); g.lineTo(x + (i + 1) * s, y + j * s * 0.8); g.lineTo(x + i * s, y + (j + 1) * s * 0.8); } else { g.moveTo(x + (i + 1) * s, y + (j + 1) * s * 0.8); g.lineTo(x + (i + 1) * s, y + j * s * 0.8); g.lineTo(x + i * s, y + (j + 1) * s * 0.8); } g.fill(); } },
  (g, x, y, w, h, a, b) => { for (let k = 0; k < 5; k++) { g.lineWidth = h * 0.09; g.strokeStyle = k % 2 ? b : a; g.beginPath(); for (let t = 0; t <= 60; t++) g.lineTo(x + (t / 60) * w, y + h * (0.1 + k * 0.2) + Math.sin(t / 5 + k * 0.5) * h * 0.07); g.stroke(); } },
];

/** Pinta el dibujo de la cinta i en un rectángulo (también para cabeceras y para imprimir). */
export function dibujarEstampado(g, i, x, y, w, h) {
  const [, claro, a, b] = COLORES[i];
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = claro; g.fillRect(x, y, w, h);
  DIBUJOS[i](g, x, y, w, h, a, b);
  g.restore();
}

const redondo = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
/** La cara de una cinta, 1000 × 630. `i` = -1 es la del regalo. */
export function dibujarCinta(titulo, i, ancho = 1000, conEjes = false) {
  const c = lienzo(ancho, ancho * 0.63), g = c.getContext('2d');
  g.scale(ancho / 1000, ancho / 1000);
  const regalo = i < 0, [carcasa] = COLORES[regalo ? 0 : i];
  const oscura = !['#f1ede4', '#ffc93c'].includes(carcasa);
  g.fillStyle = carcasa; redondo(g, 0, 0, 1000, 630, 38); g.fill();
  g.fillStyle = oscura ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.09)';
  g.beginPath(); g.moveTo(180, 630); g.lineTo(225, 492); g.lineTo(775, 492); g.lineTo(820, 630); g.fill();
  g.fillStyle = 'rgba(0,0,0,.55)';
  [[36, 36], [964, 36], [36, 594], [964, 594]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); });
  [[300, 575], [700, 575]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); });
  // etiqueta
  g.save();
  redondo(g, 62, 46, 876, 420, 20); g.clip();
  if (regalo) { g.fillStyle = '#fff'; g.fillRect(62, 46, 876, 420); g.fillStyle = ROJO; g.fillRect(62, 200, 876, 266); g.fillStyle = '#fff'; [222, 440].forEach((y) => g.fillRect(62, y, 876, 8)); }
  else dibujarEstampado(g, i, 62, 46, 876, 420);
  g.fillStyle = '#fff'; g.fillRect(62, 46, 876, 138);
  g.fillStyle = '#c9d2ea'; g.fillRect(170, 158, 740, 4);
  g.restore();
  // letra de la cara y título a boli
  g.fillStyle = TINTA; redondo(g, 86, 72, 66, 88, 10); g.fill();
  g.fillStyle = '#fff'; g.font = '800 58px "Bricolage Grotesque", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(regalo ? 'A' : String(i + 1), 119, 119);
  g.fillStyle = '#1f3aa8'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  let t = 82; do { g.font = `700 ${t}px Kalam, cursive`; t -= 3; } while (g.measureText(titulo).width > 725 && t > 30);
  g.fillText(titulo, 178, 146);
  // ventana
  g.fillStyle = 'rgba(20,18,26,.94)'; redondo(g, 236, 236, 528, 158, 79); g.fill();
  if (conEjes) { // para verla suelta, sin las piezas 3D
    g.fillStyle = '#4a2f22'; [[320, 118], [680, 92]].forEach(([x, r]) => { g.save(); redondo(g, 400, 262, 200, 106, 8); g.clip(); g.beginPath(); g.arc(x, 315, r + 40, 0, TAU); g.fill(); g.restore(); });
    [320, 680].forEach((x) => { g.fillStyle = '#f4f2ec'; g.beginPath(); g.arc(x, 315, 52, 0, TAU); g.fill(); g.fillStyle = '#14121a'; g.beginPath(); g.arc(x, 315, 34, 0, TAU); g.fill(); g.fillStyle = '#f4f2ec'; for (let k = 0; k < 6; k++) { g.save(); g.translate(x, 315); g.rotate((k * TAU) / 6 + 0.3); g.fillRect(-6, -36, 12, 18); g.restore(); } });
  }
  return c;
}

const urls = new Map();
export function urlEstampado(i, w = 480, h = 120) {
  const k = `${i}-${w}-${h}`;
  if (!urls.has(k)) { const c = lienzo(w, h); dibujarEstampado(c.getContext('2d'), i, 0, 0, w, h); urls.set(k, c.toDataURL('image/png')); }
  return urls.get(k);
}

/** La cinta pequeña de las listas. */
export function urlCinta(i, titulo) {
  const k = `c${i}`;
  if (!urls.has(k)) urls.set(k, dibujarCinta(titulo, i, 420, true).toDataURL('image/png'));
  return urls.get(k);
}

/** Portada del cuaderno para leer e imprimir (proporción A5). */
export function dibujarPortada(titulo, firma, W = 1240) {
  const H = W * 1.4189, c = lienzo(W, H), g = c.getContext('2d'), u = W / 100;
  g.fillStyle = ROSA; g.fillRect(0, 0, W, H);
  g.fillStyle = ROJO; g.fillRect(0, H * 0.62, W, H * 0.38);
  g.fillStyle = TINTA; g.textBaseline = 'alphabetic';
  let t = 25 * u; const [uno, ...resto] = titulo.split(' ');
  const l2 = resto.join(' ');
  do { g.font = `800 ${t}px "Bricolage Grotesque", sans-serif`; t -= u * 0.5; } while (Math.max(g.measureText(uno).width, g.measureText(l2).width) > 84 * u);
  g.fillText(uno, 8 * u, 8 * u + t); g.fillText(l2, 8 * u, 8 * u + t * 1.95);
  const k = dibujarCinta('Para ' + firma.replace(/^tu /i, 'mi '), -1, 1000, true);
  g.save(); g.translate(W / 2, H * 0.66); g.rotate(-0.1); g.shadowColor = 'rgba(80,0,20,.45)'; g.shadowBlur = 5 * u; g.shadowOffsetY = 2.5 * u;
  g.drawImage(k, -41 * u, -41 * 0.63 * u, 82 * u, 82 * 0.63 * u); g.restore();
  return c;
}
