// 🎨 PAQUETES DE TEXTURAS (idea de Mathias): el bot de texturas cambia CÓMO SE VE todo el mundo, sin cambiar nada del juego.
// Normal, plastilina, peluche y mezcla son de Mathias; píxel y cartón los eligió Claude.
// Cómo funciona: un "mensaje a todos" (scene.traverse) recorre cada objeto y le cambia el dibujo a su material.
// El dibujo se pega a cada objeto según su tamaño en metros (no según su forma): así una casa gigante y un bot chiquito
// tienen los bultitos de plastilina del mismo tamaño. (Este archivo es igual en Rectángulo Verde y en Color Dragons.)

export const PACKS = [
  { id: 'normal',     nombre: 'Normal',     desc: 'El de siempre' },
  { id: 'plastilina', nombre: 'Plastilina', desc: 'Bultitos y huellas de dedos' },
  { id: 'peluche',    nombre: 'Peluche',    desc: 'Todo peludito y suave' },
  { id: 'pixel',      nombre: 'Píxel',      desc: 'Cuadritos de juego retro' },
  { id: 'carton',     nombre: 'Cartón',     desc: 'Cajas de cartón teñidas' },
  { id: 'mezcla',     nombre: 'Mezcla',     desc: 'Cada cosa de un estilo distinto' },   // (idea de Mathias)
];
// Lo guardado puede venir roto o ser de una versión vieja: si no es un paquete que exista, va el normal
export const leerPack = v => (PACKS.some(p => p.id === v) ? v : 'normal');
// El número del teclado (1 a 6) → el paquete (o null si no hay ese número)
export const packDeTecla = n => (PACKS[n - 1] ? PACKS[n - 1].id : null);

// Cada paquete: qué tan grande se ve el dibujo (escala: cuántas veces se repite por metro) y su "receta" para el color
const RECETA = {
  plastilina: { escala: 0.6,  modo: 1, relieve: 0.012 },
  peluche:    { escala: 1.3,  modo: 2, relieve: 0.006 },
  pixel:      { escala: 0.45, modo: 3, relieve: 0.0625 },
  carton:     { escala: 0.6,  modo: 4, relieve: 0.014 },
};

// 🎲 MEZCLA: cada material saca un estilo según su "número de serie" (uuid), así siempre le toca el mismo
export const MEZCLABLES = ['plastilina', 'peluche', 'pixel', 'carton'];
export function estiloDeMezcla(uuid) {
  let h = 0;
  for (const ch of String(uuid)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return MEZCLABLES[h % MEZCLABLES.length];
}

// ---------- 🖌️ Los dibujos (se pintan en un lienzo; gris = no cambia, más claro = más luz, más oscuro = sombrita) ----------
const azar = semilla => () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
// Dibuja algo repetido en los 4 bordes, para que el dibujo no tenga "costuras" al repetirse
function sinCostura(N, dibujar) { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) dibujar(dx, dy); }
function lienzoPack(id) {
  const N = id === 'pixel' ? 16 : 256, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), r = azar(id.length * 7919 + 13);
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, N, N);
  const trazo = (x, y, ang, largo, color, ancho) => sinCostura(N, (dx, dy) => { g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + Math.cos(ang) * largo, y + dy + Math.sin(ang) * largo); g.stroke(); });
  const mancha = (x, y, rad, centro, borde) => sinCostura(N, (dx, dy) => { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad); gr.addColorStop(0, centro); gr.addColorStop(1, borde); g.fillStyle = gr; g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); });
  if (id === 'plastilina') {
    for (let i = 0; i < 70; i++) {   // bultos grandes y abolladuras (como cuando aplastas la plastilina con la mano)
      const claro = r() < 0.55, a = 0.25 + r() * 0.3;
      mancha(r() * N, r() * N, 14 + r() * 40, claro ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`, 'rgba(128,128,128,0)');
    }
    g.lineCap = 'round';
    for (let i = 0; i < 18; i++) {   // pasadas de dedo: rayas anchas y suaves
      const x = r() * N, y = r() * N, ang = r() * Math.PI * 2, largo = 30 + r() * 60;
      trazo(x, y, ang, largo, 'rgba(255,255,255,0.10)', 10); trazo(x + 3, y + 4, ang, largo, 'rgba(0,0,0,0.08)', 4);
    }
    for (let i = 0; i < 4; i++) {    // huellas digitales: rayitas curvas una dentro de otra (bien marcadas)
      const x = r() * N, y = r() * N, ang = r() * Math.PI;
      sinCostura(N, (dx, dy) => {
        g.save(); g.translate(x + dx, y + dy); g.rotate(ang);
        for (let k = 1; k < 11; k++) { g.strokeStyle = 'rgba(30,30,30,0.14)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, k * 2.3, k * 3.3, 0, Math.PI * 0.12, Math.PI * 1.88); g.stroke(); }
        g.restore();
      });
    }
  } else if (id === 'peluche') {
    for (let i = 0; i < 40; i++) mancha(r() * N, r() * N, 10 + r() * 25, r() < 0.5 ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)', 'rgba(128,128,128,0)');   // mechones
    for (let i = 0; i < 11000; i++) { // miles de pelitos (casi todos para el mismo lado, como la tela de un peluche)
      const ang = 1.25 + (r() - 0.5) * 0.9, v = r() < 0.5 ? 255 : 0;
      trazo(r() * N, r() * N, ang, 3 + r() * 7, `rgba(${v},${v},${v},${0.22 + r() * 0.3})`, 1);
    }
  } else if (id === 'pixel') {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 72 + Math.floor(r() * 5) * 28; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 1, 1); }
  } else if (id === 'carton') {   // como la foto de Mathias: casi liso, café clarito parejo, con manchitas suaves
    for (let i = 0; i < 50; i++) mancha(r() * N, r() * N, 20 + r() * 50, r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)', 'rgba(128,128,128,0)');
    for (let y = 0; y < N; y++) { g.fillStyle = `rgba(0,0,0,${0.02 + 0.02 * Math.sin((y / N) * Math.PI * 2 * 24)})`; g.fillRect(0, y, N, 1); }   // ondas casi invisibles
    for (let i = 0; i < 900; i++) { const v = r() < 0.6 ? 0 : 255; trazo(r() * N, r() * N, r() * Math.PI * 2, 1 + r() * 3, `rgba(${v},${v},${v},0.08)`, 1); }   // fibritas
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(N * 0.12, N * 0.6, N * 0.18, N * 0.22);   // una etiquetita
  }
  return c;
}
export function lienzoMuestra(id, color = [47, 174, 78], N = 96) {   // el cuadrito del menú: lo mismo que hace el juego, pero en chiquito
  const c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d');
  if (id === 'normal') { g.fillStyle = `rgb(${color})`; g.fillRect(0, 0, N, N); return c; }
  if (id === 'mezcla') {   // un pedacito de cada estilo
    MEZCLABLES.forEach((m, i) => g.drawImage(lienzoMuestra(m, color, N), (i % 2) * N / 2, Math.floor(i / 2) * N / 2, N / 2, N / 2, (i % 2) * N / 2, Math.floor(i / 2) * N / 2, N / 2, N / 2));
    return c;
  }
  const fuente = lienzoPack(id), M = fuente.width, h = fuente.getContext('2d').getImageData(0, 0, M, M).data;
  const alt = (x, y) => h[(((y % M) + M) % M * M + (((x % M) + M) % M)) * 4] / 255;
  const R = RECETA[id], img = g.createImageData(N, N), paso = Math.max(1, Math.round(R.relieve * M));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const sx = Math.floor(x * M / N * (id === 'pixel' ? 1 : 0.6)), sy = Math.floor(y * M / N * (id === 'pixel' ? 1 : 0.6));
    const d = alt(sx, sy), relieve = d - alt(sx + paso, sy + paso);
    const col = colorPack(R.modo, color.map(v => v / 255), d, relieve);
    for (let k = 0; k < 3; k++) img.data[(y * N + x) * 4 + k] = Math.round(col[k] * 255);
    img.data[(y * N + x) * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
// La receta del color (la MISMA cuenta que hace la tarjeta de video, escrita en JavaScript para la muestra del menú)
export function colorPack(modo, col, d, relieve) {
  const k = (d - 0.5) * 2, mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = v => Math.min(1, Math.max(0, v));
  let c = col.slice();
  if (modo === 1) { const gris = c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114; c = c.map(v => (gris + (v - gris) * 1.3) * (0.97 + k * 0.2) + relieve * 2.4); }
  else if (modo === 2) { c = mez(c, [1, 1, 1], 0.12).map(v => v * (0.5 + d * 1.0) + relieve * 2.5); }
  else if (modo === 3) { c = c.map(v => (Math.floor(v * 4 + 0.5) / 4) * (0.65 + d * 0.7) + relieve * 0.6); }
  else if (modo === 4) { c = mez(c, [0.80, 0.63, 0.42], 0.3).map(v => v * (0.97 + k * 0.3) + relieve * 1.4); }
  return c.map(lim);
}

// ---------- 📢 El "mensaje a todos" ----------
// Los 4 dibujos van juntos en UNA sola textura: cada uno en un canal de color (rojo = plastilina, verde = peluche,
// azul = píxel, transparente = cartón). Así cualquier objeto puede usar cualquier estilo (eso necesita la MEZCLA).
let texJunta = null;
const TPACK = { value: null };
function texturaJunta() {
  if (texJunta) return texJunta;
  const N = 256, datos = new Uint8Array(N * N * 4);
  MEZCLABLES.forEach((id, canal) => {
    const lz = lienzoPack(id), M = lz.width, px = lz.getContext('2d').getImageData(0, 0, M, M).data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) datos[(y * N + x) * 4 + canal] = px[(Math.floor(y * M / N) * M + Math.floor(x * M / N)) * 4];
  });
  const t = new THREE.DataTexture(datos, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return (texJunta = t);
}
// 🐛 Cada material tiene SU PROPIA cajita con su estilo (packModo). Antes todos compartían la del paquete,
// pero Three.js guarda los programas viejos de cada material y, al volver a un estilo, se quedaba con la cajita del
// anterior: por eso a veces Rojo quedaba de cartón y las paredes de peluche. Ahora solo se cambia el número de la cajita.
// packModo: 0 normal · 1 plastilina · 2 peluche · 3 píxel · 4 cartón · 5 mezcla según el lugar (cada pared con el suyo)
const propios = new WeakMap();
function uniformesPropios(m) {
  let u = propios.get(m);
  if (!u) propios.set(m, (u = { tPack: TPACK, packModo: { value: 0 }, packAbollar: { value: 1 } }));
  return u;
}
// 🎲 Mezcla por lugar: la MISMA cuenta que hace la tarjeta de video con la posición del objeto (cada medio metro cambia)
export function estiloPorLugar(x, y, z) {
  const a = Math.floor(x * 2 + 0.5), b = Math.floor(y * 2 + 0.5), c = Math.floor(z * 2 + 0.5);
  return MEZCLABLES[Math.abs(a * 7 + b * 13 + c * 3 + a * c) % 4];
}
const tablaGLSL = clave => { const v = MEZCLABLES.map(id => RECETA[id][clave].toFixed(4)); return `(m == 1 ? ${v[0]} : m == 2 ? ${v[1]} : m == 3 ? ${v[2]} : ${v[3]})`; };
// Cambia el "programa" del material para que mezcle su color con el dibujo, mirando por los 3 lados (triplanar)
function remiendo(m) {
  const U = uniformesPropios(m), antes = m.userData.obcOriginal;
  TPACK.value = texturaJunta();
  const fn = (shader, renderer) => {
    if (antes) antes(shader, renderer);
    Object.assign(shader.uniforms, U);
    // El dibujo va PEGADO A CADA OBJETO (como una calcomanía): se usa la posición del objeto mismo (en metros, con su tamaño),
    // no la del mundo. Si fuera la del mundo, al moverte el dibujo se quedaría quieto y parecería que todo se sacude.
    shader.vertexShader = 'varying vec3 vPackPos;\nvarying vec3 vPackNrm;\nvarying float vPackBorde;\nvarying float vPackModo;\nuniform int packModo;\nuniform float packAbollar;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  vec3 packTam = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
  int pm = packModo;
  if (pm == 5) {   // 🎲 mezcla: el estilo sale de DÓNDE está el objeto (la misma cuenta que estiloPorLugar)
    vec3 o = floor(modelMatrix[3].xyz * 2.0 + 0.5);
    pm = 1 + int(mod(abs(o.x * 7.0 + o.y * 13.0 + o.z * 3.0 + o.x * o.z), 4.0));
  }
  vPackModo = float(pm);
  if (pm == 1 || pm == 2) {   // plastilina y peluche: la superficie se arruga y se abulta (como amasada)
    vec3 wq = position * packTam;
    float arruga = sin(wq.x * 7.3 + sin(wq.z * 5.1)) * sin(wq.y * 6.7 + sin(wq.x * 4.3)) + 0.5 * sin(wq.z * 13.0 + wq.y * 9.0);
    float chico = smoothstep(0.12, 0.6, length(wq));   // las cosas chiquitas (ojos, dientes) casi no se arrugan: si no, las caras se deforman
    transformed += normal * arruga * chico * packAbollar * (pm == 1 ? 0.025 : 0.015);
  } else if (pm == 4) {   // cartón: abolladitas (cajas usadas)
    vec3 wq = position * packTam;
    transformed += normal * sin(wq.x * 3.1 + wq.z * 2.3) * sin(wq.y * 2.7) * 0.008 * packAbollar * smoothstep(0.12, 0.6, length(wq));
  }
  vPackPos = position * packTam;
  vPackNrm = normal;`).replace('#include <project_vertex>', `#include <project_vertex>
  vPackBorde = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-mvPosition.xyz)));   // 1 = en el borde (lo ves de costado)`);
    shader.fragmentShader = `varying vec3 vPackPos;
varying vec3 vPackNrm;
varying float vPackBorde;
varying float vPackModo;
uniform sampler2D tPack;
float canalPack(vec4 t, int m) { return m == 1 ? t.r : m == 2 ? t.g : m == 3 ? t.b : t.a; }   // cada estilo vive en un canal
float alturaPack(vec3 p, vec3 w, int m) { return canalPack(texture2D(tPack, p.yz), m) * w.x + canalPack(texture2D(tPack, p.xz), m) * w.y + canalPack(texture2D(tPack, p.xy), m) * w.z; }
float escalaPack(int m) { return ${tablaGLSL('escala')}; }
float relievePack(int m) { return ${tablaGLSL('relieve')}; }
` + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec3 pw = abs(normalize(vPackNrm)); pw = pw * pw * pw; pw /= (pw.x + pw.y + pw.z + 0.0001);
    int packModo = int(vPackModo + 0.5);
    vec3 pp = vPackPos * escalaPack(packModo);
    if (packModo == 3) pp = floor(pp * 16.0) / 16.0 + 1.0 / 32.0;   // píxel: el dibujo salta de cuadrito en cuadrito
    float d = alturaPack(pp, pw, packModo);
    float relieve = d - alturaPack(pp + vec3(relievePack(packModo)), pw, packModo);   // la "luz" del bulto: si sube hacia la luz, brilla; si baja, sombrita
    float k = (d - 0.5) * 2.0;
    vec3 col = diffuseColor.rgb;
    if (packModo == 1) {          // plastilina: colores vivos y mates, con bultos, pasadas de dedo y huellas
      float gris = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(gris), col, 1.3) * (0.97 + k * 0.2) + relieve * 2.4;
    } else if (packModo == 2) {   // peluche: pelitos claros y oscuros, más suave y clarito
      col = mix(col, vec3(1.0), 0.1) * (0.55 + d * 0.9) + relieve * 2.5;
      col += pow(vPackBorde, 2.5) * 0.45 * (col + 0.35);   // los bordes peluditos brillan suave (como la tela de un peluche)
      // costuras punteadas (como las de un peluche cosido), cada metro y poquito
      vec2 uvS = pw.x > pw.y && pw.x > pw.z ? vPackPos.yz : (pw.y > pw.z ? vPackPos.xz : vPackPos.xy);
      vec2 f = abs(fract(uvS * 0.8) - 0.5);
      float costura = step(0.484, f.x) * step(0.5, fract(uvS.y * 9.0)) + step(0.484, f.y) * step(0.5, fract(uvS.x * 9.0));
      #ifndef USE_MAP
      col *= 1.0 - min(costura, 1.0) * 0.45;   // (las caras y letreros no llevan costuras: Rojo quedaba como con cicatrices)
      #endif
    } else if (packModo == 3) {   // píxel: pocos colores (como las consolas viejas) y cuadritos
      col = floor(col * 4.0 + 0.5) / 4.0 * (0.65 + d * 0.7) + relieve * 0.6;
    } else if (packModo == 4) {   // cartón teñido: cada cosa de su color, como cajas pintadas, con manchitas y fibritas
      col = mix(col, vec3(0.80, 0.63, 0.42), 0.3) * (0.97 + k * 0.3) + relieve * 1.4;   // cartón TEÑIDO (Mathias): cada cosa conserva su color
    }
    #ifdef USE_MAP
    col = mix(diffuseColor.rgb, col, 0.35);   // lo que ya tiene dibujo (caras, letreros, nieve): el estilo se nota más suave, así no se deforman las caras
    #endif
    diffuseColor.rgb = clamp(col, 0.0, 1.0);
  }`);
  };
  fn.esPack = true;   // (marca: este remiendo es nuestro)
  return fn;
}
// En el modo normal el material vuelve a su programa de siempre, pero igual se lleva la cajita (así nunca se pierde)
function sinRemiendo(m) {
  const U = uniformesPropios(m), antes = m.userData.obcOriginal;
  const fn = (shader, renderer) => { if (antes) antes(shader, renderer); Object.assign(shader.uniforms, U); };
  fn.esPack = true;
  return fn;
}
// ABSOLUTAMENTE TODO cambia (idea de Mathias): los bots, tu personaje, los ojos, la nieve, el cielo, lo que brilla…
// Solo se salta lo marcado con sinPack.
const vistos = new Set();
const SIRVE = m => m && (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial || m.isMeshBasicMaterial || m.isMeshToonMaterial)
  && !(m.userData && m.userData.sinPack);
// 🟢 Formas redondeadas (plastilina y peluche, idea de Mathias): cada caja se cambia por una caja con las esquinas redondas
// y muchos puntitos (así se puede arrugar). Solo se ve distinta: los choques del juego siguen usando la caja de siempre.
const REDONDEA = { plastilina: 0.3, peluche: 0.3, carton: 0.08 };   // qué tan redondas (el cartón: apenas gastadas)
const redondas = new Map(), deRedonda = new WeakMap();   // una sola caja redonda por cada caja original (las que se repiten se comparten)
function cajaRedonda(geo, cuanto) {
  const clave = geo.uuid + cuanto;
  if (redondas.has(clave)) return redondas.get(clave);
  const { width: w, height: h, depth: d } = geo.parameters;
  const seg = 6, r = Math.min(0.35, Math.min(w, h, d) * cuanto), nueva = new THREE.BoxGeometry(w, h, d, seg, seg, seg);
  const pos = nueva.attributes.position, nor = nueva.attributes.normal, v = new THREE.Vector3(), adentro = new THREE.Vector3();
  const lim = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    adentro.set(Math.max(-lim.x, Math.min(lim.x, v.x)), Math.max(-lim.y, Math.min(lim.y, v.y)), Math.max(-lim.z, Math.min(lim.z, v.z)));
    const n = v.clone().sub(adentro).normalize();   // hacia dónde mira este puntito de la esquina redonda
    pos.setXYZ(i, adentro.x + n.x * r, adentro.y + n.y * r, adentro.z + n.z * r);
    nor.setXYZ(i, n.x, n.y, n.z);
  }
  nueva.computeBoundingSphere(); nueva.computeBoundingBox();
  nueva.userData.redonda = true;
  deRedonda.set(nueva, geo);   // cada caja redonda recuerda de qué caja salió
  redondas.set(clave, nueva);
  return nueva;
}
// 🐛 La forma original se guarda aquí y NO en userData: cuando el juego copia un objeto (clone), Three.js copia su
// userData como texto, y la copia se quedaba con una forma falsa (solo texto) que rompía todo al cambiar de textura.
const originales = new WeakMap();
function formaPack(o, id, compartido) {
  const mat = Array.isArray(o.material) ? o.material[0] : o.material, e = o.matrixWorld.elements;
  // en la mezcla, la forma va con el estilo que le tocó (por lugar si el material es compartido, si no por el material)
  const estilo = id !== 'mezcla' ? id : compartido ? estiloPorLugar(e[12], e[13], e[14]) : estiloDeMezcla(mat && mat.uuid);
  if (o.userData.packGeo === estilo) return;
  o.userData.packGeo = estilo;
  const g0 = originales.get(o) || deRedonda.get(o.geometry), mia = g0 && o.geometry.userData.redonda;   // (si el juego le cambió la forma después, manda la del juego)
  const original = mia ? g0 : o.geometry;
  if (REDONDEA[estilo] && original.type === 'BoxGeometry' && original.parameters) { originales.set(o, original); o.geometry = cajaRedonda(original, REDONDEA[estilo]); }
  else { if (mia) o.geometry = g0; originales.delete(o); }
}
// Le manda el mensaje a TODOS los objetos de la escena. Solo cambia los que todavía no tienen el paquete puesto
// (por eso se puede llamar seguido: así los objetos que aparecen después también cambian). Devuelve cuántos cambió.
export function aplicarPack(scene, id) {
  id = leerPack(id);
  let cambiados = 0;
  const pendientes = new Set(vistos);   // los que ya cambiamos alguna vez (aunque ahora no estén en la escena)
  const usos = new Map(), mallas = [];  // cuántos objetos usan cada material (las paredes comparten uno)
  scene.traverse(o => {
    if (!o.isMesh) return;
    mallas.push(o);
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) { pendientes.add(m); usos.set(m, (usos.get(m) || 0) + 1); }
  });
  const compartido = m => (usos.get(m) || 0) >= 3;
  for (const o of mallas) {
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    // 🚪 Las cosas PLANAS (la puerta dibujada, carteles) no se arrugan: si no, un pedazo se mete dentro de la pared
    if (o.geometry && (o.geometry.type === 'PlaneGeometry' || o.geometry.type === 'ShapeGeometry'))
      for (const m of mats) if (SIRVE(m)) uniformesPropios(m).packAbollar.value = 0;
    if (!(o.userData && o.userData.sinPack)) formaPack(o, id, compartido(mats[0]));
  }
  for (const m of pendientes) {
    if (!SIRVE(m) || (!m.userData.pack && id === 'normal')) continue;
    // el estilo de este material: en la MEZCLA, los compartidos (paredes, pisos) cambian según el lugar (5)
    // y los propios (cada dragón, tu personaje, los bots) sacan uno fijo según su número de serie
    uniformesPropios(m).packModo.value = id === 'normal' ? 0 : id !== 'mezcla' ? RECETA[id].modo : compartido(m) ? 5 : RECETA[estiloDeMezcla(m.uuid)].modo;
    if (m.userData.pack === id && m.userData.packObc === m.onBeforeCompile) continue;
    vistos.add(m);
    // lo que tenía antes de que lo tocáramos (si es una COPIA de un material ya cambiado, se llevó nuestro remiendo: ese no cuenta)
    if (typeof m.userData.obcOriginal !== 'function') m.userData.obcOriginal = m.onBeforeCompile && !m.onBeforeCompile.esPack ? m.onBeforeCompile : () => {};
    const tipo = id === 'normal' ? 'normal' : 'pack';   // solo hay 2 programas: el de siempre y el remendado
    if (m.userData.packObc !== m.onBeforeCompile || m.userData.packTipo !== tipo) {
      m.onBeforeCompile = tipo === 'normal' ? sinRemiendo(m) : remiendo(m);
      m.customProgramCacheKey = tipo === 'normal' ? () => '' : () => 'pack';
      m.userData.packTipo = tipo; m.needsUpdate = true;
    }
    m.userData.pack = id; m.userData.packObc = m.onBeforeCompile; cambiados++;
  }
  return cambiados;
}
