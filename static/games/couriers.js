// Time-Loop Couriers: server-owned course, with a Three.js view and a canvas fallback.
UI.couriers = (() => {
  let S, ctx, snap, stage, renderer, scene, camera, flat, raf, timer, ro, keys, drag, stick, down, up, blur, actors = [], ghosts = [], blocks = [], noticeTimer;
  const keyMap = {KeyW:[0,-1], ArrowUp:[0,-1], KeyS:[0,1], ArrowDown:[0,1], KeyA:[-1,0], ArrowLeft:[-1,0], KeyD:[1,0], ArrowRight:[1,0]};
  const colors = ['#ff6e66','#56c9e8','#f9c64d','#ad8af5','#6bd698','#ff91c2'];
  const color = i => ctx?.player(S?.couriers?.seats?.[i])?.color || colors[i % colors.length];
  const playing = () => S?.phase === 'playing' && S?.couriers?.me != null;
  function send() { if (playing()) ctx.input({sx: +stick[0].toFixed(3), sy: +stick[1].toFixed(3)}); }
  function setStick(x,y) { const n=Math.max(1,Math.hypot(x,y)); stick=[x/n,y/n]; send(); }
  function keyStick() { let x=0,y=0; for(const k of keys){x+=keyMap[k][0];y+=keyMap[k][1];} setStick(x,y); }
  function mount(main, side) {
    S=null; ctx=null; snap=null; keys=new Set(); stick=[0,0]; drag=null; actors=[]; ghosts=[]; blocks=[];
    main.innerHTML='<div class="couriers"><div class="couriers-stage" id="courierStage"><div class="couriers-hud"><span id="courierLoop">⏱️ Loop 1 / 3</span><span id="courierTime">30s</span><span id="courierParcel"></span></div><div class="courier-route"><span>📦 PICK UP</span><span>🧱 BUILD BRIDGE</span><span>📮 DELIVER</span></div><div id="courierNotice" class="courier-notice" hidden></div><div id="courierStick" class="courier-stick" hidden><i></i></div></div><div class="courier-actions"><div id="courierObjective" class="courier-objective"></div><button id="courierBuild" class="primary" type="button">🧱 Build · Space</button><button id="courierDash" type="button">💨 Dash · Shift</button></div><p class="couriers-help">Drag to move · WASD / arrow keys</p></div>';
    side.innerHTML='<div class="panel"><h3>📦 Time-Loop Couriers</h3><div id="courierScores"></div><div class="courier-how"><b>Build, then deliver</b><p>🧱 Pick up a yellow block at your colored station. Take it to the gap and press <strong>Build</strong>. Each block scores <strong>1 point</strong>; three make a shared bridge.</p><p>📦 Once the bridge is complete, collect a parcel at your station and deliver it to the gold postbox for <strong>1 point</strong>.</p><p>👻 Each loop resets the bridge. Your echoes repeat their block placements; deliver over a bridge with your echo’s block for <strong>2 points</strong>.</p><p>💨 Dash while moving for a speed boost. It recharges in 4 seconds.</p></div></div>';
    stage=document.getElementById('courierStage'); Kit.fit(stage);
    document.getElementById('courierBuild').addEventListener('click',build);
    document.getElementById('courierDash').addEventListener('click',dash);
    stage.addEventListener('pointerdown', e => { if(!playing()) return; drag={x:e.clientX,y:e.clientY}; stage.setPointerCapture(e.pointerId); const el=document.getElementById('courierStick'); el.hidden=false; el.style.left=(e.clientX-stage.getBoundingClientRect().left)+'px'; el.style.top=(e.clientY-stage.getBoundingClientRect().top)+'px'; });
    stage.addEventListener('pointermove', e => { if(drag) setStick((e.clientX-drag.x)/55,(e.clientY-drag.y)/55); });
    const release=()=>{ if(!drag)return; drag=null; document.getElementById('courierStick').hidden=true; setStick(0,0); };
    stage.addEventListener('pointerup',release); stage.addEventListener('pointercancel',release);
    down=e=>{if((e.code==='ShiftLeft'||e.code==='ShiftRight') && playing() && !e.repeat && !e.target?.closest?.('input, textarea, select, button')){e.preventDefault();dash();return;}if(e.code==='Space' && playing() && !e.repeat && !e.target?.closest?.('input, textarea, select, button')){e.preventDefault();build();return;}if(keyMap[e.code] && playing() && !e.target?.closest?.('input, textarea, select')){e.preventDefault();keys.add(e.code);keyStick();}};
    up=e=>{if(keys.delete(e.code))keyStick();};
    blur=()=>{keys.clear();drag=null;const el=document.getElementById('courierStick');if(el)el.hidden=true;setStick(0,0);};
    addEventListener('keydown',down);addEventListener('keyup',up);addEventListener('blur',blur);
    timer=setInterval(()=>{if(stick[0]||stick[1])send();},200);
    ro=new ResizeObserver(resize);ro.observe(stage);
    GL3.load().then(()=>{if(stage?.isConnected) GL3.revive(stage,{build:make3d,flat:makeFlat,unflat:()=>{flat?.remove();flat=null;}});}).catch(()=>{if(stage?.isConnected)makeFlat();});
    raf=requestAnimationFrame(loop);
  }
  function build(){if(playing())ctx.input({build:true},true);}
  function dash(){if(playing())ctx.input({dash:true},true);}
  function render(s,c){S=s;ctx=c;take(s.couriers);}
  function fast(d){if(S?.couriers)take(d);}
  function take(d){const previous=snap, me=S?.couriers?.me, old=previous?.players?.[me], current=d.players?.[me];
    if(previous && d.loop!==previous.loop) notice(`Loop ${d.loop}: echoes rebuild the bridge!`);
    else if(previous && d.bridge.length>previous.bridge.length) notice(d.bridge.length===3 ? '🌉 Bridge complete! Deliver parcels!' : `🧱 Bridge: ${d.bridge.length} / 3 blocks`);
    else if(old && current && current[3]>old[3]) notice(current[3]-old[3]>1 ? '✨ Echo delivery: +2 points!' : '📦 Delivered: +1 point!');
    snap=d;document.getElementById('courierLoop').textContent=`⏱️ Loop ${d.loop} / 3`;document.getElementById('courierTime').textContent=`${Math.ceil(d.left)}s`;
    const p=d.players[me], complete=d.bridge.length===3;const dashButton=document.getElementById('courierDash');dashButton.disabled=!p || (p[7]||0)>0;dashButton.textContent=p?.[7]>0 ? `💨 Dash ${p[7].toFixed(1)}s` : '💨 Dash · Shift';document.getElementById('courierParcel').textContent=p ? (p[2]?(complete?'📦 Deliver':'🧱 Carry block'):'📍 Pick up') : '👀 Watching';
    document.getElementById('courierObjective').textContent=complete ? (p?.[6]?'👻 Your echo helped build this bridge: deliveries earn 2 points!':'🌉 Bridge complete! Collect and deliver parcels for points.') : `🧱 Bridge ${d.bridge.length} / 3 · Carry a block to the near edge and press Build for 1 point.`;
    const scores=document.getElementById('courierScores'); scores.replaceChildren(); d.players.forEach((v,i)=>{const row=document.createElement('div');row.className='courier-score';const name=document.createElement('span');name.textContent=(i===me?'● ':'')+(ctx?.player(S.couriers.seats[i])?.name || 'Courier');name.style.color=color(i);const score=document.createElement('b');score.textContent=`${v[3]} pts`;row.append(name,score);scores.append(row);});
  }
  function notice(message){const el=document.getElementById('courierNotice');if(!el)return;el.textContent=message;el.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{if(el.isConnected)el.hidden=true;},2400);}
  function make3d(){
    const T=window.THREE; renderer=GL3.renderer({}, {onLost:()=>GL3.revive(stage,{build:make3d,flat:makeFlat,unflat:()=>{flat?.remove();flat=null;}})});if(!renderer)return null;
    stage.prepend(renderer.domElement);scene=new T.Scene();scene.background=new T.Color('#1d2337');camera=new T.OrthographicCamera(-9,9,5.4,-5.4,.1,100);camera.position.set(0,17,12);camera.lookAt(0,0,0);
    scene.add(new T.HemisphereLight(0xfff4d8,0x35314c,2));const light=new T.DirectionalLight(0xffffff,1.2);light.position.set(-4,10,6);scene.add(light);
    const box=(x,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.65}));m.position.set(x,h/2,z);scene.add(m);return m;};
    box(-4.9,0,6.2,.25,10,'#e3c9a1');box(4.9,0,6.2,.25,10,'#e3c9a1');box(0,-4.8,16,.5,.25,'#815d50');box(0,4.8,16,.5,.25,'#815d50');box(-7.8,0,.25,.5,10,'#815d50');box(7.8,0,.25,.5,10,'#815d50');
    box(6.1,0,1.5,.15,1.5,'#ffd15f');
    for(let i=0;i<3;i++){const block=box(-1.2+i*1.2,0,1.15,.25,1.6,'#f6c45b');block.visible=false;blocks.push(block);}
    function figure(i,ghost){const group=new T.Group();const mat=new T.MeshStandardMaterial({color:color(i),transparent:ghost,opacity:ghost?.35:1});const body=new T.Mesh(new T.CylinderGeometry(.28,.36,.65,12),mat);body.position.y=.48;group.add(body);const head=new T.Mesh(new T.SphereGeometry(.24,12,8),mat);head.position.y=1;group.add(head);const parcel=new T.Mesh(new T.BoxGeometry(.37,.32,.3),new T.MeshStandardMaterial({color:'#f7c86b'}));parcel.position.set(0,.7,.35);group.add(parcel);group.userData.parcel=parcel;scene.add(group);return group;}
    scene.userData.figure=figure;scene.userData.box=box;scene.userData.pads=[];resize();return {dispose:dispose3d};
  }
  function dispose3d(){if(!renderer)return;scene?.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.dispose();}});renderer.dispose();renderer.domElement.remove();renderer=null;scene=null;actors=[];ghosts=[];}
  function makeFlat(){if(flat)return;flat=document.createElement('canvas');stage.prepend(flat);resize();}
  function resize(){if(!stage)return;const w=stage.clientWidth,h=stage.clientHeight;if(renderer && camera){renderer.setSize(w,h,false);const a=w/Math.max(1,h);camera.left=-Math.max(9,5.8*a);camera.right=-camera.left;camera.top=Math.max(5.8,9/a);camera.bottom=-camera.top;camera.updateProjectionMatrix();}if(flat){flat.width=Math.max(1,w*devicePixelRatio);flat.height=Math.max(1,h*devicePixelRatio);}}
  function draw3d(){if(!snap || !renderer)return;while(actors.length<snap.players.length){const i=actors.length;actors.push(scene.userData.figure(i,false));scene.userData.pads.push(scene.userData.box(-6.1,snap.players[i][4],.8,.09,.8,color(i)));}snap.players.forEach((p,i)=>{const a=actors[i];a.position.set(p[0],0,p[1]);a.visible=p[5];a.userData.parcel.visible=p[2];a.scale.setScalar(p[8]?1.25:1);});while(ghosts.length<snap.echoes.length){const i=snap.echoes[ghosts.length][0];ghosts.push(scene.userData.figure(i,true));}ghosts.forEach((a,i)=>{const p=snap.echoes[i];a.visible=!!p;if(p){a.position.set(p[1],0,p[2]);a.userData.parcel.visible=false;}});blocks.forEach((b,i)=>{b.visible=i<snap.bridge.length;if(b.visible)b.material.color.set(snap.bridge[i][1]?'#ffe5a1':'#f6c45b');});renderer.render(scene,camera);}
  function drawFlat(){if(!snap||!flat)return;const g=flat.getContext('2d'),w=flat.width,h=flat.height,sc=Math.min(w/17,h/11),x=v=>w/2+v*sc,y=v=>h/2+v*sc;g.fillStyle='#1d2337';g.fillRect(0,0,w,h);g.fillStyle='#e3c9a1';g.fillRect(x(-8),y(-5),6.2*sc,10*sc);g.fillRect(x(1.8),y(-5),6.2*sc,10*sc);const rect=(a,b,c,d,col)=>{g.fillStyle=col;g.fillRect(x(a),y(b),c*sc,d*sc);};rect(5.35,-.75,1.5,1.5,'#ffd15f');snap.bridge.forEach((b,i)=>rect(-1.8+i*1.2,-.8,1.15,1.6,b[1]?'#ffe5a1':'#f6c45b'));
    snap.players.forEach((p,i)=>{g.globalAlpha=.35;rect(-6.5,p[4]-.4,.8,.8,color(i));g.globalAlpha=1;});const dot=(p,i,alpha)=>{g.globalAlpha=alpha;g.fillStyle=color(i);g.beginPath();g.arc(x(p[0]),y(p[1]),.36*sc,0,Math.PI*2);g.fill();g.globalAlpha=1;};snap.echoes.forEach(e=>dot([e[1],e[2]],e[0],.35));snap.players.forEach((p,i)=>{if(p[5]){if(p[8]){g.strokeStyle='#ffffff';g.lineWidth=3;g.beginPath();g.arc(x(p[0]),y(p[1]),.5*sc,0,Math.PI*2);g.stroke();}dot(p,i,1);if(p[2])rect(p[0]-.15,p[1]-.15,.3,.3,'#f7c86b');}});}
  function loop(){draw3d();drawFlat();raf=requestAnimationFrame(loop);}
  function unmount(){clearInterval(timer);clearTimeout(noticeTimer);cancelAnimationFrame(raf);ro?.disconnect();removeEventListener('keydown',down);removeEventListener('keyup',up);removeEventListener('blur',blur);if(playing()){stick=[0,0];send();}dispose3d();flat?.remove();flat=null;stage=null;S=null;}
  return {mount,render,fast,unmount,turnText:s=>s.phase==='playing'?`📦 Time-Loop Couriers — loop ${s.couriers.loop} of 3`:null,myMove:s=>s.phase==='playing'&&s.couriers.me!=null,focus:true};
})();
