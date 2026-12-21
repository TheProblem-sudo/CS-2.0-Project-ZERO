(function(){
'use strict';
window.ProjectZero=window.ProjectZero||{};
window.ProjectZero.start=function(team){
  team=team==='CT'?'CT':'TT';
  window.ProjectZeroTeam=team;
  document.body.classList.add('game-running');
  const T=window.THREE;
  if(!T)throw new Error('Three.js failed to initialize.');
  const host=document.createElement('div');
  host.id='scene';
  document.body.appendChild(host);
  const header=document.createElement('header');
  header.className='top';
  header.innerHTML='<div class="brand">PROJECT ZERO<small>TEAM '+team+' · PRE-ALPHA</small></div><div class="state">'+team+'</div>';
  document.body.appendChild(header);
  const hint=document.createElement('div');
  hint.className='bottom';
  hint.textContent='WASD MOVE · SPACE JUMP / BHOP · CLICK TO LOCK MOUSE';
  document.body.appendChild(hint);
  const speed=document.createElement('div');
  speed.className='speed-counter';
  speed.innerHTML='<span>SPEED</span><strong>0</strong><small>UNITS/S</small>';
  document.body.appendChild(speed);
  const settings=document.createElement('div');
  settings.className='settings';
  settings.innerHTML='<button class="settings-toggle" type="button" aria-label="Settings" aria-expanded="false">⚙</button><div class="settings-menu" hidden><button class="settings-fullscreen" type="button">ENTER FULLSCREEN</button><button class="settings-main-menu" type="button">MAIN MENU</button></div>';
  document.body.appendChild(settings);
  const settingsToggle=settings.querySelector('.settings-toggle');
  const fullscreen=settings.querySelector('.settings-fullscreen');
  settingsToggle.addEventListener('click',()=>{
    const open=settings.querySelector('.settings-menu').hidden;
    settings.querySelector('.settings-menu').hidden=!open;
    settingsToggle.setAttribute('aria-expanded',String(open));
  });
  async function toggleFullscreen(){
    try{
      if(!document.fullscreenElement){
        const target=document.documentElement;
        if(target.requestFullscreen)await target.requestFullscreen();
        else if(host.requestFullscreen)await host.requestFullscreen();
      }else if(document.exitFullscreen)await document.exitFullscreen();
    }catch(error){fullscreen.textContent='FULLSCREEN UNAVAILABLE'}
  }
  fullscreen.addEventListener('click',toggleFullscreen);
  let gameActive=true;
  const mainMenu=settings.querySelector('.settings-main-menu');
  mainMenu.addEventListener('click',()=>{
    if(!gameActive)return;
    gameActive=false;
    if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();
    if(weaponView&&typeof weaponView.destroy==='function')weaponView.destroy();
    if(controls&&typeof controls.destroy==='function')controls.destroy();
    if(renderer&&typeof renderer.dispose==='function')renderer.dispose();
    [host,header,hint,speed,settings].forEach(element=>element.remove());
    document.body.classList.remove('game-running','mobile-controls','desktop-controls','pointer-locked','viewmodel-editing');
    const menu=document.getElementById('teamMenu');
    if(menu)menu.hidden=false;
    const play=document.getElementById('play');
    if(play)play.disabled=false;
  });
  document.addEventListener('fullscreenchange',()=>{
    fullscreen.textContent=document.fullscreenElement?'EXIT FULLSCREEN':'ENTER FULLSCREEN';
  });
  document.addEventListener('pointerdown',event=>{
    if(!settings.contains(event.target)){
      settings.querySelector('.settings-menu').hidden=true;
      settingsToggle.setAttribute('aria-expanded','false');
    }
  });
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
  const weaponView=window.ProjectZeroModules.createViewmodel(T,view.camera,renderer.domElement,team);
  let previous=performance.now();
  function frame(now){
    if(!gameActive)return;
    requestAnimationFrame(frame);
    const delta=(now-previous)/1000;
    previous=now;
    controls.update(delta);
    weaponView.update(delta);
    speed.querySelector('strong').textContent=String(Math.round(view.getSpeedUnits()));
    renderer.render(scene,view.camera);
  }
  requestAnimationFrame(frame);
};
})();