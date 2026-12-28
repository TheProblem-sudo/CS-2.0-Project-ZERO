(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};

function buildAgent(T,team,name){
 team=team==='CT'?'CT':'TT';
 const root=new T.Group();root.name=name||('AGENT_'+team);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.9});const shadowMaterial=new T.MeshDepthMaterial();
 const M=team==='CT'?{shirt:mat(0x40536d),shirt2:mat(0x34445b),pants:mat(0x303d50),skin:mat(0xc08d76),boots:mat(0x202a39),detail:mat(0x65768a),headwear:mat(0x28394d),blade:mat(0xaeb8c2),knifeGuard:mat(0x343a42),knifeGrip:mat(0x292f37)}:{shirt:mat(0x45483d),shirt2:mat(0x34372f),pants:mat(0x34352e),skin:mat(0xc08d76),boots:mat(0x252721),detail:mat(0x66614b),headwear:mat(0x292c27),blade:mat(0xaeb8c2),knifeGuard:mat(0x343a42),knifeGrip:mat(0x292f37)};
 function block(parent,w,h,d,material,x,y,z){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;mesh.customDepthMaterial=shadowMaterial;parent.add(mesh);return mesh}
 const isCT=team==='CT',shoulderWidth=isCT?.34:.31,torsoWidth=isCT?.50:.46;
 const torso=new T.Group();torso.position.y=1.10;root.add(torso);
 block(torso,torsoWidth,.62,.27,M.shirt,0,0,0);
 block(torso,torsoWidth*.88,.25,.018,M.shirt2,0,.06,-.145);
 if(isCT)block(torso,torsoWidth*.78,.12,.025,M.detail,0,.12,-.16);
 else block(torso,.22,.10,.025,M.detail,0,-.17,-.16);
 const head=new T.Group();head.position.set(0,1.58,0);root.add(head);
 block(head,.31,.34,.29,M.skin,0,0,0);
 if(isCT)block(head,.34,.09,.32,M.headwear,0,.19,0);
 else{block(head,.35,.37,.31,M.headwear,0,.015,.045);block(head,.27,.25,.025,M.skin,0,-.045,-.125)}
 const limbs=[],editable={};let knifeModelRoot=null;
 for(const side of [-1,1]){
  const label=side>0?'right':'left';
  const shoulder=new T.Group();shoulder.position.set(side*shoulderWidth,1.34,0);root.add(shoulder);shoulder.userData.basePosition=shoulder.position.clone();
  block(shoulder,.19,.39,.22,M.shirt,0,-.18,0);
  const elbow=new T.Group();elbow.position.set(0,-.36,0);shoulder.add(elbow);elbow.userData.basePosition=elbow.position.clone();
  block(elbow,.17,.34,.20,M.shirt2,0,-.16,0);
  const hand=new T.Group();hand.position.set(0,-.36,0);elbow.add(hand);hand.userData.basePosition=hand.position.clone();
  block(hand,.17,.12,.20,M.skin,0,-.025,-.005);
  editable[label+'UpperArm']=shoulder;editable[label+'Forearm']=elbow;editable[label+'Hand']=hand;
  if(side>0){
   const knife=new T.Group();knife.name='TPV_KNIFE';knife.position.set(.025,-.025,-.115);hand.add(knife);knife.userData.basePosition=knife.position.clone();knifeModelRoot=knife;
   block(knife,.045,.28,.035,M.blade,0,.155,-.012);
   block(knife,.12,.035,.05,M.knifeGuard,0,.012,0);
   block(knife,.055,.12,.045,M.knifeGrip,0,-.065,0);
   editable.knife=knife;
  }
  limbs.push({shoulder,elbow,hand,side});
 }
 for(const side of [-1,1]){
  const hip=new T.Group();hip.position.set(side*.14,.79,0);root.add(hip);
  block(hip,.205,.43,.22,M.pants,0,-.21,0);
  const knee=new T.Group();knee.position.set(0,-.42,0);hip.add(knee);
  block(knee,.19,.39,.20,M.pants,0,-.19,0);
  block(knee,.21,.13,.31,M.boot,0,-.305,-.045);
  limbs.push({hip,knee,side,leg:true});
 }
 const result={root,limbs,editable,materials:Object.values(M),legMaterials:[M.pants,M.boots],shadowMaterial,team};
 function findAsset(path){const files=window.ProjectZeroFiles;if(!files)return null;if(files.get(path))return files.get(path);const matches=Array.from(files.entries()).filter(([name])=>name===path||name.endsWith('/'+path));return matches.length?matches[0][1]:null}
 function parseKnifeMtl(text){const materials={};let current=null;for(const raw of text.split(/\r?\n/)){const line=raw.trim();if(!line||line[0]==='#')continue;const p=line.split(/\s+/);if(p[0]==='newmtl'){current=p[1];materials[current]={color:0xffffff,roughness:.55}}else if(current&&p[0]==='Kd')materials[current].color=new T.Color(Number(p[1]),Number(p[2]),Number(p[3]));else if(current&&p[0]==='Ns')materials[current].roughness=Math.max(.12,Math.min(.9,1-Number(p[1])/1000))}return materials}
 function parseKnifeObj(text,mtl){const vertices=[null],groups=new Map();let material='default';function group(){if(!groups.has(material))groups.set(material,[]);return groups.get(material)}for(const raw of text.split(/\r?\n/)){const line=raw.trim();if(!line||line[0]==='#')continue;const p=line.split(/\s+/);if(p[0]==='v')vertices.push([+p[1],+p[2],+p[3]]);else if(p[0]==='usemtl')material=p[1]||'default';else if(p[0]==='f'){const ids=p.slice(1).map(token=>{const n=parseInt(token.split('/')[0],10);return n<0?vertices.length+n:n});for(let i=1;i<ids.length-1;i++)for(const id of [ids[0],ids[i],ids[i+1]]){const v=vertices[id];if(v)group().push(...v)}}}const result=new T.Group(),used=[];for(const [name,positions] of groups){if(!positions.length)continue;const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.computeVertexNormals();const source=mtl[name]||{color:0x9ca3aa,roughness:.55};const metallic=/steel|edge|blade/i.test(name);const mat=new T.MeshStandardMaterial({color:source.color,roughness:source.roughness??.55,metalness:metallic?.62:.08,side:T.DoubleSide});const mesh=new T.Mesh(geometry,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.customDepthMaterial=shadowMaterial;result.add(mesh);used.push(mat)}return{group:result,materials:used}}
 if(knifeModelRoot){const base='Content/Weapons/Melee/Default Knife/'+team+'/Models/p_model/',obj=findAsset(base+team+'_Default_Knife.obj'),mtl=findAsset(base+team+'_Default_Knife.mtl');if(obj&&mtl)Promise.all([obj.text(),mtl.text()]).then(([objText,mtlText])=>{if(!knifeModelRoot.parent||!knifeModelRoot.parent.parent||!knifeModelRoot.parent.parent.parent||!knifeModelRoot.parent.parent.parent.parent||!knifeModelRoot.parent.parent.parent.parent.parent)return;knifeModelRoot.children.forEach(child=>{if(child.geometry)child.geometry.dispose()});knifeModelRoot.clear();const parsed=parseKnifeObj(objText,parseKnifeMtl(mtlText));parsed.group.scale.set(.32,.32,.32);knifeModelRoot.add(parsed.group);result.materials.push(...parsed.materials)}).catch(error=>console.warn('TPV knife model load failed:',error))}
 return result;
}
function disposeAgent(agent,scene){
 if(!agent)return;
 scene.remove(agent.root);
 agent.root.traverse(o=>{if(o.geometry)o.geometry.dispose()});
 agent.materials.forEach(m=>m.dispose());if(agent.shadowMaterial)agent.shadowMaterial.dispose();
}

window.ProjectZeroModules.createLocalAvatar=function(T,scene,team){
 let agent=buildAgent(T,team,'LOCAL_TPV_AVATAR');const root=agent.root;scene.add(root);
 let phase=0,currentSettings={};
 function applySettings(settings){
  currentSettings=settings&&typeof settings==='object'?settings:{};
  for(const [key,group] of Object.entries(agent.editable)){
   const v=currentSettings[key]||{},p=v.position||{},r=v.rotation||{},sc=v.scale||{},base=group.userData.basePosition||new T.Vector3();
   group.position.set(base.x+(Number(p.x)||0),base.y+(Number(p.y)||0),base.z+(Number(p.z)||0));
   group.rotation.set(Number(r.x)||0,Number(r.y)||0,Number(r.z)||0);
   group.scale.set(Number(sc.x)||1,Number(sc.y)||1,Number(sc.z)||1);
  }
 }
 function update(dt,state){
  if(!state)return;
  root.position.set(Number(state.x)||0,Number(state.y)||0,Number(state.z)||0);
  root.rotation.y=Number(state.yaw)||0;
  phase+=Math.min(dt,.05)*(state.moving?9:2);
  const swing=state.moving?Math.sin(phase)*(team==='CT'?.42:.52):0,jump=state.jumping?.08:0;
  for(const limb of agent.limbs){
   if(limb.leg){limb.hip.rotation.x=limb.side*swing;limb.knee.rotation.x=Math.max(0,-limb.side*swing)*.65}
   else{const label=limb.side>0?'right':'left';limb.shoulder.rotation.x=(Number((currentSettings[label+'UpperArm']||{}).rotation?.x)||0)-limb.side*swing*.7-jump;limb.elbow.rotation.x=(Number((currentSettings[label+'Forearm']||{}).rotation?.x)||0)+Math.max(0,limb.side*swing)*.4}
  }
 }
 function setVisible(value){root.visible=true;const renderBody=!!value;for(const material of agent.materials){if(material){const show=renderBody||agent.legMaterials.includes(material);material.colorWrite=show;material.depthWrite=show}}}
 function destroy(){disposeAgent(agent,scene)}
 function getEditableObjects(){return agent.editable}
 function setTeam(nextTeam){
  nextTeam=nextTeam==='CT'?'CT':'TT';if(nextTeam===team)return;
  const next=buildAgent(T,nextTeam,'LOCAL_TPV_AVATAR');
  root.traverse(o=>{if(o.geometry)o.geometry.dispose()});agent.materials.forEach(m=>m.dispose());if(agent.shadowMaterial)agent.shadowMaterial.dispose();
  root.clear();
  while(next.root.children.length){const child=next.root.children[0];next.root.remove(child);root.add(child)}
  agent=next;agent.root=root;team=nextTeam;applySettings(currentSettings);
 }
 setVisible(false);
 return{root,update,setVisible,destroy,applySettings,getEditableObjects,setTeam};
};

window.ProjectZeroModules.createNetworkPlayers=function(T,scene){
 const players=new Map();
 function applyAgentSettings(agent,settings){
  if(!agent||!agent.editable)return;
  for(const [key,group] of Object.entries(agent.editable)){
   const v=settings&&settings[key]||{},p=v.position||{},r=v.rotation||{},sc=v.scale||{},base=group.userData.basePosition||new T.Vector3();
   group.position.set(base.x+(Number(p.x)||0),base.y+(Number(p.y)||0),base.z+(Number(p.z)||0));
   group.rotation.set(Number(r.x)||0,Number(r.y)||0,Number(r.z)||0);
   group.scale.set(Number(sc.x)||1,Number(sc.y)||1,Number(sc.z)||1);
  }
 }
 function makePlayer(data){
  const agent=buildAgent(T,data.team,'REMOTE_PLAYER_'+data.id),root=agent.root;scene.add(root);
  const player={agent,root,target:{x:0,y:0,z:0,yaw:0,pitch:0,moving:false,jumping:false},phase:0,attackUntil:0,tpvSettings:data.tpvSettings||{}};applyAgentSettings(agent,player.tpvSettings);return player;
 }
 function addPlayer(data){
  if(!data||!data.id||players.has(data.id))return;
  const p=makePlayer(data),s=data.state||{};
  p.root.position.set(Number(s.x)||0,Number(s.y)||0,Number(s.z)||0);p.root.rotation.y=Number(s.yaw)||0;
  Object.assign(p.target,s);players.set(data.id,p);
 }
 function setState(id,state){const p=players.get(id);if(p&&state)Object.assign(p.target,state)}
 function setTpvSettings(id,settings){const p=players.get(id);if(p){p.tpvSettings=settings||{};applyAgentSettings(p.agent,p.tpvSettings)}}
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
   const swing=t.moving?Math.sin(p.phase)*(p.agent.team==='CT'?.42:.52):0,jump=t.jumping?.08:0;
   const attack=now<p.attackUntil?Math.sin((1-(p.attackUntil-now)/440)*Math.PI)*.65:0;
   for(const limb of p.agent.limbs){
    if(limb.leg){limb.hip.rotation.x=limb.side*swing;limb.knee.rotation.x=Math.max(0,-limb.side*swing)*.65}
    else{const label=limb.side>0?'right':'left';limb.shoulder.rotation.x=(Number((p.tpvSettings[label+'UpperArm']||{}).rotation?.x)||0)-limb.side*swing*.7-jump+(limb.side>0?-attack:0);limb.elbow.rotation.x=(Number((p.tpvSettings[label+'Forearm']||{}).rotation?.x)||0)+Math.max(0,limb.side*swing)*.4+attack*.35}
   }
  }
 }
 function destroy(){for(const id of Array.from(players.keys()))removePlayer(id)}
 return{addPlayer,setState,setTpvSettings,playAction,removePlayer,update,destroy};
};
})();