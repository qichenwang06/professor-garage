/* Calibrated views. The normal director and playback clock are suspended while
   this sheet owns the canvas. The live model shares one rigid pose and one lens
   with the reference in pair, wipe and overlay modes. No resampling of geometry. */
'use strict';
// The three consecutive construction stills show the shoulder plates with
// pinions stacked and the outboard arms absent. A quarter turn is exactly
// six pitches on the upper wheel. This is an assembly index only. It never
// issues a command, advances a running chain or expands the motion limits.
window.recallPhotoAssembly = function(arms,id) {
  const early=['A026','A027','A028'].includes(id);
  const tied=early||id==='A024'||id==='A025';
  for(const lead of arms.left.shoulder.parent.children){
    if(lead.name==='Shelf servo lead')lead.visible=!tied;
    if(/^Pinion [12] service loop$/.test(lead.name))lead.visible=!early;
  }
  for(const a of Object.values(arms)){
    const index=early?-a.sign*Math.PI/2:0;
    a.shoulder.rotation.x=index;a.harness(index);
    for(const o of [a.d.bankA,a.d.bankB,a.carrier,a.axle,...a.support.children.filter(
       c=>/^(Transverse shaft stop|Exposed transverse axle end|Yoke journal)$/.test(c.name))])o.visible=!early;
  }
};
window.createPhotoMatch = function({T,renderer,scene,canvas,stage,arms,exterior,controls,lighting,garage,
                                   inspection,cut,getCut,view,redraw,shadow,lightOn,mobile,restoreLayout}) {
 const $=id=>document.getElementById(id), box=$('photoStudio'), display=$('pDisplay'),
    frame=$('pFrames'),screen=$('pScreen'),source=$('pImage'),events=$('pEvents'),photos={...window.ProfessorPhotos,...window.ProfessorHeadViews,...window.ProfessorChestViews},
    archive=Object.keys(window.ProfessorPhotos),service=Object.keys(window.ProfessorHeadViews),
    chest=Object.keys(window.ProfessorChestViews),ids=[...archive,...service,...chest], list=$('pViews'), mix=$('pMix'), picker=$('pReference'),prior=new Map();
 const localFiles=new Map(),first='A032';
 // Selected photos use local blob URLs. No upload or server lookup.
 const clamp=(v,a,b)=>Math.min(Math.max(v,a),b),push=(b,on)=>b.setAttribute('aria-pressed',String(on));
 const camera=new T.PerspectiveCamera(42,1,.003,25);
 const orbit=new T.OrbitControls(camera,events);
 orbit.enabled=false;orbit.minDistance=.035;orbit.maxDistance=8;orbit.enableDamping=false;
 orbit.addEventListener('change',()=>{if(active && mode==='orbit')redraw()});
 let active=false, mode='pair',id=first,guide=false,imgRequest=0,restore,zoom=1,cx=.5,cy=.5,preset='Fit',
     lastPhoto=first,actual='prior',wanted='prior',studyLight=false,restoreHash='',ready=false;
 let last={bw:1,bh:1,sw:1,sh:1,mw:1,mh:1},origin=0,closeAfter=null;
 const tips=new Map(), mixState={wipe:50,fade:46};
 const modeButtons=Array.from(box.querySelectorAll('button[data-mode]'));
 for(const [name,codes] of [['Workshop photos',archive],['Head and neck',service],['Chest drive',chest]]){
   const group=document.createElement('optgroup');group.label=name;
   for(const code of codes)group.appendChild(new Option((photos[code].caption||code)+'  ·  '+photos[code].name,code));
   if(codes.length)list.appendChild(group);
 }
 function settings(){
   const v=photos[id];camera.up.fromArray(v.up);camera.position.fromArray(v.position);
   camera.fov=v.fov;camera.zoom=1;camera.clearViewOffset();camera.aspect=v.aspect[0]/v.aspect[1];
   orbit.target.fromArray(v.target);
   camera.lookAt(orbit.target);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 }
 const staged=new Map();
 function assemblyStage(bare=false){
   // A020 predates installation of the shoulder powertrain. Restore the
   // regular visibility of every branch on the next view or on exit.
   for(const [o,visible] of staged)o.visible=visible;
   staged.clear();
   if(!bare)return;
   const live=[exterior.head,exterior.torso,exterior.neck,exterior.saddle,exterior.leanRotor,exterior.linkage.moving,exterior.strap];
   for(const o of exterior.torso.parent.children)if(!live.includes(o)){
     staged.set(o,o.visible);o.visible=false;
   }
 }
 const originalLabel=(k,v=photos[k])=>v.kind||(v.service&&k.includes('-')?'Frame':'Photo');
 const past=v=>v.drive?'Earlier model · V6':v.service?'Earlier model · V5':'Earlier model';
 function syncFrame(){
   assemblyStage();
   const v=photos[id],g=exterior.head;
   const ears=v.ears||'both';
   for(const cover of g.children)if(cover.userData.cover)
     cover.visible=ears==='both'||cover.userData.cover===ears.toLowerCase();
   camera.near=v.service ? .002 : .003;
   camera.updateProjectionMatrix();
   lighting.setInspection(!!v.service);
   if(v.service){
     window.recallPhotoAssembly(arms,v.assembly||id);
     exterior.matchPose?.(null,v.assembly||id);
     assemblyStage(v.assembly==='A020');
     exterior.linkage.preview(v.pose);
     scene.updateMatrixWorld(true);shadow();redraw();return;
   }
   exterior.linkage.preview(window.ProfessorMotion.home);
   exterior.linkage.moving.visible=false;
   if(!prior.has(g))prior.set(g,[g.position.clone(),g.quaternion.clone()]);
   const [pos,q]=prior.get(g);
   g.position.copy(pos);g.quaternion.copy(q);
   // Independent static orientation for each reference, around the upper mount.
   // The normal arm tour never extrapolates these into powered neck movement.
   const pose=v.pose;
   if(pose){
      const r=new T.Quaternion().setFromEuler(new T.Euler(...pose.rotation.map(x=>x*Math.PI/180),'YXZ'));
      g.position.copy(new T.Vector3(...pose.pivot).multiplyScalar(.001));
      g.quaternion.premultiply(r);
   }
   window.recallPhotoAssembly(arms,id);
   exterior.matchPose?.(pose,id);scene.updateMatrixWorld(true);shadow();redraw()
 }
 function renderMarks(){
   const v=photos[id], [w,h]=v.aspect,enabled=guide && mode!=='orbit';
   $('pMarks').disabled=mode==='orbit';push($('pMarks'),enabled);
   for(const s of [$('pSourceMarks'),$('pModelMarks')]){s.toggleAttribute('hidden',!enabled);s.replaceChildren()}
   if(!enabled)return;
   const mark=(svg,x,y,model,text)=>{
     const n=document.createElementNS('http://www.w3.org/2000/svg','circle');
     n.setAttribute('cx',x);n.setAttribute('cy',y);n.setAttribute('r',model?3.3:4.7);
     n.setAttribute('stroke',model?'#74f5dc':'#ffce76');n.setAttribute('fill','#091c2277');
     n.setAttribute('stroke-width',1.4);n.setAttribute('aria-label',text);
     const title=document.createElementNS('http://www.w3.org/2000/svg','title');
     title.textContent=text;n.appendChild(title);svg.appendChild(n)
   };
   camera.updateMatrixWorld(true);
   for(const [label,x,y,z,u,r] of [...v.picks,...(v.headPicks||[])]){
     const p=new T.Vector3(x,y,z).multiplyScalar(.001).project(camera);
     mark($('pSourceMarks'),(u/w-cx)*last.sw+last.bw/2,(r/h-cy)*last.sh+last.bh/2,false,label);
     mark($('pModelMarks'),(1+p.x)*last.bw/2,(1-p.y)*last.bh/2,true,label)
   }
 }
 function blend(){
    const v=+mix.value/100;
    mix.style.setProperty('--pct',mix.value+'%');
    $('pMixValue').textContent=mix.value+'%';
    $('pDivider').hidden=mode!=='wipe';
    $('pDivider').style.left=mix.value+'%';
    $('pModel').style.clipPath=mode==='wipe'?'inset(0 0 0 '+mix.value+'%)':'';
    $('pModel').style.opacity=mode==='fade'?v:1;
 }
 function resize(){
   if(!active)return;
   const [w,h]=photos[id].aspect, W=display.clientWidth, H=display.clientHeight;
   if(!(W&&H))return;
   const pair=mode==='pair',gap=W>720?12:6;
   const col=Math.min((W-gap)/(2*w),H/h),row=Math.min(W/w,(H-gap)/(2*h));
   const stacked=pair&&row>col*1.01;
   const mw=Math.floor(pair&&!stacked?(W-gap)/2:W),mh=Math.floor(stacked?(H-gap)/2:H);
   const scale=Math.min(mw/w,mh/h),z=mode==='orbit'?1:zoom;
   const sw=w*scale*z,sh=h*scale*z,bw=Math.min(mw,Math.round(sw)),bh=Math.min(mh,Math.round(sh));
   last={mw,mh,bw,bh,sw,sh,scale,stacked};
   const clip=(c,b,s)=>b>=s?.5:clamp(c,.5*b/s,1-.5*b/s);
   cx=clip(cx,bw,sw);cy=clip(cy,bh,sh);
   frame.style.width=(pair&&!stacked?2*bw+gap:bw)+'px';frame.style.height=(stacked?2*bh+gap:bh)+'px';
   for(const el of [$('pPhoto'),$('pModel')]){el.style.width=bw+'px';el.style.height=bh+'px'}
   for(const el of [$('pSourceMarks'),$('pModelMarks')]){el.style.width=bw+'px';el.style.height=bh+'px'}
   const ox=cx*sw-bw*.5,oy=cy*sh-bh*.5;
   source.style.width=sw+'px';source.style.height=sh+'px';
   source.style.transform='translate('+(-ox)+'px,'+(-oy)+'px)';
   const right=$('pRightLabel');right.style.top=stacked?bh+gap+7+'px':'';
   if(mode!=='orbit'){
     // The supplied screenshot is a crop with an off-centre principal point.
     const [dx,dy]=photos[id].offset||[0,0];
     camera.setViewOffset(sw,sh,ox-dx*sw/w,oy-dy*sh/h,bw,bh);camera.aspect=sw/sh;camera.updateProjectionMatrix();
   }else {
     camera.clearViewOffset();camera.aspect=bw/bh;camera.updateProjectionMatrix()
   }
   const old=renderer.getSize(new T.Vector2());
   if(old.x!==bw||old.y!==bh)renderer.setSize(bw,bh,false);
   $('pScale').textContent=Math.round(zoom*100)+'%';$('pMinus').disabled=zoom<=1.0001;$('pPlus').disabled=zoom>=7.999;
   $('pHead').hidden=!photos[id].head;$('pChest').textContent=photos[id].service?'Detail':id==='A025'?'Gears':'Chest';
   for (const key of ['Fit','Head','Chest']) push($('p'+key),preset===key);
   blend();renderMarks();redraw();
 }
 function crop(key){
   const v=photos[id];preset=key;
   if(key==='Fit'){zoom=1;cx=cy=.5}
   else{
     const b=key==='Head'?v.head:v.chest;if(!b)return;
     const [w,h]=v.aspect;
     zoom=clamp(Math.min(last.mw/(w*b[2]),last.mh/(h*b[3]))/last.scale,1,8);
     cx=b[0];cy=b[1]
   }
   resize();tip();
 }
 function zoomBy(factor,x,y){
   const {sw,sh,bw,bh}=last;
   const next=clamp(zoom*factor,1,8);preset=next===1?'Fit':'';
   if(x!=null){
     const a=$('pModel').getBoundingClientRect(),b=$('pPhoto').getBoundingClientRect();
     const r=x>=a.left&&y>=a.top?a:b;
     cx+=(x-r.left-bw/2)*(1-zoom/next)/sw;
     cy+=(y-r.top-bh/2)*(1-zoom/next)/sh
   }
   zoom=next;resize();tip()
 }
 function tip(msg){
   const missing=wanted==='original'&&actual==='prior';
   let t=mode==='orbit'?'Drag to orbit. Scroll to zoom. Choose Pair to compare again.':
         guide?(actual==='prior'?'Gold marks the measured image points, including on the earlier render. Green marks the new model.':'Gold marks the source. Green marks the 3D projection.'):
         missing?(photos[id].drive?'The left view is V6. Open the local chest review image to compare the source.':photos[id].service?'The earlier view is V5. Open a local review JPEG to compare the real robot.':'Showing the earlier model. Open the original JPEGs to compare photos.'):
         zoom>1.001?'Drag to pan both views. Scroll to zoom.':'Scroll to zoom both views. Use ← and → to change views.';
   $('pHint').textContent=msg||t;
   $('pBlend').hidden=!!msg||!['wipe','fade'].includes(mode);
   $('pHint').hidden=!$('pBlend').hidden;
   $('pBlendName').textContent=mode==='wipe'?'Divider':'Model opacity';
   $('pLeftLabel').textContent=ready?(actual==='original'?originalLabel(id)+' '+(photos[id].caption||id):past(photos[id])):'Opening…';
   $('pLeftLabel').hidden=mode==='orbit';
   $('pRightLabel').textContent=mode==='orbit'?'Free orbit':'Live 3D';
   $('pPhoto').hidden=mode==='orbit';$('pPhoto').setAttribute('aria-hidden',String(mode==='orbit'))
 }
 function setMode(next){
   const wasOrbit=mode==='orbit',old=mode;
   if(['wipe','fade'].includes(old))mixState[old]=+mix.value;
   mode=next;box.dataset.mode=mode;orbit.enabled=next==='orbit';tips.clear();
   if(wasOrbit||next==='orbit')settings();
   for(const button of modeButtons)push(button,button.dataset.mode===mode);
   for(const key of ['.pFraming','.pZoom'])box.querySelector(key).hidden=mode==='orbit';
   $('pRelock').hidden=mode!=='orbit';
   if(mixState[next]!=null)mix.value=mixState[next];
   if(wasOrbit){zoom=1;cx=cy=.5;preset='Fit'}
   resize();if(next!=='orbit'&&['Head','Chest'].includes(preset))crop(preset);tip()
 }
 function details(on){
    $('pNotes').hidden=!on;$('pInfo').setAttribute('aria-expanded',String(on));
    if(!on)return;
    const v=photos[id];$('pCode').textContent=(v.service?'':'P10-')+(v.caption||id)+'   /   '+v.side;
    $('pTitle').textContent=v.name;$('pExplanation').textContent=v.notes;
    const lines=[['Image',v.aspect.join(' × ')+' px'],['Camera XYZ',v.position.map(x=>x.toFixed(2)).join(', ')+' m'],
       ['Vertical field of view',v.fov.toFixed(1)+'°'],['Framing landmarks',v.picks.length],
       ['Median offset',v.median.toFixed(1)+' px · '+(100*v.median/Math.max(...v.aspect)).toFixed(2)+'% of long edge']];
    if(v.service){
      lines[0][0]=originalLabel(id);
      if(v.drive)lines.push(['Neck lean',Number(v.pose.lean.toFixed(1))+'° estimate']);
      lines.push(['Turn, nod, tilt',[v.pose.turn,v.pose.nod,v.pose.tilt].map(a=>Number(a.toFixed(1))+'°').join(' / ')],
        ['Covers',({both:'Both fitted',Right:'Left off',Left:'Right off',neither:'Both removed'})[v.ears]]);
    }
    if(v.headPicks?.length)lines.push(['Head landmarks',v.headPicks.length],
        ['Head median',v.headMedian.toFixed(1)+' px · '+(100*v.headMedian/Math.max(...v.aspect)).toFixed(2)+'% of long edge']);
    $('pMetrics').replaceChildren();
    for(const [name,value] of lines){
       const t=document.createElement('dt'),d=document.createElement('dd');
       t.textContent=name;d.textContent=value;$('pMetrics').append(t,d)
    }
    $('pReadout').href=v.drive?'docs/chest-review.html#'+id:v.service?'docs/head-review.html#v'+id:'docs/photo-match.html#'+id;
    $('pReadout').textContent=v.drive?'See the chest revision ↗':'See the before and after measurements ↗';
    const scale=v.drive&&v.kind==='Frame'?2:1;
    $('pPrivacy').textContent='This view starts with an earlier render. A local image stays in this tab. Choose a matching '+v.aspect.map(n=>n*scale).join(' × ')+' image named '+id+(v.kind==='Screenshot'?'.png.':'.jpg.');
 }
 async function localURL(code){return localFiles.get(code)||null}
 async function refreshImage(){
    const seq=++imgRequest,key=id,v=photos[id],latest=()=>seq===imgRequest&&active;
    ready=false;source.style.opacity=0;tip();
    const file=await localURL(key).catch(()=>null);
    if(!latest())return;
    const choice=picker.options[0];choice.disabled=!file;
    choice.textContent=originalLabel(key)==='Frame'?'Video frame':v.kind==='Screenshot'?'Your screenshot':'Original photo';
    picker.options[1].textContent=past(v);
    const load=url=>new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=url
    });
    let im=null,original=wanted==='original'&&!!file;
    if(original)im=await load(file);
    if(!latest())return;
    if(!im&&original)choice.disabled=true;
    if(!im){original=false;im=await load('previews/previous/'+key+'.webp')}
    if(!latest())return;
    actual=original?'original':'prior';picker.value=actual;
    if(!im){tip('Reference unavailable. Choose an image named for '+id+'.');return}
    source.src=im.src;source.alt=v.name+(original?' · '+originalLabel(key).toLowerCase():' · earlier 3D reconstruction');
    source.style.opacity=1;ready=true;tip()
 }
 function setView(code){
   if(!Object.hasOwn(photos,code))return;
   id=code;list.value=code;lastPhoto=id;settings();syncFrame();
   preset='Fit';zoom=1;cx=cy=.5;tips.clear();
   if(mode==='orbit')setMode('pair');
   refreshImage();resize();details(!$('pNotes').hidden);tip();
   try{history.replaceState(null,'','#match/'+id)}catch{}
 }
 // Cycle within a series so the last still rejoins the first.
 function step(dir){
   const series=photos[id].drive?chest:photos[id].service?service:archive;
   setView(series[(series.indexOf(id)+dir+series.length)%series.length])
 }
 // Entering a reference photo changes two static poses, not servo
 // commands. Restore a combined pose in paired steps as well.
 function referenceArm(a,pose){
   a.q=window.ProfessorRig.nextPair(a.q,pose);applyArm(a);
   a.q=pose.slice();applyArm(a);
 }
 const chestStart={Lean:'5331',NeckDrive:'chest-0288',Bracket:'chest-1375',Axle:'chest-1620'};
 function enter(code=chestStart[view()]?chestStart[view()]:service.length&&['Ear','Neck','Linkage'].includes(view())?(view()==='Neck'?'5316':'5318'):lastPhoto){
    if(active){setView(code);return}
    window.simulation?.physics?.survey(true);
    closeAfter=document.activeElement;
    restoreHash=location.hash.startsWith('#match/')?'':location.hash;
    restore={covers:exterior.head.children.filter(o=>o.userData.cover).map(o=>[o,o.visible]),mobile:mobile.matches,cut:getCut(),qs:Object.values(arms).map(a=>a.q.slice()),enabled:controls.enabled};
    controls.enabled=false;inspection.clear();cut(false);
    // The survey views are independent historical compositions. Suppress
    // the working linkage and use its neutral shell frame for the survey.
    if(exterior.linkage){
      exterior.linkage.moving.visible=false;
      const {pos,rot}=exterior.linkage.transforms(window.ProfessorMotion.home);
      prior.set(exterior.head,[pos.clone(),rot.clone()]);
      exterior.head.position.copy(pos);exterior.head.quaternion.copy(rot);
    }
    studyLight=lightOn();if(studyLight)lighting.setInspection(false);
    for(const a of Object.values(arms))referenceArm(a,[0,0,0,0,0,0]);
    active=true;box.hidden=false;document.body.classList.add('matching');screen.appendChild(canvas);
    $('stage').inert=true;$('hud').inert=true;
    mode='pair';guide=false;setMode('pair');setView(code);$('pClose').focus({preventScroll:true})
 }
 function leave(){
    window.simulation?.physics?.survey(false);
    if(!active)return;
    for(const [g,[p,q]] of prior){g.position.copy(p);g.quaternion.copy(q)}
    for(const [o,on] of restore.covers)o.visible=on;
    assemblyStage();prior.clear();window.recallPhotoAssembly(arms,null);exterior.matchPose?.(null,view());exterior.linkage?.restore();
    active=false;imgRequest++;tips.clear();details(false);box.hidden=true;orbit.enabled=false;
    $('stage').inert=false;$('hud').inert=false;document.body.classList.remove('matching');
    stage.prepend(canvas);source.removeAttribute('src');
    Object.values(arms).forEach((a,i)=>referenceArm(a,restore.qs[i]));
    cut(restore.cut,view());controls.enabled=restore.enabled;
    lighting.setInspection(studyLight);
    restoreLayout(restore.mobile);shadow();redraw();
    try{history.replaceState(null,'',location.pathname+location.search+restoreHash)}catch{}
    (closeAfter?.closest?.('#hud')?closeAfter:$('photo')).focus({preventScroll:true})
 }
 const dist=()=>{const [a,b]=[...tips.values()];return Math.hypot(b.x-a.x,b.y-a.y)};
 events.addEventListener('wheel',e=>{
   if(mode==='orbit')return;e.preventDefault();
   zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?15:1),-130,130)*.0026),e.clientX,e.clientY)
 },{passive:false});
 events.addEventListener('pointerdown',e=>{
   if(mode==='orbit'||e.button!==0)return;
   events.setPointerCapture(e.pointerId);tips.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(tips.size===2)origin=dist()
 });
 events.addEventListener('pointermove',e=>{
   if(!tips.has(e.pointerId))return;
   const p=tips.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;
   p.x=e.clientX;p.y=e.clientY;
   if(tips.size===2){const d=dist();if(d>1&&origin>1)zoomBy(d/origin);origin=d}
   else if(tips.size===1&&zoom>1){cx-=dx/last.sw;cy-=dy/last.sh;preset='';resize()}
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])events.addEventListener(type,e=>tips.delete(e.pointerId));
 const handle=$('pDivider'), drag=e=>{
   if(!handle.hasPointerCapture(e.pointerId))return;
   const r=frame.getBoundingClientRect();mix.value=Math.round(100*clamp((e.clientX-r.left)/r.width,0,1));blend();
 };
 handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);drag(e)};handle.onpointermove=drag;
 mix.oninput=blend;
 $('pInfo').onclick=()=>details($('pNotes').hidden);$('pDismiss').onclick=()=>details(false);
 $('pClose').onclick=leave;$('photo').onclick=()=>enter();
 $('pPrev').onclick=()=>step(-1);$('pNext').onclick=()=>step(1);list.onchange=()=>setView(list.value);
 picker.onchange=()=>{wanted=picker.value;refreshImage()};
 $('pLoad').onclick=()=>$('pFiles').click();
 $('pFiles').onchange=async e=>{
    const files=[...e.target.files];e.target.value='';let added=0,which;
    for(const file of files){
      const code=file.name.match(/(?:^|[^a-z0-9])(chest-(?:screen|A0(?:20|27)|\d{4})|A\d{3}|53\d{2}(?:-\d{4})?)(?![0-9])/i)?.[1].toUpperCase();
      const shot=file.name.match(/-f(\d{4})\.jpe?g$/i);
      const match=shot?'CHEST-'+shot[1]:code;
      const key=ids.find(k=>k.toUpperCase()===match);
      if(!key||!/\.(jpe?g|png)$/i.test(file.name)||!['image/jpeg','image/png'].includes(file.type)||file.size>40000000)continue;
      const probe=new Image(), url=URL.createObjectURL(file);
      const ok=await new Promise(resolve=>{
        probe.onload=()=>resolve(true);probe.onerror=()=>resolve(false);probe.src=url;
      });
      const [w,h]=photos[key].aspect;
      const sizes=photos[key].drive&&photos[key].kind==='Frame'?[1,2]:[1];
      if(!ok||!sizes.some(s=>probe.naturalWidth===w*s&&probe.naturalHeight===h*s)){URL.revokeObjectURL(url);continue}
      if(localFiles.has(key))URL.revokeObjectURL(localFiles.get(key));
      localFiles.set(key,url);which=key;added++;
    }
    if(!active)return;
    if(!added){tip('Choose a matching JPEG or PNG named for this view, such as '+id+(photos[id].kind==='Screenshot'?'.png.':'.jpg.'));return}
    wanted='original';setView(localFiles.has(id)?id:which)
 };
 $('pPlus').onclick=()=>zoomBy(1.35);$('pMinus').onclick=()=>zoomBy(1/1.35);
 $('pMarks').onclick=()=>{guide=!guide;renderMarks();tip()};
 $('pRelock').onclick=()=>{settings();resize()};
 for(const k of ['Fit','Head','Chest'])$('p'+k).onclick=()=>crop(k);
 for(const b of modeButtons)b.onclick=()=>setMode(b.dataset.mode);
 events.ondblclick=()=>{if(mode==='orbit')$('pRelock').click();else crop('Fit')};
 new ResizeObserver(()=>{if(active){resize();if(['Head','Chest'].includes(preset))crop(preset)}}).observe(display);
 function keypress(e){
   if(!active)return false;
   if(e.key==='Escape'){e.preventDefault();if(!$('pNotes').hidden)details(false);else leave();return true}
   if(e.metaKey||e.altKey||e.ctrlKey)return true;
   if(e.target.matches('input,select'))return true;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
   if(e.key.toLowerCase()==='r'){if(mode==='orbit')$('pRelock').click();else crop('Fit')}
   if(e.key.toLowerCase()==='g')$('pMarks').click();
   if(e.key.toLowerCase()==='p')leave();
   return true
 }
 window.addEventListener('hashchange',()=>{const key=location.hash.slice(7);if(location.hash.startsWith('#match/')&&Object.hasOwn(photos,key))enter(key);else if(active)leave()});
 return {enter,leave,setView,setMode,resize,keypress,camera,get active(){return active},get mode(){return mode},get code(){return id},get ready(){return ready},get source(){return actual}}
};
