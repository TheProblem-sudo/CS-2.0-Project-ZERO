(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};
window.ProjectZeroModules.createViewmodel=function(T,camera,canvas){
  const root=new T.Group();
  root.name='PROJECT_ZERO_TT_DEFAULT_KNIFE_FPV';
  camera.add(root);
  const defaults={x:.38,y:-.38,z:-.78,rx:0,ry:0,rz:-.18,scale:.42};
  let saved={...defaults};
  try{const raw=localStorage.getItem('pz.viewmodel.default_knife');if(raw)saved={...saved,...JSON.parse(raw)}}catch(e){}
  function apply(){root.position.set(saved.x,saved.y,saved.z);root.rotation.set(saved.rx,saved.ry,saved.rz);root.scale.setScalar(saved.scale)}
  apply();
  function findFile(path){
    const files=window.ProjectZeroFiles;if(!files)return null;
    if(files.get(path))return files.get(path);
    const matches=Array.from(files.entries()).filter(([name])=>name===path||name.endsWith('/'+path));
    if(matches.length>1)throw new Error('Duplicate weapon asset path: '+path);
    return matches.length?matches[0][1]:null;
  }
  function parseMtl(text){
    const materials={};let current=null;
    for(const raw of text.split(/\r?\n/)){const line=raw.trim();if(!line||line[0]==='#')continue;const p=line.split(/\s+/);
      if(p[0]==='newmtl'){current=p[1];materials[current]={color:0xffffff,roughness:.55};}
      else if(current&&p[0]==='Kd'){materials[current].color=new T.Color(Number(p[1]),Number(p[2]),Number(p[3]));}
      else if(current&&p[0]==='Ns'){materials[current].roughness=Math.max(.12,Math.min(.9,1-Number(p[1])/1000));}
    }
    return materials;
  }
  function parseObj(text,mtl){
    const vertices=[null],groups=new Map();let material='default';
    function group(){if(!groups.has(material))groups.set(material,[]);return groups.get(material)}
    for(const raw of text.split(/\r?\n/)){const line=raw.trim();if(!line||line[0]==='#')continue;const p=line.split(/\s+/);
      if(p[0]==='v')vertices.push([Number(p[1]),Number(p[2]),Number(p[3])]);
      else if(p[0]==='usemtl')material=p[1]||'default';
      else if(p[0]==='f'){
        const ids=p.slice(1).map(token=>{const n=parseInt(token.split('/')[0],10);return n<0?vertices.length+n:n;});
        for(let i=1;i<ids.length-1;i++)for(const id of [ids[0],ids[i],ids[i+1]]){const v=vertices[id];if(v)group().push(v[0],v[1],v[2]);}
      }
    }
    const result=new T.Group();
    for(const [name,positions] of groups){
      if(!positions.length)continue;
      const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.computeVertexNormals();
      const source=mtl[name]||{color:0x9ca3aa,roughness:.55};
      const metallic=/steel|edge|guard|pommel|pin/i.test(name);
      const mat=new T.MeshStandardMaterial({color:source.color,roughness:source.roughness??.55,metalness:metallic?.62:.08,side:T.DoubleSide});
      const mesh=new T.Mesh(geometry,mat);mesh.castShadow=true;mesh.receiveShadow=true;result.add(mesh);
    }
    return result;
  }
  const base='Content/Weapons/Melee/Default Knife/Models/v_model/';
  const objFile=findFile(base+'TT_Default_Knife.obj'),mtlFile=findFile(base+'TT_Default_Knife.mtl');
  if(!objFile||!mtlFile)throw new Error('TT knife FPV files missing. Check Content/Weapons/Melee/Default Knife/Models/v_model/.');
  let editing=false,drag=null;
  const panel=document.createElement('section');panel.className='viewmodel-editor';panel.hidden=true;
  panel.innerHTML='<div class="viewmodel-editor-head"><strong>VIEWMODEL POSITION</strong><button type="button" data-action="close" aria-label="Close editor">×</button></div><p>DRAG THE KNIFE TO MOVE IT · O TO TOGGLE</p><div class="viewmodel-editor-grid"><button type="button" data-axis="x" data-step="-1">X −</button><button type="button" data-axis="x" data-step="1">X +</button><button type="button" data-axis="y" data-step="1">Y +</button><button type="button" data-axis="y" data-step="-1">Y −</button><button type="button" data-axis="z" data-step="1">Z +</button><button type="button" data-axis="z" data-step="-1">Z −</button></div><div class="viewmodel-editor-actions"><button type="button" data-action="reset">RESET</button><button type="button" data-action="save">SAVE</button></div><small class="viewmodel-editor-values"></small>';
  document.body.appendChild(panel);
  const settingsMenu=document.querySelector('.settings-menu');
  if(settingsMenu){const edit=document.createElement('button');edit.type='button';edit.className='settings-edit-position';edit.textContent='EDIT POSITION (O)';settingsMenu.appendChild(edit);edit.addEventListener('click',()=>toggleEditing());}
  function updateReadout(){panel.querySelector('.viewmodel-editor-values').textContent='X '+saved.x.toFixed(2)+' · Y '+saved.y.toFixed(2)+' · Z '+saved.z.toFixed(2)}
  function toggleEditing(force){
    editing=typeof force==='boolean'?force:!editing;panel.hidden=!editing;document.body.classList.toggle('viewmodel-editing',editing);
    if(editing&&document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();
    updateReadout();
  }
  window.ProjectZeroViewmodel={isEditing:()=>editing,toggle:toggleEditing};
  window.addEventListener('keydown',e=>{if(e.code==='KeyO'&&!e.repeat){e.preventDefault();toggleEditing()}});
  panel.addEventListener('click',e=>{
    const button=e.target.closest('button');if(!button)return;const action=button.dataset.action;
    if(action==='close'){toggleEditing(false);return}
    if(action==='reset'){saved={...defaults};apply();updateReadout();return}
    if(action==='save'){try{localStorage.setItem('pz.viewmodel.default_knife',JSON.stringify(saved));button.textContent='SAVED';setTimeout(()=>button.textContent='SAVE',900)}catch(err){button.textContent='ERROR'}return}
    const axis=button.dataset.axis,step=Number(button.dataset.step)*.025;if(axis&&Number.isFinite(step)){saved[axis]+=step;apply();updateReadout()}
  });
  canvas.addEventListener('pointerdown',e=>{if(!editing)return;e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!editing||!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;saved.x+=dx*.0025;saved.y-=dy*.0025;apply();updateReadout()});
  function endDrag(e){if(drag&&drag.id===e.pointerId)drag=null}
  canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
  Promise.all([objFile.text(),mtlFile.text()]).then(([objText,mtlText])=>{root.add(parseObj(objText,parseMtl(mtlText)));apply()}).catch(error=>{console.error(error);const note=document.createElement('div');note.className='viewmodel-load-error';note.textContent='KNIFE LOAD ERROR: '+error.message;document.body.appendChild(note)});
  return{update:function(){}};
};
})();