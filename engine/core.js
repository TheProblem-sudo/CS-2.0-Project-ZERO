/* PROJECT ZERO — lightweight Three.js scene bootstrap and touch/mouse orbit controls. */
(function () {
  const viewport = document.getElementById('viewport');
  const welcome = document.getElementById('welcome');
  const startButton = document.getElementById('start-button');
  const resetButton = document.getElementById('reset-button');
  const hint = document.getElementById('hint');
  const error = document.getElementById('error-message');

  if (!window.THREE) {
    error.hidden = false;
    error.textContent = 'Three.js could not load. Check your internet connection, then refresh this page.';
    return;
  }
  if (!window.ProjectZeroMaps || !window.ProjectZeroMaps.createBaseplate) {
    error.hidden = false;
    error.textContent = 'The map file is missing. Re-extract the complete ZIP folder and open index.html again.';
    return;
  }

  const THREE = window.THREE;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9caab5);
  scene.fog = new THREE.Fog(0x9caab5, 65, 145);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 220);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewport.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe5f0ff, 0x50545a, 2.0));
  const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
  sun.position.set(-24, 38, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -35; sun.shadow.camera.right = 35;
  sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
  scene.add(sun);
  window.ProjectZeroMaps.createBaseplate(THREE, scene);

  let yaw = Math.PI * 0.25;
  let pitch = 0.82;
  let radius = 43;
  const target = new THREE.Vector3(0, 0, 0);
  const pointers = new Map();
  let previousX = 0, previousY = 0, previousPinch = 0;
  let active = false;

  function updateCamera() {
    pitch = Math.max(0.18, Math.min(1.42, pitch));
    radius = Math.max(13, Math.min(85, radius));
    const horizontal = radius * Math.cos(pitch);
    camera.position.set(horizontal * Math.sin(yaw), radius * Math.sin(pitch), horizontal * Math.cos(yaw));
    camera.lookAt(target);
  }
  function resize() {
    const w = viewport.clientWidth || window.innerWidth;
    const h = viewport.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  function reset() { yaw = Math.PI * 0.25; pitch = 0.82; radius = 43; updateCamera(); }
  updateCamera(); resize();
  window.addEventListener('resize', resize);

  renderer.domElement.addEventListener('pointerdown', event => {
    renderer.domElement.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) { previousX = event.clientX; previousY = event.clientY; }
    if (pointers.size === 2) {
      const p = Array.from(pointers.values());
      previousPinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    }
  });
  renderer.domElement.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      const dx = event.clientX - previousX;
      const dy = event.clientY - previousY;
      yaw -= dx * 0.006;
      pitch += dy * 0.005;
      previousX = event.clientX; previousY = event.clientY;
      updateCamera();
    } else if (pointers.size >= 2) {
      const p = Array.from(pointers.values());
      const distance = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      if (previousPinch > 0) radius *= previousPinch / distance;
      previousPinch = distance;
      updateCamera();
    }
  });
  function releasePointer(event) { pointers.delete(event.pointerId); previousPinch = 0; }
  renderer.domElement.addEventListener('pointerup', releasePointer);
  renderer.domElement.addEventListener('pointercancel', releasePointer);
  renderer.domElement.addEventListener('wheel', event => { event.preventDefault(); radius *= 1 + Math.sign(event.deltaY) * 0.09; updateCamera(); }, { passive: false });

  startButton.addEventListener('click', () => {
    active = true;
    welcome.hidden = true;
    resetButton.hidden = false;
    hint.hidden = false;
  });
  resetButton.addEventListener('click', reset);
  function animate() { requestAnimationFrame(animate); renderer.render(scene, camera); }
  animate();
})();