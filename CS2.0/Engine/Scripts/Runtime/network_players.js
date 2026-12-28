(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};

function buildAgent(T,team,name){
 team=team==='CT'?'CT':'TT';
 const root=new T.Group();root.name=name||('AGENT_'+team);
 const mats={};
 const mat=(key,color,roughness=.88)=>mats[key]||(mats[key]=new T.MeshStandardMaterial({color,roughness}));
 const M=team==='CT'?{
  cloth:mat('cloth',0x35485b),cloth2:mat('cloth2',0x28394b),pants:mat('pants',0x303d49),
  vest:mat('vest',0x536779),plate:mat('plate',0x394b5b),pouch:mat('pouch',0x46596a),
  skin:mat('skin',0x9b705b),glove:mat('glove',0x252e36),boot:mat('boot',0x1d252d),
  metal:mat('metal',0x9ba8b2,.55),glass:mat('glass',0x243b4d,.3),patch:mat('patch',0x9ba8ad)
 }:{
  cloth:mat('cloth',0x24272b),cloth2:mat('cloth2',0x34383b),pants:mat('pants',0x292c2f),
  vest:mat('vest',0x554638),plate:mat('plate',0x393a36),pouch:mat('pouch',0x66543e),
  skin:mat('skin',0x9a725d),glove:mat('glove',0x202124),boot:mat('boot',0x242321),
  metal:mat('metal',0x9a9b96,.55),glass:mat('glass',0x181b1e,.35),patch:mat('patch',0x8c806b)
 };
 function box(parent,w,h,d,material,x,y,z,rx=0,ry=0,rz=0){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 }
 function sphere(parent,rx,ry,rz,material,x,y,z,detail=1){
  const o=new T.Mesh(new T.IcosahedronGeometry(1,detail),material);o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 }
 function cylinder(parent,r1,r2,h,material,x,y,z,segments=6,rx=0,rz=0){
  const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,segments),material);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 }

 // Twelve primary body sections: head, torso, two upper arms, two forearms,
 // two thighs, two calves and two feet. Hands are integrated into forearms.
 const torso=new T.Group();torso.position.y=1.08;root.add(torso);
 box(torso,.47,.62,.27,M.cloth,0,0,0);
 box(torso,.51,.39,.30,M.vest,0,.045,-.018);
 box(torso,.37,.31,.035,M.plate,0,.06,-.178);
 box(torso,.48,.075,.30,M.cloth2,0,-.285,0);
 for(const side of [-1,1]){
  box(torso,.105,.15,.075,M.pouch,side*.155,-.07,-.215);
  box(torso,.105,.15,.075,M.pouch,side*.035,-.07,-.22);
  box(torso,.09,.13,.055,M.cloth2,side*.205,.20,-.01);
 }
 if(team==='CT'){
  // Shoulder protection, radio, helmet, goggles and lower-face mask.
  for(const side of [-1,1]){
   sphere(torso,.125,.12,.15,M.plate,side*.285,.245,0,0);
   box(torso,.11,.08,.08,M.pouch,side*.25,-.12,.16);
  }
  box(torso,.13,.18,.07,M.cloth2,-.18,.16,.17);
  box(torso,.075,.12,.05,M.metal,.18,.15,-.17);
  const head=new T.Group();head.position.set(0,1.58,0);root.add(head);
  sphere(head,.155,.19,.145,M.skin,0,0,0,1);
  sphere(head,.177,.125,.16,M.cloth2,0,.135,.015,1);
  box(head,.34,.045,.30,M.cloth2,0,.205,0);
  box(head,.29,.035,.25,M.cloth,0,.23,.015);
  box(head,.31,.075,.045,M.glass,0,.035,-.135);
  box(head,.125,.052,.025,M.metal,-.075,.035,-.162);
  box(head,.125,.052,.025,M.metal,.075,.035,-.162);
  box(head,.25,.095,.07,M.cloth2,0,-.105,-.095);
  box(head,.14,.065,.035,M.cloth,0,-.055,-.15);
  box(head,.075,.035,.025,M.patch,0,.09,-.17);
 }else{
  // Hood silhouette, face wrap, civilian jacket and diagonal chest rig.
  box(torso,.16,.24,.14,M.cloth2,0,.33,.13);
  box(torso,.09,.32,.08,M.cloth2,-.21,.06,.12,0,0,-.12);
  box(torso,.09,.32,.08,M.cloth2,.21,.06,.12,0,0,.12);
  box(torso,.065,.45,.045,M.pouch,-.12,.04,-.218,0,0,-.38);
  box(torso,.065,.45,.045,M.pouch,.12,.04,-.218,0,0,.38);
  box(torso,.08,.12,.055,M.patch,0,.20,-.222);
  const head=new T.Group();head.position.set(0,1.58,0);root.add(head);
  sphere(head,.145,.18,.135,M.skin,0,0,0,1);
  // Raised hood surrounds the head without hiding the face.
  box(head,.34,.32,.25,M.cloth2,0,.055,.085);
  box(head,.30,.075,.24,M.cloth,0,.19,.075);
  box(head,.28,.09,.065,M.glass,0,-.075,-.12);
  box(head,.29,.075,.075,M.cloth2,0,-.14,-.095);
  box(head,.16,.055,.04,M.cloth,0,-.015,-.15);
  box(head,.09,.025,.02,M.patch,0,.015,-.17);
 }
 // Arms with shoulder and elbow pivots.
 const limbs=[];
 for(const side of [-1,1]){
  const shoulder=new T.Group();shoulder.position.set(side*.30,1.34,0);root.add(shoulder);
  box(shoulder,.19,.38,.20,M.cloth,0,-.18,0,0,0,side*.05);
  if(team==='CT')sphere(shoulder,.115,.10,.13,M.plate,0,-.035,0,0);
  const elbow=new T.Group();elbow.position.set(0,-.36,0);shoulder.add(elbow);
  box(elbow,.155,.34,.17,M.cloth2,0,-.16,-.005);
  box(elbow,.145,.105,.16,M.glove,0,-.355,-.02);
  // Gloves form the hand end of each forearm (no separate hand object).
  box(elbow,.14,.10,.16,M.glove,0,-.405,-.045);
  if(team==='TT')box(elbow,.17,.08,.18,M.cloth,0,-.11,.005);
  limbs.push({shoulder,elbow,side});
 }
 // Leg pivots and boots.
 for(const side of [-1,1]){
  const hip=new T.Group();hip.position.set(side*.14,.79,0);root.add(hip);
  box(hip,.205,.43,.22,M.pants,0,-.21,0);
  if(team==='CT')box(hip,.22,.13,.055,M.plate,0,-.12,-.125);
  else box(hip,.22,.09,.055,M.cloth2,0,-.12,-.13);
  const knee=new T.Group();knee.position.set(0,-.42,0);hip.add(knee);
  box(knee,.18,.39,.19,M.pants,0,-.19,0);
  if(team==='CT')box(knee,.19,.13,.055,M.plate,0,-.07,-.11);
  box(knee,.205,.13,.34,M.boot,0,-.305,-.055);
  if(team==='TT')box(knee,.11,.05,.20,M.cloth2,0,-.36,-.20);
  limbs.push({hip,knee,side,leg:true});
 }
 if(team==='TT'){
  // Sling bag on the back and shoulder strap.
  box(root,.28,.38,.16,M.pouch,0,1.12,.205);
  box(root,.07,.63,.055,M.cloth2,.18,1.28,-.17,0,0,-.30);
  box(root,.12,.09,.18,M.pouch,0,1.31,.30);
 }else{
  // Compact radio pack and shoulder straps.
  box(root,.30,.42,.16,M.plate,0,1.12,.19);
  box(root,.07,.48,.045,M.cloth2,-.17,1.12,-.16,0,0,-.20);
  box(root,.07,.48,.045,M.cloth2,.17,1.12,-.16,0,0,.20);
 }
 return{root,limbs,materials:Object.values(mats)};
}

function disposeAgent(agent,scene){
 if(!agent)return;
 scene.remove(agent.root);
 agent.root.traverse(o=>{if(o.geometry)o.geometry.dispose()});
 agent.materials.forEach(m=>m.dispose());
}

window.ProjectZeroModules.createLocalAvatar=function(T,scene,team){
 const agent=buildAgent(T,team,'LOCAL_TPV_AVATAR'),root=agent.root;scene.add(root);
 let phase=0;
 function update(dt,state){
  if(!state)return;
  root.position.set(Number(state.x)||0,Number(state.y)||0,Number(state.z)||0);
  root.rotation.y=Number(state.yaw)||0;
  phase+=Math.min(dt,.05)*(state.moving?9:2);
  const swing=state.moving?Math.sin(phase)*.48:0,jump=state.jumping?.08:0;
  for(const limb of agent.limbs){
   if(limb.leg){limb.hip.rotation.x=limb.side*swing;limb.knee.rotation.x=Math.max(0,-limb.side*swing)*.65}
   else{limb.shoulder.rotation.x=-limb.side*swing*.7-jump;limb.elbow.rotation.x=Math.max(0,limb.side*swing)*.4}
  }
 }
 function setVisible(value){root.visible=!!value}
 function destroy(){disposeAgent(agent,scene)}
 setVisible(false);
 return{root,update,setVisible,destroy};
};

window.ProjectZeroModules.createNetworkPlayers=function(T,scene){
 const players=new Map();
 function makePlayer(data){
  const agent=buildAgent(T,data.team,'REMOTE_PLAYER_'+data.id),root=agent.root;scene.add(root);
  return{agent,root,target:{x:0,y:0,z:0,yaw:0,pitch:0,moving:false,jumping:false},phase:0,attackUntil:0};
 }
 function addPlayer(data){
  if(!data||!data.id||players.has(data.id))return;
  const p=makePlayer(data),s=data.state||{};
  p.root.position.set(Number(s.x)||0,Number(s.y)||0,Number(s.z)||0);p.root.rotation.y=Number(s.yaw)||0;
  Object.assign(p.target,s);players.set(data.id,p);
 }
 function setState(id,state){const p=players.get(id);if(p&&state)Object.assign(p.target,state)}
 function playAction(id,action){
  const p=players.get(id);
  if(p&&['light_slash','light_backstab','heavy_slash','heavy_backstab'].includes(action))p.attackUntil=performance.now()+440;
 }
 function removePlayer(id){const p=players.get(id);if(!p)return;disposeAgent(p.agent,scene);players.delete(id)}
 function update(dt){
  const now=performance.now();
  for(const p of players.values()){
   const t=p.target,r=p.root,k=1-Math.exp(-Math.min(dt,.05)*14);
   r.position.x+=(t.x-r.position.x)*k;r.position.y+=(t.y-r.position.y)*k;r.position.z+=(t.z-r.position.z)*k;
   const dy=((((t.yaw||0)-r.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI);r.rotation.y+=dy*k;
   p.phase+=Math.min(dt,.05)*(t.moving?9:2);
   const swing=t.moving?Math.sin(p.phase)*.48:0,jump=t.jumping?.08:0;
   const attack=now<p.attackUntil?Math.sin((1-(p.attackUntil-now)/440)*Math.PI)*.65:0;
   for(const limb of p.agent.limbs){
    if(limb.leg){limb.hip.rotation.x=limb.side*swing;limb.knee.rotation.x=Math.max(0,-limb.side*swing)*.65}
    else{limb.shoulder.rotation.x=-limb.side*swing*.7-jump+(limb.side>0?-attack:0);limb.elbow.rotation.x=Math.max(0,limb.side*swing)*.4+attack*.35}
   }
  }
 }
 function destroy(){for(const id of Array.from(players.keys()))removePlayer(id)}
 return{addPlayer,setState,playAction,removePlayer,update,destroy};
};
})();