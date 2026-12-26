'use strict';
/* The solver owns all motion outside the still-photo registration tool.
   The UI sends goals. It never prescribes an output gear angle. */
function startProfessorPhysics({T,exterior,arms,manager,headTools,director,notify,redraw}) {
  const $=id=>document.getElementById(id),buttons=[...document.querySelectorAll('[data-wview]')],
    W=exterior.waistModel,ids=[18,20,17,19],mate={18:20,20:18,17:19,19:17},
    names={18:'Upper left',20:'Upper right',17:'Lower left',19:'Lower right'},
    label={18:'L ↑',20:'R ↑',17:'L ↓',19:'R ↓'},key=id=>'waist-'+(id>18?'right':'left')+(id%2?'-front':'-side'),
    ranges=['Pitch','Roll','Angle'],rad=Math.PI/180,rows={},inverse=new T.Matrix4(),
    fmt=(v,n=1)=>(Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−'),
    deg=v=>v==null?'Free':fmt(v)+'°',clamp=(v,m)=>Math.max(-m,Math.min(m,v)),
    set=(el,t)=>{if(el.textContent!==t)el.textContent=t},
    on=(id,value)=>$(id).setAttribute('aria-pressed',String(!!value));
  let sim,ready=false,paused=false,surveying=false,failure='',problem='',observed=null,
    lastShown=null,lastTarget='',updatedAt=-Infinity,lastStop='',test=false,free=true,selected=18,
    fresh=true,backlog=[],version='',speed=0,issued=0,stoppedAt=null;
  function post(m){if(ready)sim.postMessage(m);else if(m.type==='command')backlog.push(m)}
  const command=a=>{problem='';post({type:'command',command:a,n:++issued})};
  function playback(){
    post({type:(paused||surveying||document.hidden)?'pause':'play'});
    set($('wPause'),paused?'Resume':'Pause');on('wPause',paused);
    $('wStep').hidden=!paused;fresh=true;
  }
  function survey(start){
    surveying=start;
    if(start){
      W.move(0,0);
      for(const arm of Object.values(arms)){arm.measured=null;arm.last=null;ProfessorRig.apply(arm)}
      exterior.linkage.restore();
    }else{lastShown=null;fresh=true}
    playback();
  }
  function message({data:r}){
    if(r.type==='failure'){fail(r.message);return}
    if(r.type==='rejected'){problem=r.message;notify(problem);fresh=true;return}
    if(r.type!=='pose')return;
    if(r.ready){
      ready=true;version=r.version;$('wPause').disabled=false;
      for(const m of backlog)post(m);
      backlog=[];playback();
    }
    observed=r.snapshot;speed=r.pace;
    const note=Object.values(observed.stops).join(' · ');
    if(note&&note!==lastStop)notify(note+' · Reset pose to clear');
    lastStop=note;
  }
  function fail(msg){
    failure='Physics stopped. Reload to retry.';console.error('Professor physics',msg);
    $('solverLine').classList.add('warning');
    set($('solverState'),'Physics offline');set($('solverReadout'),'Reload');
    set($('wMessage'),failure);notify(failure);sim?.terminate();ready=false;
    for(const n of document.querySelectorAll('#waistPane input,#waistPane select,.wTools button'))n.disabled=true;
  }
  function initialize(){
    try{
      sim=makeProfessorWorker();
      sim.onmessage=message;sim.onerror=e=>fail(e.message);
    }catch(e){fail(e.message)}
  }
  document.addEventListener('visibilitychange',playback);
  $('wPause').onclick=()=>{paused=!paused;playback()};
  $('wStep').onclick=()=>{paused=true;playback();post({type:'step',steps:Math.round(.05/ProfessorModel.config.dt)})};
  $('solverState').onclick=()=>headTools.show('waist');
  for(const b of buttons)b.onclick=()=>director.choose(b.dataset.wview);
  function paintRanges(){
    for(const part of ranges){
      const r=$('w'+part),v=+r.value;
      r.style.setProperty('--pct',(100*(v-r.min)/(r.max-r.min))+'%');
      set($('ask'+part),deg(v));r.setAttribute('aria-valuetext',deg(v));
    }
  }
  function waistGoal(){
    return test?{test:{id:selected,partner:free?'free':'hold',angle:+$('wAngle').value}}:
      {pitch:+$('wPitch').value,roll:+$('wRoll').value};
  }
  function updateGoal(){paintRanges();command(waistGoal());fresh=true}
  function changeMode(individual,id=selected,reset=false){
    if(!reset&&individual===test&&id===selected)return;
    const q=observed?.angles_deg||{};
    selected=id;test=individual;
    $('wMotor').value=String(id);
    $('testControls').hidden=!test;$('leanSliders').hidden=test;
    on('coordinated',!test);on('individual',test);
    if(test){
      const s=$('wAngle'),lim=(id%2?W.spec.lower:W.spec.upper).driveLimit;
      s.min=-lim;s.max=lim;s.value=clamp(q['w'+id]||0,lim);
      set($('partnerLabel'),'Mate '+mate[id]);
    }else{
      $('wPitch').value=reset?0:clamp(q.pitch||0,W.spec.upper.bodyLimit);
      $('wRoll').value=reset?0:clamp(q.roll||0,W.spec.lower.bodyLimit);
    }
    updateGoal();director.resize();
  }
  function partner(passive){
    free=passive;on('wFree',free);on('wHold',!free);
    if(test)updateGoal();
  }
  function center(){
    $('wLoad').value='none';command({block:null,resistance:0});
    changeMode(false,18,true);partner(true);
  }
  function reset(){
    if(failure)return;
    if(lastStop){post({type:'reset'});observed=lastShown=null;lastTarget='';lastStop=''}
    center();paused=false;playback();
  }
  // The guide links start matched trials from rest. Explicit Home clears the
  // partner target before either trial, independent of the previous tab state.
  function trial(id,holding,spring){
    if(!ids.includes(id)||failure)return;
    paused=false;lastStop=problem=lastTarget='';observed=lastShown=null;
    post({type:'reset'});command({home:true});
    center();partner(!holding);
    changeMode(true,id);
    $('wAngle').value='18';
    $('wLoad').value=spring?'spring':'none';
    command({...waistGoal(),resistance:spring?160:0});
    paintRanges();playback();fresh=true;
  }
  $('individual').onclick=()=>changeMode(true);
  $('coordinated').onclick=()=>changeMode(false);
  $('wMotor').onchange=e=>changeMode(true,+e.target.value);
  $('wHold').onclick=()=>partner(false);$('wFree').onclick=()=>partner(true);
  $('wCenter').onclick=center;
  $('zero').addEventListener('click',reset);$('home').addEventListener('click',reset);
  for(const part of ranges)$('w'+part).oninput=updateGoal;
  $('wLoad').onchange=e=>{
    const load=e.target.value;
    command({block:['roll','pitch'].includes(load)?load:null,resistance:load==='spring'?160:0});
    fresh=true;
  };
  for(const id of ids){
    const row=$('wMeters').insertRow(),btn=document.createElement('button');
    btn.innerHTML=String(id)+' <small>'+label[id]+'</small>';
    btn.title='Trace '+names[id].toLowerCase()+' servo and linkage';btn.setAttribute('aria-label',btn.title);
    btn.onclick=()=>{
      const enabled=headTools.state.id!==key(id);
      headTools.trace(enabled,enabled?key(id):'');
      director.choose(!enabled?'Waist':id%2?'Cradle':id===18?'SideLink':'OtherLink');
    };
    row.insertCell().append(btn);rows[id]={row,target:row.insertCell(),actual:row.insertCell(),torque:row.insertCell()};
  }
  function renderStatus(now){
    if(failure||!observed||surveying)return;
    if(!fresh&&now-updatedAt<85)return;
    updatedAt=now;fresh=false;
    const obs=observed,q=obs.angles_deg,alert=!!lastStop||!!problem;
    for(const b of buttons)b.classList.toggle('now',director.fixed&&director.current===b.dataset.wview);
    set($('solverState'),lastStop?'Pair stopped':paused?'Paused':speed&&speed<.9?'Slow physics':'Live physics');
    $('solverLine').classList.toggle('warning',alert||paused||speed>0&&speed<.9);
    set($('solverReadout'),(paused?fmt(obs.time_s,2)+' s':speed?fmt(speed,2)+'×':'…')+' · '+obs.contacts+' contacts');
    $('solverLine').title='MuJoCo '+version+' · '+fmt(obs.time_s,2)+' simulated seconds · speed relative to real time';
    set($('actualPitch'),deg(q.pitch));set($('actualRoll'),deg(q.roll));
    const limits=[],stalls=[],travel=[];
    for(const id of ids){
      const m=obs.motors['w'+id],r=rows[id],saturated=obs.saturated.includes('w'+id);
      set(r.target,deg(m.target_deg));set(r.actual,deg(m.angle_deg));set(r.torque,fmt(m.torque_Nm,2));
      r.row.classList.toggle('selected',test&&selected===id);
      r.row.classList.toggle('limit',saturated);
      if(saturated)limits.push(id);
      if(m.target_deg!=null && Math.abs(m.angle_deg-m.target_deg)>2 && Math.abs(m.velocity_deg_s)<.7 && saturated)stalls.push(id);
      if(Math.abs(m.angle_deg)>=(id%2?W.spec.lower:W.spec.upper).driveLimit-.1)travel.push(id);
    }
    if(!stalls.length)stoppedAt=null;
    else if(stoppedAt==null)stoppedAt=obs.time_s;
    const saturated=limits.length>0,stalled=stalls.length&&obs.time_s-stoppedAt>.14,
      warning=!!obs.blocked||saturated||travel.length||alert;
    $('wMessage').classList.toggle('warning',!!warning);
    let note=lastStop||problem;
    if(!note&&obs.blocked)note=(obs.blocked==='pitch'?'Pitch':'Roll')+' blocked';
    if(!alert&&(stalled||saturated||travel.length))note+=(note?' · ':'')+(stalled?'Stall on '+stalls.join(', '):saturated?'Torque limit on '+limits.join(', '):'Travel limit on '+travel.join(', '));
    if(!note)note=test?(free?'Mate '+mate[selected]+' is free to move.':'Mate '+mate[selected]+' holds its last target.'):'Select a drive number to trace its link.';
    set($('wMessage'),note);
    manager.readPair();
  }
  function syncTargets(){
    const {a,b,turn,lean}=exterior.linkage.q,t={left:arms.left.q.slice(),right:arms.right.q.slice(),head:{a,b,turn,lean}},k=JSON.stringify(t);
    if(k===lastTarget)return false;
    lastTarget=k;command(t);return true;
  }
  // Keep the worker running at fixed steps. Only skip redundant GPU work
  // when the joints have settled to within 0.01 degrees of the last draw.
  function update(now,force=false){
    if(surveying||failure)return false;
    const changed=syncTargets();
    if(!observed)return false;
    const q=observed.angles_deg;
    const repaint=force||changed||!lastShown||Object.keys(q).some(k=>Math.abs(lastShown.angles_deg[k]-q[k])>.01);
    if(repaint){
      W.move(q.pitch,q.roll,{w17:q.w17*rad,w18:q.w18*rad,w19:q.w19*rad,w20:q.w20*rad});
      const root=W.frames.cargo;root.updateMatrix();
      inverse.copy(root.matrix).invert();
      for(const arm of Object.values(arms))ProfessorRig.measured(arm,observed,inverse);
      exterior.linkage.measured(q);lastShown=observed;
    }
    renderStatus(now);return repaint;
  }
  paintRanges();
  const script=document.createElement('script');script.src='assets/dynamics/engine.js?v=9.0.1';
  script.onload=initialize;script.onerror=()=>fail('WebAssembly bundle missing');document.head.append(script);
  return {update,survey,trial,get snapshot(){return observed},get rendered(){return lastShown},
    get paused(){return paused},get active(){return ready&&!paused&&!surveying&&!document.hidden},
    get error(){return failure||problem},get version(){return version},get pace(){return speed}};
}
