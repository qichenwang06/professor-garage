/* Static workshop entry point. All meshes and controls are loaded before this script. */
'use strict';
(() => {
 const el=id=>document.getElementById(id), stage=el('stage');
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
 renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));
 const canvas=renderer.domElement;stage.prepend(canvas);canvas.setAttribute('aria-label','Drag to orbit the Professor, scroll to zoom and click a part to inspect it.');
 const camera=new T.PerspectiveCamera(39,1,.005,25);
 camera.position.set(-1.45,1.37,3.15);
 const controls=new T.OrbitControls(camera,canvas);controls.target.set(0,.94,0);
 controls.enableDamping=true;controls.dampingFactor=.145;controls.minDistance=.08;controls.maxDistance=8;
 controls.minPolarAngle=.025;controls.maxPolarAngle=Math.PI*.82;controls.screenSpacePanning=true;
 controls.update();
 const exterior=assemble(),garage=buildGarage(T,scene);
 const lighting=window.buildLighting({T,renderer,scene,camera,garage,robot,exterior});
 const clearance=window.createClearance({T,robot,exterior,arms,applyArm,scene});
 const batching=window.buildBatches({T,robot,arms,exterior});
 let physics,headTools,match,needsPaint=true,dirtyShadow=true,manager,inspection,currentCut=false,lightState=false,hintTimeout=0,sceneStamp='';
 const redraw=()=>{needsPaint=true;};
 const notify=text=>{el('hint').textContent=text;el('hint').hidden=false;clearTimeout(hintTimeout);hintTimeout=setTimeout(()=>el('hint').hidden=true,2200)};
 // Ghost only the parts that hide the active mechanism. Other views keep the real assembly solid.
 const ghosted=new Map();
 function fade(group,alpha){
   if(!group)return;
   group.traverse(o=>{
     if(!o.isMesh||ghosted.has(o)||Array.isArray(o.material))return;
     const ghost=o.material.clone();ghost.transparent=true;ghost.opacity=alpha;ghost.depthWrite=false;
     ghosted.set(o,[o.material,o.castShadow]);o.userData.tourGhost=true;
     o.material=ghost;o.castShadow=false;
   });
 }
 // Open the rear wall in the lean detail. The far green wall and both
 // fixed seats remain visible, so the in-tube location is clear.
 const plane=new T.Plane(new T.Vector3(0,0,1),.002);
 function section(group){
   group.traverse(o=>{
     if(!o.isMesh||Array.isArray(o.material))return;
     const mat=o.material.clone();
     mat.clippingPlanes=[plane];mat.clipShadows=true;mat.side=T.DoubleSide;
     ghosted.set(o,[o.material,o.castShadow]);o.userData.tourGhost=true;
     o.material=mat;
   });
 }
 function cut(yes,view){
   inspection?.clear();
   currentCut=yes;
   for(const [o,[m,shadow]] of ghosted){o.material.dispose();o.material=m;o.castShadow=shadow;delete o.userData.tourGhost}
   ghosted.clear();
   el('cut').setAttribute('aria-pressed',String(yes));
   if(exterior.torso)exterior.torso.visible=!yes;
   exterior.saddle.visible=!yes||view==='Lean';
   renderer.localClippingEnabled=yes&&view==='Lean';
   // The lanyard hangs from that shell and would cover the chain from behind.
   if(exterior.strap)exterior.strap.visible=!yes;
   if(yes){
     if(view==='Linkage'||view==='Face'||document.body.classList.contains('headControls'))fade(exterior.head,.036);
     const a=arms[manager?.side==='right'?'right':'left'];
     if(view==='Motors')fade(a.backplate,.16);
     if(view==='Lean')section(exterior.sleeve);
     if(view==='Pinions'){
       for(const p of [a.d.bankA,a.d.bankB,a.carrier.getObjectByName('shoulderYoke'),a.axle||a.d.group.getObjectByName('shoulderAxle')])fade(p,.135);
     }
   }
   dirtyShadow=true;redraw();
 }
 const director=createDirector({camera,controls,stage,arms,changeCutaway:cut,redraw,side:()=>manager?.side||'left',
   earSide:()=>headTools?.fitted==='Left'?'right':'left',
   viewChanged:name=>{
     const pairChanged=document.body.classList.contains('pairedView')!==(name==='Pinions');
     document.body.classList.toggle('pairedView',name==='Pinions');
     if(['Pinions','Shoulders','Motors','Elbow','Forearm','Wrist'].includes(name)&&headTools?.state.page!=='arm')headTools?.show('arm',false);
     if(['Waist','Cradle','SideLink','OtherLink','LeanBody'].includes(name)&&headTools?.state.page!=='waist')headTools?.show('waist',false);
     if(pairChanged&&stage.clientWidth<=600)director.resize();
     exterior.matchPose?.(null,name);
     headTools?.viewChanged(name);
     if(name==='Ear'&&headTools?.fitted==='both')headTools.covers('Right');
     if(['Ear','Neck','NeckDrive','Bracket','Axle','Lean'].includes(name)&&headTools?.state.page!=='head')headTools?.show('head',false);
   }});
 manager=createMovement({arms,redraw,choose:director.choose,sideChanged:director.sideChange,notify,clearance});
 inspection=window.createInspector({T,canvas,camera,robot,arms,exterior,manager,redraw,notify,controls});
 const gauges=createPairGauges({stage,arms,camera,manager,director});
 const mobile=matchMedia('(max-width:900px),(max-height:600px)');
 function panel(visible){
   document.body.classList.toggle('collapsed',!visible);
   el('toggleDrives').setAttribute('aria-expanded',String(visible));director.resize();
 }
 function focus(visible){
   document.body.classList.toggle('focus',visible);el('unfocus').hidden=!visible;director.resize();redraw();
 }
 headTools=window.headTools({T,renderer,canvas,camera,exterior,manager,redraw,director,inspection,mobile,panel,notify});
 el('focus').onclick=()=>focus(true);el('unfocus').onclick=()=>focus(false);
 el('toggleDrives').onclick=()=>panel(true);el('collapse').onclick=()=>panel(false);
 el('info').onclick=()=>el('guide').showModal();el('dismiss').onclick=()=>el('guide').close();
 el('guide').onclick=e=>{if(e.target===el('guide')&&e.clientX<el('guide').getBoundingClientRect().left)el('guide').close()};
 el('home').onclick=()=>{
   headTools.reset(true);manager.reset();manager.setSide('left');inspection.clear();director.choose('Garage');el('hint').hidden=true;
 };
 el('lighting').onclick=()=>{lightState=!lightState;lighting.setInspection(lightState);el('lighting').setAttribute('aria-pressed',String(lightState));dirtyShadow=true;redraw()};
 el('cut').onclick=()=>cut(!currentCut,director.current);
 for(const id of ['tour','gesture'])el(id).addEventListener('click',()=>{if(mobile.matches)panel(false);inspection.clear()});
 mobile.addEventListener('change',()=>{if(!match?.active)panel(!mobile.matches)});
 canvas.addEventListener('pointerdown',()=>{if(!match?.active&&mobile.matches&&!headTools.state.trace)panel(false)});
 document.addEventListener('keydown',e=>{
   if(match?.keypress(e))return;
   if(e.altKey||e.metaKey||e.ctrlKey||el('guide').open||e.target.matches('select,input'))return;
   if(e.key==='Escape'){focus(false);inspection.clear();return}
   if(e.key===' '&&headTools.state.demo){e.preventDefault();headTools.halt();return}
   if(e.key===' '&&manager.state){e.preventDefault();manager.pause();return}
   const k=e.key.toLowerCase();
   if(k==='a')el('actuators').click();
   if(k==='p'){headTools.halt();match.enter()}
   if(k==='h')focus(!document.body.classList.contains('focus'));
   if(k==='r')el('home').click();
   if(k==='c')el('cut').click();
   if(k==='l')el('lighting').click();
 });
 controls.addEventListener('change',redraw);
 function resize(){
   if(match?.active){match.resize();return}
   renderer.setSize(stage.clientWidth,stage.clientHeight);
   director.resize();redraw();
 }
 panel(!mobile.matches);resize();
 new ResizeObserver(resize).observe(stage);
 physics=startProfessorPhysics({T,exterior,arms,manager,headTools,director,notify,redraw});
 const query=location.hash.slice(1).split('&');
 director.choose(Object.hasOwn(director.views,query[0])?query[0]:'Garage',true);
 if(query.includes('clean'))focus(true);
 if(query.includes('inspection'))el('lighting').click();
 // Screen refresh follows interaction or playback. Idle views consume no draw calls.
 let last=performance.now(),lastSim=0,tick=0,painting=false;
 function draw(){
   if(painting)return;
   painting=true;
   try{
     const stamp=[...arms.left.q,...arms.right.q,...Object.values(exterior.linkage.q)].join(',');
     dirtyShadow=dirtyShadow||stamp!==sceneStamp;sceneStamp=stamp;
     const lens=match?.active ? match.camera : camera;
     garage.update(lens);lighting.update?.(lens,dirtyShadow);
     renderer.shadowMap.needsUpdate=dirtyShadow;
     if(!match?.active)inspection?.update?.();
     renderer.render(scene,lens);
     if(!match?.active){headTools.paint();gauges(currentCut);manager.presented()}
     dirtyShadow=false;needsPaint=false;tick++;
   }finally{painting=false}
 }
 function update(now){
   const dt=Math.max(0,Math.min(.15,(now-last)/1000));last=now;
   if(!match?.active){
     // Scripted targets use the exact elapsed solver steps. A camera can
     // keep orbiting in wall time even when the mechanism runs slowly.
     const simTime=physics.snapshot?.time_s??0;
     const motionDt=Math.max(0,simTime-lastSim);
     lastSim=simTime;
     if(!physics.paused&&motionDt>0){
       if(headTools.advance(motionDt))needsPaint=true;
       if(manager.advance(motionDt))needsPaint=true;
     }
     if(physics.update(now,needsPaint)){needsPaint=true;dirtyShadow=true}
     if(director.advance(dt))needsPaint=true;
     controls.update();
   }
   if(needsPaint)draw();
   requestAnimationFrame(update);
 }
 renderer.shadowMap.autoUpdate=false;
 canvas.addEventListener('webglcontextrestored',()=>{dirtyShadow=true;redraw()});
 match=window.createPhotoMatch({T,renderer,scene,canvas,stage,arms,exterior,controls,lighting,garage,inspection,cut,
    getCut:()=>currentCut,view:()=>director.current,redraw,shadow:()=>{dirtyShadow=true},lightOn:()=>lightState,mobile,
    restoreLayout:wasMobile=>{if(mobile.matches!==wasMobile)panel(!mobile.matches);resize()}});
 window.simulation={physics,headTools,match,batching,scene,renderer,robot,arms,exterior,garage,camera,controls,lighting,manager,director,inspection,clearance,draw,redraw,
     pose:()=>Object.fromEntries(Object.keys(arms).map(s=>[s,ProfessorRig.diagnostics(s)])),get paints(){return tick},get cutaway(){return currentCut}};
 function openPreset(fields,start=false){
   const name=fields[0],requested=fields.find(k=>exterior.actuators.byId.has(k));
   if(name.startsWith('match/')){
     const code=name.slice(6);
     if(Object.hasOwn(window.ProfessorPhotos,code)||Object.hasOwn(window.ProfessorHeadViews,code)||Object.hasOwn(window.ProfessorChestViews,code)){
       headTools.halt();match.enter(code);
     }
     return;
   }
   if(!start){
     if(match.active){
       const url=location.href;
       match.leave();
       try{history.replaceState(null,'',url)}catch{}
     }
     manager.stop();headTools.halt();
     if(!requested&&!fields.includes('actuators'))headTools.trace(false);
     focus(fields.includes('clean'));
     director.choose(Object.hasOwn(director.views,name)?name:'Garage',true);
     if(lightState!==fields.includes('inspection'))el('lighting').click();
   }
   if(['Face','Linkage','Ear','Neck','NeckDrive','Bracket','Axle','Lean'].includes(name))headTools.show('head',false);
   const covers={leftOff:'Right',rightOff:'Left',open:'neither',fitted:'both'};
   const selection=fields.find(k=>Object.hasOwn(covers,k));
   if(selection){
     headTools.covers(covers[selection]);
     if(name==='Ear')director.choose('Ear',true,true);
   }
   if(name==='Pinions'&&!requested)manager.setSide(fields.includes('right')?'right':fields.includes('both')?'both':'left');
   if(fields.includes('actuators'))headTools.trace(true);
   if(requested){
     headTools.trace(true,requested);
     if(!['Ear','Neck','NeckDrive','Bracket','Axle','Lean'].includes(name)&&(exterior.actuators.byId.get(requested).view!==name||!['Face','Linkage'].includes(name)))headTools.frame();
   }
   if(fields.includes('servos')||requested==='neck-lean')headTools.mode('drives');
   if(fields.includes('drives'))panel(true);
   const trial=fields.find(k=>/^trial(17|18|19|20)$/.test(k));
   if(trial&&['SideLink','OtherLink','Cradle','Waist'].includes(name)){
     manager.reset();headTools.reset(false);headTools.show('waist',false);
     physics.trial(Number(trial.slice(5)),fields.includes('hold'),fields.includes('spring'));
     panel(true);
   }
   if(name==='Pinions'){
     if(fields.includes('rotate'))manager.start('solo','R');
     else if(fields.includes('raise'))manager.start('solo','Y');
   }
   if(fields.includes('replay')&&['Axle','Bracket','NeckDrive','Lean'].includes(name))headTools.replay();
 }
 new ResizeObserver(()=>{if(!match?.active)director.resize()}).observe(el('panel'));
 openPreset(query,true);
 window.addEventListener('hashchange',e=>openPreset(new URL(e.newURL).hash.slice(1).split('&')));
 draw();el('loading').hidden=true;last=performance.now();requestAnimationFrame(update);
})();
