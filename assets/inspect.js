/* Inspection uses the original parts, even when the visible draw is a merged batch.
 * All measurements and motion descriptions refer to this reconstruction. */
'use strict';
window.createInspector = function createInspector({T,canvas,camera,robot,exterior,manager,redraw,controls}) {
  const el=id=>document.getElementById(id), card=el('part'), scene=robot.parent;
  const compact=matchMedia('(max-width:900px),(max-height:600px)');
  const title=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const toggledOff=()=>document.body.classList.contains('focus');
  const label=key=>manager.defs[key].label;
  const ancestor=(o,test)=>{
    for(let p=o;p&&p!==robot;p=p.parent)if(test(p))return p;
    return null;
  };
  // B and C identify physical pinions. Both open the two paired controls.
  // Use the labels on the sliders throughout the card to avoid mixing the two.
  const shared='BC', wristNote='Both flanges turn together in the model. The physical coupling and driven side remain unverified.';
  const cadNotes={
    sprocket16:['Drive sprocket','A','The fixed chest servo turns this smaller wheel. The chain carries its motion up to the shoulder.'],
    sprocket24:['Shoulder sprocket','A','This wheel turns the motor plate. For every 90° at the smaller sprocket, the plate turns 60°.'],
    bevelPinion15:['Input pinion 1','B','Both pinions rotate the arm together, or turn in opposite directions to lift the fork. The first gear pair runs at half the pinion speed.'],
    bevelPinionB15:['Input pinion 2','C','The second motor turns with pinion 1 for rotation and against it for lift. Both stop together.'],
    bevelSide30:['Outer bevel gear 1','B','Pinion 1 drives this wheel. It turns with the inner wheel on the same sleeve.'],
    bevelSideAInner30:['Inner bevel gear 1','B','This wheel turns with the first outer gear and meshes with the upper arm’s output gear.'],
    bevelSideBOuter30:['Outer bevel gear 2','C','Pinion 2 drives this wheel. Both sleeves receive coordinated motion.'],
    bevelSideBInner30:['Inner bevel gear 2','C','This wheel turns with the second outer gear and meshes with the upper arm’s output gear.'],
    bevelOutput15:['Output bevel gear',shared,'The inner gears act on this wheel together. Equal inputs rotate the arm. Opposite inputs raise or lower it.'],
    shoulderCantilever:['Axle bracket',shared,'The bracket holds the transverse axle at the center of the rotating shoulder plate.'],
    shoulderAxle:['Transverse axle',shared],
    pinionBearingA:['Pinion 1 bearing','B','The bearing supports the first pinion where it passes through the moving shoulder assembly.'],
    pinionBearingB:['Pinion 2 bearing','C','The bearing supports the second pinion where it passes through the moving shoulder assembly.'],
    shoulderYoke:['Shoulder fork',shared,'The fork carries the output gear and upper arm. Opposite pinion inputs pivot the fork around the transverse axle.'],
    upperArmShaft:['Upper arm shaft',shared,'The output bevel gear twists the hex shaft. The elbow and forearm travel with it.'],
    upperServoCradle:['Elbow servo bracket','E','This bracket secures the elbow servo to the upper arm and locates its rotating crank.'],
    elbowBracket:['Elbow hinge bracket','E','The bracket supports the hinge pin at the end of the upper arm. The rocker pivots between its sides.'],
    elbowAxle:['Elbow hinge pin','E','The rocker and forearm pivot around this pin as the connecting rod moves.'],
    elbowServoCase:['Elbow servo','E','The housing stays on the upper arm. Its output turns the crank that pushes and pulls the elbow linkage.'],
    elbowDriveDisc:['Elbow drive disc','E','The perforated disc couples the servo output to the crank above it.'],
    elbowHorn:['Elbow crank','E','An offset ball joint turns the servo’s rotation into a push or pull on the connecting rod.'],
    upperBall:['Crank ball joint','E','The upper rod socket swivels on this ball as the crank turns.'],
    rodUpperSocket:['Upper rod socket','E','The socket swivels around the ball at the crank end, so the rod can change direction as the elbow bends.'],
    rodShaft:['Elbow pushrod','E','The crank pushes and pulls the rocker through this rod. The distance between the ball centers stays constant.'],
    rodLowerSocket:['Lower rod socket','E','The socket transmits the rod’s push and pull to the ball joint on the rocker.'],
    lowerBall:['Rocker ball joint','E','The lower socket pivots on this ball as the pushrod turns the rocker.'],
    elbowRocker:['Elbow rocker','E','The pushrod moves this lever about the hinge pin, swinging the forearm.'],
    elbowSideA:['Elbow side plate A','E','This side of the cradle moves with the rocker and supports the forearm assembly.'],
    elbowSideB:['Elbow side plate B','E','This opposite plate moves with the rocker and supports the forearm assembly.'],
    forearmServoCase:['Forearm servo','F','The case travels with the elbow. Its output drives the smaller shaft beside the forearm shaft.'],
    forearmDriveDisc:['Forearm drive disc','F','The disc connects the servo output to the input gear.'],
    spurInput11:['Driving spur gear','F','The servo turns this wheel. Its equal-size partner turns through the same angle in the opposite direction.'],
    spurOutput11:['Driven spur gear','F','The input gear turns this wheel in reverse at a 1:1 ratio, rotating the forearm shaft.'],
    forearmShaft:['Forearm shaft','F','The driven spur gear rolls the hex shaft and the wrist bracket together.'],
    wristCradle:['Wrist servo cradle','W','The bracket turns with the forearm. It holds the wrist servo while the output flanges rotate.'],
    wristServoCase:['Wrist servo','W','The housing sits across the end of the forearm. '+wristNote],
    wristDriveDiscA:['Wrist flange A','W',wristNote],
    wristDriveDiscB:['Wrist flange B','W',wristNote]
  };
  const areas=new Map([
    [exterior.head,'Head · Moving shell'],[exterior.linkage?.moving,'Head · Linkage'],[exterior.torso,'Chest shell'],[exterior.shelf,'Chest platform'],
    [exterior.neck,'Neck · Support and drive'],[exterior.leanRotor,'Neck · Lean pivot'],[exterior.saddle,'Neck · Fixed seats'],[exterior.waist,'Waist · Fixed'],[exterior.speaker,'Audio'],
    [exterior.frame,'Stand'],[exterior.maestro,'Servo control'],[exterior.controller,'Control board'],
    [exterior.amplifier,'Audio'],[exterior.battery,'Power'],[exterior.electronics,'Electronics'],
    [exterior.wiring,'Cable routing']
  ]);
  function exteriorNote(o){
    const area=ancestor(o,p=>areas.has(p)), info=ancestor(o,p=>p.userData.info)?.userData.info;
    if(!area||!info)return null;
    const type=areas.get(area);
    const status=area===exterior.wiring?'Illustrative routing':area===exterior.frame?'Fitted reconstruction':'Photo-based model';
    const name=info.name.replace(/^Native /,'').replace(/^forehead/,'Forehead').replace(/^rear shell/,'Rear head shell');
    return {name,type,detail:info.detail,source:status+' · '+info.source};
  }
  // Most secondary arm hardware lies under the shoulder differential in the
  // transform tree. Follow its local role instead of inheriting that broad tag.
  const driveFor={lift:'A',twist:shared,elbow:'E',forearm:'F',wrist:'W'};
  const actions={
    A:'The chain connects the fixed chest motor to the rotating shoulder plate.',
    B:'Pinion 1 always moves with pinion 2. They turn together to rotate the arm or in opposite directions to raise and lower it.',
    C:'Pinion 2 always moves with pinion 1. They turn together to rotate the arm or in opposite directions to raise and lower it.',
    BC:'The pinions always move as a pair. Opposite inputs lift the fork. Equal inputs rotate the upper arm.',
    E:'A crank and pushrod swing the rocker around the elbow hinge.',
    F:'A pair of equal spur gears turns the forearm shaft and wrist bracket.',
    W:wristNote
  };
  function hardwareNote(o){
    const d=o.userData;
    let name=o.name.split(' · ')[0], keys=d.drive||driveFor[d.key];
    const servo=ancestor(o,p=>/^(left|right) .+ servo$/.test(p.name));
    const chain=ancestor(o,p=>p.name==='Roller chain');
    const wire=d.flexible||name==='Three-way cable plug';
    if(wire){
      if(d.flexible)name=o.parent.name;
      const detail=name.endsWith('service loop')?'The loop flexes between a motor on the rotating plate and the fixed harness.':'This connector and lead show the local cable route. Contact assignments are unverified.';
      return {name,keys,detail,source:'Illustrative routing · P10-A028, A035'};
    }
    const annotated=chain||servo||ancestor(o,p=>p.name==='Wrist output')||(d.info?o:null);
    if(annotated){
      const info=annotated.userData.info;
      return {name:title(info.name.replace(/^(left|right) /,'')),detail:info.detail,
        source:'Fitted model · '+info.source,keys};
    }
    if(/^(Set screw seat|Recessed grub screw)/.test(name))name=ancestor(o,p=>/collar|retainer|shaft stop/i.test(p.name))?.name||name;
    if(/bearing race|bearing shield/i.test(name))name=o.parent.name;
    if(/^Elbow /.test(name))keys='E';
    if(/^Forearm /.test(name))keys='F';
    if(/^Wrist /.test(name))keys='W';
    if(/^(Cantilever|Yoke|Transverse|Pinion bearing|Bearing seal)/.test(name))keys=shared;
    const detail=/arbor|shelf|Printed motor foot|Gearbox flange/i.test(name)?
      'The shelf bracket holds the motor and supports the fixed arbor around which the shoulder carrier turns.':
      /bolt|screw|stud|standoff|locknut/i.test(name)?'This fastener is shown for context. '+actions[keys]:actions[keys];
    return {name,keys,detail,source:'Illustrative hardware · Fitted to the assembly'};
  }
  function describe(o){
    if(!o?.isMesh||o.userData.renderBatch)return null;
    const {cadKey,info,side}=o.userData;
    if(!side)return exteriorNote(o);
    const meta=window.ProfessorCAD.metadata[cadKey];
    let note;
    if(meta){
      const [base,keys,detail]=cadNotes[cadKey]||[meta.role,driveFor[o.userData.key]];
      const name=base+(meta.teeth?' · '+meta.teeth+' teeth':'');
      note={name,keys,detail:detail||info.detail,source:'JesseM reference CAD · Fusion '+meta.id};
    } else note=hardwareNote(o);
    const drives=/[BC]/.test(note.keys)?['R','Y']:Array.from(note.keys);
    const type=title(side)+' · '+(drives.length===2?'Differential':label(drives[0]));
    return {...note,type,side,drives};
  }

  // Raycast original geometry only. Layer 2 holds originals replaced in the
  // beauty pass by static batches, while layer 0 holds the moving mechanisms.
  const ray=new T.Raycaster(), pointer=new T.Vector2(), candidates=[], hits=[];
  ray.layers.enable(2);
  robot.traverse(o=>{
    if(!o.isMesh||o.userData.renderBatch||o.userData.decal||(!o.name&&!o.userData.info))return;
    candidates.push(o);
  });
  const eligible=new Set(candidates);
  function available(o){
    if(!eligible.has(o)||o.material?.visible===false||o.material?.opacity===0)return false;
    for(let p=o;p;p=p.parent){
      if(!p.visible||p.userData.tourGhost||p.userData.renderBatch)return false;
      if(p===robot)return true;
    }
    return false;
  }
  function hitTest(x,y){
    const r=canvas.getBoundingClientRect();
    if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)return null;
    pointer.set(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height);
    ray.setFromCamera(pointer,camera);
    ray.near=camera.near;ray.far=camera.far;
    hits.length=0;
    ray.intersectObjects(candidates,false,hits);
    return hits.find(h=>available(h.object))?.object||null;
  }

  // Each overlay shares geometry with just one original. The robot precedes
  // these root-level meshes in the scene, so the renderer updates its world
  // matrices first. Chain instances also share the live instance transforms.
  function highlight(color,opacity){
    const paint=new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,
      toneMapped:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    paint.color.convertSRGBToLinear();
    let source=null,overlay=null;
    const plain=new T.Mesh(undefined,paint);
    const chain=new T.InstancedMesh(plain.geometry,paint,1);
    return o=>{
      if(o===source)return;
      if(overlay)scene.remove(overlay);
      source=o;overlay=null;
      if(o){
        overlay=o.isInstancedMesh?chain:plain;
        overlay.name='Inspection overlay';
        overlay.geometry=o.geometry;
        overlay.matrixAutoUpdate=false;
        overlay.matrix=o.matrixWorld;
        overlay.frustumCulled=false;
        overlay.renderOrder=8;
        if(o.isInstancedMesh){overlay.instanceMatrix=o.instanceMatrix;overlay.count=o.count;}
        scene.add(overlay);
      }
      redraw();
    };
  }
  const warm=highlight(0xffba49,.43),cool=highlight(0x92f3dc,.28);
  let selected=null,hovered=null,gesture=null,hoverFrame=0;
  const tooltip=document.createElement('div');
  tooltip.id='inspectionTip';tooltip.hidden=true;tooltip.setAttribute('aria-hidden','true');
  document.body.appendChild(tooltip);
  const shortcuts=document.createElement('div');
  shortcuts.id='inspectionDrives';
  card.appendChild(shortcuts);
  card.setAttribute('aria-labelledby','partName');
  const style=document.createElement('style');
  style.textContent=[
    '#inspectionTip{position:fixed;z-index:12;pointer-events:none;background:#122420ed;color:#f7f7ec;'+
      'border:1px solid #d8f6ee45;border-radius:8px;padding:7px 10px;font-size:12px;'+
      'line-height:1.25;box-shadow:0 3px 12px #0002;max-width:230px}',
    'body.focus #inspectionTip{display:none}',
    '#part{max-height:calc(100% - 196px);overflow:auto;scrollbar-width:thin}',
    '#partType{padding-right:22px;text-transform:uppercase;letter-spacing:.13em}',
    '#inspectionDrives{display:flex;flex-wrap:wrap;gap:6px;margin-top:13px}',
    '#inspectionDrives:empty{display:none}',
    '#inspectionDrives button{font-size:12px;color:var(--gold);background:#ffce7612;'+
      'padding:8px 10px;gap:5px;min-height:32px}',
    '#inspectionDrives button:hover{background:#ffce7628}',
    '#inspectionDrives svg{width:14px;height:14px}',
    '@media (max-width:900px),(max-height:600px){'+
      '#part{padding:14px 16px;max-height:calc(100% - 118px - var(--inspection-bottom,82px));'+
       'width:min(320px,calc(100% - 28px))}'+
      '#part[data-edge=bottom]{top:auto;bottom:var(--inspection-bottom,82px)}'+
      '#part h2{font-size:17px;margin:6px 16px 6px 0}'+
      '#partDetail,#partSource{line-height:1.4}#partSource{padding-top:7px;margin-top:8px}'+
      '#inspectionDrives{margin-top:8px}#unpick{width:34px;height:34px;top:5px;right:10px}}',
    '@media(max-height:450px) and (min-width:540px){'+
      '#part,#part[data-edge]{top:62px;bottom:auto;width:min(300px,44vw);max-height:calc(100% - 142px)}'+
      '#part[data-edge=left]{left:var(--pad);right:auto;top:112px;max-height:calc(100% - 192px)}'+
      '#part[data-edge=right]{top:112px;max-height:calc(100% - 192px)}}'
  ].join('\n');
  document.head.appendChild(style);
  const transport=el('transport');
  function reserveTransport(){
    const below=innerHeight-transport.getBoundingClientRect().top+10;
    card.style.setProperty('--inspection-bottom',Math.ceil(below)+'px');
  }
  new ResizeObserver(reserveTransport).observe(transport);
  function resetHover(){
    if(hoverFrame){cancelAnimationFrame(hoverFrame);hoverFrame=0;}
    hovered=null;
    tooltip.hidden=true;
    cool(null);
    canvas.style.cursor='';
  }
  function clear(){
    resetHover();
    selected=null;
    warm(null);
    card.hidden=true;
    shortcuts.replaceChildren();
  }
  function revealDrive(key,side){
    const input=manager.defs[key].range;
    if(el('armPane').hidden)el('tabArm').click();
    if(manager.side!==side)manager.setSide(side);
    else manager.stop();
    if(compact.matches)clear();
    el('toggleDrives').click();
    input.focus({preventScroll:true});
    input.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function inspect(o,x=innerWidth/2,y=innerHeight/2){
    const note=available(o)&&describe(o);
    if(!note||toggledOff()){clear();return null;}
    resetHover();
    selected=o;
    warm(o);
    el('partType').textContent=note.type;
    el('partName').textContent=note.name;
    el('partDetail').textContent=note.detail;
    el('partSource').textContent=note.source;
    shortcuts.replaceChildren();
    for(const key of note.drives||[]){
      const btn=document.createElement('button');
      btn.type='button';
      btn.innerHTML=icon('sliders');
      btn.append(label(key));
      btn.title='Adjust '+note.side+' '+label(key).toLowerCase();
      btn.setAttribute('aria-label',btn.title);
      btn.onclick=()=>revealDrive(key,note.side);
      shortcuts.appendChild(btn);
    }
    reserveTransport();
    card.dataset.edge=innerHeight<=450&&innerWidth>=540?(x>innerWidth/2?'left':'right'):
      y<innerHeight/2?'bottom':'top';
    card.hidden=false;
    card.scrollTop=0;
    return note;
  }
  function showHover(x,y){
    if(exterior.tracing?.()||toggledOff()||gesture||manager.state&&!manager.state.paused){resetHover();return;}
    const o=hitTest(x,y);
    if(!o){resetHover();return;}
    if(o!==hovered){
      const note=describe(o);
      if(!note){resetHover();return;}
      hovered=o;
      cool(o===selected?null:o);
      tooltip.textContent=(note.side?title(note.side)+' · ':'')+note.name;
      tooltip.hidden=o===selected;
      canvas.style.cursor='pointer';
    }
    if(!tooltip.hidden){
      const left=x+tooltip.offsetWidth+25>innerWidth?x-tooltip.offsetWidth-15:x+15;
      const top=y+tooltip.offsetHeight+30>innerHeight?y-tooltip.offsetHeight-14:y+18;
      tooltip.style.left=Math.max(8,left)+'px';
      tooltip.style.top=Math.max(8,top)+'px';
    }
  }
  function update(){
    if(toggledOff()){
      if(selected||hovered)clear();
      return;
    }
    if(selected&&!available(selected))clear();
    if(hovered&&(!available(hovered)||manager.state&&!manager.state.paused))resetHover();
  }

  // OrbitControls owns camera gestures. A second contact, cancellation, or
  // crossing the drag threshold permanently disqualifies the current tap.
  const moved=e=>gesture&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>gesture.slop;
  document.addEventListener('pointerdown',e=>{
    resetHover();
    if(gesture||e.target!==canvas||e.button!==0||!e.isPrimary||toggledOff()){gesture=null;return;}
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,slop:e.pointerType==='touch'?9:5};
  },true);
  document.addEventListener('pointermove',e=>{
    if(gesture&&e.pointerId===gesture.id&&moved(e))gesture=null;
    if(e.target!==canvas||e.buttons||e.pointerType==='touch'||gesture)return;
    if(hoverFrame)cancelAnimationFrame(hoverFrame);
    hoverFrame=requestAnimationFrame(()=>{hoverFrame=0;showHover(e.clientX,e.clientY);});
  });
  document.addEventListener('pointerup',e=>{
    const tap=gesture&&e.pointerId===gesture.id&&e.target===canvas&&e.button===0&&!moved(e);
    gesture=null;
    if(tap&&exterior.traceTap?.(e.clientX,e.clientY))return;
    if(tap)inspect(hitTest(e.clientX,e.clientY),e.clientX,e.clientY);
  });
  function cancel(){gesture=null;resetHover();}
  document.addEventListener('pointercancel',cancel);
  window.addEventListener('blur',cancel);
  canvas.addEventListener('pointerleave',resetHover);
  controls.addEventListener('change',resetHover);
  el('unpick').onclick=clear;
  el('focus').addEventListener('click',clear);
  el('toggleDrives').addEventListener('click',()=>{if(compact.matches)clear();});
  return {clear,describe,hitTest,inspect,update,get selected(){return selected},get hovered(){return hovered}};
};
