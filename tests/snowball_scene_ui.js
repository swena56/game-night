// Exercise real Three.js scene construction and updates with a stub renderer.
// This does not replace a real WebGL/browser test.
const {JSDOM} = require('jsdom');
const fs = require('fs');
const assert = require('assert');
(async () => {
  const dom = new JSDOM('<body><main></main><aside></aside></body>', {runScripts:'outside-only',url:'http://localhost/'});
  const w = dom.window, warnings = [];
  w.console.warn = (...x) => warnings.push(x.join(' '));
  const context = new Proxy({}, {get:(o,k) => o[k] || (() => ({addColorStop(){}})),set:(o,k,v) => {o[k]=v; return true;}});
  w.HTMLCanvasElement.prototype.getContext = () => context;
  Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get:()=>400});
  Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get:()=>600});
  let frame, renders=0, lastScene;
  w.requestAnimationFrame = cb => {frame=cb;return 1;}; w.cancelAnimationFrame=()=>{};
  w.eval(fs.readFileSync('static/vendor/three.min.js','utf8'));
  w.UI = {};
  const renderer = {domElement:w.document.createElement('canvas'), setSize(){}, render(scene){renders++;lastScene=scene;}, compile(){}, dispose(){}, getPixelRatio(){return 1;}, info:{memory:{},render:{},programs:[]}};
  w.GL3 = {load:()=>Promise.resolve(),renderer:()=>renderer,stage:()=>({low:true,dispose(){}}),revive:(stage,opts)=>opts.build(),tickShake(){},shake(){}};
  w.eval(fs.readFileSync('static/games/snowball.js','utf8'));
  const kid=[0,0,0,0,1,0,3,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,1];
  const base = {seats:['a','b'],me:0,k:[kid,kid.slice()],st:'play',tl:30,go:0,b:[],f:[5,0,0],fr:[0,0,0],p:[1],
    pips:3,ammoMax:3,bigHold:.8,aw:10,ah:7,body:.45,fortLen:2.4,fortThick:.55,fortHp:5,
    forts:[[0,0,1],[0,0,1],[0,0,1]],patches:[[0,4]],patchR:1.3,splash:[.75,1.15],speed:[4.6,2.5],
    giants:true,giantR:.55,ice:null,seq:0,drill:{kind:'off'},bankStart:1,bankBuilt:[false,false],build:true,
    teams:true,team:[0,1],tp:[0,0], flagHomes:[[-9,0],[9,0]], flagMode:true,flags:[-1,0]};
  const state={phase:'playing',host:'a',me:{id:'a'},snowball:base};
  const ctx={input(){},sfx(){},player:id=>({name:id,color:'#123',eliminated:false}),el:(tag,cls,text)=>{const e=w.document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e;}};
  w.UI.snowball.mount(w.document.querySelector('main'),w.document.querySelector('aside'));
  w.UI.snowball.render(state,ctx);
  await Promise.resolve(); await Promise.resolve();
  assert(w.document.querySelector('canvas'), '3D scene should mount');
  frame(1000);
  assert(renders > 0, 'scene should render without throwing');
  let highContrastFort = false;
  lastScene.traverse(o => { if (o.material?.color?.getHex?.() === 0x7295b5) highContrastFort = true; });
  assert(highContrastFort, 'forts should use a contrasting material');
  const previous=renders;
  state.snowball={...base,fortXY:[[0,0,1],[-5,0,0],[0,0,1]],bankBuilt:[true,false],f:[5,5,0],
    waveMode:true,wave:[1,0,2,5],flags:null,flagMode:false,b:[[0,0,4,0,.3,1,0,0,99,0]]};
  w.UI.snowball.render(state,ctx); frame(1200);
  assert(renders > previous, 'scene should render updated bank, wave, and projectile');
  assert(!warnings.some(x=>x.includes('draw failed')), warnings.join('\n'));
  w.UI.snowball.unmount();
  console.log('snowball Three.js scene: flags, bank, waves, cosmetics and projectile updates passed with stub renderer');
})().catch(e=>{console.error(e);process.exitCode=1;});
