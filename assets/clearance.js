/* Limits for this virtual assembly. No hardware pulse calibration is implied.
   The visible arm graph is left untouched during a sweep. Rigid part envelopes
   come from the installed meshes at Home, before any draw-call batching. */
'use strict';
window.createClearance=function createClearance({T,robot,exterior,arms,observeFrames}) {
  const rad=Math.PI/180, {solveElbow,pairedStep,pairBounds}=window.ProfessorRig;
  const travel=[.57,.57,.31,.075,.016,.57]; // Distances in m per rad for sweep sampling.
  const spacing=.0025, pad=.0015;
  const home=solveElbow(0);
  const axis0=home.end.clone().sub(home.start).normalize();
  const axis=new T.Vector3(), orient=new T.Quaternion();
  const unit=()=>new T.Matrix4();
  const bounds=()=>({x0:Infinity,y0:Infinity,z0:Infinity,x1:-Infinity,y1:-Infinity,z1:-Infinity});
  const reset=b=>{b.x0=b.y0=b.z0=Infinity;b.x1=b.y1=b.z1=-Infinity};
  function union(b,o){
    if(o.x0<b.x0)b.x0=o.x0;if(o.x1>b.x1)b.x1=o.x1;
    if(o.y0<b.y0)b.y0=o.y0;if(o.y1>b.y1)b.y1=o.y1;
    if(o.z0<b.z0)b.z0=o.z0;if(o.z1>b.z1)b.z1=o.z1;
  }
  function intersects(a,b){
    return a.x0<b.x1+pad && b.x0<a.x1+pad && a.y0<b.y1+pad &&
           b.y0<a.y1+pad && a.z0<b.z1+pad && b.z0<a.z1+pad;
  }
  const stationary=[];
  robot.updateMatrixWorld(true);
  function obstacle(object){
    if(!object)return;
    const b=new T.Box3().setFromObject(object);
    if(!b.isEmpty())stationary.push({name:object.name,x0:b.min.x,x1:b.max.x,y0:b.min.y,y1:b.max.y,z0:b.min.z,z1:b.max.z});
  }
  // The wide shoulders of the shell do not extend down to its lower lip.
  // Height and depth bands enclose complete triangles, preserving the open
  // space below the arched cutout.
  exterior.torso.traverseVisible(o=>{
    if(!o.isMesh)return;
    const geo=o.geometry,positions=geo.attributes.position,indices=geo.index;
    const bands=new Map(),point=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
    for(let i=0;i<(indices?.count||positions.count);i+=3){
      a.set(Infinity,Infinity,Infinity);b.set(-Infinity,-Infinity,-Infinity);
      for(let j=i;j<i+3;j++){
        point.fromBufferAttribute(positions,indices?indices.getX(j):j).applyMatrix4(o.matrixWorld);
        a.min(point);b.max(point);
      }
      const k=1000*Math.floor((a.y+b.y)/.016)+Math.floor((a.z+b.z)/.016);
      if(!bands.has(k))bands.set(k,{...bounds(),name:o.name});
      union(bands.get(k),{x0:a.x,y0:a.y,z0:a.z,x1:b.x,y1:b.y,z1:b.z});
    }
    stationary.push(...bands.values());
  });
  // Keep the upper edge of the collar separate for the jaw sweep.
  const collar=tree(stationary.filter(b=>b.y1>1.45));
  for(const k of ['frame','waist','shelf'])for(const g of exterior[k].children)obstacle(g);
  for(const k of ['electronics','strap'])obstacle(exterior[k]);
  // The narrow receiver can lean independently. Enclose the swept body
  // for arm checks, including the lead ends near the shoulder posts.
  const neckBox=new T.Box3().setFromObject(exterior.neck);
  const {dims,limits:headLimits}=window.ProfessorMotion;
  const cy=dims.cradle[1]/1000,cz=dims.cradle[2]/1000;
  const reach=Math.hypot(Math.max(cy-neckBox.min.y,neckBox.max.y-cy),Math.max(cz-neckBox.min.z,neckBox.max.z-cz));
  const leanPad=2*reach*Math.sin(headLimits.lean*rad/2);
  stationary.push({name:'Neck support',x0:neckBox.min.x,x1:neckBox.max.x,
    y0:neckBox.min.y-leanPad,y1:neckBox.max.y+leanPad,z0:neckBox.min.z-leanPad,z1:neckBox.max.z+leanPad});
  // The cable bundles span the chest and the electronics bay. One box
  // around all of them would also close the open area between the posts.
  exterior.wiring.traverseVisible(o=>{if(o.isMesh&&!o.userData.renderBatch)obstacle(o)});
  for(const a of Object.values(arms))for(const g of [a.a.body,...a.supports.children])obstacle(g);

  function tree(entries){
    if(entries.length===1)return entries[0];
    const box=bounds();
    for(const e of entries)union(box,e);
    const w=box.x1-box.x0,h=box.y1-box.y0,d=box.z1-box.z0;
    const axis=w>h&&w>d?'x':h>d?'y':'z',lo=axis+'0',hi=axis+'1';
    entries.sort((a,b)=>a[lo]+a[hi]-b[lo]-b[hi]);
    const n=entries.length>>1;
    box.children=[tree(entries.slice(0,n)),tree(entries.slice(n))];
    return box;
  }
  const body=tree(stationary);
  // A centroid and three half widths give the exact world bounds of a
  // moving box without transforming all eight corners on each sample.
  function place(b){
    const {c,h,m}=b;
    const px=m[0]*c.x+m[4]*c.y+m[8]*c.z+m[12];
    const py=m[1]*c.x+m[5]*c.y+m[9]*c.z+m[13];
    const pz=m[2]*c.x+m[6]*c.y+m[10]*c.z+m[14];
    const x=Math.abs(m[0])*h.x+Math.abs(m[4])*h.y+Math.abs(m[8])*h.z;
    const y=Math.abs(m[1])*h.x+Math.abs(m[5])*h.y+Math.abs(m[9])*h.z;
    const z=Math.abs(m[2])*h.x+Math.abs(m[6])*h.y+Math.abs(m[10])*h.z;
    b.x0=px-x;b.y0=py-y;b.z0=pz-z;
    b.x1=px+x;b.y1=py+y;b.z1=pz+z;
  }
  function makeRig(a) {
    const states=[],byNode=new Map(), groups=[];
    // Each transform is the joint's parent frame with any intervening fixed
    // brackets. A joint receives the same signed angle as ProfessorRig.apply.
    function frame(node,parent,turn) {
      const base=node.parent.matrixWorld.clone();
      if(parent)base.premultiply(parent.node.matrixWorld.clone().invert());
      const w=unit(),r=unit(),pre=unit();
      const f={node,w,bb:new T.Box3(),children:[],update(q,e){
        if(parent)pre.multiplyMatrices(parent.w,base);else pre.copy(base);
        turn(r,q,e);
        if(node!==a.link.group)r.setPosition(node.position);
        w.multiplyMatrices(pre,r);
      }};
      states.push(f);byNode.set(node,f);return f;
    }
    const shoulder=frame(a.shoulder,null,(m,q)=>m.makeRotationX(-q[0]*rad));
    const carrier=frame(a.carrier,shoulder,(m,q)=>m.makeRotationZ(Math.PI/2+q[5]*rad));
    const output=frame(a.output,carrier,(m,q)=>m.makeRotationX(-a.sign*Math.PI/2+q[1]*rad));
    frame(a.elbowServo.shaft,output,(m,q,e)=>m.makeRotationZ(-e.hornAngle));
    frame(a.horn,output,(m,q,e)=>m.makeRotationY(-e.hornAngle));
    frame(a.link.group,output,(m,q,e)=>{
      axis.copy(e.end).sub(e.start).normalize();
      orient.setFromUnitVectors(axis0,axis).multiply(a.linkHome);
      m.makeRotationFromQuaternion(orient).setPosition(e.start);
    });
    const elbow=frame(a.elbow,output,(m,q,e)=>m.makeRotationZ(e.angle));
    frame(a.foreServo.shaft,elbow,(m,q)=>m.makeRotationZ(q[3]*rad));
    frame(a.inputGear,elbow,(m,q)=>m.makeRotationX(-q[3]*rad));
    const fore=frame(a.forearm,elbow,(m,q)=>m.makeRotationX(q[3]*rad));
    frame(a.wristServo.shaft,fore,(m,q)=>m.makeRotationZ(q[4]*rad));
    frame(a.wrist,fore,(m,q)=>m.makeRotationZ(q[4]*rad));

    // Derive one box per rigid part from vertices in its own moving frame.
    // Split long narrow pieces so a diagonal shaft does not fill a large box.
    const v=new T.Vector3();
    a.carrier.traverseVisible(o=>{
      if(!o.isMesh||o.userData.flexible||o.userData.renderBatch)return;
      let n=o;
      while(n&&!byNode.has(n))n=n.parent;
      const fixed=byNode.get(n),rel=n.matrixWorld.clone().invert().multiply(o.matrixWorld);
      const bb=new T.Box3(),p=o.geometry.attributes.position;
      for(let i=0;i<p.count;i++)bb.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(rel));
      fixed.bb.union(bb);
      const c=bb.getCenter(new T.Vector3()),h=bb.getSize(new T.Vector3()).multiplyScalar(.5);
      const k=(h.z>h.x&&h.z>h.y)?'z':h.x>h.y?'x':'y';
      const steps=Math.max(1,Math.ceil(h[k]/.023)),lo=c[k]-h[k];h[k]/=steps;
      for(let j=0;j<steps;j++){
        c[k]=lo+(2*j+1)*h[k];
        fixed.children.push({...bounds(),name:o.name,c:c.clone(),h,m:fixed.w.elements});
      }
    });
    for(const f of states){
      if(!f.children.length)continue;
      const c=f.bb.getCenter(new T.Vector3()),h=f.bb.getSize(new T.Vector3()).multiplyScalar(.5);
      groups.push({...bounds(),c,h,m:f.w.elements,parts:f.children,placed:false});
    }
    const total=bounds();
    let bend,solution;
    function pose(q){
      if(bend!==q[2]){bend=q[2];solution=solveElbow(bend)}
      for(const f of states)f.update(q,solution);
      reset(total);
      for(const g of groups){place(g);g.placed=false;union(total,g)}
    }
    if(observeFrames)observeFrames(a,states,pose);
    return {pose,groups,total};
  }
  function parts(g){
    if(!g.placed){for(const b of g.parts)place(b);g.placed=true}
    return g.parts;
  }
  function obstacleHit(g,node){
    if(!intersects(g,node))return null;
    if(node.children)return obstacleHit(g,node.children[0])||obstacleHit(g,node.children[1]);
    for(const b of parts(g))if(intersects(node,b))return b.name+' / '+node.name;
    return null;
  }
  const rigs=new Map(Object.values(arms).map(a=>[a,makeRig(a)]));
  // Head panels move relative to the neck. Enclose whole triangles in
  // small boxes in the flange frame. Refit the boxes for each trial rather
  // than depending on the visible pose, the camera, or cutaway state.
  const joint=exterior.linkage, skull=unit(), bands=[],headBounds=bounds();
  const invHead=exterior.head.matrixWorld.clone().invert();
  exterior.head.traverseVisible(o=>{
    if(!o.isMesh||o.userData.renderBatch)return;
    const frame=invHead.clone().multiply(o.matrixWorld),points=o.geometry.attributes.position;
    const ix=o.geometry.index,span=new T.Box3(),boxes=new Map(),u=new T.Vector3();
    for(let i=0;i<(ix?.count||points.count);i+=3){
      span.makeEmpty();
      for(let j=0;j<3;j++)span.expandByPoint(u.fromBufferAttribute(points,ix?ix.getX(i+j):i+j).applyMatrix4(frame));
      const d=span.getCenter(u);
      const k=Math.floor(d.x/.025)*10000+Math.floor(d.y/.025)*100+Math.floor(d.z/.025);
      if(!boxes.has(k))boxes.set(k,span.clone());else boxes.get(k).union(span);
    }
    for(const box of boxes.values()){
      bands.push({...bounds(),name:o.name,c:box.getCenter(new T.Vector3()),h:box.getSize(new T.Vector3()).multiplyScalar(.5),m:skull.elements});
    }
  });
  let stamp='';
  const scale=new T.Vector3(1,1,1);
  function setSkull(q){
    const id=q?[q.turn,q.nod,q.tilt,q.lean||0].join('/'):'home';
    if(stamp===id)return;
    stamp=id;
    if(joint&&q){
      const {pos,rot}=joint.transforms(q);
      skull.compose(pos,rot,scale);
    }else skull.copy(exterior.head.matrixWorld);
    reset(headBounds);
    for(const b of bands){place(b);union(headBounds,b)}
  }
  function shellHit(rig){
    if(!intersects(rig.total,headBounds))return null;
    for(const g of rig.groups){
      if(!intersects(g,headBounds))continue;
      for(const node of bands){
        if(!intersects(g,node))continue;
        for(const b of parts(g))if(intersects(b,node))return b.name+' / '+node.name;
      }
    }
    return null;
  }
  function against(b,p){
    if(!intersects(b,p))return null;
    if(!p.children)return p.name;
    return against(b,p.children[0])||against(b,p.children[1]);
  }
  function headConflict(q){
    setSkull(q);
    if(intersects(headBounds,collar))for(const b of bands){
      const hit=against(b,collar);
      if(hit)return b.name+' / '+hit;
    }
    // A 4.25 mm post traverses a 16 mm deck opening 43 mm above
    // the shared pivot. Include the enlarged projection when inclined.
    const c=Math.cos(q.nod*rad)*Math.cos(q.tilt*rad);
    if(c<=0||(43*Math.sqrt(Math.max(0,1-c*c))+4.25)/c>15.6)return 'Upright shaft / deck opening';
    for(const [arm,rig] of rigs){
      rig.pose(arm.q);
      const hit=shellHit(rig);
      if(hit)return (arm.name==='left'?'Left':'Right')+' arm · '+hit;
    }
    return null;
  }
  joint?.check(headConflict);
  const partner=a=>a===arms.left?arms.right:arms.left;
  function limits(q) {
    if(q.length!==6||!q.every(Number.isFinite))return 'Invalid position';
    const [lift,roll,bend,turn,wrist,yoke]=q;
    if(yoke < -pairBounds.up-1e-8 || yoke > pairBounds.down+1e-8)return 'Yoke stop';
    if(lift < -20-1e-8 || lift > 72+1e-8)return 'Chain stop';
    if(Math.abs(roll)+pairBounds.ratio*Math.abs(yoke)>pairBounds.roll+1e-8)return 'Pinion stop';
    if(bend<0||bend>85||Math.abs(turn)>76||Math.abs(wrist)>42)return 'Distal stop';
    return null;
  }
  function contact(one,other,q){
    const bad=limits(q);if(bad)return bad;
    one.pose(q);
    setSkull(joint?.q);
    const atHead=shellHit(one);if(atHead)return atHead;
    if(intersects(one.total,body))for(const g of one.groups){
      const hit=obstacleHit(g,body);if(hit)return hit;
    }
    if(intersects(one.total,other.total)){
      for(const g of one.groups){
        if(!intersects(g,other.total))continue;
        for(const h of other.groups){
          if(!intersects(g,h))continue;
          for(const b of parts(g))for(const c of parts(h))
            if(intersects(b,c))return b.name+' / opposite '+c.name;
        }
      }
    }
    return null;
  }
  function conflict(a,q,opposite=partner(a).q){
    const other=rigs.get(partner(a));other.pose(opposite);
    return contact(rigs.get(a),other,q);
  }
  function constrain(a,start,end) {
    if(!pairedStep(start,end))return start.slice();
    const one=rigs.get(a),other=rigs.get(partner(a));
    other.pose(partner(a).q);
    // Bound the distance swept between samples, even if the final pose clears
    // the obstruction. Interpolate all coordinates with one scalar so the
    // two pinions slow and stop at the very same fraction of travel.
    const delta=end.map((v,i)=>v-start[i]), sample=start.slice();
    const distance=delta.reduce((s,d,i)=>s+Math.abs(d)*rad*travel[i],0);
    if(!Number.isFinite(distance)||distance>10)return start.slice();
    const count=Math.max(1,Math.ceil(distance/spacing));
    const blocked=t=>{
      for(let i=0;i<6;i++)sample[i]=start[i]+t*delta[i];
      return contact(one,other,sample);
    };
    for(let j=1;j<=count;j++){
      if(!blocked(j/count))continue;
      let lo=(j-1)/count,hi=j/count;
      for(let k=0;k<12;k++){
        const mid=(lo+hi)/2;
        if(blocked(mid))hi=mid;else lo=mid;
      }
      return start.map((v,i)=>v+lo*delta[i]);
    }
    return end.slice();
  }
  function constrainPlayback(arm,start,end){
    if(!pairedStep(start,end)||limits(end))return start.slice();
    // The original arm track is prechecked at Home. Only the head
    // envelope changes while replaying it under a new neck pose.
    const q=joint?.q;
    if(!q||!(q.turn||q.tilt||q.nod||q.lean))return end;
    const rig=rigs.get(arm);
    setSkull(q);
    const d=end.map((x,i)=>x-start[i]);
    const n=Math.max(1,Math.ceil(d.reduce((t,x,i)=>t+Math.abs(x)*travel[i]*rad,0)/spacing));
    let accepted=start;
    for(let k=1;k<=n;k++){
      const trial=k===n?end:start.map((x,i)=>x+d[i]*k/n);
      rig.pose(trial);
      if(shellHit(rig))break;
      accepted=trial;
    }
    return accepted;
  }
  return {constrain,conflict,headConflict,constrainPlayback};
};
