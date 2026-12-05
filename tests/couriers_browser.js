// Browser smoke test: BASE=http://localhost:8769 node tests/couriers_browser.js
const { chromium } = require('playwright-core');
const base = process.env.BASE || 'http://localhost:8769';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  for (const mode of ['3d','flat']) {
    const page = await browser.newPage({viewport:{width:420,height:800}}), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'/gl3.js');
    await page.setContent('<main id="main"></main><aside id="side"></aside>');
    await page.addStyleTag({url:base+'/games/couriers.css'});
    await page.evaluate(()=>{window.UI={};window.Kit={fit(){}};window.gfxLevel=()=> 'low';window.inputs=[];});
    if(mode==='3d') await page.addScriptTag({url:base+'/gl3.js'});
    else await page.evaluate(()=>{window.GL3={load:()=>Promise.reject(new Error('no WebGL'))};});
    await page.addScriptTag({url:base+'/games/couriers.js'});
    await page.evaluate(()=>{window.state={phase:'playing',couriers:{seats:['a','b'],me:0,loop:2,left:25,players:[[-6,-.5,true,1,-.5,true],[2,1,false,2,.5,true]],echoes:[[0,-1.5,0],[1,1,2]],bridge:[[0,false],[1,true]]}};window.ctx={input:d=>inputs.push(d),player:id=>({name:id,color:id==='a'?'#ff3344':'#33aaff'})};UI.couriers.mount(document.querySelector('main'),document.querySelector('aside'));UI.couriers.render(state,ctx);});
    await page.waitForTimeout(1200);
    await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight');
    await page.click('#courierBuild'); await page.click('#courierDash');
    const result=await page.evaluate(()=>({canvas:!!document.querySelector('canvas'),inputs,score:document.querySelector('#courierScores').textContent}));
    if(!result.canvas||!result.inputs.some(i=>i.sx>0)||!result.inputs.some(i=>i.sx===0)||!result.inputs.some(i=>i.build===true)||!result.inputs.some(i=>i.dash===true)||!result.score.includes('2')||errors.length) throw Error(`${mode}: ${JSON.stringify({result,errors})}`);
    await page.evaluate(()=>UI.couriers.unmount());await page.close();console.log(mode+' browser passed');
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
