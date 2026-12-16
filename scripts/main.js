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
  header.innerHTML='<div class="brand">PROJECT ZERO<small>BUILD 006 · MOVEMENT TEST</small></div><div class="state">PRE-ALPHA</div>';
  document.body.appendChild(header);
  const hint=document.createElement('div');
  hint.className='bottom';
  hint.textContent='WASD MOVE · SPACE JUMP / BHOP · CLICK TO LOCK MOUSE';
  document.body.appendChild(hint);
  const speed=document.createElement('div');
  speed.className='speed-counter';
  speed.innerHTML='<span>SPEED</span><strong>0</strong><small>UNITS/S</small>';
  document.body.appendChild(speed);
  const reset=document.createElement('button');
  reset.className='reset';
  reset.textContent='RESET POSITION';
  document.body.appendChild(reset);
  const fullscreen=document.createElement('button');
  fullscreen.className='fullscreen-button';
  fullscreen.type='button';
  fullscreen.textContent='FULLSCREEN';
  document.body.appendChild(fullscreen);
  async function toggleFullscreen(){try{if(!document.fullscreenElement){const target=document.documentElement;if(target.requestFullscreen)await target.requestFullscreen();else if(host.requestFullscreen)await host.requestFullscreen()}else if(document.exitFullscreen)await document.exitFullscreen()}catch(error){fullscreen.textContent='FULLSCREEN UNAVAILABLE'}}
  fullscreen.addEventListener('click',toggleFullscreen);
  document.addEventListener('fullscreenchange',()=>{fullscreen.textContent=document.fullscreenElement?'EXIT FULLSCREEN':'FULLSCREEN'});
  const scene=window.ProjectZeroModules.createScene(T);
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const view=window.ProjectZeroModules.createCamera(T,host);
  scene.add(view.camera);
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
    speed.querySelector('strong').textContent=String(Math.round(view.getSpeedUnits()));
    renderer.render(scene,view.camera);
  }
  requestAnimationFrame(frame);
};
})();