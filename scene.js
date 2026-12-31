// Interactive 3D neighbourhood for Jasmeet Johal's portfolio.
// Drag to spin, tap a house to select that featured project.
// Falls back to the CSS illustration if WebGL or the CDN is unavailable.
import * as THREE from "three";

const mount = document.getElementById("world3d");
const sceneEl = document.getElementById("scene");
const loadingEl = document.getElementById("sceneLoading");

function fail() {
  if (loadingEl) loadingEl.remove();
  if (sceneEl) sceneEl.classList.add("scene-fallback");
}

try {
  if (!mount || !sceneEl) throw new Error("no mount");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.6 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = "pan-y";

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 6.4, 13.5);
  camera.lookAt(0, 1.1, 0);

  const hemi = new THREE.HemisphereLight(0xfff6dd, 0x9db38a, 1.15);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0xffe3b3, 2.1);
  sunLight.position.set(6, 10, 6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -8; sunLight.shadow.camera.right = 8;
  sunLight.shadow.camera.top = 8; sunLight.shadow.camera.bottom = -8;
  scene.add(sunLight);
  const fill = new THREE.DirectionalLight(0xcfe4ff, 0.55);
  fill.position.set(-7, 5, -4);
  scene.add(fill);

  const world = new THREE.Group();
  scene.add(world);
  const ink = 0x2b2e27;
  const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.02, ...opts });

  // Island base
  const island = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 4.7, 1.15, 56), mat(0x9fbf7f));
  island.position.y = -0.58; island.receiveShadow = true; world.add(island);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.09, 10, 72), mat(0x7d9b57));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; world.add(rim);
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.09, 40), mat(0xf6ead2));
  plaza.position.y = 0.05; plaza.receiveShadow = true; world.add(plaza);
  // Paths to each house
  [[-3.1, -1.4], [3.1, -1.4], [-3.0, 2.2], [3.0, 2.2]].forEach(([x, z]) => {
    const len = Math.hypot(x, z);
    const path = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, len), mat(0xf1e3c8));
    path.position.set(x / 2, 0.04, z / 2);
    path.rotation.y = Math.atan2(x, z);
    path.receiveShadow = true;
    world.add(path);
  });

  const houseDefs = [
    { x: -3.1, z: -1.4, body: 0xf6c39a, roof: 0xb64a1c, h: 2.15, stop: 0 },
    { x: 3.1, z: -1.4, body: 0xcdbde8, roof: 0x6b5b95, h: 1.9, stop: 1 },
    { x: -3.0, z: 2.2, body: 0xbfe0c0, roof: 0x4f7247, h: 1.75, stop: 2 },
    { x: 3.0, z: 2.2, body: 0xf6df9a, roof: 0xb9821e, h: 2.0, stop: 3 }
  ];
  const houses = [];
  const pickables = [];

  function roundedBox(w, h, d, color) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  houseDefs.forEach((def) => {
    const g = new THREE.Group();
    g.position.set(def.x, 0, def.z);
    g.rotation.y = Math.atan2(-def.x, -def.z) + Math.PI;
    const body = roundedBox(1.65, def.h, 1.45, def.body);
    body.position.y = def.h / 2;
    body.userData.stop = def.stop;
    g.add(body); pickables.push(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.48, 0.95, 4), mat(def.roof));
    roof.position.y = def.h + 0.47; roof.rotation.y = Math.PI / 4;
    roof.castShadow = true; roof.userData.stop = def.stop;
    g.add(roof); pickables.push(roof);
    const chimney = roundedBox(0.28, 0.55, 0.28, 0xe8dcc8);
    chimney.position.set(0.48, def.h + 0.62, -0.25); g.add(chimney);
    const door = roundedBox(0.46, 0.92, 0.08, ink);
    door.position.set(0, 0.46, 0.76); g.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), mat(0xf6df9a, { emissive: 0x8a6a10, emissiveIntensity: 0.35 }));
    knob.position.set(0.14, 0.46, 0.83); g.add(knob);
    const winMat = mat(0xfff0bd, { emissive: 0xffc95e, emissiveIntensity: 0.55 });
    [-0.48, 0.48].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.07), winMat);
      win.position.set(wx, def.h - 0.48, 0.76); g.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.08), mat(0xfffdf6));
      frame.position.set(wx, def.h - 0.22, 0.76); g.add(frame);
    });
    // Number beacon floating above the roof
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 20, 20),
      mat(def.body, { emissive: def.roof, emissiveIntensity: 0.45 })
    );
    beacon.position.y = def.h + 1.45;
    beacon.userData.stop = def.stop;
    g.add(beacon); pickables.push(beacon);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 28), mat(def.roof));
    ring.position.copy(beacon.position); ring.rotation.x = Math.PI / 2.4;
    g.add(ring);
    g.userData = { ...def, beacon, ring, baseY: 0, phase: def.stop * 1.3 };
    world.add(g);
    houses.push(g);
  });

  // Central support desk kiosk
  const kiosk = new THREE.Group();
  const desk = roundedBox(1.15, 0.72, 0.72, 0xfffdf6); desk.position.y = 0.42; kiosk.add(desk);
  const deskTop = roundedBox(1.35, 0.12, 0.9, 0xed9a5e); deskTop.position.y = 0.84; kiosk.add(deskTop);
  const screen = roundedBox(0.72, 0.5, 0.07, ink); screen.position.set(0, 1.18, -0.08); screen.rotation.x = -0.12; kiosk.add(screen);
  const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38),
    new THREE.MeshBasicMaterial({ color: 0xbfe8c8 }));
  screenGlow.position.set(0, 1.18, -0.035); screenGlow.rotation.x = -0.12; kiosk.add(screenGlow);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.7, 10), mat(ink));
  pole.position.set(0, 1.55, -0.42); kiosk.add(pole);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.4, 0.04), mat(0xed9a5e));
  flag.position.set(0.42, 2.2, -0.42); kiosk.add(flag);
  world.add(kiosk);

  // Trees and lamps
  function tree(x, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.65, 8), mat(0x7a5a3a));
    trunk.position.y = 0.32; trunk.castShadow = true; g.add(trunk);
    [[0, 1.05, 0, 0.52], [-0.3, 0.82, 0.08, 0.38], [0.3, 0.85, -0.05, 0.4]].forEach(([tx, ty, tz, r]) => {
      const blob = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat(0x7fae62));
      blob.position.set(tx, ty, tz); blob.castShadow = true; g.add(blob);
    });
    world.add(g); return g;
  }
  const trees = [tree(-1.5, -3.4, 1.05), tree(1.6, -3.5, 0.9), tree(-4.5, 0.7, 0.95), tree(4.5, 0.7, 1.05), tree(0, 3.9, 0.8), tree(-1.8, 3.4, 0.7), tree(1.9, 3.4, 0.72)];

  const lampLights = [];
  function lamp(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 8), mat(ink));
    post.position.y = 0.62; g.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12),
      mat(0xffe9a8, { emissive: 0xffc95e, emissiveIntensity: 0.9 }));
    bulb.position.y = 1.34; g.add(bulb);
    const light = new THREE.PointLight(0xffd98a, 0, 4.5);
    light.position.y = 1.4; g.add(light); lampLights.push(light);
    world.add(g);
  }
  lamp(-1.35, -1.15); lamp(1.35, -1.15); lamp(-1.35, 1.5); lamp(1.35, 1.5);

  // Sun / moon and clouds
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18),
    mat(0xffd66e, { emissive: 0xffb52e, emissiveIntensity: 0.85 }));
  sun.position.set(-6.4, 5.6, -5.5); scene.add(sun);
  const clouds = [];
  function cloud(x, y, z, s) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
    const cm = mat(0xffffff, { roughness: 1 });
    [[0, 0, 0, 0.62], [0.65, -0.08, 0, 0.46], [-0.62, -0.1, 0, 0.44], [0.15, 0.28, 0, 0.45]].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), cm);
      puff.position.set(cx, cy, cz); puff.scale.y = 0.72; g.add(puff);
    });
    scene.add(g); clouds.push(g); return g;
  }
  cloud(4.8, 5.4, -4.6, 1.05); cloud(-3.6, 6.3, -6, 0.85); cloud(0.6, 6.9, -7, 0.7);

  // Orbit ring with travelling dots, like the original illustration
  const orbit = new THREE.Group(); orbit.rotation.x = Math.PI / 2.25; orbit.position.y = 2.4; scene.add(orbit);
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(6.15, 0.022, 8, 110),
    new THREE.MeshBasicMaterial({ color: 0xb9a888, transparent: true, opacity: 0.65 }));
  orbit.add(orbitRing);
  const orbitDots = [0xed9a5e, 0xa493c9, 0x7d9b57].map((c, i) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), mat(c, { emissive: c, emissiveIntensity: 0.35 }));
    d.userData.phase = i * (Math.PI * 2 / 3);
    orbit.add(d); return d;
  });

  // Floating sparkles
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = [];
  for (let i = 0; i < 90; i++) {
    sparkPos.push((Math.random() - 0.5) * 15, Math.random() * 6.5 + 0.4, (Math.random() - 0.5) * 11 - 1.5);
  }
  sparkGeo.setAttribute("position", new THREE.Float32BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    color: 0xe8b45a, size: 0.075, transparent: true, opacity: 0.75
  }));
  scene.add(sparks);

  // Theme handling
  function applyTheme() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    hemi.intensity = dark ? 0.55 : 1.15;
    sunLight.intensity = dark ? 0.75 : 2.1;
    sunLight.color.set(dark ? 0xbfd2ff : 0xffe3b3);
    sun.material.color.set(dark ? 0xf2ecd8 : 0xffd66e);
    sun.material.emissive.set(dark ? 0xcfd8ff : 0xffb52e);
    lampLights.forEach((l) => { l.intensity = dark ? 5.5 : 0; });
    sparks.material.opacity = dark ? 1 : 0.6;
  }
  applyTheme();
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // Interaction: drag to spin with inertia, tap a house to select its stop
  let targetRotY = -0.35, rotY = -0.35, velocity = 0;
  let dragging = false, dragMoved = 0, lastX = 0, downX = 0, downY = 0;
  let hovered = -1, selected = 0;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const canvas = renderer.domElement;

  const stopInfo = [
    { num: "01", name: "Incident platform", kind: "Original build", color: "#f6c39a" },
    { num: "02", name: "Deploy and monitor", kind: "Original build", color: "#cdbde8" },
    { num: "03", name: "Helpdesk ticketing API", kind: "Contributor project", color: "#bfe0c0" },
    { num: "04", name: "CloudOps tracker", kind: "Contributor project", color: "#f6df9a" }
  ];
  const selectedCard = document.getElementById("sceneSelected");
  function showSelected(i, pulse) {
    const info = stopInfo[i];
    if (!info || !selectedCard) return;
    document.getElementById("sceneSelectedNum").textContent = info.num;
    document.getElementById("sceneSelectedNum").style.background = info.color;
    document.getElementById("sceneSelectedName").textContent = info.name;
    document.getElementById("sceneSelectedKind").textContent = info.kind;
    selectedCard.classList.add("is-visible");
    if (pulse) {
      selectedCard.classList.remove("is-pulsing");
      void selectedCard.offsetWidth;
      selectedCard.classList.add("is-pulsing");
    }
  }
  function setSelected(i) {
    selected = i;
    showSelected(i, true);
    const btn = document.querySelector('.stop[data-stop="' + i + '"]');
    if (btn) btn.click();
  }
  document.querySelectorAll(".stop[data-stop]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selected = parseInt(btn.getAttribute("data-stop"), 10) || 0;
      showSelected(selected, false);
    });
  });
  const viewBtn = document.getElementById("sceneViewBtn");
  if (viewBtn) viewBtn.addEventListener("click", () => {
    const panel = document.getElementById("notePanel");
    if (panel) panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });
  showSelected(0, false);

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    return hits.length ? hits[0].object.userData.stop : -1;
  }
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true; dragMoved = 0; lastX = e.clientX; downX = e.clientX; downY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (dragging) {
      const dx = e.clientX - lastX; lastX = e.clientX;
      dragMoved += Math.abs(dx) + Math.abs(e.clientY - downY) * 0.2;
      targetRotY += dx * 0.008;
      velocity = dx * 0.008;
    } else if (e.pointerType === "mouse") {
      hovered = pick(e);
      canvas.style.cursor = hovered >= 0 ? "pointer" : "grab";
    }
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    if (dragMoved < 7) {
      const hit = pick(e);
      if (hit >= 0) setSelected(hit);
    }
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", () => { dragging = false; });
  canvas.style.cursor = "grab";

  const rotateBtn = document.getElementById("sceneRotate");
  const resetBtn = document.getElementById("sceneReset");
  if (rotateBtn) rotateBtn.addEventListener("click", () => { targetRotY += Math.PI / 2; });
  if (resetBtn) resetBtn.addEventListener("click", () => { targetRotY = -0.35; velocity = 0; });

  // Responsive sizing
  function resize() {
    const w = sceneEl.clientWidth;
    const h = sceneEl.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 0.85 ? 20.5 : camera.aspect < 1.15 ? 14.2 : 12.4;
    camera.position.y = camera.aspect < 0.85 ? 8.8 : 6.4;
    camera.lookAt(0, 1.1, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(sceneEl);
  window.addEventListener("orientationchange", () => setTimeout(resize, 120));
  resize();

  // Pause when off screen or motion is paused
  let visible = true;
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0.04 }).observe(sceneEl);
  const clock = new THREE.Clock();
  let firstFrame = true;

  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    const t = clock.getElapsedTime();
    const paused = document.documentElement.getAttribute("data-motion") === "paused" || reduceMotion;
    if (!dragging && !paused) {
      targetRotY += velocity;
      velocity *= 0.94;
      targetRotY += 0.0016;
    }
    rotY += (targetRotY - rotY) * 0.075;
    world.rotation.y = rotY;
    const bob = paused ? 0 : Math.sin(t * 1.15) * 0.055;
    world.position.y = bob;
    houses.forEach((g, i) => {
      const lift = (i === selected ? 0.16 : 0) + (i === hovered ? 0.1 : 0);
      g.position.y += (lift - g.position.y) * 0.12;
      const s = i === selected ? 1.07 : i === hovered ? 1.04 : 1;
      g.scale.setScalar(g.scale.x + (s - g.scale.x) * 0.12);
      if (!paused) {
        g.userData.beacon.position.y = g.userData.h + 1.45 + Math.sin(t * 2 + g.userData.phase) * 0.09;
        g.userData.ring.position.y = g.userData.beacon.position.y;
        g.userData.ring.rotation.z = t * 0.9 + g.userData.phase;
        const beaconScale = i === selected ? 1.35 + Math.sin(t * 4) * 0.14 : 1;
        g.userData.beacon.scale.setScalar(beaconScale);
        g.userData.ring.scale.setScalar(i === selected ? 1.3 + Math.sin(t * 4) * 0.12 : 1);
      }
    });
    if (!paused) {
      clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.16 + i * 2.1) * 0.0016; });
      trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.3 + i * 1.7) * 0.018; });
      flag.rotation.y = Math.sin(t * 2.6) * 0.22;
      orbitDots.forEach((d) => {
        const a = t * 0.32 + d.userData.phase;
        d.position.set(Math.cos(a) * 6.15, Math.sin(a) * 6.15, 0);
      });
      sparks.rotation.y = t * 0.018;
      sun.scale.setScalar(1 + Math.sin(t * 1.6) * 0.035);
    }
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      sceneEl.classList.add("scene-3d-ready");
      mount.style.position = "absolute"; mount.style.inset = "0"; mount.style.opacity = "1";
      sceneEl.querySelectorAll(".house,.hill,.tree,.lamp,.sun,.cloud,.orbit,.path,.sticker,.badge-c")
        .forEach((el) => { el.style.display = "none"; });
      resize();
      if (loadingEl) loadingEl.remove();
    }
  }
  animate();
} catch (err) {
  fail();
}
