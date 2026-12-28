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
  settings.innerHTML='<button class="settings-toggle" type="button" aria-label="Settings" aria-expanded="false">⚙</button><div class="settings-menu" hidden><button class="settings-fullscreen" type="button">ENTER FULLSCREEN</button><button class="settings-multi" type="button">MULTI · LAN</button><button class="settings-main-menu" type="button">MAIN MENU</button></div>';
  document.body.appendChild(settings);
  const settingsToggle=settings.querySelector('.settings-toggle');
  const multiButton=settings.querySelector('.settings-multi');
  const multiPanel=document.createElement('section'); multiPanel.className='lan-panel'; multiPanel.hidden=true;
  multiPanel.innerHTML='<div class="lan-panel-head"><div><small>PROJECT ZERO · NETWORK</small><strong>LAN MULTIPLAYER</strong></div><button class="lan-close" type="button">×</button></div><p class="lan-description">Connect to a PC on the same Wi-Fi. Enter its LAN address, then refresh the server entry.</p><label class="lan-label">SERVER ADDRESS <input class="lan-address" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="192.168.1.100:8080"></label><div class="lan-actions"><button class="lan-connect" type="button">CONNECT</button><button class="lan-refresh" type="button">REFRESH</button></div><div class="lan-status" role="status">NOT CONNECTED</div><div class="lan-section-label">AVAILABLE SERVER</div><button class="lan-server-info" type="button" hidden></button><button class="lan-disconnect" type="button" hidden>DISCONNECT</button><small class="lan-footnote">LAN only · No internet or account required</small>';
  document.body.appendChild(multiPanel);
  const lanAddress=multiPanel.querySelector('.lan-address'),lanStatus=multiPanel.querySelector('.lan-status'),lanInfo=multiPanel.querySelector('.lan-server-info'),lanConnect=multiPanel.querySelector('.lan-connect'),lanDisconnect=multiPanel.querySelector('.lan-disconnect');
  let lanSocket=null,networkPlayers=null,networkSendAccumulator=0,localNetworkId=null,viewController=null,localAvatar=null;
  let intentionalLanClose=false,lanWasConnected=false,lanHeartbeat=null,lanLastPong=0,offlineDialog=null;
  function showOfflineDialog(){
    if(offlineDialog||!lanWasConnected||intentionalLanClose)return;
    if(networkPlayers){networkPlayers.destroy();networkPlayers=null;}
    offlineDialog=document.createElement('div');
    offlineDialog.className='pz-connection-lost';
    offlineDialog.innerHTML='<section><small>PROJECT ZERO · NETWORK</small><h2>CONNECTION LOST</h2><p>The server or LAN connection is unavailable. Multiplayer has been disabled.</p><button type="button">CONTINUE OFFLINE</button><span>Singleplayer session · Current map preserved</span></section>';
    const style=document.createElement('style');
    style.textContent='.pz-connection-lost{position:fixed;z-index:10000;inset:0;display:grid;place-items:center;padding:20px;background:#080b10eF;backdrop-filter:blur(8px);font-family:Arial,sans-serif}.pz-connection-lost section{width:min(390px,100%);padding:25px;border:1px solid #a34b55;border-radius:6px;background:#141a22;color:#f2f3f5;box-shadow:0 20px 70px #000b;text-align:center}.pz-connection-lost small{color:#d4a638;font-size:9px;font-weight:900;letter-spacing:2px}.pz-connection-lost h2{margin:16px 0 10px;font-size:23px;letter-spacing:2px}.pz-connection-lost p{color:#bac3ce;font-size:12px;line-height:1.6}.pz-connection-lost button{width:100%;margin-top:16px;min-height:48px;border:1px solid #d4a638;border-radius:4px;background:#d4a638;color:#17191d;font-size:11px;font-weight:950;letter-spacing:1.4px}.pz-connection-lost span{display:block;margin-top:13px;color:#8994a2;font-size:9px;letter-spacing:.5px}';
    offlineDialog.appendChild(style);
    document.body.appendChild(offlineDialog);
    offlineDialog.querySelector('button').addEventListener('click',()=>{
      intentionalLanClose=true;
      if(lanHeartbeat){clearInterval(lanHeartbeat);lanHeartbeat=null;}
      if(lanSocket){try{lanSocket.close()}catch(e){}lanSocket=null;}
      lanDisconnect.hidden=true;
      lanMessage('OFFLINE · SINGLEPLAYER','neutral');
      offlineDialog.remove();offlineDialog=null;
    });
  }
  function normalizeLanAddress(value){const a=String(value||'').trim();const match=a.match(/^(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/);if(!match)return '';const octets=match[1].split('.').map(Number);const port=Number(match[2]);if(octets.some(n=>!Number.isInteger(n)||n<0||n>255)||!Number.isInteger(port)||port<1024||port>65532)return '';return match[1]+':'+port;}
  function lanMessage(message,state){lanStatus.textContent=message;lanStatus.dataset.state=state||'neutral'}
  async function checkLanServer(connect){const address=normalizeLanAddress(lanAddress.value);if(!address){lanMessage('ENTER IPv4:PORT (PORT 1024-65532)','error');return}lanConnect.disabled=true;lanMessage('CHECKING SERVER…','pending');try{const response=await fetch('http://'+address+'/api/info',{cache:'no-store',mode:'cors'});if(!response.ok)throw new Error();const info=await response.json();if(info.protocol!=='project-zero-lan')throw new Error();lanInfo.hidden=false;lanInfo.textContent=(info.name||'PROJECT ZERO SERVER')+' · '+address+' · '+(info.players||0)+' PLAYER(S) · TAP TO CONNECT';if(!connect){lanMessage('SERVER FOUND · PRESS CONNECT','connected');return}if(lanSocket){intentionalLanClose=true;if(lanHeartbeat){clearInterval(lanHeartbeat);lanHeartbeat=null;}lanSocket.close()}intentionalLanClose=false;lanWasConnected=false;const socket=new WebSocket('ws://'+address+'/ws');lanSocket=socket;socket.addEventListener('open',()=>{lanWasConnected=true;lanLastPong=Date.now();let tpvSettings={};try{const profiles=JSON.parse(localStorage.getItem('pz.tpv.profiles')||'{}');tpvSettings=profiles[window.ProjectZeroTeam||'TT']||{}}catch(e){}socket.send(JSON.stringify({type:'join',team:window.ProjectZeroTeam||'unknown',cameraSettings:viewController?viewController.getCameraProfiles():undefined,tpvSettings}));lanMessage('CONNECTED · SYNCING PLAYERS','connected');lanDisconnect.hidden=false;try{localStorage.setItem('pz.lan.lastServer',address)}catch(e){}if(lanHeartbeat)clearInterval(lanHeartbeat);lanHeartbeat=setInterval(()=>{if(socket.readyState!==WebSocket.OPEN)return;if(Date.now()-lanLastPong>16000){try{socket.close()}catch(e){}return;}try{socket.send(JSON.stringify({type:'ping',time:Date.now()}))}catch(e){try{socket.close()}catch(x){}}},5000)});socket.addEventListener('message',event=>{try{const data=JSON.parse(event.data);if(data.type==='pong'){lanLastPong=Date.now();return}if(data.type==='server-status')lanInfo.textContent=(info.name||'PROJECT ZERO SERVER')+' · '+address+' · '+data.players+' PLAYER(S) · TAP TO CONNECT';if(!networkPlayers)return;if(data.type==='welcome'){localNetworkId=data.id;if(data.cameraSettings&&viewController){viewController.setCameraProfile('FPV',data.cameraSettings.FPV);viewController.setCameraProfile('TPV',data.cameraSettings.TPV)}(data.players||[]).forEach(p=>networkPlayers.addPlayer(p));lanMessage('CONNECTED · '+((data.players||[]).length+1)+' PLAYER(S)','connected')}else if(data.type==='camera-settings'&&data.id===localNetworkId&&viewController){viewController.setCameraProfile('FPV',data.settings.FPV);viewController.setCameraProfile('TPV',data.settings.TPV)}else if(data.type==='player-joined')networkPlayers.addPlayer(data.player);else if(data.type==='player-left')networkPlayers.removePlayer(data.id);else if(data.type==='player-state')networkPlayers.setState(data.id,data.state);else if(data.type==='player-tpv-settings')networkPlayers.setTpvSettings(data.id,data.settings);else if(data.type==='player-action')networkPlayers.playAction(data.id,data.action)}catch(e){}});socket.addEventListener('error',()=>{lanMessage('CONNECTION LOST','error');if(lanWasConnected)showOfflineDialog()});socket.addEventListener('close',()=>{if(lanHeartbeat){clearInterval(lanHeartbeat);lanHeartbeat=null;}if(networkPlayers){networkPlayers.destroy();networkPlayers=null;}if(lanSocket===socket){lanSocket=null;lanDisconnect.hidden=true;if(lanWasConnected&&!intentionalLanClose)showOfflineDialog();else lanMessage('DISCONNECTED','neutral')}})}catch(e){lanMessage('SERVER NOT FOUND · CHECK IP, PORT AND FIREWALL','error');lanInfo.hidden=true}finally{lanConnect.disabled=false}}
  multiButton.addEventListener('click',()=>{settings.querySelector('.settings-menu').hidden=true;settingsToggle.setAttribute('aria-expanded','false');multiPanel.hidden=false;if(!lanAddress.value){try{lanAddress.value=localStorage.getItem('pz.lan.lastServer')||''}catch(e){}}});
  multiPanel.querySelector('.lan-close').addEventListener('click',()=>multiPanel.hidden=true);
  lanConnect.addEventListener('click',()=>checkLanServer(true));
  lanInfo.addEventListener('click',()=>checkLanServer(true));
  multiPanel.querySelector('.lan-refresh').addEventListener('click',()=>checkLanServer(false));
  lanDisconnect.addEventListener('click',()=>{intentionalLanClose=true;if(lanHeartbeat){clearInterval(lanHeartbeat);lanHeartbeat=null;}if(lanSocket)lanSocket.close();lanSocket=null;lanWasConnected=false;lanDisconnect.hidden=true;lanInfo.hidden=true;lanMessage('DISCONNECTED','neutral')});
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
  let gameActive=true;let animEdit=null;
  const mainMenu=settings.querySelector('.settings-main-menu');
  mainMenu.addEventListener('click',()=>{
    if(!gameActive)return;
    gameActive=false;
    if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();
    if(lanSocket){lanSocket.close();lanSocket=null;}
    if(networkPlayers){networkPlayers.destroy();networkPlayers=null;}if(localAvatar){localAvatar.destroy();localAvatar=null;}
    multiPanel.remove();
    if(animEdit&&typeof animEdit.destroy==='function')animEdit.destroy();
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
  networkPlayers=window.ProjectZeroModules.createNetworkPlayers(T,scene);localAvatar=window.ProjectZeroModules.createLocalAvatar(T,scene,team);
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const view=window.ProjectZeroModules.createCamera(T,host,team);viewController=view;
  scene.add(view.camera);
  view.resize(renderer);
  window.addEventListener('resize',()=>view.resize(renderer));
  const controls=window.ProjectZeroModules.attachControls(renderer.domElement,view,{onAttack:kind=>{if(window.ProjectZeroAnimEdit&&typeof window.ProjectZeroAnimEdit.playAttack==='function')window.ProjectZeroAnimEdit.playAttack(kind,false)}});
  const weaponView=window.ProjectZeroModules.createViewmodel(T,view.camera,renderer.domElement,team,view,profiles=>{if(lanSocket&&lanSocket.readyState===WebSocket.OPEN)lanSocket.send(JSON.stringify({type:'camera-settings',settings:profiles}))},localAvatar,(settings,profileTeam)=>{if(profileTeam===team&&lanSocket&&lanSocket.readyState===WebSocket.OPEN)lanSocket.send(JSON.stringify({type:'player-tpv-settings',settings}))});
  animEdit=window.ProjectZeroModules.createAnimEdit({team,viewmodel:weaponView});
  if(window.ProjectZeroAnimEdit&&typeof window.ProjectZeroAnimEdit.playAttack==='function'){const originalPlayAttack=window.ProjectZeroAnimEdit.playAttack;window.ProjectZeroAnimEdit.playAttack=function(kind,forceBackstab){const action=(kind==='heavy'?'heavy':'light')+(forceBackstab?'_backstab':'_slash');if(lanSocket&&lanSocket.readyState===WebSocket.OPEN)lanSocket.send(JSON.stringify({type:'player-action',action}));return originalPlayAttack(kind,forceBackstab)}}
  let previous=performance.now();
  function frame(now){
    if(!gameActive)return;
    requestAnimationFrame(frame);
    const delta=(now-previous)/1000;
    previous=now;
    controls.update(delta);
    weaponView.update(delta);
    if(localAvatar){localAvatar.setVisible(view.getCameraMode()==='TPV');localAvatar.update(delta,view.getNetworkState())}if(networkPlayers){networkPlayers.update(delta);networkSendAccumulator+=Math.min(delta,.05);if(networkSendAccumulator>=.05){networkSendAccumulator=0;if(lanSocket&&lanSocket.readyState===WebSocket.OPEN)lanSocket.send(JSON.stringify({type:'player-state',state:view.getNetworkState()}))}}
    animEdit.update(delta);
    speed.querySelector('strong').textContent=String(Math.round(view.getSpeedUnits()));
    renderer.render(scene,view.camera);
  }
  requestAnimationFrame(frame);
};
})();