/* Positive X is the Professor's anatomical left. Camera poses are in metres. */
'use strict';
function createDirector({camera,controls,stage,arms,changeCutaway,redraw,side,viewChanged,earSide}) {
  const views = {
    Garage:[[-1.46,1.37,3.15],[.16,.89,0]],
    Full:[[-.7,1.19,3.365],[0,.885,0]],
    Front:[[0,1.21,3.44],[0,.885,0]],
    Rear:[[0,1.21,-3.44],[0,.885,0]],
    Face:[[-.295,1.713,.711],[0,1.664,.093]],
    Ear:[[.424,1.672,.11],[.038,1.671,.044]],
    Neck:[[.065,1.412,-.254],[0,1.611,.019]],
    Linkage:[[.029,1.841,-.143],[0,1.664,.076]],
    Portrait:[[-.342,1.627,1.216],[0,1.533,0]],
    NeckDrive:[[.082,1.416,.265],[0,1.38,.032]],
    Lean:[[-.143,1.421,-.197],[0,1.448,-.006]],
    Bracket:[[.224,1.418,.131],[0,1.369,.023]],
    Axle:[[-.041,1.36,-.27],[0,1.386,-.005]],
    Chest:[[.08,1.42,.86],[0,1.335,0]],
    Shoulders:[[.61,1.51,.47],[.203,1.35,0]],
    Motors:[[-.052,1.546,-.244],[.126,1.355,.013]],
    Pinions:[[.465,1.412,.037],[.212,1.373,0]],
    Elbow:[[.487,1.114,.427],[.233,1.166,.025]],
    Forearm:[[.297,.928,-.123],[.233,1.048,-.013]],
    Wrist:[[.368,.916,.065],[.233,.881,0]],
    Electronics:[[-.16,.70,-1.28],[0,.70,0]],
    Waist:[[.26,1.244,.436],[0,1.165,0]],
    LeanBody:[[-.44,1.446,1.41],[0,1.415,0]],
    Cradle:[[.004,1.154,.352],[0,1.144,.028]],
    SideLink:[[.305,1.212,.099],[.095,1.174,-.01]],
    OtherLink:[[-.305,1.212,.099],[-.095,1.174,-.01]],
    Left:[[3.46,1.235,.16],[0,.875,0]],
    Right:[[-3.46,1.235,.16],[0,.875,0]]
  };
  const primary=['Garage','Front','Rear','Chest'], autoCut=['Linkage','Lean','NeckDrive','Bracket','Chest','Motors','Pinions'], mirror=['Shoulders','Motors','Pinions','Elbow','Forearm','Wrist'];
  const nav=document.getElementById('viewList'), extra=document.getElementById('extraViews'), more=document.getElementById('more');
  let current='Garage',tween=null,fixed=true,fit=1, lastSize='';
  function menu(on){extra.hidden=!on;more.setAttribute('aria-expanded',String(on));}
  function quickViews(){
    nav.replaceChildren();extra.replaceChildren();
    const max=innerWidth<=385?2:innerWidth<=530?3:4;
    for(const name of Object.keys(views)){
      const b=document.createElement('button');
      b.type='button';b.textContent=({LeanBody:'Upper body',SideLink:'Left link',OtherLink:'Right link',Cradle:'Front links',Lean:'Lean servo',NeckDrive:'Neck drive',Bracket:'Drive side',Axle:'Rear axle'})[name]||name;b.dataset.view=name;
      b.onclick=()=>{choose(name);menu(false)};
      (primary.slice(0,max).includes(name)?nav:extra).appendChild(b);
    }
    mark();
  }
  function mark(){
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===current && fixed)));
    more.classList.toggle('active',fixed&&!!extra.querySelector('[aria-pressed=true]'));
    more.title=more.classList.contains('active')?current+' · more views':'More camera angles';
  }
  // Fixed close-ups track the selected elbow or wrist while either shoulder
  // moves. Any drag, zoom or pan releases the lock immediately.
  const followMap={Elbow:'elbow',Forearm:'forearm',Wrist:'wrist'};
  const origins={};let following=null;
  for(const a of Object.values(arms))for(const [view,part] of Object.entries(followMap))
    origins[a.name+view]=a[part].getWorldPosition(new T.Vector3());
  function follow(name){
    following=null;
    if(!followMap[name])return new T.Vector3();
    const a=arms[side()==='right'?'right':'left'],pivot=a[followMap[name]];
    const last=pivot.getWorldPosition(new T.Vector3());
    following={pivot,last};
    return last.clone().sub(origins[a.name+name]);
  }
  function composition(name){
    const [p,t]=views[name];const pos=new T.Vector3(...p),target=new T.Vector3(...t);
    if(name==='Ear'&&earSide?.()==='right'){pos.x*=-1;target.x*=-1}
    if(mirror.includes(name) && side()==='right'){pos.x*=-1;target.x*=-1;}
    const offset=follow(name);target.add(offset);pos.add(offset);
    const tall=['Full','Front','Garage','Left','Right','Rear'].includes(name);
    const ratio=stage.clientWidth/stage.clientHeight;
    const trace=document.body.classList.contains('tracing')&&!document.body.classList.contains('focus');
    const drawer=(document.body.classList.contains('headControls')||document.body.classList.contains('waistControls')||document.body.classList.contains('pairedView')||trace)&&!document.body.classList.contains('collapsed')&&!document.body.classList.contains('focus')&&stage.clientWidth<=600&&stage.clientHeight>600;
    const available=drawer ? stage.clientHeight-document.getElementById('panel').getBoundingClientRect().height-190 : stage.clientHeight;
    let factor=tall ? Math.max(1,.45/Math.max(.2,ratio)) : Math.max(1,(name==='Portrait'?.86:name==='Electronics'?.57:.88)/ratio);
    if(drawer)factor=Math.max(factor,stage.clientHeight/Math.max(205,available)*(name==='Linkage'?.86:.94));
    if(tall)factor*=fit;
    if(trace&&!drawer&&stage.clientWidth<=600&&stage.clientHeight>600&&tall)factor*=1.115;
    if(tall&&stage.clientWidth<=530&&ratio<.5)factor*=1.046;
    return {pos:pos.sub(target).multiplyScalar(factor).add(target),target};
  }
  function choose(name,instant=false,keepCut=false){
    if(!views[name])name='Garage';
    current=name;fixed=true;
    if(!keepCut){viewChanged?.(name);changeCutaway(autoCut.includes(name),name)}
    for(const [id,key] of [['seeFace','Face'],['seeEar','Ear'],['seeNeck','Neck'],['seeLinks','Linkage'],['seeDrive','NeckDrive'],['seeSide','Bracket'],['seeAxle','Axle'],['seeLean','Lean']])
      document.getElementById(id)?.classList.toggle('now',name===key);
    const {pos,target}=composition(name);
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      controls.target.copy(target);camera.position.copy(pos);tween=null;
      camera.lookAt(target);
    } else {
      const from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const to=new T.Spherical().setFromVector3(pos.clone().sub(target));
      to.theta=from.theta+Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta));
      tween={from,to,start:controls.target.clone(),target,t:0};
    }
    mark();redraw();
  }
  function advance(dt){
    let tracked=false;
    if(fixed && following){
      const f=following,delta=f.pivot.getWorldPosition(new T.Vector3()).sub(f.last);
      if(delta.lengthSq()>1e-16){
        f.last.add(delta);tracked=true;
        if(tween)tween.target.add(delta);
        else {camera.position.add(delta);controls.target.add(delta);}
      }
    }
    if(!tween)return tracked;
    const a=tween;a.t=Math.min(1,a.t+dt/.64);
    const s=a.t*a.t*(3-2*a.t), mix=(x,y)=>x+(y-x)*s;
    controls.target.lerpVectors(a.start,a.target,s);
    const radius=Math.exp(mix(Math.log(a.from.radius),Math.log(a.to.radius)));
    camera.position.setFromSpherical(new T.Spherical(radius,mix(a.from.phi,a.to.phi),mix(a.from.theta,a.to.theta))).add(controls.target);
    camera.lookAt(controls.target);
    if(a.t===1)tween=null;
    return true;
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    const desk=!matchMedia('(max-width:900px),(max-height:600px)').matches;
    const hud=!document.body.classList.contains('focus');
    const trace=hud&&document.body.classList.contains('tracing');
    const shift=(desk || (w>600&&w>h*.89)) && hud && !document.body.classList.contains('collapsed') ? (document.getElementById('panel').getBoundingClientRect().right+12)/2 : 0;
    const drawer=hud&&w<=600&&h>600&&(document.body.classList.contains('headControls')||document.body.classList.contains('waistControls')||document.body.classList.contains('pairedView')||trace)&&!document.body.classList.contains('collapsed');
    const vertical=drawer?(document.getElementById('panel').getBoundingClientRect().height+70-(document.body.classList.contains('tracing')?115:60))/2:hud&&w<=900&&h>600?(trace&&w<=600?-47:-12):0;
    const size=[w,h,shift,vertical,hud,trace].join('/');
    if(size===lastSize)return;
    lastSize=size;
    fit=hud?Math.max(1.017,.76/Math.max(.53,1-(h>600?205:117)/h)):.948;
    camera.setViewOffset(w,h,-shift,vertical,w,h);
    camera.updateProjectionMatrix();
    quickViews();
    if(fixed)choose(current,true,true);
    redraw();
  }
  controls.addEventListener('start',()=>{tween=null;fixed=false;document.querySelector('.headViews button.now')?.classList.remove('now');mark();redraw();});
  more.onclick=()=>menu(extra.hidden);
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#cameras'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
  return {choose,resize,advance,views,get current(){return current},get fixed(){return fixed},get moving(){return !!tween},sideChange(){if(fixed&&mirror.includes(current))choose(current)}};
}
