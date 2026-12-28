'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const HOST = '0.0.0.0';
const PORT = Number(process.env.PZ_PORT || config.port || 8080);
const MIN_PORT = 1024;
const MAX_PORT = 65532;
if (!Number.isInteger(PORT) || PORT < MIN_PORT || PORT > MAX_PORT) {
  console.error('ERROR: Port must be a whole number from 1024 to 65532.');
  console.error('Change the "port" value in Serwer/config.json and try again.');
  process.exit(1);
}
const NAME = String(config.serverName || 'PROJECT ZERO LAN SERVER');
const MIME = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.obj':'text/plain; charset=utf-8','.mtl':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const clients = new Set();
const players = new Map();
let nextPlayerId = 1;
const excluded = new Set(['.git','node_modules','Serwer','.github']);
function safeFile(relative) {
  const clean = path.normalize(String(relative || '').replace(/^[/\\]+/, ''));
  const target = path.resolve(ROOT, clean);
  if (!target.startsWith(ROOT + path.sep) && target !== ROOT) return null;
  if (clean.split(path.sep).some(part => excluded.has(part) || part.startsWith('.'))) return null;
  return target;
}
function listFiles(dir, prefix, output) {
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    if (excluded.has(entry.name) || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    const rel = prefix ? prefix + '/' + entry.name : entry.name;
    if (entry.isDirectory()) listFiles(full, rel, output);
    else if (entry.isFile()) output.push(rel.split(path.sep).join('/'));
  }
}
function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Private-Network':'true','Cache-Control':'no-store','Content-Length':Buffer.byteLength(body)});
  res.end(body);
}
function websocketFrame(data) {
  const payload = Buffer.from(JSON.stringify(data));
  let header;
  if (payload.length < 126) header = Buffer.from([0x81, payload.length]);
  else if (payload.length < 65536) { header = Buffer.alloc(4); header[0]=0x81; header[1]=126; header.writeUInt16BE(payload.length,2); }
  else { header = Buffer.alloc(10); header[0]=0x81; header[1]=127; header.writeBigUInt64BE(BigInt(payload.length),2); }
  return Buffer.concat([header,payload]);
}
function sendTo(client,data){if(client&&!client.destroyed)client.write(websocketFrame(data));}
function broadcast(data,except){const frame=websocketFrame(data);for(const client of clients)if(client!==except&&!client.destroyed)client.write(frame);}
function cleanCameraSettings(input){
  const defaults={FPV:{position:{x:0,y:0,z:0},rotation:{x:0,y:0,z:0},fov:75},TPV:{position:{x:0,y:1,z:4.5},rotation:{x:0,y:0,z:0},fov:75}};
  const result={};
  for(const mode of ['FPV','TPV']){
    const source=input&&input[mode]||{},base=defaults[mode],out={position:{},rotation:{},fov:Number.isFinite(source.fov)?Math.max(45,Math.min(110,source.fov)):base.fov};
    for(const axis of ['x','y','z']){
      const pos=source.position&&source.position[axis],rot=source.rotation&&source.rotation[axis];
      out.position[axis]=Number.isFinite(pos)?Math.max(-8,Math.min(8,pos)):base.position[axis];
      out.rotation[axis]=Number.isFinite(rot)?Math.max(-180,Math.min(180,rot)):base.rotation[axis];
    }
    result[mode]=out;
  }
  return result;
}
function cleanTpvSettings(input){
  const result={},parts=['rightUpperArm','leftUpperArm','rightForearm','leftForearm','rightHand','leftHand','knife'];
  for(const key of parts){
    const v=input&&input[key]||{},p=v.position||{},r=v.rotation||{},sc=v.scale||{};
    result[key]={
      position:{x:Number.isFinite(p.x)?Math.max(-2,Math.min(2,p.x)):0,y:Number.isFinite(p.y)?Math.max(-2,Math.min(2,p.y)):0,z:Number.isFinite(p.z)?Math.max(-2,Math.min(2,p.z)):0},
      rotation:{x:Number.isFinite(r.x)?Math.max(-6.283,Math.min(6.283,r.x)):0,y:Number.isFinite(r.y)?Math.max(-6.283,Math.min(6.283,r.y)):0,z:Number.isFinite(r.z)?Math.max(-6.283,Math.min(6.283,r.z)):0},
      scale:{x:Number.isFinite(sc.x)?Math.max(.1,Math.min(3,sc.x)):1,y:Number.isFinite(sc.y)?Math.max(.1,Math.min(3,sc.y)):1,z:Number.isFinite(sc.z)?Math.max(.1,Math.min(3,sc.z)):1}
    };
  }
  return result;
}
function handleWebSocket(req, socket) {
  const key = req.headers['sec-websocket-key'];
  if (!key || req.headers.upgrade?.toLowerCase() !== 'websocket') { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  clients.add(socket);
  socket.playerId=null;
  broadcast({type:'server-status',players:clients.size});
  let buffer = Buffer.alloc(0);
  socket.on('data', chunk => {
    buffer = Buffer.concat([buffer,chunk]);
    while (buffer.length >= 2) {
      const opcode = buffer[0] & 0x0f;
      const masked = (buffer[1] & 0x80) !== 0;
      let length = buffer[1] & 0x7f, offset = 2;
      if (length === 126) { if(buffer.length<4)break; length=buffer.readUInt16BE(2); offset=4; }
      else if (length === 127) { if(buffer.length<10)break; const n=buffer.readBigUInt64BE(2); if(n>1048576n){socket.destroy();return;} length=Number(n); offset=10; }
      const maskLength = masked ? 4 : 0;
      if (buffer.length < offset + maskLength + length) break;
      let payload = buffer.subarray(offset+maskLength,offset+maskLength+length);
      if (masked) { const mask=buffer.subarray(offset,offset+4); payload=Buffer.from(payload); for(let i=0;i<payload.length;i++)payload[i]^=mask[i%4]; }
      buffer = buffer.subarray(offset+maskLength+length);
      if (opcode === 8) { socket.end(); return; }
      if (opcode === 9) { socket.write(Buffer.from([0x8a,0x00])); continue; }
      if (opcode === 1) {
        try {
          const message=JSON.parse(payload.toString('utf8'));
          if(message.type==='join'&&!socket.playerId){
            const id='pz-'+(nextPlayerId++),team=message.team==='CT'?'CT':'TT';
            socket.playerId=id;
            const state={x:0,y:0,z:team==='CT'?3:-3,yaw:team==='CT'?0:Math.PI,pitch:0,moving:false,jumping:false},cameraSettings=cleanCameraSettings(message.cameraSettings),tpvSettings=cleanTpvSettings(message.tpvSettings);
            players.set(id,{id,team,state,cameraSettings,tpvSettings});
            sendTo(socket,{type:'welcome',id,cameraSettings,players:Array.from(players.values()).filter(p=>p.id!==id)});
            broadcast({type:'player-joined',player:{id,team,state,tpvSettings}},socket);
            broadcast({type:'server-status',players:clients.size});
          }else if(message.type==='ping'){sendTo(socket,{type:'pong',time:Date.now()});}else if(message.type==='player-state'&&socket.playerId){
            const p=players.get(socket.playerId),v=message.state;
            if(p&&v&&[v.x,v.y,v.z,v.yaw,v.pitch].every(Number.isFinite)){
              p.state={x:Math.max(-24,Math.min(24,v.x)),y:Math.max(0,Math.min(12,v.y)),z:Math.max(-24,Math.min(24,v.z)),yaw:Math.max(-Math.PI*100,Math.min(Math.PI*100,v.yaw)),pitch:Math.max(-1.5,Math.min(1.5,v.pitch)),moving:!!v.moving,jumping:!!v.jumping};
              broadcast({type:'player-state',id:p.id,state:p.state},socket);
            }
          }else if(message.type==='camera-settings'&&socket.playerId){
            const p=players.get(socket.playerId);
            if(p){p.cameraSettings=cleanCameraSettings(message.settings);broadcast({type:'camera-settings',id:p.id,settings:p.cameraSettings});}
          }else if(message.type==='player-tpv-settings'&&socket.playerId){
            const p=players.get(socket.playerId);
            if(p){p.tpvSettings=cleanTpvSettings(message.settings);broadcast({type:'player-tpv-settings',id:p.id,settings:p.tpvSettings});}
          }else if(message.type==='player-action'&&socket.playerId){
            const action=String(message.action||'');
            if(players.has(socket.playerId)&&['light_slash','light_backstab','heavy_slash','heavy_backstab'].includes(action))
              broadcast({type:'player-action',id:socket.playerId,action},socket);
          }
        } catch (_) {}
      }
    }
  });
  socket.on('close',()=>{clients.delete(socket);if(socket.playerId){players.delete(socket.playerId);broadcast({type:'player-left',id:socket.playerId});}broadcast({type:'server-status',players:clients.size});});
  socket.on('error',()=>{clients.delete(socket);if(socket.playerId){players.delete(socket.playerId);broadcast({type:'player-left',id:socket.playerId});}});
}
const server = http.createServer((req,res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') { res.writeHead(204, {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Private-Network':'true'}); res.end(); return; }
  if (url.pathname === '/api/info') return sendJson(res,200,{protocol:'project-zero-lan',name:NAME,port:PORT,players:clients.size,version:'0.4.12'});
  if (url.pathname === '/api/files') {
    const files=[]; listFiles(ROOT,'',files);
    return sendJson(res,200,{files});
  }
  if (url.pathname === '/api/file') {
    const relative=url.searchParams.get('path');
    const target=safeFile(relative);
    if (!target || !fs.existsSync(target) || !fs.statSync(target).isFile()) return sendJson(res,404,{error:'File not found'});
    res.writeHead(200,{'Content-Type':MIME[path.extname(target).toLowerCase()]||'application/octet-stream','Access-Control-Allow-Origin':'*','Access-Control-Allow-Private-Network':'true','Cache-Control':'no-store'});
    fs.createReadStream(target).pipe(res); return;
  }
  let relative;
  try { relative=decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname); }
  catch (_) { res.writeHead(400);res.end('Bad path');return; }
  const target=safeFile(relative);
  if (!target || !fs.existsSync(target) || !fs.statSync(target).isFile()) { res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Not found');return; }
  res.writeHead(200,{'Content-Type':MIME[path.extname(target).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(target).pipe(res);
});
server.on('upgrade',(req,socket)=>{if(new URL(req.url,'http://localhost').pathname==='/ws')handleWebSocket(req,socket);else socket.destroy();});
server.listen(PORT,HOST,()=>{
  console.log('');
  console.log('==============================================');
  console.log('       PROJECT ZERO · LAN SERVER');
  console.log('==============================================');
  console.log('Server: '+NAME);
  console.log('Port:   '+PORT+' (allowed: 1024-65532)');
  console.log('Local:  http://localhost:'+PORT);
  const nets=os.networkInterfaces(),addresses=[];
  for(const name of Object.keys(nets)) for(const item of nets[name]||[]) if(item.family==='IPv4'&&!item.internal) addresses.push(item.address);
  if(addresses.length){console.log('LAN addresses:');for(const address of addresses)console.log('  http://'+address+':'+PORT);}
  console.log('');
  console.log('Open the LAN address on your phone (same Wi-Fi).');
  console.log('Allow Node.js through Windows Firewall on Private networks.');
  console.log('Press Ctrl+C to stop the server.');
  console.log('==============================================');
  console.log('');
});
function shutdown(){console.log('\nStopping PROJECT ZERO LAN server...');for(const client of clients)client.destroy();server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),1500).unref();}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
