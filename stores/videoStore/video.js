

/* ---------- PROJECT DATA  ---------- */
const BASE = "../../assets/processingCodes/";
const P5_URL = "https://cdn.jsdelivr.net/npm/p5@1/lib/p5.min.js";
const P5_SOUND_URL = "https://cdn.jsdelivr.net/npm/p5@1/lib/addons/p5.sound.min.js";
const PDF_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const PROJECTS = {
    flowstate: {
        title: "Flow State", 
        kind: "Animated poster", 
        color: "#5f7289",
        desc: "A rainfall where shapes appear and vanish. The rain bends around every obstacle, the way a mind in flow pivots around a challenge.",
        folder: "project1/", 
        js: "FlowState.js", 
        w: 900, h: 1000,
        hint: "Watch the rain bend around the shapes.",
        journals: [{ label: "Procedural Poster", file: "Design_Journal_Procedural_Poster.pdf" }]
    },
    bloom: {
        title: "Bloom", 
        kind: "Pattern, two rule sets", 
        color: "#7a7a55",
        desc: "Vines grow from a grid, then flowers bloom around its intersections. Two rule sets build one pattern.",
        folder: "project2/", 
        js: "Bloom.js", 
        w: 900, h: 900,
        hint: "Hold SPACE to grow the vines. Click to bloom the flowers.",
        journals: [{ label: "Two Rule Sets Pattern", file: "Design_Journal_Two_Rule_Sets_Pattern.pdf" }]
    },
    lawangsewu: {
        title: "Lawang Sewu", 
        kind: "Image re-written", 
        color: "#6b5163",
        desc: "A haunted-hallway collage made from photographs. Move toward the edges of the picture and something watches back.",
        folder: "project3/", 
        js: "LawangSewu.js", 
        w: 700, h: 1000,
        hint: "Move your mouse to the left or right edge of the picture.",
        journals: [{ label: "Image ReWritten", file: "Design_Journal_Image_ReWritten.pdf" }]
    },
    morphvision: {
        title: "Morphvision 2005", 
        kind: "Composition systems", 
        color: "#5a5a55",
        desc: "A 2005 television that morphs 3D shapes. Change channels to meet a cube, a sphere, a pyramid and a cone.",
        folder: "project4/", 
        js: "Morphvision.js", 
        w: 1200, h: 1200,
        hint: "Press 0 to 4, or use the left and right arrow keys, to change channels.",
        journals: [{ label: "Composition Systems", file: "Design_Journal_Composition_Systems.pdf" }]
    },
    gamearchive: {
        title: "Game Archive", 
        kind: "Poetic data graphic", 
        color: "#a4635a",
        desc: "A timeline of games drawn as controllers. Size shows how many games came out that year, and color shows genre.",
        folder: "project5/", 
        js: "GameArchive.js", 
        w: 1400, h: 900,
        hint: "Hover a controller for an overview. Click it for the full year.",
        journals: [{ label: "Poetic Data Graphic", file: "Design_Journal_Poetic_Data_Graphic.pdf" }]
    },
    tinyworld: {
        title: "A Tiny World", 
        kind: "Tiny ecosystem", 
        color: "#4f7566", 
        sound: true,
        desc: "Life creates and Death removes. Add, erase or poke, and watch the little world push back.",
        folder: "project6/", 
        js: "ATinyWorld.js", 
        w: 1180, h: 780,
        hint: "Press 1 Add, 2 Erase, 3 Poke, then click the maps. Click once to start the music.",
        journals: [
        { label: "Tiny Ecosystem", file: "Design_Journal_Tiny_Ecosystem.pdf" },
        { label: "Concept Notes", file: "tiny_ecosystem_concept_notes.pdf" }
        ]
    },
    face: {
        title: "Face", 
        kind: "First sketch", 
        color: "#b8a062",
        desc: "Where it all started: a simple face built from shapes.",
        folder: "startingPoint/", 
        js: "face.js", 
        w: 600, h: 600,
        hint: "A very first sketch in processing.",
        journals: []
    }
};

const SHELVES = {
    generative: { 
        title: "New & Generative", 
        blurb: "Posters, patterns and things that grow.",
        tapes: ["flowstate", "bloom", "face"], 
        blanks: 1 
    },
    systems:    { 
        title: "Systems & Simulation", 
        blurb: "Worlds with rules, on a screen near you.", 
        tapes: ["morphvision", "tinyworld"],
        blanks: 2 
    },
    archive:    { 
        title: "Data & Archive", 
        blurb: "Numbers turned into pictures.", 
        tapes: ["gamearchive"], 
        blanks: 3 
    },
    horror:     { 
        title: "Horror & Mystery", 
        blurb: "Lights off. Mind the hallway.", 
        tapes: ["lawangsewu"], 
        blanks: 3 
    }
};

/* ---------- WALKING POSES (where the camera stands) ----------
   ex = sideways position (0 left wall ... 1200 right wall)
   ez = depth (900 = outside the doorway, smaller = deeper inside the store)
   yaw = turn left (-) or right (+) in degrees,  pitch = look up (+) or down (-)       */
const EYE = { x: 600, y: 330, p: 900 };
const POSES = {
    entrance:   { ex: 600, ez: 900,  yaw: 0,   pitch: 0 },
    generative: { ex: 270, ez: -200, yaw: 0,   pitch: -8 },
    systems:    { ex: 580, ez: -200, yaw: 5,   pitch: -8 },
    archive:    { ex: 540, ez: -260, yaw: -90, pitch: -8 },
    horror:     { ex: 540, ez: -460, yaw: -80, pitch: -8 },
    counter:    { ex: 640, ez: -120, yaw: 58,  pitch: -18 }
};

/* ---------- ELEMENTS + STATE ---------- */
const $ = id => document.getElementById(id);
const viewport = $("viewport"), stage = $("stage"), stageWrap = $("stageWrap"), world = $("world");
const slip = $("slip");
const state = { held: null, rented: null };
let pose = "entrance", flashTimer = null, walkTimer = null, shelfOpen = null, tvOpen = false;

/* ---------- BUILD THE SHELF UNITS (tape spines) ---------- */
const FILL = [
    "#727050", 
    "#8c877a", 
    "#6b5163", 
    "#a4635a", 
    "#5b4636", 
    "#5f7289", 
    "#b8a062", 
    "#3d3028"
];
document.querySelectorAll(".shelf-unit").forEach(el => {
    const id = el.dataset.shelf, s = SHELVES[id];
    el.dataset.slip = s.title + "|" + s.tapes.length + (s.tapes.length === 1 ? " tape" : " tapes") + " - click to browse";
    el.setAttribute("aria-label", s.title + " shelf");
    const plate = document.createElement("div");
    plate.className = "plate"; plate.textContent = s.title;
    el.appendChild(plate);
    const mine = s.tapes.slice();
    for (let r = 0; r < 3; r++) {
        const row = document.createElement("div");
        row.className = "row";
        for (let i = 0; i < 11; i++) {
            const sp = document.createElement("i");
            sp.className = "sp";
            sp.style.setProperty("--c", FILL[(id.length * 7 + r * 13 + i * 5) % FILL.length]);
            sp.style.setProperty("--h", (60 + ((i * 17 + r * 11) % 28)) + "%");
            if (r === 1 && [1, 4, 8].indexOf(i) > -1 && mine.length) {
                sp.className = "sp mine";
                sp.style.setProperty("--c", PROJECTS[mine.shift()].color);
                sp.style.setProperty("--h", "94%");
            }
            row.appendChild(sp);
        }
        el.appendChild(row);
    }
});

/* ---------- BUILD THE COUNTER + OBJECTS (boxes made from flat faces) ----------
   x, w = left edge + width      y, h = top edge + height (floor is y = 640)
   z, d = front edge (bigger = closer to you) + depth
   t = top face, f = front, l = left side, r = right side                              */
function el(cls, html, css) {
    const d = document.createElement("div");
    d.className = cls;
    if (html) d.innerHTML = html;
    if (css) d.style.cssText = css;
    return d;
}
const hitTargets = [];   // invisible 2D click areas that follow the 3D objects

function makeHit(o, box) {
    const b = document.createElement("button");
    b.className = "hit hot";
    b.dataset.act = o.act;
    b.dataset.slip = o.slip || "";
    b.setAttribute("aria-label", o.label || o.act);
    b.addEventListener("mouseenter", () => box.classList.add("glow"));
    b.addEventListener("mouseleave", () => box.classList.remove("glow"));
    b.addEventListener("focus", () => box.classList.add("glow"));
    b.addEventListener("blur", () => box.classList.remove("glow"));
    $("hits").appendChild(b);
    return b;
}

function makeBox(o) {
    const b = el("box " + (o.cls || ""));
    const ox = o.ox !== undefined ? o.ox : o.x + o.w / 2;   // turning point (center by default)
    const oy = o.oy !== undefined ? o.oy : o.y + o.h / 2;
    const oz = o.oz !== undefined ? o.oz : o.z - o.d / 2;
    if (o.rotY) {
        b.style.transformOrigin = ox + "px " + oy + "px " + oz + "px";
        b.style.transform = "rotateY(" + o.rotY + "deg)";
    }
    const at = "left:" + o.x + "px;top:" + o.y + "px;";
    b.appendChild(el("face front", o.f || "", at + "width:" + o.w + "px;height:" + o.h + "px;transform:translateZ(" + o.z + "px)"));
    b.appendChild(el("face top", o.t || "", at + "width:" + o.w + "px;height:" + o.d + "px;transform-origin:top;transform:translateZ(" + (o.z - o.d) + "px) rotateX(90deg)"));
    b.appendChild(el("face left", o.l || "", at + "width:" + o.d + "px;height:" + o.h + "px;transform-origin:left;transform:translateZ(" + (o.z - o.d) + "px) rotateY(-90deg)"));
    b.appendChild(el("face right", o.r || "", "left:" + (o.x + o.w) + "px;top:" + o.y + "px;width:" + o.d + "px;height:" + o.h + "px;transform-origin:left;transform:translateZ(" + o.z + "px) rotateY(90deg)"));
    world.appendChild(b);
    if (o.act) hitTargets.push({ o: o, ox: ox, oz: oz, btn: makeHit(o, b) });
    return b;
}

/* works out where a point in the room lands on the screen (same math as the camera) */
function project(x, y, z) {
    const yaw = (cur.yaw + lookX) * Math.PI / 180, pit = (cur.pitch + lookY) * Math.PI / 180;
    const vx = x - EYE.x - (cur.ex - EYE.x), vy = y - EYE.y, vz = z - EYE.p - (cur.ez - EYE.p);
    const x1 = vx * Math.cos(yaw) + vz * Math.sin(yaw);
    const z1 = -vx * Math.sin(yaw) + vz * Math.cos(yaw);
    const y2 = vy * Math.cos(pit) - z1 * Math.sin(pit);
    const z2 = vy * Math.sin(pit) + z1 * Math.cos(pit);
    if (z2 >= -1) return null;
    const k = EYE.p / (-z2);
    return { x: EYE.x + x1 * k, y: EYE.y + y2 * k };
}

/* moves every invisible click button over its object, every frame */
function updateHits() {
    hitTargets.forEach(t => {
        const o = t.o;
        let ok = !(o.act === "checkout" && !state.held);       // the tape button only exists while you hold a tape
        let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
        if (ok) {
            [o.x, o.x + o.w].forEach(px => [o.y, o.y + o.h].forEach(py => [o.z, o.z - o.d].forEach(pz => {
                let x = px, z = pz;
                if (o.rotY) {
                const a = o.rotY * Math.PI / 180, dx = px - t.ox, dz = pz - t.oz;
                x = t.ox + dx * Math.cos(a) + dz * Math.sin(a);
                z = t.oz - dx * Math.sin(a) + dz * Math.cos(a);
                }
                const p = project(x, py, z);
                if (!p) { ok = false; return; }
                minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
                minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
            })));
        }
        const b = t.btn;
        if (!ok) { b.style.display = "none"; return; }
        b.style.display = "block";
        b.style.left = minX + "px"; b.style.top = minY + "px";
        b.style.width = (maxX - minX) + "px"; b.style.height = (maxY - minY) + "px";
    });
}

// the counter (right side, along the right wall)
makeBox({ cls: "counter-box", act: "zoom", slip: "Rental counter|Click to walk up to the counter", label: "Rental counter",
    x: 960, y: 540, w: 240, h: 100, z: -160, d: 540,
    f: "<span class='cab-end'>RENT</span>",
    l: "<span class='cab-text'>RENTALS &middot; 3 DAYS &middot; PLEASE REWIND</span><i class='cab-slot'></i>",
    t: "" 
});

// black TV / VCR combo (turned toward you at the counter)
makeBox({ cls: "tv-box", act: "tv", slip: "Television|Watch your rented tape", label: "Television",
    rotY: -42, ox: 1070, oy: 465, oz: -600,
    x: 1010, y: 390, w: 120, h: 150, z: -540, d: 120,
    f: "<div class='tvf'>" +
        "<div class='glass'><i class='reflect'></i><span class='osd'><b>&#9654; PLAY</b><em id='tvTitle'></em></span></div>" +
        "<div class='vcr'><i class='flap'></i><span class='tvbtns'><i></i><i></i><i></i></span><i class='tvled'></i><span class='vhs'>VHS</span></div>" +
        "</div>",
    t: "<i class='vents'></i>", l: "<i class='vents side'></i>", r: "<i class='vents side'></i>" 
});

// tape sticking out of the VCR (after renting), turned with the TV
makeBox({ cls: "tape-vcr", rotY: -42, ox: 1070, oy: 465, oz: -600,
  x: 1030, y: 498, w: 64, h: 12, z: -510, d: 32,
  t: "<span class='tlabel' id='vcrLabel'></span>" 
});

// the design journal book
makeBox({ 
    cls: "book-box", 
    act: "book", 
    slip: "Design journal book|Open the journal of your rented tape", 
    label: "Design journal book",
    x: 1020, y: 524, w: 80, h: 16, z: -340, d: 80,
    t: "<div class='bk'><span>DESIGN<br>JOURNAL</span><em id='bookTitle'>rent a tape</em></div>",
    f: "<i class='pagelines'></i>", l: "<i class='pagelines'></i>", r: "<i class='pagelines'></i>" 
});

// the tape you are holding, lying on the counter
makeBox({ 
    cls: "tape-held", 
    act: "checkout", 
    slip: "Your tape|Click to check it out", 
    label: "Your tape, click to check out",
    x: 1030, y: 528, w: 64, h: 12, z: -215, d: 88,
    t: "<span class='tlabel' id='heldLabel'></span>" 
});

// the returns bin
makeBox({ 
    cls: "bin-box", 
    act: "return", 
    slip: "Returns bin|Click to return your tape", 
    label: "Returns bin",
    x: 1060, y: 580, w: 70, h: 60, z: -50, d: 70,
    f: "<span class='bin-text'>RETURNS</span>", t: "<i class='binslot'></i>", l: "<span class='bin-text'>RETURNS</span>" 
});

/* ---------- FIT THE ROOM TO THE WINDOW ---------- */
function fitStage() {
    const r = viewport.getBoundingClientRect();
    const s = Math.max(0.2, Math.min(r.width / 1200, r.height / 720, 1.4));
    stage.style.transform = "scale(" + s + ")";
    stageWrap.style.width = 1200 * s + "px";
    stageWrap.style.height = 720 * s + "px";
}
window.addEventListener("resize", () => { fitStage(); if (tvOpen) fitFrame(); fitBook(); });
fitStage();

/* ---------- FIRST-PERSON CAMERA: walking + looking around ---------- */
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cur = Object.assign({}, POSES.entrance), tgt = Object.assign({}, POSES.entrance);
let lookX = 0, lookY = 0, tlx = 0, tly = 0;
function applyCam() {
    world.style.transform =
        "rotateX(" + (cur.pitch + lookY).toFixed(2) + "deg) rotateY(" + (cur.yaw + lookX).toFixed(2) + "deg) " +
        "translate3d(" + (-(cur.ex - EYE.x)).toFixed(1) + "px,0," + (-(cur.ez - EYE.p)).toFixed(1) + "px)";
}
if (!reduce) {
    viewport.addEventListener("mousemove", e => {
        const r = viewport.getBoundingClientRect();
        tlx = ((e.clientX - r.left) / r.width - 0.5) * 18;
        tly = -((e.clientY - r.top) / r.height - 0.5) * 8;
    });
    viewport.addEventListener("mouseleave", () => { tlx = 0; tly = 0; });
}
(function loop() {
    const k = reduce ? 1 : 0.07;
    ["ex", "ez", "yaw", "pitch"].forEach(key => { cur[key] += (tgt[key] - cur[key]) * k; });
    lookX += (tlx - lookX) * 0.08; lookY += (tly - lookY) * 0.08;
        applyCam();
    updateHits();
    requestAnimationFrame(loop);
})();
function walkTo(name, done) {
    pose = name;
    Object.assign(tgt, POSES[name]);
    render();
    clearTimeout(walkTimer);
    if (done) walkTimer = setTimeout(done, reduce ? 0 : 800);
}

/* ---------- HOVER SLIP ---------- */
[world, $("hits")].forEach(area => {
    area.addEventListener("mouseover", e => {
        const h = e.target.closest("[data-slip]");
        if (!h) return;
        const parts = h.dataset.slip.split("|");
        slip.innerHTML = "<b>" + parts[0] + "</b><span>" + (parts[1] || "") + "</span>";
        slip.hidden = false;
    });
    area.addEventListener("mousemove", e => {
        slip.style.left = Math.min(e.clientX + 18, window.innerWidth - 240) + "px";
        slip.style.top = (e.clientY + 18) + "px";
    });
    area.addEventListener("mouseout", e => { if (e.target.closest("[data-slip]")) slip.hidden = true; });
});

/* ---------- INSTRUCTIONS BAR + STATE ---------- */
function hudText() {
    const held = state.held && PROJECTS[state.held];
    const rented = state.rented && PROJECTS[state.rented];
    if (pose !== "counter") {
        if (held) return "In your hand: <b>" + held.title + "</b>. Click the counter on the right to rent it, or click a shelf to swap tapes.";
        if (rented) return "You're renting <b>" + rented.title + "</b>. Click the counter on the right to watch it or read its journal.";
        return "Click a shelf to browse and pick up a tape. Click the counter on the right to rent tapes and learn more about them.";
    }
        if (held) return "Click the tape on the counter to check out <b>" + held.title + "</b>. Use the arrow at the top left to go back to the front.";
    if (rented) return "Renting <b>" + rented.title + "</b>: click the TV to watch it, the book to read its journal, or the returns bin to give it back. Use the arrow at the top left to go back to the front.";
    return "Nothing to rent yet. Use the arrow at the top left to go back to the front, then pick a tape from a shelf.";
}
function flash(msg) {
    $("hudMsg").textContent = msg;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(render, 3500);
}
function render() {
    const held = state.held && PROJECTS[state.held];
    const rented = state.rented && PROJECTS[state.rented];
    world.dataset.state = rented ? "rented" : held ? "held" : "empty";
    document.querySelector(".tape-held").style.setProperty("--c", held ? held.color : "#333");
    document.querySelector(".tape-vcr").style.setProperty("--c", rented ? rented.color : "#333");
    $("heldLabel").textContent = held ? held.title : "";
    $("vcrLabel").textContent = rented ? rented.title : "";
    $("tvTitle").textContent = rented ? rented.title : "";
    $("bookTitle").textContent = rented ? rented.title : "rent a tape";
    $("hudMsg").innerHTML = hudText();
    $("backFront").hidden = (pose === "entrance");
}
function putBack() { state.held = null; render(); }
function checkout() {
    if (!state.held) return;
    const returned = state.rented ? PROJECTS[state.rented].title : null;
    state.rented = state.held; state.held = null;
    render();
    flash(returned ? "Returned " + returned + ". Enjoy " + PROJECTS[state.rented].title + "!" : "Checked out! The tape is in the VCR.");
}
function returnTape() { state.rented = null; render(); flash("Tape returned. Thanks for stopping by!"); }

/* ---------- CLICKS ---------- */
function anyOverlayOpen() { return ["shelfView", "tvView", "bookView"].some(id => !$(id).hidden); }
document.addEventListener("click", e => {
    const path = e.composedPath();   // the real chain of clicked elements, even if one was removed during the click
    const c = path.find(n => n.dataset && n.dataset.close);
    if (c) { closeOverlay(c.dataset.close); return; }
    if (path.some(n => n.classList && n.classList.contains("overlay"))) return;
    const h = path.find(n => n.classList && n.classList.contains("hot"));
    if (h) { handleHot(h); return; }
});

$("backFront").addEventListener("click", () => walkTo("entrance"));
document.addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && document.activeElement.classList.contains("hot")) {
        e.preventDefault(); handleHot(document.activeElement);
    }
    if (e.key === "Escape") escape();
    if (!$("bookView").hidden) {
        if (e.key === "ArrowRight") flip(1);
        if (e.key === "ArrowLeft") flip(-1);
    }
});
function escape() {
    if (!$("flyerView").hidden) return closeOverlay("flyerView");
    if (!$("bookView").hidden) return closeOverlay("bookView");
    if (!$("tvView").hidden) return closeOverlay("tvView");
    if (!$("shelfView").hidden) return closeOverlay("shelfView");
    if (pose !== "entrance") walkTo("entrance");
}
function handleHot(h) {
    if (h.dataset.shelf) {
        const id = h.dataset.shelf;
        return walkTo(id, () => openShelf(id));            // walk up to the shelf, then browse it
    }
    if (pose !== "counter") return walkTo("counter");    // any counter object: walk up to the counter first
    const act = h.dataset.act;
    if (act === "checkout") return checkout();
    if (act === "tv") return state.rented ? openTV() : flash("Rent a tape first, then it plays here.");
    if (act === "book") return state.rented ? openBook() : flash("The journal book matches the tape you rent. Rent one first.");
    if (act === "return") return state.rented ? returnTape() : flash("You have no tape to return.");
    if (act === "zoom") return;
}

/* ---------- SHELF CLOSE-UP + PICKING UP TAPES ---------- */
function openShelf(id) {
    const s = SHELVES[id];
    shelfOpen = id;
    $("shelfTitle").textContent = s.title;
    $("shelfBlurb").textContent = s.blurb;
    const cases = $("cases");
    cases.innerHTML = "";
    s.tapes.forEach(pid => {
        const p = PROJECTS[pid];
        const b = document.createElement("button");
        b.className = "case"; b.dataset.tape = pid;
        b.style.setProperty("--c", p.color);
        b.innerHTML = "<span class='vhs-tag'>VHS</span><b>" + p.title + "</b><small>" + p.kind + "</small>";
        b.addEventListener("click", () => pickUp(pid));
        cases.appendChild(b);
    });
    for (let i = 0; i < s.blanks; i++) {
        const b = document.createElement("button");
        b.className = "case blank"; b.disabled = true;
        b.innerHTML = "<span class='vhs-tag'>VHS</span><b>Blank tape</b><small>Coming soon</small>";
        cases.appendChild(b);
    }
    showDetail();
    $("shelfView").hidden = false;
}
function pickUp(pid) {
    const swapped = state.held && state.held !== pid ? PROJECTS[state.held].title : null;
    state.held = pid;
    showDetail(swapped);
    render();
}
function showDetail(swapped) {
    const d = $("detail");
    document.querySelectorAll(".case").forEach(c => c.classList.toggle("held", c.dataset.tape === state.held));
    const heldHere = state.held && SHELVES[shelfOpen].tapes.indexOf(state.held) > -1;
    if (!heldHere) {
        d.innerHTML = "<p class='empty'>Click a tape to pick it up.</p>" +
        (state.held ? "<p class='empty'>In your hand: <b>" + PROJECTS[state.held].title + "</b></p>" : "");
        return;
    }
    const p = PROJECTS[state.held];
    d.innerHTML =
        (swapped ? "<p class='swap'>You put " + swapped + " back.</p>" : "") +
        "<p class='got'>You picked up</p><h3>" + p.title + "</h3><p class='kind'>" + p.kind + "</p><p>" + p.desc + "</p>" +
        "<div class='detail-btns'><button class='primary' id='dGo'>Go to counter to rent &#9654;</button><button id='dBack'>Put it back</button></div>";
    $("dGo").addEventListener("click", () => { closeOverlay("shelfView"); walkTo("counter"); });
    $("dBack").addEventListener("click", () => { putBack(); showDetail(); });
}

/* ---------- WATCH THE TAPE ---------- */
function sketchDoc(p) {
    const base = new URL(BASE + p.folder, document.baseURI).href;
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><base href="' + base + '">' +
        '<style>html,body{margin:0;background:#000;overflow:hidden}</style>' +
        '<script src="' + P5_URL + '"><\/script>' +
        (p.sound ? '<script src="' + P5_SOUND_URL + '"><\/script>' : '') +
        '</head><body><div id="sketch-holder"></div><script src="' + p.js + '"><\/script></body></html>';
}
function openTV() {
    const p = PROJECTS[state.rented];
    if (!p) return;
    closeOverlay("bookView", true);
    $("tvName").textContent = "\u25B6 " + p.title + "  \u2022  " + p.kind;
    $("tvHint").textContent = p.hint;
    const f = $("playFrame");
    f.onload = () => {
        try {
        f.contentWindow.focus();
        f.contentWindow.addEventListener("keydown", e => { if (e.key === "Escape") closeOverlay("tvView"); });
        } catch (err) {}
    };
    f.srcdoc = sketchDoc(p);
    $("tvView").hidden = false;
    tvOpen = true;
    fitFrame();
}
function fitFrame() {
    const p = PROJECTS[state.rented];
    if (!p) return;
    const v = $("tvScreen").getBoundingClientRect();
    const s = Math.min(1, (v.width - 16) / p.w, (v.height - 16) / p.h);
    const w = $("frameWrap"), f = $("playFrame");
    w.style.width = p.w * s + "px"; w.style.height = p.h * s + "px";
    f.style.width = p.w + "px"; f.style.height = p.h + "px";
    f.style.transform = "scale(" + s + ")";
}
$("tvToBook").addEventListener("click", () => { closeOverlay("tvView"); openBook(); });

/* ---------- THE JOURNAL BOOK (page-flip reader) ---------- */
let book = null, bookToken = 0;
const pgL = $("pgL"), pgR = $("pgR"), flipbook = $("flipbook");

function openBook() {
    const p = PROJECTS[state.rented];
    if (!p) return;
    closeOverlay("tvView", true);
    const token = ++bookToken;
    book = null;
    $("bookHead").textContent = p.title + " \u2014 Design Journal";
    $("coverTitle").textContent = p.title;
    $("noJournal").hidden = true;
    $("pdfFrame").hidden = true; $("pdfFrame").src = "about:blank";
    flipbook.hidden = false;
    pgL.innerHTML = ""; pgR.innerHTML = "";
    $("pageInfo").textContent = "";
    $("pdfLink").hidden = true;
    $("prevBtn").hidden = true; $("nextBtn").hidden = true;

    const ch = $("chapters");
    ch.innerHTML = "";
    if (p.journals.length > 1) {
        p.journals.forEach((j, i) => {
        const b = document.createElement("button");
        b.textContent = "Chapter " + (i + 1) + ": " + j.label;
        b.addEventListener("click", () => loadChapter(p, i));
        ch.appendChild(b);
        });
    }
    const cover = $("cover");
    cover.classList.remove("open");
    $("bookView").hidden = false;
    fitBook();
    // open the cover first, and only then load the PDF
    setTimeout(() => cover.classList.add("open"), 450);
    setTimeout(() => {
        if (token !== bookToken) return;
        if (!p.journals.length) { flipbook.hidden = true; $("noJournal").hidden = false; return; }
        loadChapter(p, 0);
    }, 1500);
}

async function loadChapter(p, i) {
    const token = ++bookToken;
    document.querySelectorAll("#chapters button").forEach((b, n) => b.classList.toggle("on", n === i));
    const url = BASE + p.folder + p.journals[i].file;
    $("pdfLink").href = url; $("pdfLink").hidden = false;
    $("pdfFrame").hidden = true; $("pdfFrame").src = "about:blank";
    flipbook.hidden = false;
    pgL.innerHTML = "<div class='blank'></div>"; pgR.innerHTML = "<div class='loading'>Opening the journal&hellip;</div>";
    $("prevBtn").hidden = true; $("nextBtn").hidden = true; $("pageInfo").textContent = "";

    if (window.pdfjsLib) {
        try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER;
        const doc = await pdfjsLib.getDocument(url).promise;
        if (token !== bookToken) return;
        const first = await doc.getPage(1);
        const v1 = first.getViewport({ scale: 1 });
        book = { doc: doc, num: doc.numPages, aspect: v1.width / v1.height, imgs: {}, spread: 0, busy: false, token: token };
        fitBook();
        $("prevBtn").hidden = false; $("nextBtn").hidden = false;
        await showSpread(0);
        return;
        } catch (err) { console.warn("Flip book unavailable, using the plain PDF instead:", err); }
    }
    // fallback: the browser's own PDF viewer in an iframe (scrolls instead of flipping)
    if (token !== bookToken) return;
    book = null;
    flipbook.hidden = true;
    $("pdfFrame").hidden = false;
    $("pdfFrame").src = url + "#page=1&view=FitH";
}

async function pageImage(n) {
    if (!book) return null;
    if (book.imgs[n]) return book.imgs[n];
    const b = book;
    const page = await b.doc.getPage(n);
    const v1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: 1000 / v1.height });
    const c = document.createElement("canvas");
    c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
    await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    b.imgs[n] = c.toDataURL("image/jpeg", 0.92);
    return b.imgs[n];
}
function pageHTML(src, n) { return src ? "<img alt='Page " + n + "' src='" + src + "'>" : "<div class='blank'></div>"; }
async function srcFor(n) { return (!n || n < 1 || n > book.num) ? null : await pageImage(n); }
async function setPage(elm, n) { const src = await srcFor(n); elm.innerHTML = pageHTML(src, n); }

async function showSpread(s) {
    const b = book;
    await Promise.all([setPage(pgL, 2 * s), setPage(pgR, 2 * s + 1)]);
    if (book !== b) return;
    updateInfo();
    [2 * s + 2, 2 * s + 3, 2 * s - 1].forEach(n => { if (n > 0 && n <= b.num) pageImage(n).catch(() => {}); });
}
function updateInfo() {
    if (!book) return;
    const s = book.spread, L = 2 * s, R = 2 * s + 1, max = Math.floor(book.num / 2);
    const parts = [];
    if (L >= 1) parts.push(L);
    if (R <= book.num) parts.push(R);
    $("pageInfo").textContent = "Page " + parts.join("\u2013") + " of " + book.num;
    $("prevBtn").disabled = s <= 0;
    $("nextBtn").disabled = s >= max;
}
async function flip(dir) {
    if (!book || book.busy) return;
    const b = book, s = b.spread, max = Math.floor(b.num / 2), ns = s + dir;
    if (ns < 0 || ns > max) return;
    b.busy = true;
    const frontN = dir > 0 ? 2 * s + 1 : 2 * s;
    const backN = dir > 0 ? 2 * ns : 2 * ns + 1;
    const [fs, bs] = await Promise.all([srcFor(frontN), srcFor(backN)]);
    if (book !== b) return;
    const leaf = el("leaf " + (dir > 0 ? "next" : "prev"));
    leaf.innerHTML = "<div class='lf front'>" + pageHTML(fs, frontN) + "</div><div class='lf back'>" + pageHTML(bs, backN) + "</div>";
    // the page underneath the turning leaf is changed first, so it is revealed as the leaf turns
    if (dir > 0) await setPage(pgR, 2 * ns + 1); else await setPage(pgL, 2 * ns);
    flipbook.appendChild(leaf);
    void leaf.offsetWidth;
    leaf.classList.add("turn");
    setTimeout(async () => {
        if (dir > 0) await setPage(pgL, 2 * ns); else await setPage(pgR, 2 * ns + 1);
        leaf.remove();
        b.spread = ns; b.busy = false;
        updateInfo();
        [2 * ns + 2, 2 * ns + 3, 2 * ns - 1].forEach(n => { if (n > 0 && n <= b.num) pageImage(n).catch(() => {}); });
    }, reduce ? 50 : 850);
}
function fitBook() {
    const st = $("flipStage").getBoundingClientRect();
    const aspect = book ? book.aspect : 0.77;
    const ph = Math.max(120, Math.min(st.height - 20, (st.width - 20) / (2 * aspect)));
    flipbook.style.setProperty("--ph", ph + "px");
    flipbook.style.setProperty("--pw", ph * aspect + "px");
}
$("prevBtn").addEventListener("click", () => flip(-1));
$("nextBtn").addEventListener("click", () => flip(1));
pgR.addEventListener("click", () => flip(1));
pgL.addEventListener("click", () => flip(-1));

/* ---------- CLOSING OVERLAYS ---------- */
function closeOverlay(id, quiet) {
    $(id).hidden = true;
    if (id === "tvView") {
        const f = $("playFrame");
        f.removeAttribute("srcdoc"); f.src = "about:blank";   // stops the sketch and any sound
        tvOpen = false;
    }
    if (id === "bookView") { bookToken++; book = null; $("pdfFrame").src = "about:blank"; }
    if (id === "shelfView") { shelfOpen = null; }
    if (!quiet) render();
}

render();

/* ---------- GRAND OPENING FLYER ---------- */
function openFlyer() {
    $("flyerView").hidden = false;
    $("flyerView").querySelector(".fl-go").focus();
}
$("flyerTab").addEventListener("click", openFlyer);
$("flyerView").addEventListener("click", e => {          // clicking the dark backdrop closes it too
    if (e.target === $("flyerView")) closeOverlay("flyerView");
});
openFlyer();   // the flyer is the first thing visitors see