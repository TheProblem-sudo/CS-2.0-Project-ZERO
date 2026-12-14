(function(){
'use strict';
window.ProjectZero=window.ProjectZero||{};
window.ProjectZero.start=function(){
  const T=window.THREE;
  if(!T)throw new Error('Three.js failed to initialize.');
  const host=document.createElement('div');
  host.id='scene';
  document.body.appendChild(host);
  const header=document.createElement('header');
  header.className='top';
  header.innerHTML='<div class="brand">PROJECT ZERO<small>BUILD 005 · FIRST PERSON ARMS</small></div><div class="state">PRE-ALPHA</div>';
  document.body.appendChild(header);
  const hint=document.createElement('div');
  hint.className='bottom';
  hint.textContent='WASD MOVE · SPACE JUMP / BHOP · CLICK TO LOCK MOUSE';
  document.body.appendChild(hint);
  const reset=document.createElement('button');
  reset.className='reset';
  reset.textContent='RESET POSITION';
  document.body.appendChild(reset);
  const scene=window.ProjectZeroModules.createScene(T);
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const view=window.ProjectZeroModules.createCamera(T,host);
  scene.add(view.camera);

  // Simple low-poly first-person arms, attached to the camera.
  const arms=new T.Group();
  arms.name='player-arms';
  const sleeveMat=new T.MeshStandardMaterial({color:0x343b45,roughness:1});
  const cuffMat=new T.MeshStandardMaterial({color:0x222831,roughness:1});
  const skinMat=new T.MeshStandardMaterial({color:0xc99570,roughness:1});
  function addArm(side){
    const arm=new T.Group();
    const inward=side<0?1:-1;
    const sleeve=new T.Mesh(new T.BoxGeometry(.19,.48,.2),sleeveMat);
    sleeve.position.set(side*.37,-.43,-.78);
    sleeve.rotation.z=inward*.22;
    arm.add(sleeve);
    const cuff=new T.Mesh(new T.BoxGeometry(.195,.09,.205),cuffMat);
    cuff.position.set(side*.37,-.67,-.78);
    cuff.rotation.z=inward*.22;
    arm.add(cuff);
    const hand=new T.Mesh(new T.BoxGeometry(.17,.17,.15),skinMat);
    hand.position.set(side*.37,-.79,-.79);
    hand.rotation.z=inward*.12;
    arm.add(hand);
    const thumb=new T.Mesh(new T.BoxGeometry(.075,.12,.1),skinMat);
    thumb.position.set(side*.27,-.77,-.77);
    thumb.rotation.z=-side*.45;
    arm.add(thumb);
    arms.add(arm);
  }
  addArm(-1);
  addArm(1);
  view.camera.add(arms);
  const zeroP1=window.ProjectZeroModules.createZeroP1(T);
  view.camera.add(zeroP1);
  window.ProjectZeroModules.createViewmodelEditor(T,zeroP1);
  view.resize(renderer);
  window.addEventListener('resize',()=>view.resize(renderer));
  const controls=window.ProjectZeroModules.attachControls(renderer.domElement,view);
  reset.addEventListener('click',view.reset);
  let previous=performance.now();
  function frame(now){
    requestAnimationFrame(frame);
    const delta=(now-previous)/1000;
    previous=now;
    controls.update(delta);
    renderer.render(scene,view.camera);
  }
  requestAnimationFrame(frame);
};
})();