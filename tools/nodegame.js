// Run the game headless in Node (30 Nov 2026): the same index.html code, with no browser. Graphics, sound and the page are
// stand-ins that accept every call and draw nothing; the world simulation (worldUpdate, strategicTick) is the game's own.
// Used by tools/simfast.js for live combat measurements and galaxy runs. load() returns the game's global scope (G).
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
// an object that is whatever the caller needs: callable, any property, chainable; numbers where a number is asked
function anything(name){const f=function(){};let p;const cache={};
  p=new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return h=>h==='string'?'':0;if(k==='then')return undefined;if(k===Symbol.iterator)return function*(){};
      if(k==='length'||k==='width'||k==='height'||k==='clientWidth'||k==='clientHeight'||k==='innerWidth'||k==='innerHeight'||k==='devicePixelRatio')return k==='devicePixelRatio'?1:k.startsWith('inner')||k.startsWith('client')||k==='width'||k==='height'?1280:0;
      if(k in cache)return cache[k];return cache[k]=anything(name+'.'+String(k))},
    set(t,k,v){cache[k]=v;return true},apply(){return p},construct(){return anything(name+'()')},has(){return true}});return p}
function makeElement(id,doc){const L={};const el={id,tagName:'DIV',style:{},dataset:{},hidden:false,value:'',checked:false,disabled:false,textContent:'',innerHTML:'',innerText:'',className:'',children:[],childNodes:[],parentNode:null,
  classList:{_s:new Set(),add(...a){a.forEach(x=>this._s.add(x))},remove(...a){a.forEach(x=>this._s.delete(x))},toggle(x,f){const on=f===undefined?!this._s.has(x):!!f;on?this._s.add(x):this._s.delete(x);return on},contains(x){return this._s.has(x)}},
  addEventListener(t,f){(L[t]=L[t]||[]).push(f)},removeEventListener(t,f){if(L[t])L[t]=L[t].filter(x=>x!==f)},
  dispatchEvent(e){for(const f of L[e.type]||[])f(e);return true},
  click(){const e={type:'click',target:el,currentTarget:el,preventDefault(){},stopPropagation(){},button:0};for(const f of L.click||[])f(e);for(const f of doc._L.click||[])f(e)},
  focus(){},blur(){},select(){},appendChild(c){el.children.push(c);return c},removeChild(c){return c},insertBefore(c){return c},remove(){},replaceChildren(){},append(){},prepend(){},
  setAttribute(k,v){el[k]=v},getAttribute(k){return el[k]==null?null:el[k]},removeAttribute(){},hasAttribute(){return false},
  querySelector(){return makeElement('',doc)},querySelectorAll(){return[]},getElementsByTagName(){return[]},closest(){return null},contains(){return false},
  getBoundingClientRect(){return{left:0,top:0,right:1280,bottom:720,width:1280,height:720,x:0,y:0}},scrollIntoView(){},
  getContext(){return anything('gl')},requestPointerLock(){},releasePointerCapture(){},setPointerCapture(){},animate(){return anything('anim')},
  firstChild:null,lastChild:null,firstElementChild:null,lastElementChild:null,nextSibling:null,previousSibling:null,nextElementSibling:null,parentElement:null,offsetParent:null,childElementCount:0,options:[],selectedIndex:0,files:[],offsetWidth:1280,offsetHeight:720,clientWidth:1280,clientHeight:720,width:1280,height:720,scrollTop:0,scrollHeight:0};
  return new Proxy(el,{get(t,k){if(k in t)return t[k];if(typeof k==='symbol')return undefined;return t[k]=anything('el.'+k)},set(t,k,v){t[k]=v;return true}})}
function load(opts){opts=opts||{};const html=fs.readFileSync(opts.file||path.join(ROOT,'index.html'),'utf8');
  const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(m=>({attrs:m[1],text:m[2]}));
  const byId={};for(const s of scripts){const m=s.attrs.match(/id="([^"]+)"/);if(m)byId[m[1]]=s.text}
  const els={};const doc={_L:{},hidden:false,visibilityState:'visible',body:null,head:null,documentElement:null,
    getElementById(id){if(!els[id]){els[id]=makeElement(id,doc);if(byId[id]!=null)els[id].textContent=byId[id]}return els[id]},
    createElement(t){const e=makeElement('',doc);e.tagName=String(t).toUpperCase();return e},createElementNS(){return makeElement('',doc)},createTextNode(){return makeElement('',doc)},
    querySelector(){return makeElement('',doc)},querySelectorAll(){return[]},getElementsByClassName(){return[]},getElementsByTagName(){return[]},
    addEventListener(t,f){(doc._L[t]=doc._L[t]||[]).push(f)},removeEventListener(){},exitPointerLock(){},pointerLockElement:null,hasFocus(){return true},activeElement:null};
  doc.body=makeElement('body',doc);doc.head=makeElement('head',doc);doc.documentElement=makeElement('html',doc);
  const store={};const localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},clear(){for(const k in store)delete store[k]},key:i=>Object.keys(store)[i]||null,get length(){return Object.keys(store).length}};
  const G={console:opts.quiet?{log(){},warn(){},error(){},info(){},debug(){}}:console,document:doc,localStorage,sessionStorage:localStorage,
    location:{search:'?name=Tester',href:'file:///index.html?name=Tester',hash:'',protocol:'file:',hostname:'',reload(){}},
    navigator:{userAgent:'node',language:'en',languages:['en'],getGamepads:()=>[],clipboard:{writeText:async()=>{}},maxTouchPoints:0,hardwareConcurrency:1},
    performance:{now:()=>Number(process.hrtime.bigint()/1000n)/1000},requestAnimationFrame:()=>0,cancelAnimationFrame(){},
    setTimeout:(f,t)=>{if(opts.timers)return setTimeout(f,t);return 0},clearTimeout(){},setInterval:()=>0,clearInterval(){},queueMicrotask,
    AudioContext:function(){return anything('audio')},webkitAudioContext:function(){return anything('audio')},Audio:function(){return anything('audio')},Image:function(){return makeElement('img',doc)},
    WebSocket:function(){return anything('ws')},RTCPeerConnection:function(){return anything('rtc')},BroadcastChannel:function(){return anything('bc')},Worker:function(){return anything('worker')},
    ResizeObserver:function(){return{observe(){},disconnect(){}}},MutationObserver:function(){return{observe(){},disconnect(){}}},IntersectionObserver:function(){return{observe(){},disconnect(){}}},
    matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),getComputedStyle:()=>anything('style'),alert(){},confirm(){return true},prompt(){return''},open(){return null},
    addEventListener(){},removeEventListener(){},dispatchEvent(){return true},innerWidth:1280,innerHeight:720,devicePixelRatio:1,screen:{width:1280,height:720},
    atob,btoa,TextEncoder,TextDecoder,Blob,Response,DecompressionStream,CompressionStream,URL,URLSearchParams,fetch:async()=>{throw new Error('no network')},crypto:globalThis.crypto,structuredClone,
    Float32Array,Uint8Array,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array,Float64Array,ArrayBuffer,DataView,Promise,Map,Set,WeakMap,WeakSet,Symbol,JSON,Math,Date,Proxy,Reflect,Error,TypeError,RangeError};
  G.window=G;G.self=G;G.globalThis=G;G.top=G;G.parent=G;
  const ctx=vm.createContext(G);
  // the game's code; then the deterministic-seed hook if asked
  vm.runInContext(scripts.filter(s=>!s.attrs.includes('type=')).map(s=>s.text).join('\n'),ctx,{filename:'index.html'});
  // the game's code runs inside a closure; window.__dg.ev evaluates in it (as the browser harnesses do)
  return {G,ctx,ev:c=>G.__dg.ev(c),els};}
module.exports={load};
