import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const room = document.getElementById('room');
const holder = document.getElementById('screen-holder');
const cursorEl = document.getElementById('virtual-cursor');
const toggleBtn = document.getElementById('camera-toggle');
const live = document.getElementById('desktop-status');
if (!room || !holder) throw new Error('Room markup missing');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DY = 0.79;                       // desk surface height (metres)
const announce = (m) => { if (live) live.textContent = m; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- renderers ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.6;    
const canvas = renderer.domElement;
canvas.className = 'gl-layer';

const cssRenderer = new CSS3DRenderer();
const cssDom = cssRenderer.domElement;
cssDom.className = 'css-layer';
room.prepend(canvas);
room.prepend(cssDom);

const scene = new THREE.Scene();
const cssScene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 50);
camera.position.set(0, 2.1, 3.5);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.55, -0.1);
Object.assign(controls, {
  enableDamping: true, enablePan: false,
  minDistance: 1, maxDistance: 5,
  minPolarAngle: 0.7, maxPolarAngle: Math.PI * 0.52,
  minAzimuthAngle: -0.9, maxAzimuthAngle: 0.9,
});

/* ---------- helpers ---------- */
const std = (color, rough = 0.7, metal = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

function shadowed(obj) {
  obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return obj;
}
function rbox(w, h, d, mat, r = 0.01) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
}
function woodTexture(base, dark, rx, ry) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 150; i++) {
    g.strokeStyle = dark; g.globalAlpha = Math.random() * 0.2; g.lineWidth = Math.random() * 3 + 0.5;
    const y = Math.random() * 512;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(150, y + Math.random() * 14 - 7, 350, y + Math.random() * 14 - 7, 512, y);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function signTexture() {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 340;
  const g = c.getContext('2d');
  g.fillStyle = '#36302b'; g.fillRect(0, 0, 1600, 340);
  g.strokeStyle = '#a09386'; g.lineWidth = 8; g.strokeRect(14, 14, 1572, 312);
  g.textAlign = 'center';
  g.fillStyle = '#a09386'; g.font = '24px monospace';
  g.fillText('A LITTLE SPACE ON THE WORLD WIDE WEB', 800, 72);
  g.fillStyle = '#ccc4b8'; g.font = 'italic 140px Georgia, serif';
  g.fillText('Internet Shack', 800, 215);
  g.fillStyle = '#a09386'; g.font = '28px monospace';
  g.fillText('MEDIA ARTS 213 · PROJECTS, ASSIGNMENTS & DOCUMENTATIONS', 800, 290);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ---------- room ---------- */
const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14),
  new THREE.MeshStandardMaterial({ map: woodTexture('#4b3d33', '#2a211b', 6, 6), roughness: 0.8 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), std(0x66594f, 0.95));
wall.position.set(0, 2.5, -1.0);
scene.add(wall);
const skirting = new THREE.Mesh(new THREE.BoxGeometry(14, 0.14, 0.03), std(0x36302b, 0.6));
skirting.position.set(0, 0.07, -0.985);
scene.add(skirting);

const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.425),
  new THREE.MeshStandardMaterial({ map: signTexture(), roughness: 0.6 }));
sign.position.set(0, 2.5, -0.985);
scene.add(sign);

/* ---------- desk ---------- */
const deskMat = new THREE.MeshStandardMaterial({ map: woodTexture('#8a6f58', '#4d3b2c', 2, 1), roughness: 0.55 });
const deskTop = rbox(3.2, 0.07, 1.4, deskMat, 0.012);
deskTop.position.set(0, DY - 0.035, 0);
scene.add(shadowed(deskTop));
for (const [x, z] of [[-1.5, -0.62], [1.5, -0.62], [-1.5, 0.62], [1.5, 0.62]]) {
  const leg = rbox(0.07, DY - 0.07, 0.07, std(0x3d3028, 0.7), 0.01);
  leg.position.set(x, (DY - 0.07) / 2, z);
  scene.add(shadowed(leg));
}

/* ---------- monitor ---------- */
const cream = std(0xccc4b8, 0.55, 0.05), taupe = std(0xa09386, 0.6), dark = std(0x36302b, 0.6);
const monitor = new THREE.Group();
monitor.position.set(0, DY, -0.25);
monitor.userData.pick = 'monitor';
const BODY_Y = 0.86;

const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.035, 48), taupe);
foot.position.y = 0.0175;
const neck = rbox(0.16, 0.3, 0.12, taupe, 0.02); neck.position.y = 0.185;
const body = rbox(1.56, 1.02, 0.22, cream, 0.05); body.position.y = BODY_Y;
const back = rbox(1.18, 0.78, 0.3, cream, 0.06); back.position.set(0, BODY_Y + 0.02, -0.24);
const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.92), dark);
inner.position.set(0, BODY_Y + 0.05, 0.112);
monitor.add(foot, neck, body, back, inner);

// Screen: "off" glass vs. "on" hole that reveals the HTML desktop behind the WebGL layer
const screenOff = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.84),
  new THREE.MeshStandardMaterial({ color: 0x0c1011, roughness: 0.12, metalness: 0.4 }));
const screenOn = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.84),
  new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, blending: THREE.NoBlending, side: THREE.DoubleSide }));
for (const s of [screenOff, screenOn]) s.position.set(0, BODY_Y + 0.05, 0.114);
screenOn.visible = false;
monitor.add(screenOff, screenOn);

// power button + LED
const power = new THREE.Group(); power.userData.pick = 'power';
const pBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 24), taupe);
pBtn.rotation.x = Math.PI / 2; power.add(pBtn);
power.position.set(0.63, BODY_Y - 0.455, 0.118);
const ledMat = new THREE.MeshStandardMaterial({ color: 0x1b2b17, emissive: 0x6fbf55, emissiveIntensity: 0 });
const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 12), ledMat);
led.position.set(0.55, BODY_Y - 0.455, 0.112);
monitor.add(power, led);
scene.add(shadowed(monitor));
scene.updateMatrixWorld(true);

const screenWorld = new THREE.Vector3();
screenOn.getWorldPosition(screenWorld);

/* ---------- keyboard ---------- */
const keyboard = new THREE.Group();
keyboard.position.set(0, DY, 0.38);
keyboard.userData = { pick: 'keyboard', restY: DY };
const deck = new THREE.Group(); deck.rotation.x = 0.05;
const kbBase = rbox(0.66, 0.03, 0.22, taupe, 0.012); kbBase.position.y = 0.015;
deck.add(kbBase);
const keyMat = std(0xddd5c8, 0.5), accent = std(0x8e4e46, 0.5);
const keyMeshes = new Map();
const rows = [
  { chars: '1234567890', x0: -0.189, z: -0.078 },
  { chars: 'qwertyuiop', x0: -0.189 + 0.01, z: -0.034 },
  { chars: 'asdfghjkl', x0: -0.189 + 0.02, z: 0.01 },
  { chars: 'zxcvbnm', x0: -0.189 + 0.04, z: 0.054 },
];
for (const row of rows) {
  [...row.chars].forEach((ch, i) => {
    const k = rbox(0.036, 0.014, 0.036, keyMat, 0.004);
    k.position.set(row.x0 + i * 0.042, 0.037, row.z);
    k.userData.restY = 0.037;
    deck.add(k); keyMeshes.set(ch, k);
  });
}
const space = rbox(0.26, 0.014, 0.036, accent, 0.004);
space.position.set(0, 0.037, 0.098); space.userData.restY = 0.037;
deck.add(space); keyMeshes.set(' ', space);
keyboard.add(deck);
scene.add(shadowed(keyboard));

const pressed = new Set();
document.addEventListener('keydown', (e) => { pressed.add(e.key.toLowerCase()); });
document.addEventListener('keyup', (e) => { pressed.delete(e.key.toLowerCase()); });

/* ---------- mouse pad, mouse, cable ---------- */
const pad = rbox(0.3, 0.004, 0.26, std(0x564849, 0.95), 0.002);
pad.position.set(0.62, DY + 0.002, 0.38);
scene.add(shadowed(pad));

const mouse = new THREE.Group();
mouse.position.set(0.62, DY + 0.004, 0.38);
mouse.userData = { pick: 'mouse', restY: DY + 0.004 };
const mBody = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), cream);
mBody.scale.set(0.034, 0.02, 0.058); mBody.position.y = 0.01;
const mSplit = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.002, 0.026), dark);
mSplit.position.set(0, 0.0273, -0.03);
mouse.add(mBody, mSplit);
scene.add(shadowed(mouse));

let cable;
const cableMat = std(0x2a2522, 0.8);
const cableEnd = new THREE.Vector3(0.12, DY + 0.006, -0.55);
function updateCable() {
  const a = new THREE.Vector3(mouse.position.x, DY + 0.006, mouse.position.z - 0.06);
  const pts = [a, a.clone().lerp(cableEnd, 0.3), a.clone().lerp(cableEnd, 0.65), cableEnd.clone()];
  pts[1].x += 0.08; pts[2].x -= 0.05;
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0028, 6, false);
  if (!cable) { cable = new THREE.Mesh(geo, cableMat); cable.castShadow = true; scene.add(cable); }
  else { cable.geometry.dispose(); cable.geometry = geo; }
}
updateCable();

/* ---------- lamp ---------- */
const lamp = new THREE.Group();
lamp.position.set(1.45, DY, -0.35);
lamp.userData.pick = 'lamp';
const metal = std(0x897a6c, 0.4, 0.5), rust = std(0x8e4e46, 0.5, 0.2);
const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 40), dark);
lBase.position.y = 0.015;
const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.38, 12), metal);
arm1.position.set(-0.049, 0.03 + 0.184, 0); arm1.rotation.z = 0.26;
const joint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 16), metal);
joint.position.set(-0.098, 0.4, 0);

const ARM2_ANGLE = 0.5;                       
const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 12), metal);
arm2.position.set(-0.098 - Math.sin(ARM2_ANGLE) * 0.18, 0.4 + Math.cos(ARM2_ANGLE) * 0.18, 0);
arm2.rotation.z = ARM2_ANGLE;
const headPos = new THREE.Vector3(-0.098 - Math.sin(ARM2_ANGLE) * 0.36, 0.4 + Math.cos(ARM2_ANGLE) * 0.36, 0);

const head = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 40, 1, true),
  new THREE.MeshStandardMaterial({ color: 0x8e4e46, roughness: 0.45, metalness: 0.2, side: THREE.DoubleSide }));
head.position.copy(headPos); head.rotation.z = -0.7;
const bulbMat = new THREE.MeshStandardMaterial({ color: 0x777777, emissive: 0xffd9a0, emissiveIntensity: 0 });
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 16), bulbMat);
bulb.position.copy(headPos).add(new THREE.Vector3(-0.02, -0.04, 0));
lamp.add(lBase, arm1, joint, arm2, head, bulb);

const lampLight = new THREE.SpotLight(0xffd9a0, 0, 4, 0.8, 0.6, 2);
lampLight.position.copy(bulb.position);
lampLight.castShadow = true; lampLight.shadow.mapSize.set(1024, 1024); lampLight.shadow.bias = -0.0005;
lampLight.target.position.set(-0.8, 0, 0.45);
lamp.add(lampLight, lampLight.target);
scene.add(shadowed(lamp));
lampLight.castShadow = true;

let lampOn = false;
function setLamp(on) {
  lampOn = on;
  lampLight.intensity = on ? 25 : 0;
  bulbMat.emissiveIntensity = on ? 3 : 0;
  announce(on ? 'Desk lamp on.' : 'Desk lamp off.');
}

/* ---------- desk clutter ---------- */
const mug = new THREE.Group();
const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 32), rust); mugBody.position.y = 0.045;
const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 20, Math.PI), rust);
mugHandle.position.set(0.04, 0.045, 0); mugHandle.rotation.z = -Math.PI / 2;
mug.add(mugBody, mugHandle);
mug.position.set(-1.15, DY, 0.2);
mug.userData = { pick: 'mug', restY: DY };
scene.add(shadowed(mug));

const book = rbox(0.22, 0.025, 0.3, std(0x595a51, 0.9), 0.004);
book.position.set(-0.95, DY + 0.0125, -0.2);
book.rotation.y = 0.35;
book.userData = { pick: 'book', restY: DY + 0.0125 };
scene.add(shadowed(book));

/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight(0xb5bac2, 0x4a3f37, 1.5));   // was 0.55
const sun = new THREE.DirectionalLight(0xffe8cc, 1.6);            // was 0.55
sun.position.set(-3, 4, 3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005;
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 });
scene.add(sun);

const fill = new THREE.DirectionalLight(0xcfd8e6, 0.6);           // soft front fill, no shadows
fill.position.set(3, 2.5, 4);
scene.add(fill);

const screenLight = new THREE.PointLight(0x9fd6d0, 0, 2.5, 2);
screenLight.position.set(0, DY + 0.91, 0.35);
scene.add(screenLight);

/* ---------- desktop screen on the monitor (CSS3D) ---------- */
const cssObj = new CSS3DObject(holder);
cssObj.position.copy(screenWorld);
cssObj.scale.setScalar(1.38 / 920);          // 920 px wide design -> 1.38 m
cssScene.add(cssObj);

let powered = false;
function setPower(on) {
  powered = on;
  holder.style.visibility = on ? 'visible' : 'hidden';
  holder.classList.remove('booting');
  if (on) { void holder.offsetWidth; holder.classList.add('booting'); }
  screenOn.visible = on; screenOff.visible = !on;
  ledMat.emissiveIntensity = on ? 2 : 0;
  screenLight.intensity = on ? 1.6 : 0;
  syncCursor();
  announce(on ? 'Computer on.' : 'Computer off.');
}

/* ---------- virtual cursor (driven by the desk mouse) ---------- */
const PX_PER_M = 3200;
const vpos = { x: 200, y: 150 };
function syncCursor() {
  vpos.x = clamp(vpos.x, 0, 918); vpos.y = clamp(vpos.y, 0, 558);
  cursorEl.style.left = vpos.x + 'px'; cursorEl.style.top = vpos.y + 'px';
  cursorEl.style.display = powered && !seated ? 'block' : 'none';
}
let lastTap = 0;
function virtualClick() {
  if (!powered) return;
  const r = cursorEl.getBoundingClientRect();
  const prev = canvas.style.pointerEvents;
  canvas.style.pointerEvents = 'none';
  const el = document.elementFromPoint(r.left + 1, r.top + 1);
  canvas.style.pointerEvents = prev;
  if (!el || !holder.contains(el)) return;
  const o = { bubbles: true, cancelable: true, view: window };
  const now = performance.now();
  el.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 }));
  if (now - lastTap < 350) el.dispatchEvent(new MouseEvent('dblclick', { ...o, detail: 2 }));
  lastTap = now;
}

/* ---------- camera moves ---------- */
let seated = false, tween = null, saved = null;
function flyTo(pos, target, ms, done) {
  tween = {
    p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target,
    start: performance.now(), ms: reduced ? 1 : ms, done,
  };
}
function seatPose() {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dH = (0.84 / 0.86) / (2 * t);
  const dW = (1.38 / 0.9) / (2 * t * camera.aspect);
  const d = Math.max(dH, dW);
  return { pos: new THREE.Vector3(screenWorld.x, screenWorld.y, screenWorld.z + d), target: screenWorld.clone() };
}
function sit() {
  if (seated) return;
  seated = true;
  saved = { pos: camera.position.clone(), target: controls.target.clone() };
  controls.enabled = false;
  room.classList.add('seated');
  toggleBtn.textContent = 'STAND UP';
  const p = seatPose();
  flyTo(p.pos, p.target, 1100);
  setTimeout(() => { if (seated && !powered) setPower(true); }, reduced ? 0 : 700);
  syncCursor();
}
function stand() {
  if (!seated) return;
  seated = false;
  room.classList.remove('seated');
  toggleBtn.textContent = 'SIT AT THE DESK';
  flyTo(saved.pos, saved.target, 1000, () => { controls.enabled = true; });
  syncCursor();
}
toggleBtn.addEventListener('click', () => (seated ? stand() : sit()));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && seated && !document.querySelector('.moving-window')) stand();
});

/* ---------- picking and dragging ---------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DY);
const hit = new THREE.Vector3();

function setRay(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
}
function pickAt(e) {
  setRay(e);
  const first = raycaster.intersectObjects(scene.children, true)[0];
  let o = first?.object;
  while (o) { if (o.userData.pick) return o.userData.pick; o = o.parent; }
  return null;
}
function planePoint(e) {
  setRay(e);
  return raycaster.ray.intersectPlane(deskPlane, hit) ? hit.clone() : null;
}

const movables = {
  keyboard: { obj: keyboard, x: [-1.25, 1.25], z: [0.05, 0.6] },
  mouse:    { obj: mouse,    x: [-1.45, 1.45], z: [-0.45, 0.62] },
  mug:      { obj: mug,      x: [-1.45, 1.45], z: [-0.62, 0.62] },
  book:     { obj: book,     x: [-1.45, 1.45], z: [-0.62, 0.62] },
};
// areas objects can't enter: monitor foot, lamp base
const noGo = [
  { x: [-0.32, 0.32], z: [-0.55, -0.02] },
  { x: [1.3, 1.62],   z: [-0.5, -0.1] },
];
const blocked = (x, z) => noGo.some(r => x > r.x[0] && x < r.x[1] && z > r.z[0] && z < r.z[1]);

let down = null, drag = null;
canvas.addEventListener('pointerdown', (e) => {
    if (seated || e.button !== 0) return;
    const pick = pickAt(e);
    down = { x: e.clientX, y: e.clientY, pick, moved: false };
    if (movables[pick]) {
        const obj = movables[pick].obj;
        const p = planePoint(e);
        if (!p) return;
        e.stopImmediatePropagation();
        canvas.setPointerCapture(e.pointerId);
        controls.enabled = false;
        drag = { obj, pick, off: p.sub(obj.position).setY(0) };
        canvas.style.cursor = 'grabbing';
    }
}, { capture: true });

canvas.addEventListener('pointermove', (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true;
    if (drag) {
        const p = planePoint(e);
        if (!p) return;
        const m = movables[drag.pick], o = drag.obj.position;
        const nx = clamp(p.x - drag.off.x, m.x[0], m.x[1]);
        const nz = clamp(p.z - drag.off.z, m.z[0], m.z[1]);
        const px = o.x, pz = o.z;
        if (!blocked(nx, nz)) { o.x = nx; o.z = nz; }
        else if (!blocked(nx, o.z)) o.x = nx;      // slide along the edge
        else if (!blocked(o.x, nz)) o.z = nz;
        if (drag.pick === 'mouse') {
        vpos.x += (o.x - px) * PX_PER_M;
        vpos.y += (o.z - pz) * PX_PER_M;
        syncCursor();
        updateCable();
        }
        return;
    }
    if (!seated) {
        const pick = pickAt(e);
        canvas.style.cursor = movables[pick] ? 'grab' : pick ? 'pointer' : 'default';
    }
});

canvas.addEventListener('pointerup', (e) => {
    if (drag) {
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
        if (!down.moved && drag.pick === 'mouse') {
            virtualClick();
            mBody.material = accent;
            setTimeout(() => { mBody.material = cream; }, 120);
        }
        drag = null; controls.enabled = !seated; canvas.style.cursor = 'grab';
    } else if (down && !down.moved) {
        if (down.pick === 'lamp') setLamp(!lampOn);
        else if (down.pick === 'power') setPower(!powered);
        else if (down.pick === 'monitor') sit();
    }
    down = null;
});

// scroll while holding an object to rotate it
canvas.addEventListener('wheel', (e) => {
  if (!drag) return;
  e.preventDefault();
  drag.obj.rotation.y += e.deltaY * 0.003;
}, { passive: false });

/* ---------- resize and loop ---------- */
function resize() {
  const w = room.clientWidth, h = room.clientHeight;
  renderer.setSize(w, h); cssRenderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (seated && !tween) { const p = seatPose(); camera.position.copy(p.pos); controls.target.copy(p.target); }
}
new ResizeObserver(resize).observe(room);
resize();

function frame(now) {
    if (tween) {
        const k = clamp((now - tween.start) / tween.ms, 0, 1);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        camera.position.lerpVectors(tween.p0, tween.p1, e);
        controls.target.lerpVectors(tween.t0, tween.t1, e);
        if (k === 1) { const d = tween.done; tween = null; d?.(); }
    }
    for (const m of Object.values(movables)) {
        const o = m.obj;
        const want = o.userData.restY + (drag && drag.obj === o ? 0.035 : 0);
        o.position.y += (want - o.position.y) * 0.25;
    }
    for (const [ch, mesh] of keyMeshes) {
        const want = mesh.userData.restY - (pressed.has(ch) ? 0.006 : 0);
        mesh.position.y += (want - mesh.position.y) * 0.5;
    }
    controls.update();
    renderer.render(scene, camera);
    cssRenderer.render(cssScene, camera);
    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setPower(false);
setLamp(false);