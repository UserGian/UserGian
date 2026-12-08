/* =========================================================
   ATHLOIRE — Portada 3D: una puerta que se abre al río Loira.
   Haz clic (o pulsa el botón) para abrir la puerta y cruzarla.
   Mueve el ratón o el dedo para mirar alrededor.
   ========================================================= */
(function () {
  "use strict";

  const hero = document.getElementById("inicio");
  const canvas = document.getElementById("river-door");
  const btn = document.getElementById("door-btn");
  if (!hero || !canvas) return;

  const fail = () => hero.classList.add("no-webgl");
  if (!window.THREE) return fail();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    return fail();
  }
  if (!renderer.getContext()) return fail();

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  // ---------- Paleta Athloire ----------
  const COL = {
    green: 0x1d2e28,
    cypress: 0x24443a,
    cream: 0xf7efca,
    ivory: 0xfbf8ef,
    gold: 0xb08a4a,
    horizon: 0xf1e6c2,
  };

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COL.horizon, 40, 230);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 600);

  // ---------- Luz ----------
  scene.add(new THREE.HemisphereLight(0xfff6dc, 0x4c6a52, 0.85));
  const sun = new THREE.DirectionalLight(0xffe2b0, 1.1);
  sun.position.set(-20, 30, -80);
  scene.add(sun);
  const front = new THREE.DirectionalLight(0xfff3d6, 0.55);
  front.position.set(4, 6, 14);
  scene.add(front);

  // ---------- Cielo ----------
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color(0xb9c9b6) },
        mid: { value: new THREE.Color(COL.horizon) },
        glow: { value: new THREE.Color(0xfff1c9) },
        sunDir: { value: new THREE.Vector3(-0.15, 0.12, -1).normalize() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "uniform vec3 top; uniform vec3 mid; uniform vec3 glow; uniform vec3 sunDir; varying vec3 vP;" +
        "void main(){ float h = clamp(vP.y*2.2, 0.0, 1.0);" +
        " vec3 c = mix(mid, top, pow(h, 0.8));" +
        " float s = max(dot(vP, sunDir), 0.0);" +
        " c += glow * (pow(s, 60.0) * 0.7 + pow(s, 8.0) * 0.15);" +
        " gl_FragColor = vec4(c, 1.0); }",
    })
  );
  scene.add(sky);

  // ---------- Colinas lejanas ----------
  function hills(z, height, color, seed) {
    const shape = new THREE.Shape();
    const w = 420;
    shape.moveTo(-w, -5);
    for (let i = 0; i <= 60; i++) {
      const x = -w + (i / 60) * 2 * w;
      const y = height * (0.55 + 0.25 * Math.sin(i * 0.37 + seed) + 0.2 * Math.sin(i * 0.11 + seed * 2));
      shape.lineTo(x, y);
    }
    shape.lineTo(w, -5);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color }));
    m.position.z = z;
    scene.add(m);
  }
  hills(-300, 26, 0xb4bfa6, 1.3);
  hills(-240, 18, 0x8fa28a, 4.1);

  // ---------- Río ----------
  const waterU = {
    time: { value: 0 },
    deep: { value: new THREE.Color(0x2f4d43) },
    sky: { value: new THREE.Color(0xe9e2c2) },
    sun: { value: new THREE.Color(0xfff4d2) },
    fogColor: { value: new THREE.Color(COL.horizon) },
    fogNear: { value: 40 },
    fogFar: { value: 230 },
  };
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 320, 1, 1),
    new THREE.ShaderMaterial({
      uniforms: waterU,
      vertexShader:
        "varying vec2 vUv; varying float vDepth; varying vec3 vW;" +
        "void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz;" +
        " vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }",
      fragmentShader:
        "uniform float time; uniform vec3 deep; uniform vec3 sky; uniform vec3 sun; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;" +
        "varying vec2 vUv; varying float vDepth; varying vec3 vW;" +
        "void main(){" +
        " float flow = vW.z * 0.9 - time * 1.6;" +
        " float r = sin(flow + sin(vW.x * 0.7 + time * 0.6) * 1.4) * 0.5 + 0.5;" +
        " float r2 = sin(vW.z * 2.3 - time * 2.4 + vW.x * 1.7) * 0.5 + 0.5;" +
        " float far = smoothstep(0.0, 160.0, -vW.z);" +
        " vec3 c = mix(deep, sky, 0.25 + far * 0.55 + r * 0.12);" +
        " float glint = exp(-abs(vW.x + 4.0 + vW.z * 0.02) * 0.35) * pow(r2, 6.0) * (0.4 + far);" +
        " c += sun * glint * 0.6;" +
        " float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);" +
        " c = mix(deep * 0.8, c, edge);" +
        " float f = smoothstep(fogNear, fogFar, vDepth);" +
        " gl_FragColor = vec4(mix(c, fogColor, f), 1.0); }",
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, -170);
  scene.add(water);

  // ---------- Orillas ----------
  const grassMat = new THREE.MeshLambertMaterial({ color: 0x6f8a62 });
  [-1, 1].forEach((side) => {
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(300, 340), grassMat);
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(side * (23 + 150), 0.15, -170);
    scene.add(bank);
  });

  // Terraza de piedra que baja al agua
  const terrace = new THREE.Mesh(
    new THREE.BoxGeometry(46, 0.4, 14),
    new THREE.MeshLambertMaterial({ color: 0xe7dcbd })
  );
  terrace.position.set(0, 0.05, -7);
  scene.add(terrace);

  // ---------- Cipreses (el símbolo de la marca) ----------
  const profile = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    profile.push(new THREE.Vector2(Math.sin(Math.PI * Math.pow(t, 0.75)) * 0.75 * (1 - t * 0.35), t * 6));
  }
  const cypressGeo = new THREE.LatheGeometry(profile, 9);
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.6, 6);
  const cypressMats = [0x1f3a2c, 0x24443a, 0x2b4a36].map((c) => new THREE.MeshLambertMaterial({ color: c }));
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4a3a2a });
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  function cypress(x, z, s) {
    const g = new THREE.Group();
    const c = new THREE.Mesh(cypressGeo, cypressMats[Math.floor(rnd() * 3)]);
    c.position.y = 0.4;
    const t = new THREE.Mesh(trunkGeo, trunkMat);
    t.position.y = 0.3;
    g.add(t, c);
    g.position.set(x, 0.15, z);
    g.scale.setScalar(s);
    scene.add(g);
  }
  for (let z = -14; z > -260; z -= 7 + rnd() * 5) {
    cypress(-27 - rnd() * 3, z, 1.2 + rnd() * 0.6);
    cypress(27 + rnd() * 3, z - 3, 1.2 + rnd() * 0.6);
  }
  cypress(-8.5, -11, 1.05);
  cypress(8.5, -12, 1.15);

  // ---------- Un château en la orilla ----------
  const stone = new THREE.MeshLambertMaterial({ color: 0xf1e8cf });
  const roof = new THREE.MeshLambertMaterial({ color: 0x5c6e72 });
  const chateau = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(22, 8, 7), stone);
  body.position.y = 4;
  const bodyRoof = new THREE.Mesh(new THREE.ConeGeometry(12.5, 5, 4), roof);
  bodyRoof.rotation.y = Math.PI / 4;
  bodyRoof.scale.set(1, 1, 0.4);
  bodyRoof.position.y = 10.5;
  chateau.add(body, bodyRoof);
  [-11, 11].forEach((x) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 12, 14), stone);
    tower.position.set(x, 6, 0);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.7, 6, 14), roof);
    cap.position.set(x, 15, 0);
    chateau.add(tower, cap);
  });
  chateau.position.set(52, 0.15, -170);
  chateau.rotation.y = -0.5;
  scene.add(chateau);

  // ---------- Interior: suelo de club ----------
  const tile = document.createElement("canvas");
  tile.width = tile.height = 256;
  const tx = tile.getContext("2d");
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      tx.fillStyle = (i + j) % 2 ? "#1d2e28" : "#efe6c8";
      tx.fillRect(i * 64, j * 64, 64, 64);
    }
  const floorTex = new THREE.CanvasTexture(tile);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(8, 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshLambertMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.01, 8.2);
  scene.add(floor);

  // ---------- Muro con arco ----------
  const R = 1.7, H = 3.6; // radio del arco y altura recta
  function archPath(path, r, h, dx) {
    path.moveTo(-r + dx, 0);
    path.lineTo(-r + dx, h);
    path.absarc(dx, h, r, Math.PI, 0, true);
    path.lineTo(r + dx, 0);
    path.lineTo(-r + dx, 0);
    return path;
  }
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-40, -1);
  wallShape.lineTo(40, -1);
  wallShape.lineTo(40, 22);
  wallShape.lineTo(-40, 22);
  wallShape.lineTo(-40, -1);
  wallShape.holes.push(archPath(new THREE.Path(), R, H, 0));
  const wall = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wallShape, { depth: 0.7, bevelEnabled: false, curveSegments: 40 }),
    new THREE.MeshLambertMaterial({ color: 0x1d2e28 })
  );
  wall.position.z = -0.35;
  scene.add(wall);

  // Moldura crema del arco
  const trimShape = archPath(new THREE.Shape(), R + 0.22, H, 0);
  trimShape.holes.push(archPath(new THREE.Path(), R, H, 0));
  const trim = new THREE.Mesh(
    new THREE.ExtrudeGeometry(trimShape, { depth: 0.12, bevelEnabled: false, curveSegments: 40 }),
    new THREE.MeshLambertMaterial({ color: COL.cream })
  );
  trim.position.z = 0.36;
  scene.add(trim);

  // Inscripción ATHLOIRE sobre la puerta
  const sign = document.createElement("canvas");
  sign.width = 1024;
  sign.height = 192;
  const signTex = new THREE.CanvasTexture(sign);
  signTex.anisotropy = 4;
  function drawSign() {
    const c = sign.getContext("2d");
    c.clearRect(0, 0, sign.width, sign.height);
    c.fillStyle = "#f7efca";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = '400 120px "Bodoni Moda", Didot, Georgia, serif';
    if (c.letterSpacing !== undefined) c.letterSpacing = "18px";
    c.fillText("ATHLOIRE", 512, 86);
    c.font = 'italic 400 34px "Lora", Georgia, serif';
    if (c.letterSpacing !== undefined) c.letterSpacing = "4px";
    c.fillStyle = "rgba(247,239,202,.75)";
    c.fillText("Push your limits with elegance", 512, 164);
    signTex.needsUpdate = true;
  }
  drawSign();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawSign);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.05),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
  );
  signMesh.position.set(0, H + R + 1.15, 0.37);
  scene.add(signMesh);

  // ---------- Puertas ----------
  const leafMat = new THREE.MeshLambertMaterial({ color: 0xf1e6c4, side: THREE.DoubleSide });
  const panelMat = new THREE.MeshLambertMaterial({ color: 0xe2d4a8, side: THREE.DoubleSide });
  const goldMat = new THREE.MeshPhongMaterial({ color: COL.gold, shininess: 80, specular: 0xffe7b0 });
  const greenLine = new THREE.MeshLambertMaterial({ color: COL.cypress, side: THREE.DoubleSide });

  function leaf(dir) {
    // dir = 1 puerta izquierda (bisagra a la izquierda), -1 derecha
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(R, 0);
    s.lineTo(R, H + R);
    s.absarc(R, H, R, Math.PI / 2, Math.PI, false);
    s.lineTo(0, 0);
    const pivot = new THREE.Group();
    const inner = new THREE.Group();
    const door = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 24 }), leafMat);
    door.position.z = -0.05;
    inner.add(door);
    // paneles en relieve
    [[0.95, 0.35, 1.25], [2.55, 0.35, 1.5]].forEach(([y, x0, h]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(R - 0.7, h, 0.04), panelMat);
      p.position.set(x0 + (R - 0.7) / 2, y + h / 2 - 0.6, 0.07);
      inner.add(p);
      const line = new THREE.Mesh(new THREE.BoxGeometry(R - 0.55, 0.03, 0.05), greenLine);
      line.position.set(x0 + (R - 0.7) / 2, y + h - 0.6 + 0.08, 0.075);
      inner.add(line);
    });
    // pomo dorado
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), goldMat);
    knob.position.set(R - 0.2, 1.75, 0.12);
    inner.add(knob);
    if (dir < 0) inner.scale.x = -1;
    pivot.add(inner);
    pivot.position.set(-R * dir, 0, 0);
    scene.add(pivot);
    return pivot;
  }
  const leftDoor = leaf(1);
  const rightDoor = leaf(-1);

  // Luz cálida que entra por la puerta
  const spill = new THREE.PointLight(0xffe6b8, 0, 14, 2);
  spill.position.set(0, 2.6, -1.5);
  scene.add(spill);

  // ---------- Estado e interacción ----------
  // fase: 0 cerrada, 1 abierta, 2 cruzando
  let phase = 0;
  let open = 0, openTarget = 0, walk = 0, walkTarget = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const LABELS = ["Abrir la puerta", "Cruzar la puerta", "Volver"];

  function setPhase(p) {
    phase = p;
    openTarget = p >= 1 ? 1 : 0;
    walkTarget = p === 2 ? 1 : 0;
    if (btn) btn.textContent = LABELS[p];
    hero.classList.toggle("is-open", p >= 1);
    hero.classList.toggle("is-through", p === 2);
    if (reduce) { open = openTarget; walk = walkTarget; }
    requestRender();
  }
  const next = () => setPhase((phase + 1) % 3);

  canvas.addEventListener("click", next);
  if (btn) btn.addEventListener("click", (e) => { e.stopPropagation(); next(); });
  canvas.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); }
  });

  function onMove(cx, cy) {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((cx - r.left) / r.width) * 2 - 1;
    pointer.ty = ((cy - r.top) / r.height) * 2 - 1;
    requestRender();
  }
  canvas.addEventListener("pointermove", (e) => onMove(e.clientX, e.clientY));
  canvas.addEventListener("pointerleave", () => { pointer.tx = 0; pointer.ty = 0; requestRender(); });

  // ---------- Tamaño y encuadre ----------
  let W = 1, Hh = 1, shift = 0;
  function resize() {
    W = canvas.clientWidth || 1;
    Hh = canvas.clientHeight || 1;
    renderer.setSize(W, Hh, false);
    camera.aspect = W / Hh;
    // En pantallas anchas la puerta se desplaza a la derecha para dejar sitio al texto
    shift = W > 860 ? 0.2 : 0;
    if (shift) camera.setViewOffset(W, Hh, -W * shift, 0, W, Hh);
    else camera.clearViewOffset();
    camera.fov = W / Hh < 0.8 ? 58 : 42;
    camera.updateProjectionMatrix();
    requestRender();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---------- Bucle ----------
  const clock = new THREE.Clock();
  let visible = true, raf = 0, idleFrames = 0;
  const ease = (a, b, k) => a + (b - a) * k;
  const look = new THREE.Vector3();

  function frame() {
    raf = 0;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const k = 1 - Math.pow(0.0015, dt);

    open = ease(open, openTarget, k * 0.9);
    walk = ease(walk, walkTarget, k * 0.55);
    pointer.x = ease(pointer.x, pointer.tx, k);
    pointer.y = ease(pointer.y, pointer.ty, k);

    const angle = open * 1.95;
    leftDoor.rotation.y = angle;
    rightDoor.rotation.y = -angle;
    spill.intensity = open * 1.4;

    // La cámara avanza desde la sala hasta la terraza del río
    const z = 12.5 - walk * 22;
    const y = 1.75 + walk * 0.6;
    camera.position.set(pointer.x * (0.9 + walk * 1.5), y - pointer.y * 0.35, z);
    look.set(pointer.x * (1.2 + walk * 6), 2.9 - walk * 0.4 - pointer.y * 0.5, z - 12);
    camera.lookAt(look);

    waterU.time.value = reduce ? 0 : t;
    renderer.render(scene, camera);

    const settled = Math.abs(open - openTarget) < 0.001 && Math.abs(walk - walkTarget) < 0.001 &&
      Math.abs(pointer.x - pointer.tx) < 0.001 && Math.abs(pointer.y - pointer.ty) < 0.001;
    idleFrames = settled ? idleFrames + 1 : 0;
    // El agua se mueve sola salvo con movimiento reducido
    if (visible && !document.hidden && (!reduce || idleFrames < 2)) raf = requestAnimationFrame(frame);
  }
  function requestRender() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) { clock.getDelta(); requestRender(); }
  });
  io.observe(hero);
  document.addEventListener("visibilitychange", requestRender);

  hero.classList.add("has-webgl");
  resize();
  setPhase(0);
  // Invitación: la puerta se entreabre sola al cargar
  setTimeout(() => { if (phase === 0) { openTarget = 0.18; requestRender(); } }, 900);
})();
