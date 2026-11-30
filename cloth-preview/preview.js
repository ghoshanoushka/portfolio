// Preview: the home carousel (Bend, Bulge, Stack, Flat, Drum) with each project
// card as a sheet of cloth. Cloth simulation from Visual DEPT (clothSim.js).
// The cards are screenshots of the live cards, so this is a look-and-feel
// preview, not the real landing.
import * as THREE from "three";
import { Cloth } from "./clothSim.js";

// Files are found next to this script, so it runs from this preview page or from the landing (index.html)
const HERE = (path) => new URL(path, import.meta.url).href;
const PROJECTS = [
  { title: "Mensio", href: HERE("../projects/mensio.html"), c: ["#24407A", "#6FA6EC"], hero: "#E9F0FC" },
  { title: "Deploy Design System", href: HERE("../projects/deploy-design-system.html"), c: ["#4B3699", "#A493E3"], hero: "#ECE8FA" },
  { title: "Claim Denials", href: HERE("../projects/denials.html"), c: ["#0F5C59", "#4FC1A6"], hero: "#E6F5F1" },
  { title: "AutoML Evaluations", href: HERE("../projects/automl.html"), c: ["#2B3242", "#8A93AB"], hero: "#EEF0F5" },
];
const N = PROJECTS.length * 2;          // repeated, like the live carousel, so wrapping happens off screen
const SIM = { w: 540, h: 460, nx: 15, ny: 13 };
// What's printed on the cloth, from ?look=: paper (news/paper.html, the default), magazine
// (news/magazine.html), vintage (news/news.html), cards (screenshots of the live cards), or mix:
// magazine, paper and original cards taking turns
const asked = new URLSearchParams(location.search).get("look");
const LOOK = ["magazine", "paper", "vintage", "cards", "mix"].includes(asked) ? asked : "paper";
const lookOf = (i) => (LOOK === "mix" ? ["magazine", "paper", "cards"][i % 3] : LOOK);
const RADIUS = { magazine: 14, paper: 22, vintage: 3, cards: 22 };   // card corner, in card px
// phones get the paper card printed at its size there (same shape, larger type), so the words stay readable
const PHONE = matchMedia("(max-width: 640px)").matches;
const WIDE = (look) => (look === "paper" && PHONE ? "phone" : "wide");
const face = (look, k, tall) => HERE(look === "cards" ? `cards/${tall ? "bulge" : "bend"}-${k}.png` : `cards/${look === "vintage" ? "news" : look}-${tall ? "tall" : WIDE(look)}-${k}.png?v=2`);
const TALL = new Set(["bulge", "drum"]);

const canvas = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
// the live stage uses CSS perspective: 1100px
const PERSP = 1100;
const camera = new THREE.PerspectiveCamera(45, 1, 10, 8000);
camera.position.set(0, 0, PERSP);
let W = 0, H = 0;
function resize() {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.fov = 2 * Math.atan(H / 2 / PERSP) * 180 / Math.PI;
  camera.updateProjectionMatrix();
}
resize();
addEventListener("resize", resize);

const loader = new THREE.TextureLoader();
const tex = (src) => {
  const t = loader.load(src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// Lit like the Visual DEPT sheets: exactly the artwork at rest, a soft shade in
// the ripples and a little sheen at glancing angles. The two card shapes cross-fade
// when the layout switches, and the corners are rounded like the live cards.
const material = (a, b, radius) => new THREE.ShaderMaterial({
  uniforms: {
    uVideo: { value: null }, uVideoOn: { value: 0 }, uWash: { value: 1 }, uRectA: { value: new THREE.Vector4(2, 2, 2, 2) }, uRectB: { value: new THREE.Vector4(2, 2, 2, 2) },
    uRadius: { value: radius }, uA: { value: a }, uB: { value: b }, uMix: { value: 0 }, uSize: { value: new THREE.Vector2(540, 460) },
    uOpacity: { value: 1 }, uBright: { value: 1 }, uHero: { value: 0 }, uHeroBase: { value: new THREE.Color() }, uHeroTint: { value: new THREE.Color() }, uLight: { value: new THREE.Vector3(-.35, .5, .8).normalize() },
  },
  vertexShader: `
    varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vView = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform sampler2D uA, uB, uVideo; uniform float uMix, uOpacity, uBright, uRadius, uVideoOn, uWash, uHero; uniform vec3 uHeroBase, uHeroTint; uniform vec4 uRectA, uRectB; uniform vec2 uSize; uniform vec3 uLight;
    varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
    void main() {
      vec2 p = (vUv - .5) * uSize, q = abs(p) - (uSize * .5 - uRadius);
      float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRadius;
      float edge = 1. - smoothstep(-1., .5, d);
      if (edge <= 0.) discard;
      vec4 c = mix(texture2D(uA, vUv), texture2D(uB, vUv), uMix);
      // the hero's recording in the photo box, cropped like the page's object-fit: cover, top centre
      vec4 r = mix(uRectA, uRectB, uMix);
      // (inside the photo frame's rounded corners, 10 card px like news/paper.html)
      vec2 fp = (vUv - (r.xy + r.zw) * .5) * uSize, fq = abs(fp) - ((r.zw - r.xy) * uSize * .5 - 10.);
      float inFrame = length(max(fq, 0.)) + min(max(fq.x, fq.y), 0.) - 10.;
      if (uVideoOn > 0. && inFrame < 0.) {
        vec2 l = (vUv - r.xy) / (r.zw - r.xy);
        float ra = (r.z - r.x) * uSize.x / ((r.w - r.y) * uSize.y), va = 16. / 9.;
        vec2 v = ra > va ? vec2(l.x, 1. - (1. - l.y) * va / ra) : vec2(.5 + (l.x - .5) * ra / va, l.y);
        vec3 vid = texture2D(uVideo, v).rgb;
        vid = mix(vid / 12.92, pow((vid + .055) / 1.055, vec3(2.4)), step(.04045, vid));   // sRGB to linear, as the stills
        c.rgb = mix(c.rgb, vid, uVideoOn);
      }
      // out of focus: washed out, the colour lifted as if brightened twice (linear read as sRGB)
      vec3 lifted = mix(c.rgb * 12.92, 1.055 * pow(c.rgb, vec3(1. / 2.4)) - .055, step(.0031308, c.rgb));
      c.rgb = mix(c.rgb, lifted, uWash);
      vec3 n = normalize(vNormal); if (!gl_FrontFacing) n = -n;
      float wrap = .45;
      float facing = clamp((dot(n, uLight) + wrap) / (1. + wrap), 0., 1.);
      float lying = (uLight.z + wrap) / (1. + wrap);
      float light = .86 + .14 * facing / max(lying, .01);
      float glance = pow(1. - max(dot(n, normalize(vView)), 0.), 3.);
      vec3 col = c.rgb * light * uBright + glance * .16;
      // leaving for the project page: the print gives way to that page's hero wash (its tint glowing in
      // from the top right, as the hero's own radial gradient does), so the hero takes over seamlessly
      vec3 wash = mix(uHeroTint, uHeroBase, smoothstep(.0, .75, length((vUv - vec2(.95, 1.)) * vec2(1., .9))));
      col = mix(col, wash, uHero);
      gl_FragColor = vec4(col, edge * uOpacity);
      #include <colorspace_fragment>
    }`,
  side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false,
});

// soft coloured shadow under each card, and the colour haze behind the side cards
function blob(inner, outer) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, inner, 128, 128, outer);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.5, "rgba(255,255,255,.4)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
const shadowTex = blob(20, 128), glowTex = blob(0, 128);

// Each project's hero animation, recorded (video/*.mp4). Only the card in the middle plays its
// recording, from the start, in the paper's photo box; the others show the opening frame, which
// is printed on the page itself (cards/paper-layout.json says where that box is, per project and shape).
const SLUGS = ["mensio", "deploy", "denials", "automl"];
const box = await fetch(HERE("cards/paper-layout.json")).then((r) => r.json()).catch(() => null);
const videos = SLUGS.map((slug) => {
  const v = Object.assign(document.createElement("video"), { src: HERE(`video/${slug}.mp4?v=2`), muted: true, loop: true, playsInline: true, preload: "auto" });
  // (left as raw sRGB and decoded in the shader: tagging a video texture sRGB brightened it twice,
  // a washed-out film over the middle card that the printed stills didn't have)
  const t = new THREE.VideoTexture(v);
  return { v, t };
});
let playing = -1;
let videoOff = false;   // ?still: never play, for comparing (and window.__still(true) at runtime)
window.__still = (v) => { videoOff = v; };
window.__mode = () => [mode, from, blend];
window.__setMode = (m) => setMode(m);
window.__videos = videos;
const play = (k) => {
  if (k === playing) return;
  if (playing === "grid") playing = -2;   // (back from the grid: start the middle one over)
  videos.forEach(({ v }, j) => { if (j !== k) v.pause(); });
  playing = k;
  if (k < 0) return;
  videos[k].v.currentTime = 0;
  videos[k].v.play().catch(() => {});
};

// grid cards at least a third on screen
const onScreen = () => {
  const on = new Set(), vh = innerHeight;
  document.querySelectorAll(".projects .stage-card").forEach((el, i) => {
    if (i >= PROJECTS.length) return;
    const r = el.getBoundingClientRect(), inView = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (r.height > 0 && inView > r.height / 3) on.add(i);
  });
  return on;
};

const cards = [];
for (let i = 0; i < N; i++) {
  const p = PROJECTS[i % PROJECTS.length], k = i % PROJECTS.length, look = lookOf(i), papery = look === "paper" || look === "vintage";
  const cloth = new Cloth(SIM.w, SIM.h, SIM.nx, SIM.ny);
  cloth.place(-SIM.w / 2, -SIM.h / 2, 0);
  const geo = new THREE.PlaneGeometry(SIM.w, SIM.h, SIM.nx - 1, SIM.ny - 1);
  const mesh = new THREE.Mesh(geo, material(tex(face(look, k, false)), tex(face(look, k, true)), RADIUS[look]));
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, color: papery ? "#3a3226" : p.c[0], transparent: true, depthTest: false, depthWrite: false }));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: papery ? new THREE.Color("#c9b98f") : new THREE.Color(p.c[0]).lerp(new THREE.Color(p.c[1]), .5), transparent: true, depthTest: false, depthWrite: false }));
  scene.add(glow, shadow, mesh);
  if (look === "paper" && box) {
    const u = mesh.material.uniforms;
    u.uVideo.value = videos[k].t;
    u.uRectA.value.fromArray((box[WIDE(look)] ?? box.wide)[k]);
    u.uRectB.value.fromArray(box.tall[k]);
  }
  { const u = mesh.material.uniforms, base = new THREE.Color(p.hero); u.uHeroBase.value.copy(base); u.uHeroTint.value.copy(new THREE.Color(p.c[1]).lerp(base, .52)); }
  cards.push({ shade: shadow.material.color.clone(), i, k, look, p, cloth, geo, mesh, shadow, glow, last: null, lastD: null, bx: undefined, by: undefined, vOn: 0 });
}

/* ---------- the five layouts, as in home-cards.css ---------- */

// card size per layout (CSS --w and --ar)
function size(mode) {
  if (TALL.has(mode)) { const w = Math.min(420, .27 * W, (H - 280) * .9); return [w, w * 600 / 540]; }
  const w = Math.min(540, .8 * W, (H - 260) * 1.17);
  return [w, w * 460 / 540];
}
// where a card sits d places from the middle (whole d); in between, the values blend
function slot(mode, d, w) {
  const s = Math.sign(d), a = Math.abs(d), o = { tx: 0, ty: 0, rr: 0, ry: 0, rot: 0, sc: 1, op: 1, br: 1, glow: 0 };
  if (mode === "bend") {
    if (a === 1) Object.assign(o, { tx: s * (W / 2 - w * .18), ry: -s * 64, sc: 1.12, br: 1.05, glow: .3 });
    if (a >= 2) Object.assign(o, { tx: s * 1.1 * W, ry: -s * 80, op: 0 });
  } else if (mode === "flat") {
    if (a === 1) Object.assign(o, { tx: s * (w + 40), sc: .86, op: .5, glow: .55 });
    if (a >= 2) Object.assign(o, { tx: s * (2 * w + 80), sc: .8, op: 0 });
  } else if (mode === "stack") {
    if (d === 1) Object.assign(o, { ty: .09, sc: .92, br: .9, glow: .22 });
    if (d === 2) Object.assign(o, { ty: .17, sc: .84, br: .8, op: .6 });
    if (d >= 3) Object.assign(o, { ty: .17, sc: .84, br: .8, op: 0 });
    if (d === -1) Object.assign(o, { ty: -1.15, rot: -3, sc: 1.02, op: 0 });
    if (d <= -2) Object.assign(o, { ty: -1.3, op: 0 });
  } else if (mode === "bulge") {
    Object.assign(o, { rr: (w + 14) / .3129, ry: d * 18, br: d ? .92 : 1, op: a > 2 ? 0 : 1, glow: a === 2 ? .55 : 0 });
  } else if (mode === "drum") {
    Object.assign(o, { rr: (w + 14) / .765, ry: d * 45, br: d ? .85 : 1, op: a > 1 ? 0 : 1, glow: a === 1 ? .28 : 0 });
  }
  return o;
}
const KEYS = ["tx", "ty", "rr", "ry", "rot", "sc", "op", "br", "glow"];
function pose(mode, d) {
  const [w, h] = size(mode), f = Math.floor(d), t = d - f, A = slot(mode, f, w), B = slot(mode, f + 1, w), o = { w, h };
  for (const k of KEYS) o[k] = A[k] + (B[k] - A[k]) * t;
  return o;
}

/* ---------- Ribbon: Visual DEPT's own motion, numbers as in its ClothCanvas.jsx ---------- */

// the cards run on a diagonal from bottom left to top right, growing and turning as
// they go; scrolling throws them with momentum and they glide to a stop
const RIB = { fov: 48, base: 260 };
const rib = { offset: 50, target: 50, momentum: 0, dragging: false, lag: 0 };
const ribDims = () => {
  // (flatter and bigger than Visual DEPT's: a gentler slope, less tilt, wider cards spaced further apart)
  const mobile = W < 768, dx = mobile ? 52 : 27, min = mobile ? -52 : -36;
  return { mobile, dx, min, total: N * dx, cardW: mobile ? Math.max(220, Math.min(W * .6, 300)) : Math.max(320, Math.min(W * .3, 470)) };
};
const wrapRange = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min; };
function ribbonPose(i) {
  const { mobile, dx, min, total, cardW } = ribDims(), deg = THREE.MathUtils.degToRad;
  const xVw = wrapRange(min, min + total, i * dx + rib.offset), t = (xVw - min) / total;
  const lean = THREE.MathUtils.clamp(rib.lag * .12, -1.5, 1.5);
  const yVh = mobile ? 52 - (t - .5) * 6 : 68 - t * 24;
  const scale = (.9 + t * .18) * cardW / RIB.base;
  const rx = mobile ? deg(4 + Math.sin(t * Math.PI) * 1) : deg(6 + Math.sin(t * Math.PI) * 1.5);
  const ry = mobile ? deg(2 - t * 4) + deg(lean * .2) : deg(3 - t * 6) + deg(lean * .25);
  const rz = mobile ? deg(-2 - t * 1.5) - deg(lean * .2) : deg(-2.5 - t * 2) - deg(lean * .25);
  const w = RIB.base * scale, h = w * 460 / 540;
  return {
    x: xVw / 100 * W - W / 2, y: H / 2 - yVh / 100 * H, z: -50 + t * 100,
    q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), w, h, op: mobile && Math.abs(xVw - 50) >= 72 ? 0 : 1, br: 1, glow: 0, tall: 0, xVw,
  };
}
// the card nearest the middle of the screen
const ribCentre = () => {
  const { dx, min, total } = ribDims();
  let best = 0, far = Infinity;
  for (let i = 0; i < N; i++) { const d = Math.abs(wrapRange(min, min + total, i * dx + rib.offset) - 50); if (d < far) { far = d; best = i; } }
  return best;
};

/* ---------- the carousel layouts as a place in the scene ---------- */

// the middle of the card stage: on the landing copy, the real stage under the header; here, the window
let stageX = 0, stageY = 0;
function measureStage() {
  const r = document.querySelector(".projects .stage")?.getBoundingClientRect();
  if (r && r.height) { stageX = r.left + r.width / 2 - W / 2; stageY = H / 2 - (r.top + r.height * .46); }
  else { stageX = 0; stageY = H * .04; }
}
measureStage();

function carouselPose(m, d) {
  const P = pose(m, d), ry = THREE.MathUtils.degToRad(P.ry);
  return {
    x: stageX + P.tx + P.rr * Math.sin(ry), y: stageY - P.ty * P.h, z: P.rr * Math.cos(ry) - P.rr,
    q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, -THREE.MathUtils.degToRad(P.rot), "YXZ")),
    w: P.w * P.sc, h: P.h * P.sc, cw: P.w, ch: P.h, op: P.op, br: P.br, glow: P.glow, tall: TALL.has(m) ? 1 : 0,
  };
}
// grid (landing copy only): each sheet over its grid card, flat, in page pixels
const flat = new THREE.Quaternion();
function gridPose(c) {
  const el = document.querySelectorAll(".projects .stage-card")[c.i], r = el?.getBoundingClientRect();
  if (!r || !r.width || c.i >= PROJECTS.length) return { x: 0, y: 0, z: -400, q: flat, w: 300, h: 255, op: 0, br: 1, glow: 0, tall: 0 };
  return { x: r.left + r.width / 2 - W / 2, y: H / 2 - (r.top + r.height / 2), z: 0, q: flat, w: r.width, h: r.height, op: 1, br: 1, glow: 0, tall: 0 };
}
const place = (m, c) => (m === "ribbon" ? ribbonPose(c.i) : m === "grid" ? gridPose(c) : carouselPose(m, c.d));
const camFor = (m) => (m === "ribbon" ? { fov: RIB.fov, z: H / (2 * Math.tan(THREE.MathUtils.degToRad(RIB.fov / 2))) } : { fov: 2 * Math.atan(H / 2 / PERSP) * 180 / Math.PI, z: PERSP });

/* ---------- motion: one continuous spring for the carousel, a blend between layouts ---------- */

let cur = 0, vel = 0, target = 0;
let mode = "bend", from = "bend", blend = 1;
const go = (to) => { target = to; };
const setMode = (m) => {
  if (m === mode) return;
  // hand the place in the list across, so the same project stays in front
  if (m === "ribbon") {
    const { dx } = ribDims(), k = Math.round(cur);
    rib.offset = rib.target = 50 - k * dx; rib.momentum = 0;
  } else if (mode === "ribbon") {
    cur = target = ribCentre(); vel = 0;
  }
  from = mode; mode = m; blend = 0;
  document.querySelectorAll("button[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
};
document.querySelectorAll("button[data-mode]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
// Back on the landing from a project in the same visit: the layout they were using, with the same project in
// front, straight away (a new visit still opens in Bend; homeAt is set as a card is opened, in leave())
try {
  const s = JSON.parse(sessionStorage.getItem("homeAt") || "null");
  if (s && ["bend", "bulge", "stack", "flat", "drum", "ribbon"].includes(s.mode)) {
    cur = target = s.k;
    setMode(s.mode);
    from = mode; blend = 1;
    const root = document.querySelector(".projects"); if (root) root.dataset.mode = mode;
  }
} catch {}

// wheel and trackpad: in the carousel one card per gesture, as on the live page;
// on the ribbon a push of momentum, as in Visual DEPT
let acc = 0, used = false, lastT = 0, lastMag = 0, movedT = 0;
addEventListener("wheel", (e) => {
  if (mode === "grid") return;
  e.preventDefault();
  if (mode === "ribbon") {
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 28; else if (e.deltaMode === 2) dy *= 450;
    rib.momentum += Math.sign(dy) * Math.min(Math.abs(dy), 160) * .026 * .88;
    return;
  }
  const now = performance.now(), delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, mag = Math.abs(delta);
  const fresh = now - lastT > 220 || (now - movedT > 350 && mag > 24 && mag > lastMag * 1.8);
  if (fresh) { used = false; acc = 0; }
  lastT = now; lastMag = mag;
  if (used) return;
  acc += delta;
  if (Math.abs(acc) > 30) { go(target + Math.sign(acc)); used = true; movedT = now; }
}, { passive: false });
addEventListener("keydown", (e) => {
  const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
  if (!step || mode === "grid") return;
  if (mode === "ribbon") rib.target -= step * ribDims().dx;
  else go(target + step);
});

// pointer: brushes the sheet under it; on the ribbon a drag along the diagonal throws
// the cards (a fling keeps going); a click without a drag opens or brings in a card
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-9, -9);
const along = (x, y) => x * .97 + y * -.24;   // drag along the (gentler) diagonal
let drag = null, travelled = 0;
canvas.addEventListener("pointerdown", (e) => {
  travelled = 0;
  if (mode !== "ribbon" || e.pointerType === "touch") return;
  drag = { along: along(e.clientX, e.clientY), t: performance.now(), v: 0 };
  rib.momentum = 0; rib.dragging = true;
  canvas.setPointerCapture(e.pointerId);
});
addEventListener("pointermove", (e) => {
  mouse.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1);
  travelled += Math.abs(e.movementX) + Math.abs(e.movementY);
  if (!drag) return;
  const now = performance.now(), dt = Math.max(1, now - drag.t), a = along(e.clientX, e.clientY), delta = (drag.along - a) * 1.5;
  drag.along = a; drag.t = now;
  rib.target += delta * .08;
  drag.v = delta / dt * 16;
});
addEventListener("pointerup", () => {
  if (!drag) return;
  if (performance.now() - drag.t < 130 && Math.abs(drag.v) > .3) rib.momentum += drag.v * .18;
  drag = null; rib.dragging = false;
});
canvas.addEventListener("pointerleave", () => { if (!drag) mouse.set(-9, -9); });
let touch = null;
canvas.addEventListener("touchstart", (e) => {
  const p = e.touches[0];
  touch = { x: p.clientX, y: p.clientY, x0: p.clientX, t: performance.now(), v: 0 };
  if (mode === "ribbon") { rib.momentum = 0; rib.dragging = true; }
}, { passive: true });
canvas.addEventListener("touchmove", (e) => {
  if (!touch || mode !== "ribbon") return;
  e.preventDefault();
  const p = e.touches[0], now = performance.now(), dt = Math.max(1, now - touch.t);
  const delta = (touch.y - p.clientY) * 1.8 + (touch.x - p.clientX) * 1.4;
  touch.x = p.clientX; touch.y = p.clientY; touch.t = now;
  rib.target += delta * .18;
  touch.v = delta / dt * 18;
}, { passive: false });
canvas.addEventListener("touchend", (e) => {
  if (!touch) return;
  if (mode === "ribbon") {
    if (performance.now() - touch.t < 140 && Math.abs(touch.v) > .2) rib.momentum += touch.v * .24;
    rib.dragging = false;
  } else {
    const dx = e.changedTouches[0].clientX - touch.x0;
    if (Math.abs(dx) > 40) go(target + (dx < 0 ? 1 : -1));
  }
  touch = null;
});
let hovered = null;
canvas.addEventListener("click", () => {
  if (!hovered || travelled > 6 || leaving) return;
  if (mode === "ribbon") { leave(hovered); return; }
  const d = hovered.d;
  if (Math.abs(d) < .5) leave(hovered);
  else go(target + Math.sign(d));
});
// on the grid the link is the see-through card over the sheet: it takes the same way out
document.querySelector(".projects")?.addEventListener("click", (e) => {
  const a = e.target.closest?.(".stage-card"), i = [...document.querySelectorAll(".projects .stage-card")].indexOf(a);
  if (mode !== "grid" || i < 0 || i >= PROJECTS.length || e.metaKey || e.ctrlKey || e.shiftKey || leaving) return;
  e.preventDefault();
  leave(cards[i]);
});

/* ---------- into the project: four ways out, to choose between ---------- */

// The card keeps its own proportions in every one (nothing is stretched), and the project page picks up
// where the landing left off (styles.css, html[data-from-card]):
//   fly     the card's picture (the same recording as the project's hero) lifts out of it, is caught by a
//           breeze out toward the right edge, then swoops back and opens out into the hero's place; it's
//           cropped, never squashed, as its shape changes, and the page comes in around it
//   lift    the card rises toward you and dissolves; the page turns white; the project rises in
//   dive    you fall into the card: it grows past the edges of the screen, its print melting into the
//           project's colour, and the project page surfaces out of that colour
//   breeze  the card is caught by a gust and flutters up and away; the others drift down; the project
//           slides up from below
//   curtain a sheet in the project's colour rises over everything from the bottom; on the project page
//           it carries on up and away, uncovering it
// Which one: Fly; ?tx= on the landing tries another, for that visit only.
const TX = ["fly", "lift", "dive", "breeze", "curtain"];
let tx = (() => { try { localStorage.removeItem("cardTx"); const q = new URLSearchParams(location.search).get("tx"); return TX.includes(q) ? q : "fly"; } catch { return "fly"; } })();
const HAND = 1;   // (how far through Fly's flight the project page takes over: as it lands, so the breeze plays out in full)
const LEAVE = { fly: 1700, lift: 700, dive: 950, breeze: 1000, curtain: 800 };
let leaving = null;
const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// The picture's flight, on the breeze. It starts exactly over the card's photo box, and a gust takes it as
// it took the Breeze card: picking up speed, turning over, the cloth billowing, out past the right edge.
// Then it's carried on in from the left edge (the wind still blowing left to right), slowing, the cloth settling as it slows, and opens out
// as it lands flat on the hero.
const flyLast = new THREE.Vector3(), flyQI = new THREE.Quaternion();
function fly(L, t, now, dt) {
  const c = L.c, u = flyMat.uniforms;
  if (!L.path) {
    const cu = c.mesh.material.uniforms, r = cu.uRectA.value.clone().lerp(cu.uRectB.value, cu.uMix.value);
    const mid = c.mesh.localToWorld(new THREE.Vector3(((r.x + r.z) / 2 - .5) * SIM.w, ((r.y + r.w) / 2 - .5) * SIM.h, 0));
    const w0 = (r.z - r.x) * c.mesh.scale.x * SIM.w, h0 = (r.w - r.y) * c.mesh.scale.y * SIM.h;
    const [hl, ht, hw, hh] = heroRect();
    L.path = { mid, w0, h0, end: new THREE.Vector3(hl + hw / 2 - W / 2, H / 2 - (ht + hh / 2), 0), hw, hh };
    L.q0 = c.mesh.quaternion.clone();
    flyCloth.place(-FLY.w / 2, -FLY.h / 2, 0);
    L.flyLast = null;
    flyer.visible = true;
  }
  const P = L.path, OUT = .5;
  let x, y, z, w, h, q;
  if (t < OUT) {
    // out: the Breeze card's motion (accelerating, lifting, turning over), bent toward the right edge
    const k = t / OUT, e = k * k * k;
    x = P.mid.x + (W / 2 - P.mid.x + P.w0 * .9) * e; y = P.mid.y + H * .32 * e; z = 120 * Math.sin(k * Math.PI * .8);
    w = P.w0; h = P.h0;
    q = L.q0.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.9 * e, .5 * e, -.35 * e)));
  } else {
    // back: still going the way the wind blows, in from just past the left edge, gliding down and slowing onto the hero
    const k = (t - OUT) / (1 - OUT), e = 1 - (1 - k) ** 3;
    const sx = -W / 2 - P.hw * .55, sy = H / 2 * .2 + P.hh * .3;
    x = sx + (P.end.x - sx) * e; y = sy + (P.end.y - sy) * e; z = 100 * (1 - e) * (1 - e);
    // (it comes back in at the size it left the card, and grows steadily on the way to the hero)
    const g = THREE.MathUtils.smoothstep(k, 0, 1);
    w = P.w0 + (P.hw - P.w0) * g; h = P.h0 + (P.hh - P.h0) * g;
    q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.6 * (1 - e), .45 * (1 - e), -.3 * (1 - e)));
    if (!L.back) { L.back = true; L.flyLast = null; }   // (off screen: it re-enters without a jolt to the cloth)
  }
  flyer.position.set(x, y, z);
  flyer.quaternion.copy(q);
  const sx = w / FLY.w, sy = h / FLY.h;
  flyer.scale.set(sx, sy, (sx + sy) / 2);
  u.uSize.value.set(w, h);
  u.uRadius.value = 10 + 10 * THREE.MathUtils.smoothstep(t, .75, 1);   // (the card frame's corners, then the hero's)
  // the cloth feels how the sheet moved, in its own frame, as the cards' do (more on the way out)
  if (!L.flyLast) L.flyLast = new THREE.Vector3(x, y, z);
  else {
    const V = new THREE.Vector3(x, y, z).sub(L.flyLast).applyQuaternion(flyQI.copy(q).invert());
    L.flyLast.set(x, y, z);
    const feel = t < OUT ? 1.5 : .9 * (1 - THREE.MathUtils.smoothstep(t, .7, 1));
    flyCloth.step(dt, flyCloth.x + V.x / sx * feel, flyCloth.y + V.y / sy * feel, flyCloth.z + V.z * feel, now / 1000, null);
  }
  // copied onto the sheet, easing out flat over the last stretch so it lands smooth
  const pos = flyGeo.attributes.position, nor = flyGeo.attributes.normal, cp = flyCloth.pos, cn = flyCloth.normal;
  const ox = flyCloth.x + FLY.w / 2, oy = flyCloth.y + FLY.h / 2, oz = flyCloth.z, flat01 = THREE.MathUtils.smoothstep(t, .82, .98);
  for (let r = 0; r < FLY.ny; r++) for (let col = 0; col < FLY.nx; col++) {
    const i = r * FLY.nx + col, s = (FLY.ny - 1 - r) * FLY.nx + col;
    const fx = (col / (FLY.nx - 1) - .5) * FLY.w, fy = (.5 - r / (FLY.ny - 1)) * FLY.h;
    pos.setXYZ(i, cp[s * 3] - ox + (fx - (cp[s * 3] - ox)) * flat01, cp[s * 3 + 1] - oy + (fy - (cp[s * 3 + 1] - oy)) * flat01, (cp[s * 3 + 2] - oz) * (1 - flat01));
    nor.setXYZ(i, cn[s * 3] * (1 - flat01), cn[s * 3 + 1] * (1 - flat01), cn[s * 3 + 2] * (1 - flat01) + flat01);
  }
  pos.needsUpdate = nor.needsUpdate = true;
  flyGeo.computeBoundingSphere();
}
const easeIn = (t) => t * t * t;
const curtain = Object.assign(document.createElement("div"), { className: "card-curtain" });
document.body.append(curtain);
// Where the project page's hero sits on a screen this wide (it notes this itself each time it opens: see
// site.js), or a close guess the first time.
function heroRect() {
  try { const s = JSON.parse(localStorage.getItem("heroRect") || "null"); if (s && s.w === innerWidth) return s.r; } catch {}
  const w = innerWidth >= 960 ? Math.min(.641 * innerWidth, 1200) : innerWidth - (innerWidth >= 720 ? 48 : 32);
  return [(innerWidth - w) / 2, innerWidth >= 960 ? 198 : innerWidth >= 720 ? 134 : 191, w, w * (innerWidth >= 720 ? 9 / 21 : 9 / 16)];
}
// the flying picture: a sheet playing the project's recording, cropped to whatever shape it has (top
// centre, like the page's object-fit: cover), with round corners and a ripple while it's in the air
// (a real sheet of the same cloth as the cards, so the breeze catches it the way it catches them)
const FLY = { w: 540, h: 304, nx: 17, ny: 10 };
const flyCloth = new Cloth(FLY.w, FLY.h, FLY.nx, FLY.ny);
const flyMat = new THREE.ShaderMaterial({
  uniforms: { uVideo: { value: null }, uSize: { value: new THREE.Vector2(1, 1) }, uRadius: { value: 10 }, uOpacity: { value: 1 }, uLight: { value: new THREE.Vector3(-.35, .5, .8).normalize() } },
  vertexShader: `
    varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position, 1.);
      vView = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform sampler2D uVideo; uniform vec2 uSize; uniform float uRadius, uOpacity; uniform vec3 uLight;
    varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
    void main() {
      vec2 p = (vUv - .5) * uSize, q = abs(p) - (uSize * .5 - uRadius);
      float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRadius;
      float edge = 1. - smoothstep(-1., .5, d);
      if (edge <= 0.) discard;
      float ra = uSize.x / uSize.y, va = 16. / 9.;
      vec2 v = ra > va ? vec2(vUv.x, 1. - (1. - vUv.y) * va / ra) : vec2(.5 + (vUv.x - .5) * ra / va, vUv.y);
      vec3 c = texture2D(uVideo, v).rgb;
      c = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c));
      // lit like the cards: a soft shade in the folds, a little sheen at glancing angles
      vec3 n = normalize(vNormal); if (!gl_FrontFacing) n = -n;
      float wrap = .45, facing = clamp((dot(n, uLight) + wrap) / (1. + wrap), 0., 1.), lying = (uLight.z + wrap) / (1. + wrap);
      float light = .84 + .16 * facing / max(lying, .01), glance = pow(1. - max(dot(n, normalize(vView)), 0.), 3.);
      gl_FragColor = vec4(c * light + glance * .16, edge * uOpacity);
      #include <colorspace_fragment>
    }`,
  transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
});
const flyGeo = new THREE.PlaneGeometry(FLY.w, FLY.h, FLY.nx - 1, FLY.ny - 1);
const flyer = new THREE.Mesh(flyGeo, flyMat);
flyer.visible = false; flyer.renderOrder = 2e4;
scene.add(flyer);
// The project page is got ready in the background, out of sight, before it's needed: as soon as a card
// is under the pointer for a moment, and at the latest the moment it's clicked. In Chrome and Edge it's
// rendered whole (a prerender), so when the picture lands the page is simply there; elsewhere it's
// at least already downloaded.
const readied = new Set();
function ready(href, now = false) {
  if (readied.has(href + now)) return;
  readied.add(href + now);
  if (HTMLScriptElement.supports?.("speculationrules")) {
    const s = document.createElement("script");
    s.type = "speculationrules";
    s.textContent = JSON.stringify({ prerender: [{ source: "list", urls: [href], eagerness: "immediate" }] });
    document.head.append(s);
  } else document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", href }));
}
let hoverSince = 0, hoverOf = null;
function leave(c) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { location.href = c.p.href; return; }
  ready(c.p.href, true);
  const tx1 = tx === "fly" && !(c.look === "paper" && box) ? "breeze" : tx;   // (only the paper cards have the picture; just this once)
  leaving = { c, t0: performance.now(), from: null, ms: LEAVE[tx1], tx: tx1 };
  if (tx1 === "fly") {
    flyMat.uniforms.uVideo.value = videos[c.k].t;
    const v = videos[c.k].v; if (v.paused) v.play().catch(() => {});
  }
  try { sessionStorage.setItem("fromCard", JSON.stringify({ href: c.p.href, tx: tx1, tint: c.p.hero, deep: c.p.c[1] })); } catch {}
  try { sessionStorage.setItem("homeAt", JSON.stringify({ mode: mode === "grid" ? from : mode, k: mode === "ribbon" ? ribCentre() : mode === "grid" ? c.i : Math.round(cur) })); } catch {}
  document.body.classList.add("card-leaving", `tx-${tx1}`);
  if (tx1 === "curtain") { curtain.style.setProperty("--tint", c.p.hero); curtain.style.setProperty("--deep", c.p.c[1]); }
  canvas.style.cursor = "default";
}
// (only a card's way out crossfades into the page it opens; the header links just go)
// (Fly needs no crossfade: by the hand-over the picture is all that's left, and the project page draws its own
// in the same spot, so a straight swap is seamless, where a crossfade would pale the picture mid-flight)
addEventListener("pageswap", (e) => { if (!leaving || leaving.tx === "fly") e.viewTransition?.skipTransition(); });
addEventListener("pageshow", (e) => {
  // (back to the landing from the project, out of the back/forward cache: as it was before the click)
  if (!e.persisted || !leaving) return;
  document.body.classList.remove("card-leaving", `tx-${leaving.tx}`);
  leaving = null;
  for (const c of cards) { c.mesh.material.uniforms.uHero.value = 0; c.lastKey = null; c.leaveFrom = null; }
  flyer.visible = false;
});
document.head.insertAdjacentHTML("beforeend", `<style>
  /* (the page turns the project page's colour as the card lands, so nothing changes at the handoff) */
  body.home-cards.card-leaving:not(.tx-dive, .tx-curtain) { background: var(--background); transition: background .6s ease .05s; }
  .card-curtain { position: fixed; inset: 0; z-index: 50; pointer-events: none; translate: 0 102%; border-radius: 28px 28px 0 0;
    background: radial-gradient(140% 120% at 90% 0%, color-mix(in srgb, var(--deep) 40%, var(--tint)), var(--tint) 60%); }
  body.tx-curtain .card-curtain { translate: 0 0; border-radius: 0; transition: translate .75s cubic-bezier(.7, 0, .25, 1), border-radius .75s cubic-bezier(.7, 0, .25, 1); }
  body.card-leaving.tx-fly .projects.is-grid .stage { transition-duration: .2s; }
  body.card-leaving :is(.stage-tabs, .home-made, .vc-tree, .vc-pick, .vc-panel, .cursor-label, .projects.is-grid .stage) { opacity: 0; transition: opacity .35s ease; pointer-events: none; }
</style>`);

const ease = (t) => t * t * (3 - 2 * t);
const V = new THREE.Vector3(), QI = new THREE.Quaternion();
let clock = performance.now();

function frame(now) {
  const dt = Math.min((now - clock) / 1000, 1 / 30);
  clock = now;
  // carousel: a critically damped spring, so a scroll mid-way retargets smoothly
  const K = 46, C = 2 * Math.sqrt(K);
  vel += (K * (target - cur) - C * vel) * dt;
  cur += vel * dt;
  // ribbon: Visual DEPT's momentum, friction and easing, per frame as there
  if (Math.abs(rib.momentum) > .001) { rib.target += rib.momentum; rib.momentum *= .925; } else rib.momentum = 0;
  rib.lag = rib.target - rib.offset;
  rib.offset += rib.lag * (rib.dragging ? .16 : .075);
  if (blend < 1) blend = Math.min(1, blend + dt / .8);
  const b = ease(blend);
  const ca = camFor(from), cb = camFor(mode);
  camera.fov = ca.fov + (cb.fov - ca.fov) * b;
  camera.position.z = ca.z + (cb.z - ca.z) * b;
  camera.updateProjectionMatrix();

  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(cards.filter((c) => c.mesh.visible).map((c) => c.mesh));
  hits.sort((x, y) => y.object.renderOrder - x.object.renderOrder);
  const top = hits[0];
  hovered = top ? cards.find((c) => c.mesh === top.object) : null;
  canvas.style.cursor = drag ? "grabbing" : hovered ? "pointer" : mode === "ribbon" ? "grab" : "default";
  // (a card rested on for a moment: its page starts getting ready, in case it's the one)
  if (hovered !== hoverOf) { hoverOf = hovered; hoverSince = now; }
  else if (hovered && now - hoverSince > 250) ready(hovered.p.href);

  // (re-measured while the carousel shows: the grid lays the page out differently)
  if (mode !== "grid") measureStage();
  // the card in the middle plays its recording
  const middle = mode === "ribbon" ? ribCentre() : ((Math.round(cur) % N) + N) % N;
  // on the grid, the cards on screen play (on a phone that's one or two, not all four at once)
  const seen = mode === "grid" ? onScreen() : null;
  if (mode === "grid") {
    videos.forEach(({ v }, k) => {
      if (seen.has(k) && !videoOff) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
    });
    playing = "grid";
  } else play(cards[middle].look === "paper" ? cards[middle].k : -1);
  const lit = (c) => (mode === "grid" ? c.i < PROJECTS.length && seen.has(c.k) : c.i === middle);

  const lt = leaving ? Math.min(1, (now - leaving.t0) / leaving.ms) : 0;   // (how far into leaving for a project)
  for (const c of cards) {
    // d: places from the middle of the carousel, wrapped into -N/2..N/2 (the wrap is out of sight)
    c.d = ((((c.i - cur) % N) + N + N / 2) % N) - N / 2;
    const A = place(from, c), B = place(mode, c), mix = (k) => A[k] + (B[k] - A[k]) * b;
    let x = mix("x"), y = mix("y"), z = mix("z"), Q = A.q.clone().slerp(B.q, b);
    let w = mix("w"), h = mix("h"), op = mix("op");
    if (leaving) {
      if (!c.leaveFrom) c.leaveFrom = { x, y, z, Q: Q.clone(), w, h, op };
      const f = c.leaveFrom, T = leaving.tx, me = leaving.c === c;
      if (me) {
        op = 1;
        if (T === "lift") {
          // up toward you, a touch larger, dissolving
          const e = easeIO(lt), s = 1 + .1 * e;
          z = f.z + 140 * e; y = f.y + 24 * e; w = f.w * s; h = f.h * s; op = 1 - THREE.MathUtils.smoothstep(lt, .35, 1);
          Q = f.Q.clone().slerp(flat, e);
        } else if (T === "dive") {
          // grows (in proportion) until it's past every edge of the screen, toward the middle
          const e = easeIn(lt), cover = Math.max(W / f.w, H / f.h) * 1.35, s = 1 + (cover - 1) * e;
          x = f.x * (1 - e); y = f.y * (1 - e); w = f.w * s; h = f.h * s;
          Q = f.Q.clone().slerp(flat, Math.min(1, lt * 2));
        } else if (T === "breeze") {
          // a gust takes it: up and off the top, turning, the cloth fluttering
          const e = easeIn(lt);
          x = f.x + 260 * e; y = f.y + (H + f.h) * e; z = f.z + 120 * Math.sin(lt * Math.PI);
          Q = f.Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.9 * e, .5 * e, -.35 * e)));
        }
        else if (T === "fly") op = 1 - THREE.MathUtils.smoothstep(lt, .04, .26);
        // (curtain: it stays where it is, under the rising sheet)
      } else if (T === "breeze") {
        const e = easeIn(Math.min(1, lt * 1.2));
        y = f.y - 160 * e; op = f.op * (1 - e);
      } else op *= 1 - Math.min(1, lt / .4);
    }
    const sx = w / SIM.w, sy = h / SIM.h;
    c.mesh.position.set(x, y, z);
    c.mesh.quaternion.copy(Q);
    c.mesh.scale.set(sx, sy, (sx + sy) / 2);
    const u = c.mesh.material.uniforms;
    u.uMix.value = mix("tall");
    u.uSize.value.set(A.cw ?? A.w, A.ch ?? A.h).lerp(new THREE.Vector2(B.cw ?? B.w, B.ch ?? B.h), b);
    u.uOpacity.value = op; u.uBright.value = leaving?.c === c ? 1 + (mix("br") - 1) * (1 - lt) : mix("br");
    // (diving in, the print melts into the project's colour, and its corners stay a gentle size on screen)
    u.uHero.value = leaving?.c === c && leaving.tx === "dive" ? THREE.MathUtils.smoothstep(lt, .2, .75) : 0;
    u.uRadius.value = leaving?.c === c && leaving.tx === "dive" ? RADIUS[c.look] * c.leaveFrom.w / w : RADIUS[c.look];
    c.vOn += ((lit(c) && c.look === "paper" && !videoOff ? 1 : 0) - c.vOn) * Math.min(1, dt * 6);
    u.uVideoOn.value = c.vOn;
    // every card but the one in the middle is washed out; it clears as a card arrives
    c.focus = (c.focus ?? 0) + ((lit(c) ? 1 : 0) - (c.focus ?? 0)) * Math.min(1, dt * 5);
    u.uWash.value = 1 - c.focus;
    c.mesh.visible = op > .01;

    // drive the cloth by how the card moved, felt in its own frame
    const key = mode === "ribbon" ? B.xVw : c.d;
    const jumped = c.lastKey != null && Math.abs(key - c.lastKey) > (mode === "ribbon" ? 60 : 2);
    c.lastKey = key;
    if (!c.last || jumped) {
      c.cloth.place(-SIM.w / 2, -SIM.h / 2, 0);
      c.last = new THREE.Vector3(x, y, z);
    } else {
      V.set(x, y, z).sub(c.last).applyQuaternion(QI.copy(Q).invert());
      c.last.set(x, y, z);
      const feel = leaving?.c === c ? (leaving.tx === "breeze" ? 1.4 : leaving.tx === "dive" ? .1 : .35) : .65;
      let brush = null;
      if (hovered === c && top && !drag) {
        const l = c.mesh.worldToLocal(top.point.clone()), bx = l.x + SIM.w / 2, by = l.y + SIM.h / 2;
        brush = { x: bx, y: by, vx: c.bx === undefined ? 0 : (bx - c.bx) / dt, vy: c.by === undefined ? 0 : (by - c.by) / dt, reach: .35 * SIM.w };
        c.bx = bx; c.by = by;
        c.cloth.wake();
      } else c.bx = c.by = undefined;
      c.cloth.step(dt, c.cloth.x + V.x / sx * feel, c.cloth.y + V.y / sy * feel, c.cloth.z + V.z * feel, now / 1000, brush);
    }
    const pos = c.geo.attributes.position, nor = c.geo.attributes.normal, cp = c.cloth.pos, cn = c.cloth.normal;
    const px = c.cloth.x + SIM.w / 2, py = c.cloth.y + SIM.h / 2, pz = c.cloth.z;
    for (let r = 0; r < SIM.ny; r++) for (let col = 0; col < SIM.nx; col++) {
      const t = r * SIM.nx + col, s = (SIM.ny - 1 - r) * SIM.nx + col;
      pos.setXYZ(t, cp[s * 3] - px, cp[s * 3 + 1] - py, cp[s * 3 + 2] - pz);
      nor.setXYZ(t, cn[s * 3], cn[s * 3 + 1], cn[s * 3 + 2]);
    }
    pos.needsUpdate = nor.needsUpdate = true;
    c.geo.computeBoundingSphere();

    // shadow just under the card, haze spread wide behind the side cards
    c.shadow.position.set(x, y - h * .1, z - 1);
    c.shadow.quaternion.copy(Q);
    c.shadow.scale.set(w * 1.05, h * 1.05, 1);
    // (black on the lamp's dark page, where the tinted shadow would glow like a pale card)
    const dk = document.documentElement.classList.contains("lamp-on");
    c.shadow.material.color.set(dk ? "#000" : c.shade);
    c.shadow.material.opacity = (dk ? .7 : .45) * op;
    c.shadow.visible = c.mesh.visible;
    const glow = mix("glow");
    c.glow.position.set(x, y, z - 2);
    c.glow.quaternion.copy(Q);
    c.glow.scale.set(w * 2.6, h * 1.2, 1);
    c.glow.material.opacity = glow * op;
    c.glow.visible = glow * op > .01;
  }
  // back to front: nearer the viewer later, and in the carousel the middle card above its neighbours
  const rank = (c) => c.mesh.position.z - (mode === "ribbon" ? 0 : Math.abs(c.d) * 40 * b) - (from === "ribbon" ? 0 : Math.abs(c.d) * 40 * (1 - b));
  [...cards].sort((p, q) => rank(p) - rank(q)).forEach((c, k) => { c.glow.renderOrder = k * 3; c.shadow.renderOrder = k * 3 + 1; c.mesh.renderOrder = k * 3 + 2; });

  if (leaving?.tx === "fly") fly(leaving, lt, now, dt);
  // (Fly hands over before the picture has quite settled: the project page finishes the settle itself,
  // from exactly where the picture is, with its content already fading in. See styles.css, fly.)
  const handAt = leaving?.tx === "fly" ? leaving.ms * HAND : leaving?.ms + 40;
  if (leaving && !leaving.gone && now - leaving.t0 > handAt) {
    leaving.gone = true;
    try {
      const f = JSON.parse(sessionStorage.getItem("fromCard"));
      // where the card's recording of the hero is, so the page's hero carries on from there (media/hero-clock.js)
      f.vt = videos[leaving.c.k].v.currentTime; f.at = Date.now();
      if (leaving.tx === "fly") {
        const [hl, ht, hw, hh] = heroRect();
        const cx = flyer.position.x + W / 2, cy = H / 2 - flyer.position.y, w = flyer.scale.x * FLY.w, h = flyer.scale.y * FLY.h;
        f.from = { dx: cx - (hl + hw / 2), dy: cy - (ht + hh / 2), sx: w / hw, sy: h / hh };
      }
      sessionStorage.setItem("fromCard", JSON.stringify(f));
    } catch {}
    location.href = leaving.c.p.href;
  }
  // (the chosen card above all the rest)
  if (leaving) { leaving.c.mesh.renderOrder = 1e4; leaving.c.shadow.renderOrder = 1e4 - 1; leaving.c.shadow.material.opacity *= 1 - lt; }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
