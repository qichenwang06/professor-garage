/* Open-ear reconstruction. The two cranks ride on the head. The common
   hub stays on the turn spindle. Estimated bridge, bearings and loom.
   Dimensions in millimetres. The original shell stays in its fitted frame. */
(function(host){
'use strict';
host.buildHeadInterior=function(k){
 const {head,neck,neckBracket,post,lowerDrive,shaft,part,at,shape,block,rounded,roundRect,disk,plate,ann,turned,bolt,hole,outline,print,finish,hose,
   anod,slot,iron,brushed,nickel,nut,zinc,brass,chip,cableRed,cableAmber,cableBrown,cableBlue,cableWhite,cableGreen,orange,emerald,
   strapMatch}=k;
 const motion=host.ProfessorMotion,{P,C,F,B,H,U,V,L,cradle,hornHeight}=motion.dims;
 const mm=a=>a.map(x=>x/1000), D=Math.PI/180,pi=Math.PI;
 const ref='Open ear and underside views · estimated sizes and travel';
 const detail=(parent,name,desc,pos)=>part(parent,name,desc,ref,pos);
 const matte=finish('Hard black anodizing',0x303138,.4,.37);
 const pearl=finish('Lever terminal insulation',0xc4c9c7,.15,.42);
 const blue=finish('Turnbuckle mark',0x347894,.36,.3);
 // The small dark receiver follows the tilted neck top. Both fork axes
 // meet on the spindle instead of hanging ahead of the neck on a shelf.
 const fixed=detail(neck,'Neck bearing pedestal','The tapered boss joins the inclined guide to the underside of the upright fork. Its internal transmission is inferred.');
 const heel=detail(post,'Spindle receiver','The polished ring seats directly on top of the green sleeve.');
 ann(heel,'Receiver collar',9.95,15.5,0,2.6,iron);
 disk(heel,'Receiver boss',9.9,2.6,nickel,[0,1.3,0]);
 const y0=.006+1000*post.position.y+2.6*Math.cos(post.rotation.x),z0=1000*post.position.z+2.6*Math.sin(post.rotation.x);
 const slope=post.rotation.x;
 const seat=outline([[z0-9*Math.cos(slope),y0+9*Math.sin(slope)],[z0+9*Math.cos(slope),y0-9*Math.sin(slope)],
     [54,1589],[54,1590],[34,1590],[34,1588]]);
 plate(fixed,'Pivot shoe',seat,15.6,matte,[7.8,0,0],'x');
 disk(fixed,'Turn bearing',13.5,4,matte,[0,P[1]-52,P[2]]);
 const moving=detail(robot,'Head mechanism','The spindle turns both forks. The crossing pivots support the upper deck. Each crank is linked to the common hub.',P);
 const yaw=detail(moving,'Turn spindle and shared hub','The upright carries both inboard ball studs. The common turn axis and ratio are estimated.');
 const cross=detail(yaw,'Cross bearing','An open trunnion lets the two fork axes cross around the central post.');
 const deck=detail(cross,'Moving head deck','Both servo bodies tip with the shell. Their discs turn independently on the deck.');
 const core=detail(deck,'Head cradle','The outer fork carries the deck about the side pins. A central opening lets the post remain upright.');
 const spindle=detail(yaw,'Shared link hub','Both links meet this one hub. It turns with the neck and stays upright during a nod.');
 const column=host.ProfessorHead.panel(T,'Turn column');
 column.userData.serviceKey='Turn column';
 shape(yaw,'Turn column',column,matte);
 ann(yaw,'Lower bearing trim',10,11.5,-45.5,-43,nickel);
 // Split clamp and the two recessed fixings on each heel are visible
 // below the fork in the underside stills. Keep the centre through-bored.
 const flange=new T.Shape();
 // A shallow scallop leaves the bridge between the two screw bosses
 // visible from below. Both halves of the clamp clear the central boss.
 const shoeArc=Math.acos(19.2/23.075);
 function sideArc(offset){
   for(let k=0;k<=28;k++){
     const a=offset+(k/14-1)*shoeArc;
     flange.lineTo(.023075*Math.cos(a),.023075*Math.sin(a));
   }
 }
 flange.moveTo(-.015,-.0242);flange.lineTo(-.0115,-.0242);
 flange.quadraticCurveTo(0,-.0217,.0115,-.0242);
 flange.lineTo(.015,-.0242);
 flange.quadraticCurveTo(.0192,-.0242,.0192,-.0200);
 sideArc(0);
 flange.lineTo(.0192,.0200);flange.quadraticCurveTo(.0192,.0242,.015,.0242);
 flange.lineTo(.0115,.0242);flange.quadraticCurveTo(0,.0217,-.0115,.0242);
 flange.lineTo(-.015,.0242);
 flange.quadraticCurveTo(-.0192,.0242,-.0192,.0200);
 sideArc(pi);
 flange.lineTo(-.0192,-.0200);flange.quadraticCurveTo(-.0192,-.0242,-.015,-.0242);
 flange.closePath();hole(flange,0,0,20.12);
 for(const z of [-19.25,19.25])for(const x of [-15.1,15.1]){
   hole(flange,x,z,1.64);
   bolt(yaw,'Fork shoe bolt',[x,-28.4,z],'y',-1,2.25,nickel);
 }
 plate(yaw,'Fork shoe clamp',flange,6.4,brushed,[0,-22,0],'y',0,32);
 ann(yaw,'Fork root band',8.3,22.8,-22,-19,zinc);
 plate(yaw,'Inner fork bridge',roundRect(0,0,29,47,6),1,brushed,[0,-18,0],'y');
 disk(spindle,'Kingpin foot',8,4,iron,[0,-16,0]);
 disk(spindle,'Upright shaft',4.25,H+2,nickel,[0,(H-26)/2,0]);
 // The hollow cross is a flat-sided annular spider. Journals meet the
 // flats so the four pivot pins do not cut through the central spindle.
 const bearing=roundRect(0,0,29,29,9);
 hole(bearing,0,0,9.3);
 plate(cross,'Hollow cross bearing',bearing,9,matte,[0,4.5,0],'y',0,30);
 for(const s of motion.sides){
   // square off the root of each fork against its bridge
   const leg=new T.Shape();
   leg.moveTo(-.013,-.018);leg.lineTo(-.0085,-.018);
   leg.lineTo(-.0085,-.013);leg.lineTo(-.0035,-.009);leg.lineTo(.0035,-.009);
   leg.lineTo(.0085,-.013);leg.lineTo(.0085,-.018);leg.lineTo(.013,-.018);
   leg.lineTo(.013,-.011);leg.lineTo(.009,-.005);
   leg.lineTo(.009,0);leg.absarc(0,0,.009,0,pi,false);
   leg.lineTo(-.009,-.005);leg.lineTo(-.013,-.011);leg.closePath();hole(leg,0,0,3.25);
   plate(yaw,'Inner fork',leg,5,brushed,[0,0,s*20-2.5],'z',0,20);
   const outer=new T.Shape();
   outer.moveTo(.009,.04);outer.lineTo(.0045,.04);outer.lineTo(.0045,.012);
   outer.lineTo(-.0045,.012);outer.lineTo(-.0045,.04);outer.lineTo(-.009,.04);
   outer.lineTo(-.009,0);outer.absarc(0,0,.009,pi,2*pi,false);
   outer.closePath();hole(outer,0,0,3.25);
   plate(core,'Deck fork',outer,5,brushed,[s*20+2.5,0,0],'x',0,20);
   for(const axis of ['z','x']){
     const p=d=>axis==='z'?[0,0,d*s]:[s*d,0,0];
     disk(cross,axis==='z'?'Tilt pin':'Nod pin',3,8,nickel,p(18.5),axis,24);
     ann(cross,'Thrust race',3.02,4.75,-1.5,1.5,zinc,p(16),.07).rotation[axis==='z'?'x':'z']=axis==='z'?pi/2:-pi/2;
     const rr=ann(cross,'Bright journal rim',4.8,7.15,-.67,.67,zinc,p(23.17),.12);
     rr.rotation[axis==='z'?'x':'z']=axis==='z'?pi/2:-pi/2;
     disk(cross,'Pin retainer',4.76,1.35,iron,p(23.175),axis,36);
     disk(cross,'Journal face',3.08,.35,brushed,p(24.025),axis,28);
     disk(cross,'Pin hex',2,.22,slot,p(24.31),axis,6);
     const bright=ann(cross,'Journal shoulder',2.2,3.05,-.16,.16,nickel,p(24.36),.055);
     bright.rotation[axis==='z'?'x':'z']=axis==='z'?pi/2:-pi/2;
   }
   // The shell lands on the underside of the black deck at the two
   // parallel flats of the casting. The side windows expose the pins.
 }
 turned(spindle,'Hub collar',[[0,-12],[6,-12],[7,-11],[7,-9],[12.7,-9],[13,-8.55],[13,-6.1],[12.6,-5.7],[0,-5.7],[0,-12]],brushed,[0,H,0]);
 disk(spindle,'Hub cap',3.1,1.9,nut,[0,H-4.75,0]);
 disk(spindle,'Hub key',1.58,.16,slot,[0,H-3.72,0],'y',6);
 // The round deck follows the cast ledge visible below the servo ears.
 // Relieve both side edges above the pivot windows. The two flats lie
 // outside the servo tabs and leave the center and fastening lands intact.
 const path=new T.Shape(),rr=.06645,alpha=Math.asin(.017/rr),beta=Math.asin(.027/rr);
 path.absarc(0,0,rr,alpha,pi-alpha,false);
 path.lineTo(-.055,.017);path.quadraticCurveTo(-.053,.017,-.053,.015);
 path.lineTo(-.053,-.025);path.quadraticCurveTo(-.053,-.027,-.055,-.027);
 path.absarc(0,0,rr,pi+beta,2*pi-beta,false);
 path.lineTo(.055,-.027);path.quadraticCurveTo(.053,-.027,.053,-.025);
 path.lineTo(.053,.015);path.quadraticCurveTo(.053,.017,.055,.017);path.closePath();
 hole(path,0,0,16);
 for(const s of motion.sides){
   path.holes.push(roundRect(s*C,F+10,20.6,40.6,1.7,true));
   for(const z of [-45.3,5.3])for(const x of [-5,5])hole(path,s*C+x,z,1.65);
   hole(path,s*14,-32,4.5);
   path.holes.push(roundRect(s*36,31,16.8,6.9,2.65,true));
 }
 plate(core,'Round servo deck',path,3,finish('Deck casting',0x686663,.58,.48),[0,43,0],'y',0,24);
 for(const s of motion.sides)for(const z of [-4,4])bolt(core,'Deck screw',[s*20,43,z],'y',1,1.7);
 function stud(g,name,x,z,base){
   const a=Math.asin(-2.65/3.2);
   const p=[[0,base],[2.65,base],[2.65,base+.95],[1.6,base+1.55],[1.6,-2.65]];
   for(let j=0;j<15;j++){
     const b=a+(pi/2-a)*j/15;p.push([3.2*Math.cos(b),3.2*Math.sin(b)]);
   }
   p.push([0,3.2],[0,base]);
   turned(g,name,p,zinc,[x,0,z],'y',32);
 }
 function link(g,id){
   // Eye faces are normal to local Y. Local +Z runs from hub to crank.
   for(const s of [1,-1]){
     const end=at(g,s>0?'Hub socket':'Crank socket',[0,0,s>0?0:L]);
     if(s<0)end.rotation.y=pi;
     const eye=new T.Shape();eye.moveTo(.00475,0);
     eye.lineTo(.003, .0055);eye.lineTo(-.003,.0055);eye.lineTo(-.00475,0);
     eye.absarc(0,0,.00475,pi,2*pi,false);eye.closePath();hole(eye,0,0,3.31);
     plate(end,id+' rod end',eye,4.8,iron,[0,2.4,0],'y',0,22);
     disk(end,'Socket neck',2.38,5.5,brushed,[0,0,8.25],'z',24);
     disk(end,'Lock nut',2.65,2.4,nickel,[0,0,12.2],'z',6);
     disk(end,'Threaded insert',1.54,2.6,zinc,[0,0,14.7],'z');
   }
   disk(g,id+' adjusting barrel',2.1,L-32,brushed,[0,0,L/2],'z',20);
   const stripe=ann(g,'Witness mark',2.1,2.18,-.55,.55,blue,[0,0,L/2],.02);
   stripe.rotation.x=pi/2;
 }
 const pair=[];
 for(const s of motion.sides){
   const key=motion.key(s),id=key.toUpperCase(),x=s*C;
   const body=detail(deck,'Head '+id+' servo','Upper drive visible through the ear. Lettered by position. The case is fixed to the head deck.',[x,0,F]);
   const disc=detail(deck,'Head '+id+' crank','A stud on this disc sweeps a 12.5 mm radius in the fitted model.',[x,0,F]);
   const rod=detail(yaw,'Head '+id+' link','Both ball centers stay 42.5 mm apart. The rod turns on its sockets as the head moves.',[s*B,H,0]);
   const studBase=at(spindle,id+' inboard stud',[s*B,H,0]);stud(studBase,'Hub ball',0,0,-5.7);
   rounded(body,id+' lower cap',19.6,6,39.5,1.3,chip,[0,13,10]);
   rounded(body,id+' servo case',20,27,40,1.4,anod,[0,29.5,10]);
   for(const d of [-1,1]){
     const tab=roundRect(0,10+d*25,20,10,2);
     for(const i of [-1,1])hole(tab,i*5,10+d*25.3,1.6);
     plate(body,'Mounting ear',tab,2.6,matte,[0,45.6,0],'y');
     for(const i of [-1,1])bolt(body,'Servo screw',[i*5,45.6,10+d*25.3],'y',1,1.9);
   }
   rounded(body,id+' gearbox',20,7.8,40,1.8,matte,[0,46.9,10]);
   disk(body,'Output collar',9.2,1.5,nickel,[0,51.55,0],'y',36);
   disk(body,'Upper oil seal',6.2,.6,slot,[0,52.6,0]);
   const label=print(body,'Case marking','1100 SMART',27,5.7,[s*10.12,47,10],'#eceadf',pi);
   const lid=at(body,'Lid lettering',[0,50.93,17.25]);lid.rotation.x=-pi/2;
   print(lid,'Lid number','1100',11,5.2,[0,2.35,0]);
   print(lid,'Lid name','SMART',10,3.2,[0,-1.85,0]);
   if(label)label.rotation.y=s*pi/2;
   for(const z of [-8,27])for(const i of [-1,1])bolt(body,'Gearbox cap',[i*8,50.8,z],'y',1,1.23,nut);
   disk(disc,id+' spline',4.5,hornHeight-52.9,nut,[0,(52.9+hornHeight)/2,0]);
   disk(disc,id+' drive washer',14.75,1.75,zinc,[0,hornHeight+.875,0],'y',48);
   // View 5325 resolves two open ports, a central counterbore, and two
   // opposed button heads. All four peripheral features turn with the disc.
   const horn=new T.Shape();
   horn.absarc(0,0,.01545,0,2*pi,false);
   hole(horn,0,0,6.25);
   for(const d of [-1,1]){
     hole(horn,s*d*10.45,-d*2.45,3.68);
     hole(horn,s*d*2.45,d*10.45,1.49);
   }
   plate(disc,id+' output disc',horn,6.05,matte,[0,61.8,0],'y',0,30);
   ann(disc,'Splined recess',5.7,6.22,55.75,61.4,slot,[0,0,0],.1);
   bolt(disc,'Horn cap',[0,55.75,0],'y',1,2.84,nut);
   for(const d of [-1,1]){
     const x=s*d*2.45,z=d*10.45;
     disk(disc,'Disc screw shank',1.39,6.05,nickel,[x,58.775,z]);
     disk(disc,'Disc screw washer',3.12,.24,iron,[x,61.92,z]);
     turned(disc,'Disc screw cap',[[0,62.04],[2.86,62.04],[2.86,62.32],[2.72,62.66],[2.26,63.13],[1.64,63.47],[0,63.47],[0,62.04]],nickel,[x,0,z],'y',28);
     disk(disc,'Disc screw socket',1.19,.14,slot,[x,63.54,z],'y',6);
   }
   const eccentric=at(disc,id+' eccentric ball',[s*U,H,V]);stud(eccentric,'Output ball',0,0,61.8-H);
   link(rod,id);
   pair.push({s,id,key,body,disc,rod,studBase,eccentric});
 }

 // Service wiring is an illustrative local run. It ends at the deck.
 // No fixed wire is stretched between moving frames.
 const harness=detail(deck,'Head terminals and wiring','The orange levers and lead colours are visible in the open ear. Routing is schematic and does not establish a pinout.');
 for(const s of motion.sides){
   const carrier=at(harness,'Lever terminals',[s*36,57,26]);
   carrier.rotation.x=pi/2;
   rounded(carrier,'Clear terminal block',18,10,16,1.4,pearl,[0,5,0]);
   for(const t of [-1,0,1]){
     rounded(carrier,'Lever',4.7,3.8,13,.9,orange,[5.9*t,11.9,0]);
     disk(carrier,'Wire entry',1.57,.9,slot,[5.9*t,5,8.45],'z');
     for(const j of [-1,0,1])block(carrier,'Lever grip',3.8,.42,.6,orange,[5.9*t,14,j*2+2.5]);
   }
   // Fan out the three conductors to the three port centers. Offsets
   // rotate around the top bend so adjacent cable runs do not cross.
   for(const j of [-1,0,1]){
     const u=x=>s*x;
     const x=u(36+j*5.9);
     disk(carrier,'Rear wire entry',1.44,.9,slot,[s*5.9*j,6,-8.45],'z');
     hose(harness,'Servo lead',[
       [u(38+2*j),14,.02],[u(38+2*j),14,4.4],[u(37+2.65*j),17,12],
       [u(36+4*j),21,22],[x,28,30],[x,38,31],[x,48.1,31]
     ],.71,[cableRed,cableBrown,cableAmber][j+1]);
     hose(harness,'Overhead leads',[
       [x,65.9,32],[x,71,32],[u(34+4*j),79+j*2,29+j],
       [u(30+3*j),91,18+j*2],[u(29+2*j),106,11+j*2.5],
       [u(19+2*j),114+j,21+j*2.5],[u(5+2.4*j),111,34]
     ],.66,[cableBlue,cableWhite,cableGreen][j+1]);
   }
 }
 // Open-ear detail. Clear lever shells hang on individual conductors.
 // The terminal layout is an appearance model. No circuit is inferred.
 const clear=finish('Translucent shell',0xbbbdc2,.1,.28);
 clear.transparent=true;clear.opacity=.52;clear.depthWrite=false;
 const yellow=finish('Yellow insulation',0xedb732,.05,.47);
 const ivory=finish('Pale tracer',0xe9dfc1,.03,.43);
 function clip(x,y,z,qty,angle){
   const root=at(harness,'Splice connector',[x,y,z]);root.rotation.x=angle;
   const ports=roundRect(0,0,8.4,qty*5.6+1,1.1);
   for(let k=0;k<qty;k++)hole(ports,0,(k-(qty-1)/2)*5.6,1.71);
   plate(root,'Clear splice case',ports,16,clear,[0,8,0],'y',0,18);
   const positions=[];
   for(let k=0;k<qty;k++){
     const b=(k-(qty-1)/2)*5.6;
     rounded(root,'Orange latch',3.1,10,4.8,.52,orange,[5.75,1.9,b],.15);
     for(const h of [-.4,1.3,3,4.7])block(root,'Latch rib',.52,.64,4.2,orange,[7.56,h,b]);
     disk(root,'Port sleeve',1.66,11,brass,[0,1,b]);
     disk(root,'Wire entry',1.45,1.5,slot,[0,7.25,b]);
     positions.push([x,y+8*Math.cos(angle)-b*Math.sin(angle),z+8*Math.sin(angle)+b*Math.cos(angle)]);
   }
   return positions;
 }
 const clips=[...clip(63.6,62,36,3,-.25),...clip(67,57,18,2,.24)];
 for(let i=0;i<5;i++){
    const j=i<3?i+2:i-3,p=clips[i];
    hose(harness,'Cheek loom',[
       p,[p[0]-.8,p[1]+5,p[2]-(i<3?1:-1)],[58-2*j,77+3.1*j,20+4.9*j],
       [49-3.1*j,79+3.55*j,45],[45-2.5*j,76+2*j,59],[45-2.5*j,74+2*j,68],
       [45-2.5*j,73+2*j,78]
    ],.8,[cableBlue,ivory,cableGreen,yellow,slot][i]);
 }
 const drop=clip(51,97,-21,2,-.39);
 for(let i=0;i<2;i++){
   const p=drop[i];
   hose(harness,'Crown jumper',[p,[51+i,p[1]+5,p[2]-2],[47-i*2,124,-19+i*4],
       [44-i*4,130-i*2,6+i*4],[39-i*4,134,23+i*3],[38-i*4,139,25+i*3]],.8,i?ivory:cableRed);
 }
 // The shoulder end is fixed to the inclined green sleeve. Blend out
 // its inverse transform inside the socket. The upper run stays on the
 // deck. This is a visual service loop, not a simulation of cable strain.
 const service=[];
 for(let j=-1;j<=1;j++){
    const anchor=new T.Vector3(.004+j*.00295,0,-.022).applyQuaternion(post.quaternion).add(post.position).multiplyScalar(1000).sub(new T.Vector3(...P));
    const wire=hose(harness,'Socket service lead',[
      anchor.toArray(),[j*3+4,-56,-24],[j*3-1,-40,-33],[j*3-5,-19,-36],[j*3-3,-4,-37-j*2],[16+j*2,1,-34-j*3],
      [41,-11,-6-j*3.5],[57,-6,-5-3*j],[68-j*2.8,2,-9-j*2.4],
      [74-j*3,12,-23],[74-j*3,25,-31],[73-j*3,40,-40],
      [70-j*3,53,-64],[62-j*3.2,77-j*.9,-72],[49-j*3,94-j*1.7,-69],[32-j*3,105-j*2,-60],[16-j*3,113-j*2.25,-56],[6-j*3.2,120-j*1.65,-53],[3-j*3,138,-53]
    ],.94,[cableRed,cableAmber,cableBrown][j+1]);
    const {path}=wire.geometry.parameters;
    service.push({wire,home:path.points.slice(0,7).map(v=>v.clone())});
 }
 let lastPose='';
 function route(rot){
   const tag=rot.toArray().join('/');
   if(tag===lastPose)return;
   lastPose=tag;
   const inv=rot.clone().invert(),identity=new T.Quaternion();
   const weights=[1,1,.74,.29,.09,0,0];
   const ref=service[1].home.map((p,i)=>p.clone().applyQuaternion(identity.clone().slerp(inv,weights[i])));
   const offsets=ref.map((p,i)=>{
     const axis=service[2].home[i].clone().sub(service[1].home[i]).applyQuaternion(identity.clone().slerp(inv,weights[i]));
     if(i===0||i>=6)return axis;
     const left=p.clone().sub(ref[i-1]).normalize();
     const right=ref[i+1].clone().sub(p).normalize();
     const tangent=left.add(right).normalize();
     return axis.projectOnPlane(tangent).setLength([0,.0034,.0037,.0039,.004,.004,.0035][i]);
   });
   for(const [j,{wire}] of service.entries()){
     const g=wire.geometry,{path,tubularSegments:n,radius:r,radialSegments:m}=g.parameters;
     const pts=path.points.slice();
     for(let i=0;i<6;i++)pts[i]=ref[i].clone().addScaledVector(offsets[i],j-1);
     wire.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,m,false);
     g.dispose();
   }
 }
 const homeHead=head.position.clone(),vP=new T.Vector3(...mm(P));
 const roots={H01:shaft,H02:yaw,H03:cross,H04:deck,H05:pair[0].disc,H06:pair[1].disc,H07:pair[0].rod,H08:pair[1].rod,H09:neck};
 const vC=new T.Vector3(...mm(cradle)),ex=new T.Vector3(1,0,0);
 function transforms(q){
   const rot=new T.Quaternion().setFromEuler(new T.Euler(q.nod*D,q.turn*D,q.tilt*D,'YZX'));
   const pos=homeHead.clone().sub(vP).applyQuaternion(rot).add(vP);
   const lean=new T.Quaternion().setFromAxisAngle(ex,(q.lean||0)*D);
   const shift=vC.clone().sub(vC.clone().applyQuaternion(lean));
   return {rot:rot.clone().premultiply(lean),pos:pos.applyQuaternion(lean).add(shift),local:rot,lean,shift};
 }
 let state={...motion.home},guard;
 function apply(q,refresh=true){
   const {pos,rot,local,lean,shift}=transforms(q);
   neck.quaternion.copy(lean);neck.position.copy(shift);
   moving.quaternion.copy(lean);moving.position.copy(vP).applyQuaternion(lean).add(shift);
   head.position.copy(pos);head.quaternion.copy(rot);
   shaft.rotation.y=yaw.rotation.y=q.turn*D;
   cross.rotation.z=q.tilt*D;
   deck.rotation.x=q.nod*D;
   for(const p of pair){
     p.disc.rotation.y=q[p.key]*D;
     const {vector:[x,y,z]}=motion.geometry({...q,turn:0,lean:0},p.s);
     p.rod.rotation.set(-Math.atan2(y,Math.hypot(x,z)),Math.atan2(x,z),0,'YXZ');
   }
   head.updateMatrixWorld(true);moving.updateMatrixWorld(true);neck.updateMatrixWorld(true);
   if(refresh){route(local);strapMatch(q.turn,undefined,q.lean||0)}
 }
 function measured(q){apply(q);shaft.rotation.y=q.neck*D}
 function move(mode,request){
   const result=motion.sweep(mode,state,request,guard);
   state={...result.q};apply(state);
   return {...result,q:{...state}};
 }
 // Preview a registered still without changing the operator's live sliders.
 function preview(pose){
   const result=motion.sweep('pose',motion.home,pose,guard);
   if(result.error)throw Error('Invalid stored head angle: '+result.error);
   moving.visible=true;apply(result.q);
 }
 function restore(){apply(state);moving.visible=true}
 function reset(){state={...motion.home};restore()}
 function check(fn){guard=fn}
 apply(state,false);route(new T.Quaternion());
 return {fixed,heel,moving,lowerDrive,shaft,yaw,cross,deck,core,spindle,harness,roots,pair,move,measured,preview,transforms,check,reset,restore,
   get q(){return {...state}}};
};
})(window);
