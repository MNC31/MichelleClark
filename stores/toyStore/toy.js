//back to plaza button
const HOME_URL = '../../homepage.html';

// assets
const MEDIA_DIR  = '../../assets/3DprojectMedia/';   // pictures and videos
const MODEL_DIR  = '../../assets/models/';           // .glb models


/*
  PROJECT LIST
  model = a .glb file   -> the real model stands on the pedestal
  image = a picture     -> shown in a 3D picture frame
  video = a video       -> shown on a 3D TV
  side  = which side of the aisle: 'L' left, 'R' right, 'END' end wall
*/
const PROJECTS = [
  {
    n: 1, title: 'Spaceship', icon: 'ship', side: 'L',
    model: null,
    image: MEDIA_DIR + 'spaceship.webp',
    imageLabel: 'Blender screenshot (work in progress)',
    video: null,
    tools: 'Blender', year: 2026,
    desc: 'My first Blender project, shown as a screenshot inside Blender'
  },
  {
    n: 2, title: 'Table', icon: 'table', side: 'R',
    model: MODEL_DIR + 'table.glb',
    image: null,
    video: null,
    tools: 'Blender', year: 2026,
    desc: 'My second Blender project. The model has no materials, so it is shown clay-style.'
  },
  {
    n: 3, title: 'Pen', icon: 'pen', side: 'L',
    model: MODEL_DIR + 'pen.glb',
    image: null,
    video: null,
    tools: 'Blender', year: 2026,
    desc: 'My third Blender project, modeled and given materials.'
  },
  {
    n: 4, title: 'Robot', icon: 'robot', side: 'R',
    model: MODEL_DIR + 'robot.glb',
    image: null,
    video: MEDIA_DIR + 'robot.mp4',
    tools: 'Blender', year: 2026,
    desc: 'My fourth Blender project, a modeled, textured and animated robot.'
  },
  {
    n: 5, title: 'Lego', icon: 'lego', side: 'L',
    model: MODEL_DIR + 'lego.glb',
    image: null,
    video: MEDIA_DIR + 'lego.mp4',
    tools: 'Blender', year: 2026,
    desc: 'My fifth Blender project, a modeled Lego design to showcase Blender animation progress.'
  },
  {
    n: 6, title: 'Pears', icon: 'pears', side: 'R',
    model: MODEL_DIR + 'pears.glb',
    image: MEDIA_DIR + 'pears.webp',
    imageLabel: 'Final render',
    video: null,
    tools: 'Blender', year: 2026,
    desc: 'My sixth Blender project, a still life with created materials from an image. Rotate the model or see the final render.'
  },
  {
    n: 7, title: 'Balcony', icon: 'balcony', side: 'L',
    model: MODEL_DIR + 'balcony.glb',
    image: MEDIA_DIR + 'balcony.webp',
    imageLabel: 'Blender screenshot with reference image',
    video: null,
    tools: 'Blender', year: 2026,
    desc: 'My seventh Blender project, a balcony built from a reference image. The screenshot shows the reference inside Blender.'
  },
  {
    n: 8, title: 'Apartment', icon: 'apartment', side: 'R',
    model: null,
    image: null,
    video: MEDIA_DIR + 'apartment.mp4',
    tools: 'Unreal Engine', year: 2026,
    desc: 'A cinematic made in Unreal Engine using the Blender projects: Table, Pen, Pears.'
  },
  {
    n: 9, title: 'Final Project', icon: 'final', side: 'END',
    model: null,
    image: null,
    video: null,
    soon: true,                    // shows "COMING SOON" instead
    tools: 'Unreal Engine', year: 2026,
    desc: 'Coming soon.'
  }
];


/*   2. ROOM SIZE AND CAMERA STOPS  (all numbers are pixels) */

const HALF    = 400;      // half the width of the aisle
const H       = 480;      // wall height
const Z_START = 900;      // where the aisle begins
const Z_END   = -3200;    // where the end wall is
const SPACING = 700;      // distance between pairs of projects
const P       = 500;      // camera depth (smaller = stronger 3D)

const LEN = Z_START - Z_END;
const ZC  = (Z_START + Z_END) / 2;
const FLOOR_Y = H / 2;    // y position of the floor

// Camera stops (distance along the aisle):
//   0 = entrance, No.1 and No.2 straight ahead
//   1 to 4 = standing beside each pair
//   5 = end wall
const STOPZ = [700, 0, -700, -1400, -2100, -2500];
const STOPS = STOPZ.length;

const pairZ = pair => -SPACING * pair;

// When you turn to a wall, camera slides and drops so the whole pedestal and object fit on screen.
const LOOK_SHIFT_X = 100;   // sideways slide (pixels)
const LOOK_SHIFT_Y = 70;    // how much lower the camera gets

// Sizes of the display objects
const PED_X = 290;        // how far from the aisle center the pedestals stand
const PED_W = 130;        // pedestal width and depth
const PED_H = 110;        // pedestal height
const PED_TOP = FLOOR_Y - PED_H;   // y position of the pedestal's top surface
const MODEL_SIZE = 240;   // size of the model viewer on top of a pedestal

// Colors (match toy.css)
const C = {
  coral:   '#c98a78',
  mustard: '#d3b46e',
  teal:    '#7fa8a2',
  sky:     '#9db6c8',
  mint:    '#b2c7b3',
  plum:    '#86697f',
  ink:     '#4a3d38',
  cream:   '#efe5cf'
};


/*   3. TOY ICONS (a drawing shown only while a model is still loading)  */

const rect = (x, y, w, h, fill, radius = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${C.ink}" stroke-width="2.5"/>`;

const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${C.ink}" stroke-width="2.5"/>`;

const ICONS = {

  ship: `
    <path d="M50 6 C66 22 68 48 62 70 H38 C32 48 34 22 50 6Z" fill="${C.sky}" stroke="${C.ink}" stroke-width="2.5"/>
    ${circle(50, 34, 8, C.cream)}
    <path d="M38 56 L22 78 L38 72Z M62 56 L78 78 L62 72Z" fill="${C.coral}" stroke="${C.ink}" stroke-width="2.5"/>
    <path d="M42 72 H58 L50 92Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2.5"/>`,

  table: `
    ${rect(12, 34, 76, 12, C.mustard)}
    ${rect(20, 46, 8, 40, C.coral, 2)}
    ${rect(72, 46, 8, 40, C.coral, 2)}
    ${rect(36, 46, 6, 32, C.coral, 2)}`,

  pen: `
    <g transform="rotate(35 50 50)">
      ${rect(42, 6, 16, 70, C.teal, 4)}
      <path d="M42 76 H58 L50 94Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>
      ${rect(42, 6, 16, 12, C.plum, 4)}
    </g>`,

  robot: `
    ${rect(30, 14, 40, 32, C.sky, 6)}
    ${circle(41, 30, 5, C.cream)}
    ${circle(59, 30, 5, C.cream)}
    <line x1="50" y1="14" x2="50" y2="4" stroke="${C.ink}" stroke-width="3"/>
    ${circle(50, 4, 3, C.coral)}
    ${rect(26, 50, 48, 34, C.mustard, 6)}
    ${rect(14, 52, 10, 26, C.coral, 4)}
    ${rect(76, 52, 10, 26, C.coral, 4)}
    ${rect(34, 84, 12, 10, C.teal, 2)}
    ${rect(54, 84, 12, 10, C.teal, 2)}`,

  lego: `
    ${rect(10, 40, 80, 44, C.coral, 5)}
    ${rect(18, 26, 16, 14, C.coral, 3)}
    ${rect(42, 26, 16, 14, C.coral, 3)}
    ${rect(66, 26, 16, 14, C.coral, 3)}`,

  pears: `
    <path d="M34 30 C46 30 46 44 54 58 C60 82 12 86 14 62 C16 46 28 44 34 30Z" fill="${C.mint}" stroke="${C.ink}" stroke-width="2.5"/>
    <path d="M68 24 C78 24 78 36 84 48 C90 70 50 74 52 56 C54 42 62 38 68 24Z" fill="${C.mustard}" stroke="${C.ink}" stroke-width="2.5"/>
    <path d="M34 30 L36 16 M68 24 L70 10" stroke="${C.ink}" stroke-width="3"/>`,

  balcony: `
    ${rect(8, 10, 84, 10, C.plum, 2)}
    ${rect(8, 70, 84, 12, C.plum, 2)}
    ${[16, 28, 40, 52, 64, 76].map(x => rect(x, 20, 6, 50, C.cream, 1)).join('')}
    ${rect(8, 82, 84, 8, C.coral, 2)}`,

  apartment: `
    ${rect(18, 10, 64, 82, C.sky, 3)}
    ${[0, 1, 2, 3].map(row => [0, 1, 2].map(col => rect(26 + col * 20, 18 + row * 19, 12, 12, (row + col) % 2 ? C.mustard : C.cream, 1) ).join('')).join('')}`,

  final: `
    ${rect(18, 20, 64, 64, C.plum, 8)}
    <text x="50" y="68" text-anchor="middle" font-family="Trebuchet MS" font-weight="bold" font-size="46" fill="${C.cream}">?</text>`
};

const toyHTML = name => `<svg viewBox="0 0 100 100">${ICONS[name]}</svg>`;


/*  4. SMALL HELPER FUNCTIONS  */

// Shortcut for document.getElementById
const $ = id => document.getElementById(id);

// Creates a <div> with a class and CSS values, adds it to "parent", returns it
function el(className, css, parent, html) {
  const div = document.createElement('div');
  div.className = className;

  for (const key in css) {
    div.style[key] = (typeof css[key] === 'number') ? css[key] + 'px' : css[key];
  }

  if (html !== undefined) div.innerHTML = html;
  parent.appendChild(div);
  return div;
}

// Which tab a project should open on first: model, then image, then video
const firstTab = p => p.model ? 'model' : p.image ? 'image' : p.video ? 'video' : null;

/*  Builds a real 3D box out of flat faces.  */
function makeBox(parent, { w, h, d, x, y, z, ry = 0, faces }) {
  const box = el('box3d', {}, parent);
  box.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg)`;

  // [face width, face height, how to move it into place]
  const layout = {
    front: [w, h, `translateZ(${d / 2}px)`],
    back:  [w, h, `rotateY(180deg) translateZ(${d / 2}px)`],
    right: [d, h, `rotateY(90deg) translateZ(${w / 2}px)`],
    left:  [d, h, `rotateY(-90deg) translateZ(${w / 2}px)`],
    top:   [w, d, `rotateX(90deg) translateZ(${h / 2}px)`]
  };

  for (const name in faces) {
    const [fw, fh, transform] = layout[name];
    const f = faces[name];
    const face = el('bf ' + (f.cls || ''), { width: fw, height: fh, left: -fw / 2, top: -fh / 2, transform: transform }, box, f.html || '');
    if (f.click) face.onclick = f.click;
  }
  return box;
}


/*    5. BUILD THE AISLE (walls, floor, ceiling)  */

// Sets a surface's size and its position in 3D space
function place(node, width, height, transform) {
  Object.assign(node.style, {
    width:  width + 'px',
    height: height + 'px',
    left:   -width / 2 + 'px',
    top:    -height / 2 + 'px',
    transform: transform
  });
}

const leftWall  = $('lwall');
const rightWall = $('rwall');
const endWall   = $('endwall');
const floor     = $('floor');
const ceiling   = $('ceiling');
const roomEl    = $('room');

// Give each wall its style and a baseboard
[leftWall, rightWall, endWall].forEach(wall => {
  wall.classList.add('wall');
  el('base', {}, wall);
});

place(leftWall,  LEN,      H,   `translate3d(${-HALF}px, 0, ${ZC}px) rotateY(90deg)`);
place(rightWall, LEN,      H,   `translate3d(${HALF}px, 0, ${ZC}px) rotateY(-90deg)`);
place(endWall,   HALF * 2, H,   `translate3d(0, 0, ${Z_END}px)`);
place(floor,     HALF * 2, LEN, `translate3d(0, ${FLOOR_Y}px, ${ZC}px) rotateX(90deg)`);
place(ceiling,   HALF * 2, LEN, `translate3d(0, ${-H / 2}px, ${ZC}px) rotateX(90deg)`);

// Ceiling light panels, one every 350px along the aisle
for (let z = 800; z > Z_END; z -= 350) {
  el('tile', { left: HALF - 110, top: z - ZC + LEN / 2 - 40, width: 220, height: 80 }, ceiling);
}

// Sign over the end wall
el('bigsign', {}, endWall, 'FINAL PROJECT');


/*    6. POP-UP WINDOW (LIGHTBOX)  */

const lightbox = $('lightbox');

// Short "Coming soon!" message
function toast() {
  const t = $('toast');
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.hidden = true, 1800);
}

// Opens the pop-up for a project. "tab" = which tab to show first.
function openBox(p, tab) {
  $('lb-title').textContent = `No.${p.n} · ${p.title}`;
  $('lb-meta').textContent  = `${p.tools} · ${p.year}`;
  $('lb-desc').textContent  = p.desc;

  // Only make tabs for the things this project actually has
  const tabs = [];
  if (p.model) tabs.push(['model', '3D MODEL']);
  if (p.image) tabs.push(['image', 'IMAGE']);
  if (p.video) tabs.push(['video', 'VIDEO']);

  const bar = $('lb-tabs');
  bar.innerHTML = '';

  tabs.forEach(([key, label]) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.dataset.k = key;
    button.onclick = () => showTab(p, key);
    bar.appendChild(button);
  });

  showTab(p, tab || tabs[0][0]);
  lightbox.hidden = false;
}

// Fills the pop-up with the model, image or video
function showTab(p, key) {
  document.querySelectorAll('#lb-tabs button').forEach(b => b.classList.toggle('on', b.dataset.k === key));

  const area = $('lb-media');
  area.innerHTML = '';

  const showMessage = text => {
    area.innerHTML = `<div class="msg">${text}</div>`;
  };

  if (key === 'model') {
    const viewer = document.createElement('model-viewer');
    viewer.setAttribute('src', p.model);
    viewer.setAttribute('camera-controls', '');
    viewer.setAttribute('auto-rotate', '');
    viewer.setAttribute('shadow-intensity', '1');
    viewer.setAttribute('exposure', '1.1');
    viewer.addEventListener('error', () => showMessage('Model file not found.<br>Looking for <code>' + p.model + '</code>'));
    area.appendChild(viewer);

  } else if (key === 'image') {
    const img = new Image();
    img.alt = p.title;
    img.onerror = () => showMessage('Image not found.<br>Looking for <code>' + p.image + '</code>');
    img.src = p.image;
    area.appendChild(img);

  } else {
    const video = document.createElement('video');
    video.controls = true;
    video.loop = true;
    video.autoplay = true;
    video.onerror = () => showMessage('Video not found.<br>Looking for <code>' + p.video + '</code>');
    video.src = p.video;
    area.appendChild(video);
  }
}

function closeBox() {
  lightbox.hidden = true;
  $('lb-media').innerHTML = '';
}

$('lb-close').onclick = closeBox;
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeBox(); });
$('plaza-btn').href = HOME_URL;

// What happens when a pedestal or model is clicked
const openProject = p => p.soon ? toast() : openBox(p, firstTab(p));


/*    7. 3D OBJECTS  */

const billboards = [];     // objects that always turn to face you (the models)

// ---- Pedestal: a solid 3D block with the project name on every side ----
function buildPedestal(p, x, z) {
  const chips = p.soon ? 'COMING SOON' : [p.model ? '3D' : '', p.image ? 'IMG' : '', p.video ? 'VID' : ''].filter(Boolean).join(' · ');

  const label = `<div>No.${p.n}<br>${p.title.toUpperCase()}<small>${chips}</small></div>`;
  const click = () => openProject(p);

  makeBox(roomEl, {
    w: PED_W, h: PED_H, d: PED_W,
    x: x, y: FLOOR_Y - PED_H / 2, z: z,
    faces: {
      front: { cls: 'ped-side ped-front', html: label, click },
      back:  { cls: 'ped-side ped-back',  html: label, click },
      right: { cls: 'ped-side ped-right', html: label, click },
      left:  { cls: 'ped-side ped-left',  html: label, click },
      top:   { cls: 'ped-top', click }
    }
  });

  // Soft shadow on the floor
  el('shadow', { left: x + HALF - 100, top: z - ZC + LEN / 2 - 100, width: 200, height: 200 }, floor);
}

/*    Frames the camera inside the model viewer allows all models to fit, bottom of model sits on pedestal and spins    */
function frameModel(viewer) {
  const size   = viewer.getDimensions();          // model size in meters
  const center = viewer.getBoundingBoxCenter();   // model center in meters

  const fovDegrees = 30;
  const k = 2 * Math.tan(fovDegrees * Math.PI / 360);   // visible height per unit of distance
  const footprint = Math.hypot(size.x, size.z);         // widest the model gets while spinning

  // Camera distance so the model fits with a small margin
  const needed   = Math.max(size.y / 0.80, footprint / 0.90);
  const distance = needed / k + footprint * 0.5;
  const visible  = k * distance;                        // height of the view at that distance

  // Aim a little above the model's center so the model sits at the bottom of the view
  const targetY = center.y + 0.47 * visible - size.y / 2;

  viewer.setAttribute('min-camera-orbit', `auto auto ${distance * 0.5}m`);
  viewer.setAttribute('max-camera-orbit', `auto auto ${distance * 2}m`);
  viewer.setAttribute('field-of-view', fovDegrees + 'deg');
  viewer.setAttribute('camera-target', `${center.x}m ${targetY}m ${center.z}m`);
  viewer.setAttribute('camera-orbit', `0deg 86deg ${distance}m`);
  viewer.jumpCameraToGoal();
}

// ---- The real 3D model, standing on the pedestal ----
function buildModel(p, x, z) {
  const wrap = el('model-wrap', {
    width: MODEL_SIZE, height: MODEL_SIZE,
    left: -MODEL_SIZE / 2, top: -MODEL_SIZE / 2
  }, roomEl);

  // Toy drawing shows until the model has loaded (or if it fails to load)
  el('fallback', {}, wrap, toyHTML(p.icon));

  const viewer = document.createElement('model-viewer');
  viewer.setAttribute('src', p.model);
  viewer.setAttribute('auto-rotate', '');
  viewer.setAttribute('rotation-per-second', '25deg');
  viewer.setAttribute('shadow-intensity', '0');
  viewer.setAttribute('exposure', '1');
  viewer.setAttribute('environment-image', 'neutral');
  viewer.setAttribute('interaction-prompt', 'none');
  viewer.setAttribute('disable-zoom', '');
  viewer.setAttribute('disable-pan', '');
  viewer.addEventListener('load', () => {
    frameModel(viewer);
    wrap.classList.add('loaded');
  });
  wrap.appendChild(viewer);

  wrap.onclick = () => openProject(p);

  // The bottom edge of the viewer sits on the pedestal's top surface
  billboards.push({ el: wrap, x: x, y: PED_TOP - MODEL_SIZE / 2 + 6, z: z });
}

// ---- 3D picture frame: a wooden slab with the screenshot in the front ----
function buildFrame(p, x, y, z, ry, w, h) {
  const click = () => openBox(p, 'image');

  const front = `
    <div class="mat">
      <div class="pic">${p.imageLabel || 'IMAGE'}<img alt=""></div>
    </div>`;

  const box = makeBox(roomEl, {
    w: w, h: h, d: 16,
    x: x, y: y, z: z, ry: ry,
    faces: {
      front: { cls: 'fr-front', html: front, click },
      back:  { cls: 'wood-back' },
      left:  { cls: 'wood' },
      right: { cls: 'wood' },
      top:   { cls: 'wood' }
    }
  });

  // Load the picture; it fades in once ready
  const img = box.querySelector('img');
  img.onload = () => img.style.opacity = 1;
  img.src = p.image;
}

// ---- 3D TV: a boxy television with the video on the screen ----
function buildTV(p, x, y, z, ry, w, h, depth) {
  const soon = !!p.soon;
  const click = () => soon ? toast() : openBox(p, 'video');

  const front = `
    <div class="screen">
      ${soon ? 'COMING<br>SOON' : '&#9654; PLAY'}
      ${p.video ? '<video muted loop playsinline preload="metadata"></video>' : ''}
    </div>`;

  const box = makeBox(roomEl, {
    w: w, h: h, d: depth,
    x: x, y: y, z: z, ry: ry,
    faces: {
      front: { cls: 'tv-front' + (soon ? ' soon' : ''), html: front, click },
      back:  { cls: 'tv-back' },
      left:  { cls: 'tv-side' },
      right: { cls: 'tv-side' },
      top:   { cls: 'tv-top' }
    }
  });

  // Start the video right away, and show it once the first frame is ready
  const video = box.querySelector('video');
  if (video) {
    video.preload = 'auto';   // load the clip, not just the header
    video.muted = true;       // muted is needed for autoplay
    video.loop = true;        // loop when finished
    video.addEventListener('loadeddata', () => { video.style.opacity = 1; });
    video.src = p.video;
    video.play().catch(() => {});
  }
}

// ---- Number badge and name plaque on the wall behind each project ----
function buildPlaque(p, wall, centerX) {
  const bay = el('bay', { left: centerX - 280 }, wall);
  el('num', {}, bay, p.n);
  if (p.side !== 'END') {
    el('plaque', {}, bay, 'NO.' + p.n + ' &middot; ' + p.title.toUpperCase());
  }
}


/*    8. PLACE EVERY PROJECT IN THE ROOM   */

PROJECTS.forEach(p => {
  const pair = Math.floor((p.n - 1) / 2);          // 0 for No.1-2, 1 for No.3-4, ...
  const side = p.side === 'L' ? -1 : p.side === 'R' ? 1 : 0;   // -1 left, +1 right, 0 end

  // Where the pedestal stands
  const px = side * PED_X;
  const pz = side === 0 ? Z_END + 220 : pairZ(pair);

  // Wall plaque
  if (p.side === 'L')        buildPlaque(p, leftWall,  Z_START - pairZ(pair));
  else if (p.side === 'R')   buildPlaque(p, rightWall, pairZ(pair) - Z_END);
  else                       buildPlaque(p, endWall,   HALF);

  buildPedestal(p, px, pz);

  // What stands on top of the pedestal. Turned toward the aisle so it
  const tilt = -side * 62;
  if (p.model) {
    buildModel(p, px, pz);

  } else if (p.image) {
    const h = 150;
    buildFrame(p, px, PED_TOP - h / 2 - 2, pz, tilt, 210, h);

  } else {
    const h = 150;
    buildTV(p, px, PED_TOP - h / 2 - 2, pz, tilt, 200, h, 130);
  }

  // Extra picture or video next to a model: hung on the wall, angled toward you
  if (p.model && side !== 0) {
    const wallX = side * 340;
    const wallZ = pz - 260;                         // a little further down the aisle
    const aim   = -side * 55;                       // turned toward the camera stop

    if (p.image) buildFrame(p, wallX, -10, wallZ, aim, 190, 140);
    if (p.video) buildTV(p, wallX, -10, wallZ, aim, 170, 135, 90);
  }
});


/*    9. CAMERA AND CONTROLS    */

const stage = $('stage');
const room  = $('room');

let stop = 0;                         // which camera stop you are at
let camZ = STOPZ[0], targetZ = camZ;  // camera position (and where it is heading)
let yaw  = 0,        targetYaw = 0;   // turn angle (and where it is heading)
let mouseX = 0, mouseY = 0;           // mouse position, -0.5 to 0.5
let smoothX = 0, smoothY = 0;         // smoothed mouse values

// Scales the whole scene to fit the window
function fit() {
  const scale = Math.min(innerWidth / 1200, innerHeight / 640);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fit);
fit();

addEventListener('mousemove', e => {
  mouseX = e.clientX / innerWidth  - 0.5;
  mouseY = e.clientY / innerHeight - 0.5;
});

// Text at the top of the screen
function updateLabel() {
  const direction = targetYaw > 0 ? 'LOOKING AT LEFT WALL' : targetYaw < 0 ? 'LOOKING AT RIGHT WALL' : 'FACING FORWARD';

  let text;
  if (stop === 0)               text = 'ENTRANCE: No.1 & No.2 ahead';
  else if (stop === STOPS - 1)  text = 'END OF THE AISLE: No.9';
  else                          text = `AISLE ${stop}: No.${stop * 2 - 1} LEFT · No.${stop * 2} RIGHT`;

  $('aisle-name').textContent = text + ' · ' + direction;
}

// Walk forward (+1) or back (-1). Always along the aisle, whichever way you face.
function walk(step) {
  stop = Math.max(0, Math.min(STOPS - 1, stop + step));
  targetZ = STOPZ[stop];
  updateLabel();
}

// Turn left (+1) or right (-1). Limited to the left wall and the right wall.
function turn(step) {
  targetYaw = Math.max(-90, Math.min(90, targetYaw + step * 90));
  updateLabel();
}

$('go-fwd').onclick     = () => walk(1);
$('go-back').onclick    = () => walk(-1);
$('turn-left').onclick  = () => turn(1);
$('turn-right').onclick = () => turn(-1);

// Keyboard: arrows or W A S D
addEventListener('keydown', e => {
  if (e.key === 'Escape') closeBox();
  if (!lightbox.hidden) return;             // ignore keys while a pop-up is open

  if (e.key === 'ArrowUp'    || e.key === 'w') walk(1);
  if (e.key === 'ArrowDown'  || e.key === 's') walk(-1);
  if (e.key === 'ArrowLeft'  || e.key === 'a') turn(1);
  if (e.key === 'ArrowRight' || e.key === 'd') turn(-1);
});

// Runs every frame: glides the camera and keeps the models facing you
function tick() {
  camZ    += (targetZ   - camZ) * 0.07;
  yaw     += (targetYaw - yaw)  * 0.10;
  smoothX += (mouseX - smoothX) * 0.08;
  smoothY += (mouseY - smoothY) * 0.08;

  const angle = yaw - smoothX * 4;          // turn plus a small mouse sway

  // Slide away from the wall you are turning toward, and drop lower
  const camX = (yaw / 90) * LOOK_SHIFT_X;
  const camY = (Math.abs(yaw) / 90) * LOOK_SHIFT_Y;

  room.style.transform =
    `translateZ(${P}px) rotateX(${smoothY * 4}deg) rotateY(${-angle}deg) ` +
    `translate3d(${-camX}px, ${-camY}px, ${-camZ}px)`;

  billboards.forEach(b => {
    b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, ${b.z}px) rotateY(${angle}deg)`;
  });

  requestAnimationFrame(tick);
}

updateLabel();
tick();

/* 10. TOY MAGAZINE (the read-me) */

// Each item is one page of the magazine.
const MAG_PAGES = [
  // Page 1: the cover
  `<div class="cv">
     <div class="cv-top"><span>ISSUE No.1</span><span>FALL 2026</span></div>
     <h1 class="cv-title">TOY<br>MAGA-<br>ZINE</h1>
     <div class="cv-burst">8 PROJECTS INSIDE!</div>
     <p class="cv-line">Welcome to the 3D modeling part of my portfolio!</p>
     <p class="cv-sub">All works come from my 3D Modeling and Animation class at Duke Kunshan University (Fall 2026).</p>
     <div class="cv-bottom"><span class="cv-price">FREE!</span><span class="cv-barcode"></span></div>
   </div>`,

  // Page 2: how to move
  `<div class="pg">
     <div class="pg-run"><span>BLOCK'S TOY SHOP</span><span>P. 2</span></div>
     <h2>How to look around</h2>
     <ul>
       <li>Use the arrow buttons at the bottom, or the arrow keys / W A S D.</li>
       <li>Up and down walk along the aisle.</li>
       <li>Left and right turn to look at the walls.</li>
       <li>Move your mouse to peek around.</li>
     </ul>
   </div>`,

  // Page 3: what's inside
  `<div class="pg">
     <div class="pg-run"><span>BLOCK'S TOY SHOP</span><span>P. 3</span></div>
     <h2>What's inside</h2>
     <ul>
       <li>Click a pedestal, model, picture or TV to open it.</li>
       <li>Models can be rotated in the pop-up.</li>
       <li>Videos play on the TVs and in the pop-up.</li>
       <li>The Final Project at the end is coming soon!</li>
     </ul>
   </div>`,

  // Page 4: the tools
  `<div class="pg">
     <div class="pg-run"><span>BLOCK'S TOY SHOP</span><span>P. 4</span></div>
     <h2>Behind the scenes</h2>
     <ul>
       <li>Blender for the models and animation.</li>
       <li>Unreal Engine for the cinematics.</li>
       <li>HTML, CSS and JavaScript for this 3D shop.</li>
     </ul>
     <div class="pg-tip"><b>Tip:</b> close this magazine any time. Click <b>Toy Magazine</b> at the bottom left to read it again.</div>
   </div>`
];

const magazine = $('magazine');
let magPage = 0;                  // which page is showing (0 = cover)

// Shows one page and updates the Prev / Next buttons
function showMagPage(n) {
  magPage = Math.max(0, Math.min(MAG_PAGES.length - 1, n));

  const page = $('mag-page');
  page.innerHTML = MAG_PAGES[magPage];
  page.scrollTop = 0;                         // start each page at the top
  page.classList.remove('turn');              // restart the page-flip animation
  void page.offsetWidth;
  page.classList.add('turn');

  $('mag-count').textContent = (magPage + 1) + ' / ' + MAG_PAGES.length;
  $('mag-prev').disabled = magPage === 0;
  $('mag-next').disabled = magPage === MAG_PAGES.length - 1;
}

function openMagazine(page) { showMagPage(page || 0); magazine.hidden = false; }
function closeMagazine()    { magazine.hidden = true; }

$('mag-btn').onclick   = () => openMagazine(0);   // the corner button reopens it
$('mag-close').onclick = closeMagazine;
$('mag-prev').onclick  = () => showMagPage(magPage - 1);
$('mag-next').onclick  = () => showMagPage(magPage + 1);

// Clicking the dark area outside the magazine also closes it
magazine.addEventListener('click', e => { if (e.target === magazine) closeMagazine(); });

// While the magazine is open, Escape closes it and the arrow keys flip pages
// instead of walking the aisle. (true = this listener runs before the others.)
window.addEventListener('keydown', e => {
  if (magazine.hidden) return;
  if (e.key === 'Escape')     closeMagazine();
  if (e.key === 'ArrowRight') showMagPage(magPage + 1);
  if (e.key === 'ArrowLeft')  showMagPage(magPage - 1);
  e.stopPropagation();       // keeps the camera from moving behind the magazine
}, true);

// Open it automatically when the page loads
openMagazine(0);