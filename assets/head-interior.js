/* Open-ear reconstruction. The two cranks ride on the head. The common
   hub stays on the turn spindle. Estimated bridge, bearings and loom.
   Dimensions in millimetres. The original shell stays in its fitted frame. */
(function(host){
'use strict';
host.buildHeadInterior=function(k){
 const {head,neck,neckBracket,post,part,at,shape,block,rounded,roundRect,disk,plate,ann,turned,bolt,hole,outline,print,finish,hose,
   anod,slot,iron,brushed,nickel,nut,zinc,brass,chip,cableRed,cableAmber,cableBrown,cableBlue,cableWhite,cableGreen,orange,emerald,
   strapMatch}=k;
 const motion=host.ProfessorMotion,{P,C,F,B,H,U,V,L,lower,hornHeight}=motion.dims;
 const mm=a=>a.map(x=>x/1000), D=Math.PI/180,pi=Math.PI;
 const ref='Open ear and underside views · estimated sizes and travel';
 const detail=(parent,name,desc,pos)=>part(parent,name,desc,ref,pos);
 const matte=finish('Hard black anodizing',0x303138,.4,.37);
 const pearl=finish('Lever terminal insulation',0xc4c9c7,.15,.42);
 const blue=finish('Turnbuckle mark',0x347894,.36,.3);
 // A flat bridge on the inclined sleeve picks up the upright turn bearing.
 // The dark transition and the transmission through the drum are inferred.
 const fixed=detail(neck,'Neck bearing pedestal','The offset under the head is fitted to the sleeve and flange. Its hidden transmission is unresolved.');
 const heel=detail(post,'Spindle receiver','Flat seat on the inclined inner guide.');
 disk(heel,'Receiver boss',12.7,3,nickel,[0,-9.5,0]);
 disk(heel,'Receiver collar',28.8,2.4,iron,[0,-6.8,0]);
 const pitch=post.rotation.x;
 const heelPt=z=>[33-5.6*Math.sin(pitch)+z*Math.cos(pitch),1564-5.6*Math.cos(pitch)-z*Math.sin(pitch)];
 plate(fixed,'Offset saddle',outline([heelPt(-12),heelPt(22),[72,1554],[92,1554],[96,1559],[96,1567],[32,1567]]),22,matte,[11,0,0],'x');
 disk(fixed,'Turn bearing',14,4,brushed,[0,1569,81]);
 const moving=detail(robot,'Head mechanism','The spindle turns both forks. The crossing pivots support the upper deck. Each crank is linked to the common hub.',P);
 const yaw=detail(moving,'Turn spindle and shared hub','The upright carries both inboard ball studs. The common turn axis and ratio are estimated.');
 const cross=detail(yaw,'Cross bearing','An open trunnion lets the two fork axes cross around the central post.');
 const deck=detail(cross,'Moving head deck','Both servo bodies tip with the shell. Their discs turn independently on the deck.');
 const core=detail(deck,'Head cradle','The outer fork carries the deck about the side pins. A central opening lets the post remain upright.');
 const spindle=detail(yaw,'Shared link hub','Both links meet this one hub. It turns with the neck and stays upright during a nod.');
 const shaft=detail(neckBracket,'Lower output shaft','Virtual 1 to 1 turn drive. Internal routing and ratio need measurement.',[0,lower[1],lower[2]-26]);
 const lowerDrive=detail(neckBracket,'Lower neck drive','The central housing is visible between the two chain drives. Its role in turning the head is inferred.');
 robot.updateMatrixWorld(true);
 for(const o of [...neckBracket.children]){
   if(/^(Top hub|Coupling split|Bottom hub|Spindle|Hub set screw)/.test(o.name))shaft.attach(o);
   if(/^(Ribbed neck housing|Housing fin)/.test(o.name))lowerDrive.attach(o);
 }
 turned(yaw,'Turn column',[[0,-50],[12.7,-50],[12.7,-47],[10,-46],[10,-27],[14,-24],[14,-22],[0,-22],[0,-50]],matte,[0,0,0]);
 ann(yaw,'Lower bearing trim',10,11.5,-45.5,-43,nickel);
 plate(yaw,'Inner fork bridge',roundRect(0,0,29,47,6),4,brushed,[0,-18,0],'y');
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
   leg.moveTo(-.0075,-.018);leg.lineTo(.0075,-.018);leg.lineTo(.0075,0);
   leg.absarc(0,0,.0075,0,pi,false);leg.closePath();hole(leg,0,0,3.25);
   plate(yaw,'Inner fork',leg,5,brushed,[0,0,s*20-2.5],'z',0,20);
   const outer=new T.Shape();
   outer.moveTo(.0075,.040);outer.lineTo(-.0075,.040);outer.lineTo(-.0075,0);
   outer.absarc(0,0,.0075,pi,2*pi,false);outer.closePath();hole(outer,0,0,3.25);
   plate(core,'Deck fork',outer,5,brushed,[s*20+2.5,0,0],'x',0,20);
   for(const axis of ['z','x']){
     const p=d=>axis==='z'?[0,0,d*s]:[s*d,0,0];
     disk(cross,axis==='z'?'Tilt pin':'Nod pin',3,8,nickel,p(18.5),axis,24);
     ann(cross,'Thrust race',3.02,4.75,-1.5,1.5,zinc,p(16),.07).rotation[axis==='z'?'x':'z']=axis==='z'?pi/2:-pi/2;
     disk(cross,'Pin retainer',4.3,1.35,nut,p(23.175),axis,20);
     disk(cross,'Pin hex',1.9,.22,slot,p(23.96),axis,6);
   }
   // Feet bearing on the annulus of the existing head. Their offset
   // leaves room to remove either servo without disturbing the gimbal.
   const anchor=outline([[s*35,-25],[s*41,-25],[s*41,-18],[s*28,-7],
     [s*28,20],[s*22.5,20],[s*22.5,7],[s*25.5,7],[s*25.5,-9],[s*35,-19]]);
   plate(core,'Flange stay',anchor,9,matte,[0,0,-4.5]);
   bolt(core,'Stay screw',[s*28,4.8,0],'x',s,1.6);
 }
 turned(spindle,'Hub collar',[[0,-12],[6,-12],[7,-11],[7,-9],[12.7,-9],[13,-8.55],[13,-6.1],[12.6,-5.7],[0,-5.7],[0,-12]],brushed,[0,H,0]);
 disk(spindle,'Hub cap',3.1,1.9,nut,[0,H-4.75,0]);
 disk(spindle,'Hub key',1.58,.16,slot,[0,H-3.72,0],'y',6);
 const path=roundRect(0,-11,114,88,14);
 hole(path,0,0,16);
 for(const s of motion.sides){
   path.holes.push(roundRect(s*C,F+10,20.6,40.6,1.7,true));
   for(const z of [-45.3,5.3])for(const x of [-5,5])hole(path,s*C+x,z,1.65);
   hole(path,s*14,-32,4.5);
 }
 plate(core,'Black servo deck',path,3,matte,[0,43,0],'y',0,24);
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
   const label=print(body,'Case marking','1100 SMART',25,4.3,[s*10.12,47,11]);
   if(label)label.rotation.y=s*pi/2;
   for(const z of [-8,27])for(const i of [-1,1])bolt(body,'Gearbox cap',[i*8,50.8,z],'y',1,1.23,nut);
   disk(disc,id+' spline',4.5,hornHeight-52.9,nut,[0,(52.9+hornHeight)/2,0]);
   disk(disc,id+' drive washer',14.75,1.75,zinc,[0,hornHeight+.875,0],'y',48);
   turned(disc,id+' output disc',[[0,55.75],[15.18,55.75],[15.45,56],[15.45,61.35],[15,61.8],[0,61.8],[0,55.75]],matte,[0,0,0]);
   bolt(disc,'Horn cap',[0,61.8,0],'y',1,2.84,nut);
   for(const a of [0,2*pi/3,4*pi/3]){
     const u=a+.06;
     bolt(disc,'Disc screw',[s*10.4*Math.cos(u),61.8,10.4*Math.sin(u)],'y',1,1.55);
   }
   const eccentric=at(disc,id+' eccentric ball',[s*U,H,V]);stud(eccentric,'Output ball',0,0,61.8-H);
   link(rod,id);
   pair.push({s,id,key,body,disc,rod,studBase,eccentric});
 }

 // Service wiring is an illustrative local run. It ends at the deck.
 // No fixed wire is stretched between moving frames.
 const harness=detail(deck,'Head terminals and wiring','The orange levers and lead colours are visible in the open ear. Routing is schematic and does not establish a pinout.');
 for(const s of motion.sides){
   const carrier=at(harness,'Lever terminals',[s*39,43,21]);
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
     const x=u(39+j*5.9);
     disk(carrier,'Rear wire entry',1.44,.9,slot,[s*5.9*j,6,-8.45],'z');
     hose(harness,'Servo lead',[
       [u(38+2*j),14,.02],[u(38+2.2*j),15,7],[u(46+3.3*j),23,17],
       [u(51+3.1*j),34,40],[u(48+3.7*j),44,44-j],[x,48,38],[x,48,29.9]
     ],.71,[cableRed,cableBrown,cableAmber][j+1]);
     hose(harness,'Overhead leads',[
       [x,49,12.1],[x,49,10],[u(44+3*j),65,6+j*1.1],
       [u(46+2*j),91,8+j*1.8],[u(38+2*j),109,16+j*2.5],
       [u(10+2*j),115+j,29+j*2.5],[u(5+2.4*j),113,38]
     ],.66,[cableBlue,cableWhite,cableGreen][j+1]);
   }
 }
 const homeHead=head.position.clone(),vP=new T.Vector3(...mm(P));
 const roots={H01:shaft,H02:yaw,H03:cross,H04:deck,H05:pair[0].disc,H06:pair[1].disc,H07:pair[0].rod,H08:pair[1].rod};
 function transforms(q){
   const rot=new T.Quaternion().setFromEuler(new T.Euler(q.nod*D,q.turn*D,q.tilt*D,'YZX'));
   const pos=homeHead.clone().sub(vP).applyQuaternion(rot).add(vP);
   return {rot,pos};
 }
 let state={...motion.home},guard;
 function apply(q,refresh=true){
   const {pos,rot}=transforms(q);
   head.position.copy(pos);head.quaternion.copy(rot);
   shaft.rotation.y=yaw.rotation.y=q.turn*D;
   cross.rotation.z=q.tilt*D;
   deck.rotation.x=q.nod*D;
   for(const p of pair){
     p.disc.rotation.y=q[p.key]*D;
     const {vector:[x,y,z]}=motion.geometry({...q,turn:0},p.s);
     p.rod.rotation.set(-Math.atan2(y,Math.hypot(x,z)),Math.atan2(x,z),0,'YXZ');
   }
   head.updateMatrixWorld(true);moving.updateMatrixWorld(true);shaft.updateMatrixWorld(true);
   if(refresh)strapMatch(q.turn);
 }
 function move(mode,request){
   const result=motion.sweep(mode,state,request,guard);
   state={...result.q};apply(state);
   return {...result,q:{...state}};
 }
 function restore(){apply(state);moving.visible=true}
 function reset(){state={...motion.home};restore()}
 function check(fn){guard=fn}
 apply(state,false);
 return {fixed,heel,moving,lowerDrive,shaft,yaw,cross,deck,core,spindle,harness,roots,pair,move,transforms,check,reset,restore,
   get q(){return {...state}}};
};
})(window);
