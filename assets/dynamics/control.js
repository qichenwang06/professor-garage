/* Torque controller for a single local physics world, mirrored in physics/professor.py.
 * No transport to physical devices. Separate servo setpoints from measured joint angles. */
function professorController(mj,model){
  'use strict';
  const {config:cfg,xml}=model,m=mj.MjModel.from_xml_string(xml),d=new mj.MjData(m),
    {motors:M,joints:J,dt,eq:E,sites:S,geometry:G}=cfg,K=professorKinematics(G),
    sides=['left','right'],W=[17,18,19,20],mate={17:19,19:17,18:20,20:18},
    rad=Math.PI/180,abs=Math.abs,lim=[[ -20,72],[-60,60],[0,85],[-76,76],[-42,42],[-18,4]],
    neutral=()=>[0,0,0,0,0,0],finite=(x,l,h)=>Number.isFinite(x)&&x>=l-1e-8&&x<=h+1e-8,
    check=(v,msg)=>{if(!v)throw Error(msg)},object=x=>x&&typeof x==='object'&&!Array.isArray(x),
    spec=Object.entries(M),targets=new Float64Array(20),clamp=(x,v)=>x<=-v?-v:x>=v?v:x,
    pins=q=>[q[1]-2*q[5],q[1]+2*q[5]],mi=k=>M[k][0],
    axle=[mi('left_input'),mi('right_input')],rate=[0,0],
    names=Object.keys(J).filter(k=>!k.includes('roller')&&!k.includes('socket')),
    ends=['w17','w18','w19','w20','head_a','head_b','left_elbow','right_elbow'];
  let pos,vel,effort,applied,active,eqData,free,individual,resistance,body,arms,pending,sign,fault,blocked,total,peakGap,mismatch,stuck,steps;
  const angle=k=>pos[J[k][0]],velocity=k=>vel[J[k][1]];
  function bind(){
    pos=d.qpos;vel=d.qvel;effort=d.ctrl;applied=d.qfrc_applied;active=d.eq_active;eqData=m.eq_data;
  }
  function reset(){
    mj.mj_resetData(m,d);bind();
    targets.fill(0);rate.fill(0);free=-1;individual=null;resistance=0;body=[0,0];arms={left:neutral(),right:neutral()};
    pending={};sign={left:1,right:1};fault={};blocked=null;total=peakGap=mismatch=steps=0;stuck={left:0,right:0};
    for(const s of sides)eqData.set([0,1],E[s+'_paired']*cfg.eqWidth);
    mj.mj_forward(m,d);bind();
  }
  function brake(k,on){
    const i=E['block_'+k];
    if(on&&!active[i])eqData[i*cfg.eqWidth]=angle(k);
    active[i]=on?1:0;
  }
  function stop(s,reason){
    fault[s]=reason;delete pending[s];
    for(const k of [s+'_B',s+'_C']){brake(k,true);targets[mi(k)]=angle(k)}
  }
  function pair(s,q){
    if(s in fault)return;
    const b=s+'_B',c=s+'_C',i=mi(b),j=mi(c),nr=q[1]*rad,ny=q[5]*rad;
    let R=(targets[i]+targets[j])/2,Y=(targets[j]-targets[i])/4;
    const turn=abs(nr-R)>1e-9,rise=abs(ny-Y)>1e-9;
    if(!turn&&!rise){delete pending[s];return}
    const first=turn&&(!rise||abs(nr)-abs(R)<=2*(abs(ny)-abs(Y))),dir=first?1:-1;
    if(dir!==sign[s]){
      if([b,c].some(k=>abs(velocity(k))>.055||abs(angle(k)-targets[mi(k)])>.033)){pending[s]=q;return}
      // Change the input synchronizer only after the last leg has slowed.
      eqData.set([angle(c)-dir*angle(b),dir],E[s+'_paired']*cfg.eqWidth);sign[s]=dir;
    }
    if(first)R=nr;else Y=ny;
    targets[i]=R-2*Y;targets[j]=R+2*Y;
    if(turn&&rise)pending[s]=q;else delete pending[s];
  }
  function command(input){
    check(object(input),'Expected a command object');
    let a=input;
    check(!('home' in a)||(a.home===true&&Object.keys(a).length===1),'Send Home by itself');
    check(!('clear' in a)||typeof a.clear==='boolean','Clear must be a boolean');
    if(a.home)a={pitch:0,roll:0,left:neutral(),right:neutral(),head:{},block:null,resistance:0};
    const known=['pitch','roll','test','resistance','head','left','right','pinions','block','jam','clear'];
    check(Object.keys(a).every(k=>known.includes(k)),'Unknown or single-shaft command');
    const waist='pitch' in a || 'roll' in a,values={},changes={},test=a.test;
    check(!('test' in a && waist),'Choose one waist mode');
    if('test' in a){
      check(object(test)&&Object.keys(test).length===3&&W.includes(test.id)&&['free','hold'].includes(test.partner),'Choose a waist servo and partner');
      const i=test.id,layer=i%2?G.waist.lower:G.waist.upper;
      check(finite(test.angle,-layer.driveLimit,layer.driveLimit),'Test target outside virtual range');
      if(individual&&![i,mate[i]].includes(individual.id))for(const k of W)if(k%2!==i%2)values['w'+k]=angle('w'+k);
      values['w'+i]=test.angle*rad;
    }
    const pose=['pitch' in a?a.pitch:body[0],'roll' in a?a.roll:body[1]];
    if(waist){
      check(pose.every(Number.isFinite),'Invalid lean');
      Object.assign(values,K.waistTargets(...pose));
    }
    if('head' in a){
      const h=a.head;
      check(object(h)&&Object.keys(h).every(k=>['turn','lean','tilt','nod','a','b'].includes(k)),'Unknown head target');
      check(!(('a' in h||'b' in h)&&('tilt' in h||'nod' in h)),'Choose head pose or shaft angles');
      Object.assign(values,K.headTargets(h));
    }
    const raw='pinions' in a?a.pinions:{};
    check(object(raw)&&Object.keys(raw).every(s=>sides.includes(s)),'Unknown shoulder');
    for(const s of sides){
      let q;
      if(s in raw){
        const uv=raw[s],prev=pins(arms[s]);
        check(!(s in a)&&Array.isArray(uv)&&uv.length===2&&finite(uv[0],-60,60)&&finite(uv[1],-60,60),'Both pinions required');
        check(abs(abs(uv[0]-prev[0])-abs(uv[1]-prev[1]))<1e-8,'Unequal pinion increments');
        q=arms[s].slice();q[1]=(uv[0]+uv[1])/2;q[5]=(uv[1]-uv[0])/4;
      }else if(s in a)q=a[s];else continue;
      check(Array.isArray(q)&&q.length===6&&lim.every(([lo,hi],i)=>finite(q[i],lo,hi))&&abs(q[1])+2*abs(q[5])<=60+1e-8,'Arm or pinions outside virtual range');
      check(!(s in fault)||a.clear||q.every(x=>x===0),'Clear the shoulder stop first');
      changes[s]=q.slice();values[s+'_input']=-1.5*q[0]*rad;values[s+'_horn']=K.elbow(s,q[2]);
      values[s+'_driver']=-q[3]*rad;values[s+'_wrist']=q[4]*rad;
    }
    check(!('resistance' in a)||finite(a.resistance,0,400),'Invalid resistance');
    check(!('block' in a)||[null,'pitch','roll'].includes(a.block),'Unknown block axis');
    check(!('jam' in a)||[null,'left_B','left_C','right_B','right_C'].includes(a.jam),'Unknown jam');
    if(a.clear){
      for(const s of Object.keys(fault)){brake(s+'_B',false);brake(s+'_C',false);stuck[s]=0}
      fault={};
    }
    if('block' in a){blocked=a.block;for(const k of ['roll','pitch'])brake(k,blocked===k)}
    if('resistance' in a)resistance=a.resistance;
    if(test){individual={...test};free=test.partner==='free'?mi('w'+mate[test.id]):-1}
    if(waist){body=pose;individual=null;free=-1}
    for(const [k,v] of Object.entries(values))targets[mi(k)]=v;
    for(const [s,q] of Object.entries(changes)){arms[s]=q;pair(s,q)}
    if(a.jam)stop(a.jam.split('_')[0],a.jam+' jam. Both pinions braked');
  }
  function monitor(s){
    if(s in fault)return;
    const b=s+'_B',c=s+'_C',vb=velocity(b),vc=velocity(c),err=abs(vc-sign[s]*vb)*dt;
    mismatch=Math.max(mismatch,err);
    if(err>1e-4){stop(s,'Shaft synchronization lost');return}
    const stall=Math.max(abs(vb),abs(vc))<.035&&Math.max(abs(effort[mi(b)]),abs(effort[mi(c)]))>.58;
    stuck[s]=stall?stuck[s]+1:0;
    if(stuck[s]*dt>.12){stop(s,'Shoulder stalled. Both pinions braked');return}
    if(pending[s]&&steps%10===0)pair(s,pending[s]);
  }
  function gaps(onlyWaist){
    const p=d.site_xpos,r={};
    for(let i=0;i<(onlyWaist?4:8);i++){
      const k=ends[i];
      for(const [f,a,b] of [['pin','ball','eye'],['anchor','anchor','socket']]){
        const u=S[k+'_'+a]*3,v=S[k+'_'+b]*3;
        r[k+'_'+f]=1000*Math.hypot(p[u]-p[v],p[u+1]-p[v+1],p[u+2]-p[v+2]);
      }
    }
    return r;
  }
  function step(n){
    check(Number.isSafeInteger(n)&&n>=0,'Invalid step count');
    for(let j=0;j<n;j++){
      for(let h=0;h<spec.length;h++){
        const [i,p,v,k,f,top,cap]=spec[h][1],e=targets[i]-pos[p];
        let r=clamp(e*k/f,top);
        if(i===axle[0]||i===axle[1]){
          const t=i===axle[0]?0:1;
          r=rate[t]+=clamp(clamp(r,Math.sqrt(14*abs(e)))-rate[t],16*dt);
        }
        effort[i]=i===free?0:clamp(f*(r-vel[v]),cap);
      }
      for(const s of sides)if(fault[s])effort[mi(s+'_B')]=effort[mi(s+'_C')]=0;
      applied[0]=-resistance*pos[0];applied[1]=-resistance*pos[1];
      mj.mj_step(m,d);steps++;if(!pos.byteLength)bind();
      monitor('left');monitor('right');
      const nc=d.ncon;
      if(nc){
        const forces=d.efc_force,count=d.nefc;let sum=0;
        for(let k=count-nc;k<count;k++)sum+=forces[k];
        total+=sum*dt;
      }
      if(steps%20===0){
        check(abs(d.time-steps*dt)<1e-6&&Number.isFinite(pos[0]+pos[1]+total),'Physics halted. Reset required.');
        peakGap=Math.max(peakGap,...Object.values(gaps(true)));
      }
    }
  }
  function observe(){
    const q={},motors={},saturated=[];
    for(const k of names)q[k]=angle(k)/rad;
    for(const [k,[i,p,v,kp,kd,top,limit]] of spec){
      motors[k]={target_deg:i===free?null:targets[i]/rad,angle_deg:q[k],torque_Nm:effort[i],velocity_deg_s:vel[v]/rad,limit_Nm:limit};
      if(abs(effort[i])>=limit-1e-7)saturated.push(k);
    }
    const pts=d.site_xpos,chain={};
    for(const s of sides){
      chain[s]=[];
      for(let i=0;i<42;i++){
        const j=3*S[s+'_roller'+i];chain[s].push([pts[j],pts[j+1],pts[j+2]]);
      }
    }
    return {time_s:d.time,step:steps,angles_deg:q,motors,chain,requested:individual||{pitch:body[0],roll:body[1]},
      contacts:d.ncon,normalImpulse_Ns:total,linkGaps_mm:gaps(false),maxWaistGap_mm:peakGap,maxPairStepError_deg:mismatch/rad,
      saturated,blocked,stops:{...fault},pausedPairs:Object.keys(fault),pending:Object.keys(pending)};
  }
  check(m.nu===20&&spec.length===m.nu,'Motor map mismatch');reset();
  return {command,step,observe,reset,dt,dispose(){d.delete();m.delete()}};
}
