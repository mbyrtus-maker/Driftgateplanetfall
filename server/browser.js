// The server's hidden browser, started by server.js in a process of its own. On Windows, Ctrl+C reaches every program that shares
// the server window's console, and Playwright starts its browser on that console: the browser closed before the galaxy could be
// saved. This helper (and so the browser it starts) has its own hidden console, and closes the browser only when the server is done
// with it or gone. It answers {ws} with the address to connect to, or {error}.
'use strict';
const {chromium}=require('playwright');
let srv=null,gone=false;
async function quit(){gone=true;if(srv)try{await srv.close()}catch(e){}process.exit(0)}
process.on('disconnect',()=>{if(srv)quit();else gone=true});
process.on('SIGINT',()=>{});
process.once('message',async opts=>{
  try{srv=await chromium.launchServer(Object.assign({},opts,{host:'127.0.0.1'}))}catch(e){if(process.connected)process.send({error:e.message},()=>process.exit(1));else process.exit(1);return}
  if(gone)return quit();
  process.send({ws:srv.wsEndpoint()})});
