/* PROJECT ZERO — direct local launcher and offline map preview. */
(function () {
  const el = id => document.getElementById(id);
  const viewport = el('viewport'), welcome = el('welcome'), gameInfo = el('game-info');
  const loadButton = el('load-button');
  const error = el('error-message'), hint = el('hint'), resetButton = el('reset-button');
  let started = false;

  loadButton.addEventListener('click', () => {
    if (started) return;
    error.hidden = true;
    try {
      if (!window.THREE) throw new Error('Local Three.js did not load. Check that vendor/three.min.js exists beside index.html.');
      if (!window.ProjectZeroMaps || !window.ProjectZeroMaps.createBaseplate) throw new Error('Local map did not load. Check that maps/baseplate.js exists in the maps folder.');
      startScene();
      started = true;
      welcome.hidden = true;
      gameInfo.hidden = false;
      hint.hidden = false;
    } catch (e) {
      error.hidden = false;
      error.textContent = e.message || 'The game could not be started.';
    }
  });

  function startScene() {
    const T = window.THREE, scene = new T.Scene();
    scene.background = new T.Color(0x9caab5);
    scene.fog = new T.Fog(0x9caab5, 65, 145);
    const camera = new T.PerspectiveCamera(48, 1, 0.1, 220);
    const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    viewport.appendChild(renderer.domElement);
    scene.add(new T.HemisphereLight(0xe5f0ff, 0x50545a, 2));
    const sun = new T.DirectionalLight(0xffedcf, 2.2);
    sun.position.set(-24, 38, 18); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -35; sun.shadow.camera.right = 35;
    sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
    scene.add(sun);
    window.ProjectZeroMaps.createBaseplate(T, scene);

    let yaw = Math.PI * .25, pitch = .82, radius = 43;
    const target = new T.Vector3(0, 0, 0), pointers = new Map();
    let px = 0, py = 0, pinch = 0;
    function update() {
      pitch = Math.max(.18, Math.min(1.42, pitch));
      radius = Math.max(13, Math.min(85, radius));
      const h = radius * Math.cos(pitch);
      camera.position.set(h * Math.sin(yaw), radius * Math.sin(pitch), h * Math.cos(yaw));
      camera.lookAt(target);
    }
    function resize() {
      const w = viewport.clientWidth || innerWidth, h = viewport.clientHeight || innerHeight;
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
    }
    function reset() { yaw = Math.PI * .25; pitch = .82; radius = 43; update(); }
    update(); resize(); window.addEventListener('resize', resize);
    renderer.domElement.addEventListener('pointerdown', e => {
      renderer.domElement.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) { px = e.clientX; py = e.clientY; }
      if (pointers.size === 2) { const p = Array.from(pointers.values()); pinch = Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); }
    });
    renderer.domElement.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        yaw -= (e.clientX-px)*.006; pitch += (e.clientY-py)*.005;
        px = e.clientX; py = e.clientY; update();
      } else if (pointers.size >= 2) {
        const p = Array.from(pointers.values()), d = Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
        if (pinch > 0) radius *= pinch/d;
        pinch = d; update();
      }
    });
    const release = e => { pointers.delete(e.pointerId); pinch = 0; };
    renderer.domElement.addEventListener('pointerup', release);
    renderer.domElement.addEventListener('pointercancel', release);
    renderer.domElement.addEventListener('wheel', e => { e.preventDefault(); radius *= 1 + Math.sign(e.deltaY)*.09; update(); }, { passive: false });
    resetButton.addEventListener('click', reset);
    function animate() { requestAnimationFrame(animate); renderer.render(scene, camera); }
    animate();
  }
})();