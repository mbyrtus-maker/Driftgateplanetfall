// A tiny local matchmaking server for tests: speaks the part of the PeerJS server protocol the game uses (OPEN, ID-TAKEN,
// HEARTBEAT, and relaying OFFER/ANSWER/CANDIDATE/LEAVE by dst with src added). No npm packages: a bare WebSocket server.
// usage: node sigserver.js [PORT]   then give pages ?sig=ws://127.0.0.1:PORT/&mqtt=none&ice=none
'use strict';
const http=require('http'),crypto=require('crypto');
const PORT=+process.argv[2]||9411,peers=new Map();
function frame(text){const b=Buffer.from(text);const n=b.length;
  const h=n<126?Buffer.from([0x81,n]):n<65536?Buffer.from([0x81,126,n>>8,n&255]):Buffer.concat([Buffer.from([0x81,127,0,0,0,0]),Buffer.from([n>>>24,(n>>16)&255,(n>>8)&255,n&255])]);
  return Buffer.concat([h,b])}
function sendTo(sock,o){try{sock.write(frame(JSON.stringify(o)))}catch(e){}}
const srv=http.createServer((q,r)=>{r.writeHead(404);r.end()});
srv.on('upgrade',(req,sock)=>{
  // a browser that drops a refused (ID-TAKEN) socket must not take the server down with it
  sock.on('error',()=>{});const u=new URL(req.url,'http://x');const id=u.searchParams.get('id');
  const key=req.headers['sec-websocket-key'];const acc=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
  if(!id||peers.has(id)){sendTo(sock,{type:'ID-TAKEN',payload:{msg:'ID is taken'}});setTimeout(()=>sock.end(),50);return}
  peers.set(id,sock);sendTo(sock,{type:'OPEN'});let buf=Buffer.alloc(0);
  const drop=()=>{if(peers.get(id)===sock)peers.delete(id)};sock.on('close',drop);sock.on('error',drop);
  sock.on('data',d=>{buf=Buffer.concat([buf,d]);
    while(buf.length>=2){const op=buf[0]&15,masked=buf[1]&128;let n=buf[1]&127,o=2;
      if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}else if(n===127){if(buf.length<10)return;n=Number(buf.readBigUInt64BE(2));o=10}
      const mk=masked?buf.subarray(o,o+4):null;if(masked)o+=4;if(buf.length<o+n)return;
      const p=Buffer.from(buf.subarray(o,o+n));if(mk)for(let i=0;i<n;i++)p[i]^=mk[i&3];buf=buf.subarray(o+n);
      if(op===8){drop();sock.end();return}if(op!==1)continue;
      let m;try{m=JSON.parse(p.toString())}catch(e){continue}
      if(m.type==='HEARTBEAT'||!m.dst)continue;
      const t=peers.get(m.dst);if(t)sendTo(t,Object.assign({},m,{src:id}));
      else if(m.type==='OFFER')sendTo(sock,{type:'EXPIRE',src:m.dst,payload:{msg:'Could not send message to peer '+m.dst}})}})});
srv.listen(PORT,'127.0.0.1',()=>console.log('sigserver on ws://127.0.0.1:'+PORT+'/'));
