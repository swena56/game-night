// Run with: node tests/monopoly_camera_browser.js
// Exercises real Three.js camera math with a lightweight renderer, without requiring WebGL.
const { chromium } = require('playwright-core');
const assert = require('assert');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ executablePath:'/usr/bin/chromium', args:['--no-sandbox'] });
  try {
    const page = await browser.newPage({ reducedMotion:'reduce' });
    await page.setContent('<div id="stage" style="width:800px;height:600px"></div>');
    await page.addScriptTag({path:path.join(__dirname,'../static/vendor/three.min.js')});
    await page.evaluate(() => {
      window.gfxLevel = () => 'low';
      window.GL3 = {
        renderer: () => ({domElement:document.createElement('canvas'), capabilities:{getMaxAnisotropy:()=>1}, setSize(){}, render(){}, renderStill(){}, dispose(){}}),
        stage: () => ({relight(){},dispose(){}}),
      };
    });
    await page.addScriptTag({path:path.join(__dirname,'../static/games/monopoly3d.js')});
    const result = await page.evaluate(() => {
      const spaces = Array.from({length:40}, (_,i)=>({name:'Space '+i,price:0,group:'', buildings:0}));
      let camera;
      camera = Monopoly3D.create(document.querySelector('#stage'), spaces, {onManualCamera:()=>camera.setFollow(false)});
      const state = {spaces,seats:['a'],players:{a:{position:0,jail:0}},dice:[1,1],stage:'roll'};
      camera.sync(state,{initial:true,turnId:'a'});
      camera.setFollow(false);
      camera.setOrthographic(true);
      const inspection = camera.getCameraState();
      const a = camera.projectTile(1), b = camera.projectTile(3);
      document.querySelector('canvas').dispatchEvent(new WheelEvent('wheel',{deltaY:60,bubbles:true,cancelable:true}));
      const zoomed = camera.getCameraState();
      state.move={player:'a',from:0,to:2,path:[{from:0,to:2}]}; state.players.a.position=2;
      camera.sync(state,{newRoll:true,turnId:'a'});
      const held = camera.getCameraState();
      camera.setOrthographic(false); camera.setFollow(true);
      const resumed = camera.getCameraState();
      camera.dispose();
      return {inspection, zoomed, held, resumed, a, b};
    });
    assert.equal(result.inspection.projection,'orthographic');
    assert(Math.abs(result.inspection.pitch-1.49)<0.001, 'Reduced-motion transitions should be immediate');
    assert(Number.isFinite(result.a.x) && Number.isFinite(result.b.x), 'Projection yields finite coordinates');
    assert.notEqual(result.zoomed.dist,result.inspection.dist);
    assert.equal(result.held.dist,result.zoomed.dist, 'Roll must not override manual zoom');
    assert.equal(result.resumed.projection,'perspective');
    assert.equal(result.resumed.followCam,true);
    console.log('Monopoly orthographic camera, manual hold and reduced motion: OK');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
