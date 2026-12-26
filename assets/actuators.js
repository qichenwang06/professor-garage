/* Actuator registry for the Garage simulation.
   A "carried" part changes frame with an upstream joint. Its own shaft
   need not rotate relative to its case. Keep it out of the torque path. */
(function(host){
'use strict';
host.mapProfessorDrives=function(exterior){
 const list=[],byId=new Map(),owners=new Map(),h=exterior.linkage;
 function collect(roots,exclude=[]){
   const omit=new Set(exclude),out=new Set();
   const walk=o=>{
     if(!o||omit.has(o)||o.userData.flexible||o.userData.renderBatch||o.userData.decal||axisMarks.includes(o))return;
     if(o.isMesh)out.add(o);
     else for(const c of o.children)walk(c);
   };
   for(const root of roots)walk(root);
   return out;
 }
 function add(id,name,area,detail,cases,live,carried=[],view='Full',status='Modeled'){
   const motor=cases instanceof Set?cases:collect(cases);
   const driven=live instanceof Set?live:collect(live);
   const payload=carried instanceof Set?carried:collect(carried);
   for(const m of motor){
     if(owners.has(m))throw Error('Duplicate actuator '+id);
     owners.set(m,id);m.userData.actuator=id;
     driven.delete(m);payload.delete(m);
   }
   for(const m of driven){(m.userData.driven??=[]).push(id);payload.delete(m)}
   for(const m of payload)(m.userData.carried??=[]).push(id);
   const item={id,name,area,detail,motor,driven,carried:payload,view,status};
   byId.set(id,item);list.push(item);
 }
 if(h){
   for(const p of h.pair){
     const opposite=h.pair.find(q=>q!==p);
     add('head-'+p.key,'Head '+p.id,'Head & neck',
       'This disc moves its own rod against the shared hub. Both links set the angle of the deck.',
       [p.body],collect([p.disc,p.rod,h.spindle,h.cross,...h.core.children.filter(m=>m.name==='Deck fork')],[opposite.studBase,h.deck]),
       [h.core,h.harness,exterior.head,opposite.body,opposite.disc], 'Linkage','Estimated');
   }
   add('neck','Neck turn','Head & neck',
     'The REEFS 1100 SMART turns the lower hub, shaft and collar. The case leans with the drum. Transfer to the upper spindle is estimated at 1:1. The shoulder axle stays separate.',
     [h.lowerDrive],collect([h.shaft,h.yaw],[h.cross]),[h.cross,exterior.head],'NeckDrive','Inferred');
   add('neck-lean','Neck lean','Head & neck',
     'The servo inside the green tube leans the neck and carries the turn drive. The pivot connection and angles are estimates. The shoulder axle stays still.',
     [exterior.leanDrive],[exterior.leanRotor,exterior.leanMount,
       ...exterior.sleeve.children.filter(o=>/drum ear|neck journal|Drum shoulder/.test(o.name))],
     [exterior.neck,h.moving,exterior.head],'Lean','Estimated');
 }
 for(const [name,a] of Object.entries(arms)){
   const prefix=name+'-',area=name==='left'?'Left arm':'Right arm';
   const motor=(code,label,desc,m,live,held,view,status)=>{
     add(prefix+code,label,area,desc,collect([m.body],[m.shaft]),live,held,view,status);
   };
   motor('A','Chain lift','The shelf sprocket drives the chain, upper wheel and shoulder plate. The plate carries both pinion servos.',a.a,
     collect([a.a.shaft,a.lowWheel.group,a.chain.mount,a.shoulder],[a.b.body,a.c.body,a.d.group]),
     [a.d.group,a.b.body,a.c.body],'Chest');
   for(const [code,i,m] of [['B',1,a.b],['C',2,a.c]]){
     motor(code,'Pinion '+i,'Always paired with pinion '+(3-i)+'. Both turn together to rotate the arm or in opposite directions to raise and lower it. Both stop together.',m,
       collect([a.b.shaft,a.c.shaft,a.d.gearA,a.d.gearB,a.d.bankA,a.d.bankB,a.carrier,a.output],[a.elbowServo.body,a.horn,a.pushrod,a.elbow]),[a.elbowServo.body,a.horn,a.pushrod,a.elbow],'Pinions');
   }
   motor('E','Elbow','The crank pushes the fixed-length rod. The rocker swings the forearm around the elbow pin.',a.elbowServo,
      collect([a.elbowServo.shaft,a.horn,a.pushrod,a.elbow],[a.foreServo.body,a.inputGear,a.forearm]),[a.foreServo.body,a.inputGear,a.forearm],'Elbow');
   motor('F','Forearm','The two spur gears roll the forearm and carry the wrist.',a.foreServo,
      collect([a.foreServo.shaft,a.inputGear,a.forearm],[a.wrist,a.wristServo.body]),[a.wrist,a.wristServo.body],'Forearm');
   motor('W','Wrist','Both output flanges move together in the model. The physical coupling and driven side are unverified.',a.wristServo,[a.wristServo.shaft,a.wrist],[],'Wrist','Estimated');
 }
 const waist=exterior.waist,wm=exterior.waistModel;
 for(const side of ['Left','Right']){
   const same=m=>Math.sign(m.getWorldPosition(new T.Vector3()).x)===(side==='Left'?1:-1);
   const find=(names,repeated)=>{
     const roots=names.map(n=>waist.getObjectByName(side+' '+n));
     if(repeated)waist.traverse(m=>{if(m.name===repeated&&same(m))roots.push(m)});
     return roots;
   };
   const prefix='waist-'+side.toLowerCase();
   add(prefix+'-front',side+' front','Waist',
     'The round horn pushes a silver rod against a fixed base stud. Its partner supports the other side as the entire cradle rolls.',
     find(['rear waist cap','lower red case','forward casing','cable relief','cable gland'],'Rear case screw'),
     [wm.cranks[side==='Left'?17:19],wm.links[side==='Left'?17:19],...find(['base link anchor','base anchor shoulder','front link · anchor stud'])],
     [wm.frames.cargo,wm.frames.roll],'Cradle','Roll');
   add(prefix+'-side',side+' side','Waist',
     'The upper shaft swings an offset crank. Its silver rod pivots the side plates and pitches the chest around the lower hinge.',
     find(['upper waist housing']),[wm.cranks[side==='Left'?18:20],wm.links[side==='Left'?18:20],wm.plates,...find(['lower hinge'])],
     [wm.frames.cargo],side==='Left'?'SideLink':'OtherLink','Pitch');
 }
 return {list,byId,owners};
};
})(window);
