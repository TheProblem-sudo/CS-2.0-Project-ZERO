(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};
window.ProjectZeroModules.createNetworkPlayers=function(T,scene){
 const players=new Map();
 function block(w,h,d,color){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.82}));m.castShadow=true;m.receiveShadow=true;return m}
 function makePlayer(data){
  const root=new T.Group();root.name='REMOTE_PLAYER_'+data.id;scene.add(root);const armsRoot=new T.Group();root.add(armsRoot);
  const arms=[],sleeveColor=data.team==='CT'?0x394b60:0x554237;
  for(const side of [-1,1]){
   const pivot=new T.Group();pivot.position.set(side*.29,1.42,-.22);armsRoot.add(pivot);
   const sleeve=block(.19,.42,.18,sleeveColor);sleeve.position.set(0,-.19,0);pivot.add(sleeve);
   const wrist=block(.16,.14,.16,0xb98568);wrist.position.set(0,-.43,-.015);pivot.add(wrist);
   const palm=block(.19,.2,.13,0xc28e70);palm.position.set(0,-.54,-.055);pivot.add(palm);
   arms.push({pivot,side});
  }
  const knife=new T.Group();knife.position.set(.13,-.46,-.19);knife.rotation.x=-.12;armsRoot.add(knife);
  const handle=block(.075,.25,.07,0x292d32);handle.position.y=-.09;knife.add(handle);
  const blade=block(.055,.37,.025,0xbfc8d0);blade.position.set(0,.22,-.005);blade.rotation.x=-.12;knife.add(blade);
  return{root,armsRoot,arms,knife,target:{x:0,y:0,z:0,yaw:0,pitch:0,moving:false,jumping:false},phase:Math.random()*6.28,attackUntil:0};
 }
 function addPlayer(data){if(!data||!data.id||players.has(data.id))return;const p=makePlayer(data);const s=data.state||{};p.root.position.set(s.x||0,s.y||0,s.z||0);p.root.rotation.y=s.yaw||0;Object.assign(p.target,s);players.set(data.id,p)}
 function setState(id,state){const p=players.get(id);if(p&&state)Object.assign(p.target,state)}
 function playAction(id,action){const p=players.get(id);if(p&&['light_slash','light_backstab','heavy_slash','heavy_backstab'].includes(action))p.attackUntil=performance.now()+440}
 function removePlayer(id){const p=players.get(id);if(!p)return;scene.remove(p.root);p.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});players.delete(id)}
 function update(dt){const now=performance.now();for(const p of players.values()){const t=p.target,r=p.root,k=1-Math.exp(-Math.min(dt,.05)*14);p.armsRoot.rotation.x=t.pitch||0;r.position.x+=(t.x-r.position.x)*k;r.position.y+=(t.y-r.position.y)*k;r.position.z+=(t.z-r.position.z)*k;const dy=((t.yaw-r.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;r.rotation.y+=dy*k;p.phase+=dt*(t.moving?9:2);const sway=t.moving?Math.sin(p.phase)*.055:0,jump=t.jumping?.09:0,attack=now<p.attackUntil?Math.sin((1-(p.attackUntil-now)/440)*Math.PI)*.72:0;for(const arm of p.arms){arm.pivot.rotation.x=sway-jump+(arm.side>0?-attack:0);arm.pivot.rotation.z=arm.side*(.08+(t.moving?Math.abs(sway)*.5:0));arm.pivot.position.y=1.42+jump*.35}p.knife.rotation.x=-.12-attack*1.1;p.knife.rotation.z=attack?-.45:0}}
 function destroy(){for(const id of Array.from(players.keys()))removePlayer(id)}
 return{addPlayer,setState,playAction,removePlayer,update,destroy};
};
})();