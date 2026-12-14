(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};
window.ProjectZeroModules.createViewmodelEditor=function(T,weapon){
  const key='project-zero-zero-p1-viewmodel-v1';
  const initial={position:weapon.position.toArray(),rotation:weapon.rotation.toArray().slice(0,3),scale:weapon.scale.toArray()};
  let saved=null;
  try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
  function apply(v){
    if(!v)return;
    if(Array.isArray(v.position)&&v.position.length===3)weapon.position.fromArray(v.position);
    if(Array.isArray(v.rotation)&&v.rotation.length>=3)weapon.rotation.set(v.rotation[0],v.rotation[1],v.rotation[2]);
    if(Array.isArray(v.scale)&&v.scale.length===3)weapon.scale.fromArray(v.scale);
  }
  apply(saved);
  const style=document.createElement('style');
  style.textContent=`
  #pz-vm-editor{position:fixed;z-index:30;right:18px;top:76px;width:min(340px,calc(100vw - 28px));max-height:calc(100vh - 100px);overflow:auto;background:rgba(17,19,24,.97);border:1px solid #444b57;border-radius:8px;padding:14px;color:#f2f3f5;font:12px Arial,sans-serif;box-shadow:0 12px 40px #0009;display:none}
  #pz-vm-editor.open{display:block}#pz-vm-editor *{box-sizing:border-box}
  #pz-vm-editor .vm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  #pz-vm-editor .vm-title{font-weight:900;letter-spacing:1.6px;font-size:13px}
  #pz-vm-editor .vm-sub{color:#9ba3af;font-size:10px;margin-top:4px}
  #pz-vm-editor .vm-close{width:30px;min-height:28px;border:1px solid #454c57;background:#252a32;color:#fff;border-radius:4px}
  #pz-vm-editor .vm-group{border-top:1px solid #343a44;padding-top:10px;margin-top:10px}
  #pz-vm-editor .vm-group h3{margin:0 0 8px;color:#d4a638;font-size:10px;letter-spacing:1.5px}
  #pz-vm-editor .vm-row{display:grid;grid-template-columns:16px 1fr 65px;gap:8px;align-items:center;margin:7px 0}
  #pz-vm-editor .vm-axis{color:#c1c7d0;font-weight:800}
  #pz-vm-editor input[type=range]{width:100%;accent-color:#d4a638}
  #pz-vm-editor input[type=number]{width:65px;min-width:0;background:#252a32;border:1px solid #444b57;border-radius:4px;color:#fff;padding:6px 4px;font-size:11px}
  #pz-vm-editor .vm-actions{display:flex;gap:8px;margin-top:13px}
  #pz-vm-editor .vm-actions button{flex:1;min-height:34px;background:#252a32;border:1px solid #444b57;color:#fff;border-radius:4px;font-size:10px;font-weight:800;letter-spacing:1px}
  #pz-vm-editor .vm-note{color:#8f98a5;font-size:10px;line-height:1.45;margin-top:10px}
  @media(max-width:600px){#pz-vm-editor{right:10px;top:62px}}
  `;
  document.head.appendChild(style);
  const panel=document.createElement('section');
  panel.id='pz-vm-editor';
  panel.innerHTML='<div class="vm-head"><div><div class="vm-title">ZERO P1 · VIEWMODEL</div><div class="vm-sub">LIVE POSITION / ROTATION / SCALE</div></div><button class="vm-close" type="button" aria-label="Close">✕</button></div><div class="vm-controls"></div><div class="vm-actions"><button type="button" data-action="reset">RESET</button><button type="button" data-action="save">SAVE</button></div><div class="vm-note">Press O to open or close. Values are saved locally on this device.</div>';
  document.body.appendChild(panel);
  const controls=panel.querySelector('.vm-controls');
  const definitions=[
    {name:'POSITION · DISTANCE',key:'position',labels:['X','Y','Z'],min:-2,max:2,step:.01},
    {name:'ROTATION · DEGREES',key:'rotation',labels:['X','Y','Z'],min:-180,max:180,step:1,degrees:true},
    {name:'SCALE · SIZE',key:'scale',labels:['X','Y','Z'],min:.1,max:2.5,step:.01}
  ];
  const fields=[];
  definitions.forEach(group=>{
    const section=document.createElement('div');section.className='vm-group';
    const heading=document.createElement('h3');heading.textContent=group.name;section.appendChild(heading);
    group.labels.forEach((axis,i)=>{
      const row=document.createElement('label');row.className='vm-row';
      const label=document.createElement('span');label.className='vm-axis';label.textContent=axis;
      const range=document.createElement('input');range.type='range';range.min=group.min;range.max=group.max;range.step=group.step;
      const number=document.createElement('input');number.type='number';number.min=group.min;number.max=group.max;number.step=group.step;
      row.append(label,range,number);section.appendChild(row);
      const field={group,i,range,number};
      const read=()=>Number(number.value);
      const write=value=>{
        const safe=Math.max(group.min,Math.min(group.max,Number(value)||0));
        range.value=String(safe);number.value=String(safe);
        const current=group.key==='position'?weapon.position:group.key==='scale'?weapon.scale:null;
        if(group.key==='rotation'){
          const r=weapon.rotation.toArray();r[i]=group.degrees?safe*Math.PI/180:safe;weapon.rotation.set(r[0],r[1],r[2]);
        }else current.setComponent(i,safe);
      };
      range.addEventListener('input',()=>write(range.value));
      number.addEventListener('change',()=>write(read()));
      fields.push({group,i,write,field});
    });
    controls.appendChild(section);
  });
  function values(){
    return {position:weapon.position.toArray(),rotation:weapon.rotation.toArray().slice(0,3).map(v=>v*180/Math.PI),scale:weapon.scale.toArray()};
  }
  function refresh(){
    fields.forEach(({group,i,write})=>{
      const v=group.key==='position'?weapon.position.getComponent(i):group.key==='scale'?weapon.scale.getComponent(i):weapon.rotation.toArray()[i]*180/Math.PI;
      const safe=Math.max(group.min,Math.min(group.max,v));
      const field=fields.find(x=>x.group===group&&x.i===i);
      field.field.range.value=String(safe);field.field.number.value=String(Number(safe.toFixed(2)));
    });
  }
  panel.querySelector('.vm-close').addEventListener('click',()=>panel.classList.remove('open'));
  panel.querySelector('[data-action="reset"]').addEventListener('click',()=>{
    weapon.position.fromArray(initial.position);weapon.rotation.set(initial.rotation[0],initial.rotation[1],initial.rotation[2]);weapon.scale.fromArray(initial.scale);refresh();
  });
  panel.querySelector('[data-action="save"]').addEventListener('click',()=>{
    try{localStorage.setItem(key,JSON.stringify({position:weapon.position.toArray(),rotation:weapon.rotation.toArray().slice(0,3),scale:weapon.scale.toArray()}));}catch(e){}
  });
  refresh();
  function toggle(){
    const open=!panel.classList.contains('open');
    panel.classList.toggle('open',open);
    if(open&&document.pointerLockElement)document.exitPointerLock();
  }
  function onKey(event){
    if(event.code!=='KeyO'||event.repeat)return;
    const target=event.target;
    if(target&&(/INPUT|TEXTAREA|SELECT/.test(target.tagName)||target.isContentEditable))return;
    if(document.body.classList.contains('mobile-controls'))return;
    event.preventDefault();toggle();
  }
  window.addEventListener('keydown',onKey);
  return {panel,refresh,destroy(){window.removeEventListener('keydown',onKey);panel.remove();style.remove();}};
};
})();