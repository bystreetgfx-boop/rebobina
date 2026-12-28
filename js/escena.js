// El radiocasete: la pletina, los altavoces, las doce cintas y la pared donde
// cada respuesta deja una pegatina. Todo se construye aquí, sin modelos externos.

import * as THREE from 'three';
import { COLORES, ROSA, ROJO, TINTA, lienzo, cargarLetras, dibujarCinta } from './etiquetas.js';
import { dibujarPegatina } from './pegatinas.js';

const suave = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const salir = (k) => 1 - (1 - k) ** 3;
const entrar = (k) => k * k;
const muelle = (k) => { const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const mezcla = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;

const POSES = {
  mano:    { y: 1.32, z: 2.1, ancho: 1.7, alto: 1.2, elev: 0.1 },
  radio:   { y: 1.36, z: 0.5, ancho: 5, alto: 2.95, elev: 0.13 },
  pletina: { y: 1.02, z: 0.6, ancho: 2.7, alto: 1.75, elev: 0.06 },
  todas:   { y: 1.25, z: 0, ancho: 7.9, alto: 3.2, elev: 0.3 },
};
const ANCHO = 1.16;                 // de una cinta
const MANO = new THREE.Vector3(0, 1.32, 2.1);
const BOCA = new THREE.Vector3(0, 1.86, 1.12);
const DENTRO = new THREE.Vector3(0, 1.13, 0.648);
const giro = (x, y = 0, z = 0) => new THREE.Euler(x, y, z);

export async function crearEscena({ canvas, cintas, preguntas, quieto = false, alTocarCinta, alTocarPegatina }) {
  const movil = Math.min(innerWidth, innerHeight) < 700;
  await cargarLetras();

  const render = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.9 : 2));
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFSoftShadowMap;

  const mundo = new THREE.Scene();
  mundo.background = new THREE.Color(ROSA); // el mismo rosa que la página: no se ve dónde acaba el 3D
  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 80);

  // Un cuarto con dos ventanas, solo para los brillos del plástico.
  {
    const cuarto = new THREE.Scene();
    cuarto.background = new THREE.Color('#b98391');
    const ventana = (w, h, x, y, z, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); cuarto.add(m);
    };
    ventana(6, 2.4, -4, 5, 4, 7); ventana(1.6, 5, 6, 2, 3, 4); ventana(9, 3, 0, 7, -3, 2);
    const pm = new THREE.PMREMGenerator(render);
    mundo.environment = pm.fromScene(cuarto, 0.03).texture;
    mundo.environmentIntensity = 0.5;
    pm.dispose();
  }
  mundo.add(new THREE.HemisphereLight('#ffffff', '#f0a0b4', 1.1));
  const sol = new THREE.DirectionalLight('#fff6ea', 2.2);
  sol.position.set(-3.2, 7, 7.5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -4, near: 1, far: 18 });
  sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02; sol.shadow.radius = 5;
  mundo.add(sol);

  /* ---------- animaciones ---------- */
  const tareas = new Set();
  function anim(seg, fn, curva = suave, espera = 0) {
    if (quieto) { fn(1); return Promise.resolve(); }
    return new Promise((ok) => tareas.add({ t: -espera, seg, fn, curva, ok }));
  }
  function avanzar(dt) {
    for (const a of [...tareas]) {
      a.t += dt;
      if (a.t < 0) continue;
      const k = Math.min(1, a.t / a.seg);
      a.fn(a.curva(k));
      if (k === 1) { tareas.delete(a); a.ok(); }
    }
  }

  /* ---------- piezas ---------- */
  const textura = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const plastico = (color, roughness = 0.36, extra) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  const M = {
    rojo: plastico(ROJO, 0.3), crema: plastico('#f4eee2', 0.42), negro: plastico(TINTA, 0.5), goma: plastico('#2b2931', 0.85),
    cono: plastico('#25232b', 0.72), cromo: plastico('#e3e3e8', 0.22, { metalness: 0.85 }), amarillo: plastico('#ffc93c', 0.35),
  };
  function cajaR(w, h, d, r, b = 0.02) {
    const x = w / 2 - b, y = h / 2 - b, q = Math.max(0.002, r - b), s = new THREE.Shape(), m = Math.PI / 2;
    s.moveTo(-x + q, -y); s.absarc(x - q, -y + q, q, -m, 0); s.absarc(x - q, y - q, q, 0, m);
    s.absarc(-x + q, y - q, q, m, 2 * m); s.absarc(-x + q, -y + q, q, 2 * m, 3 * m);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 10 });
    g.translate(0, 0, b - d / 2);
    return g;
  }
  const malla = (geo, mat, x = 0, y = 0, z = 0, padre = null) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; padre?.add(m); return m;
  };
  const cartel = (c, w, h, x, y, z, padre, basico = false) => {
    const mat = basico ? new THREE.MeshBasicMaterial({ map: textura(c), transparent: true }) : new THREE.MeshStandardMaterial({ map: textura(c), transparent: true, roughness: 0.5 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); padre.add(m); return m;
  };

  // Mesa y pared: del color del fondo, solo recogen las sombras.
  const sombraMat = new THREE.ShadowMaterial({ color: '#7c1230', opacity: 0.3 });
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), sombraMat);
  mesa.rotation.x = -Math.PI / 2; mesa.position.z = 3.1; mesa.receiveShadow = true;
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.ShadowMaterial({ color: '#7c1230', opacity: 0.2 }));
  pared.position.set(0, 8, -1.4); pared.receiveShadow = true;
  mundo.add(mesa, pared);

  /* ---------- el radiocasete ---------- */
  const radio = new THREE.Group();
  mundo.add(radio);
  const F = 0.55; // plano de la cara
  malla(cajaR(4.6, 2.15, 1.1, 0.24, 0.07), M.rojo, 0, 1.175, 0, radio);
  [-1.7, 1.7].forEach((x) => malla(cajaR(0.7, 0.14, 0.9, 0.05), M.goma, x, 0.07, 0, radio));
  [-1.75, 1.75].forEach((x) => malla(cajaR(0.2, 0.62, 0.24, 0.07), M.crema, x, 2.46, 0, radio));
  malla(cajaR(3.7, 0.2, 0.26, 0.09, 0.05), M.crema, 0, 2.74, 0, radio);
  malla(cajaR(4.34, 0.42, 0.05, 0.08), M.crema, 0, 1.96, F + 0.005, radio);

  const antena = new THREE.Group();
  antena.position.set(1.95, 2.2, -0.35); antena.rotation.z = -0.28; radio.add(antena);
  [[0.026, 0.7], [0.019, 0.7], [0.013, 0.6]].reduce((y, [r, h]) => { malla(new THREE.CylinderGeometry(r, r, h, 10), M.cromo, 0, y + h / 2, 0, antena); return y + h; }, 0);
  malla(new THREE.SphereGeometry(0.035, 12, 10), M.cromo, 0, 2.0, 0, antena);
  antena.scale.y = 0.55;

  // altavoces
  const conos = [-1.5, 1.5].map((x) => {
    const g = new THREE.Group(); g.position.set(x, 0.93, F); radio.add(g);
    const torno = (pts, mat, padre) => { const m = malla(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 56), mat, 0, 0, 0, padre); m.rotation.x = Math.PI / 2; return m; };
    torno([[0.76, 0], [0.76, 0.1], [0.74, 0.14], [0.7, 0.15], [0.66, 0.13], [0.655, 0.02]], M.crema, g);
    torno([[0.0, 0.012], [0.66, 0.012]], M.goma, g);
    const c = new THREE.Group(); g.add(c);
    torno([[0.655, 0.07], [0.63, 0.105], [0.59, 0.115], [0.55, 0.09]], M.goma, c);
    torno([[0.55, 0.09], [0.36, 0.05], [0.2, 0.025]], plastico('#25232b', 0.72, { side: THREE.DoubleSide }), c);
    const tapa = malla(new THREE.SphereGeometry(0.21, 28, 12, 0, TAU, 0, Math.PI / 2), M.rojo, 0, 0, 0.02, c);
    tapa.rotation.x = Math.PI / 2; tapa.scale.y = 0.5;
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, t = malla(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10), M.cromo, Math.cos(a) * 0.708, Math.sin(a) * 0.708, 0.148, g); t.rotation.x = Math.PI / 2; t.castShadow = false; }
    return c;
  });

  // rótulo, dial y contador
  {
    const c = lienzo(640, 150), g = c.getContext('2d');
    g.font = '800 128px "Bricolage Grotesque", sans-serif'; g.fillStyle = ROJO; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillText('rebobina', 320, 70);
    cartel(c, 1.02, 0.239, -1.56, 1.955, F + 0.034, radio);
  }
  const DX = -0.08, DW = 1.72;
  malla(cajaR(DW + 0.08, 0.32, 0.04, 0.05), M.negro, DX, 1.96, F + 0.03, radio);
  const cDial = lienzo(1100, 160);
  {
    const g = cDial.getContext('2d');
    g.fillStyle = '#ffe2a1'; g.fillRect(0, 0, 1100, 160);
    g.fillStyle = TINTA; g.font = '800 58px "Bricolage Grotesque", sans-serif'; g.textAlign = 'center';
    for (let i = 0; i < 12; i++) { const x = 60 + (i * 980) / 11; g.fillText(i + 1, x, 74); for (let k = 0; k < (i < 11 ? 5 : 1); k++) g.fillRect(x + (k * 980) / 55 - 2, 104, 4, k ? 20 : 38); }
  }
  const dial = cartel(cDial, DW, 0.25, DX, 1.96, F + 0.052, radio, true);
  const sitioAguja = (i) => DX - DW / 2 + (60 + (i * 980) / 11) * (DW / 1100);
  const aguja = malla(new THREE.BoxGeometry(0.022, 0.27, 0.014), M.rojo, sitioAguja(0), 1.96, F + 0.064, radio);
  [1.44, 1.84].forEach((x) => {
    const b = malla(new THREE.CylinderGeometry(0.125, 0.14, 0.12, 32), M.negro, x, 1.96, F + 0.09, radio); b.rotation.x = Math.PI / 2;
    malla(new THREE.BoxGeometry(0.022, 0.1, 0.02), M.amarillo, x + (x > 1.6 ? 0.04 : -0.03), 2.0, F + 0.15, radio).rotation.z = x > 1.6 ? -0.7 : 0.6;
  });
  malla(cajaR(0.4, 0.3, 0.05, 0.05), M.negro, 1.065, 1.96, F + 0.03, radio);
  const cCont = lienzo(192, 120), tCont = textura(cCont);
  const visor = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.206), new THREE.MeshBasicMaterial({ map: tCont }));
  visor.position.set(1.065, 1.96, F + 0.057); radio.add(visor);
  let cuenta = 0;
  function pintarContador(v) { // las ruedecitas de un contador mecánico
    const g = cCont.getContext('2d');
    g.fillStyle = '#f4eee2'; g.fillRect(0, 0, 192, 120);
    g.font = '800 92px "Bricolage Grotesque", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = TINTA;
    for (let k = 0; k < 3; k++) {
      const paso = 10 ** (2 - k), e = Math.floor(v / paso), resto = v / paso - e;
      const f = k === 2 ? resto : Math.max(0, (resto - (1 - 1 / paso)) * paso);
      [0, 1].forEach((n) => g.fillText((e + n) % 10, 32 + k * 64, 64 + (n - f) * 120));
      if (k) { g.save(); g.fillStyle = '#b9ab96'; g.fillRect(k * 64 - 2, 0, 4, 120); g.restore(); }
    }
    tCont.needsUpdate = true;
  }
  pintarContador(0);

  // luces de nivel
  const NL = 15, luces = new THREE.InstancedMesh(new THREE.BoxGeometry(0.056, 0.05, 0.03), new THREE.MeshBasicMaterial(), NL);
  { const m = new THREE.Matrix4(); for (let i = 0; i < NL; i++) luces.setMatrixAt(i, m.setPosition(-0.56 + i * 0.08, 0.553, F + 0.012)); }
  const colLuz = Array.from({ length: NL }, (_, i) => { const d = Math.abs(i - 7); return [new THREE.Color('#5c100b'), new THREE.Color(d > 5 ? '#ff8fb1' : d > 3 ? '#ffc93c' : '#fff6dd')]; });
  radio.add(luces);

  // teclas
  const PINTAS = [
    (g) => { g.beginPath(); g.arc(32, 32, 17, 0, TAU); g.fill(); },
    (g) => { g.beginPath(); g.moveTo(18, 12); g.lineTo(52, 32); g.lineTo(18, 52); g.fill(); },
    (g) => { [6, 32].forEach((x) => { g.beginPath(); g.moveTo(x + 26, 14); g.lineTo(x, 32); g.lineTo(x + 26, 50); g.fill(); }); },
    (g) => { [6, 32].forEach((x) => { g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 26, 32); g.lineTo(x, 50); g.fill(); }); },
    (g) => g.fillRect(16, 16, 32, 32),
    (g) => { g.fillRect(15, 14, 12, 36); g.fillRect(37, 14, 12, 36); },
  ];
  malla(cajaR(1.42, 0.34, 0.08, 0.05), M.negro, 0, 0.335, F + 0.01, radio);
  const geoTecla = cajaR(0.206, 0.25, 0.18, 0.03, 0.014);
  const teclas = PINTAS.map((pinta, i) => {
    const t = new THREE.Group(); t.position.set(-0.555 + i * 0.222, 0.34, F + 0.1); radio.add(t);
    malla(geoTecla, i ? M.crema : M.amarillo, 0, 0, 0, t);
    const c = lienzo(64, 64), g = c.getContext('2d'); g.fillStyle = i ? TINTA : ROJO; pinta(g);
    cartel(c, 0.125, 0.125, 0, 0, 0.092, t);
    t.userData.p = 0;
    return t;
  });
  const REC = 0, PLAY = 1, RAPIDO = 3, STOP = 4;
  function tecla(i, abajo, seg = 0.13) {
    const t = teclas[i], a = t.userData.p, b = abajo ? 1 : 0;
    if (a === b) return Promise.resolve();
    t.userData.p = b;
    clac(abajo ? 0.5 : 0.25);
    return anim(seg, (k) => { t.position.z = F + 0.1 - mezcla(a, b, k) * 0.055; }, salir);
  }
  const toque = async (i) => { await tecla(i, true); await tecla(i, false, 0.2); };

  // pletina: fondo, puerta con bisagra abajo y cristal
  malla(cajaR(1.44, 0.98, 0.05, 0.08), M.negro, 0, 1.13, F + 0.005, radio);
  const puerta = new THREE.Group(); puerta.position.set(0, 0.655, F + 0.03); radio.add(puerta);
  {
    const r = (w, h, q, C) => { const s = new C(), x = w / 2, y = h / 2, m = Math.PI / 2; s.moveTo(-x + q, -y); s.absarc(x - q, -y + q, q, -m, 0); s.absarc(x - q, y - q, q, 0, m); s.absarc(-x + q, y - q, q, m, 2 * m); s.absarc(-x + q, -y + q, q, 2 * m, 3 * m); return s; };
    const s = r(1.38, 0.92, 0.08, THREE.Shape); s.holes.push(r(1.2, 0.77, 0.05, THREE.Path));
    malla(new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 8 }), M.crema, 0, 0.475, 0.01, puerta);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(1.21, 0.78), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, roughness: 0.08 }));
    v.position.set(0, 0.475, 0.142); puerta.add(v);
  }
  let abierta = 0;
  const abrirPuerta = (hasta, seg = 0.4) => { const d = abierta; abierta = hasta; if (d !== hasta) clac(0.35); return anim(seg, (k) => { puerta.rotation.x = mezcla(d, hasta, k) * 0.95; }, hasta ? muelle : entrar); };

  /* ---------- las cintas ---------- */
  const geoCinta = cajaR(1, 0.63, 0.1, 0.04, 0.008), geoCara = new THREE.PlaneGeometry(1, 0.63), geoLomo = new THREE.PlaneGeometry(0.94, 0.086);
  function crearCinta(i, titulo) {
    const g = new THREE.Group(); g.scale.setScalar(ANCHO);
    const i0 = Math.max(0, i), [carcasa] = COLORES[i0];
    malla(geoCinta, plastico(carcasa, 0.42), 0, 0, 0, g);
    const baja = textura(dibujarCinta(titulo, i, 360));
    const cara = new THREE.MeshStandardMaterial({ map: baja, alphaTest: 0.5, roughness: 0.55 });
    const f = new THREE.Mesh(geoCara, cara); f.position.z = 0.0506; f.receiveShadow = true;
    const d = new THREE.Mesh(geoCara, cara); d.position.z = -0.0506; d.rotation.y = Math.PI;
    g.add(f, d);
    if (i >= 0) { // el lomo escrito, que es lo que se ve en el montón
      const c = lienzo(750, 69), x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 750, 69); x.fillStyle = TINTA; x.fillRect(0, 0, 74, 69);
      x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 48px "Bricolage Grotesque", sans-serif'; x.fillText(i + 1, 37, 37);
      x.textAlign = 'left'; x.fillStyle = '#1f3aa8'; x.font = '700 48px Kalam, cursive'; x.fillText(titulo, 92, 40);
      const l = new THREE.Mesh(geoLomo, new THREE.MeshStandardMaterial({ map: textura(c), roughness: 0.6 }));
      l.position.y = -0.3156; l.rotation.x = Math.PI / 2; g.add(l);
    }
    mundo.add(g);
    return { i, g, titulo, cara, baja, fuera: false };
  }
  const nitida = (c, si) => { if (c.cara.map !== c.baja) c.cara.map.dispose(); c.cara.map = si ? textura(dibujarCinta(c.titulo, c.i, movil ? 760 : 1000)) : c.baja; };
  const montones = cintas.map((c) => crearCinta(c.i, c.titulo));
  const primera = crearCinta(-1, 'Para mamá');
  primera.g.visible = false;
  const cinta = (i) => (i < 0 ? primera : montones[i]);
  const sitio = (i) => { // las seis primeras a la izquierda, el resto a la derecha
    const lado = i < 6 ? -1 : 1, base = i < 6 ? 5 : 11;
    let n = 0; for (let k = base; k > i; k--) if (!montones[k].fuera) n++;
    return { p: new THREE.Vector3(lado * 3.18 + Math.sin(i * 5.1) * 0.04, 0.059 + n * 0.1185, 0.3 + Math.cos(i * 3.7) * 0.03), r: giro(-Math.PI / 2, 0, Math.sin(i * 7.3) * 0.07 - lado * 0.1) };
  };
  const volar = (g, p, r, seg, arco = 0, curva = suave) => {
    const p0 = g.position.clone(), q0 = g.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(r);
    return anim(seg, (k) => { g.position.lerpVectors(p0, p, k); g.position.y += Math.sin(Math.PI * Math.min(1, k)) * arco; g.quaternion.slerpQuaternions(q0, q1, k); }, curva);
  };
  const recolocar = (seg) => montones.filter((c) => !c.fuera).forEach((c) => { const s = sitio(c.i); if (c.g.position.distanceTo(s.p) > 0.001) volar(c.g, s.p, s.r, seg, 0, entrar); });
  montones.forEach((c) => { const s = sitio(c.i); c.g.position.copy(s.p); c.g.setRotationFromEuler(s.r); });

  // Ejes y rollos: un solo juego que se pone en la cinta que se esté usando.
  const mecanismo = new THREE.Group();
  const cVent = lienzo(528, 158), tVent = textura(cVent);
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(0.528, 0.158), new THREE.MeshStandardMaterial({ map: tVent, alphaTest: 0.5, roughness: 0.3 }));
  vent.position.z = 0.0514; mecanismo.add(vent);
  const ejes = [-0.18, 0.18].map((x) => {
    const e = new THREE.Group(); e.position.set(x, 0, 0.053);
    e.add(new THREE.Mesh(new THREE.RingGeometry(0.033, 0.053, 32), M.crema));
    for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.011, 0.018), M.crema), a = (k * TAU) / 6; d.position.set(Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0); d.rotation.z = a + Math.PI / 2; e.add(d); }
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.034, 24), new THREE.MeshBasicMaterial({ color: '#0d0c11' })); h.position.z = -0.0006; e.add(h);
    mecanismo.add(e); return e;
  });
  let progreso = 0;
  function pintarRollos(p) {
    progreso = p;
    const g = cVent.getContext('2d'), r = (k) => Math.sqrt(68 ** 2 + (188 ** 2 - 68 ** 2) * k);
    g.clearRect(0, 0, 528, 158); g.save();
    g.beginPath(); g.roundRect(0, 0, 528, 158, 79); g.clip();
    g.fillStyle = '#17151d'; g.fillRect(0, 0, 528, 158);
    [[84, r(1 - p)], [444, r(p)]].forEach(([x, rr]) => {
      g.fillStyle = '#5b3826'; g.beginPath(); g.arc(x, 79, rr, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,220,190,.13)'; g.lineWidth = 1.5;
      for (let k = 62; k < rr; k += 9) { g.beginPath(); g.arc(x, 79, k, 0, TAU); g.stroke(); }
    });
    g.restore(); tVent.needsUpdate = true;
  }
  pintarRollos(0);
  let veloz = 0;
  function avance(p) {
    const d = progreso;
    if (Math.abs(p - d) < 0.002) return;
    if (!quieto) veloz = p > d ? 1 : -1;
    return anim(0.7, (k) => pintarRollos(mezcla(d, p, k))).then(() => { veloz = 0; });
  }

  /* qué cinta se quiere y dónde, y qué hay de verdad */
  let deseo = { c: null, en: null, p: 0 };
  const est = { c: null, en: null, quieta: true };
  let ocupado = null, encendida = 0;
  const luz = (v) => { const d = encendida; encendida = v; return anim(0.5, (k) => dial.material.color.setScalar(mezcla(mezcla(0.42, 1, d), mezcla(0.42, 1, v), k))); };
  dial.material.color.setScalar(0.42);
  const listo = () => est.c === deseo.c && est.en === deseo.en;

  function sincronizar() {
    if (listo()) { if (est.en === 'dentro') avance(deseo.p); return ocupado ?? Promise.resolve(); }
    ocupado ??= (async () => {
      est.quieta = false;
      while (!listo()) {
        const d = { ...deseo };
        if (est.en === 'dentro' && (est.c !== d.c || d.en !== 'dentro')) {
          tecla(PLAY, false); toque(STOP);
          await abrirPuerta(1, 0.32);
          await volar(cinta(est.c).g, BOCA, giro(0.5), 0.38);
          abrirPuerta(0, 0.3);
          est.en = 'mano';
          if (est.c === d.c) await volar(cinta(est.c).g, MANO, giro(-0.06, -0.2), 0.5);
        } else if (est.c !== null && est.c !== d.c) {
          const c = cinta(est.c);
          if (est.c < 0) { await volar(c.g, new THREE.Vector3(0, 5.4, 1.6), giro(0, 2.4, 0.5), 0.55, 0, entrar); c.g.visible = false; }
          else { c.fuera = false; recolocar(0.3); const s = sitio(est.c); await volar(c.g, s.p, s.r, 0.55, 0.7); clac(0.2); }
          nitida(c, false);
          est.c = null; est.en = null;
        } else if (est.c === null) {
          const c = cinta(d.c);
          nitida(c, true); c.g.add(mecanismo); pintarRollos(d.p);
          c.g.visible = true;
          if (d.c >= 0) { c.fuera = true; await volar(c.g, MANO, giro(-0.06, -0.2), 0.85, 0.55); recolocar(0.3); }
          else { c.g.position.set(0, 4.4, 2.1); c.g.setRotationFromEuler(giro(0.2, -2.6, 0.4)); await volar(c.g, MANO, giro(-0.06, -0.2), 1.1, 0, salir); }
          est.c = d.c; est.en = 'mano';
        } else {
          const g = cinta(est.c).g;
          await Promise.all([abrirPuerta(1, 0.4), volar(g, BOCA, giro(0.5), 0.55, 0.1)]);
          await volar(g, DENTRO, giro(0), 0.34, 0, entrar);
          await abrirPuerta(0, 0.26);
          clac(0.8);
          tecla(PLAY, true);
          if (!encendida) luz(1);
          const x = aguja.position.x, a = sitioAguja(Math.max(0, est.c)); anim(0.6, (k) => { aguja.position.x = mezcla(x, a, k); });
          est.en = 'dentro';
        }
      }
      if (est.en === 'dentro') avance(deseo.p);
      est.quieta = true;
    })().finally(() => { ocupado = null; });
    return ocupado;
  }

  /* ---------- pegatinas en la pared: el sonido que sale del aparato ---------- */
  const huecos = [];
  for (let k = 0; k < 6 && huecos.length < preguntas.length; k++) {
    const r = 2.72 + k * 0.5, n = Math.floor((Math.PI * r) / 0.475);
    for (let i = 0; i < n; i++) { const a = Math.PI - ((i + 0.5) / n) * Math.PI; huecos.push([Math.cos(a) * r, 1.05 + Math.sin(a) * r, Math.PI / 2 - a]); }
  }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  const geoPeg = new THREE.PlaneGeometry(0.66, 0.66);
  const pegs = cintas.map((c) => {
    const m = new THREE.InstancedMesh(geoPeg, new THREE.MeshStandardMaterial({ map: textura(dibujarPegatina(c.i, 160)), alphaTest: 0.4, roughness: 0.5 }), c.preguntas.length);
    m.frustumCulled = false; m.receiveShadow = true;
    c.preguntas.forEach((q, j) => m.setMatrixAt(j, m4.makeScale(0, 0, 0)));
    m.userData.preguntas = c.preguntas;
    mundo.add(m); return m;
  });
  const puestas = new Set(), porN = new Map(preguntas.map((q) => [q.n, q]));
  function contar() { const a = cuenta, b = puestas.size; cuenta = b; if (a !== b) anim(0.6, (k) => pintarContador(mezcla(a, b, k))); }
  function pegatina(n, puesta, animado = true) {
    if (puestas.has(n) === puesta) return;
    puesta ? puestas.add(n) : puestas.delete(n);
    const q = porN.get(n), m = pegs[q.cap], [x, y, a] = huecos[n], g = a * 0.5 + Math.sin(n * 9.7) * 0.22;
    const fijar = (s, z = 0, gg = 0) => { m.setMatrixAt(q.j, m4.compose(p3.set(x, y, -1.385 + z), q4.setFromEuler(e3.set(0, 0, g * -1 + gg)), s3.setScalar(Math.max(0, s)))); m.instanceMatrix.needsUpdate = true; };
    if (!animado) fijar(puesta ? 1 : 0);
    else if (puesta) anim(0.5, (k) => fijar(mezcla(2.2, 1, k) * Math.min(1, k * 4), (1 - k) * 1.2, (1 - k) * 0.6), salir);
    else anim(0.3, (k) => fijar(1 - k, k * 0.6, k));
    contar();
  }

  /* ---------- notas que salen de los altavoces ---------- */
  const NN = 34;
  const cNota = lienzo(128, 128);
  { const g = cNota.getContext('2d'); g.fillStyle = '#fff'; g.font = '110px "Segoe UI Symbol", "Noto Sans Symbols 2", sans-serif'; g.beginPath(); g.ellipse(44, 96, 25, 18, -0.4, 0, TAU); g.fill(); g.fillRect(60, 20, 9, 78); g.beginPath(); g.moveTo(60, 20); g.quadraticCurveTo(74, 44, 98, 50); g.quadraticCurveTo(92, 72, 92, 72); g.quadraticCurveTo(90, 56, 69, 52); g.fill(); }
  const notasM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: textura(cNota), alphaTest: 0.5, side: THREE.DoubleSide }), NN);
  notasM.visible = false; notasM.frustumCulled = false; mundo.add(notasM);
  let notas = [];
  function lanzarNotas() {
    if (quieto) return;
    const col = new THREE.Color(), cs = ['#fff', ROJO, '#ffc93c', '#2447c9', '#12a594'];
    notas = Array.from({ length: NN }, (_, i) => { notasM.setColorAt(i, col.set(cs[i % 5])); const l = i % 2 ? 1 : -1; return { x: l * 1.5, y: 1, z: 0.8, vx: l * Math.random() * 0.9 + (Math.random() - 0.5), vy: 1.1 + Math.random() * 1.2, t: -i * 0.07, f: Math.random() * 6 }; });
    notasM.instanceColor.needsUpdate = true; notasM.visible = true;
  }
  function moverNotas(dt) {
    if (!notasM.visible) return;
    let vivas = 0;
    notas.forEach((n, i) => {
      n.t += dt;
      if (n.t > 0) { n.x += n.vx * dt; n.y += n.vy * dt; }
      const s = n.t < 0 ? 0 : Math.min(1, n.t * 4) * Math.min(1, Math.max(0, (3 - n.t) * 1.5));
      if (n.t < 3) vivas++;
      notasM.setMatrixAt(i, m4.compose(p3.set(n.x + Math.sin(n.t * 3 + n.f) * 0.14, n.y, n.z), q4.setFromEuler(e3.set(0, 0, Math.sin(n.t * 4 + n.f) * 0.3)), s3.setScalar(s)));
    });
    notasM.instanceMatrix.needsUpdate = true;
    if (!vivas) notasM.visible = false;
  }

  /* ---------- un «clac» de tecla, hecho con ruido ---------- */
  let ac = null, mudo = true;
  const despertar = () => { try { ac ??= new AudioContext(); ac.resume(); mudo = false; } catch { /* sin sonido */ } };
  addEventListener('pointerdown', despertar, { once: true });
  function clac(fuerza) {
    if (mudo || quieto || !ac || ac.state !== 'running' || escuchando) return;
    const n = Math.floor(ac.sampleRate * 0.05), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.12));
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = 900 + fuerza * 500; f.Q.value = 0.8; v.gain.value = fuerza * 0.35;
    s.connect(f).connect(v).connect(ac.destination); s.start();
  }

  /* ---------- cámara y manos ---------- */
  const cam = { ...POSES.mano }, mano = { g: 0, e: 0, gx: 0, ex: 0 }, puntero = { x: 0, y: 0, tx: 0, ty: 0 };
  let camV = 0, vw = 1, vh = 1, poseActual = 'mano';
  function encuadrar(nombre, seg = 1.1) {
    if (nombre === poseActual && seg) return;
    poseActual = nombre;
    const v = ++camV, a = { ...cam }, b = POSES[nombre];
    mano.gx = mano.ex = 0;
    return anim(seg, (k) => { if (v === camV) for (const c in b) cam[c] = mezcla(a[c], b[c], k); });
  }
  function medir() {
    vw = canvas.clientWidth || 1; vh = canvas.clientHeight || 1;
    render.setSize(vw, vh, false); camara.aspect = vw / vh;
    POSES.mano.alto = vw > 620 ? 2.5 : 1.2; // en pantalla grande cabe el aparato entero detrás
  }
  new ResizeObserver(medir).observe(canvas); medir();
  function colocarCamara() {
    const tan = Math.tan((camara.fov * Math.PI) / 360);
    const d = Math.max(cam.alto / 2 / tan, cam.ancho / 2 / (tan * camara.aspect));
    const el = Math.min(1.2, Math.max(0.015, cam.elev + mano.e + puntero.y * 0.04)), gi = mano.g + puntero.x * 0.09;
    camara.position.set(Math.sin(gi) * Math.cos(el) * d, cam.y + Math.sin(el) * d, cam.z + Math.cos(gi) * Math.cos(el) * d);
    camara.lookAt(0, cam.y, cam.z);
    camara.updateProjectionMatrix();
  }
  let dedo = null;
  canvas.addEventListener('pointerdown', (e) => { dedo = { x: e.clientX, y: e.clientY, g: mano.gx, e: mano.ex, lejos: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* da igual */ } });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { puntero.tx = 0.5 - e.offsetX / vw; puntero.ty = e.offsetY / vh - 0.5; }
    if (!dedo) return;
    const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y;
    if (Math.hypot(dx, dy) > 7) dedo.lejos = true;
    if (dedo.lejos) { mano.gx = Math.max(-0.7, Math.min(0.7, dedo.g - dx * 0.006)); mano.ex = Math.max(-0.1, Math.min(0.7, dedo.e + dy * 0.004)); }
  });
  const rayo = new THREE.Raycaster();
  const soltar = (e) => {
    const t = dedo; dedo = null;
    if (!t || t.lejos || e.type === 'pointercancel') return;
    const r = canvas.getBoundingClientRect();
    rayo.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / vw) * 2 - 1, 1 - ((e.clientY - r.top) / vh) * 2), camara);
    if (est.en === 'mano' && rayo.intersectObject(cinta(est.c).g, true).length) return alTocarCinta?.();
    if (rayo.intersectObject(radio, true).length) return;
    const h = rayo.intersectObjects(pegs)[0], q = h?.object.userData.preguntas[h.instanceId];
    if (q && puestas.has(q.n)) alTocarPegatina?.(q);
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);

  /* ---------- bucle ---------- */
  let ultimo = performance.now(), reloj = 0, lento = false, escuchando = null, sonando = false, nivel = 0;
  function paso(dt) {
    if (quieto && tareas.size) avanzar(99);
    reloj += dt; avanzar(dt); moverNotas(dt);
    const f = 1 - Math.exp(-dt * 6), vivo = quieto ? 0 : 1;
    mano.g += (mano.gx - mano.g) * f; mano.e += (mano.ex - mano.e) * f;
    puntero.x += (puntero.tx - puntero.x) * f * vivo; puntero.y += (puntero.ty - puntero.y) * f * vivo;

    const puesta = est.en === 'dentro' && !ocupado;
    const voz = Math.abs(Math.sin(reloj * 7.3) * Math.sin(reloj * 2.9 + 1) * Math.sin(reloj * 13.7));
    const meta = escuchando ? escuchando() : sonando ? 0.25 + voz * 0.75 : puesta && !quieto ? 0.1 + 0.07 * Math.sin(reloj * 2.2) : 0;
    nivel += (meta - nivel) * (1 - Math.exp(-dt * (meta > nivel ? 26 : 9)));
    const empuje = quieto ? 0 : nivel * (escuchando || sonando ? Math.sin(reloj * 42) * 0.018 + 0.022 : 0.02);
    conos.forEach((c) => { c.position.z = empuje; });
    for (let i = 0; i < NL; i++) luces.setColorAt(i, colLuz[i][Math.abs(i - 7) < nivel * 8.4 ? 1 : 0]);
    luces.instanceColor.needsUpdate = true;
    const v = veloz ? veloz * 16 : puesta && !quieto ? (escuchando || sonando ? 2.6 : 0.8) : 0;
    ejes.forEach((e) => { e.rotation.z -= v * dt; });
    if (est.en === 'mano' && est.quieta && !quieto) {
      const g = cinta(est.c).g;
      g.position.y = MANO.y + Math.sin(reloj * 1.3) * 0.03 * f + (g.position.y - MANO.y) * (1 - f);
      g.rotation.set(-0.06 + Math.sin(reloj * 0.9) * 0.04, mezcla(g.rotation.y, -0.2 + Math.sin(reloj * 0.7) * 0.2, f), Math.sin(reloj * 0.8) * 0.02);
    }
  }
  function dibujar() { colocarCamara(); render.render(mundo, camara); }
  // En un móvil justo se baja la nitidez hasta que vaya fluido.
  const niveles = [render.getPixelRatio(), 1.25, 1, 0.75].filter((n, i, a) => !i || n < a[0]);
  let ni = 0, cuadros = 0, suma = 0;
  function vigilar(ms) {
    if (lento || document.hidden || ms > 400) { cuadros = suma = 0; return; }
    suma += ms;
    if (++cuadros < 40) return;
    if (suma / cuadros > 36 && ni < niveles.length - 1) {
      render.setPixelRatio(niveles[++ni]); medir();
      if (ni === niveles.length - 1) { sol.shadow.mapSize.set(512, 512); sol.shadow.map?.dispose(); sol.shadow.map = null; }
    }
    cuadros = suma = 0;
  }
  render.setAnimationLoop((ahora) => {
    const ms = ahora - ultimo;
    if (lento && ms < 40) return;
    vigilar(ms); ultimo = ahora;
    paso(Math.min(0.1, ms / 1000)); dibujar();
  });
  setInterval(() => { if (document.hidden) avanzar(1); }, 1000); // con la pestaña oculta, las esperas también acaban

  const pedir = (c, en, p = 0) => { deseo = { c, en, p }; return sincronizar(); };
  return {
    regalo() { encuadrar('mano', 0); return pedir(-1, 'mano'); },
    async ponerRegalo(sinNotas) { encuadrar('radio', 1.2); await pedir(-1, 'dentro'); if (!sinNotas) lanzarNotas(); },
    enMano(i) { encuadrar('mano'); return pedir(i, 'mano'); },
    dentro(i, p) { encuadrar('radio'); return pedir(i, 'dentro', p); },
    pared() { // más cerca cuanto menos haya que enseñar
      const r = Math.max(2.72, ...[...puestas].map((n) => Math.hypot(huecos[n][0], huecos[n][1] - 1.05))), alto = r + 1.9;
      POSES.pared = { y: alto / 2 - 0.15, z: -1, ancho: 2 * r + 1.1, alto, elev: 0.02 };
      poseActual = ''; encuadrar('pared', 1.5);
    },
    todas() { encuadrar('todas'); },
    grabar(f) { escuchando = f; tecla(REC, !!f); encuadrar(f ? 'pletina' : 'radio', 0.8); },
    sonar(v) { sonando = v; },
    pegatina, notas: lanzarNotas,
    ritmo(v) { lento = v; },
    movimiento(v) { quieto = !v; },
    _probar(seg = 3) { for (let t = 0; t < seg; t += 1 / 30) paso(1 / 30); dibujar(); }, // para hacer capturas
  };
}
