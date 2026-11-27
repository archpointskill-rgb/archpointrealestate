import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, HemisphereLight, DirectionalLight, AmbientLight,
  TextureLoader, SRGBColorSpace, BoxGeometry, MeshStandardMaterial, Mesh, PlaneGeometry, InstancedMesh,
  Object3D, CylinderGeometry, SphereGeometry, RingGeometry, MeshBasicMaterial, Vector3, DoubleSide,
  PCFSoftShadowMap, ACESFilmicToneMapping, Raycaster, Vector2, CircleGeometry
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const IMG_W = 1132, IMG_H = 1536, S = 0.01;            // 1 px = 0.01 world units
const toWorld = (px, py) => new Vector3((px - IMG_W / 2) * S, 0, (py - IMG_H / 2) * S);

// Land-use palette taken from the DSIRDA legend: [r,g,b, height, jitter]
const ZONES = [
  { k: 'res',  c: [246, 238, 118], h: 0.283, j: 0.104 },
  { k: 'res2', c: [250, 246, 160], h: 0.212, j: 0.083 },
  { k: 'hac',  c: [240, 178, 30],  h: 0.707, j: 0.229 },
  { k: 'ind',  c: [146, 118, 190], h: 0.460, j: 0.125 },
  { k: 'ind2', c: [120, 100, 175], h: 0.530, j: 0.125 },
  { k: 'kno',  c: [222, 140, 205], h: 0.389, j: 0.104 },
  { k: 'pub',  c: [228, 45, 45],   h: 0.424, j: 0.104 },
  { k: 'sol',  c: [238, 128, 128], h: 0.088, j: 0.000 },
  { k: 'cc',   c: [55, 60, 165],   h: 1.238, j: 0.364 },
  { k: 'agr',  c: [98, 188, 80],   h: 0.062, j: 0.021 },
  { k: 'agr2', c: [70, 170, 70],   h: 0.062, j: 0.021 },
  { k: 'rec',  c: [168, 208, 60],  h: 0.088, j: 0.031 },
  { k: 'tou',  c: [30, 140, 60],   h: 0.106, j: 0.031 }
];
const EXCLUDE = [[910, 900, 1070, 1315], [930, 350, 1065, 450], [70, 1090, 270, 1205], [395, 1145, 445, 1200]];

export const PLACES = [
  { id: 'aa',  name: 'Activation Area', px: 612, py: 690, text: '22.54 sq. km Phase 1 with roads, utility tunnels, the ABCD building and the first factories already in place.' },
  { id: 'cc',  name: 'City Centre', px: 462, py: 800, text: 'The central business district along the high-access corridors, planned for offices, retail and civic buildings.' },
  { id: 'ind', name: 'Semicon & Industrial Belt', px: 520, py: 612, text: 'Industrial zones hosting the Tata Electronics fab, ReNew solar manufacturing and other electronics and heavy industry.' },
  { id: 'air', name: 'International Airport', px: 880, py: 345, text: 'Dholera International Airport, planned as the largest in Western India for cargo and passengers.' },
  { id: 'exp', name: 'Ahmedabad–Dholera Expressway', px: 676, py: 470, text: 'Operational since March 2026. Ahmedabad is about 45 minutes away.' },
  { id: 'sol', name: 'Solar Park', px: 748, py: 515, text: '4,400 MW planned over 8,500+ ha. Phase I is 1,000 MW.' },
  { id: 'crz', name: 'Coastal Regulation Zone', px: 820, py: 860, text: 'Protected coastal belt along the Gulf of Khambhat, kept free of development.' },
  { id: 'res', name: 'Residential Neighbourhoods', px: 380, py: 1010, text: 'Town Planning schemes TP5B and TP5C2 lay out the residential plots and neighbourhood centres.' }
];

export function init(root) {
  const canvas = root.querySelector('canvas');
  const labels = root.querySelector('[data-labels]');
  const card = root.querySelector('[data-card]');
  const loading = root.querySelector('[data-loading]');
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { root.classList.add('no-webgl'); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  scene.background = new Color(0x0b1120);
  scene.fog = new Fog(0x0b1120, 14, 32);

  const camera = new PerspectiveCamera(38, 1, 0.1, 100);
  const HOME = { pos: new Vector3(4.0, 7.4, 8.2), target: new Vector3(0.25, 0, 0.35) };
  camera.position.copy(HOME.pos);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(HOME.target);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.minDistance = 2.2; controls.maxDistance = 22;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.autoRotate = true; controls.autoRotateSpeed = 0.45;
  controls.screenSpacePanning = false;

  scene.add(new HemisphereLight(0xdbeafe, 0x1f2937, 0.9));
  scene.add(new AmbientLight(0xffffff, 0.25));
  const sun = new DirectionalLight(0xfff1d6, 2.2);
  sun.position.set(-6, 12, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  // Ground
  const ground = new Mesh(new CircleGeometry(40, 64), new MeshStandardMaterial({ color: 0x0f172a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.36; ground.receiveShadow = true; scene.add(ground);

  const W = IMG_W * S, D = IMG_H * S, T = 0.34;
  const side = new MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  const tex = new TextureLoader().load(root.dataset.map, () => { buildZones(tex.image); loading.style.opacity = 0; setTimeout(() => loading.remove(), 600); });
  tex.colorSpace = SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const top = new MeshStandardMaterial({ map: tex, roughness: 0.85 });
  const slab = new Mesh(new BoxGeometry(W, T, D), [side, side, top, side, side, side]);
  slab.position.y = -T / 2; slab.receiveShadow = true; slab.castShadow = true; scene.add(slab);

  // Zones as instanced blocks sampled from the official plan
  let zones = null, zoneData = [], growT = 0, zonesOn = true;
  const dummy = new Object3D();
  function buildZones(img) {
    const cv = document.createElement('canvas'); cv.width = IMG_W; cv.height = IMG_H;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, IMG_W, IMG_H);
    const px = cx.getImageData(0, 0, IMG_W, IMG_H).data;
    const STEP = 8, cell = STEP * S;
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 360; y < 1275; y += STEP) for (let x = 190; x < 1000; x += STEP) {
      if (EXCLUDE.some(r => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])) continue;
      let r = 0, g = 0, b = 0, n = 0, q = 0;
      for (let dy = 1; dy < STEP; dy += 2) for (let dx = 1; dx < STEP; dx += 2) {
        const i = ((y + dy) * IMG_W + (x + dx)) * 4; r += px[i]; g += px[i + 1]; b += px[i + 2];
        q += px[i] * px[i] + px[i + 1] * px[i + 1] + px[i + 2] * px[i + 2]; n++;
      }
      r /= n; g /= n; b /= n;
      const sd = Math.sqrt(Math.max(0, q / n - (r * r + g * g + b * b)) / 3);
      if (sd > 26) continue;
      if (Math.max(r, g, b) - Math.min(r, g, b) < 40) continue;
      let best = null, bd = 1e9;
      for (const z of ZONES) { const d = (z.c[0] - r) ** 2 + (z.c[1] - g) ** 2 + (z.c[2] - b) ** 2; if (d < bd) { bd = d; best = z; } }
      if (bd > 1800) continue;
      const h = best.h + rnd() * best.j;
      const p = toWorld(x + STEP / 2, y + STEP / 2);
      zoneData.push({ x: p.x, z: p.z, h, col: new Color(r / 255, g / 255, b / 255).convertSRGBToLinear().multiplyScalar(1.08), w: cell * (best.h > 0.15 ? 0.82 : 0.98), d: p.length() });
    }
    const geo = new BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
    zones = new InstancedMesh(geo, new MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 }), zoneData.length);
    zones.castShadow = true; zones.receiveShadow = true;
    zoneData.forEach((z, i) => zones.setColorAt(i, z.col));
    scene.add(zones); setGrowth(0);
  }
  function setGrowth(t) {
    if (!zones) return;
    zoneData.forEach((z, i) => {
      const local = Math.min(1, Math.max(0, (t * 9 - z.d) / 2.2));
      const e = 1 - Math.pow(1 - local, 3);
      dummy.position.set(z.x, 0.002, z.z); dummy.scale.set(z.w, Math.max(0.0001, z.h * e), z.w); dummy.updateMatrix();
      zones.setMatrixAt(i, dummy.matrix);
    });
    zones.instanceMatrix.needsUpdate = true;
  }

  // Pins
  const pinMat = new MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.9, roughness: 0.3 });
  const ringMat = new MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.6, side: DoubleSide, depthWrite: false });
  const pins = PLACES.map((p) => {
    const g = new Object3D(); const w = toWorld(p.px, p.py); g.position.copy(w);
    const stem = new Mesh(new CylinderGeometry(0.012, 0.012, 2.0, 8), pinMat); stem.position.y = 1.0;
    const head = new Mesh(new SphereGeometry(0.075, 20, 16), pinMat); head.position.y = 2.05; head.castShadow = true;
    const ring = new Mesh(new RingGeometry(0.08, 0.12, 40), ringMat.clone()); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01;
    head.userData.place = p; g.add(stem, head, ring); scene.add(g);
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'd3-label'; el.textContent = p.name;
    el.addEventListener('click', () => focusPlace(p.id));
    labels.appendChild(el);
    return { p, g, head, ring, el, anchor: new Vector3(w.x, 2.22, w.z) };
  });

  // Camera fly-to
  let fly = null;
  function flyTo(pos, target, ms = 1600) {
    fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, s: performance.now(), ms };
  }
  function focusPlace(id) {
    const pin = pins.find(x => x.p.id === id); if (!pin) return;
    controls.autoRotate = false; root.dispatchEvent(new CustomEvent('d3:auto', { detail: false }));
    const t = pin.g.position.clone();
    const dir = camera.position.clone().sub(controls.target).setY(0).normalize();
    flyTo(t.clone().add(dir.multiplyScalar(3.4)).setY(4.0), t);
    pins.forEach(x => x.el.classList.toggle('on', x === pin));
    card.querySelector('[data-title]').textContent = pin.p.name;
    card.querySelector('[data-text]').textContent = pin.p.text;
    card.classList.add('show');
  }
  function reset() { card.classList.remove('show'); pins.forEach(x => x.el.classList.remove('on')); flyTo(HOME.pos.clone(), HOME.target.clone()); }

  // Click on 3D pin heads
  const ray = new Raycaster(), mv = new Vector2(); let downAt = null;
  canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
    const r = canvas.getBoundingClientRect();
    mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mv, camera);
    const hit = ray.intersectObjects(pins.map(x => x.head))[0];
    if (hit) focusPlace(hit.object.userData.place.id);
  });
  controls.addEventListener('start', () => { fly = null; });

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(root); resize();

  // Render only while visible
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.01 }).observe(root);

  const v = new Vector3(); let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (zones) {
      const target = zonesOn ? 1 : 0;
      if (growT !== target) { growT = target > growT ? Math.min(1, growT + dt / 2.4) : Math.max(0, growT - dt / 0.9); setGrowth(growT); }
    }
    if (fly) {
      const k = Math.min(1, (now - fly.s) / fly.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
      if (k === 1) fly = null;
    }
    controls.update();
    const t = now / 1000;
    const w = root.clientWidth, h = root.clientHeight;
    pins.forEach((x, i) => {
      const s = 1 + ((t * 0.8 + i * 0.13) % 1) * 2.4; x.ring.scale.set(s, s, s); x.ring.material.opacity = 0.6 * (1 - ((t * 0.8 + i * 0.13) % 1));
      x.head.position.y = 2.05 + Math.sin(t * 2 + i) * 0.03;
      v.copy(x.anchor).project(camera);
      const behind = v.z > 1;
      x.el.style.transform = `translate(-50%,-100%) translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px)`;
      x.el.style.opacity = behind ? 0 : 1;
    });
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);

  return {
    setZones(on) { zonesOn = on; },
    setAuto(on) { controls.autoRotate = on; },
    reset, focusPlace,
    topView() { controls.autoRotate = false; root.dispatchEvent(new CustomEvent('d3:auto', { detail: false })); flyTo(new Vector3(0.1, 15.5, 1.2), new Vector3(0.1, 0, 0.6)); }
  };
}
