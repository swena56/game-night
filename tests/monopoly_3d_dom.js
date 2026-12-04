// Exercise 3D input with Three.js and a mock renderer; no GPU or browser needed.
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

(async () => {
  const dom = new JSDOM('<div id="stage"></div>', {url:'http://localhost/', runScripts:'outside-only', pretendToBeVisual:true});
  const w = dom.window;
  const context = new Proxy({measureText: text => ({width:String(text).length*8}), createLinearGradient:()=>({addColorStop(){}}), createRadialGradient:()=>({addColorStop(){}})}, {
    get: (obj, key) => key in obj ? obj[key] : () => {}, set: (obj, key, val) => (obj[key]=val, true),
  });
  w.HTMLCanvasElement.prototype.getContext = () => context;
  w.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({left:0,top:0,width:800,height:600,right:800,bottom:600});
  w.matchMedia = () => ({matches:false,addEventListener(){},removeEventListener(){}});
  w.ResizeObserver = class { observe(){} disconnect(){} };
  const stage = w.document.querySelector('#stage');
  Object.defineProperties(stage, {clientWidth:{value:800}, clientHeight:{value:600}});
  w.eval(fs.readFileSync(path.join(__dirname,'../static/vendor/three.min.js'),'utf8'));
  let renderedScene, renderedCamera;
  const render = (scene,camera) => { renderedScene=scene; renderedCamera=camera; scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); };
  w.GL3 = {
    renderer: () => ({domElement:w.document.createElement('canvas'), capabilities:{getMaxAnisotropy:()=>1}, setSize(){}, render, renderStill:render, dispose(){}}),
    stage: () => ({relight(){},dispose(){}}),
  };
  w.eval(fs.readFileSync(path.join(__dirname,'../static/games/monopoly3d.js'),'utf8'));
  const spaces=Array.from({length:40},(_,i)=>({name:`Space ${i}`,price:0,group:'',buildings:0}));
  const events=[];
  const cam=w.Monopoly3D.create(stage,spaces,{onSelect:i=>events.push(['select',i]),onHold:i=>events.push(['hold',i]),onPlayerSelect:id=>events.push(['player',id])});
  cam.setShowOwners(true); // The preference can be restored before the first sync.
  const state={spaces,seats:['a'],players:{a:{position:0,jail:0}},dice:[1,1],stage:'roll'};
  state.spaces[1].owner='a';
  cam.sync(state,{initial:true,turnId:'a'});
  cam.setShowOwners(false);
  cam.setShowOwners(true);
  cam.setOrthographic(true);
  await new Promise(resolve => setTimeout(resolve,100));
  const canvas=stage.querySelector('canvas');
  const pointer=(type,x,y)=>{ const e=new w.MouseEvent(type,{bubbles:true,button:0,clientX:x,clientY:y}); Object.defineProperty(e,'pointerId',{value:1}); canvas.dispatchEvent(e); };
  const point=cam.projectTile(5), x=point.x*800, y=point.y*600;
  pointer('pointerdown',x,y);
  await new Promise(resolve => setTimeout(resolve,600));
  pointer('pointerup',x,y);
  assert.deepEqual(events,[['hold',5]]);
  pointer('pointerdown',x,y); pointer('pointerup',x,y);
  assert.deepEqual(events.at(-1),['select',5]);
  const player=cam.projectPlayer('a');
  pointer('pointerdown',player.x*800,player.y*600); pointer('pointerup',player.x*800,player.y*600);
  assert.deepEqual(events.at(-1),['player','a']);
  const before=events.length;
  pointer('pointerdown',x,y); pointer('pointermove',x+20,y); await new Promise(resolve => setTimeout(resolve,600)); pointer('pointerup',x+20,y);
  assert.equal(events.length,before,'dragging must cancel the hold');
  const faceAlignment = () => {
    let card; renderedScene.traverse(obj => { if (obj.userData.drawnCard) card=obj; });
    assert(card,'drawn card is visible');
    const normal=new w.THREE.Vector3(0,-1,0).applyQuaternion(card.getWorldQuaternion(new w.THREE.Quaternion()));
    const toCamera=renderedCamera.position.clone().sub(card.getWorldPosition(new w.THREE.Vector3())).normalize();
    return normal.dot(toCamera);
  };
  cam.drawCard3D('chance','Advance to GO');
  await new Promise(resolve => setTimeout(resolve,950));
  assert(faceAlignment()>0.9,'card face points toward the overhead camera');
  cam.setOrthographic(false); cam.resetCamera();
  cam.drawCard3D('chest','Collect $50');
  await new Promise(resolve => setTimeout(resolve,950));
  assert(faceAlignment()>0.9,'card face points toward the angled camera');
  const buildings = () => { const found=[]; renderedScene.traverse(obj => { if (obj.userData.buildingTile === 1) found.push(obj); }); return found; };
  state.spaces[1].buildings=2; cam.sync(state,{turnId:'a'});
  await new Promise(resolve => setTimeout(resolve,600));
  assert.equal(buildings().length,2);
  state.spaces[1].buildings=1; cam.sync(state,{turnId:'a'});
  await new Promise(resolve => setTimeout(resolve,120));
  assert.equal(buildings().length,2,'sold building remains during shrink');
  assert(buildings().some(obj => obj.scale.x < 0.99),'sold building shrinks');
  await new Promise(resolve => setTimeout(resolve,450));
  assert.equal(buildings().length,1,'sold building is removed after animation');
  state.seats.push('b'); state.players.b={position:1,jail:0}; state.rollId=1;
  cam.sync(state,{turnId:'a'});
  const start=cam.getTokenState('b');
  state.players.b.position=2; state.rollId=2; state.move={id:2,player:'b',from:1,to:2,path:[{from:1,to:2}]};
  cam.sync(state,{turnId:'b',newRoll:true});
  await new Promise(resolve => setTimeout(resolve,800));
  const moving=cam.getTokenState('b');
  const dx=moving.x-start.x, dz=moving.z-start.z, distance=Math.hypot(dx,dz);
  assert(distance>0.01,'roadster is moving');
  assert((Math.cos(moving.yaw)*dx-Math.sin(moving.yaw)*dz)/distance > 0.98,'roadster nose points in its direction of travel');
  // #1752: stationary right-click on a 3D tile triggers onHold
  const rPt=cam.projectTile(5), rx=rPt.x*800, ry=rPt.y*600;
  for (const type of ['pointerdown','pointerup']) { const ev=new w.MouseEvent(type,{bubbles:true,button:2,clientX:rx,clientY:ry}); Object.defineProperty(ev,'pointerId',{value:9}); canvas.dispatchEvent(ev); }
  assert.deepEqual(events.at(-1),['hold',5],'stationary right-click triggers onHold');
  cam.dispose(); dom.window.close();
  console.log('Monopoly 3D input DOM: OK');
})().catch(err=>{console.error(err); process.exitCode=1;});
