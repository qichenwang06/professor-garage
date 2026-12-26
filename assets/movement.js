/* The two shoulder controls are output coordinates. The two pinions
 * are read-only, relative to home, seen from outside the selected arm.
 * All angles and limits are for the simulation only. */
'use strict';
function createMovement({arms,redraw,choose,sideChanged,notify,clearance}) {
  const el=id=>document.getElementById(id), both=['left','right'];
  const {shaftAngle,pairBounds:bounds,pairedStep,nextPair}=ProfessorRig;
  const driveList=[
    ['A','Chest chain',-30,108,54,'Motors'],
    ['R','Rotate arm',-bounds.roll,bounds.roll,46,'Pinions'],
    ['Y','Raise / lower',-bounds.down,bounds.up,16,'Pinions'],
    ['E','Elbow bend',0,85,60,'Elbow'],
    ['F','Forearm turn',-76,76,55,'Forearm'],
    ['W','Wrist bend',-42,42,32,'Wrist']
  ];
  const defs=Object.fromEntries(driveList.map(([key,label,min,max,peak,camera])=>[key,{key,label,min,max,peak,camera}]));
  const indices={A:0,R:1,Y:5,E:2,F:3,W:4},scale={A:1.5,Y:-1};
  const val=(q,k)=>q[indices[k]]*(scale[k]||1);
  const write=(q,k,v)=>{q[indices[k]]=v/(scale[k]||1)};
  const smooth=x=>x*x*(3-2*x);
  const active=()=>side==='both'?both:[side];
  const neutral=()=>[0,0,0,0,0,0];
  const name=s=>s==='both'?'Both arms':s==='left'?'Left':'Right';
  const angle=v=>String(Math.abs(v)<.05?0:Math.round(v*10)/10).replace('-','−')+'°';
  const signed=v=>(v>=.05?'+':'')+angle(v);
  const pending=new Map(),painted=new Map(),motion=new Map();
  let clearArrows,side='left',current=null,rate=1,manualAt=-1000,prevText='',limited=false;
  const paired=k=>k==='R'||k==='Y';
  function paintRange(input){
    const frac=(+input.value - +input.min)/(+input.max - +input.min);
    input.style.setProperty('--pct',Math.round(1000*frac)/10+'%');
  }
  // The arrows show direction of travel. The numbers are absolute readings
  // relative to neutral. For example a reversal through 0 is not a stall.
  const meter=el('pinionPair');
  function readPair(){
    const list=active();
    let moving='';
    for(const s of both){
      const row=el('pair-'+s),a=arms[s],step=motion.get(a);
      row.hidden=!list.includes(s);
      if(row.hidden)continue;
      if(step)moving=step.kind;
      for(const code of ['B','C']){
        const out=el(s+'-'+code),v=a.measured?.[code==='B'?'vb':'vc'];
        const dir=v==null?(step?.[code]||0):Math.abs(v)<.6?0:Math.sign(v);
        if(a.measured&&dir)moving=a.measured.vb*a.measured.vc>0?'R':'Y';
        const text=signed(a.measured?.[code]??shaftAngle(a,code)),glyph=dir>0?'↻':dir<0?'↺':'';
        if(out.textContent!==text)out.textContent=text;
        out.dataset.spin=glyph;
        const desc=dir>0?'clockwise':dir<0?'counterclockwise':'stopped';
        out.setAttribute('aria-label',name(s)+' pinion '+(code==='B'?1:2)+' '+text+', '+desc);
      }
    }
    meter.dataset.selection=side;
    const key=moving||current?.key;
    const state=list.some(s=>arms[s].measured?.stopped)?'Stopped':limited?'Pair limited':key==='R'?'Together':key==='Y'?'Opposite':'Linked';
    if(el('pairState').textContent!==state)el('pairState').textContent=state;
    meter.classList.toggle('limited',limited);
  }
  function sync(){
    const sides=active();
    for(const [key,def] of Object.entries(defs)){
      const [a,b]=sides.map(s=>val(arms[s].q,key));
      const label=b!=null&&Math.abs(b-a)>.1?'L '+angle(a)+'  R '+angle(b):angle(a);
      if(def.output.textContent!==label)def.output.textContent=label;
      def.range.value=a;paintRange(def.range);
      def.range.setAttribute('aria-valuetext',label);
      const focus=current?.key===key;
      def.row.classList.toggle('active',focus);
      const state=(focus&&current?.type==='solo'&&!current.paused)?'pause':'play';
      if(def.jog.dataset.state!==state){
        def.jog.dataset.state=state;def.jog.innerHTML=icon(state);
        def.jog.setAttribute('aria-label',(state==='pause'?'Pause ':'Demonstrate ')+def.label);
      }
    }
    readPair();redraw();
  }
  function switchSide(s,reframe=false){
    if(!both.includes(s)&&s!=='both')return;
    side=s;limited=false;
    document.querySelectorAll('#sides [data-side]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)));
    if(reframe)sideChanged();sync();
  }
  // Never mix a roll step with a fork step, even for seeks, a fast switch
  // between sliders in one redraw, or a reset from a compound pose.
  // Each leg passes independently through the swept clearance check.
  function commit(a,wanted,source){
    const start=a.q.slice(),from=painted.get(a)||start;
    if(!ProfessorRig.withinPair(wanted)){pending.delete(a);motion.delete(a);return true}
    const end=nextPair(start,wanted);
    const needSecond=!pairedStep(start,wanted);
    if(!pairedStep(from,end)){
      pending.set(a,{wanted,source});return false;
    }
    pending.delete(a);
    const checked=clearance?clearance.constrain(a,start,end):end;
    const blocked=checked.some((v,i)=>Math.abs(v-end[i])>1e-7);
    a.q=checked;
    if(!applyArm(a))return true;
    if(needSecond&&!blocked)pending.set(a,{wanted,source});
    const r=a.q[1]-from[1],y=(from[5]-a.q[5])*bounds.ratio;
    if(r||y)motion.set(a,{kind:r?'R':'Y',B:Math.sign(r+y),C:Math.sign(r-y)});
    else motion.delete(a);
    return blocked;
  }
  function presented(){
    let changed=false;
    for(const a of Object.values(arms)){
      const q=painted.get(a);
      if(q&&(a.q[1]!==q[1]||a.q[5]!==q[5]))changed=true;
      painted.set(a,a.q.slice());
    }
    if(changed&&motion.size){
      clearTimeout(clearArrows);
      clearArrows=setTimeout(()=>{motion.clear();readPair()},160);
    }
  }
  function setDrive(key,request){
    // Reject obsolete single-shaft commands before changing any pose.
    if(!Object.hasOwn(defs,key)||!Number.isFinite(request)){
      if(key==='B'||key==='C')notify('Pinions are linked. Use Rotate arm or Raise / lower.');
      return false;
    }
    stop();
    const d=defs[key];
    let blocked=false;
    for(const s of active()){
      const a=arms[s],target=(pending.get(a)?.wanted||a.q).slice();
      const other=key==='R'?Math.abs(target[5])*bounds.ratio:Math.abs(target[1]);
      const headroom=paired(key)?(bounds.roll-other)/(key==='Y'?bounds.ratio:1):Infinity;
      const v=T.MathUtils.clamp(request,Math.max(-headroom,d.min),Math.min(headroom,d.max));
      if(Math.abs(v-request)>1e-7)blocked=true;
      write(target,key,v);
      if(commit(a,target,'manual'))blocked=true;
    }
    limited=blocked&&paired(key);
    if(blocked&&performance.now()-manualAt>750){
      notify(limited?'Both pinions stopped at the travel limit.':'Travel limited to keep the arm clear.');manualAt=performance.now();
    }
    sync();return !blocked;
  }
  const hints={R:'Turn both pinions together to rotate the upper arm.',Y:'Turn the pinions in opposite directions to raise or lower the arm.'};
  for(const def of Object.values(defs)){
    const {key:k,label,min,max}=def,row=document.createElement('div');
    row.className='drive';row.dataset.drive=k;
    row.innerHTML='<div class="driveRow"><button class="driveName" title="Frame this mechanism">'+label+'</button><output for="drive'+k+'"></output><button class="jog" title="Demonstrate '+label+'">'+icon('play')+'</button></div><input type="range" step=".5" value="0" id="drive'+k+'" aria-label="'+label+'" min="'+min+'" max="'+max+'">';
    el('drives').appendChild(row);
    Object.assign(def,{row,range:row.querySelector('input'),output:row.querySelector('output'),jog:row.querySelector('.jog')});
    if(paired(k)){
      def.range.title=hints[k];
      def.range.setAttribute('aria-description',hints[k]);
      def.jog.title=hints[k];
      row.querySelector('.driveName').title='See the pinions. '+hints[k];
    }
    def.range.oninput=()=>setDrive(k,+def.range.value);
    def.jog.onclick=()=>start('solo',k);
    row.querySelector('.driveName').onclick=()=>{stop();choose(def.camera)};
    if(k==='Y')el('drives').appendChild(meter);
  }
  const steps=both.flatMap(s=>driveList.map(([key])=>({key,side:s}))).concat([
    {side:'both',key:'R',peak:-24,label:'Rotate together',camera:'Shoulders'},
    {side:'both',key:'Y',peak:12,label:'Raise and lower',camera:'Front'}
  ]);
  const stageSec=3.2,tourStart=steps.length*stageSec,tourEnd=tourStart+11.1;
  function buttons(){
    for(const id of ['tour','gesture']){
      const btn=el(id),running=current?.type===id;
      btn.querySelector('span').textContent=running?(current.paused?'Resume':'Pause')+(id==='tour'?' tour':' gesture'):id==='tour'?'Arm tour':'Play gesture';
      btn.querySelector('i').innerHTML=icon(running&&!current.paused?'pause':id==='tour'?'play':'wave');
    }
    el('track').hidden=!current;
    if(current)el('seek').max=current.total;
    sync();
  }
  function stop(){if(!current)return;current=null;pending.clear();motion.clear();buttons()}
  function pause(){if(current){current.paused=!current.paused;buttons()}}
  function reset(){
    stop();pending.clear();limited=false;
    for(const a of Object.values(arms))if(commit(a,neutral(),'reset'))notify('Reset stopped for clearance. Back the arm away first.');
    sync();
  }
  function start(type,k=null){
    if(!['tour','gesture','solo'].includes(type)||(type==='solo'&&!Object.hasOwn(defs,k)))return false;
    if(current?.type===type&&(type!=='solo'||current.key===k)){pause();return true;}
    stop();pending.clear();limited=false;prevText='';
    current={type,t:0,total:type==='tour'?tourEnd:type==='solo'?4:44.74,key:k,index:-1,paused:false};
    if(type==='solo'){choose(defs[k].camera);current.label=name(side)+' · '+defs[k].label}
    if(type==='gesture'){switchSide('both');choose('Front');current.label='Reconstructed gesture'}
    if(type==='tour')switchSide('left');
    sample(0,true);buttons();return true;
  }
  function sample(seconds,force=false){
    const m=current;if(!m||!Number.isFinite(seconds))return;
    const target={left:neutral(),right:neutral()};
    const t=m.t=T.MathUtils.clamp(seconds,0,m.total);
    function gesture(at,blend=1){
      const pose=gesturePose(at);
      for(const s of both)target[s]=pose[s].map(x=>x*blend);
    }
    if(m.type==='tour'){
      const i=Math.min(steps.length,Math.floor(t/stageSec)),step=steps[i];
      if(i!==m.index||force){
        m.index=i;m.key=step?.key||null;
        if(step){
          const d=defs[step.key];
          switchSide(step.side);m.label=name(side)+' · '+(step.label||d.label);
          choose(step.camera||d.camera,true);
        }else{switchSide('both');choose('Front',true)}
      }
      if(step){
        const u=T.MathUtils.clamp((t-stageSec*i-.38)/2.56,0,1);
        const amount=u===1?0:Math.sin(Math.PI*u)**2;
        for(const s of active())write(target[s],step.key,(step.peak??defs[step.key].peak)*amount);
      }else{
        const u=t-tourStart;
        const blend=u<.9?smooth(u/.9):u>9.9?1-smooth((u-9.9)/1.2):1;
        gesture(T.MathUtils.clamp(u-.9,0,9),blend);
        m.label=u>9.9?'Both arms · Return to Home':'Both arms · Gesture';
      }
    }else if(m.type==='gesture')gesture(t);
    else {
      const def=defs[m.key],amount=t===m.total?0:Math.sin(Math.PI*t/m.total)**2;
      for(const s of active())write(target[s],m.key,def.peak*amount);
    }
    limited=false;
    for(const s of both)if(commit(arms[s],target[s],'playback'))limited=paired(m.key);
    if(m.label!==prevText){el('status').textContent=m.label;prevText=m.label}
    el('seek').value=t;paintRange(el('seek'));el('clock').textContent=t.toFixed(1)+' / '+m.total.toFixed(1)+' s';
    sync();
  }
  function advance(dt){
    if(pending.size){
      // Snapshot the queue: a new leg always waits for its own paint.
      for(const [a,{wanted,source}] of Array.from(pending))if(commit(a,wanted,source)){
        limited=true;
        notify(source==='reset'?'Reset stopped for clearance. Back the arm away first.':'Both pinions stopped at the travel limit.');
      }
      sync();return true;
    }
    if(!current||current.paused)return false;
    sample(current.t+dt*rate);
    if(current&&current.t>=current.total&&!pending.size)stop();
    return true;
  }
  el('seek').oninput=()=>{if(!current)return;current.paused=true;sample(+el('seek').value);buttons()};
  document.querySelectorAll('#sides [data-side]').forEach(b=>b.onclick=()=>{stop();switchSide(b.dataset.side,true)});
  el('tour').onclick=()=>start('tour');
  el('gesture').onclick=()=>start('gesture');
  el('zero').onclick=reset;
  el('speed').onchange=()=>{rate=Number(el('speed').value)};
  switchSide(side);
  return {start,reset,advance,readPair,sync,presented,stop,pause,sample,setDrive,defs,steps,
    get side(){return side},get state(){return current},get settling(){return pending.size>0},setSide(s){stop();switchSide(s,true)}};
}

// Pinion close-up only. Project a witness on each real gear into the
// overlay, outside the CAD tree, so it never becomes a selectable part.
function createPairGauges({stage,arms,camera,manager,director}){
  const svg=(kind,parent,attributes={})=>{
    const element=document.createElementNS('http://www.w3.org/2000/svg',kind);
    for(const [k,v] of Object.entries(attributes))element.setAttribute(k,v);
    parent.appendChild(element);return element;
  };
  const overlay=svg('svg',stage,{id:'gearReadings','aria-hidden':'true'});
  const marks=[1,2].map(i=>{
    const group=svg('g',overlay);
    const arc=svg('path',group,{class:'dialArc'});
    const sector=svg('path',group,{class:'dialFill'});
    const dot=svg('circle',group,{class:'dialMark',r:4.4});
    const label=svg('g',group,{class:'dialTag'});
    svg('rect',label,{x:-35,y:-12,width:70,height:24,rx:12});
    const num=svg('text',label,{x:-23,y:4});num.textContent=i;
    const value=svg('text',label,{x:7,y:4});
    return {arc,sector,dot,label,value};
  });
  const local=new T.Vector3();
  return function paintPair(cut){
    const on=cut&&director.fixed&&!director.moving&&director.current==='Pinions';
    overlay.style.display=on?'block':'none';
    if(!on)return;
    const arm=arms[manager.side==='right'?'right':'left'],{sign,d}=arm;
    const w=stage.clientWidth,h=stage.clientHeight;
    const places=[];
    for(let i=0;i<2;i++){
      const {arc,sector,dot,value}=marks[i];
      const gear=i?d.gearB:d.gearA;
      const theta=arm.measured?.[i?'C':'B']??ProfessorRig.shaftAngle(arm,i?'C':'B');
      // +X of the gear points into the torso. Local -Z * side is
      // straight up at Home. Use the actual pose for the moving index.
      function point(a,r=.016){
        local.set(.0158,sign*r*Math.sin(a),-sign*r*Math.cos(a));
        local.applyMatrix4(gear.matrixWorld).project(camera);
        return [(1+local.x)*w/2,(1-local.y)*h/2];
      }
      const at=theta*Math.PI/180;
      const line=(a,b)=>'M'+Array.from({length:17},(_,k)=>point(a+(b-a)*k/16-at).map(x=>x.toFixed(2)).join(' ')).join('L');
      arc.setAttribute('d',line(-Math.PI/3,Math.PI/3));
      sector.setAttribute('d',line(0,at));
      const pos=point(0);
      dot.setAttribute('cx',pos[0]);dot.setAttribute('cy',pos[1]);
      const [x,y]=point(0,0);
      const radius=Math.hypot(pos[0]-x,pos[1]-y);
      places.push([x,y-radius-21]);
      value.textContent=(theta>.05?'+':'')+String(Math.abs(theta)<.05?0:+theta.toFixed(1)).replace('-','−')+'°';
    }
    const overlap=Math.max(0,76-(places[1][0]-places[0][0]));
    for(let i=0;i<2;i++){
      const [x,y]=places[i];
      const X=Math.max(38,Math.min(w-38,x+(i-.5)*overlap));
      marks[i].label.setAttribute('transform','translate('+X+' '+y+')');
    }
  };
}
