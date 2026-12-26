/* Head panel and through-cover actuator tracing.
   Traces borrow the actual meshes and their world matrices. The scene graph,
   body materials, picking data and visibility of the CAD solids stay intact. */
(function(host){
'use strict';
host.headTools=function({T,renderer,canvas,camera,exterior,manager,redraw,director,inspection,mobile,panel,notify}){
 const $=id=>document.getElementById(id),h=exterior.linkage,M=host.ProfessorMotion;
 const {list,owners,byId}=exterior.actuators;
 const visible=$('actuators'),select=$('traceSelect'),box=$('tracePanel');
 const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
 const state={trace:false,id:'',page:'arm',mode:'pose',demo:null};
 const earCovers=$('earCovers');
 const housing=exterior.head.children.filter(o=>o.userData.cover);
 const covered=new Set();
 for(const root of housing)root.traverse(o=>{if(o.isMesh)covered.add(o)});
 function fitted(m){
    if(!covered.has(m))return true;
    for(let p=m;p;p=p.parent)if(p.userData.cover)return p.visible;
    return true;
 }
 function covers(value){
   earCovers.value=value;
   for(const root of housing)root.visible=value==='both'||value.toLowerCase()===root.userData.cover;
   inspection.clear();redraw();
 }
 earCovers.onchange=()=>{
   covers(earCovers.value);
   if(director.current==='Ear'&&director.fixed&&earCovers.value!=='both')director.choose('Ear');
 };
 const overlays=[],scenes=[],cache=new Map(),ray=new T.Raycaster(),ndc=new T.Vector2();
 ray.layers.enable(2);
 // A shallow key light on each pass preserves tooth profiles and screw heads
 // even on the side of the model away from the workshop lamps.
 const colors=[0x91bddb,0x19d1bf,0xffac3b],materials=[];
 for(const [j,color] of colors.entries()){
   const scene=new T.Scene(),light=new T.DirectionalLight(0xffffff,.66);
   const c=new T.Color(color).convertSRGBToLinear();
   const mat=new T.MeshPhongMaterial({color:c,emissive:c.clone().multiplyScalar(.17),shininess:30,
     specular:0x343434,side:T.DoubleSide,toneMapped:false,opacity:j===0?.19:1,transparent:j===0});
   scene.add(new T.HemisphereLight(0xffffff,0x8b9baf,.46),light);
   scenes.push({scene,light});materials.push(mat);
 }
 // Reuse one section material per color so the overlay follows the
 // same rear opening when the sleeve is shown as a cutaway.
 const sectionMaterials=materials.map(mat=>mat.clone());
 function ink(m,layer){
   if(!cache.has(m)){
     const o=m.isInstancedMesh?new T.InstancedMesh(m.geometry,materials[layer],m.count):new T.Mesh(m.geometry,materials[layer]);
     if(m.isInstancedMesh)o.instanceMatrix=m.instanceMatrix;
     o.frustumCulled=false;o.matrixAutoUpdate=false;cache.set(m,o);
   }
   const o=cache.get(m);
   o.material=materials[layer];scenes[layer].scene.add(o);
   overlays.push({o,m,layer});
 }
 function paint(){
   if(!state.trace)return;
   for(const {o,m,layer} of overlays){
     const planes=m.material?.clippingPlanes;
     if(planes?.length){
       sectionMaterials[layer].clippingPlanes=planes;
       o.material=sectionMaterials[layer];
     }else o.material=materials[layer];
     o.visible=fitted(m);
     if(o.geometry!==m.geometry)o.geometry=m.geometry;
     o.matrix.copy(m.matrixWorld);o.matrixWorldNeedsUpdate=true;
     if(m.isInstancedMesh){o.instanceMatrix=m.instanceMatrix;o.count=m.count}
   }
   const was=renderer.autoClear;
   renderer.autoClear=false;
   try{
     for(const {scene,light} of scenes){
       if(scene.children.length===2)continue;
       light.position.set(-.48,.86,.6).applyQuaternion(camera.quaternion);
       // Show the whole mechanism through its shell but preserve real depth
       // between a disc, its socket and the case immediately underneath it.
       if(scene!==scenes[2].scene||scenes[1].scene.children.length===2)renderer.clearDepth();
       renderer.render(scene,camera);
     }
   }finally{renderer.autoClear=was}
 }
 const pad=n=>n.toString().padStart(2,'0');
 select.add(new Option('All '+list.length+' actuators',''));
 let group;
 list.forEach((d,i)=>{
   if(d.area!==group?.label){
     group=document.createElement('optgroup');group.label=d.area;select.appendChild(group);
   }
   const txt=d.area.endsWith('arm')?d.area.split(' ')[0]+' '+d.name.toLowerCase():d.name;
   group.appendChild(new Option(pad(i+1)+'  '+txt,d.id));
 });
 function trace(on,id=''){
   const item=byId.get(id);
   state.trace=!!on;state.id=on&&item?id:'';
   box.hidden=!on;pressed('actuators',on);select.value=state.id;
   document.body.classList.toggle('tracing',on);
   for(const {o} of overlays)o.removeFromParent?o.removeFromParent():o.parent.remove(o);
   overlays.length=0;inspection.clear();
   if(on){
     $('traceLegend').hidden=!item;
     box.classList.remove('details');$('traceNote').setAttribute('aria-expanded',String(matchMedia('(min-width:601px) and (min-height:601px)').matches));
     $('traceState').textContent=item?.status||'';
     $('traceText').textContent=item?.detail||'Pick a gold motor or choose one above to follow its drive path.';
     if(item){
       for(const g of item.carried)ink(g,0);
       for(const g of item.driven)ink(g,1);
       for(const g of item.motor)ink(g,2);
     }else for(const m of owners.keys())ink(m,2);
   }
   director.resize();sync();redraw();
 }
 function frame(){
   const item=byId.get(state.id);
   if(!item){director.choose('Front');return}
   if(item.area==='Waist')show('waist',false);
   if(item.area==='Head & neck'){show('head',false);if(item.id==='neck-lean')mode('drives')}
   if(item.area.endsWith('arm')){
     show('arm',false);manager.setSide(item.id.split('-')[0]);
   }
   director.choose(item.view);
 }
 $('traceNote').onclick=()=>{
   box.classList.toggle('details');
   $('traceNote').setAttribute('aria-expanded',String($('traceText').getClientRects().length>0));
 };
 visible.onclick=()=>trace(!state.trace);
 $('hideTrace').onclick=()=>trace(false);
 $('frameTrace').onclick=frame;
 select.onchange=()=>{trace(true,select.value);frame()};
 exterior.tracing=()=>state.trace;
 const targets=Array.from(owners.keys());
 exterior.traceTap=(x,y)=>{
   if(!state.trace)return false;
   const r=canvas.getBoundingClientRect();
   ndc.set(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height);
   ray.setFromCamera(ndc,camera);
   const hit=ray.intersectObjects(targets,false)[0];
   if(hit){
     const id=owners.get(hit.object);
     trace(true,id===state.id?'':id);
     const d=byId.get(id);
     if(d.area==='Waist')show('waist',false);
     if(d.area==='Head & neck')show('head',false);
     if(d.area.endsWith('arm')){show('arm',false);manager.setSide(id.split('-')[0])}
   }
   return true;
 };
 const labels={turn:'Turn',nod:'Nod',tilt:'Tilt',lean:'Neck lean',a:'Head A',b:'Head B',yaw:'Neck turn'};
 const keys=()=>state.mode==='pose'?['turn','nod','tilt','lean']:['turn','a','b','lean'];
 const angle=v=>(Math.abs(v)<.005?'0':(+v.toFixed(2)).toString().replace('-','−'))+'°';
 const normal='Estimated angles · Lean servo inside the green tube.';
 const replayButton=$('chestReplay'),clipAt=name=>host.ProfessorChestClips[name==='Bracket'||name==='Lean'?'Axle':name];
 function viewChanged(name){
    if(state.demo?.clip)halt();
    replayButton.title=clipAt(name)?.channel==='lean'?'Replay the hand lean at 00:53–00:59':'Replay the collar turn at 00:08–00:11';
 }
 function replay(){
   if(state.demo?.clip){halt();return}
   manager.stop();if(director.current!=='Lean')mode('pose');
   if(!clipAt(director.current))director.choose('NeckDrive',true);
   const clip=clipAt(director.current),k=clip.channel;
   // Drive one degree of freedom from each observed interval. The same
   // solver and collision guard are used as for hand-adjusted positions.
   if(move('pose',{turn:0,nod:0,tilt:0,lean:0,[k]:clip.values[0]}).error)return;
   state.demo={clip,k,t:0,mode:'pose'};sync();
 }
 let rows=[];
 function message(error){
   $('headStatus').textContent=error||normal;
   $('headStatus').classList.toggle('blocked',!!error);
 }
 function sync(){
   const q=h.q,clip=state.demo?.clip;
   if(replayButton.getAttribute('aria-pressed')!==String(!!clip)||!$('replayIcon').childElementCount){
     pressed('chestReplay',!!clip);$('replayIcon').innerHTML=icon(clip?'pause':'play');
     $('replayLabel').textContent=clip?'Stop':'Replay';
   }
   if(clip){
     $('headStatus').textContent='00:'+String((clip.at+state.demo.t).toFixed(2)).padStart(5,'0')+' · '+(clip.channel==='lean'?'Hand lean':'Collar turn')+' · Estimated angle';
   }else if(!$('headStatus').classList.contains('blocked'))message(null);
   for(const {k,range,output,jog,row} of rows){
     range.value=q[k];
     range.style.setProperty('--pct',(50+50*q[k]/M.limits[k])+'%');
     output.textContent=angle(q[k]);range.setAttribute('aria-valuetext',output.textContent);
     const running=state.demo?.k===k;
     const picked=state.trace&&state.id===({a:'head-a',b:'head-b',turn:'neck',lean:'neck-lean'})[k];
     row.classList.toggle('active',!!(picked||running));
     if(jog.dataset.action!==(running?'pause':'play')){
       jog.dataset.action=running?'pause':'play';
       jog.innerHTML=icon(jog.dataset.action);jog.setAttribute('aria-label',(running?'Pause ':'Play ')+labels[k]);
     }
   }
   for(const value of $('headValues').querySelectorAll('output')){
     const k=value.dataset.angle;value.textContent=angle(q[k]);
   }
   redraw();
 }
 function halt(){state.demo=null;sync()}
 function move(mode,request){
   const result=h.move(mode,request);
   if(result.error)state.demo=null;
   message(result.error);sync();
   return result;
 }
 function start(k){
   if(state.demo?.k===k){halt();return}
   manager.stop();
   let goal=({nod:6,turn:24,tilt:7,lean:8,a:31,b:31})[k];
   const value=h.q[k];
   if(Math.abs(value-goal)<Math.abs(value+goal))goal=-goal;
   state.demo={k,value,goal,t:0,mode:state.mode};
   sync();
 }
 function advance(dt){
   const d=state.demo;if(!d)return false;
   if(d.clip){
      const {values:v,fps,at,to}=d.clip;
      d.t=Math.min(to-at,d.t+dt);
      const j=Math.min(v.length-1,d.t*fps),i=Math.floor(j);
      move('pose',{[d.k]:v[i]+(v[Math.min(i+1,v.length-1)]-v[i])*(j-i)});
      if(d.t>=to-at)halt();
      return true;
   }
   d.t=Math.min(4,d.t+dt);
   const u=Math.sin(pi*d.t/4)**2;
   move(d.mode,{[d.k]:d.value+u*(d.goal-d.value)});
   if(d.t>=4)halt();
   return true;
 }
 const pi=Math.PI;
 function mode(next){
   halt();state.mode=next;
   const pose=next==='pose';
   pressed('poseMode',pose);pressed('servoMode',!pose);
   const controls=$('headRanges');controls.replaceChildren();
   rows=keys().map(k=>{
     const row=document.createElement('div'),limit=M.limits[k];
     const label=!pose&&k==='turn'?labels.yaw:labels[k];
     row.className='drive';row.dataset.head=k;
     row.innerHTML='<div class="driveRow"><label class="driveName" for="head-'+k+'">'+label+'</label><output for="head-'+k+'"></output><button class="jog" title="Play or pause '+label+'"></button></div><input id="head-'+k+'" aria-label="'+label+'" type="range" step="0.01" min="-'+limit+'" max="'+limit+'">';
     controls.appendChild(row);
     const range=row.querySelector('input'),jog=row.querySelector('button'),output=row.querySelector('output');
     range.oninput=()=>{state.demo=null;manager.stop();move(next,{[k]:+range.value})};
     jog.onclick=()=>start(k);
     return {k,range,jog,output,row};
   });
   $('headValues').innerHTML=(pose?['turn','a','b','lean']:['turn','nod','tilt','lean']).map(k=>
       '<div><span>'+(pose&&k==='turn'?'Turn':k==='lean'?'Lean':labels[k])+'</span><output data-angle="'+k+'"></output></div>').join('');
   sync();
 }
 function show(page,reframe=true){
   const isHead=page==='head';
   const isWaist=page==='waist';
   state.page=page;pressed('tabArm',page==='arm');pressed('tabHead',isHead);pressed('tabWaist',isWaist);
   $('armPane').hidden=page!=='arm';$('headPane').hidden=!isHead;$('waistPane').hidden=!isWaist;
   document.body.classList.toggle('waistControls',isWaist);
   if(reframe&&isWaist){manager.stop();director.choose('Waist')}
   document.body.classList.toggle('headControls',isHead);
   if(!isHead)halt();
   if(reframe&&isHead){
     manager.stop();
     if(!['Linkage','Ear','Neck','NeckDrive','Bracket','Axle','Lean'].includes(director.current))director.choose('Face');
   }
   if(reframe&&page==='arm'&&['Waist','SideLink','OtherLink','Cradle','Linkage','Face','Ear','Neck','NeckDrive','Bracket','Axle','Lean'].includes(director.current))director.choose('Front');
   $('panel').scrollTop=0;
   director.resize();sync();
 }
 $('tabWaist').onclick=()=>show('waist');
 $('tabHead').onclick=()=>show('head');$('tabArm').onclick=()=>show('arm');
 $('poseMode').onclick=()=>mode('pose');$('servoMode').onclick=()=>mode('drives');
 $('seeEar').onclick=()=>director.choose('Ear');
 $('seeDrive').onclick=()=>director.choose('NeckDrive');
 $('seeSide').onclick=()=>director.choose('Bracket');
 $('seeAxle').onclick=()=>director.choose('Axle');
 $('seeLean').onclick=()=>director.choose('Lean');
 replayButton.onclick=replay;
 $('seeNeck').onclick=()=>director.choose('Neck');
 $('seeFace').onclick=()=>director.choose('Face');
 $('seeLinks').onclick=()=>director.choose('Linkage');
 function reset(home=false){
   state.demo=null;h.reset();message(null);
   if(home){covers('both');trace(false);mode('pose');show('arm',false)}
   sync();
 }
 $('zero').addEventListener('click',()=>reset());
 $('tour').addEventListener('click',()=>halt());
 $('gesture').addEventListener('click',()=>halt());
 $('photo').addEventListener('click',()=>halt());
 mode('pose');
 return {state,covers,replay,viewChanged,get fitted(){return earCovers.value},trace,frame,paint,sync,halt,start,advance,show,mode,move,reset,get count(){return overlays.length}};
};
})(window);
