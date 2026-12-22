(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};
window.ProjectZeroModules.createAnimEdit=function(options){
 options=options||{};const viewmodel=options.viewmodel,liveTeam=options.team==='CT'?'CT':'TT';
 if(!viewmodel||!viewmodel.animationTargets)throw new Error('AnimEdit needs viewmodel animation targets.');
 const targets=viewmodel.animationTargets,attackRoot=targets.attackRoot,leftHand=targets.leftHandRoot;
 const attacks=[['light_slash','LIGHT SLASH'],['light_backstab','LIGHT BACKSTAB'],['heavy_slash','HEAVY SLASH'],['heavy_backstab','HEAVY BACKSTAB']];
 const defaults={};attacks.forEach(([id,label])=>defaults[id]={id,label,durationMs:id.startsWith('heavy')?620:420,easing:'easeInOut',path:[],smoothPath:[],keyframes:[]});
 const clone=v=>JSON.parse(JSON.stringify(v));
 const makePack=team=>({format:'PROJECT_ZERO_ANIMATION_PACK',version:1,team,weapon:'default_knife',coordinateSpace:'viewmodel_local_offset',animations:clone(defaults)});
 const packs={CT:makePack('CT'),TT:makePack('TT')};
 function readStored(team){try{const p=JSON.parse(localStorage.getItem('pz.animpack.'+team.toLowerCase())||'null');if(p&&p.format==='PROJECT_ZERO_ANIMATION_PACK'&&p.team===team&&p.animations)attacks.forEach(([id])=>{if(p.animations[id])packs[team].animations[id]={...packs[team].animations[id],...p.animations[id]}})}catch(e){}}
 readStored('CT');readStored('TT');
 let selectedTeam=liveTeam,selectedAttack='light_slash',playback=null,rawDraft=null,drawing=false,dpr=1;
 const style=document.createElement('style');
 style.textContent=`
 #pz-anim-edit{position:fixed;z-index:18;inset:56px 12px 12px auto;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 68px);overflow:auto;padding:13px;border:1px solid #d4a638;border-radius:6px;background:#111820f7;color:#f2f5f8;box-shadow:0 16px 48px #000b;font:12px Arial,sans-serif;display:none;touch-action:pan-y}
 #pz-anim-edit.open{display:block}#pz-anim-edit *{box-sizing:border-box}
 #pz-anim-edit .ae-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
 #pz-anim-edit .ae-title{font-size:13px;font-weight:950;letter-spacing:1.6px}
 #pz-anim-edit .ae-sub{margin-top:4px;color:#9da8b5;font-size:9px;letter-spacing:1px}
 #pz-anim-edit button{min-height:34px;border:1px solid #46515e;border-radius:3px;background:#27313c;color:#fff;font-size:9px;font-weight:900;letter-spacing:.8px;padding:7px}
 #pz-anim-edit button:disabled{opacity:.42}#pz-anim-edit .ae-close{width:32px;padding:0;font-size:19px}
 #pz-anim-edit .ae-team{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:9px 0}
 #pz-anim-edit .ae-team button.active,#pz-anim-edit .ae-attacks button.active{background:#d4a638;border-color:#d4a638;color:#17191d}
 #pz-anim-edit .ae-attacks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-bottom:9px}
 #pz-anim-edit .ae-attacks button{min-height:42px;padding:5px 3px;font-size:8px}
 #pz-anim-edit .ae-canvas-wrap{position:relative;border:1px solid #46515e;border-radius:4px;background:#0b1016;overflow:hidden}
 #pz-anim-edit canvas{display:block;width:100%;height:clamp(190px,32vh,270px);touch-action:none;cursor:crosshair}
 #pz-anim-edit .ae-canvas-label{position:absolute;top:8px;left:9px;pointer-events:none;color:#83909f;font:8px ui-monospace,monospace;letter-spacing:1px}
 #pz-anim-edit .ae-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}
 #pz-anim-edit .ae-tools button.primary{background:#d4a638;border-color:#d4a638;color:#17191d}
 #pz-anim-edit .ae-duration{display:grid;grid-template-columns:1fr 70px;gap:8px;align-items:center;margin-top:11px;color:#aab5c1;font-size:9px;font-weight:900;letter-spacing:1px}
 #pz-anim-edit input[type=range]{width:100%;accent-color:#d4a638}#pz-anim-edit .ae-duration output{text-align:right;color:#f0bd45;font:11px ui-monospace,monospace}
 #pz-anim-edit .ae-foot{margin:10px 0 0;color:#84909e;font-size:9px;line-height:1.45}
 #pz-anim-edit .ae-status{margin-top:8px;min-height:25px;color:#d9bd7d;font:9px ui-monospace,monospace}#pz-anim-edit .ae-file{display:none}
 @media(max-width:600px){#pz-anim-edit{inset:52px 7px 7px;width:calc(100vw - 14px);padding:9px}#pz-anim-edit .ae-attacks{grid-template-columns:repeat(2,minmax(0,1fr))}#pz-anim-edit canvas{height:clamp(180px,30vh,230px)}}
 `;
 document.head.appendChild(style);
 const panel=document.createElement('section');panel.id='pz-anim-edit';
 panel.innerHTML='<div class="ae-head"><div><div class="ae-title">ANIMEDIT · KNIFE ATTACKS</div><div class="ae-sub">DRAW A PATH · SMOOTH · PREVIEW · EXPORT JSON</div></div><button class="ae-close" type="button">×</button></div><div class="ae-team"><button type="button" data-team="CT">CT · ANIM PACK</button><button type="button" data-team="TT">TT · ANIM PACK</button></div><div class="ae-attacks"></div><div class="ae-canvas-wrap"><span class="ae-canvas-label">DRAW THE RIGHT-HAND + KNIFE TRAJECTORY</span><canvas aria-label="Draw animation trajectory"></canvas></div><div class="ae-tools"><button type="button" data-action="clear">CLEAR PATH</button><button type="button" data-action="preview" class="primary">PLAY PREVIEW</button><button type="button" data-action="stop">STOP</button></div><label class="ae-duration"><span>DURATION</span><output>420 ms</output><input type="range" min="180" max="1200" step="10" value="420"></label><div class="ae-tools"><button type="button" data-action="import">IMPORT JSON</button><button type="button" data-action="export" class="primary">EXPORT ANIM PACK</button><button type="button" data-action="reset">RESET ATTACK</button></div><input class="ae-file" type="file" accept=".json,application/json"><div class="ae-status" role="status">READY · DRAW A PATH WITH YOUR FINGER OR MOUSE</div><p class="ae-foot">The curve is automatically smoothed to remove hand jitter. The left hand is hidden for the full attack preview. CT/TT selects which pack is edited; the 3D preview uses the team model currently loaded in the game.</p>';
 document.body.appendChild(panel);
 const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),attacksEl=panel.querySelector('.ae-attacks'),duration=panel.querySelector('input[type=range]'),durationOutput=panel.querySelector('output'),fileInput=panel.querySelector('.ae-file'),status=panel.querySelector('.ae-status');
 function active(){return packs[selectedTeam].animations[selectedAttack]}
 function smooth(points,iterations){let out=points.map(p=>({x:p.x,y:p.y}));for(let n=0;n<iterations&&out.length>2;n++){const next=[out[0]];for(let i=0;i<out.length-1;i++){const a=out[i],b=out[i+1];next.push({x:a.x*.75+b.x*.25,y:a.y*.75+b.y*.25},{x:a.x*.25+b.x*.75,y:a.y*.25+b.y*.75})}next.push(out[out.length-1]);out=next}return out}
 function makeKeyframes(points){if(points.length<2)return[];return points.map((p,i)=>({t:i/(points.length-1),x:+((p.x-points[0].x)*.55).toFixed(5),y:+((points[0].y-p.y)*.42).toFixed(5),z:0}))}
 function normalize(a){a.path=Array.isArray(a.path)?a.path:[];a.smoothPath=smooth(a.path,2);a.keyframes=makeKeyframes(a.smoothPath);a.durationMs=Math.max(180,Math.min(1200,Number(a.durationMs)||420))}
 function setStatus(s){status.textContent=s}
 function drawLine(points,color,width,dash){if(points.length<2)return;const w=canvas.clientWidth,h=canvas.clientHeight;ctx.beginPath();points.forEach((p,i)=>{const x=p.x*w,y=p.y*h;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)});ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash||[]);ctx.stroke();ctx.setLineDash([])}
 function drawCanvas(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;ctx.clearRect(0,0,w,h);ctx.fillStyle='#0b1016';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#202a35';ctx.lineWidth=1;for(let x=0;x<=w;x+=w/8){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<=h;y+=h/6){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.strokeStyle='#3c4857';ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(w*.5,0);ctx.lineTo(w*.5,h);ctx.moveTo(0,h*.5);ctx.lineTo(w,h*.5);ctx.stroke();ctx.setLineDash([]);const a=active();drawLine(a.path,'#718093',1.5,[4,4]);drawLine(a.smoothPath,'#f0bd45',3,[]);if(a.path.length){const p=a.path[0];ctx.beginPath();ctx.arc(p.x*w,p.y*h,4,0,Math.PI*2);ctx.fillStyle='#7ee09b';ctx.fill()}}
 function resizeCanvas(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);drawCanvas()}
 function renderAttacks(){attacksEl.replaceChildren();attacks.forEach(([id,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.classList.toggle('active',id===selectedAttack);b.addEventListener('click',()=>selectAttack(id));attacksEl.appendChild(b)})}
 function syncControls(){duration.value=String(active().durationMs);durationOutput.textContent=active().durationMs+' ms';panel.querySelectorAll('[data-team]').forEach(b=>b.classList.toggle('active',b.dataset.team===selectedTeam));renderAttacks();drawCanvas()}
 function savePack(){try{localStorage.setItem('pz.animpack.'+selectedTeam.toLowerCase(),JSON.stringify(packs[selectedTeam]))}catch(e){}}
 function selectAttack(id){stopPreview();selectedAttack=id;rawDraft=null;syncControls();setStatus('EDITING · '+active().label)}
 function selectTeam(team){if(team!=='CT'&&team!=='TT')return;stopPreview();selectedTeam=team;rawDraft=null;syncControls();setStatus(team+' ANIM PACK SELECTED · '+active().label)}
 function pointFromEvent(e){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))}}
 canvas.addEventListener('pointerdown',e=>{if(!panel.classList.contains('open'))return;e.preventDefault();stopPreview();drawing=true;rawDraft=[pointFromEvent(e)];canvas.setPointerCapture(e.pointerId);active().path=rawDraft;normalize(active());drawCanvas()});
 canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=pointFromEvent(e),last=rawDraft[rawDraft.length-1];if(Math.hypot(p.x-last.x,p.y-last.y)<.004)return;rawDraft.push(p);active().path=rawDraft.slice();normalize(active());drawCanvas()});
 function endDraw(){if(!drawing)return;drawing=false;active().path=rawDraft.slice();normalize(active());savePack();setStatus(active().path.length>1?'PATH SAVED · '+active().smoothPath.length+' SMOOTHED POINTS':'DRAW A LONGER PATH');drawCanvas()}
 canvas.addEventListener('pointerup',endDraw);canvas.addEventListener('pointercancel',endDraw);
 duration.addEventListener('input',()=>{active().durationMs=Number(duration.value);durationOutput.textContent=active().durationMs+' ms';savePack()});
 let baseline={position:attackRoot.position.clone(),rotation:attackRoot.rotation.clone(),visible:leftHand.visible};
 function stopPreview(){if(playback){playback=null;attackRoot.position.copy(baseline.position);attackRoot.rotation.copy(baseline.rotation);leftHand.visible=baseline.visible}}
 function startPreview(){const a=active();if(a.smoothPath.length<2){setStatus('DRAW A PATH WITH AT LEAST TWO POINTS FIRST');return}stopPreview();baseline={position:attackRoot.position.clone(),rotation:attackRoot.rotation.clone(),visible:leftHand.visible};leftHand.visible=false;playback={started:performance.now(),duration:a.durationMs,points:a.smoothPath.slice()};setStatus('PREVIEW PLAYING · '+a.label)}
 function sample(points,t){const s=t*(points.length-1),i=Math.min(points.length-2,Math.floor(s)),f=s-i,a=points[i],b=points[i+1];return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}}
 function update(){if(!playback)return;const elapsed=performance.now()-playback.started,p=Math.max(0,Math.min(1,elapsed/playback.duration)),e=p*p*(3-2*p),v=sample(playback.points,e),first=playback.points[0],dx=v.x-first.x,dy=first.y-v.y;attackRoot.position.set(baseline.position.x+dx*.55,baseline.position.y+dy*.42,baseline.position.z-Math.sin(p*Math.PI)*.055);attackRoot.rotation.set(baseline.rotation.x+dy*.85,baseline.rotation.y+dx*.9,baseline.rotation.z+dx*1.25);if(p>=1){stopPreview();setStatus('PREVIEW COMPLETE · '+active().label)}}
 function download(name,content){const blob=new Blob([content],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function exportPack(){attacks.forEach(([id])=>normalize(packs[selectedTeam].animations[id]));savePack();download('AnimPackDefault'+selectedTeam+'.json',JSON.stringify(packs[selectedTeam],null,2)+'\n');setStatus('EXPORTED · AnimPackDefault'+selectedTeam+'.json')}
 function importPack(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(String(reader.result||''));if(data.format!=='PROJECT_ZERO_ANIMATION_PACK'||data.version!==1||!data.animations)throw new Error('Unsupported animation pack format.');if(data.team!==selectedTeam)throw new Error('This file is for '+data.team+', but '+selectedTeam+' is selected.');attacks.forEach(([id])=>{if(data.animations[id]){packs[selectedTeam].animations[id]={...packs[selectedTeam].animations[id],...data.animations[id]};normalize(packs[selectedTeam].animations[id])}});savePack();syncControls();setStatus('IMPORTED · '+file.name)}catch(err){setStatus('IMPORT ERROR · '+err.message)}};reader.readAsText(file)}
 panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.team){selectTeam(b.dataset.team);return}switch(b.dataset.action){case'clear':stopPreview();active().path=[];normalize(active());savePack();drawCanvas();setStatus('PATH CLEARED');break;case'preview':startPreview();break;case'stop':stopPreview();setStatus('PREVIEW STOPPED');break;case'export':exportPack();break;case'import':fileInput.click();break;case'reset':stopPreview();packs[selectedTeam].animations[selectedAttack]=clone(defaults[selectedAttack]);syncControls();savePack();setStatus('ATTACK RESET');break}});
 fileInput.addEventListener('change',()=>{importPack(fileInput.files&&fileInput.files[0]);fileInput.value=''});
 panel.querySelector('.ae-close').addEventListener('click',()=>{stopPreview();panel.classList.remove('open')});
 const settingsMenu=document.querySelector('.settings-menu');let settingsButton=null;
 if(settingsMenu){settingsButton=document.createElement('button');settingsButton.type='button';settingsButton.className='settings-anim-edit';settingsButton.textContent='ANIMEDIT · KNIFE ATTACKS';settingsMenu.appendChild(settingsButton);settingsButton.addEventListener('click',()=>{settingsMenu.hidden=true;panel.classList.add('open');if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();resizeCanvas();syncControls()})}
 panel.querySelectorAll('[data-team]').forEach(b=>b.addEventListener('click',()=>selectTeam(b.dataset.team)));
 ['CT','TT'].forEach(team=>attacks.forEach(([id])=>normalize(packs[team].animations[id])));
 window.addEventListener('resize',resizeCanvas);syncControls();
 function findPack(team){const files=window.ProjectZeroFiles;if(!files)return null;for(const [path,file] of files)if(path==='Content/Animations/Knife/AnimPackDefault'+team+'.json'||path.endsWith('/Content/Animations/Knife/AnimPackDefault'+team+'.json'))return file;return null}
 ['CT','TT'].forEach(team=>{const file=findPack(team);if(file)file.text().then(text=>{try{const data=JSON.parse(text);if(data.format==='PROJECT_ZERO_ANIMATION_PACK'&&data.team===team&&data.animations){attacks.forEach(([id])=>{if(data.animations[id]){packs[team].animations[id]={...packs[team].animations[id],...data.animations[id]};normalize(packs[team].animations[id])}});try{localStorage.setItem('pz.animpack.'+team.toLowerCase(),JSON.stringify(packs[team]))}catch(e){}if(selectedTeam===team)syncControls()}}catch(e){}})});
 return{update,destroy(){stopPreview();window.removeEventListener('resize',resizeCanvas);panel.remove();style.remove();if(settingsButton)settingsButton.remove()}};
};
})();