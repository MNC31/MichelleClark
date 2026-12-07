import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const $ = (id) => document.getElementById(id);
const room = $('room');
const holders = { board: $('board-holder'), news: $('news-holder'), resume: $('resume-holder') };
if (!room || !holders.board || !holders.news || !holders.resume) throw new Error('Room markup missing');

const live = $('board-status');
const backBtn = $('back-to-middle');
const announce = (m) => { if (live) live.textContent = m; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const H = 3.4;

const PANEL = {
  board:  { w: 2.2, px: [1172, 855] },
  news:   { w: 1.0, px: [720, 980] },
  resume: { w: 0.5, px: [620, 820] },
};
for (const k in PANEL) PANEL[k].h = PANEL[k].w * PANEL[k].px[1] / PANEL[k].px[0];

/* ---------- renderers ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
const canvas = renderer.domElement; canvas.className = 'gl-layer';
const cssRenderer = new CSS3DRenderer();
const cssDom = cssRenderer.domElement; cssDom.className = 'css-layer';
room.prepend(canvas); room.prepend(cssDom);

const scene = new THREE.Scene();
const cssScene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 60);
const ROOM_POS = new THREE.Vector3(0, 1.65, 1.0);   // you stand here, in the middle
camera.position.copy(ROOM_POS);

/* ---------- mouse-look state ---------- */
let yaw = 0, pitch = 0;
const YAW_LIMIT = 1.3, PITCH_MIN = -0.35, PITCH_MAX = 0.45;
function applyLook() { camera.rotation.set(pitch, yaw, 0, 'YXZ'); }
applyLook();

/* ---------- helpers ---------- */
const std = (color, rough = 0.7, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const rbox = (w, h, d, mat, r = 0.01) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
function shadowed(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function woodTex(base, dark, rx, ry) {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 150; i++) {
      g.strokeStyle = dark; g.globalAlpha = Math.random() * 0.2; g.lineWidth = Math.random() * 3 + 0.5;
      const y = Math.random() * 512;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(150, y + Math.random() * 14 - 7, 350, y + Math.random() * 14 - 7, 512, y); g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  return t;
}
function signTex(title, sub, bg) {
  return canvasTex(1600, 340, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1600, 340);
    g.strokeStyle = '#a09386'; g.lineWidth = 8; g.strokeRect(14, 14, 1572, 312);
    g.textAlign = 'center';
    g.fillStyle = '#ccc4b8'; g.font = 'italic 130px Georgia, serif'; g.fillText(title, 800, 190);
    g.fillStyle = '#a09386'; g.font = '30px monospace'; g.fillText(sub, 800, 275);
  });
}
function signMesh(w, title, sub, bg) {
  const map = signTex(title, sub, bg);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, w * 340 / 1600),
    new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.6 }));
}
function paperTex() {
  return canvasTex(256, 360, (g) => {
    g.fillStyle = '#d6cfc3'; g.fillRect(0, 0, 256, 360);
    g.fillStyle = '#36302b'; g.font = 'italic 700 30px Georgia'; g.textAlign = 'center'; g.fillText('The Plaza Gazette', 128, 44);
    g.fillRect(16, 56, 224, 3);
    for (let y = 80; y < 340; y += 9) { g.globalAlpha = 0.45; g.fillRect(16, y, 100 + Math.random() * 124, 3); }
  });
}
// invisible "hole" that lets an HTML panel show through the WebGL layer
const holeMat = new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending, side: THREE.DoubleSide });
const hole = (name) => {
  const p = PANEL[name];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), holeMat);
  m.userData.pick = name;
  return m;
};

/* ---------- room shell ---------- */
const floorMap = canvasTex(128, 128, (g) => {
  g.fillStyle = '#a09386'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#897a6c'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
});
floorMap.wrapS = floorMap.wrapT = THREE.RepeatWrapping; floorMap.repeat.set(14, 14);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.55 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), std(0xccc4b8, 0.95));
ceiling.position.set(0, H, 0); ceiling.rotation.x = Math.PI / 2; scene.add(ceiling);

function wall(len, x, z, rotY) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(len, H), std(0xa09386, 0.95));
  m.position.y = H / 2; m.receiveShadow = true; g.add(m);
  const skirt = rbox(len, 0.16, 0.04, std(0x36302b, 0.6)); skirt.position.set(0, 0.08, 0.02);
  const rail = rbox(len, 0.06, 0.03, std(0x66594f, 0.6)); rail.position.set(0, 1.0, 0.015);
  const stripe = rbox(len, 0.08, 0.01, std(0x8e4e46, 0.7), 0.004); stripe.position.set(0, 0.3, 0.006);
  g.add(skirt, rail, stripe);
  scene.add(g);
  return g;
}
// "/ - \" layout
wall(5.1, 0, -4, 0);
const leftWall  = wall(4.0, -3.964, -2.586,  Math.PI / 4);
const rightWall = wall(4.0,  3.964, -2.586, -Math.PI / 4);
wall(5.4, -5.378, 1.514,  Math.PI / 2);
wall(5.4,  5.378, 1.514, -Math.PI / 2);

/* ---------- station 1: information board (left wall) ---------- */
const boardBack = rbox(2.34, 1.74, 0.05, std(0x36302b, 0.6), 0.01);
boardBack.position.set(0, 1.75, 0.03);
const boardHole = hole('board'); boardHole.position.set(0, 1.75, 0.0565);
const boardSign = signMesh(2.4, 'The information board.', 'A FEW THINGS PINNED UP FOR YOU', '#564849');
boardSign.position.set(0, 2.95, 0.02);
const stamp = new THREE.Mesh(new THREE.CircleGeometry(0.3, 48), new THREE.MeshStandardMaterial({
  map: canvasTex(256, 256, (g) => {
    g.fillStyle = '#a09386'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#564849'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke();
    g.fillStyle = '#564849'; g.font = '24px monospace'; g.textAlign = 'center';
    g.fillText('PLEASE', 128, 100); g.fillText('MAKE YOURSELF', 128, 132); g.fillText('AT HOME', 128, 164);
  }), roughness: 0.9 }));
stamp.position.set(1.55, 1.75, 0.012); stamp.rotation.z = -0.14;
leftWall.add(shadowed(boardBack), boardHole, boardSign, stamp);

/* ---------- station 2: newspaper stand (centre wall) ---------- */
const stand = new THREE.Group();
stand.position.set(0, 0, -3.35);
stand.userData.pick = 'news';
const wood = new THREE.MeshStandardMaterial({ map: woodTex('#8a6f58', '#4d3b2c', 2, 1), roughness: 0.6 });
const cabinet = rbox(1.7, 1.0, 0.6, wood, 0.015); cabinet.position.y = 0.5;
const counter = rbox(1.8, 0.05, 0.72, std(0x66594f, 0.5), 0.01); counter.position.y = 1.025;
const pivot = new THREE.Group(); pivot.position.set(0, 1.85, -0.2); pivot.rotation.x = -0.21;
const newsBack = rbox(1.5, 1.6, 0.05, std(0x36302b, 0.6), 0.01);
const newsHole = hole('news'); newsHole.position.set(0, 0, 0.0285);
pivot.add(newsBack, newsHole);
const newsSign = signMesh(1.9, 'The Plaza Gazette', "TAKE ONE · IT'S FREE", '#595a51');
newsSign.position.set(0, 2.95, 0.3);
const signBox = rbox(2.0, 0.5, 0.08, std(0x36302b, 0.6), 0.01); signBox.position.set(0, 2.95, 0.25);
const postL = rbox(0.06, 1.9, 0.06, wood, 0.01); postL.position.set(-0.95, 1.98, 0.28);
const postR = postL.clone(); postR.position.x = 0.95;
stand.add(cabinet, counter, pivot, signBox, newsSign, postL, postR);
const paperMat = new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.9 });
[[-0.55, 0.15], [-0.5, -0.06], [0.5, 0.1]].forEach(([x, r], i) => {
  const p = rbox(0.4, 0.012, 0.55, paperMat, 0.003);
  p.position.set(x, 1.06 + i * 0.014, 0.1); p.rotation.y = r; stand.add(p);
});
scene.add(shadowed(stand));

/* ---------- station 3: desk (right wall) ---------- */
const desk = new THREE.Group();
desk.position.set(0, 0, 0.5);
desk.userData.pick = 'desk';
rightWall.add(desk);
const deskTop = rbox(2.0, 0.06, 0.8, new THREE.MeshStandardMaterial({ map: woodTex('#8a6f58', '#4d3b2c', 2, 1), roughness: 0.55 }), 0.01);
deskTop.position.y = 0.75; desk.add(deskTop);
for (const [x, z] of [[-0.92, -0.34], [0.92, -0.34], [-0.92, 0.34], [0.92, 0.34]]) {
  const leg = rbox(0.06, 0.72, 0.06, std(0x3d3028, 0.7), 0.008); leg.position.set(x, 0.36, z); desk.add(leg);
}
const deskSign = signMesh(2.4, 'The desk.', 'CARDS ON THE LEFT · APPLICATION ON THE RIGHT', '#8e4e46');
deskSign.position.set(0, 2.95, -0.47);
desk.add(deskSign);

// clipboard on an easel (holds the resume)
const clip = new THREE.Group();
clip.position.set(0.55, 0.97, -0.02); clip.rotation.x = -1.1;
clip.userData.pick = 'resume';
const clipBoard = rbox(0.54, 0.7, 0.02, wood, 0.008);
const clipHole = hole('resume'); clipHole.position.z = 0.0115;
const metalClip = rbox(0.16, 0.05, 0.035, std(0xa09386, 0.3, 0.7), 0.006); metalClip.position.set(0, 0.34, 0.02);
clip.add(clipBoard, clipHole, metalClip);
desk.add(clip);
for (const dx of [-0.2, 0.2]) {
  const leg = rbox(0.03, 0.35, 0.03, std(0x3d3028, 0.7), 0.005); leg.position.set(0.55 + dx, 0.955, -0.36); desk.add(leg);
}

// business cards
const cardLinks = {};
document.querySelectorAll('[data-card]').forEach((a) => { cardLinks[a.dataset.card] = a; });
const cards = [];
function cardTex(label, url, bg) {
  return canvasTex(512, 308, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 308);
    g.fillStyle = '#ccc4b8'; g.fillRect(0, 0, 24, 308);
    g.font = 'italic 62px Georgia'; g.fillText(label, 58, 150);
    g.font = '24px monospace'; g.fillText('Michelle Clark', 58, 78);
    g.fillStyle = '#a09386'; g.font = '20px monospace'; g.fillText(url, 58, 250);
    g.fillRect(58, 175, 90, 3);
  });
}
function makeCard(key, label, bg, x, yaw0) {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ'; g.rotation.set(-0.9, yaw0, 0);
  g.position.set(x, 0.835, 0);
  g.userData = { pick: 'card:' + key, baseY: 0.835 };
  const body = rbox(0.24, 0.145, 0.006, std(0xccc4b8, 0.6), 0.002);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.236, 0.141),
    new THREE.MeshStandardMaterial({ map: cardTex(label, cardLinks[key]?.dataset.display || '', bg), roughness: 0.6 }));
  face.position.z = 0.0035;
  g.add(body, face); desk.add(shadowed(g)); cards.push(g);
}
makeCard('linkedin', 'LinkedIn', '#564849', -0.65, 0.08);
makeCard('github', 'GitHub', '#595a51', -0.35, -0.06);
const tray = rbox(0.7, 0.05, 0.08, std(0x36302b, 0.6), 0.008); tray.position.set(-0.5, 0.805, 0.09); desk.add(tray);

// sticky note: rests on the desk, pops up in front of the visitor to be read
const noteCanvas = document.createElement('canvas');
noteCanvas.width = noteCanvas.height = 1024;                 // sharp when enlarged
function drawNote() {
  const g = noteCanvas.getContext('2d');
  g.setTransform(2, 0, 0, 2, 0, 0);                          // draw in 512 units
  g.fillStyle = '#a09386'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#36302b1a'; g.fillRect(0, 0, 512, 56);
  g.fillStyle = '#36302b'; g.textAlign = 'center';
  g.font = '96px "Swanky and Moo Moo", "Caveat", cursive'; g.fillText('Psst!', 256, 170);
  g.font = '52px "Swanky and Moo Moo", "Caveat", cursive';
  g.fillText('Click the', 256, 260);
  g.fillText('business cards', 256, 325);
  g.fillText('and the resume!', 256, 390);
  g.font = '40px "Caveat", cursive'; g.fillText('(they are real links)', 256, 450);
}
drawNote();
const noteTexture = new THREE.CanvasTexture(noteCanvas);
noteTexture.colorSpace = THREE.SRGBColorSpace; noteTexture.anisotropy = 8;
document.fonts?.load('40px "Swanky and Moo Moo"').finally(() => { drawNote(); noteTexture.needsUpdate = true; });
const note = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: noteTexture, roughness: 0.9 }));
note.rotation.x = -Math.PI / 2; note.rotation.z = 0.25;
note.position.set(0.02, 0.782, 0.2); note.receiveShadow = true;
note.userData.pick = 'note';
desk.add(note);
shadowed(desk);

// remember where the note rests, then move it into world space so it can fly to the camera
scene.updateMatrixWorld(true);
const noteRest = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
note.getWorldPosition(noteRest.pos);
note.getWorldQuaternion(noteRest.quat);
scene.attach(note);

let noteHeld = false, noteAnim = null;
const hint = document.querySelector('.hud-hint');
const HINT_DEFAULT = hint ? hint.textContent : '';
function moveNote(pos, quat, scale, ms) {
  noteAnim = {
    p0: note.position.clone(), q0: note.quaternion.clone(), s0: note.scale.x,
    p1: pos, q1: quat, s1: scale, start: performance.now(), ms: reduced ? 1 : ms,
  };
}
function pickUpNote() {
  if (noteHeld || mode !== 'desk') return;
  noteHeld = true;
  const p = poses.desk();
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(p.quat);
  moveNote(p.pos.clone().addScaledVector(fwd, 0.62), p.quat.clone(), 2.6, 550);
  if (hint) hint.textContent = 'CLICK ANYWHERE TO PUT THE NOTE DOWN';
  announce('Sticky note: Psst! Click the business cards and the resume. They are real links.');
}
function putNoteDown() {
  if (!noteHeld) return;
  noteHeld = false;
  moveNote(noteRest.pos.clone(), noteRest.quat.clone(), 1, 500);
  if (hint) hint.textContent = HINT_DEFAULT;
}

/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight(0xcfd2d8, 0x6a5a4c, 1.4));
const sun = new THREE.DirectionalLight(0xffe6c8, 1.3);
sun.position.set(2, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 20 });
scene.add(sun);
for (const [x, z] of [[-3.2, -1.8], [0, -2.2], [3.2, -1.8]]) {
  const p = new THREE.PointLight(0xffd9a8, 8, 9, 2); p.position.set(x, 3.0, z); scene.add(p);
  const fix = rbox(0.9, 0.05, 0.2, new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffe0b0, emissiveIntensity: 2 }), 0.01);
  fix.position.set(x, H - 0.04, z); scene.add(fix);
}

/* ---------- HTML panels placed on the 3D surfaces ---------- */
scene.updateMatrixWorld(true);
const holes = { board: boardHole, news: newsHole, resume: clipHole };
for (const k of Object.keys(holes)) {
  const o = new CSS3DObject(holders[k]);
  holes[k].getWorldPosition(o.position);
  holes[k].getWorldQuaternion(o.quaternion);
  o.scale.setScalar(PANEL[k].w / PANEL[k].px[0]);
  cssScene.add(o);
}
document.querySelector('.resume-photo')?.addEventListener('error', (e) => {
  const d = document.createElement('div'); d.className = 'resume-photo placeholder'; d.textContent = 'm/';
  e.target.replaceWith(d);
});

/* ---------- camera stations ---------- */
const _cam = new THREE.PerspectiveCamera();
const _n = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion();
function lookQuat(pos, target) { _cam.position.copy(pos); _cam.up.set(0, 1, 0); _cam.lookAt(target); return _cam.quaternion.clone(); }

function panelPose(name, fill = 0.86) {
  const h = holes[name]; const { w, h: ph } = PANEL[name];
  h.getWorldPosition(_c); h.getWorldQuaternion(_q); _n.set(0, 0, 1).applyQuaternion(_q);
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const d = Math.max((ph / fill) / (2 * t), (w / 0.92) / (2 * t * camera.aspect));
  const pos = _c.clone().addScaledVector(_n, d);
  return { pos, quat: lookQuat(pos, _c.clone()) };
}
const poses = {
  room: () => ({ pos: ROOM_POS.clone(), quat: new THREE.Quaternion() }),   // facing straight ahead
  board: () => panelPose('board', 0.76),
  news: () => panelPose('news', 0.9),
  resume: () => panelPose('resume', 0.9),
  desk: () => {
    const pos = desk.localToWorld(new THREE.Vector3(0, 1.6, 1.3));
    return { pos, quat: lookQuat(pos, desk.localToWorld(new THREE.Vector3(0, 0.85, -0.05))) };
  },
};
const labels = { room: 'the middle of the room', board: 'the information board', news: 'the newspaper stand', desk: 'the desk', resume: 'the mock resume' };
const contexts = [...document.querySelectorAll('.hud-context')];

let mode = 'room', tween = null;
function flyTo(pos, quat, ms, done) {
  tween = {
    p0: camera.position.clone(), q0: camera.quaternion.clone(), p1: pos, q1: quat,
    start: performance.now(), ms: reduced ? 1 : ms, done,
  };
}

function go(name) {
  if (!poses[name]) return;
  const from = mode;
  if (noteHeld) putNoteDown();
  mode = name;
  canvas.style.pointerEvents = (name === 'board' || name === 'news' || name === 'resume') ? 'none' : '';
  canvas.style.cursor = name === 'room' ? 'grab' : 'default';
  const p = poses[name]();
  flyTo(p.pos, p.quat, 1000, () => {
    if (name === 'room') { yaw = 0; pitch = 0; applyLook(); }
    if (name === 'desk' && from === 'room') pickUpNote();       // note pops up when you walk up to the desk
  });
  backBtn.hidden = name === 'room';
  contexts.forEach((c) => {
    const f = c.dataset.for;
    c.hidden = !(f === name || (f === 'desk' && name === 'resume'));
  });
  announce('Now at ' + labels[name] + '.');
}
backBtn.addEventListener('click', () => go('room'));

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Escape') {
    if (noteHeld) { putNoteDown(); return; }
    if (mode !== 'room' && !document.querySelector('.is-dragging')) go('room');
    return;
  }
  if (document.activeElement && document.activeElement !== document.body) return;
  if (mode === 'room' && !tween) {
    if (e.key === 'ArrowLeft')  { yaw = clamp(yaw + 0.08, -YAW_LIMIT, YAW_LIMIT); applyLook(); }
    if (e.key === 'ArrowRight') { yaw = clamp(yaw - 0.08, -YAW_LIMIT, YAW_LIMIT); applyLook(); }
  }
  if (e.key === '1') go('board');
  if (e.key === '2') go('news');
  if (e.key === '3') go('desk');
});

/* ---------- mouse look + clicking stations ---------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pickAt(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  let o = raycaster.intersectObjects(scene.children, true)[0]?.object;
  while (o) { if (o.userData.pick) return o.userData.pick; o = o.parent; }
  return null;
}

let down = null, hoverCard = null;
canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (down) {
    if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
      down.moved = true; down.lx = down.x; down.ly = down.y;      // include the first few pixels
    }
    if (down.moved && mode === 'room' && !tween) {
      yaw = clamp(yaw + (e.clientX - down.lx) * 0.0045, -YAW_LIMIT, YAW_LIMIT);
      pitch = clamp(pitch + (e.clientY - down.ly) * 0.0045, PITCH_MIN, PITCH_MAX);
      applyLook();
      canvas.style.cursor = 'grabbing';
    }
    down.lx = e.clientX; down.ly = e.clientY;
    return;
  }
  const pick = pickAt(e);
  hoverCard = mode === 'desk' && pick?.startsWith('card:') ? pick : null;
  canvas.style.cursor = pick ? 'pointer' : (mode === 'room' ? 'grab' : 'default');
});
canvas.addEventListener('pointerup', (e) => {
  if (!down) return;
  const wasClick = !down.moved;
  down = null;
  canvas.style.cursor = mode === 'room' ? 'grab' : 'default';
  if (!wasClick || tween) return;
  if (noteHeld) { putNoteDown(); return; }               // click anywhere to put the note down
  const pick = pickAt(e);
  if (!pick) return;
  if (pick === 'note') { if (mode !== 'desk') go('desk'); else pickUpNote(); return; }
  if (pick.startsWith('card:')) {
    if (mode !== 'desk') { go('desk'); return; }
    const a = cardLinks[pick.slice(5)];
    if (a) window.open(a.href, '_blank', 'noopener');
  } else if (poses[pick]) {
    go(pick);                                             // board, news, desk, resume
  }
});
canvas.addEventListener('pointercancel', () => { down = null; });
canvas.style.cursor = 'grab';

/* ---------- resize and loop ---------- */
function resize() {
  const w = room.clientWidth, h = room.clientHeight;
  renderer.setSize(w, h); cssRenderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (mode !== 'room' && !tween) {
    const p = poses[mode](); camera.position.copy(p.pos); camera.quaternion.copy(p.quat);
  }
}
new ResizeObserver(resize).observe(room);
resize();

function frame(now) {
  if (tween) {
    const k = clamp((now - tween.start) / tween.ms, 0, 1);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(tween.p0, tween.p1, e);
    camera.quaternion.copy(tween.q0).slerp(tween.q1, e);
    if (k === 1) { const d = tween.done; tween = null; d?.(); }
  }
    if (noteAnim) {
    const k = clamp((now - noteAnim.start) / noteAnim.ms, 0, 1);
    const e = 1 - Math.pow(1 - k, 3);
    note.position.lerpVectors(noteAnim.p0, noteAnim.p1, e);
    note.position.y += Math.sin(Math.PI * e) * 0.04;      // small hop
    note.quaternion.copy(noteAnim.q0).slerp(noteAnim.q1, e);
    note.scale.setScalar(noteAnim.s0 + (noteAnim.s1 - noteAnim.s0) * e);
    if (k === 1) noteAnim = null;
  }
  for (const c of cards) {
    const want = c.userData.baseY + (hoverCard === c.userData.pick ? 0.03 : 0);
    c.position.y += (want - c.position.y) * 0.2;
  }
  renderer.render(scene, camera);
  cssRenderer.render(cssScene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);