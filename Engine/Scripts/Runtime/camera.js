(function(){
'use strict';
window.ProjectZeroModules=window.ProjectZeroModules||{};
window.ProjectZeroModules.createCamera=function(T,host){
  const camera=new T.PerspectiveCamera(75,1,.05,180);
  const player={x:0,y:0,z:0};
  const WORLD_SCALE=300/7.4;
  const eyeHeight=1.65,bounds=22.7,gravity=18.5,jumpSpeed=5.45;
  // CS-style movement tuning. World units are scaled to the game's speed HUD.
  const maxGroundSpeed=7.4,maxBhopSpeed=9.25;
  const groundAccel=5.5,airAccel=12.5,friction=5.2,stopSpeed=80/WORLD_SCALE;
  const airWishSpeed=46/WORLD_SCALE;
  const velocity={x:0,y:0,z:0},input={forward:0,right:0,jump:false};
  let yaw=0,pitch=0,grounded=true,jumpBuffer=0;
  const jumpBufferTime=.10;
  function update(){
    pitch=Math.max(-1.35,Math.min(1.35,pitch));
    camera.position.set(player.x,player.y+eyeHeight,player.z);
    camera.rotation.order='YXZ';
    camera.rotation.set(pitch,yaw,0);
  }
  function resize(renderer){
    const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  }
  function rotate(rawX,rawY){
    const radiansPerPixel=.0022;
    yaw-=rawX*radiansPerPixel;pitch-=rawY*radiansPerPixel;update();
  }
  function setMovement(forward,right,jump){
    input.forward=Math.max(-1,Math.min(1,forward));
    input.right=Math.max(-1,Math.min(1,right));
    if(jump!==undefined){
      // Holding jump keeps a short buffer active, allowing easier consecutive bhops.
      if(jump)jumpBuffer=jumpBufferTime;
      input.jump=jump;
    }
  }
  function accelerate(wx,wz,wishSpeed,accel,dt){
    const current=velocity.x*wx+velocity.z*wz;
    const add=wishSpeed-current;
    if(add<=0)return;
    const amount=Math.min(add,accel*wishSpeed*dt);
    velocity.x+=wx*amount;velocity.z+=wz*amount;
  }
  function applyGroundFriction(dt){
    const speed=Math.hypot(velocity.x,velocity.z);
    if(speed<.001){velocity.x=0;velocity.z=0;return}
    const control=Math.max(speed,stopSpeed);
    const next=Math.max(speed-control*friction*dt,0);
    const scale=next/speed;
    velocity.x*=scale;velocity.z*=scale;
  }
  function clampHorizontal(max){
    const speed=Math.hypot(velocity.x,velocity.z);
    if(speed>max){const scale=max/speed;velocity.x*=scale;velocity.z*=scale}
  }
  function getSpeedUnits(){return Math.hypot(velocity.x,velocity.z)*WORLD_SCALE}
  function getNetworkState(){return{x:player.x,y:player.y,z:player.z,yaw,pitch,moving:Math.hypot(velocity.x,velocity.z)>.12,jumping:!grounded}}
  function move(delta){
    const dt=Math.min(Math.max(delta,0),.05);
    if(dt===0)return;
    jumpBuffer=Math.max(0,jumpBuffer-dt);
    let f=input.forward,r=input.right;
    const inputLength=Math.hypot(f,r);
    if(inputLength>1){f/=inputLength;r/=inputLength}
    // WASD/joystick movement is always relative to the camera's yaw.
    let wx=-Math.sin(yaw)*f+Math.cos(yaw)*r;
    let wz=-Math.cos(yaw)*f-Math.sin(yaw)*r;
    const wishMagnitude=Math.min(1,Math.hypot(wx,wz));
    if(wishMagnitude>0){wx/=wishMagnitude;wz/=wishMagnitude}
    const wishSpeed=maxGroundSpeed*wishMagnitude;

    if(grounded){
      if(wishMagnitude===0)applyGroundFriction(dt);
      else applyGroundFriction(dt);
      if(jumpBuffer>0){
        velocity.y=jumpSpeed;grounded=false;jumpBuffer=0;
      }
    }
    if(wishMagnitude>0){
      if(grounded)accelerate(wx,wz,wishSpeed,groundAccel,dt);
      else accelerate(wx,wz,Math.min(wishSpeed,airWishSpeed),airAccel,dt);
    }
    clampHorizontal(grounded?maxGroundSpeed:maxBhopSpeed);

    if(!grounded){
      velocity.y-=gravity*dt;
      player.y+=velocity.y*dt;
      if(player.y<=0){player.y=0;velocity.y=0;grounded=true}
    }
    player.x+=velocity.x*dt;player.z+=velocity.z*dt;
    if(player.x>bounds){player.x=bounds;velocity.x=Math.min(0,velocity.x)}
    if(player.x< -bounds){player.x=-bounds;velocity.x=Math.max(0,velocity.x)}
    if(player.z>bounds){player.z=bounds;velocity.z=Math.min(0,velocity.z)}
    if(player.z< -bounds){player.z=-bounds;velocity.z=Math.max(0,velocity.z)}
    update();
  }
  function reset(){
    player.x=0;player.y=0;player.z=0;
    velocity.x=velocity.y=velocity.z=0;grounded=true;yaw=0;pitch=0;
    input.jump=false;jumpBuffer=0;update();
  }
  update();
  return{camera,resize,rotate,setMovement,move,reset,getSpeedUnits,getNetworkState};
};
})();