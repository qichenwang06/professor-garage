/* The Professor • mechanical assembly.
   World units are metres. The fabrication helpers below take millimetres.
   Carriers, shafts and mating gears have separate nodes and fixed local axes. */
'use strict';
const ProfessorRig = (() => {
  const CAD=window.ProfessorCAD, fit=CAD.fit;
  const v=(a,b,c)=>new T.Vector3(a,b,c);
  const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
  const C=CAD.differentialOriginCm;
  const H=CAD.metadata.elbowHorn.originCm,E=CAD.metadata.elbowAxle.originCm;
  const U=CAD.metadata.upperBall.originCm,L=CAD.metadata.lowerBall.originCm;
  const spurIn=CAD.metadata.spurInput11.originCm,spurOut=CAD.metadata.spurOutput11.originCm;
  const W=CAD.metadata.wristCradle.originCm;
  const cm=(p,origin=C)=>v(p[0]-origin[0],origin[2]-p[2],p[1]-origin[1]).multiplyScalar(.01);
  const unit=a=>a.clone().normalize(), wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const turn=(p,o,k,a)=>p.clone().sub(o).applyAxisAngle(k,a).add(o);
  const mm=p=>p.map(a=>a*.001), mmv=p=>v(...mm(p)), tau=2*Math.PI;
  const sides=[-1,1];
  const pigment=(color,roughness,metalness,extra={})=>{
    const m=new T.MeshStandardMaterial({color,roughness,metalness,...extra});
    m.color.convertSRGBToLinear();return m;
  };
  const steel=mats.steel,brass=mats.brass,black=mats.black;
  const stock=pigment(0xbbaf91,.36,.62);
  const linkMetal=pigment(0x444547,.41,.62);
  const printed=pigment(0xf1eee3,.54,.03,{side:T.DoubleSide});
  const grayGear=pigment(0x6e7074,.61,.14,{side:T.DoubleSide});
  const magenta=pigment(0xad2348,.36,.54);
  const graphite=pigment(0x1b1c20,.5,.22);
  const servoFinish=pigment(0xffffff,.42,.39,{vertexColors:true});
  const leadFinishes=[pigment(0x483331,.44,.09),pigment(0xaf2931,.47,.09),pigment(0xe49b29,.42,.06)];
  const thinLeads=[graphite,leadFinishes[1],printed];
  const mark=pigment(0xffb941,.36,.15);
  const metal=key=>key==='elbowAxle'||key==='rodShaft'?brass:key==='forearmShaft'||key==='upperArmShaft'?stock:
    ['shoulderAxle','upperBall','lowerBall','pinionBearingA','pinionBearingB'].includes(key)?steel:
    key==='shoulderCantilever'?printed:key.endsWith('ServoCase')?servoFinish:graphite;
  function basis(axis,radial) {
    const z=unit(axis),x=unit(radial.clone().addScaledVector(z,-radial.dot(z))),y=z.clone().cross(x);
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  }
  function tagged(object,side,key,drive){
    object.traverse(o=>{
      if(!o.isMesh||o.userData.original)return;
      Object.assign(o.userData,{side,key,drive,original:o.material});pickable.push(o);
    });
    return object;
  }
  function named(o,name,detail,source='Professor · fitted hardware'){
    o.name=name;
    if(detail)o.userData.info={name,detail,source};
    return o;
  }
  const at=(parent,name,p=[0,0,0])=>named(group(parent,mm(p)),name);
  const cache=new Map();
  function geometry(key,make){
    if(!cache.has(key))cache.set(key,make());
    return cache.get(key);
  }
  function profile(w,h,r=1.4,x=0,y=0){
    const shape=new T.Shape(),l=x-w/2,b=y-h/2,t=y+h/2,a=x+w/2;
    r=Math.min(r,w/2,h/2);
    shape.moveTo(l+r,b);shape.lineTo(a-r,b);shape.quadraticCurveTo(a,b,a,b+r);
    shape.lineTo(a,t-r);shape.quadraticCurveTo(a,t,a-r,t);
    shape.lineTo(l+r,t);shape.quadraticCurveTo(l,t,l,t-r);
    shape.lineTo(l,b+r);shape.quadraticCurveTo(l,b,l+r,b);shape.closePath();return shape;
  }
  function circle(r,x=0,y=0){const s=new T.Shape();s.absarc(x,y,r,0,tau,false);return s;}
  function hole(shape,x,y,r,sides=0){
    const path=new T.Path();
    if(sides){
      for(let i=0;i<sides;i++){
        const a=-tau*i/sides;
        path[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a));
      }
      path.closePath();
    } else path.absarc(x,y,r,0,tau,true);
    shape.holes.push(path);return shape;
  }
  function extrude(shape,depth,n=14,bevel=0) {
    const d=depth-2*bevel;
    const geo=new T.ExtrudeGeometry(shape,{steps:1,depth:d,bevelEnabled:bevel>0,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:n});
    geo.translate(0,0,-d/2);geo.scale(.001,.001,.001);return geo;
  }
  function orient(o,axis) {
    if(axis==='x')o.rotation.y=-Math.PI/2;
    if(axis==='y')o.rotation.x=-Math.PI/2;
    return o;
  }
  // x-normal profiles use (z,y) as their drawing coordinates.
  function plate(parent,name,shape,depth,p,axis,m,n=16,bevel=0){
    return named(orient(mesh(extrude(shape,depth,n,bevel),m,mm(p),parent),axis),name);
  }
  function solid(parent,name,p,dims,m){
    const o=box(...mm(dims),m,mm(p),parent);
    o.userData.dimMM=dims;return named(o,name);
  }
  function round(parent,name,p,axis,r,length,m,bore=0,n=20){
    const geo=geometry(['round',r,length,bore,n].join('/'),()=>{
      if(!bore)return new T.CylinderGeometry(r*.001,r*.001,length*.001,n*2).rotateX(Math.PI/2);
      const shape=hole(circle(r),0,0,bore);return extrude(shape,length,n);
    });
    const o=orient(mesh(geo,m,mm(p),parent),axis);
    o.userData.turnMM={axis,od:2*r,id:2*bore,length};return named(o,name);
  }
  function bolt(parent,name,p,axis,r,length,head,height,direction=1,m=steel) {
    // The first point is the seating surface. The shank projects away from
    // the visible hex socket and stops at its specified thread engagement.
    const o=at(parent,name,p);
    if(axis==='x')o.rotation.y=direction*Math.PI/2;
    else if(axis==='y')o.rotation.x=-direction*Math.PI/2;
    else if(direction<0)o.rotation.y=Math.PI;
    if(length)round(o,name+' · shank',[0,0,-length/2],'z',r,length,m,0,8);
    const g=geometry(['cap',head,height].join('/'),()=>extrude(hole(circle(head),0,0,head*.49,6),height,9,.05));
    named(mesh(g,m,[0,0,height*.0005],o),name+' · socket head');
    round(o,name+' · hex recess',[0,0,.06],'z',head*.36,.1,graphite,0,6);
    return o;
  }
  function collar(parent,name,x,y,z,axis='x',bore=4.13,r=7,length=6.8){
    const o=round(parent,name,[x,y,z],axis,r,length,steel,bore);
    const boss=round(o,'Set screw seat',[0,r+.106,0],'y',Math.min(1.85,length*.35),.21,linkMetal,0,8);
    round(boss,'Recessed grub screw',[0,0,.195],'z',1,.17,graphite,0,3);
    return o;
  }
  // Printed chest platform and shoulder motors share the red housing and
  // black end caps visible on the installed assembly. Mount tabs are drilled.
  const pinionDepth=50.7,shelfDepth=53;
  function servoCase(parent,p,out,long,shelf) {
    const body=group(parent,p.toArray());body.quaternion.copy(basis(out,long));
    const depth=shelf?shelfDepth:pinionDepth, length=58,width=35, center=14, depths=[0,.335,.785,1];
    for(let i=0;i<3;i++){
      const rear=depth*depths[i+1],front=depth*depths[i];
      const shell=profile(length-.24-(i===1?.22:0),width-.24-(i===1?.22:0),2.2,center);
      if(!shelf)for(const x of [-11,39])for(const f of sides)hole(shell,x,13.5*f,1.64);
      const part=plate(body,['Servo gearbox cover','Anodized drive housing','Servo rear cover'][i],shell,
        rear-front,[0,0,-(rear+front)/2],'z',i===1?magenta:graphite,6,.12);
      if(i===1)named(part,part.name,'Fitted servo envelope. The red sleeve and graphite caps follow the workshop photos.','P10-A019 · P10-A028');
    }
    if(!shelf){
      for(const x of [-11,39])for(const f of sides){
        const y=13.5*f;
        round(body,'Case tie rod',[x,y,-depth/2],'z',1.28,depth,steel,0,8);
      }
    }else{
      for(const x of [-11,39])for(const f of sides){
        const y=13.5*f;
        bolt(body,'Servo cover screw',[x,y,-depth],'z',1,0,1.55,1.05,-1);
        bolt(body,'Gearbox cover screw',[x,y,0],'z',1,0,1.55,.85);
      }
    }
    const shaft=at(body,'Output shaft');
    return {body,shaft};
  }
  // Solve first with vertical centers so tangent lengths and angular
  // indexing use the same pitch convention on both sides of the chest.
  // The fitted plane is parallel to YZ. The lower center sits toward +Z.
  const {pitch,teeth,chainLinks:count,shoulderY:topY}=hardware;
  const r=teeth.map(n=>n*pitch/tau),lean=hardware.chainLeanDeg*rad;
  const cosLean=Math.cos(lean),sinLean=Math.sin(lean);
  const seat=teeth.map(n=>pitch/(2*Math.sin(Math.PI/n)));
  function beltLength(h) {
    const b=Math.asin((seat[1]-seat[0])/h);
    return 2*h*Math.cos(b)+r[1]*(Math.PI+2*b)+r[0]*(Math.PI-2*b);
  }
  let below=.035,above=.25;
  for(let i=0;i<48;i++){const mid=(above+below)/2;if(beltLength(mid)>pitch*count)above=mid;else below=mid;}
  const distance=(above+below)/2,beta=Math.asin((seat[1]-seat[0])/distance),straight=distance*Math.cos(beta);
  const topArc=r[1]*(Math.PI+2*beta),lowerStart=2*straight+topArc,total=count*pitch;
  const lowY=topY-distance*cosLean,lowZ=distance*sinLean;
  // Both wheels use +X as their polar axis. Rotate tooth phases with
  // the path about the top axle, preserving each roller-to-tooth angle.
  const phaseTop=beta+straight/r[1]-lean,phaseLow=-(Math.PI+beta)+lowerStart/r[0]-lean;
  function chainPoint(s) {
    s=((s%total)+total)%total;
    const point=(y,z)=>v(0,topY+y*cosLean+z*sinLean,z*cosLean-y*sinLean);
    const arc=(radius,y,angle)=>point(y+radius*Math.sin(angle),radius*Math.cos(angle));
    const b=Math.sin(beta),c=Math.cos(beta);
    if(s<straight)return point(-distance-seat[0]*b+s*c,seat[0]*c+s*b);
    s-=straight;
    if(s<topArc)return arc(seat[1],0,-beta+s/r[1]);
    s-=topArc;
    if(s<straight)return point(-seat[1]*b-s*c,-seat[1]*c+s*b);
    return arc(seat[0],-distance,Math.PI+beta+(s-straight)/r[0]);
  }
  function chainLoop(parent,x) {
    const mount=group(parent,[x,0,0]),a=3.175,w=2.32,shape=new T.Shape();
    named(mount,'Roller chain','The fitted path uses '+count+' links at 6.35 mm pitch. The lower sprocket sits forward of the upper axle. The hidden link count is estimated.','P10-A027 · fitted to 16T and 24T Fusion sprockets');
    shape.moveTo(-a,-w);shape.quadraticCurveTo(0,-1.17,a,-w);shape.absarc(a,0,w,-Math.PI/2,Math.PI/2,false);
    shape.quadraticCurveTo(0,1.17,-a,w);shape.absarc(-a,0,w,Math.PI/2,Math.PI*1.5,false);
    for(const offset of [-a,a])hole(shape,offset,0,.96);
    const platesGeo=extrude(shape,.73,6);
    const instance=(name,geometry,material,n)=>{
      const m=named(new T.InstancedMesh(geometry,material,n),name);
      mount.add(m);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m;
    };
    const rollerGeo=extrude(hole(circle(1.57),0,0,.96),3.44,7).rotateY(Math.PI/2);
    const pinGeo=new T.CylinderGeometry(.0009,.0009,.0077,12);pinGeo.rotateZ(Math.PI/2);
    const rollers=instance('Chain rollers · bored',rollerGeo,steel,count);
    const pins=instance('Chain cross pins',pinGeo,stock,count);
    const plates=instance('Chain side plates',platesGeo,linkMetal,2*count);
    let pitchError=0;
    function set(travel){
      const points=Array.from({length:count},(_,i)=>chainPoint(i*pitch+travel));
      setPoints(points);
    }
    function setPoints(points){
      pitchError=0;
      for(let i=0;i<count;i++){
        const a=points[i],b=points[(i+1)%count],center=a.clone().add(b).multiplyScalar(.5);
        const location=new T.Matrix4().makeTranslation(...a.toArray());
        rollers.setMatrixAt(i,location);pins.setMatrixAt(i,location);
        const d=unit(b.clone().sub(a)),frame=new T.Matrix4().makeBasis(d,X.clone().cross(d),X);
        const gap=i%2===0?.002135:.002965;
        pitchError=Math.max(pitchError,Math.abs(a.distanceTo(b)-pitch));
        for(let j=0;j<2;j++){center.x=j?gap:-gap;plates.setMatrixAt(i*2+j,frame.setPosition(center));}
      }
      for(const m of [rollers,pins,plates])m.instanceMatrix.needsUpdate=true;
    }
    return {mount,set,setPoints,rollers,pins,plates,get pitchError(){return pitchError;}};
  }
  const axleX=233,stageX=hardware.plateX*1000,chainX=hardware.sprocketX*1000;
  const backX=stageX-2.3-pinionDepth-2,caseX=chainX-7.5;
  const wheelHalf=1.397,standoffStart=chainX+wheelHalf+.008;
  const standoffEnd=backX-1.5-.005;
  const offset=29.8843+fit.pinionSpread*1000;
  const ties=[-11,39], boltSpacing=13.5;
  // Leave the pair nearest a motor tie and its diametric opposite open.
  const topBolts=[1,2,3,5,6,7].map(i=>{
    const a=phaseTop+i*tau/8;
    return [19.05*Math.cos(a),-19.05*Math.sin(a)];
  });
  // The front-on A025 projection puts the two crowns close to a 57 mm
  // radius and the four ears near 67 mm. Preserve the known bearing pattern,
  // the two shaft centers and clearance for each tie rod at y=39.
  function outerProfile(){
    const face=new T.Shape();
    const r=67,rr=57,edge=8,top=42.4;
    const p0=Math.asin(edge/r),p1=Math.asin(top/r),p2=Math.asin(top/rr);
    for(let i=0;i<2;i++){
      const h=i? -1:1,a=i*Math.PI;
      face.absarc(0,0,r,a+p0,a+p1,false);
      face.lineTo(h*rr*Math.cos(p2),h*top);
      face.absarc(0,0,rr,a+p2,a+Math.PI-p2,false);
      face.lineTo(-h*r*Math.cos(p1),h*top);
      face.absarc(0,0,r,a+Math.PI-p1,a+Math.PI-p0,false);
      face.lineTo(-h*60.2,h*edge);
      face.quadraticCurveTo(-h*58.7,h*edge,-h*58.7,h*6.5);
      face.lineTo(-h*58.7,-h*6.5);
      face.quadraticCurveTo(-h*58.7,-h*edge,-h*60.2,-h*edge);
      face.lineTo(-h*r*Math.cos(p0),-h*edge);
    }
    face.closePath();return face;
  }

  function plates(parent,sign) {
    const face=outerProfile(),back=profile(100,78,6,0,13);
    hole(back,0,0,6.46);
    for(const [z,y] of topBolts)hole(back,z,y,1.62);
    for(const s of sides){
      const z=s*offset;
      hole(face,z,0,15.36);hole(back,z,30,4.35);
      hole(face,-sign*s*12,s*29.5,7.45);
      hole(face,0,s*49.8,2.25);
      hole(face,0,s*12,2.23);
      for(const y of ties)for(const f of sides){
        hole(face,z+f*boltSpacing,y,1.62);hole(back,z+f*boltSpacing,y,1.62);
      }
      for(const sy of sides)for(const [u,h,r] of [[55.4,16.7,4.75],[50.4,30.5,3.9]]){
        hole(face,s*u,sy*h,r);
      }
    }
    const plate=plateX('Outer shoulder plate',face,4,0,.14);
    const backplate=plateX('Common inboard motor plate',back,3,backX-stageX,.12);
    named(plate,plate.name,'The notched plate carries two paired bevel inputs, the axle bracket and the outer bearing seats.','P10-A025 · P10-A031');
    named(backplate,backplate.name,'Six screws pass through the 24-tooth sprocket and fitted spacers to the motor plate. Both cases rotate with the plate.','P10-A027 · P10-A028 · inferred spacer lengths');
    const connectors=at(parent,'Plate fasteners');
    for(const s of sides){
      for(const y of ties)for(const f of sides){
        const z=s*offset+f*boltSpacing;
        bolt(connectors,'Drive housing front bolt',[sign*2,y,z],'x',1.3,4.26,1.75,1.42,sign);
        bolt(connectors,'Drive housing rear bolt',[sign*(backX-1.5-stageX),y,z],'x',1.3,3.46,2.02,1.42,-sign);
      }
      bolt(connectors,'Central bracket bolt',[-sign*2,s*12,0],'x',1.91,20.8,3.25,2.25,-sign);
    }
    for(const [z,y] of topBolts){
      const center=(standoffStart+standoffEnd)/2,seatX=chainX-wheelHalf;
      round(connectors,'Driven sprocket standoff',[sign*(center-stageX),y,z],'x',2.60,standoffEnd-standoffStart,steel,1.71,10);
      bolt(connectors,'Driven sprocket cap screw',[sign*(seatX-stageX),y,z],'x',1.45,backX+1.443-seatX,2.55,1.72,-sign);
    }
    const inner=chainX-6.82,outer=stageX-2.02;
    const hub=round(parent,'Upper sprocket carrier hub',[sign*((inner+outer)/2-stageX),0,0],'x',6.23,outer-inner,steel,4.16,28);
    named(hub,hub.name,'The rotating sleeve has an 8.32 mm bore around a stationary 8 mm arbor. It pilots both plates and the upper wheel.','P10-A027 · fitted sleeve');
    return {plate,backplate,connectors,hub};
    function plateX(name,shape,thickness,dx,bevel) {
      const o=named(orient(mesh(extrude(shape,thickness,16,bevel),printed,[sign*dx*.001,0,0],parent),'x'),name);
      return o;
    }
  }
  function shelfDrive(name,sign,tag){
    const low=1000*lowY,z0=1000*lowZ,deck=1000*hardware.shelfY;
    const a=servoCase(robot,v(.001*caseX*sign,lowY,lowZ),v(sign,0,0),v(0,0,-1),true);
    named(a.body,name+' chest servo','The platform motor stays fixed to the white shelf. Its smaller wheel turns 1.5 times for one revolution of the shoulder plate.','P10-A027 · November 19 mounting correction');
    const supports=at(robot,name+' shelf motor bracket');
    // The forward toe leaves room for the central recess and the cable loop.
    // A Y-normal extrusion has local drawing coordinates (X, -Z).
    const plinth=low-17.5-deck,base=new T.Shape();
    const line=(x,z)=>base.lineTo(sign*x,-z);
    const bend=(x,z,u,w)=>base.quadraticCurveTo(sign*x,-z,sign*u,-w);
    const rear=z0-50,fore=z0+22;
    base.moveTo(sign*51,-rear);
    line(95,rear);bend(98,rear,98,rear+3);
    line(98,fore-3);bend(98,fore,95,fore);
    line(77,fore);bend(74,fore,74,fore-3);
    line(74,34);bend(74,30,70,30);
    line(51,30);bend(48,30,48,27);
    line(48,rear+3);bend(48,rear,51,rear);base.closePath();
    plate(supports,'Printed motor foot',base,plinth,[0,deck+plinth/2,0],'y',printed,8);
    for(const end of sides){
      const y=low-1,z=z0-14+32.7*end;
      const stop=profile(6.9,33,1.2);
      for(const s of sides)hole(stop,0,10*s,1.58);
      plate(supports,'Shelf motor mounting ear',stop,5,[sign*(caseX-17.5),y,z],'x',printed,8);
      const tab=profile(7.4,29,1,0,0);
      for(const s of sides)hole(tab,0,10*s,1.58);
      plate(supports,'Gearbox flange',tab,3.2,[sign*(caseX-13.4),y,z],'x',graphite,8);
      for(const s of sides)bolt(supports,'Shelf bracket through bolt',[sign*(caseX-11.8),y+10*s,z],'x',1.28,8.1,2.32,1.6,sign);
    }
    const upright=24.5,thickness=15,height=1392-deck,postZ=-2;
    // The white posts sit just aft of their bearings. Keep the bore on the
    // original shoulder axis while leaving a 34 mm central wiring passage.
    const frame=profile(22,height,4);hole(frame,-postZ,height/2-12,5.2);
    plate(supports,'Stationary arbor support',frame,thickness,[sign*upright,deck+height/2,postZ],'x',printed,20);
    round(supports,'Arbor support bushing',[upright*sign,1380,0],'x',5.06,thickness,brass,4.09);
    // The visible shaft appears continuous in the rear opening. Split its
    // rendering at x=0 so each side can still be isolated and inspected.
    const outer=stageX-7;
    const arbor=round(supports,'Fixed shoulder arbor',[sign*outer/2,1380,0],'x',4,outer,steel,0,28);
    named(arbor,arbor.name,'One modeled 8 mm stationary axle runs across both white posts. Each rotating shoulder sleeve rides on its own side.','P10-A027 · P10-A028 · P10-A035 · inferred common axle');
    collar(supports,'Inboard arbor collar',13.5*sign,1380,0).rotateZ(Math.PI/2);
    collar(supports,'Arbor stop collar',35.65*sign,1380,0).rotateZ(Math.PI/2);
    collar(supports,'Inner thrust collar',(chainX-10.7)*sign,1380,0);
    const horn=hole(circle(12.9),0,0,6.38);
    // The rotor local +x is world −Z and local +y is sign Y. The 180°
    // change in cable exit must not rotate the wheel relative to its rollers.
    const startPhase=sign*phaseLow+Math.PI;
    for(let i=0;i<4;i++){
      const angle=startPhase+i*tau/4;
      const u=9.779*Math.cos(angle),y=9.779*Math.sin(angle);
      hole(horn,u,y,1.59);
      bolt(a.shaft,'Input sprocket cap screw',[u,y,8.897],'z',1.43,6.47,2.36,1.5);
    }
    round(a.body,'Input shaft bearing',[0,0,1.13],'z',8.35,2.25,graphite,3.27);
    round(a.shaft,'Sprocket drive spline',[0,0,4.40],'z',3.12,8.8,steel);
    round(a.shaft,'Input sprocket pilot',[0,0,5.59],'z',6.25,6.58,linkMetal,3.16);
    plate(a.shaft,'Four-bolt sprocket horn',horn,3.76,[0,0,4.19],'z',graphite);
    bolt(a.shaft,'Output spline bolt',[0,0,8.89],'z',1.5,0,3.98,1.8);
    const chain=chainLoop(robot,sign*hardware.sprocketX);
    const wheelOptions=(position,phase)=>({position,axis:[1,0,0],radial:[0,0,1],phase});
    const lowWheel=CAD.wheel(robot,'sprocket16',graphite,wheelOptions([sign*hardware.sprocketX,lowY,lowZ],phaseLow));
    tag(a.body,'lift','A');tag(supports,'lift','A');tag(chain.mount,'lift','A');tag(lowWheel.group,'lift','A');
    return {a,arbor,chain,lowWheel,supports};
  }
  function attachAxle(d){
    const support=CAD.cluster(d.group,['shoulderCantilever','shoulderAxle','pinionBearingA','pinionBearingB'],metal);
    const axle=support.getObjectByName('shoulderAxle');
    axle.userData.info.detail='The 8 mm axle stays fixed to the printed bracket. Its original center section carries two independent gear sleeves. The exposed ends follow the photographs.';
    axle.geometry.computeBoundingBox();
    const ends=axle.geometry.boundingBox;
    const pad=profile(14,42.34,1.2);
    hole(pad,0,0,5.1);
    for(const f of sides)hole(pad,0,f*12,2.2);
    plate(support,'Cantilever base spacer',pad,5.21,[42.38,0,0],'x',printed,16);
    for(const s of sides){
      round(support,'Cantilever axle bushing',[0,0,3.96*s],'z',5,5.98,brass,4.07);
      round(support,'Yoke journal',[0,0,26.5*s],'z',5,6.1,brass,4.08);
      collar(support,'Transverse shaft stop',0,0,33.18*s,'z',4.1);
      // Preserve the imported shaft and meet its actual end planes. A036
      // shows both tips. Their projected span suggests about 102 mm overall.
      const edge=Math.abs((s<0?ends.min:ends.max).z)*1000;
      const tip=round(support,'Exposed transverse axle end',[0,0,s*(edge+51)/2],'z',4,51-edge,steel,0,63);
      named(tip,tip.name,'The visible end projects about 21 mm from the fork cheek. The full axle length is estimated from the side view.','P10-A024 · P10-A025 · P10-A036 · fitted end');
      const bearing=support.getObjectByName(s<0?'pinionBearingA':'pinionBearingB');
      bearing.position.z+=s*fit.pinionSpread;
      bearing.scale.x=bearing.scale.y=1.0025;
      const seat=hole(circle(23.51),0,0,21.17);
      plate(support,'Pinion bearing seat',seat,7,[36.07,0,s*offset],'x',printed,24);
      const backing=hole(circle(23.51),0,0,15.17);
      for(const f of sides)hole(backing,f*boltSpacing,-11,1.83);
      plate(support,'Pinion bearing shoulder',backing,5.42,[42.285,0,s*offset],'x',printed,24);
      round(support,'Bearing seal',[32.56,0,s*offset],'x',19.42,.62,graphite,16.98);
      round(s<0?d.bankA:d.bankB,'Bevel wheel journal',[0,0,14.94*s],'z',6.032,15.36,stock,4.09);
    }
    return {axle,support};
  }
  function mountPinion(shoulder,d,hinge,sign,drive,label,name,tag) {
    const center=hinge.position.clone().applyQuaternion(d.group.quaternion).add(d.group.position);
    const motor=servoCase(shoulder,v(-sign*.0023,center.y,center.z),v(sign,0,0),Y,false);
    named(motor.body,name+' '+label+' servo','The housing rotates with the white plate. Its output shaft drives one 15-tooth bevel pinion through a four-screw flange.','P10-A028 · P10-A031 · November 19 correction');
    motor.shaft.name=label+' drive shaft';
    round(motor.body,'Output seal',[0,0,.96],'z',8.45,1.84,graphite,3.21);
    round(motor.shaft,label+' output spline',[0,0,9.6],'z',3.04,19.2,steel);
    round(motor.shaft,'Hub pilot in pinion counterbore',[0,0,12.85],'z',6.34,2.27,steel,3.09);
    const flange=hole(circle(14.94),0,0,3.13);
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2,u=12*Math.cos(t),w=12*Math.sin(t);
      hole(flange,u,w,1.23);
      bolt(motor.shaft,'Pinion flange screw',[u,w,8.77],'z',1.10,11.92,1.79,1.45,-1);
    }
    plate(motor.shaft,'Pinion drive flange',flange,2.9,[0,0,10.22],'z',graphite,20);
    round(motor.shaft,'Spline boss',[0,0,5.32],'z',6.38,6.78,steel,3.12);
    tag(motor.body,'twist',drive);tag(hinge,'twist',drive);
    return motor;
  }
  const baseHorn=-12*rad;
  const axH=v(0,-1,0),axE=Z;
  const P=cm(H),A=cm(U),Q=cm(E),B=cm(L),a0=turn(A,P,axH,baseHorn);
  const rodLength=a0.distanceTo(B),plane=P.clone().addScaledVector(axH,A.clone().sub(P).dot(axH));
  const armRadius=A.clone().sub(plane),armTangent=axH.clone().cross(armRadius);
  function solveElbow(bendDeg) {
    const angle=-Math.min(85,Math.max(0,bendDeg))*rad;
    const end=turn(B,Q,axE,angle),to=end.clone().sub(plane);
    const u=to.dot(armRadius),w=to.dot(armTangent),k=(to.lengthSq()+armRadius.lengthSq()-rodLength*rodLength)/2;
    const half=Math.acos(T.MathUtils.clamp(k/Math.hypot(u,w),-1,1));
    const hornAngle=wrap(Math.atan2(w,u)-half);
    const start=turn(A,P,axH,hornAngle);
    return {hornAngle,angle,start,end};
  }
  function nativeServo(parent,label,p,out,long,origin,keys,phaseAxis,phase){
    const body=group(parent,p.toArray());body.quaternion.copy(basis(out,long));
    const shell=CAD.cluster(body,[keys[0]],metal,{originCm:origin});
    shell.quaternion.copy(body.quaternion).invert();
    const shaft=at(body,label+' output');
    const mount=at(shaft,label+' rotor datum');
    mount.quaternion.copy(body.quaternion).invert();
    const rotor=CAD.cluster(mount,keys.slice(1),k=>k.startsWith('wrist')?graphite:linkMetal,{originCm:origin});
    rotor.quaternion.setFromAxisAngle(phaseAxis,phase);
    named(body,label);
    return {body,shaft,rotor,shell};
  }
  // Measured native hex stock center relative to the common reference,
  // in mm. These offsets also locate the yoke and rocker counterbores.
  const stockY=-.01418110,stockZ=.00002415;
  // The native shaft is 7 mm across flats. An 8.30 mm bore clears the corners.
  function bearing(parent,name,p) {
    const g=at(parent,name,p);
    round(g,'Outer bearing race',[0,0,0],'x',8,4.94,steel,6.92);
    round(g,'Bearing shield',[0,0,0],'x',6.86,4.52,linkMetal,5.20);
    round(g,'Inner bearing race',[0,0,0],'x',5.14,4.94,steel,4.15);
    return g;
  }
  function armParts(d,tag){
    const carrier=d.carrier,output=d.output;
    const yoke=CAD.cluster(carrier,['shoulderYoke'],metal);
    bearing(yoke,'Upper outboard rolling bearing',[-58.185,stockY,stockZ]);
    bearing(yoke,'Upper inboard rolling bearing',[-40.285,stockY,stockZ]);
    const upper=CAD.cluster(output,['upperArmShaft','upperServoCradle','elbowBracket','elbowAxle'],metal);
    for(const x of [-130.815,-226.502,-258.152])collar(upper,'Upper shaft collar',x,stockY,stockZ);
    for(const s of sides){
      round(upper,'Elbow clevis bushing',[-269.652,-.014,s*20.15],'z',3.47,7.84,brass,2.57);
      collar(upper,'Elbow pivot retainer',-269.652,-.014,s*26.56,'z',2.61,4.85,4.6);
    }
    tag(yoke,'twist',null);tag(upper,'twist',null);
    const elbowServo=nativeServo(output,'Elbow servo',P,Y,X,H,['elbowServoCase','elbowDriveDisc'],Y,Math.PI/4);
    round(elbowServo.shaft,'Elbow drive spline',[0,0,-9.91],'z',2.93,1.95,brass);
    for(const u of [-118.75,-69.25])for(const f of sides){
      bolt(upper,'Elbow drive tab screw',[u,-4.54,17.371+5*f],'y',1.23,12.45,2.11,1.46);
    }
    const horn=group(output,P.toArray());horn.name='Elbow crank';
    CAD.cluster(horn,['elbowHorn','upperBall'],metal,{originCm:H});
    horn.getObjectByName('upperBall').scale.setScalar(.997);
    round(horn,'Crank spindle',[0,0,0],'y',2.87,6.97,steel);
    bolt(horn,'Crank retaining screw',[0,3.5,0],'y',1.35,0,3.57,1.85);
    for(const x of sides)for(const z of sides){
      bolt(horn,'Crank flange screw',[x*5.0415,3.505,z*5.0415],'y',.68,9.3,1.77,1.22);
    }
    const tip=cm(U,H).multiplyScalar(1000);
    bolt(horn,'Pushrod ball stud',[tip.x,13.04,tip.z],'y',2.4,16.28,3.76,2.4);
    tag(elbowServo.body,'elbow',null);tag(horn,'elbow',null);tag(upper,'elbow',null);
    const elbow=group(output,Q.toArray());elbow.name='Elbow hinge';
    CAD.cluster(elbow,['elbowRocker','elbowSideA','elbowSideB','lowerBall'],metal,{originCm:E});
    elbow.getObjectByName('lowerBall').scale.set(.997,.997,.88);
    const rocker=at(elbow,'Elbow rocker hardware',Q.clone().multiplyScalar(-1000).toArray());
    for(const s of sides){
      round(rocker,'Rocker bushing',[-269.652,-.014,s*12.10],'z',3.47,7.93,brass,2.57);
      for(const y of [-30.522,-20.522]){
        bolt(rocker,'Forearm servo tab screw',[-306.02,y-.3,s*24.75],'x',.87,9.31,2.10,1.28,-1);
      }
    }
    bearing(rocker,'Forearm proximal bearing',[-283.65,stockY,stockZ]);
    bearing(rocker,'Forearm distal bearing',[-313.54,stockY,stockZ]);
    bolt(rocker,'Rocker ball stud',[-303.039,16.216,-13.03],'z',2.375,28.56,3.71,2.52,-1);
    round(rocker,'Rocker locknut',[-303.039,16.216,14.53],'z',3.64,2.95,steel,2.45,8);
    const link=CAD.elbowLink(output,metal,{from:a0,to:B,radial:[0,0,1]});
    named(link.group,'Elbow pushrod','The crank and rocker meet a constant-length rod at two ball joints. A geometric solve locates the crank for the requested bend.','P10-A042 · Fusion 0.11, 0.15 and 0.623');
    const linkHome=link.group.quaternion.clone();
    tag(link.group,'elbow',null);tag(elbow,'elbow',null);
    const pIn=cm(spurIn,E).addScaledVector(Y,-fit.spurDrop);
    const foreServo=nativeServo(elbow,'Forearm servo',pIn,v(-1,0,0),Z,spurIn,
      ['forearmServoCase','forearmDriveDisc'],X,fit.spurPhase-Math.atan2(1.377,6.996));
    round(foreServo.shaft,'Forearm drive spline',[0,0,-10.0],'z',2.95,1.96,brass);
    const inputGear=group(elbow,pIn.toArray());inputGear.name='Forearm driving pinion';
    const driveGear=CAD.cluster(inputGear,['spurInput11'],mats.gear,{originCm:spurIn});
    driveGear.rotation.x=fit.spurPhase;
    round(driveGear,'Spur hub',[0,0,0],'x',3.35,7.53,steel);
    bolt(driveGear,'Spur retaining screw',[-3.80,0,0],'x',1.4,0,3.67,1.56,-1);
    for(let i=0;i<4;i++){
      const a=tau*i/4-Math.atan2(1.377,6.996);
      bolt(driveGear,'Spur flange screw',[-3.80,7.13*Math.cos(a),7.13*Math.sin(a)],'x',.68,9.71,1.62,1.13,-1);
    }
    const forearm=group(elbow,cm(spurOut,E).toArray());forearm.name='Forearm roll';
    CAD.cluster(forearm,['spurOutput11','forearmShaft','wristCradle'],k=>k==='spurOutput11'?mats.gear:metal(k),{originCm:spurOut});
    const hardware=at(forearm,'Distal shaft hardware',cm(spurOut).multiplyScalar(-1000).toArray());
    for(const x of [-277.65,-319.54,-334.12,-473.773])collar(hardware,'Forearm shaft collar',x,stockY,stockZ);
    for(const u of [-495.323,-480.323])for(const s of sides){
      bolt(hardware,'Wrist bracket screw',[u,-.014+7.5*s,-23.36],'z',.91,7.88,1.55,1.05,-1);
    }
    for(const [x,y] of [[-487.323,7],[-487.323,-7],[-480.323,0]]){
      bolt(hardware,'Wrist bracket screw',[x,y-.014,23.36],'z',.91,7.88,1.55,1.05);
    }
    tag(foreServo.body,'forearm',null);tag(inputGear,'forearm',null);tag(forearm,'forearm',null);
    const wrist=group(forearm,cm(W,spurOut).toArray());wrist.name='Wrist output';
    const wristServo=nativeServo(forearm,'Wrist servo',cm(W,spurOut),Z,X,W,
      ['wristServoCase','wristDriveDiscA','wristDriveDiscB'],Z,0);
    for(const s of sides) {
      round(wrist,'Wrist output shaft',[0,0,21.018*s],'z',3.14,1.51,brass);
      for(let i=0;i<4;i++){
        const a=i*tau/4;
        bolt(wrist,'Wrist flange stud',[7.071*Math.cos(a),7.071*Math.sin(a),s*25.82],'z',
          1.36,2.19,2.29,1.47,s);
      }
      const tick=solid(wrist,'Flange witness mark',[-4.5,4.5,s*25.846],[4.16,.85,.06],mark);
      tick.rotation.z=-Math.PI/4;
    }
    named(wrist,wrist.name,'The two bare flange faces share one modeled angle. The physical coupling and which side supplies torque remain unconfirmed.','P10-A005 · P10-A043 · Fusion 0.527');
    tag(wristServo.body,'wrist',null);tag(wrist,'wrist',null);
    return {output,carrier,elbow,forearm,wrist,horn,pushrod:link.group,elbowServo,foreServo,wristServo,
      inputGear,link,linkHome,upper,rocker,hardware};
  }
  function leads(arm,tag) {
    const sign=arm.sign;
    // Sweep a three-conductor ribbon around a common centerline. Parallel
    // transport and a distributed twist keep each cross section spaced even
    // where the bundle turns towards a plug.
    function ribbon(parent,name,points,colors,key,drive,first=Z,moving=0,last=Z){
      const mount=at(parent,name),segments=moving?32:26,sides=7;
      const rest=points.map(mmv),curve=new T.CatmullRomCurve3(rest.map(p=>p.clone()));
      curve.arcLengthDivisions=72;
      const wires=colors.map((material,k)=>{
        const g=new T.TubeGeometry(curve,segments,.000515,sides,false);
        const wire=named(mesh(g,material,[0,0,0],mount),name+' · conductor '+(k+1));
        wire.castShadow=false;wire.userData.flexible=true;wire.frustumCulled=!moving;
        return g;
      });
      const mark=first.clone(),offset=v(),p=v(),n=v();
      function update(angle) {
        for(let i=0;i<moving;i++)curve.points[i].copy(rest[i]).applyAxisAngle(X,angle);
        curve.updateArcLengths();
        const f=curve.computeFrenetFrames(segments,false);
        const phi=(k,a)=>Math.atan2(f.binormals[k].dot(a),f.normals[k].dot(a));
        const start=phi(0,mark.copy(first).applyAxisAngle(X,angle));
        const twist=wrap(phi(segments,last)-start);
        for(let k=0;k<=segments;k++){
          curve.getPointAt(k/segments,p);
          const a=start+twist*k/segments;
          offset.copy(f.normals[k]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[k],Math.sin(a)).multiplyScalar(.00126);
          for(let t=0;t<=sides;t++){
            const q=t*tau/sides;
            n.copy(f.normals[k]).multiplyScalar(-Math.cos(q)).addScaledVector(f.binormals[k],Math.sin(q));
            const id=k*(sides+1)+t;
            for(let j=0;j<3;j++){
              const {position,normal}=wires[j].attributes;
              normal.setXYZ(id,n.x,n.y,n.z);
              position.setXYZ(id,p.x+n.x*.000515+offset.x*(j-1),p.y+n.y*.000515+offset.y*(j-1),p.z+n.z*.000515+offset.z*(j-1));
            }
          }
        }
        for(const g of wires){
          g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;
          g.computeBoundingSphere();
        }
      }
      update(0);tag(mount,key,drive);return update;
    }
    const mirrored=p=>p.map(([x,y,z])=>[x*sign,y,z]);
    ribbon(robot,'Shelf servo lead',mirrored([[55,1314,lowZ*1000+15],[55,1314,56],
      [50,1306,67],[47,1290,68],[47,1275,58],[53,1266,30],
      [64,1265,1],[71,1273,-17],[72,1276,-25],
      [72,1276,-32]]),leadFinishes,'lift','A',X,0,X);
    const flex=[];
    for(let j=0;j<2;j++){
      const s=(j===0?1:-1)*sign,x=70.25+j*3.5;
      const mount=at(robot,'Pinion '+(j+1)+' service loop',[0,1380,0]);
      const path=mirrored([[backX+2,30,s*offset],[backX-3,30,s*offset],[120,30,s*offset],
        [112,32,s*34],[103,35,s*34],[86,36,s*34],[x+1.5,27,s*18],
        [x,20,-26],[x,-8,-34],[x,-41,-37],[x,-74,-36],[x,-100,-36]]);
      flex.push(ribbon(mount,'Flexible pinion lead',path,leadFinishes,'twist',j===0?'B':'C',Z,5));
    }
    ribbon(arm.output,'Elbow servo pigtail',[[-114,-29,17],[-132,-29,16],[-148,-15,10],[-155,-8,6],
      [-176,-7,3],[-187,-7,3]],thinLeads,'elbow',null);
    ribbon(arm.rocker,'Forearm servo lead',[[-275.23,-25.8,13],[-270,-30,18],[-275,-36,32],
      [-304,-42,37],[-329,-30,23],[-352,-14,12]],thinLeads,'forearm',null);
    ribbon(arm.hardware,'Wrist servo pigtail',[[-486,9.93,-1],[-485,17,-1],[-462,19,1],
      [-438,10,5],[-416,9,5],[-400,13,5]],thinLeads,'wrist',null);
    for(const [parent,anchor,key] of [[arm.output,[-192,-7,3],'elbow'],[arm.rocker,[-357,-14,12],'forearm'],[arm.hardware,[-395,13,5],'wrist']]){
      const plug=solid(parent,'Three-way cable plug',anchor,[10,3.7,6.8],graphite);
      tag(plug,key,null);
    }
    let last=null;
    return t=>{if(t!==last){for(const reposition of flex)reposition(t);last=t;}};
  }
  // The Professor clocks the arm 90 degrees from the source fixture.
  // Pivot the shaft itself on the bearing line. Counter-shift the child
  // hardware into its original stock frame so it moves as one rigid part.
  function centerStock(joint){
    const shaft=v(0,stockY*.001,stockZ*.001);
    const datum=new T.Group();
    for(const child of joint.children.slice())datum.add(child);
    datum.position.copy(shaft).negate();
    joint.position.add(shaft);
    joint.add(datum);
    return datum;
  }
  // Keep the two raw mesh setters private to this assembly. Nothing in
  // the viewer can jog a pinion by addressing its differential directly.
  const bevelDrive=new WeakMap();
  function armBuild(name,sign) {
    const tag=(obj,key,drive)=>tagged(obj,name,key,drive);
    const shoulder=at(robot,name+' chain-driven shoulder carrier',[stageX*sign,1380,0]);
    const mounts=plates(shoulder,sign);
    const lift=shelfDrive(name,sign,tag);
    const highWheel=CAD.wheel(shoulder,'sprocket24',printed,{
      position:[sign*(chainX-stageX)*.001,0,0],axis:[1,0,0],radial:[0,0,1],phase:phaseTop});
    tag(shoulder,'lift','A');
    const d=CAD.differential(shoulder,key=>key.startsWith('bevelPinion')?mats.gear:grayGear,{
      position:[sign*(axleX-stageX)*.001,0,0],axis:[0,0,-sign],radial:[-sign,0,0]});
    bevelDrive.set(d,d.drive);
    delete d.drive;delete d.setAngles;
    named(d.group,name+' shoulder differential','The plate carries the twin inputs. Two opposed 30-tooth gear pairs combine their motions into yoke tilt and shaft roll.','Fusion 0.1, 0.3, 0.7, 0.8, 0.125–127');
    const {axle,support}=attachAxle(d);
    const b=mountPinion(shoulder,d,d.gearA,sign,'B','Pinion 1',name,tag);
    const c=mountPinion(shoulder,d,d.gearB,sign,'C','Pinion 2',name,tag);
    tag(support,'lift','A');tag(d.group,'twist',null);
    const moving=armParts(d,tag);
    const arm={name,sign,shoulder,...mounts,...lift,b,c,highWheel,d,axle,support,...moving,q:[0,0,0,0,0,0],last:null};
    arm.harness=leads(arm,tag);
    arm.upperDatum=centerStock(arm.output);
    arm.foreDatum=centerStock(arm.forearm);
    axis(shoulder,'x');axis(arm.output,'x');axis(arm.elbow,'z');axis(arm.forearm,'x');axis(arm.wrist,'z');
    arms[name]=arm;
    return arm;
  }
  // The two physical inputs are readouts. Positive rotation is clockwise
  // when looking at either shoulder from the outside. In the CAD frame a
  // negative fork angle raises the arm outwards on both sides.
  const pairBounds=Object.freeze({roll:60,up:18,down:4,ratio:2});
  const validPose=q=>Array.isArray(q)&&q.length===6&&[0,1,2,3,4,5].every(i=>Number.isFinite(q[i]));
  function withinPair(q){
    return validPose(q)&&q[5]>=-pairBounds.up-1e-8&&q[5]<=pairBounds.down+1e-8&&
      Math.abs(q[1])+pairBounds.ratio*Math.abs(q[5])<=pairBounds.roll+1e-8;
  }
  // Enforce increments, not absolute shaft positions. Reversing a pair
  // may take one shaft through zero without stopping it. A nonzero step
  // must change just roll (equal) or just fork (opposite), never both.
  function pairedStep(from,to){
    return validPose(from)&&validPose(to)&&(from[1]===to[1]||from[5]===to[5]);
  }
  // For a transition between saved poses, unload the more constrained
  // axis first. Each leg is issued as its own synchronized pair command.
  function nextPair(from,to){
    if(!withinPair(to))return from.slice();
    if(pairedStep(from,to))return to.slice();
    const result=to.slice();
    const rollFirst=Math.abs(to[1])-Math.abs(from[1])<=pairBounds.ratio*(Math.abs(to[5])-Math.abs(from[5]));
    const hold=rollFirst?5:1;
    result[hold]=from[hold];
    return result;
  }
  function shaftAngle(arm,drive){
    const [lift,roll]=arm.q,tilt=arm.q[5]||0;
    if(drive==='A')return 1.5*lift;
    if(drive==='B')return roll-pairBounds.ratio*tilt;
    if(drive==='C')return roll+pairBounds.ratio*tilt;
    throw new Error('Unknown shoulder drive '+drive);
  }
  function setShaft(arm,drive,degrees){
    if(drive!=='A'||!Number.isFinite(degrees))return false;
    arm.q[0]=degrees/1.5;
    return true;
  }
  function apply(arm) {
    if(!withinPair(arm.q)||(arm.last&&!pairedStep(arm.last,arm.q))){
      arm.q=(arm.last||[0,0,0,0,0,0]).slice();
      return false;
    }
    if(arm.last&&arm.q.every((value,i)=>arm.last[i]===value))return true;
    arm.last=arm.q.slice();
    const [lift,twist,bend,fore,wrist]=arm.q.map(x=>x*rad),sign=arm.sign;
    const platform=1.5*lift,topAngle=-lift,lowAngle=-platform;
    const input1=shaftAngle(arm,'B')*rad,input2=shaftAngle(arm,'C')*rad;
    arm.a.shaft.rotation.z=lowAngle*sign;
    arm.b.shaft.rotation.z=-input1;arm.c.shaft.rotation.z=-input2;
    arm.shoulder.rotation.x=topAngle;
    arm.lowWheel.spin(lowAngle);
    arm.chain.set(platform*r[0]);arm.harness(topAngle);
    // Four mesh equations establish a downward arm datum while preserving tooth phase.
    // Each shaft turns a bank. The two banks always receive the same step magnitude.
    const cradleHome=Math.PI/2,rollHome=-sign*Math.PI/2;
    const pinA=rollHome-2*cradleHome+input1,pinB=rollHome+2*cradleHome+input2;
    bevelDrive.get(arm.d)(pinA,pinB);
    const e=solveElbow(bend/rad);
    arm.horn.quaternion.setFromAxisAngle(axH,e.hornAngle);
    arm.elbowServo.shaft.rotation.z=-e.hornAngle;
    arm.elbow.rotation.z=e.angle;arm.link.setEndpoints(e.start,e.end);
    // Set roll from the home frame each time so Home restores the same socket pose
    // after dragging or jumping between arbitrary servo positions.
    arm.link.group.quaternion.setFromUnitVectors(unit(B.clone().sub(a0)),unit(e.end.clone().sub(e.start))).multiply(arm.linkHome);
    arm.forearm.rotation.x=fore;arm.inputGear.rotation.x=-fore;
    arm.foreServo.shaft.rotation.z=fore;
    arm.wrist.rotation.z=wrist;arm.wristServo.shaft.rotation.z=wrist;
    arm.state={platform,twist,input1,input2,topAngle,lowAngle,cradleHome,rollHome,pinA,pinB,e};
    return true;
  }
  // Observations from a single solver tick. Do not copy them into arm.q,
  // which describes the requested pose and is checked on every operator edit.
  function measured(arm,obs,worldToShelf){
    const key=arm.name+'_',q=obs.angles_deg,angle=k=>q[key+k]*rad,
          input1=angle('B'),input2=angle('C'),topAngle=angle('lift'),lowAngle=angle('input');
    arm.a.shaft.rotation.z=lowAngle*arm.sign;
    arm.b.shaft.rotation.z=-input1;arm.c.shaft.rotation.z=-input2;
    arm.shoulder.rotation.x=topAngle;
    arm.lowWheel.spin(lowAngle);arm.harness(topAngle);
    const pts=obs.chain[arm.name].map(p=>{
      const a=new T.Vector3(...p).applyMatrix4(worldToShelf);a.x=0;return a;
    });
    arm.chain.setPoints(pts);
    const d=arm.d,h=Math.PI/2,r=-arm.sign*h;
    d.gearA.rotation.x=r-2*h+input1;d.gearB.rotation.x=r+2*h+input2;
    d.bankA.rotation.z=h-r/2+angle('bankA');d.bankB.rotation.z=h+r/2+angle('bankB');
    d.carrier.rotation.z=h+angle('fork');d.output.rotation.x=r+angle('rotate');
    const horn=baseHorn+angle('horn'),rocker=angle('elbow');
    const start=turn(A,P,axH,horn),end=turn(B,Q,axE,rocker);
    arm.horn.quaternion.setFromAxisAngle(axH,horn);
    arm.elbowServo.shaft.rotation.z=-horn;arm.elbow.rotation.z=rocker;
    arm.link.setEndpoints(start,end);
    arm.link.group.quaternion.setFromUnitVectors(unit(B.clone().sub(a0)),unit(end.clone().sub(start))).multiply(arm.linkHome);
    arm.forearm.rotation.x=angle('forearm');arm.inputGear.rotation.x=angle('driver');
    arm.foreServo.shaft.rotation.z=-angle('driver');
    arm.wrist.rotation.z=arm.wristServo.shaft.rotation.z=angle('wrist');
    arm.measured={B:q[key+'B'],C:q[key+'C'],vb:obs.motors[key+'B'].velocity_deg_s,vc:obs.motors[key+'C'].velocity_deg_s,stopped:obs.stops[arm.name]};
  }
  function diagnostics(name){
    const arm=arms[name];apply(arm);scene.updateMatrixWorld(true);
    const s=arm.state,deg=a=>a/rad,d=arm.d;
    const world=o=>o.getWorldPosition(new T.Vector3()).toArray();
    const crankTip=arm.horn.localToWorld(cm(U,H)),rockerTip=arm.elbow.localToWorld(cm(L,E));
    const from=arm.upperDatum.localToWorld(s.e.start.clone()),to=arm.upperDatum.localToWorld(s.e.end.clone());
    return {
      shelfMotorDeg:deg(s.platform),plateDeg:-deg(arm.shoulder.rotation.x),pinion1MotorDeg:deg(s.input1),pinion2MotorDeg:deg(s.input2),
      differentialYokeDeg:deg(d.carrier.rotation.z-s.cradleHome),
      pinionADeg:deg(d.gearA.rotation.x-(s.rollHome-2*s.cradleHome)),pinionBDeg:deg(d.gearB.rotation.x-(s.rollHome+2*s.cradleHome)),
      upperArmTwistDeg:deg(d.output.rotation.x-s.rollHome),elbowBendDeg:-deg(s.e.angle),elbowHornDeg:deg(s.e.hornAngle-baseHorn),
      shelfCaseWorld:world(arm.a.body),pinion1CaseWorld:world(arm.b.body),pinion2CaseWorld:world(arm.c.body),elbowHingeWorld:world(arm.elbow),wristWorld:world(arm.wrist),
      shelfCaseFixed:arm.a.body.parent===robot||arm.a.body.parent.name==='Waist payload',shoulderCaseOnPlate:[arm.b,arm.c].every(m=>m.body.parent===arm.shoulder),
      upperSprocketOnPlate:arm.highWheel.group.parent===arm.shoulder,
      chainLinks:count,chainPitchM:pitch,chainMaximumPitchErrorM:arm.chain.pitchError,chainCentreDistanceM:distance,chainClosureErrorM:Math.abs(beltLength(distance)-total),
      chainTravelErrorM:Math.abs(s.lowAngle*r[0]-s.topAngle*r[1]),
      meshResidual:Math.max(Math.abs(d.gearA.rotation.x+2*d.bankA.rotation.z),Math.abs(d.gearB.rotation.x-2*d.bankB.rotation.z),
        Math.abs(2*(d.bankA.rotation.z-d.carrier.rotation.z)+d.output.rotation.x),Math.abs(2*(d.bankB.rotation.z-d.carrier.rotation.z)-d.output.rotation.x)),
      pushrodLengthM:s.e.start.distanceTo(s.e.end),pushrodClosureErrorM:Math.abs(s.e.start.distanceTo(s.e.end)-rodLength),
      pushrodJointErrorM:Math.max(from.distanceTo(crankTip),to.distanceTo(rockerTip)),forearmGearResidual:Math.abs(arm.forearm.rotation.x+arm.inputGear.rotation.x)
    };
  }
  return {armBuild,apply,measured,diagnostics,shaftAngle,setShaft,pairBounds,withinPair,pairedStep,nextPair,solveElbow,dimensions:Object.freeze({axleX,stageX,chainX,offset,topY,lowY,lowZ,pitch,count,distance,lean,phaseTop,phaseLow})};
})();
window.ProfessorRig=ProfessorRig;
function makeArm(name,sign){ProfessorRig.armBuild(name,sign);}
function applyArm(arm){return ProfessorRig.apply(arm);}
