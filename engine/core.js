/* PROJECT ZERO — folder validation, local map loading, and Three.js preview. */
(function () {
  const el = id => document.getElementById(id);
  const viewport = el('viewport'), welcome = el('welcome'), gameInfo = el('game-info');
  const folderInput = el('folder-input'), chooseButton = el('choose-button');
  const loadButton = el('load-button'), folderStatus = el('folder-status');
  const error = el('error-message'), hint = el('hint'), resetButton = el('reset-button');
  let selectedFiles = [], started = false, fileCount = 0;
  const required = ['index.html', 'styles/main.css', 'engine/core.js', 'maps/baseplate.js'];

  function relativePath(file) {
    const path = String(file.webkitRelativePath || file.name || '').replace(/\\\\/g, '/');
    const normalized = path.replace(/^\\/+|\\/+$/g, '');
    const exact = required.find(requiredPath =>
      normalized === requiredPath || normalized.endsWith('/' + requiredPath)
    );
    if (exact) return exact;
    const parts = normalized.split('/').filter(Boolean);
    return parts.length > 1 ? parts.slice(1).join('/') : (parts[0] || '');
  }
  function showLoadLabel() { loadButton.innerHTML = 'LOAD ' + fileCount + ' FILES <span>→</span>'; }
  chooseButton.addEventListener('click', () => folderInput.click());
  folderInput.addEventListener('change', () => {
    selectedFiles = Array.from(folderInput.files || []);
    fileCount = selectedFiles.length;
    loadButton.disabled = true;
    folderStatus.className = 'folder-status';
    error.hidden = true;
    if (!fileCount) {
      folderStatus.textContent = 'No game directory selected.';
      loadButton.innerHTML = 'LOAD GAME <span>→</span>';
      return;
    }
    const paths = new Set(selectedFiles.map(relativePath));
    const missing = required.filter(path => !paths.has(path));
    if (missing.length) {
      folderStatus.classList.add('invalid');
      folderStatus.textContent = 'Found ' + fileCount + ' files, but this is not a complete PROJECT ZERO folder. Missing: ' + missing.join(', ');
      return;
    }
    folderStatus.classList.add('ready');
    const root = (selectedFiles[0].webkitRelativePath || selectedFiles[0].name).split('/')[0];
    folderStatus.textContent = 'Selected: ' + root + ' · ' + fileCount + ' files found · Ready to load.';
    showLoadLabel();
    loadButton.disabled = false;
  });

  function findFile(path) { return selectedFiles.find(file => relativePath(file) === path); }
  function loadMap(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), script = document.createElement('script');
      script.src = url;
      script.onload = () => { URL.revokeObjectURL(url); resolve(); };
      script.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not load the selected map file.')); };
      document.head.appendChild(script);
    });
  }

  loadButton.addEventListener('click', async () => {
    if (!selectedFiles.length || started) return;
    loadButton.disabled = true;
    loadButton.textContent = 'LOADING FILES…';
    error.hidden = true;
    try {
      await loadMap(findFile('maps/baseplate.js'));
      if (!window.THREE) throw new Error('Three.js could not load. Check your internet connection and refresh.');
      if (!window.ProjectZeroMaps || !window.ProjectZeroMaps.createBaseplate) throw new Error('The selected map file did not initialize correctly.');
      startScene();
      started = true;
      welcome.hidden = true;
      gameInfo.hidden = false;
      hint.hidden = false;
    } catch (e) {
      error.hidden = false;
      error.textContent = e.message || 'The game could not be loaded.';
      loadButton.disabled = false;
      showLoadLabel();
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