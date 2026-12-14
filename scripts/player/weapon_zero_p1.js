(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};
window.ProjectZeroModules.createZeroP1=function(T){
  const gun=new T.Group();
  gun.name='ZERO P1';
  const black=new T.MeshStandardMaterial({color:0x17191b,roughness:.88,metalness:.12});
  const blackEdge=new T.MeshStandardMaterial({color:0x292d30,roughness:.82,metalness:.18});
  const sand=new T.MeshStandardMaterial({color:0xc9a477,roughness:1});
  const sandLight=new T.MeshStandardMaterial({color:0xd9b78c,roughness:1});
  const dark=new T.MeshStandardMaterial({color:0x202326,roughness:.95});
  function box(name,w,h,d,x,y,z,mat,bevel){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    m.name=name;m.position.set(x,y,z);gun.add(m);return m;
  }
  function extruded(name,points,depth,z,mat){
    const s=new T.Shape();
    s.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)s.lineTo(points[i][0],points[i][1]);
    s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,steps:1});
    g.translate(0,0,z);
    const m=new T.Mesh(g,mat);m.name=name;gun.add(m);return m;
  }
  // Sand-coloured lower frame and angular grip, matching the reference silhouette.
  extruded('sand frame',[[-.52,.04],[-.43,.16],[.43,.16],[.49,.02],[.49,-.43],[.38,-.55],[.23,-.52],[.18,-.12],[-.42,-.12]],.22,-.11,sand);
  extruded('grip side',[ [.19,-.12],[.48,-.10],[.49,-.43],[.39,-.56],[.23,-.53],[.18,-.24] ],.235,-.118,sandLight);
  // Dark slide: long, flat-sided and slightly stepped.
  extruded('black slide',[[-.57,.14],[-.53,.32],[-.43,.38],[.43,.38],[.53,.28],[.52,.12],[-.50,.02]],.255,-.127,black);
  box('rear slide top detail',.17,.045,.27,.29,.385,0,blackEdge);
  box('front slide top detail',.13,.035,.27,-.32,.385,0,blackEdge);
  // Front muzzle ring and recessed dark opening.
  const ring=new T.Mesh(new T.CylinderGeometry(.105,.105,.035,8),blackEdge);
  ring.name='front muzzle rim';ring.rotation.z=Math.PI/2;ring.position.set(-.575,.205,0);gun.add(ring);
  const bore=new T.Mesh(new T.CylinderGeometry(.064,.064,.039,8),dark);
  bore.name='muzzle recess';bore.rotation.z=Math.PI/2;bore.position.set(-.596,.205,0);gun.add(bore);
  // Low-poly front and rear sights.
  extruded('front sight',[[-.43,.37],[-.39,.46],[-.25,.46],[-.23,.37]],.075,-.037,blackEdge);
  extruded('rear sight',[[.34,.37],[.36,.44],[.48,.44],[.51,.37]],.09,-.045,blackEdge);
  // Trigger guard with a clear open centre.
  const guardShape=new T.Shape();
  guardShape.moveTo(-.12,-.10);guardShape.lineTo(.17,-.10);guardShape.lineTo(.21,-.19);guardShape.lineTo(.12,-.29);guardShape.lineTo(-.10,-.27);guardShape.lineTo(-.18,-.20);guardShape.closePath();
  const hole=new T.Path();hole.moveTo(-.055,-.145);hole.lineTo(.105,-.145);hole.lineTo(.13,-.19);hole.lineTo(.08,-.235);hole.lineTo(-.065,-.225);hole.lineTo(-.105,-.19);hole.closePath();guardShape.holes.push(hole);
  const guard=new T.Mesh(new T.ExtrudeGeometry(guardShape,{depth:.075,bevelEnabled:false}),blackEdge);
  guard.name='trigger guard';guard.position.z=-.0375;gun.add(guard);
  extruded('trigger',[[-.025,-.11],[.025,-.12],[.055,-.22],[.005,-.245],[-.025,-.20]],.055,-.0275,dark);
  // Dark base plate at the heel of the grip.
  extruded('grip heel',[ [.22,-.51],[.39,-.54],[.43,-.58],[.28,-.61],[.20,-.57] ],.24,-.12,black);
  // Subtle grip facets; keep the sand surface mostly clean like the reference.
  for(let i=0;i<3;i++){
    const facet=box('grip facet '+(i+1),.19,.018,.012,.33,-.25-i*.085,.126,sand);
    facet.rotation.z=-.12;
  }
  gun.scale.setScalar(.78);
  gun.position.set(.30,-.27,-.72);
  gun.rotation.set(-.06,.08,-.035);
  return gun;
};
})();