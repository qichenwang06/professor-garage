/* All six controls use the same physical arm graph for scrubbing and playback.
 * The elbow value is the driven hinge, whose crank angle is solved by the rig.
 * Limits describe a simulation envelope, never a pulse range for hardware. */
'use strict';
function createMovement({arms,redraw,choose,sideChanged,notify,clearance}) {
  const el=id=>document.getElementById(id), both=['left','right'];
  const driveList=[
    ['A','Chest chain',-30,108,54,'Motors'],
    ['B','Pinion 1',-60,60,46,'Pinions'],
    ['C','Pinion 2',-60,60,-46,'Pinions'],
    ['E','Elbow bend',0,85,60,'Elbow'],
    ['F','Forearm turn',-76,76,55,'Forearm'],
    ['W','Wrist bend',-42,42,32,'Wrist']
  ];
  const defs=Object.fromEntries(driveList.map(([key,label,min,max,peak,camera])=>[key,{key,label,min,max,peak,camera}]));
  const indices={E:2,F:3,W:4};
  const {shaftAngle,setShaft}=ProfessorRig;
  let side='left', current=null, rate=1, manualAt=-100, prevText='';
  const val=(a,k)=>indices[k]!=null ? a.q[indices[k]]:shaftAngle(a,k);
  const write=(a,k,v)=>{if(k in indices)a.q[indices[k]]=v;else setShaft(a,k,v)};
  const smooth=x=>x*x*(3-2*x);
  const active=()=>side==='both'?both:[side];
  const name=s=>s==='both'?'Both arms':s==='left'?'Left':'Right';
  const angle=v=>(Math.abs(v)<.05?0:Math.round(v*10)/10)+'°';
  function paintRange(input){
    const frac=(+input.value - +input.min)/(+input.max - +input.min);
    input.style.setProperty('--pct', Math.round(1000*frac)/10+'%');
  }
  function sync(){
    const sides=active();
    for(const [key,def] of Object.entries(defs)){
      const [a,b]=sides.map(s=>val(arms[s],key));
      const label=b!=null&&Math.abs(b-a)>.1?'L '+angle(a)+'  R '+angle(b):angle(a);
      if(def.output.textContent!==label)def.output.textContent=label;
      def.range.value=a;paintRange(def.range);
      const focus=(current?.key===key)||(current?.key==='pair'&&(key==='B'||key==='C'));
      def.row.classList.toggle('active',focus);
      const state=(focus&&current?.type==='solo'&&!current.paused)?'pause':'play';
      if(def.jog.dataset.state!==state){
        def.jog.dataset.state=state;def.jog.innerHTML=icon(state);
        def.jog.setAttribute('aria-label',(state==='pause'?'Pause ':'Demonstrate ')+def.label);
      }
    }
    redraw();
  }
  function switchSide(s,reframe=false){
    side=s;
    document.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)));
    if(reframe)sideChanged();sync();
  }
  function homeArms(){for(const a of Object.values(arms)){a.q=[0,0,0,0,0,0];applyArm(a)}}
  function guard(a,start){
    const end=a.q.slice();
    if(clearance){
      const adjusted=clearance.constrain(a,start,end);
      a.q=adjusted;
    }
    applyArm(a);
    return end.some((v,i)=>Math.abs(v-a.q[i])>.015);
  }
  function setDrive(key,request){
    stop();
    const d=defs[key];
    let blocked=false;
    for(const s of active()){
      const a=arms[s], start=a.q.slice();
      write(a,key,T.MathUtils.clamp(request,d.min,d.max));
      if(guard(a,start))blocked=true;
    }
    if(blocked && performance.now()-manualAt>750){
      notify('Travel limited to keep the arm clear.');manualAt=performance.now();
    }
    sync();
  }
  for(const def of Object.values(defs)){
    const {key:k,label,min,max}=def,row=document.createElement('div');
    row.className='drive';row.dataset.drive=k;
    row.innerHTML='<div class="driveRow"><button class="driveName" title="Frame this mechanism">'+label+'</button><output for="drive'+k+'"></output><button class="jog" title="Demonstrate '+label+'">'+icon('play')+'</button></div><input type="range" step=".5" value="0" id="drive'+k+'" aria-label="'+label+'" min="'+min+'" max="'+max+'">';
    el('drives').appendChild(row);
    Object.assign(def,{row,range:row.querySelector('input'),output:row.querySelector('output'),jog:row.querySelector('.jog')});
    def.range.oninput=()=>setDrive(k,+def.range.value);
    def.jog.onclick=()=>start('solo',k);
    row.querySelector('.driveName').onclick=()=>{stop();choose(def.camera)};
  }
  const steps=both.flatMap(s=>driveList.map(([key])=>({key,side:s}))).concat([
    {side:'both',key:'pair',values:[24,24],label:'Equal inputs · twist',camera:'Shoulders'},
    {side:'both',key:'pair',values:[16,-16],label:'Opposing inputs · tilt',camera:'Front'}
  ]);
  const stageSec=3.2, tourStart=steps.length*stageSec, tourEnd=tourStart+11.1;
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
  function stop(){if(!current)return;current=null;buttons();}
  function pause(){if(current){current.paused=!current.paused;buttons()}}
  function reset(){stop();homeArms();sync();}
  function start(type,k=null){
    if(current?.type===type&&(type!=='solo'||current.key===k)){pause();return;}
    stop();homeArms();
    current={type,t:0,total:type==='tour'?tourEnd:type==='solo'?4:44.74,key:k,index:-1,paused:false};
    if(type==='solo'){choose(defs[k].camera);current.label=name(side)+' · '+defs[k].label}
    if(type==='gesture'){switchSide('both');choose('Front');current.label='Reconstructed gesture'}
    if(type==='tour')switchSide('left');
    sample(0,true);buttons();
  }
  function sample(seconds,force=false){
    const m=current;if(!m)return;
    const previous=Object.values(arms).map(a=>a.q.slice());
    const t=m.t=T.MathUtils.clamp(seconds,0,m.total);
    if(m.type==='tour'){
      const i=Math.min(steps.length,Math.floor(t/stageSec)),step=steps[i];
      if(i!==m.index||force){
        homeArms();m.index=i;m.key=step?.key||null;
        if(step){
          const d=defs[step.key]||step;
          switchSide(step.side);m.label=name(side)+' · '+d.label;
          choose(d.camera,true);
        } else {switchSide('both');choose('Front',true)}
      }
      if(step){
        const u=T.MathUtils.clamp((t-stageSec*i-.38)/2.56,0,1);
        const amount=Math.sin(Math.PI*u)**2;
        for(const s of active()){
          const a=arms[s];
          if(step.values){write(a,'B',step.values[0]*amount);write(a,'C',step.values[1]*amount)}
          else write(a,step.key,defs[step.key].peak*amount);
        }
      }else{
        const u=t-tourStart;
        applyGestureFrame(T.MathUtils.clamp(u-.9,0,9));
        const blend=u<.9?smooth(u/.9):u>9.9?1-smooth((u-9.9)/1.2):1;
        for(const a of Object.values(arms))a.q=a.q.map(x=>x*blend);
        m.label=u>9.9?'Both arms · Return to Home':'Both arms · Gesture';
      }
    }else if(m.type==='gesture')applyGestureFrame(t);
    else {
      const def=defs[m.key],amount=Math.sin(Math.PI*t/m.total)**2;
      for(const s of active())write(arms[s],m.key,def.peak*amount);
    }
    Object.values(arms).forEach((a,i)=>{
      if(clearance?.constrainPlayback)a.q=clearance.constrainPlayback(a,previous[i],a.q);
      applyArm(a);
    });
    const str=m.label;
    if(str!==prevText){el('status').textContent=str;prevText=str;}
    el('seek').value=t;paintRange(el('seek'));el('clock').textContent=t.toFixed(1)+' / '+m.total.toFixed(1)+' s';
    sync();
  }
  function advance(dt){
    if(!current||current.paused)return false;
    sample(current.t+dt*rate);
    if(current.t>=current.total){
      const home=current.type!=='gesture';
      stop();if(home){homeArms();sync()}
    }
    return true;
  }
  el('seek').oninput=()=>{if(!current)return;current.paused=true;sample(+el('seek').value);buttons()};
  document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{stop();switchSide(b.dataset.side,true)});
  el('tour').onclick=()=>start('tour');
  el('gesture').onclick=()=>start('gesture');
  el('zero').onclick=reset;
  el('speed').onchange=()=>{rate=Number(el('speed').value)};
  switchSide(side);
  return {start,reset,advance,sync,stop,pause,sample,setDrive,defs,steps,get side(){return side},get state(){return current},setSide(s){stop();switchSide(s,true)}};
}
