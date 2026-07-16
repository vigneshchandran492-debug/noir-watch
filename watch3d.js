// Noir — 3D Watch Assembly
// Builds a stylized watch from separate parts (case, bezel, dial, hands, crown, lugs, strap)
// that fly into place from random offsets as the craftsmanship section scrolls into view.
// Supports drag-to-rotate for a hands-on feel.

(function(){
  const container = document.getElementById('craft-visual');
  const canvas = document.getElementById('watch3d-canvas');
  if(!container || !canvas || typeof THREE === 'undefined') return;

  const GOLD = 0xc9a05c;
  const BRASS = 0x8a6d3f;
  const DARK = 0x1c1c1c;
  const DARKER = 0x0e0e0e;
  const OFFWHITE = 0xe8e4dc;

  let width = container.clientWidth;
  let height = container.clientHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0.4, 7.5);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // ===== Lighting =====
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const keyLight = new THREE.DirectionalLight(0xfff3e0, 1.1);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xc9a05c, 0.7);
  rimLight.position.set(-5, -2, -4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xffffff, 0.4);
  fillLight.position.set(0, 0, 6);
  scene.add(fillLight);

  // ===== Watch group (everything rotates together as one) =====
  const watchGroup = new THREE.Group();
  scene.add(watchGroup);

  // Each part: { mesh, targetPos (THREE.Vector3), targetRot (THREE.Euler), startPos, startRot }
  const parts = [];

  function addPart(mesh, target, startOffset, rotSpeedIdle){
    mesh.position.copy(startOffset);
    watchGroup.add(mesh);
    parts.push({
      mesh,
      target: target.clone(),
      start: startOffset.clone(),
      idleSpin: rotSpeedIdle || 0
    });
  }

  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 0.85, roughness: 0.3 });
  const brassMat = new THREE.MeshStandardMaterial({ color: BRASS, metalness: 0.8, roughness: 0.4 });
  const darkMat = new THREE.MeshStandardMaterial({ color: DARK, metalness: 0.6, roughness: 0.5 });
  const darkerMat = new THREE.MeshStandardMaterial({ color: DARKER, metalness: 0.3, roughness: 0.7 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: OFFWHITE, metalness: 0.2, roughness: 0.5 });

  // --- Case back (darker cylinder behind everything) ---
  addPart(
    new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.35, 48), darkMat),
    new THREE.Vector3(0, 0, -0.25),
    new THREE.Vector3(-4, 2, -3),
    0.15
  );
  parts[parts.length-1].mesh.rotation.x = Math.PI / 2;
  parts[parts.length-1].fixedRotX = Math.PI / 2;

  // --- Bezel (gold ring) ---
  addPart(
    new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.14, 20, 48), goldMat),
    new THREE.Vector3(0, 0, 0.1),
    new THREE.Vector3(4, -2.5, -2),
    0.2
  );

  // --- Dial face ---
  addPart(
    new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.08, 48), darkerMat),
    new THREE.Vector3(0, 0, 0.05),
    new THREE.Vector3(0, 4, -3),
    0.1
  );
  parts[parts.length-1].fixedRotX = Math.PI / 2;

  // --- Hour markers (12 small gold boxes around the dial) ---
  for(let i = 0; i < 12; i++){
    const angle = (i / 12) * Math.PI * 2;
    const isCardinal = i % 3 === 0;
    const r = 1.18;
    const mx = Math.sin(angle) * r;
    const my = Math.cos(angle) * r;
    const markerGeo = new THREE.BoxGeometry(isCardinal ? 0.1 : 0.06, isCardinal ? 0.22 : 0.14, 0.06);
    const marker = new THREE.Mesh(markerGeo, goldMat);
    const randomStart = new THREE.Vector3(
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8,
      -3 - Math.random() * 2
    );
    addPart(marker, new THREE.Vector3(mx, my, 0.14), randomStart, 0);
    marker.rotation.z = -angle;
    parts[parts.length-1].fixedRotZ = -angle;
  }

  // --- Hour hand ---
  const hourHandGeo = new THREE.BoxGeometry(0.09, 0.75, 0.04);
  hourHandGeo.translate(0, 0.32, 0);
  const hourHand = new THREE.Mesh(hourHandGeo, goldMat);
  addPart(hourHand, new THREE.Vector3(0, 0, 0.2), new THREE.Vector3(-5, -1, -3.5), 0);
  hourHand.rotation.z = -0.5;
  parts[parts.length-1].fixedRotZ = -0.5;

  // --- Minute hand ---
  const minHandGeo = new THREE.BoxGeometry(0.06, 1.05, 0.04);
  minHandGeo.translate(0, 0.45, 0);
  const minHand = new THREE.Mesh(minHandGeo, whiteMat);
  addPart(minHand, new THREE.Vector3(0, 0, 0.22), new THREE.Vector3(5, 1.5, -3.5), 0);
  minHand.rotation.z = 2.1;
  parts[parts.length-1].fixedRotZ = 2.1;

  // --- Center pivot ---
  addPart(
    new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.15, 16), goldMat),
    new THREE.Vector3(0, 0, 0.25),
    new THREE.Vector3(0, -4, -3),
    0
  );
  parts[parts.length-1].fixedRotX = Math.PI / 2;

  // --- Crown (small cylinder on the side) ---
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 16), brassMat);
  addPart(crown, new THREE.Vector3(1.75, 0, 0), new THREE.Vector3(6, 0, -4), 0.3);
  crown.rotation.z = Math.PI / 2;
  parts[parts.length-1].fixedRotZ = Math.PI / 2;

  // --- Lugs (4 small connectors where the strap attaches) ---
  const lugPositions = [
    [0.55, 1.5, 0], [-0.55, 1.5, 0], [0.55, -1.5, 0], [-0.55, -1.5, 0]
  ];
  lugPositions.forEach((pos, i) => {
    const lug = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.35, 0.15), darkMat);
    const randomStart = new THREE.Vector3(
      (i % 2 === 0 ? 6 : -6),
      (i < 2 ? 5 : -5),
      -3
    );
    addPart(lug, new THREE.Vector3(pos[0], pos[1], pos[2]), randomStart, 0);
  });

  // --- Strap segments (simple bands top and bottom) ---
  [1, -1].forEach((dir) => {
    const strapGeo = new THREE.BoxGeometry(1.15, 1.6, 0.18);
    const strap = new THREE.Mesh(strapGeo, darkMat);
    addPart(
      strap,
      new THREE.Vector3(0, dir * 2.35, -0.05),
      new THREE.Vector3(dir * 3, dir * 6, -4),
      0
    );
  });

  // ===== Scroll-driven assembly progress (0 = scattered, 1 = fully assembled) =====
  let assemblyProgress = 0;
  let targetProgress = 0;

  function updateScrollProgress(){
    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight;
    // progress from when section top enters viewport to when it's centered
    const raw = 1 - (rect.top - vh * 0.25) / (vh * 0.5);
    targetProgress = Math.max(0, Math.min(1, raw));
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // ===== Drag to rotate =====
  let isDragging = false;
  let prevX = 0, prevY = 0;
  let rotY = 0.3, rotX = -0.15;
  let autoRotate = true;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    autoRotate = false;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    if(!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    rotY += dx * 0.008;
    rotX += dy * 0.006;
    rotX = Math.max(-0.8, Math.min(0.8, rotX));
    prevX = e.clientX;
    prevY = e.clientY;
  });

  // easing helper
  function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }

  function animate(){
    requestAnimationFrame(animate);

    // ease assembly progress toward target
    assemblyProgress += (targetProgress - assemblyProgress) * 0.06;

    const eased = easeOutCubic(assemblyProgress);

    parts.forEach(p => {
      p.mesh.position.lerpVectors(p.start, p.target, eased);

      // idle spin only fully applies once mostly assembled, for subtle life (e.g. crown)
      if(p.idleSpin){
        p.mesh.rotation.y += p.idleSpin * 0.01 * eased;
      }
    });

    // slow auto-rotate when not dragging
    if(autoRotate){
      rotY += 0.0025;
    }

    watchGroup.rotation.y += (rotY - watchGroup.rotation.y) * 0.08;
    watchGroup.rotation.x += (rotX - watchGroup.rotation.x) * 0.08;

    // gentle bob
    watchGroup.position.y = Math.sin(Date.now() * 0.0006) * 0.05 * eased;

    renderer.render(scene, camera);
  }
  animate();

  // ===== Resize handling =====
  function handleResize(){
    width = container.clientWidth;
    height = container.clientHeight;
    if(width === 0 || height === 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  window.addEventListener('resize', handleResize);

})();