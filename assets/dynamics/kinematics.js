/* Inverse geometry supplies setpoints only. MuJoCo integrates the linked output bodies. */
function professorKinematics(geo) {
  'use strict';
  const rad=Math.PI/180, add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]),
    scale=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),
    cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  function rot(k,q,v){
    const s=Math.sin(q),c=Math.cos(q);
    return add(add(scale(v,c),scale(cross(k,v),s)),scale(k,(1-c)*dot(k,v)));
  }
  const about=(k,p,q,v)=>add(p,rot(k,q,sub(v,p)));
  const norm=v=>Math.hypot(...v);
  function crank(k,c,t,f,b){
    const v=sub(t,c),d=sub(b,c),n=cross(k,v),x=dot(v,d),y=dot(n,d),
      w=(dot(v,v)+dot(d,d)-norm(sub(f,t))**2)/(2*Math.hypot(x,y));
    if(!(Math.abs(w)<=1+1e-8))throw Error('Link cannot reach');
    const a=Math.atan2(y,x)-Math.sign(dot(n,sub(f,c)))*Math.acos(Math.min(1,Math.max(-1,w)));
    return Math.atan2(Math.sin(a),Math.cos(a));
  }
  const stages={},waist=geo.waist;
  for(const key of ['upper','lower']){
    const layer=waist[key],pivot=key==='upper'?waist.pitch:waist.roll;
    layer.ids.forEach((id,i)=>{
      const sign=i?-1:1,mirror=([x,y,z])=>[sign*x,y,z],shaft=mirror(layer.shaft),pin=add(shaft,mirror(layer.offset)),anchor=mirror(layer.anchor);
      stages[id]={id,key,sign,pivot,axis:layer.axis,shaft,pin,anchor,length:norm(sub(pin,anchor)),radius:norm(sub(pin,shaft))};
    });
  }
  function waistTargets(pitch,roll){
    if(!(Math.abs(pitch)<=waist.upper.bodyLimit&&Math.abs(roll)<=waist.lower.bodyLimit))throw Error('Waist angle outside the virtual range');
    const targets={};
    for(const a of Object.values(stages)){
      const b=about(a.axis,a.pivot,(a.key==='upper'?pitch:-roll)*rad,a.anchor);
      targets['w'+a.id]=crank(a.axis,a.shaft,a.pin,a.anchor,b);
    }
    return targets;
  }
  function waistPose(pitch,roll,measured){
    const outputs=measured||waistTargets(pitch,roll),ends={};
    const carry=v=>about([0,0,1],waist.roll,roll*rad,v),undo=v=>about([0,0,1],waist.roll,-roll*rad,v);
    for(const a of Object.values(stages)){
      const angle=outputs['w'+a.id],tip=about(a.axis,a.shaft,angle,a.pin);
      const eye=a.key==='upper'?about(a.axis,a.pivot,pitch*rad,a.anchor):undo(a.anchor);
      ends[a.id]={angle,pin:carry(tip),anchor:carry(eye),shaft:carry(a.shaft),tip,eye,gap:norm(sub(tip,eye))-a.length};
    }
    return ends;
  }
  function elbow(side,v){
    const {horn:[pt,k],elbow:[o,axis],ends:[t,f]}=geo.elbow[side];
    return crank(k,add(pt,scale(k,dot(k,sub(t,pt)))),t,f,about(axis,o,-v*rad,f));
  }
  function headTargets(h){
    const {nod=0,tilt=0,turn=0,lean=0}=h, a=geo.head, out={neck:turn*rad,lean:lean*rad};
    if([nod,tilt,turn,lean].some((v,i)=>!Number.isFinite(v)||Math.abs(v)>[9,11,35,8][i]+1e-8))throw Error('Head limit');
    for(const [key,s] of [['a',1],['b',-1]]){
      const c=[s*a.C,a.H,a.F],t=add(c,[s*a.U,0,a.V]),f=[s*a.B,a.H,0],
        b=rot([1,0,0],-nod*rad,rot([0,0,1],-tilt*rad,f));
      out[key]=('a' in h || 'b' in h)?(Number.isFinite(h[key])?h[key]*rad:NaN):crank([0,1,0],c,t,f,b);
      if(!(Math.abs(out[key])<=49*rad+1e-9))throw Error('Both head targets must be within travel');
    }
    return out;
  }
  return {stages,waistTargets,waistPose,elbow,headTargets,rot,about};
}
