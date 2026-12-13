/* PROJECT ZERO — folder-based offline launcher. */
(function () {
  const el = id => document.getElementById(id);
  const viewport = el('viewport'), welcome = el('welcome'), gameInfo = el('game-info');
  const folderInput = el('folder-input'), folderStatus = el('folder-status');
  const loadButton = el('load-button'), error = el('error-message');
  const hint = el('hint'), resetButton = el('reset-button');
  let selectedFiles = null, started = false;

  folderInput.addEventListener('change', () => {
    selectedFiles = null;
    error.hidden = true;
    const files = Array.from(folderInput.files || []);
    if (!files.length) {
      folderStatus.textContent = 'No folder selected.';
      folderStatus.className = 'folder-status';
      return;
    }
    const root = files[0].webkitRelativePath.split('/')[0];
    const byPath = new Map();
    for (const file of files) {
      const parts = file.webkitRelativePath.split('/');
      if (parts[0] !== root) continue;
      byPath.set(parts.slice(1).join('/'), file);
    }
    const required = ['vendor/three.min.js', 'maps/baseplate.js'];
    const missing = required.filter(path => !byPath.has(path));
    if (missing.length) {
      folderStatus.textContent = 'Folder found, but required files are missing: ' + missing.join(', ');
      folderStatus.className = 'folder-status invalid';
      return;
    }
    selectedFiles = byPath;
    folderStatus.textContent = root + ' — ' + files.length + ' files found. Ready to load.';
    folderStatus.className = 'folder-status ready';
    loadButton.disabled = false;
  });

  loadButton.addEventListener('click', async () => {
    if (started) return;
    error.hidden = true;
    if (!selectedFiles) {
      error.hidden = false;
      error.innerHTML = '<strong>GAME CRASHES</strong><br>ERR CODE: 404<br>(No files)';
      error.className = 'error-message crash-screen';
      return;
    }
    try {
      await loadLocalScript(selectedFiles.get('vendor/three.min.js'));
      await loadLocalScript(selectedFiles.get('maps/baseplate.js'));
      if (!window.THREE) throw new Error('Three.js could not be started from the selected folder.');
      if (!window.ProjectZeroMaps || !window.ProjectZeroMaps.createBaseplate) throw new Error('The baseplate script did not start correctly.');
      startScene();
      started = true;
      welcome.hidden = true;
      gameInfo.hidden = false;
      hint.hidden = false;
    } catch (e) {
      error.hidden = false;
      error.textContent = e.message || 'The game could not be started.';
      error.className = 'error-message';
    }
  });

  function loadLocalScript(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('A required game file was not found.'));
      const url = URL.createObjectURL(file);
      const script = document.createElement('script');
      script.src = url;
      script.onload = () => { URL.revokeObjectURL(url); resolve(); };
      script.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read ' + file.name + ' from the selected folder.')); };
      document.head.appendChild(script);
    });
  }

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