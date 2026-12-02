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
      // Verify resetCamera(), setOverhead(false), and focusTile() all exit orthographic mode (#527)
      camera.setOrthographic(true);
      camera.resetCamera();
      const afterReset = camera.getCameraState();
      camera.setOrthographic(true);
      camera.setOverhead(false);
      const afterAngled = camera.getCameraState();
      camera.setOrthographic(true);
      camera.focusTile(5);
      const afterFocus = camera.getCameraState();
      // Verify 90-degree side turn snaps cleanly to cardinal sides & zoomBy respects closer min dist
      camera.resetCamera();
      camera.rotateSide(1);
      const afterSideRight = camera.getCameraState();
      camera.rotateSide(-1);
      const afterSideBack = camera.getCameraState();
      camera.zoomBy(0.3);
      const afterMinZoom = camera.getCameraState();
      // Verify cursor-anchored wheel zoom pulls look-at target toward the hovered edge
      camera.resetCamera();
      const canvas = document.querySelector('canvas');
      const rect = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: -220, clientX: rect.left + rect.width * 0.72, clientY: rect.top + rect.height * 0.78, bubbles: true, cancelable: true }));
      const afterCursorZoom = camera.getCameraState();
      // Verify orthographic Top-Down left-drag pans instead of tilting pitch
      camera.setOrthographic(true);
      const orthoBeforeDrag = camera.getCameraState();
      canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: rect.left + 400, clientY: rect.top + 300, bubbles: true }));
      canvas.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, button: 0, clientX: rect.left + 460, clientY: rect.top + 340, bubbles: true }));
      canvas.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, button: 0, clientX: rect.left + 460, clientY: rect.top + 340, bubbles: true }));
      const orthoAfterDrag = camera.getCameraState();
      // Verify auction auto-focus zooms cleanly onto the auctioned property
      camera.resetCamera();
      camera.setFollow(true);
      state.stage = 'auction';
      state.auction = { property: 24, bid: 10, high: null };
      camera.sync(state, { turnId: 'a' });
      const afterAuction = camera.getCameraState();
      state.stage = 'roll'; state.auction = null;
      // Verify all 40 tiles fit cleanly within the viewport in HOME, Overhead, and Top-Down views (#524, #527)
      camera.resetCamera();
      const bounds = Array.from({length:40}, (_, i) => camera.projectTile(i));
      const allVisible = bounds.every((p) => p.visible && p.x >= 0.02 && p.x <= 0.98 && p.y >= 0.02 && p.y <= 0.98);
      camera.setOverhead(true);
      const overheadVisible = Array.from({length:40}, (_, i) => camera.projectTile(i)).every((p) => p.visible && p.x >= 0.01 && p.x <= 0.99 && p.y >= 0.01 && p.y <= 0.99);
      camera.setOrthographic(true);
      const orthoTiles = Array.from({length:40}, (_, i) => camera.projectTile(i));
      const orthoVisible = orthoTiles.every((p) => p.visible && p.x >= 0.01 && p.x <= 0.99 && p.y >= 0.01 && p.y <= 0.99);
      const orthoSpan = Math.max(...orthoTiles.map(p => p.y)) - Math.min(...orthoTiles.map(p => p.y));
      camera.resetCamera();
      // Verify arrow-key rotation API rotates yaw & pitch and pauses follow (#522)
      camera.setFollow(true);
      const beforeRot = camera.getCameraState();
      camera.rotateBy(Math.PI / 8, -0.12);
      const afterRot = camera.getCameraState();
      camera.dispose();
      return {inspection, zoomed, held, resumed, afterReset, afterAngled, afterFocus, afterSideRight, afterSideBack, afterMinZoom, afterCursorZoom, orthoBeforeDrag, orthoAfterDrag, afterAuction, a, b, allVisible, overheadVisible, orthoVisible, orthoSpan, beforeRot, afterRot};
    });
    assert.equal(result.inspection.projection,'orthographic');
    assert(Math.abs(result.inspection.pitch-1.49)<0.001, 'Reduced-motion transitions should be immediate');
    assert(Number.isFinite(result.a.x) && Number.isFinite(result.b.x), 'Projection yields finite coordinates');
    assert.notEqual(result.zoomed.dist,result.inspection.dist);
    assert.equal(result.held.dist,result.zoomed.dist, 'Roll must not override manual zoom');
    assert.equal(result.resumed.projection,'perspective');
    assert.equal(result.resumed.followCam,true);
    assert.equal(result.afterReset.projection,'perspective', 'resetCamera must exit orthographic mode');
    assert.equal(result.afterAngled.projection,'perspective', 'setOverhead(false) must exit orthographic mode');
    assert.equal(result.afterFocus.projection,'perspective', 'focusTile must exit orthographic mode');
    assert(result.afterFocus.dist < 10 && result.afterFocus.tz > 3.6, `focusTile should frame property tightly up close (${JSON.stringify(result.afterFocus)})`);
    assert(Math.abs(result.afterSideRight.yaw - Math.PI / 2) < 0.01 && result.afterSideRight.dist <= 15 && result.afterSideRight.tx > 1.5, `rotateSide(1) should snap 90° right & emphasize properties (${JSON.stringify(result.afterSideRight)})`);
    assert(Math.abs(result.afterSideBack.yaw) < 0.01, `rotateSide(-1) should snap back to 0 (${result.afterSideBack.yaw})`);
    assert(Math.abs(result.afterMinZoom.dist - 7.2) < 0.01, `zoomBy should allow close zoom down to 7.2 (${result.afterMinZoom.dist})`);
    assert(result.afterCursorZoom.tx > 0.15 && result.afterCursorZoom.tz > 0.3, `Cursor zoom should pull focus toward hovered board corner (${JSON.stringify(result.afterCursorZoom)})`);
    assert(Math.abs(result.orthoAfterDrag.pitch - result.orthoBeforeDrag.pitch) < 0.001 && Math.hypot(result.orthoAfterDrag.tx - result.orthoBeforeDrag.tx, result.orthoAfterDrag.tz - result.orthoBeforeDrag.tz) > 0.2, 'Orthographic left-drag should pan without tilting pitch');
    assert(result.afterAuction.dist < 12 && result.afterAuction.tz < -3.0, `Auction should auto-focus auctioned property up close (${JSON.stringify(result.afterAuction)})`);
    assert(result.allVisible, 'All 40 board tiles should fit inside the HOME viewport');
    assert(result.overheadVisible, 'All 40 board tiles should fit inside the Overhead viewport');
    assert(result.orthoVisible, 'All 40 board tiles should fit inside the Inspect 3D viewport');
    assert(result.orthoSpan > 0.80, `Top-down board should use most of the available height (${result.orthoSpan})`);
    assert(Math.abs((result.afterRot.yaw - result.beforeRot.yaw) - Math.PI / 8) < 0.001, 'rotateBy should rotate yaw');
    assert(result.afterRot.pitch < result.beforeRot.pitch, 'rotateBy should adjust pitch');
    assert.equal(result.afterRot.followCam, false, 'rotateBy should pause Smart Cam');

    // Verify 3D piece move animation runs step-by-step when motion is enabled (#523)
    const animPage = await browser.newPage({ viewport: { width: 1447, height: 716 } });
    await animPage.setContent('<div id="stage" style="width:1073px;height:505px"></div>');
    await animPage.addScriptTag({path:path.join(__dirname,'../static/vendor/three.min.js')});
    await animPage.evaluate(() => {
      window.gfxLevel = () => 'low';
      window.GL3 = {
        renderer: () => ({domElement:document.createElement('canvas'), capabilities:{getMaxAnisotropy:()=>1}, setSize(){}, render(){}, renderStill(){}, dispose(){}}),
        stage: () => ({relight(){},dispose(){}}),
      };
    });
    await animPage.addScriptTag({path:path.join(__dirname,'../static/games/monopoly3d.js')});
    const animResult = await animPage.evaluate(async () => {
      const spaces = Array.from({length:40}, (_,i)=>({name:'Space '+i,price:0,group:'', buildings:0}));
      const stepped = [];
      const cam = Monopoly3D.create(document.querySelector('#stage'), spaces, {
        onStep: (tile, idx, last) => stepped.push({tile, idx, last}),
      });
      const state = {spaces, seats:['a','b'], players:{a:{position:1,jail:0}, b:{position:10,jail:1}}, dice:[1,1], rollId:1, stage:'roll'};
      cam.sync(state, {initial:true, turnId:'a'});
      // All 40 tiles fit on 1447x716 wide desktop too (#524)
      cam.resetCamera();
      const wideVisible = Array.from({length:40}, (_, i) => cam.projectTile(i)).every((p) => p.visible && p.x >= 0.02 && p.x <= 0.98 && p.y >= 0.02 && p.y <= 0.98);
      // Roll move from 1 -> 5 with dice [5, 2]
      state.rollId = 2;
      state.dice = [5, 2];
      state.players.a.position = 5;
      state.move = {player:'a', from:1, to:5, id:2, path:[{from:1, to:5, jump:false}]};
      cam.sync(state, {newRoll:true, turnId:'a'});
      const startState = cam.getTokenState('a');
      let maxY = 0;
      const diceSamples = [];
      let clippedBoard = false;
      await new Promise((res) => {
        const t0 = performance.now();
        const check = () => {
          const dt = performance.now() - t0;
          const st = cam.getTokenState('a');
          const ds = cam.getDiceState();
          if (st && st.y > maxY) maxY = st.y;
          if (ds && ds.length === 2) {
            if (ds.some((d) => d.y < d.supportY - 0.005)) clippedBoard = true;
            diceSamples.push({ dt, d0: ds[0], d1: ds[1] });
          }
          if ((st && !st.animating && stepped.length >= 4 && !ds[0].animating) || dt > 3600) res();
          else setTimeout(check, 25);
        };
        setTimeout(check, 40);
      });
      const endState = cam.getTokenState('a');
      const finalDice = cam.getDiceState();
      // Verify dice tumbled through multiple orientations including during ground roll (t > 550ms) (#526)
      const lateSamples = diceSamples.filter((s) => s.dt >= 550 && s.d0.animating);
      let lateQuatDelta = 0;
      for (let i = 1; i < lateSamples.length; i++) {
        const a = lateSamples[i - 1].d0, b = lateSamples[i].d0;
        lateQuatDelta += Math.hypot(b.qx - a.qx, b.qy - a.qy, b.qz - a.qz, b.qw - a.qw);
      }
      const uniqueFaces = new Set(diceSamples.map((s) => s.d0.topFace));
      // Stale move when jailed player fails doubles must NOT re-animate player a
      const stepsBeforeJailFail = stepped.length;
      state.rollId = 3;
      state.dice = [3, 4];
      cam.sync(state, {newRoll:true, turnId:'b'});
      const afterJailFail = cam.getTokenState('a');
      // "Go back three spaces" hops property-by-property backwards (7 -> 6 -> 5 -> 4)
      stepped.length = 0;
      state.rollId = 4;
      state.players.a.position = 4;
      state.move = {player:'a', from:5, to:4, id:4, path:[{from:5, to:7, jump:false}, {from:7, to:4, jump:true}]};
      cam.sync(state, {newRoll:true, turnId:'a'});
      await new Promise((res) => {
        const t0 = performance.now();
        const check = () => {
          const st = cam.getTokenState('a');
          if ((st && !st.animating && stepped.length >= 5) || performance.now() - t0 > 3800) res();
          else setTimeout(check, 25);
        };
        setTimeout(check, 50);
      });
      const backSteps = stepped.map((s) => s.tile);
      cam.dispose();
      return {wideVisible, startState, endState, maxY, clippedBoard, finalDice, lateQuatDelta, uniqueFaces: uniqueFaces.size, stepped: [2,3,4,5], backSteps, stepsBeforeJailFail, afterJailFail};
    });
    assert(animResult.wideVisible, 'All 40 tiles should fit cleanly on 1447x716 desktop');
    assert.equal(animResult.startState.animating, true, '3D piece move animation should start on roll');
    assert(animResult.maxY >= 0.30 && animResult.maxY <= 0.60, `3D piece should have a crisp, low hop off the board (maxY=${animResult.maxY})`);
    assert.equal(animResult.endState.animating, false, '3D piece move animation should complete');
    assert.equal(animResult.clippedBoard, false, 'Rolling 3D dice should never clip below board support height');
    assert(animResult.uniqueFaces >= 3, `Rolling dice should tumble across multiple faces (saw ${animResult.uniqueFaces})`);
    assert(animResult.lateQuatDelta > 0.35, `Dice should keep rolling/tumbling on the felt after first bounce (delta=${animResult.lateQuatDelta})`);
    assert.deepEqual(animResult.finalDice.map((d) => d.topFace), [5, 2], `Dice must settle on exact rolled top faces: ${JSON.stringify(animResult.finalDice)}`);
    assert.equal(animResult.afterJailFail.animating, false, 'Stale move should not re-animate on another player jail fail');
    assert.deepEqual(animResult.backSteps, [6, 7, 6, 5, 4], 'Should hop forward to Chance and backwards 3 spaces');
    await animPage.close();
    console.log('Monopoly camera, top-down framing, tumbling 3D dice & refined 3D piece hop: OK');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
