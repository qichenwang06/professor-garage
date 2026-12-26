/* The same single-thread WebAssembly build runs over HTTPS and in a local file.
   One persistent Worker holds the model, motor controller and state. */
function professorPhysicsWorker(){
  'use strict';
  let sim,running=false,tickTimer,clock,due,pace=0,steps=0,epoch=0;
  // Yield to commands between solver batches. Repeated zero-delay timers
  // add a multi-millisecond delay per batch in some browsers.
  const queue=new MessageChannel();
  queue.port1.onmessage=e=>{if(e.data===epoch)tick()};
  function schedule(delay){
    const tag=epoch;
    if(delay>=1)tickTimer=setTimeout(()=>queue.port2.postMessage(tag),delay);
    else queue.port2.postMessage(tag);
  }
  function pause(){running=false;epoch++;clearTimeout(tickTimer)}
  function publish(n,extra={}){
    const snapshot=sim.observe();
    self.postMessage({type:'pose',n,pace,running,...extra,snapshot});
  }
  function tick(){
    if(!running)return;
    try{
      const before=performance.now();
      // Keep the fixed physics step. A slower machine advances less simulated
      // time. Never skip a step or substitute an interpolated joint target.
      let count=0;
      do{sim.step(4);count+=4}while(count*sim.dt<.025 && performance.now()-before<22);
      steps+=count;
      const elapsed=performance.now()-clock;
      if(elapsed>=350){pace=1000*steps*sim.dt/elapsed;clock=performance.now();steps=0}
      publish(null);
      // At most one batch ahead. Discard wall-clock debt on a slow machine,
      // keep the same 0.5 ms step and never take a backlog of catch-up steps.
      const end=performance.now();
      due=Math.max(end,due+1000*count*sim.dt);
      schedule(due-end);
    }catch(e){pause();self.postMessage({type:'failure',message:String(e)})}
  }
  function play(){
    if(running)return;
    running=true;due=clock=performance.now();steps=0;
    schedule(0);
  }
  self.onmessage=async({data:a})=>{
    try{
      if(a.type==='init'){
        const mj=await loadMujoco({wasmBinary:a.bin,locateFile:name=>name,printErr:message=>console.warn(String(message).slice(0,250))});
        sim=professorController(mj,a.model);
        publish(a.n,{ready:true,version:mj.mj_versionString()});return;
      }
      if(!sim)throw Error('Engine is still loading');
      if(a.type==='step'&&(!Number.isSafeInteger(a.steps)||a.steps<0))throw Error('Invalid step count');
      if(a.type==='play')play();
      if(a.type==='pause')pause();
      if(a.type==='reset'){sim.reset();pace=steps=0;due=clock=performance.now()}
      if(a.command)sim.command(a.command);
      if(a.type==='step'){
        pause();
        const time=performance.now();
        sim.step(a.steps);
        pace=1000*a.steps*sim.dt/Math.max(.01,performance.now()-time);
      }
      publish(a.n);
    }catch(e){self.postMessage({type:a.type==='init'?'failure':'rejected',n:a.n,message:String(e),source:String(e.stack||'').slice(0,650)})}
  };
}
function makeProfessorWorker(){
  'use strict';
  const code=[ProfessorEngineSource,professorKinematics,professorController,'('+professorPhysicsWorker+')();'].join('\n');
  const u=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  const worker=new Worker(u);
  URL.revokeObjectURL(u);
  const bin=Uint8Array.from(atob(ProfessorEngineBinary),c=>c.charCodeAt(0));
  worker.postMessage({type:'init',model:ProfessorModel,bin,n:0},[bin.buffer]);
  return worker;
}
