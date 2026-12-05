// Eon Forge hero: the real logo extruded into 3D metal + fire. Cinematic opening: the camera dollies back from a
// close-up while the pieces slam together, light rays open behind the logo, sparks burst; embers and cold dust drift.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function inside(pt, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Loops of one logo part -> THREE.Shapes with holes (a loop inside an odd number of loops is a hole). */
function shapesFrom(loops) {
  const depth = loops.map((l, i) => loops.filter((o, j) => j !== i && inside(l[0], o)).length);
  const shapes = [];
  loops.forEach((l, i) => {
    if (depth[i] % 2) return;
    const s = new THREE.Shape(l.map(([x, y]) => new THREE.Vector2(x, y)));
    loops.forEach((h, j) => {
      if (depth[j] === depth[i] + 1 && inside(h[0], l)) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    });
    shapes.push(s);
  });
  return shapes;
}

function canvasTex(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"), w, h);
  return new THREE.CanvasTexture(c);
}

const radial = (inner, outer) => canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
});

// a soft beam: bright at the base, fading upward and to the sides
const beamTex = () => canvasTex(64, 256, (g, w, h) => {
  const v = g.createLinearGradient(0, h, 0, 0);
  v.addColorStop(0, "rgba(90, 107, 255,0.9)");
  v.addColorStop(0.35, "rgba(50, 102, 255,0.35)");
  v.addColorStop(1, "rgba(30, 104, 255,0)");
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "destination-in";
  const s = g.createLinearGradient(0, 0, w, 0);
  s.addColorStop(0, "rgba(0, 0, 0,0)");
  s.addColorStop(0.5, "rgba(0, 0, 0,1)");
  s.addColorStop(1, "rgba(0, 0, 0,0)");
  g.fillStyle = s;
  g.fillRect(0, 0, w, h);
});

const DRIFT_VS = `
  uniform float uTime; uniform float uSpeed; uniform float uPx; uniform float uRise;
  attribute float aSpeed; attribute float aPhase; attribute float aSize;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * aSpeed * uSpeed * uRise + 4.5, 9.0) - 4.5;
    p.x += sin(uTime * 0.4 + aPhase) * 0.45;
    p.z += cos(uTime * 0.3 + aPhase) * 0.3;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPx * (6.0 / -mv.z);
    vAlpha = smoothstep(4.5, 1.5, abs(p.y)) * (0.5 + 0.5 * sin(uTime * 2.5 + aPhase * 7.0));
  }`;
const BURST_VS = `
  uniform float uTime; uniform float uStart; uniform float uPx;
  attribute vec3 aVel; attribute float aLife; attribute float aSize;
  varying float vAlpha;
  void main() {
    float t = uTime - uStart;
    vec3 p = vec3(0.0, -0.1, 0.4);
    float k = 1.4;
    p += aVel * (1.0 - exp(-k * t)) / k + vec3(0.0, -2.2 * t * t, 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float life = clamp(1.0 - t / aLife, 0.0, 1.0);
    vAlpha = (t > 0.0 ? life : 0.0);
    gl_PointSize = aSize * uPx * (6.0 / -mv.z) * (0.4 + 0.6 * life);
  }`;
const POINT_FS = `
  uniform vec3 uColor; uniform float uOpacity; varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor * (1.0 + a * 1.5), a * vAlpha * uOpacity);
  }`;

function drift(n, color, speed, size, rise, px) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), sp = new Float32Array(n), ph = new Float32Array(n), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7 - 1], i * 3);
    sp[i] = speed * (0.4 + Math.random());
    ph[i] = Math.random() * 6.28;
    sz[i] = size * (0.5 + Math.random());
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSpeed", new THREE.BufferAttribute(sp, 1));
  g.setAttribute("aPhase", new THREE.BufferAttribute(ph, 1));
  g.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({
    vertexShader: DRIFT_VS, fragmentShader: POINT_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uSpeed: { value: 1 }, uRise: { value: rise }, uPx: { value: px }, uColor: { value: new THREE.Color(...color) }, uOpacity: { value: 0 } },
  });
  return new THREE.Points(g, m);
}

export async function initForge(canvas, { mobile = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const px = Math.min(window.devicePixelRatio, mobile ? 1.75 : 2);
  renderer.setPixelRatio(px);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const FOV = 32, DIST = 8.6;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, DIST);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  scene.add(new THREE.AmbientLight(0x8fa8ff, 0.12));
  const key = new THREE.DirectionalLight(0xe0e2ff, 1.6);
  key.position.set(-3, 4, 6);
  scene.add(key);
  const cold = new THREE.DirectionalLight(0x5aa8ff, 1.4);  // steel-blue rim from the left
  cold.position.set(-6, 1, -2);
  scene.add(cold);
  const rim = new THREE.PointLight(0x8b5cf6, 14, 12, 1.5);
  rim.position.set(1.5, 1.4, -2.2);
  scene.add(rim);
  const flash = new THREE.PointLight(0x607eff, 0, 10, 1.6);
  flash.position.set(0, 0, 1.6);
  scene.add(flash);

  const data = await (await fetch("assets/data/logo_shapes.json")).json();
  const iron = new THREE.MeshPhysicalMaterial({ color: 0x1b1d22, metalness: 0.95, roughness: 0.26, envMapIntensity: 1.5, clearcoat: 0.6, clearcoatRoughness: 0.18 });
  const fire = new THREE.MeshStandardMaterial({ color: 0x2bd5ff, emissive: 0x0aa8ff, emissiveIntensity: 0.0, metalness: 0.25, roughness: 0.35 });
  const fireDim = fire.clone();
  const parts = { anvil: [0.34, iron], flame: [0.16, fire], eon: [0.22, iron], forge: [0.1, fireDim] };
  const logo = new THREE.Group();
  const pieces = {};
  for (const [name, [depth, mat]] of Object.entries(parts)) {
    await new Promise((r) => requestAnimationFrame(r));  // one piece per frame keeps the loader smooth
    const geo = new THREE.ExtrudeGeometry(shapesFrom(data[name]), {
      depth, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 6, curveSegments: 14,
    });
    geo.computeBoundingBox();
    const c = new THREE.Vector3();
    geo.boundingBox.getCenter(c);
    geo.translate(-c.x, -c.y, -c.z);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(c);
    mesh.userData.home = c.clone();
    logo.add(mesh);
    pieces[name] = mesh;
  }
  const holder = new THREE.Group();
  holder.add(logo);
  scene.add(holder);

  // god rays fanning out behind the logo
  const rays = new THREE.Group();
  const bt = beamTex();
  for (let i = 0; i < 9; i++) {
    const m = new THREE.MeshBasicMaterial({ map: bt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.9 + Math.random() * 0.7, 7), m);
    beam.geometry.translate(0, 3.5, 0);
    beam.rotation.z = (i / 8 - 0.5) * 2.4 + (Math.random() - 0.5) * 0.15;
    beam.userData.base = beam.rotation.z;
    beam.userData.ph = Math.random() * 6.28;
    rays.add(beam);
  }
  rays.position.set(0, -0.2, -2.2);
  holder.add(rays);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial("rgba(40, 98, 255,0.28)", "rgba(10, 107, 255,0)"), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  halo.scale.set(6.5, 6.5, 1);
  halo.position.set(0, 0.2, -1.6);
  holder.add(halo);

  const embers = drift(mobile ? 260 : 650, [0.15, 0.30, 1.00], 0.45, 2.2, 1.0, px);
  const dust = drift(mobile ? 160 : 420, [0.45, 0.65, 1.00], 0.12, 1.6, 0.4, px);
  scene.add(embers, dust);

  // spark burst on impact
  const B = mobile ? 260 : 650;
  const bg = new THREE.BufferGeometry();
  const vel = new Float32Array(B * 3), life = new Float32Array(B), bsz = new Float32Array(B);
  for (let i = 0; i < B; i++) {
    const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.3, (Math.random() - 0.3) * 0.8).normalize().multiplyScalar(2 + Math.random() * 7);
    vel.set([v.x, v.y, v.z], i * 3);
    life[i] = 0.6 + Math.random() * 1.6;
    bsz[i] = 1 + Math.random() * 2.2;
  }
  bg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(B * 3), 3));
  bg.setAttribute("aVel", new THREE.BufferAttribute(vel, 3));
  bg.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
  bg.setAttribute("aSize", new THREE.BufferAttribute(bsz, 1));
  const burstMat = new THREE.ShaderMaterial({
    vertexShader: BURST_VS, fragmentShader: POINT_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uStart: { value: 1e6 }, uPx: { value: px }, uColor: { value: new THREE.Color(0.25, 0.32, 1.00) }, uOpacity: { value: 1 } },
  });
  const burst = new THREE.Points(bg, burstMat);
  burst.frustumCulled = false;
  holder.add(burst);

  // multisampled half-float target: keeps edges smooth (the composer would otherwise drop antialiasing)
  const rt = new THREE.WebGLRenderTarget(1, 1, { samples: mobile ? 2 : 4, type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(px);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.45, 0.8);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // fit: the logo sits centred in the upper part of the hero, sized from the viewport height (and width on phones)
  const LOGO_H = 2.65, LOGO_W = 3.2;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DIST;
    const viewW = viewH * camera.aspect;
    // the logo fills the free band between the nav and the hero text
    const content = document.querySelector(".hero__content");
    const top = 84, bottom = content ? content.offsetTop - 24 : h * 0.55;
    const band = Math.max(120, bottom - top);
    const s = Math.min(((band * 0.92) / h) * viewH / LOGO_H, (0.78 * viewW) / LOGO_W);
    holder.scale.setScalar(s);
    holder.userData.base = new THREE.Vector3(0, viewH * (0.5 - (top + band / 2) / h), 0);
    const flare = document.getElementById("heroFlare");
    if (flare) flare.style.top = top + band * 0.62 + "px";
  }
  layout();
  window.addEventListener("resize", layout);
  document.fonts && document.fonts.ready.then(layout);

  const mouse = new THREE.Vector2();
  window.addEventListener("pointermove", (e) => mouse.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5));
  let scroll = 0;
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const from = { anvil: [0, -3.2, 2.2, 1.4], flame: [0, 3.4, 2.0, -1.2], eon: [-5.5, -0.4, 1.6, 0.9], forge: [5.5, -0.6, 1.6, -0.9] };
  for (const [n, m] of Object.entries(pieces)) {
    const [x, y, z, r] = from[n];
    m.position.add(new THREE.Vector3(x, y, z));
    m.rotation.set(r, r * 0.7, r * 0.3);
  }
  const cam = { z: 3.4, y: 0.6 };
  const clock = new THREE.Clock();
  let intro = null;

  function play(onImpact) {
    const tl = gsap.timeline();
    tl.to(cam, { z: DIST, y: 0, duration: 2.6, ease: "power3.inOut" }, 0);
    tl.to([embers.material.uniforms.uOpacity, dust.material.uniforms.uOpacity], { value: 1, duration: 2.0 }, 0);
    ["anvil", "flame", "eon", "forge"].forEach((n, i) => {
      const m = pieces[n];
      tl.to(m.position, { x: m.userData.home.x, y: m.userData.home.y, z: m.userData.home.z, duration: 1.3, ease: "expo.inOut" }, 0.55 + i * 0.12);
      tl.to(m.rotation, { x: 0, y: 0, z: 0, duration: 1.3, ease: "expo.inOut" }, 0.55 + i * 0.12);
    });
    tl.add(() => {
      burstMat.uniforms.uStart.value = clock.getElapsedTime();
      gsap.fromTo(flash, { intensity: 150 }, { intensity: 0, duration: 1.4, ease: "power2.out" });
      gsap.fromTo(fire, { emissiveIntensity: 5 }, { emissiveIntensity: 1.0, duration: 1.6, ease: "power2.out" });
      gsap.fromTo(fireDim, { emissiveIntensity: 3 }, { emissiveIntensity: 0.75, duration: 1.6, ease: "power2.out" });
      gsap.fromTo(logo.scale, { x: 1.06, y: 1.06, z: 1.06 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: "back.out(3)" });
      rays.children.forEach((b, i) => gsap.fromTo(b.material, { opacity: 0 }, { opacity: 0.32 + 0.2 * Math.random(), duration: 1.6, delay: i * 0.03, ease: "power2.out" }));
      gsap.fromTo(rays.scale, { x: 0.2, y: 0.2 }, { x: 1, y: 1, duration: 1.8, ease: "expo.out" });
      gsap.to(halo.material, { opacity: 1, duration: 1.2 });
      if (onImpact) onImpact();
    }, 1.75);
    intro = tl;
    return tl;
  }

  const rot = new THREE.Vector2();
  let settled = false;
  let running = false;           // nothing renders behind the loader; play() starts the loop
  let pr = px, slowFrames = 0, last = performance.now();
  function adapt() {
    // drop the resolution step by step if the machine cannot keep ~45 fps
    const now = performance.now(), dt = now - last;
    last = now;
    if (dt > 24 && dt < 200) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 40 && pr > 1) {
      pr = Math.max(1, pr - 0.25);
      renderer.setPixelRatio(pr);
      composer.setPixelRatio(pr);
      layout();
      slowFrames = 0;
    }
  }
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || !running) return;
    adapt();
    const t = clock.getElapsedTime();
    for (const p of [embers, dust]) {
      p.material.uniforms.uTime.value = t;
      p.material.uniforms.uSpeed.value = 1 + scroll * 4;
    }
    burstMat.uniforms.uTime.value = t;
    rot.x += (mouse.y * 0.3 - rot.x) * 0.05;
    rot.y += (mouse.x * 0.5 - rot.y) * 0.05;
    camera.position.set(mouse.x * 0.25, cam.y - mouse.y * 0.15, cam.z);
    camera.lookAt(0, cam.y * 0.5, 0);
    const base = holder.userData.base;
    holder.position.set(base.x, base.y + Math.sin(t * 0.8) * 0.04 + scroll * 2.2, base.z - scroll * 3);
    logo.rotation.set(rot.x + scroll * 0.5, rot.y + Math.sin(t * 0.35) * 0.1 + scroll * 1.8, 0);
    rays.children.forEach((b) => (b.rotation.z = b.userData.base + Math.sin(t * 0.3 + b.userData.ph) * 0.06));
    rays.rotation.z = Math.sin(t * 0.15) * 0.05;
    settled = settled || (intro && !intro.isActive());
    if (settled) {
      fire.emissiveIntensity += (1.0 + Math.sin(t * 3.1) * 0.1 - fire.emissiveIntensity) * 0.05;
    }
    rim.intensity = 14 + Math.sin(t * 5.3) * 2.5 + Math.sin(t * 2.1) * 2.5;
    bloom.strength = 0.6 + scroll * 0.4;
    composer.render();
  }
  // compile every shader up front without blocking the page, then render one hidden frame
  try {
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  } catch (e) { /* older drivers: shaders compile on first render instead */ }
  await new Promise((r) => requestAnimationFrame(r));
  composer.render();
  frame();
  const startLoop = () => {
    running = true;
    last = performance.now();
  };

  return { play: (cb) => { startLoop(); return play(cb); }, setScroll: (p) => (scroll = p) };
}
