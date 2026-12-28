// Doce pegatinas troqueladas, una por cinta. Se dibujan en un cuadro de ±100.

import { lienzo } from './etiquetas.js';

const TAU = Math.PI * 2;
const R = '#d92e22', T = '#1b1a1f', A = '#ffc93c', Z = '#2447c9', V = '#12a594', P = '#ff8fb1';
const bola = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const linea = (g, c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(); g.stroke(); };

const ICONOS = [
  // piruleta
  (g) => { linea(g, '#f4eee2', 13, () => { g.moveTo(0, 20); g.lineTo(26, 88); }); bola(g, -8, -22, 58, R); linea(g, '#fff', 13, () => { for (let t = 0; t < 15; t += 0.2) g.lineTo(-8 + Math.cos(t) * t * 3.4, -22 + Math.sin(t) * t * 3.4); }); },
  // margarita
  (g) => { for (let i = 0; i < 9; i++) { g.save(); g.rotate((i * TAU) / 9); g.fillStyle = Z; g.beginPath(); g.ellipse(0, -50, 19, 34, 0, 0, TAU); g.fill(); g.restore(); } bola(g, 0, 0, 28, A); },
  // corazón
  (g) => { g.fillStyle = R; g.beginPath(); g.moveTo(0, 76); g.bezierCurveTo(-120, -6, -72, -96, 0, -36); g.bezierCurveTo(72, -96, 120, -6, 0, 76); g.fill(); linea(g, '#fff', 11, () => g.arc(-34, -28, 22, Math.PI, Math.PI * 1.5)); },
  // llave
  (g) => { g.rotate(-0.7); linea(g, A, 22, () => { g.moveTo(-6, 0); g.lineTo(82, 0); g.moveTo(50, 0); g.lineTo(50, 28); g.moveTo(78, 0); g.lineTo(78, 24); }); linea(g, A, 22, () => g.arc(-44, 0, 34, 0, TAU)); bola(g, -72, 0, 9, R); },
  // beso
  (g) => { g.rotate(-0.16); g.fillStyle = R; g.beginPath(); g.moveTo(-88, -4); g.bezierCurveTo(-56, -34, -36, -62, -18, -48); g.quadraticCurveTo(0, -36, 18, -48); g.bezierCurveTo(36, -62, 56, -34, 88, -4); g.bezierCurveTo(56, 40, 30, 58, 0, 58); g.bezierCurveTo(-30, 58, -56, 40, -88, -4); g.fill(); g.fillStyle = '#7c1220'; g.beginPath(); g.moveTo(-70, -4); g.quadraticCurveTo(0, -20, 70, -4); g.quadraticCurveTo(0, 22, -70, -4); g.fill(); },
  // chupete
  (g) => { linea(g, V, 16, () => g.arc(0, 52, 30, 0, TAU)); g.fillStyle = A; g.beginPath(); g.ellipse(0, -52, 25, 34, 0, 0, TAU); g.fill(); g.fillRect(-15, -42, 30, 44); g.fillStyle = V; g.beginPath(); g.ellipse(0, 10, 72, 30, 0, 0, TAU); g.fill(); bola(g, 0, 10, 13, '#fff'); },
  // cerezas
  (g) => { linea(g, V, 11, () => { g.moveTo(-38, 26); g.quadraticCurveTo(-24, -40, 26, -78); g.moveTo(42, 34); g.quadraticCurveTo(44, -30, 26, -78); }); g.fillStyle = V; g.beginPath(); g.ellipse(-8, -74, 34, 15, 0.25, 0, TAU); g.fill(); bola(g, -40, 44, 38, R); bola(g, 44, 50, 38, R); bola(g, -52, 32, 9, '#fff'); bola(g, 32, 38, 9, '#fff'); },
  // café
  (g) => { linea(g, Z, 15, () => g.arc(52, 22, 24, -1.5, 1.6)); g.fillStyle = Z; g.beginPath(); g.moveTo(-64, -14); g.lineTo(56, -14); g.quadraticCurveTo(54, 72, 18, 74); g.lineTo(-26, 74); g.quadraticCurveTo(-62, 72, -64, -14); g.fill(); g.fillStyle = '#fff'; g.fillRect(-60, 6, 112, 13); linea(g, T, 9, () => { [-30, 4].forEach((x) => { g.moveTo(x, -34); g.bezierCurveTo(x - 20, -52, x + 22, -62, x, -84); }); }); },
  // luna
  (g) => { g.fillStyle = '#1b2a6b'; g.beginPath(); g.arc(-6, 0, 74, 0.7, TAU - 0.95); g.bezierCurveTo(-22, -34, -20, 34, 50, 48); g.fill(); g.fillStyle = A; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 27, a = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(48 + Math.cos(a) * r, -6 + Math.sin(a) * r); } g.fill(); },
  // risa
  (g) => { bola(g, 0, 0, 78, A); linea(g, T, 11, () => { g.arc(-30, -18, 15, Math.PI, TAU); g.moveTo(45, -18); g.arc(30, -18, 15, 0, Math.PI, true); }); g.fillStyle = T; g.beginPath(); g.arc(0, 12, 46, 0, Math.PI); g.fill(); g.fillStyle = R; g.beginPath(); g.ellipse(0, 44, 25, 13, 0, 0, TAU); g.fill(); },
  // gafas de sol
  (g) => { g.rotate(-0.12); g.fillStyle = P; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 6, -28); g.lineTo(s * 92, -46); g.quadraticCurveTo(s * 96, 40, s * 48, 42); g.quadraticCurveTo(s * 8, 40, s * 6, -28); g.fill(); }); g.fillRect(-14, -28, 28, 15); g.fillStyle = T; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * 49, 1, 31, 29, 0, 0, TAU); g.fill(); }); linea(g, '#fff', 7, () => { [-62, 36].forEach((x) => { g.moveTo(x, 8); g.lineTo(x + 18, -14); }); }); },
  // play
  (g) => { bola(g, 0, 0, 78, R); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-24, -42); g.lineTo(48, 0); g.lineTo(-24, 42); g.fill(); },
];

export function dibujarPegatina(i, lado = 256) {
  const a = lienzo(lado, lado), g = a.getContext('2d'), k = lado / 256;
  g.translate(lado / 2, lado / 2); g.scale(k * 1.1, k * 1.1);
  ICONOS[i](g);
  // el borde blanco del troquel: la silueta repetida alrededor
  const b = lienzo(lado, lado), h = b.getContext('2d');
  h.drawImage(a, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#fff'; h.fillRect(0, 0, lado, lado);
  const c = lienzo(lado, lado), f = c.getContext('2d');
  for (let r = 6; r <= 13; r += 3.5) for (let t = 0; t < 28; t++) f.drawImage(b, Math.cos((t * TAU) / 28) * r * k, Math.sin((t * TAU) / 28) * r * k);
  f.drawImage(a, 0, 0);
  return c;
}
const urls = [];
export const urlPegatina = (i) => (urls[i] ??= dibujarPegatina(i, 96).toDataURL('image/png'));
