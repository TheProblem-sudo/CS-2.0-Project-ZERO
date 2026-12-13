/* PROJECT ZERO — original map-only baseplate. */
window.ProjectZeroMaps = window.ProjectZeroMaps || {};
window.ProjectZeroMaps.createBaseplate = function (THREE, scene) {
  const size = 48;
  const group = new THREE.Group();
  const floorGeometry = new THREE.PlaneGeometry(size, size, 1, 1);
  const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x777e84, roughness: 0.94, metalness: 0.02 });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle 2 m concrete-tile seams, with no imported or copyrighted textures.
  const grid = new THREE.GridHelper(size, size / 2, 0x3e474f, 0x59636b);
  grid.position.y = 0.012;
  if (Array.isArray(grid.material)) grid.material.forEach(m => { m.transparent = true; m.opacity = 0.46; });
  else { grid.material.transparent = true; grid.material.opacity = 0.46; }
  group.add(grid);

  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xd5b66e, transparent: true, opacity: 0.9 });
  const edgePoints = [
    new THREE.Vector3(-size/2, 0.025, -size/2), new THREE.Vector3(size/2, 0.025, -size/2),
    new THREE.Vector3(size/2, 0.025, size/2), new THREE.Vector3(-size/2, 0.025, size/2)
  ];
  const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(edgePoints), edgeMaterial);
  group.add(edge);
  scene.add(group);
  return group;
};