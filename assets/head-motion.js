/* Professor | virtual linkage. Right-handed X left, Y up, Z forward.
   All dimensions in mm and controls in degrees. No controller addresses,
   measured travel, motor signs or physical calibration are encoded here. */
(function(host){
'use strict';
const D=Math.PI/180,{sin,cos,acos,sqrt,hypot,abs,max,min}=Math;
const P=[0,1644,44],H=73,C=38,F=-30,B=8,U=-10,V=-7.5;
const L=hypot(C+U-B,F+V), R=hypot(U,V);
// Lower collar and its straight, slightly inclined shaft. The independent
// transverse seat under the collar is a fitted axis, not a measured joint.
const rake=Math.atan2(44-52.45,1565-1399.6);
const dims={P,H,C,F,B,U,V,L,R,lower:[0,1399.6,52.45],rake,lowerAxis:[0,cos(rake),sin(rake)],
            cradle:[0,1474,-6],hornHeight:54};
const limits={turn:35,nod:9,tilt:11,lean:8,a:49,b:49};
const home={turn:0,nod:0,tilt:0,lean:0,a:0,b:0};
const labels={turn:'Neck turn',nod:'Nod',tilt:'Side tilt',lean:'Neck lean',a:'Head A',b:'Head B'};
const sides=[1,-1], key=s=>s>0?'a':'b';
const foot=s=>[s*B,H,0];
function crank(s,q) {
  const c=cos(q*D),d=sin(q*D);
  return [s*C+s*U*c+V*d,H,F+V*c-s*U*d];
}
// Pitch first, then roll. Yaw is common to both ends, so it cancels.
function tilt([x,y,z],p,r){
  const c=cos(p),d=sin(p),i=cos(r),j=sin(r),v=y*c-z*d;
  return [x*i-v*j,x*j+v*i,z*c+y*d];
}
function world([x,y,z],q){
  const c=cos(q.turn*D),s=sin(q.turn*D);
  const [,cy,cz]=dims.cradle,t=(q.lean||0)*D,dy=P[1]+y-cy,dz=P[2]+c*z-s*x-cz;
  return [P[0]+c*x+s*z,cy+cos(t)*dy-sin(t)*dz,cz+sin(t)*dy+cos(t)*dz];
}
function geometry(q,s){
  const f=v=>tilt(v,q.nod*D,q.tilt*D),d=crank(s,q[key(s)]);
  const start=world(foot(s),q),end=world(f(d),q);
  const vector=end.map((x,i)=>x-start[i]);
  return {start,end,vector,length:hypot(...vector),
    shaft:world(f([s*C,dims.hornHeight,F]),q),hub:world([0,H,0],q)};
}
// Intersect a circle in the moving deck with the fixed-length sphere.
// Keep the root on the original assembly branch. The other circle
// intersection can satisfy the length while flipping the horn through dead centre.
function inverse(q,prior=home){
  const p=q.nod*D,r=q.tilt*D;
  for(const s of sides){
    const x=s*B*cos(r)+H*sin(r)-s*C,t=H*cos(r)-s*B*sin(r);
    const y=t*cos(p)-H,z=-t*sin(p)-F;
    const a=s*U*x+V*z,b=V*x-s*U*z,k=(x*x+y*y+z*z+R*R-L*L)/2;
    const n=hypot(a,b),w=k/n;
    if(!Number.isFinite(w)||abs(w)>1+1e-10)return 'Rod '+key(s).toUpperCase()+' cannot reach the hub';
    const angle=Math.atan2(b,a),delta=acos(max(-1,min(1,w)));
    const near=prior[key(s)];
    const candidate=[angle+delta,angle-delta].map(u=>{
      const v=u/D;return v+360*Math.round((near-v)/360);
    }).sort((u,v)=>abs(u-near)-abs(v-near));
    q[key(s)]=candidate[0];
    if(s*(b*cos(q[key(s)]*D)-a*sin(q[key(s)]*D))<1)
      return 'Horn at its turning point';
  }
}
// Solve the two squared distance equations. One Newton step solves
// the full 2 x 2 Jacobian, including cross coupling. Start at the last
// accepted pose and refuse disconnected, singular or nonconverged roots.
function forward(q,prior=home) {
  let p=prior.nod*D,r=prior.tilt*D;
  const ends=sides.map(s=>crank(s,q[key(s)]));
  for(let i=0;i<12;i++) {
    const c=cos(r),d=sin(r);
    const [[a,b,h],[e,f,k]]=ends.map((v,index)=>{
      const s=sides[index],[x,y,z]=tilt(v,p,r),g=s*B;
      return [(g*d-H*c)*z,H*x-g*y,
        g*x+H*y-(v[0]*v[0]+v[2]*v[2]+2*H*H+B*B-L*L)/2];
    });
    const det=a*f-b*e;
    if(!Number.isFinite(det)||abs(det)<1e-5)return 'Both links are at a singular position';
    if(max(abs(h),abs(k))<1e-9){
      q.nod=p/D;q.tilt=r/D;return;
    }
    p+=(b*k-f*h)/det;r+=(e*h-a*k)/det;
  }
  return 'The two rods cannot close at these angles';
}
function solve(mode,input,prior=home){
  const keys=mode==='drives'?['turn','a','b','lean']:['turn','nod','tilt','lean'];
  const q={...home,...prior};
  for(const k of keys)if(k in input)q[k]=input[k];
  if(!keys.every(k=>Number.isFinite(q[k])))return {error:'Invalid angle'};
  const fault=mode==='drives'?forward(q,prior):inverse(q,prior);
  if(fault)return {error:fault};
  for(const k of Object.keys(home)){
    if(!Number.isFinite(q[k])||abs(q[k])>limits[k]+1e-8)
      return {error:labels[k]+' reached its estimated '+limits[k]+'° limit'};
    if(abs(q[k])<1e-10)q[k]=0;
  }
  const back={...q};
  if(inverse(back,q)||max(abs(q.a-back.a),abs(q.b-back.b))>1e-5)
    return {error:'Horn would cross its turning point'};
  for(const s of sides)if(abs(geometry(q,s).length-L)>1e-6)return {error:'Rod length changed'};
  return {q};
}
// The largest angular increment corresponds to less than a millimetre
// at the shell. A blocked sample never becomes the next starting pose.
function sweep(mode,from,target,verify){
  const keys=mode==='drives'?['turn','a','b','lean']:['turn','nod','tilt','lean'];
  from={...home,...from};
  const delta=keys.map(k=>(k in target?target[k]:from[k])-from[k]);
  if(!delta.every(x=>Number.isFinite(x)&&abs(x)<720))return {q:from,error:'Invalid angle'};
  const count=max(1,Math.ceil(delta.reduce((sum,d,i)=>sum+abs(d)*(keys[i]==='lean'?1.6:mode==='drives'&&i>0?.24:1),0)/.20));
  let q=from;
  function sample(t){
    const next={};keys.forEach((k,i)=>next[k]=from[k]+delta[i]*t);
    const out=solve(mode,next,q);
    const error=out.error||verify?.(out.q);
    if(!error)q=out.q;
    return error;
  }
  for(let i=1;i<=count;i++){
    const error=sample(i/count);
    if(error){
      let lo=(i-1)/count,hi=i/count;
      for(let j=0;j<10;j++){const m=(lo+hi)/2;if(sample(m))hi=m;else lo=m}
      return {q,error};
    }
  }
  return {q,error:null};
}
host.ProfessorMotion={dims,limits,home,labels,sides,key,geometry,solve,sweep};
})(window);
