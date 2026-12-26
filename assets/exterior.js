/* Professor | stationary structure and service bay.
 * Survey coordinates below are millimetres. The tree, geometry and transforms
 * passed to the viewer are metres, +Y up, +Z forward, +X robot's left.
 * See docs/field-notes.html for photo keys, fitted dimensions and limitations.
 */
(function (host) {
'use strict';
host.buildExterior = function buildExterior() {
  const mm = n => n / 1000, xyz = p => p.map(mm);
  const pi = Math.PI, sides = [-1,1], origin = [0,0,0];
  const sideName = s => s > 0 ? 'Left' : 'Right';
  const scan = 'November 28 scan · P10-A017, A018, A032 · View 5158';
  const waistPhoto = 'P10-A019, A022, A024, A032 · View 5155';
  const chestPhoto = 'P10-A020, A027, A035 · View 5155';
  const boardPhoto = 'View 5154 · P10-A040';
  const leadsPhoto = 'View 5153–5155 · P10-A028, A035';
  function tag(o,name,detail,source) {
    o.name = name;
    o.userData.info = {name,detail,source};
    return o;
  }
  const part = (parent,name,detail,source,p=origin) =>
    tag(group(parent,xyz(p)),name,detail,source);
  function at(parent,name,p=origin) {
    const g=group(parent,xyz(p)); g.name=name; return g;
  }
  function shape(parent,name,geometry,mat,p=origin) {
    const o=mesh(geometry,mat,xyz(p),parent);
    o.name=name;
    return o;
  }
  function finish(name,color,metalness=.15,roughness=.48) {
    const m=new T.MeshStandardMaterial({color,metalness,roughness});
    m.name=name; m.color.convertSRGBToLinear(); return m;
  }
  const anod=finish('Black anodized extrusion',0x292b30,.67,.39);
  const land=finish('Channel edge',0x424349,.72,.34);
  const slot=finish('Slot recess',0x0d0f13,.25,.78);
  const panel=finish('Painted mounting plate',0x1f2024,.21,.53);
  const iron=finish('Waist casting',0x24262a,.38,.44);
  const grey=finish('Graphite shoulder support',0x56585a,.53,.45);
  const shellEdge=finish('Chest cut edge',0x8d8f90,.66,.43);
  const rubber=finish('Black molded rubber',0x14151a,.025,.8);
  const brushed=finish('Brushed aluminium',0xb3b6b9,.72,.33);
  const zinc=finish('Bright zinc',0xcdd0cd,.76,.23);
  const nut=finish('Dark oxide fastener',0x45494e,.63,.31);
  const nickel=finish('Nickel plating',0x959794,.77,.32);
  const brass=finish('Plated contact',0xd5ad64,.69,.31);
  const burgundy=finish('Anodized servo case',0xb22852,.52,.33);
  const pearl=finish('White printed platform',0xe9e6dc,.025,.60);
  const emerald=finish('Metallic green neck',0x17605a,.78,.26);
  const cableBlack=finish('Black insulation',0x1a1b20,.02,.50);
  const cableRed=finish('Red insulation',0xd33937,.01,.48);
  const cableWhite=finish('White insulation',0xf3eadd,.02,.54);
  const cableAmber=finish('Amber insulation',0xf9af21,.02,.48);
  const cableBrown=finish('Brown insulation',0x7f4532,.01,.50);
  const cableBlue=finish('Blue insulation',0x2270ac,.01,.48);
  const cableGreen=finish('Green insulation',0x28995c,.01,.49);
  const green=finish('Green solder mask',0x14614a,.14,.45);
  const navy=finish('Audio board solder mask',0x123c61,.18,.48);
  const trace=finish('Lacquered copper',0x3b9771,.29,.40);
  const chip=finish('Molded package',0x22232a,.12,.56);
  const solder=finish('Solder joints',0xc9c8bf,.63,.34);
  const blue=finish('Cobalt blue adapter',0x1849be,.13,.39);
  const orange=finish('Lever lock',0xf28425,.1,.47);
  const terminal=finish('Terminal housing',0x55a554,.08,.50);
  const mint=finish('Panel ink',0x84c297,.03,.48);
  const paper=finish('Speaker diaphragm',0x1a191c,.01,.90);
  const goldZinc=finish('Yellow zinc magnet cap',0xd1a169,.59,.40);
  const yellowFilm=finish('Yellow film',0xf8cc3c,.08,.52);
  const footPaint=finish('Matte base paint',0x25272a,.035,.84);
  const ceramic=finish('Ceramic capacitor',0xd9be70,.13,.50);
  const cache=new Map();
  function cached(id,make) { if(!cache.has(id))cache.set(id,make()); return cache.get(id); }
  function block(g,name,w,h,d,mat,p=origin) {
    return shape(g,name,cached('B'+[w,h,d],()=>new T.BoxGeometry(mm(w),mm(h),mm(d))),mat,p);
  }
  const orient=(o,axis)=>{
    if(axis==='z')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.z=-pi/2;
    return o;
  };
  function disk(g,name,r,h,mat,p,axis='y',segments=r>17?48:r>5?24:12,top=r) {
    const geo=cached('C'+[r,h,segments,top],()=>new T.CylinderGeometry(mm(top),mm(r),mm(h),segments));
    return orient(shape(g,name,geo,mat,p),axis);
  }
  function ring(g,name,r,t,mat,p,axis='z',n=48) {
    const b=shape(g,name,cached('R'+[r,t,n],()=>new T.TorusGeometry(mm(r),mm(t),8,n)),mat,p);
    if(axis==='x')b.rotation.y=pi/2;
    if(axis==='y')b.rotation.x=-pi/2;
    return b;
  }
  function span(g,name,a,b,r,mat,segments=14) {
    const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
    const o=disk(g,name,r,v.length(),mat,A.add(B).multiplyScalar(.5).toArray(),'y',segments);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    return o;
  }
  function hose(g,name,path,r,mat) {
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...xyz(p))));
    const divisions=Math.max(12,5*(path.length-1),Math.ceil(curve.getLength()/.0075));
    const o=shape(g,name,new T.TubeGeometry(curve,divisions,mm(r),6,false),mat);
    o.userData.flexible=true;
    if(r<1.4)o.castShadow=false;
    return o;
  }
  function loom(g,name,path,colors,offset=[1.4,0,0],r=.64) {
    colors.forEach((mat,k)=>{
      const j=k-(colors.length-1)/2;
      hose(g,name+' · '+mat.name,path.map(p=>p.map((v,i)=>v+offset[i]*j)),r,mat);
    });
  }
  function bolt(g,name,p,axis='z',s=1,r=3,mat=zinc) {
    const place=h=>p.map((v,i)=>v+('xyz'[i]===axis?s*h:0));
    disk(g,name+' washer',r*1.27,r*.22,nickel,place(r*.11),axis,16);
    disk(g,name+' cap',r,r*.72,mat,place(r*.58),axis,14);
    disk(g,name+' socket',r*.52,.16,slot,place(r*.94+.08),axis,6);
  }
  function outline(points) {
    const o=new T.Shape();
    points.forEach(([x,y],i)=>o[i?'lineTo':'moveTo'](mm(x),mm(y)));
    o.closePath(); return o;
  }
  function roundRect(cx,cy,w,h,r,path=false) {
    const a=mm(cx-w/2),b=mm(cy-h/2),c=mm(cx+w/2),d=mm(cy+h/2),R=mm(r);
    const f=path?new T.Path():new T.Shape();
    f.moveTo(a+R,b);f.lineTo(c-R,b);f.quadraticCurveTo(c,b,c,b+R);
    f.lineTo(c,d-R);f.quadraticCurveTo(c,d,c-R,d);
    f.lineTo(a+R,d);f.quadraticCurveTo(a,d,a,d-R);
    f.lineTo(a,b+R);f.quadraticCurveTo(a,b,a+R,b);f.closePath();return f;
  }
  function hole(f,x,y,r) {
    const h=new T.Path(); h.absarc(mm(x),mm(y),mm(r),0,2*pi,false);f.holes.push(h);
  }
  // XY faces extrude toward +Z. For XZ set axis y (depth downward).
  // For a YZ side plate, draw horizontal coordinate as Z, vertical as Y.
  function plate(g,name,path,t,mat,p,axis='z',bevel=0,curveSegments=6) {
    const opts={depth:mm(t-2*bevel),curveSegments,bevelEnabled:!!bevel,
      bevelSegments:1,bevelSize:mm(bevel),bevelThickness:mm(bevel)};
    const q=p.slice();
    q['xyz'.indexOf(axis)]+=axis==='z'?bevel:-bevel;
    const o=shape(g,name,new T.ExtrudeGeometry(path,opts),mat,q);
    if(axis==='y')o.rotation.x=pi/2;
    if(axis==='x')o.rotation.y=-pi/2;
    return o;
  }
  function rounded(g,name,w,h,d,r,mat,[x,y,z],bevel=.35) {
    return plate(g,name,roundRect(0,0,w-2*bevel,h-2*bevel,r),d,mat,[x,y,z-d/2],'z',bevel);
  }
  function turned(g,name,profile,mat,p,axis='y',segments=56) {
    return orient(shape(g,name,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(mm(r),mm(h))),segments),mat,p),axis);
  }
  // Narrow printed legends are optional visual overlays. Never depend on a DOM
  // for assembly creation, CAD export, or tests of the mechanical envelopes.
  function print(g,name,text,w,h,p,ink='#eceadf',angle=0,background=null) {
    if(typeof document==='undefined'||!document.createElement||!T.CanvasTexture)return null;
    const c=document.createElement('canvas'); c.width=512; c.height=128;
    const ctx=c.getContext&&c.getContext('2d'); if(!ctx)return null;
    if(background){ctx.fillStyle=background;ctx.fillRect(0,0,512,128);}
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 94px Arial, sans-serif';
    ctx.fillText(text,256,68,495);
    const tx=new T.CanvasTexture(c); tx.encoding=T.sRGBEncoding; tx.anisotropy=4;
    const m=new T.MeshBasicMaterial({map:tx,alphaTest:.43,side:T.FrontSide,toneMapped:false});
    m.name='Printed identification';
    const o=shape(g,name,new T.PlaneGeometry(mm(w),mm(h)),m,p);
    o.rotation.z=angle;o.receiveShadow=o.castShadow=false;
    o.userData.decal=true;
    return o;
  }

  // Both fitted solids are already in the common workshop frame.
  const head=host.ProfessorHead.build(T,robot),torso=host.ProfessorTorso.build(T,robot);
  head.position.set(0,1.586,.032);
  const headSource='P10-A024, A032, A036–A038 · View 5316–5331';
  tag(head,'Professor head','The gold face, stepped jaw and green temple covers follow the arm-installed portraits. Photo match recalls static head positions. Use Head to rotate the upper deck and turn the neck.',headSource);
  const headNotes={
    'Native forehead and crown':'The curved forehead and crown follow the supplied reference shell.',
    'Rear shell':'The short curved gold panel meets the flat rear landing between the ears.',
    'Windowed pivot cup':'The stepped casting has side openings for the cross pins and wires. The bore underneath opens onto the silver fork.',
    'Socket lip':'A second, narrower lip surrounds the open underside. The diameter and clearances are fitted estimates.',
    'Rear landing':'A flat ledge returns to the gold rear shell. Each ear cover hooks under the ledge with a two-hole tab.',
    'Inner arch lining':'The dark underside returns inwards from the green lip, leaving the servo deck exposed when the covers are off.',
    'Cheek bulkhead':'The front return has a wire passage on each side.',
    'Left wire arch':'The round tunnel and open upper notch follow the entry ports exposed in the video.',
    'Right wire arch':'The opposite arch is mirrored. Its hidden profile still needs measurement.',
    'Left cheek return':'A sloping cast web connects the chin to the deck beside the pin window.',
    'Right cheek return':'A sloping cast web connects the chin to the deck beside the pin window.',
    'Cavity roof':'The dark liner follows the inside of the crown. The visible wire entries continue into this cavity.',
    'Upper faceplate':'The faceplate surrounds the two raised grille eyes.',
    'Lower jaw':'The tapered gold chin sits below the stepped mouth opening.',
    'Jaw gasket':'A dark stepped seam separates the two face surfaces.',
    'Temple inlays':'Metallic green panels wrap around the side discs.'
  };
  for(const o of head.children) {
    if(o.isGroup) {
      // Source names refer to the viewer's side. The garage uses anatomical sides.
      const side=sideName(o.position.x),eye=o.name.endsWith('eye');
      o.traverse(c=>{
        c.name=c.name.replace(/^(Left|Right)/,side);
        if(c.userData.part)c.userData.part=c.name;
      });
      tag(o,side+(eye?' grille eye':' ear housing'),eye?'A raised dark bezel holds the vertical grille ahead of the face.':'A thin backing and a two-hole foot come off with the green and gold ear cap. Use the head controls to expose the opening.',headSource);
    } else tag(o,o.name,headNotes[o.name]||'Gold and green face shell.',headSource);
  }
  // The refitted chest solids are already in the assembled world frame.
  torso.position.set(0,0,0);
  torso.scale.set(1,1,1);
  const shellSource='P10-A024–A028, A032, A035, A036 · Jesse_M torso V3';
  tag(torso,'Chest shell and collar','The folded lower edges wrap around the white deck. The open ends give the shoulder drives room to turn.',shellSource);
  for(const o of torso.children) {
    const note=o.name.endsWith('collar')?
      'The tapered band dips at the front and back to follow the curved shoulders. The green sleeve passes through the center.':
      o.name.startsWith('Front')?
      'Two angled slots flank the center arch. Its rounded edges lead into the pillars on either side of the neck coupling.':
      'A continuous chevron slot sits above the large rear opening for the shoulder supports, platform and harness.';
    tag(o,o.name,note,shellSource);
  }

  const metalBlack=finish('Burnished fastener',0x3b3b3d,.69,.30);
  function roundSeat(radius) {
    const ring=new T.Shape();
    ring.absarc(0,0,mm(radius),0,2*pi,false);
    // Three r128 retains the near-coincident end of a full circle.
    // Exclude it before extrusion to avoid slivers at the closing seam.
    const points=ring.getPoints.bind(ring);
    ring.getPoints=n=>points(n).slice(0,-1);
    return ring;
  }
  for(const [i,[point,axis]] of host.ProfessorTorso.seats.entries()){
    const high=i>1,side=sideName(point[0]);
    const seat=part(torso,side+(high?' upper shoulder fastener':' collar fastener'),
      'The screws sit in bores normal to the curved shell. Fastener depths and hidden nuts are fitted estimates.',
      'P10-A026, A027, A032',point);
    seat.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...axis).normalize());
    const r=high?3.33:4.35,h=high?1.48:1.89;
    const profile=(name,points,mat)=>turned(seat,name,points,mat,origin,'y',28);
    const hexagon=a=>outline(Array.from({length:6},(_,j)=>[a*Math.cos(j*pi/3),a*Math.sin(j*pi/3)]));
    profile('Seating washer',[[1.98,.08],[r-.17,.08],[r,.25],[r,.42],[r-.16,.53],[1.98,.53],[1.98,.08]],nickel);
    disk(seat,'Screw shank',1.72,10.5,metalBlack,[0,-4.71,0],'y',20);
    const cap=roundSeat(r*.76);
    cap.holes.push(hexagon(high?1.18:1.44));
    plate(seat,'Socket head',cap,h-.55,metalBlack,[0,h,0],'y',high?.22:.31);
    profile('Inside washer',[[1.98,-3.86],[3.78,-3.86],[3.78,-3.34],[1.98,-3.34],[1.98,-3.86]],brushed);
    const hex=hexagon(3.35);
    hex.holes.push(roundSeat(1.92));
    plate(seat,'Retaining nut',hex,2.46,nickel,[0,-3.91,0],'y',.10);
  }

  const frame=part(robot,'Support frame','Twin black slotted uprights connect the floor plate to a pair of transverse top rails.',scan);
  const base=part(frame,'Floor plate','The dark rectangular footprint and the anchors at each upright follow the November scan and the view down past the battery adapter.',scan);
  plate(base,'Painted base board',roundRect(0,0,708,358,4),18,footPaint,[0,18,0],'y',1);
  const rails=part(frame,'Slotted aluminium stand','Each upright has two longitudinal side channels. Exposed section ends, gussets and socket screws follow the workshop photographs.',scan);
  // One continuous extrusion profile. All six channels have returns and a
  // recessed root. Two bores and a center cavity carry through the cut ends.
  function section2040() {
    const pts=[];
    function edge(x,y,dx,dy,slots) {
      const put=(u,v)=>pts.push([x+dx*u-dy*v,y+dy*u+dx*v]);
      put(0,.65);put(.65,0);
      for(let c=10;c<20*slots;c+=20) {
        for(const [u,v] of [[-3.15,0],[-3.15,1.7],[-5.25,1.7],[-5.25,3.35],
          [-2.35,6],[2.35,6],[5.25,3.35],[5.25,1.7],[3.15,1.7],[3.15,0]])put(c+u,v);
      }
      put(20*slots-.65,0);
    }
    edge(-10,-20,1,0,1);edge(10,-20,0,1,2);
    edge(10,20,-1,0,1);edge(-10,20,0,-1,2);
    const f=outline(pts);
    for(const y of [-10,10])hole(f,0,y,2.05);
    f.holes.push(outline([[-7,-2],[-3,-5.5],[3,-5.5],[7,-2],[7,2],[3,5.5],[-3,5.5],[-7,2]]));
    return f;
  }
  function profile2040(g,name,p,height,kind) {
    const a=at(g,name,p);
    if(kind==='upright')a.rotation.x=-pi/2;
    else if(kind==='top')a.rotation.y=pi/2;
    else a.rotation.set(0,pi/2,pi/2,'YXZ');
    plate(a,'Black slotted section',section2040(),height,anod,origin);
    plate(a,'Cut aluminium end',section2040(),.12,brushed,[0,0,height]);
    if(kind!=='upright')plate(a,'Cut aluminium end',section2040(),.12,brushed,[0,0,-.12]);
    for(const s of sides){
      block(a,'Dark channel floor',4.55,.18,height,slot,[0,s*13.95,height/2]);
      for(const c of [-10,10])block(a,'Dark channel floor',.18,4.55,height,slot,[s*3.95,c,height/2]);
      for(const c of [-16.5,-3.5,3.5,16.5])block(a,'Extrusion lip',.15,.22,height,land,[s*9.97,c,height/2]);
    }
    return a;
  }
  function gusset(parent,name,p,size,mat,angle=0,up=1) {
    const g=at(parent,name,p);g.rotation.y=angle;
    const outer=size/2,flange=2.6;
    block(g,'Horizontal flange',size,flange,size,mat,[0,up*flange/2,outer]);
    block(g,'Vertical flange',size,size,flange,mat,[0,up*outer,flange/2]);
    for(const s of sides){
      const tri=outline([[flange,up*flange],[size-.5,up*flange],[flange,up*(size-.5)]]);
      plate(g,'Triangular web',tri,2,mat,[s*(outer-1)+1,0,0],'x');
    }
    bolt(g,'Foot fixing',[0,up*flange,outer+2],'y',up,3.5);
    bolt(g,'Slot fixing',[0,up*(outer+2),flange],'z',1,3.15);
  }
  for(const s of sides){
    profile2040(rails,sideName(s)+' upright',[s*120,18,0],1044,'upright');
    profile2040(rails,(s>0?'Front':'Back')+' waist cross rail',[-130,1042,s*30],260,'top');
    for(const t of sides){
      gusset(base,'Anchor at '+sideName(s).toLowerCase()+' post',[s*120,18,t*20],22,iron,t>0?0:pi);
      gusset(rails,'Under-rail gusset',[s*120,1022,t*20],20,brushed,t>0?0:pi,-1);
    }
    gusset(base,'Inside foot bracket',[s*110,18,0],22,iron,-s*pi/2);
    gusset(rails,'Battery rail gusset',[s*110,582,0],21,brushed,-s*pi/2);
    gusset(rails,'Lower gusset',[s*110,562,0],21,brushed,-s*pi/2,-1);
  }
  profile2040(rails,'Battery cross rail',[-110,572,0],220,'battery');
  const baffles=part(frame,'Equipment panels','The large panel carries the speaker and control boards. The smaller panel carries the amplifier below the battery rail.','P10-A017, A032, A040 · View 5153–5154');
  const upper=roundRect(0,0,259,326,1.5); hole(upper,0,91,57);
  plate(baffles,'Speaker baffle with central opening',upper,3,panel,[0,829,20]);
  plate(baffles,'Lower audio plate',roundRect(0,0,259,135,1.5),3,panel,[0,506.5,20]);
  for(const s of sides){
    for(const y of [452,560,680,978])bolt(baffles,'Baffle fastener',[s*119,y,23],'z',1,3.25);
    for(const y of [980,668])block(baffles,'Folded panel return',2,15,5,iron,[s*128,y,18]);
  }

  const speaker=part(frame,'Goldwood GM-65/4 speaker','The recessed black cone faces forward. The gold-colored magnet cap and the two spade terminals face the electronics bay.','View 5154, View 5159 · P10-A032, A040',[0,920,0]);
  // Revolved cross sections include the cone, dust cap, roll surround and basket.
  turned(speaker,'Stamped driver basket',[[32,-20],[35,-18],[39,-10],[56,17],[56,19.35],[66,19.35],[66,24],[57,24],[54,22],[53,18],[37,-7],[31,-15],[32,-20]],iron,origin,'z',68);
  turned(speaker,'Paper cone',[[.05,-4],[7,-5],[17,-9],[23,-7],[49,17.5],[50,19],[48,19],[22,-5],[17,-7],[7,-3],[.05,-2],[.05,-4]],paper,origin,'z',68);
  turned(speaker,'Dust cap',[[.01,7.8],[7,6.8],[13,3.7],[17,-.4],[19,-5],[19,-6],[17,-1.6],[12,2],[6,5.2],[.01,6.2],[.01,7.8]],rubber,origin,'z');
  ring(speaker,'Roll surround',52,4,rubber,[0,0,21],'z',64);
  turned(speaker,'Mounting rim',[[56,22],[65.2,22],[66.5,23],[66.5,26],[65.1,27],[56,27],[55.8,26],[56,22]],panel,origin,'z',64);
  ring(speaker,'Outer rim bead',64.7,.8,iron,[0,0,27],'z',60);
  for(let i=0;i<4;i++){
    const x=Math.cos(i*pi/2)*61,y=Math.sin(i*pi/2)*61;
    bolt(speaker,'Baffle screw',[x,y,27],'z',1,3,nut);
    disk(speaker,'Retaining nut',4,3,nut,[x,y,18.4],'z',6);
  }
  disk(speaker,'Driver magnet',44.5,29,iron,[0,0,-27],'z',56);
  disk(speaker,'Magnet edge',43.8,4,nickel,[0,0,-43.5],'z',56);
  const rearMagnet=at(speaker,'Magnet identification');rearMagnet.rotation.y=pi;
  disk(rearMagnet,'Pressed yellow zinc cover',41.9,2,goldZinc,[0,0,46.5],'z',64);
  ring(rearMagnet,'Rolled cover edge',41,.8,brass,[0,0,47.4],'z',64);
  disk(rearMagnet,'Hub dimple',10.4,.7,brass,[0,0,47.8],'z',32);
  ring(rearMagnet,'Center stamping',10.4,.45,goldZinc,[0,0,48.2],'z',36);
  print(rearMagnet,'Speaker model','GM-65/4',32,7,[14,14,47.68],'#28282b',-.78);
  print(rearMagnet,'Origin mark','Made in China',29,4.8,[-16,-16,47.68],'#28282b',-.78);
  for(const [x,y] of [[-39,-40],[-26,-51]]) {
    const g=at(rearMagnet,'Crimped speaker terminal',[x,y,27]);g.rotation.z=-.74;
    block(g,'Insulator',9,6,8,chip,[0,3,0]);
    block(g,'Spade contact',5,11,1.1,zinc,[0,-3,0]);
    disk(g,'Crimp collar',2.7,7,cableRed,[0,-10,0]);
  }

  // The fixed pedestal, roll carrier, four horn shafts and rigid silver links
  // have separate transforms. Dimensions come from the same model as the solver.
  const K=professorKinematics(host.ProfessorModel.config.geometry);
  const spec=host.ProfessorModel.config.geometry.waist;
  const waist=part(robot,'Waist linkage','The two upper cranks pitch the chest on its side plates. Both front horns bear against the fixed base to roll the cradle.',waistPhoto);
  const swivel=part(waist,'Turntable base','Six studs hold the illustrated flange. The lower link anchors stay fixed as the cradle rolls.',waistPhoto);
  const rollStage=at(waist,'Waist roll bearing'),cranks={},links={};
  const ties=part(rollStage,'Ball links and side plates','Four rigid silver rods pivot at eight ball centers. The two upper pins sit on offset servo arms.','P10-A025, A024, A032 · View 4101');
  const plates=at(ties,'Hinged side plates');
  const bearing=(g,name,p,axis,sgn,r,mat=nickel)=>{
    // Spherical race follows the 4.48 mm ball, leaving clearance at both lips.
    const curve=Array.from({length:13},(_,j)=>{const y=3.2-6.4*j/12;return [Math.sqrt(4.61**2-y**2),y]});
    const item=turned(g,name,[curve.at(-1),[r-.37,-3.2],[r,-2.83],[r,2.83],[r-.37,3.2],...curve],mat,p,'y',48);
    if(axis==='x')item.rotation.z=-pi/2;else item.rotation.x=pi/2;
    return item;
  };
  function jointLink(s,name,model,axis,sgn){
    const a=model.pin,b=model.anchor;
    const g=at(ties,name),v=new T.Vector3(...a),w=new T.Vector3(...b),point=t=>v.clone().lerp(w,t).toArray();
    const L=model.length;
    span(g,'Threaded shank',point(8/L),point(1-8/L),2.55,nickel,20);
    for(const u of [0,1]){
      const toward=u?-1:1,atDistance=d=>point(u+toward*d/L),p=point(u);
      bearing(g,'Rod-end eye',p,axis,sgn,7.4,zinc);
      span(g,'Rod-end sleeve',atDistance(5.8),atDistance(Math.min(22,L*.33)),3.85,brushed,22);
      const d=Math.min(22,L*.33);
      span(g,'Lock nut',atDistance(d),atDistance(d+3.6),4.35,zinc,6);
      const ballMount=u?(axis==='x'?plates:swivel):cranks[model.id];
      const seat=at(ballMount,name+(u?' · anchor stud':' · drive stud'));
      const lip=Math.sqrt(4.48**2-2.55**2);
      const bush=Array.from({length:21},(_,j)=>{const y=lip*(j/10-1);return [Math.sqrt(4.48**2-y*y),y]});
      const sphere=turned(seat,'Spherical bush',[...bush,bush[0]],nut,p,'y',40);
      if(axis==='x')sphere.rotation.z=-pi/2;else sphere.rotation.x=pi/2;
      const plus=h=>p.map((n,k)=>k==='xyz'.indexOf(axis)?n+sgn*h:n);
      disk(seat,'Ball stud shaft',2.5,11.8,brushed,plus(-1.75),axis);
      bolt(seat,'Pivot pin',plus(4.1),axis,sgn,2.7,slot);
    }
    links[model.id]=g;
  }

  disk(swivel,'Rail mounting disc',69,8,brushed,[0,1066,0],'y',72);
  disk(swivel,'Bearing parting line',68.4,1.2,slot,[0,1070.6,0],'y',72);
  disk(swivel,'Turntable flange',68.8,7,iron,[0,1074.7,0],'y',72);
  ring(swivel,'Bearing edge',68,.72,nickel,[0,1069,0],'y',72);
  turned(swivel,'Curved waist pedestal',[[0,1078.2],[56,1078.2],[55,1089],[50,1095],[38,1104],[24,1108],[18,1109],[0,1109]],iron,origin);
  rounded(swivel,'Roll axis pedestal',19,18,22,2,iron,[0,1117.98,0]);
  for(let i=0;i<6;i++){
    const a=pi*i/3+pi/6,x=62*Math.sin(a),z=62*Math.cos(a);
    disk(swivel,'Flange washer',4.8,1,brushed,[x,1078.7,z]);
    disk(swivel,'Flange nut',4,3.8,nickel,[x,1081.1,z],'y',6);
    disk(swivel,'Stud',2.4,3,brushed,[x,1083.6,z]);
  }
  const cradle=part(rollStage,'Servo cradle','Two red-banded housings sit across the upper opening. The lower rear caps, front hubs and four link ends follow the installed assembly.',waistPhoto);
  const arch=new T.Shape();
  arch.moveTo(-.076,1.182);arch.quadraticCurveTo(-.076,1.201,-.059,1.200);
  arch.bezierCurveTo(-.046,1.199,-.033,1.174,0,1.174);
  arch.bezierCurveTo(.033,1.174,.046,1.199,.059,1.200);
  arch.quadraticCurveTo(.076,1.201,.076,1.182);arch.lineTo(.076,1.133);
  arch.quadraticCurveTo(.074,1.103,.046,1.104);
  arch.bezierCurveTo(.032,1.105,.025,1.119,0,1.119);
  arch.bezierCurveTo(-.025,1.119,-.032,1.105,-.046,1.104);
  arch.quadraticCurveTo(-.074,1.103,-.076,1.133);arch.closePath();
  for(const s of sides)hole(arch,s*spec.lower.shaft[0],spec.lower.shaft[1],5.45);
  plate(cradle,'Arched front cheek',arch,10,iron,[0,0,31],'z',.73,14);
  for(const s of sides)block(cradle,'Lower mounting bridge',61,8,70,iron,[s*45,1124,-4]);
  block(cradle,'Center bearing block',30,35,56,iron,[0,1145.4,-1]);
  for(const s of sides){
    const mount=roundRect(0,1129,19,33,4);hole(mount,0,1120,5.7);
    plate(cradle,'Roll trunnion',mount,6,iron,[0,0,s*23-3],'z',.23,18);
  }
  for(const s of sides){
    const xs=sideName(s);
    const wall=roundRect(-2,1157,71.6,79.6,2.5);
    hole(wall,spec.upper.shaft[2],spec.upper.shaft[1],8.25);
    plate(cradle,xs+' end cheek',wall,7,iron,[s*74.5+3.5,0,0],'x',.7,18);
    // Lower housings face the two round output plates on the front.
    rounded(cradle,xs+' rear waist cap',60,31,17,3,chip,[s*41,1144,-33]);
    block(cradle,xs+' lower red case',58,30,28,burgundy,[s*41,1144,-10.5]);
    const frontShell=roundRect(0,0,58.3,30.3,3);
    hole(frontShell,s*(spec.lower.shaft[0]-41),spec.lower.shaft[1]-1144,5.02);
    plate(cradle,xs+' forward casing',frontShell,28,iron,[s*41,1144,3.5],'z',.35,16);
    disk(cradle,xs+' cable relief',8.4,2,rubber,[s*53,1144,-42.2],'z');
    disk(cradle,xs+' cable gland',4.2,3,nut,[s*53,1144,-44],'z');
    for(const x of [15,66])for(const y of [1132,1156])disk(cradle,'Rear case screw',1.6,1,brass,[s*x,y,-42],'z');
    const a=at(cradle,xs+' upper waist housing',[s*40,1179,-4]);a.rotation.y=s*pi/2;
    for(const [p,d,m,n] of [[-23.8,11,chip,'Rear end cap'],[-7,22.6,burgundy,'Anodized center'],[14.5,21.4,chip,'Gear housing'],[27,4,nut,'Side flange']]){
      if(n==='Side flange'){
        const flange=roundRect(0,0,62.1,33.1,3);
        hole(flange,-s*(spec.upper.shaft[2]+4),spec.upper.shaft[1]-1179,5.98);
        plate(a,n,flange,d,m,[0,0,p-d/2],'z',.45,16);
      }else rounded(a,n,63,34,d,3,m,[0,0,p],.45);
    }
    const marking=print(a,'Servo casing legend','60 Kg  RDS5160',50,9,[0,17.15,-7]);
    if(marking)marking.rotation.x=-pi/2;
    for(const x of [-27,27])for(const y of [-13,13])disk(a,'Case screw',1.5,1,brushed,[x,y,29],'z');
    const lower=K.stages[s>0?17:19],upper=K.stages[s>0?18:20];
    const low=cranks[lower.id]=at(ties,xs+' circular servo horn');
    const high=cranks[upper.id]=part(ties,xs+' upper crank','The side rod is pinned to the end of a black servo arm. Its inferred length is '+upper.radius.toFixed(1)+' mm.','P10-A025 · View 4101');
    const [cx,cy,cz]=lower.shaft,[px,py]=lower.pin;
    ann(cradle,xs+' output collar',4.72,22.1,0,1.36,nut,[cx,cy,41]).rotation.x=pi/2;
    disk(low,xs+' output cap',20.5,4,iron,[cx,cy,44.55],'z',52);
    ring(low,xs+' machined lip',19.1,.86,nickel,[cx,cy,46.35],'z');
    disk(low,xs+' front spindle',4.4,39.65,nut,[cx,cy,23.425],'z');
    bolt(low,'Central horn screw',[cx,cy,46.6],'z',1,2.1,slot);
    for(let k=0;k<4;k++){
      const a=pi/4+k*pi/2,x=cx+14*Math.cos(a),y=cy+14*Math.sin(a);
      if(Math.hypot(x-px,y-py)>8)disk(low,'Circular horn screw',1.89,1.45,zinc,[x,y,47.2],'z');
    }
    disk(low,xs+' eccentric boss',6.9,4.9,brushed,[px,py,cz-6.5],'z');
    const [hx,hy,hz]=upper.shaft,[,ey,ez]=upper.pin;
    // Short black arm behind the eye, with a concentric collar at the motor.
    ann(cradle,xs+' side pivot boss',7.3,13.7,-2.5,2.5,slot,[s*80.5,hy,hz]).rotation.z=-pi/2;
    ring(cradle,xs+' side bearing trim',12.3,.7,brushed,[s*83,hy,hz],'x');
    disk(high,xs+' output stub',5.25,5.25,nut,[s*67.925,hy,hz],'x',28);
    disk(high,xs+' shoulder on crank shaft',7,15.65,nut,[s*78.375,hy,hz],'x',28);
    disk(high,xs+' arm hub',10.7,6.6,iron,[s*86.5,hy,hz],'x',38);
    const armWall=at(high,xs+' offset arm',[s*87.4,(hy+ey)/2,(hz+ez)/2]);
    armWall.rotation.x=Math.atan2(ez-hz,ey-hy);
    const lever=roundRect(0,0,14.4,upper.radius+12.6,6.4);
    plate(armWall,'Horn web',lever,5.9,iron,[2.95,0,0],'x',.45);
    bolt(high,'Horn clamp',[s*90,hy,hz],'x',s,3.2,slot);
    disk(high,xs+' side arm pin',5.3,3.9,nut,[s*90.2,ey,ez],'x');
    for(const angle of [0,pi])bolt(high,'Horn retainer',[s*89.95,hy-6.9*Math.sin(angle),hz+6.9*Math.cos(angle)],'x',s,1.4,nut);
    const [fx,fy,fz]=lower.anchor;
    disk(swivel,xs+' base link anchor',6.95,32,iron,[fx,fy,fz-20.1],'z');
    disk(swivel,xs+' base anchor shoulder',5.5,4,brushed,[fx,fy,fz-5.64],'z');
    const [,ay,az]=upper.anchor,[,pivotY,pivotZ]=spec.pitch;
    const sideWall=outline([[-50,1290],[-50,1263],[az-10,ay+4],[az-7,ay-10],[-36,1204],[-34,1131],[-29,1121],[-19,1116],[-10,1121],[-6,1129],[-6,1211],[14,1239],[45,1278],[51,1290]]);
    hole(sideWall,az,ay,3.68);hole(sideWall,pivotZ,pivotY,5.98);
    plate(plates,xs+' pivot cheek',sideWall,7.6,grey,[s*82.8+3.8,0,0],'x',.46);
    disk(cradle,xs+' lower hinge',5,15,nut,[s*81.5,pivotY,pivotZ],'x');
    disk(cradle,xs+' hinge bearing',9,1.25,nickel,[s*78.2,pivotY,pivotZ],'x');
    bolt(cradle,xs+' lower pivot',[s*87.2,pivotY,pivotZ],'x',s,4.8);
    disk(plates,xs+' upper link anchor',6,5.1,brushed,[s*89.1,ay,az],'x');
    disk(plates,xs+' upper anchor axle',2.9,13.4,nut,[s*84.8,ay,az],'x');
    jointLink(s,xs+' front link',lower,'z',1);
    jointLink(s,xs+' side link',upper,'x',s);
    const gus=outline([[s*80,1237],[s*90,1237],[s*143,1282],[s*146,1290],[s*81,1290]]);
    plate(plates,xs+' diagonal rear gusset',gus,7,grey,[0,0,-49],'z',.6);
    const sideRail=at(plates,xs+' angled shelf rail',[s*113,1256,0]);
    sideRail.rotation.z=-s*.764;
    block(sideRail,'Taper rail',8,88,76,grey,[0,0,3.5]);
    block(sideRail,'Folded lip',9,86,3,shellEdge,[0,0,41]);
    for(const z of [-41,39])block(plates,'Top cheek pad',67,4,11,grey,[s*114,1289,z]);
  }
  for(const [x,y] of [[-13,1143],[13,1143],[-3.5,1131],[3.5,1131]])bolt(cradle,'Cradle screw',[x,y,41],'z',1,1.9);
  disk(swivel,'Roll spindle',5,54.8,nut,spec.roll,'z');
  for(const s of sides){
    ann(cradle,s>0?'Front roll bearing':'Rear roll bearing',5.29,8,-.6,.6,brushed,[0,spec.roll[1],26.6*s]).rotation.x=pi/2;
    bolt(swivel,'Roll retainer',[0,spec.roll[1],27.4*s],'z',s,3.3);
  }


  const shelf=part(robot,'Printed chest platform','The 5 mm white shelf supports the fixed drives. Two narrow openings take the drive leads below the shelf. The near-side notch leaves the center of the deck open.',chestPhoto);
  const deck=new T.Shape();
  // The front scallop sits in front of the motor feet. Two deeper outer
  // ledges and a shallower recess are conspicuous in the straight-on view.
  deck.moveTo(-.118,-.060);deck.lineTo(-.057,-.060);
  deck.lineTo(-.052,-.052);deck.quadraticCurveTo(-.049,-.047,-.042,-.047);
  deck.lineTo(.042,-.047);deck.quadraticCurveTo(.049,-.047,.052,-.052);
  deck.lineTo(.057,-.060);deck.lineTo(.118,-.060);
  deck.quadraticCurveTo(.121,-.060,.126,-.055);deck.lineTo(.148,-.033);
  deck.quadraticCurveTo(.152,-.029,.152,-.024);deck.lineTo(.152,.053);
  deck.quadraticCurveTo(.152,.060,.146,.060);deck.lineTo(.129,.060);
  deck.lineTo(.099,.083);deck.quadraticCurveTo(.096,.086,.092,.086);
  deck.lineTo(.066,.086);deck.lineTo(.066,.072);
  deck.quadraticCurveTo(.066,.055,.050,.055);
  deck.lineTo(-.050,.055);deck.quadraticCurveTo(-.066,.055,-.066,.072);
  deck.lineTo(-.066,.086);deck.lineTo(-.092,.086);
  deck.quadraticCurveTo(-.096,.086,-.099,.083);deck.lineTo(-.129,.060);
  deck.lineTo(-.146,.060);deck.quadraticCurveTo(-.152,.060,-.152,.053);
  deck.lineTo(-.152,-.024);deck.quadraticCurveTo(-.152,-.029,-.148,-.033);
  deck.lineTo(-.126,-.055);deck.quadraticCurveTo(-.121,-.060,-.118,-.060);deck.closePath();
  for(const s of sides) {
    deck.holes.push(roundRect(s*75,-36,17,10,3,true));
  }
  deck.holes.push(roundRect(0,-26,25,12,5,true));
  plate(shelf,'White platform and wiring apertures',deck,5,pearl,[0,1296,0],'y');
  const apron=roundRect(0,0,196,56,7);
  for(const [x,y,r] of [[-33,0,.85],[51,-6,1.6],[65,-6,1.6]])hole(apron,x,y,r);
  plate(shelf,'Rear shelf apron',apron,5,pearl,[0,1262.7,-55.5],'z',.3);
  for(const s of sides){
    const foot=at(shelf,sideName(s)+' platform supports');
    for(const t of sides){
      const z=t>0?71:-54.8,x=t>0?85.5:106.5,w=t>0?7:6;
      const h=t>0?26:21,d=t>0?21:9.6;
      block(foot,'Printed mounting foot',w,h,d,pearl,[s*x,1291-h/2,z]);
      const gus=outline([[s*(x-w/2),1291-h+4],[s*(x-w/2),1291],[s*(x-w/2-9),1291]]);
      plate(foot,'Foot fillet',gus,2.4,pearl,[0,0,z-1.2+t*(d/2-1.3)]);
      bolt(foot,'Foot screw',[s*(x-w/2),t>0?1274:1278,t>0?z:z+1.15],'x',-s,t>0?3.2:2.35);
    }
    for(const y of [1243,1278])bolt(foot,'Apron screw',[s*91,y,-55.5],'z',-1,2.9);
  }

  // Rounded roots on the white arbor posts. Keep the middle free for the loom.
  for(const s of sides)for(const d of sides){
    const x=s*(d<0?17:32),r=s*d*11.8;
    const f=new T.Shape();
    f.moveTo(mm(x),0);f.lineTo(mm(x+r),0);
    // A short flat on each end avoids a zero-thickness tangent in STEP.
    f.absarc(mm(x+r),.0118,.01156,-pi/2,r>0?-pi:0,r>0);
    f.lineTo(mm(x),.0118);f.closePath();
    plate(shelf,'Arbor support root',f,17.94,pearl,[0,1296,-12.97],'z',0,16);
  }
  // P10-A020 shows the complete neck with no arbor installed. View 5320
  // (00:45–00:47 and 00:54–00:59) separates the small upper side discs,
  // the plain cheeks below them, and the axle on its own two white posts.
  const neckRef='P10-A020, A021, A027, A028 · View 5320 at 9, 45 and 54–59 s';
  const {cradle:axis,lower,rake}=host.ProfessorMotion.dims;
  const saddle=part(robot,'Upper neck seats','The dark seats sit under the shoulder shell. Their hidden mounting faces and the lean axis are estimated. The lower shoulder arbor does not support this assembly.',neckRef);
  const neck=part(robot,'Neck support','The sleeve, green drum and black servo bracket lean as a unit. The hand movement in the rear view is reproduced about an estimated axis under the collar.',neckRef);
  const sleeve=part(neck,'Green neck sleeve','The polished shaft rises past the green drum through the front window. The back opens around the cable pair. Hidden bearing geometry is estimated.','View 5329–5331, View 5321 at 54 s, P10-A020, A027');
  // The owner identifies the case inside the green tube as the lean
  // servo. Its output, dimensions and fasteners are not surveyed. Use
  // a single coaxial reaction on the existing upper pivot. The moving
  // case, upper guide and lower turn drive all ride the same cradle.
  const leanRef='View 5331 · neck lean · estimated mounting and output';
  const leanDrive=part(neck,'Neck lean servo','Inside the green tube. This case leans with the neck around the upper side pivots. The housing dimensions and concealed output are estimates.',leanRef);
  const leanMount=part(neck,'Lean servo mount','The inner seat and the green tube move together. The rear opening and cable entry are visible from below.',leanRef);
  const leanRotor=part(robot,'Lean servo output','A fixed reaction shaft models the hidden connection to one upper seat. The case turns relative to this shaft. No connection to the shoulder axle is assumed.',leanRef);
  const pitch=Math.atan2(45,100);
  const hubPt=[0,1564+11*Math.cos(pitch),33+11*Math.sin(pitch)];
  const post=at(sleeve,'Inclined guide',hubPt);
  post.rotation.x=pitch;
  function ann(parent,name,ri,ro,b,t,mat,p=origin,bevel=.14) {
    const a=bevel;
    return turned(parent,name,[[ri,b],[ro-a,b],[ro,b+a],[ro,t-a],[ro-a,t],[ri,t],[ri,b]],mat,p);
  }
  const fairingFinish=finish('Glazed green neck shroud',0x43816c,.46,.23);
  const carrier=roundRect(0,-7,112,94,38);
  hole(carrier,0,-7,32);
  plate(sleeve,'Drum shoulder',carrier,3,fairingFinish,[0,1453,0],'y',0,32);
  // Two nuts and projecting studs are visible under the dark upper flange
  // in A020/A027. Allow a separate passage for the raked output shaft.
  const brim=new T.Shape();
  brim.moveTo(-.0665,-.009);brim.lineTo(-.0481,-.009);
  brim.absarc(0,-.009,.0481,pi,0,true);
  brim.lineTo(.0665,-.009);brim.lineTo(.0665,.036);
  brim.bezierCurveTo(.0665,.061,.053,.0685,.026,.0685);
  brim.lineTo(-.026,.0685);
  brim.bezierCurveTo(-.053,.0685,-.0665,.061,-.0665,.036);
  brim.closePath();
  hole(brim,0,50.1,5.7);
  for(const s of sides)hole(brim,44*s,54,1.93);
  plate(sleeve,'Upper drum flange',brim,8.5,panel,[0,1450,0],'y',0,48);
  for(const s of sides){
    const x=s*44;
    disk(sleeve,'Flange stud',1.63,15.3,brushed,[x,1442.35,54],'y',24);
    ann(sleeve,'Flange washer',1.76,3.73,0,.68,brushed,[x,1440.82,54]);
    const nutFace=outline(Array.from({length:6},(_,i)=>[3.22*Math.cos(i*pi/3),3.22*Math.sin(i*pi/3)]));
    hole(nutFace,0,0,1.68);
    plate(sleeve,'Flange nut',nutFace,1.97,nickel,[x,1440.82,54],'y',0,16);
  }
  for(const s of sides){
    // Two short, separate journals. Neither spans the receiver bore.
    // The upper shell screws locate the fixed cheeks. The projections
    // inside the painted shell are illustrative, not a bearing survey.
    const side=sideName(s),[pp,nn]=host.ProfessorTorso.seats[s>0?3:2];
    const x=pp[0]-nn[0]*8.17;
    const ear=outline([[-17,1481],[-12,1486],[8,1486],[24,1486.5],[38,1486.5],[38,1483],[34,1475],[10,1464],[-12,1464],[-17,1469]]);
    hole(ear,axis[2],axis[1],5.18);
    plate(saddle,side+' upper fixed cheek',ear,8,anod,[x+4,0,0],'x',0,24);
    const pad=at(saddle,side+' under-shell mount',pp);
    pad.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...nn).normalize());
    ann(pad,'Drilled mounting pad',1.95,4.4,-10.7,-6.37,iron,origin,.22);
    // A short wedge closes the angle between the tilted bolt seat and
    // the flat top of the side plate. Its upper plane is normal to nn.
    const top=pp.map((p,i)=>p-10.7*nn[i]),a=top[0],b=top[2];
    const foot=[[-3.3,-3.2],[3.3,-3.2],[3.3,3.2],[-3.3,3.2]];
    const corners=[...foot.map(([u,w])=>[u+a,1486.5,b+w]),
      ...foot.map(([u,w])=>[u+a,top[1]-(u*nn[0]+w*nn[2])/nn[1],b+w])];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(corners.flat().map(mm),3));
    g.setIndex([0,1,2,0,2,3, 4,6,5,4,7,6, 0,4,5,0,5,1, 1,5,6,1,6,2, 2,6,7,2,7,3, 3,7,4,3,4,0]);
    const shoe=g.toNonIndexed();shoe.computeVertexNormals();shoe.userData.shim=corners;
    shape(saddle,side+' seat wedge',shoe,iron);
    const wing=outline([[-16,1453],[4,1453],[4,1478],[0,1483],[-12,1483],[-16,1478]]);
    hole(wing,axis[2],axis[1],4.14);
    plate(sleeve,side+' drum ear',wing,9,iron,[51.5*s+4.5,0,0],'x',0,20);
    disk(s<0?leanRotor:sleeve,side+' neck journal',4,24.56,nickel,[59.28*s,axis[1],axis[2]],'x',32);
    const race=ann(saddle,side+' neck seat',4.09,10.4,0,7.6,nut,[s*(Math.abs(x)-4),axis[1],axis[2]],.38);
    race.rotation.z=s*pi/2;
    const bush=ann(saddle,side+' neck bush',4.09,5.12,0,8,brushed,[s*(Math.abs(x)-4),axis[1],axis[2]]);
    bush.rotation.z=-s*pi/2;
    // Four small fixing heads surround the central cap in the side view A021.
    const boss=roundRect(axis[2],axis[1],21.2,19.8,6.8);
    hole(boss,axis[2],axis[1],4.66);
    plate(saddle,side+' journal face',boss,2.6,iron,[x+(s>0?6.6:-4),0,0],'x',0,18);
    bolt(saddle,side+' upper pivot cover',[x+s*6.6,axis[1],axis[2]],'x',s,4,nut);
    for(const a of sides)for(const b of sides)
      bolt(saddle,side+' journal fixing',[x+s*6.6,axis[1]+a*5.78,axis[2]+b*6.48],'x',s,1.58,brushed);
  }
  const angle=post.rotation.x,slant=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle);
  const transitionRings=[
    [44.8,[0,1453,-7],0],[34.4,new T.Vector3(0,-113,0).applyQuaternion(slant).add(new T.Vector3(...hubPt)).toArray(),angle],
    [26,null,angle],[25.7,[0,1453,-7],0]
  ];
  transitionRings[2][1]=transitionRings[1][1];
  function neckTransition(transitionRings,name='Inclined drum adapter',finish=emerald,flat=null) {
    const count=128,pts=[],tri=[];
    for(const [r,center,tilt] of transitionRings){
      for(let i=0;i<count;i++){
        // Keep the rim in its tilted plane where the casting is milled flat.
        const a=2*pi*i/count,s=Math.sin(a);
        const radius=flat!=null&&s>0?Math.min(r,(flat-center[2])/(s*Math.cos(tilt))):r;
        const h=radius*s;
        pts.push(mm(center[0]+radius*Math.cos(a)),mm(center[1]-Math.sin(tilt)*h),mm(center[2]+Math.cos(tilt)*h))
      }
    }
    for(let i=0;i<4;i++)for(let j=0;j<count;j++){
      let k=(i+1)%4,n=(j+1)%count;
      tri.push(i*count+j,k*count+j,i*count+n, k*count+j,k*count+n,i*count+n);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(tri);g.computeVertexNormals();
    g.userData.transition=transitionRings;g.userData.flat=flat;
    return shape(sleeve,name,g,finish);
  }
  neckTransition(transitionRings);
  // The lower edge recedes up the back. Keep the receiver hollow so
  // the underside opens in a rear view when the neck is moved by hand.
  const low=[0,1404.95,-9],high=[0,1450,-9],tilt=.284;
  const baseR=47.6,topR=baseR*Math.cos(tilt),rootZ=35.65;
  neckTransition([[baseR,low,tilt],[topR,high,0],[topR-2.2,high,0],[baseR-2.2,low,tilt]],'Angled neck fairing',fairingFinish,rootZ);
  const lip=turned(sleeve,'Fairing lip',[[44.5,0],[44.5,-1.8],[47,-1.8],[baseR,-1.2],[baseR,0],[44.5,0]],iron,low,'y',160);
  lip.rotation.x=tilt;
  const ret=new T.Shape();
  ret.absarc(0,0,.0445,pi,2*pi,false);
  ret.lineTo(.037,0);
  ret.bezierCurveTo(.037,-.021,.021,-.036,.009,-.032);
  ret.quadraticCurveTo(0,-.027,-.009,-.032);
  ret.bezierCurveTo(-.021,-.036,-.037,-.021,-.037,0);
  ret.closePath();
  hole(ret,21.6,-34.8,2.55);hole(ret,-23,-33.6,2.55);
  const back=plate(sleeve,'Socket return',ret,1.8,iron,low,'y',0,40);
  back.rotation.x+=tilt;
  // Visible inside the recess at 00:52 and 00:56 and from below.
  const recess=at(leanMount,'Rear drum recess',low);
  recess.rotation.x=tilt;
  const seat=roundRect(-2,-28,33,20,1.1);
  hole(seat,-14,-29,2.75);
  plate(recess,'Inside cable bridge',seat,3.8,panel,[0,3.8,0],'y',0,24);
  block(recess,'Recess floor',16,3.6,24,nut,[0,5.6,-19]);
  for(const x of [-5.1,5.1])bolt(recess,'Recess fixing',[x,0,-22],'y',-1,1.94,iron);
  ann(recess,'Pair eyelet',2.24,2.7,-.42,3.8,rubber,[-14,0,-29]);
  // Seat the two pairs of screw heads on the actual, sloped generator.
  for(const s of sides)for(const rear of [true,false]){
    const t=rear?.144:.562,theta=s*(rear?.097:.085),st=Math.sin(theta),ct=(rear?-1:1)*Math.cos(theta);
    const f0=new T.Vector3(baseR*st,-baseR*ct*Math.sin(tilt),baseR*ct*Math.cos(tilt)).add(new T.Vector3(...low));
    const f1=new T.Vector3(topR*st,0,topR*ct).add(new T.Vector3(...high));
    const tangent=new T.Vector3(baseR*ct,baseR*st*Math.sin(tilt),-baseR*st*Math.cos(tilt))
      .lerp(new T.Vector3(topR*ct,0,-topR*st),t);
    const normal=tangent.cross(f1.clone().sub(f0)).normalize();
    const mount=at(sleeve,'Fairing seat',f0.lerp(f1,t).toArray());
    mount.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
    bolt(mount,rear?'Rear cover fixing':'Drum fixing',origin,'z',1,rear?2.65:2.96,rear?brushed:nut);
  }

  const shell=host.ProfessorHead.panel(T,'Windowed neck sleeve');
  shell.userData.serviceKey='Windowed neck sleeve';
  const alloy=finish('Deep green window frame',0x57ab8c,.82,.16);
  shape(post,'Windowed neck sleeve',shell,alloy);
  ann(post,'Core foot',23.5,29.9,-113,-109.5,nut);
  // Keep the fitted surfaces and their split shading normals. Replace
  // just the triangles that intersect the 8.76 mm pivot clearance.
  for(const [name,[nv,nf,discard,insert,faces]] of Object.entries(host.ProfessorLeanBearing||{})){
    const piece=sleeve.getObjectByName(name),old=piece.geometry;
    const {position,normal}=old.attributes,tri=old.getIndex().array;
    if(position.count!==nv||tri.length!==3*nf)throw Error('Rebuild the pivot passage in '+name);
    const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
    const cut=new Set(new Uint16Array(bytes(discard))),extra=new Float32Array(bytes(insert));
    const idx=[],g=new T.BufferGeometry();
    for(let i=0;i<nf;i++)if(!cut.has(i))idx.push(tri[3*i],tri[3*i+1],tri[3*i+2]);
    idx.push(...new Uint16Array(bytes(faces)));
    const pos=new Float32Array(nv*3+extra.length/2),norm=new Float32Array(pos.length);
    pos.set(position.array);norm.set(normal.array);
    for(let j=0;j<extra.length;j+=6){
      pos.set(extra.subarray(j,j+3),nv*3+j/2);
      norm.set(extra.subarray(j+3,j+6),nv*3+j/2);
    }
    g.setAttribute('position',new T.BufferAttribute(pos,3));
    g.setAttribute('normal',new T.BufferAttribute(norm,3));
    g.setIndex(idx);g.computeBoundingSphere();piece.geometry=g;
  }
  // The open lower recess supports the back of the servo. A dark end
  // cap, a finned center block and a separate gearbox sit inside the drum.
  const floorAt=z=>low[1]+7.4/Math.cos(tilt)-(z-low[2])*Math.tan(tilt);
  const ledge=outline([[-34,floorAt(-34)],[-15,floorAt(-15)],[-15,1417.5],[2,1417.5],[2,1422],[-34,1422]]);
  plate(leanMount,'Lean pedestal',ledge,14,iron,[7,0,0],'x');
  const coat=finish('Lean servo graphite',0x464950,.57,.34);
  const caseAt=(n,y0,y1,w,d,r,mat)=>rounded(leanDrive,n,w,y1-y0,d,r,mat,[-3.5,(y0+y1)/2,-6],.23);
  caseAt('Lean end cover',1422,1429.8,23,18,1.45,iron);
  caseAt('Lean case seal',1429.8,1430.6,22.5,17.6,1.1,rubber);
  caseAt('Lean motor housing',1430.6,1460.9,22.4,17.55,1.2,coat);
  for(const s of sides)for(let i=0;i<7;i++)
    rounded(leanDrive,'Lean cooling rib',.64,1.96,14.6,.19,anod,[-3.5+s*11.52,1435+i*3.56,-6],.07);
  caseAt('Lean gearbox seal',1460.9,1461.7,22.5,17.6,1.1,rubber);
  caseAt('Lean gearbox',1461.7,1483,23,18,1.7,panel);
  for(const y of [1426,1464])for(const z of [-12.2,.2])
    bolt(leanDrive,'Lean cover screw',[-15,y,z],'x',-1,1.05,nickel);
  rounded(leanDrive,'Lower lead boot',6,4.2,3.8,.6,rubber,[-10.6,1426,-16.9],.14);
  // Pose is measured from the moving case to the fixed output. The
  // two amber marks align at Home. They are visualization aids.
  const p=axis.slice(1);
  ann(leanDrive,'Lean output socket',4.2,8.4,0,1.24,nut,[-15,...p]).rotation.z=pi/2;
  ann(leanDrive,'Lean output race',4.15,6.85,0,.54,nickel,[-16.24,...p]).rotation.z=pi/2;
  disk(leanRotor,'Lean reaction shaft',4,32,brushed,[-31,...p],'x',56);
  ann(leanRotor,'Lean output hub',4,6.34,0,3.4,iron,[-17.05,...p],.32).rotation.z=pi/2;
  // Keep the collar clear of the rotating ear, including its rolled lip.
  ann(leanRotor,'Lean shaft collar',4,7.25,0,5.2,nut,[-41.19,...p],.55).rotation.z=pi/2;
  bolt(leanRotor,'Lean collar lock',[-43.92,axis[1],axis[2]-7.25],'z',-1,1.42,nickel);
  block(leanDrive,'Lean case index',1.15,.81,.17,cableAmber,[-15.59,axis[1],axis[2]-8.485]);
  block(leanRotor,'Lean hub index',2.74,.77,.17,cableAmber,[-18.75,axis[1],axis[2]-6.425]);
  const bearingSeat=roundSeat(28.8);
  // The polished rail crosses the front window on a steeper axis
  // than the green casting. The seat clears it at both inclined faces.
  hole(bearingSeat,0,10.5,6.38);hole(bearingSeat,4,-22,5.45);
  plate(post,'Upper bearing seat',bearingSeat,6,brushed,[0,-4,0],'y',0,32);
  for(const x of [-14,14]){
    disk(post,'Upper seat fixing',2.6,1.32,iron,[x,-10.66,4]);
    disk(post,'Upper seat socket',1.61,.23,slot,[x,-11.44,4],'y',6);
  }
  const cableProfile=[[0,-109]];
  for(let i=0;i<18;i++){
    const a=-109+i*3.58;
    cableProfile.push([5.45,a],[6.25,a+.63],[6.42,a+1.42],[6.32,a+2.22],[5.45,a+2.94]);
  }
  // The three conductors emerge inside the angled opening. Keep a
  // short hollow at the end so the wire tips sit inside the sleeve.
  cableProfile.push([5.45,-44.56],[4.85,-44.56],[4.85,-50.6],[0,-50.6],[0,-109]);
  const conduit=at(post,'Flexible conduit seat',[0,-44.56,-15]);
  conduit.rotation.z=.228;
  turned(conduit,'Corrugated neck loom',cableProfile,cableBlack,[0,44.56,0],'y',32);
  for(const j of [-1,0,1]){
    const exit=[2.95*j*Math.cos(.228),-44.56+2.95*j*Math.sin(.228),-15];
    hose(post,'Neck loom conductor',[[exit[0]+.638,exit[1]-2.75,-15],exit,[2.95*j,-38,-15],[2.95*j+1,-32,-16],
      [2.95*j+3,-24,-20],[2.95*j+4,-12,-22],[2.95*j+4,0,-22]],1.15,[cableRed,cableAmber,cableBrown][j+1]);
  }
  // The offset yoke hangs on the *front* of the drum. Its entire local
  // coordinate system follows one straight shaft through the window.
  const neckBracket=part(neck,'Central coupling bracket','The black side plates join the drum shelf to the servo clamp. Their two small holes stop at the plate. The separate shoulder axle is behind the bracket.',neckRef,lower);
  neckBracket.rotation.x=rake;
  const shaft=part(neckBracket,'Lower output shaft','The collar screw, polished shaft and scalloped lower hub turn together. The rounded end inside the receiver and 1 to 1 transfer to the upper fork are estimates.',neckRef);
  const lowerDrive=part(neckBracket,'Lower neck drive','REEFS RC 1100 SMART is legible upside down below the clamp at 00:46. The case stays with the bracket as the output turns.',neckRef);
  const oxide=finish('Black zinc motor bracket',0x222327,.47,.44);
  const neckPaint=finish('Painted neck shelf',0x323931,.52,.345);
  const deckFace=roundRect(0,3.7,44,35.4,1.65);
  hole(deckFace,0,0,4.25);
  plate(neckBracket,'Bored drive shelf',deckFace,10,neckPaint,origin,'y',0,32);
  // The bright green foot in the front views stops just behind the collar.
  const atShelf=z=>lower[1]-(z-lower[2])*Math.tan(rake);
  const shoeSide=outline([[rootZ,atShelf(rootZ)],[41.65,atShelf(41.65)],[41.65,1401.1],[40.9,1401.6],[39.1,1403.35],[38.8,1408.4],[rootZ,1408.4]]);
  plate(sleeve,'Drum shelf foot',shoeSide,37.2,fairingFinish,[18.6,0,0],'x');
  for(const s of sides)bolt(neckBracket,'Shelf fastener',[s*15.9,0,-6.25],'y',1,2.04,nut);
  ann(shaft,'Guide collar',3.62,9.92,0,8.15,brushed,origin,.24);
  bolt(shaft,'Clamping screw',[0,4.12,9.92],'z',1,3.06,nut);
  // The hidden end passes through the tilted seat. A rounded nose
  // meets the underside of the receiver without changing the visible
  // diameter or introducing a second axis. This is an inferred interface.
  const tipRadius=3.6,inc=pitch-rake;
  const run=((hubPt[1]-lower[1])*Math.cos(pitch)+(hubPt[2]-lower[2])*Math.sin(pitch)-tipRadius)/Math.cos(inc);
  const stem=[[0,-21.35],[tipRadius,-21.35],[tipRadius,run]];
  const samples=Array.from({length:11},(_,j)=>(j+1)*pi/24);
  samples.push(pi/2-inc);
  for(const t of samples.sort((a,b)=>a-b))stem.push([tipRadius*Math.cos(t),run+tipRadius*Math.sin(t)]);
  stem.push([0,run+tipRadius]);
  turned(shaft,'Polished front guide',stem,zinc,origin,'y',48);
  ann(neckBracket,'Bearing housing',4.12,15.2,-11.8,-10,nut);
  ann(neckBracket,'Top hub',4,13.1,-20.68,-11.8,brushed);
  // Thin stationary witness mark visible in the close-up.
  if(typeof document!=='undefined'){
    const witness=at(neckBracket,'Upper race witness');
    witness.rotation.y=.12;
    const m=block(witness,'Witness mark',.36,5.3,.08,nut,[0,-14.46,13.105]);
    m.rotation.z=-.082;m.userData.decal=true;
  }
  // The notch changes position under the witness mark. The upper
  // bearing race stays with the yoke while the output and collar turn.
  ann(neckBracket,'Coupling split',4.1,12.92,-21.35,-20.68,slot);
  disk(shaft,'Bottom hub',14,2.23,brushed,[0,-22.465,0],'y',48);
  const flange=new T.Shape(),a0=Math.asin(6/14);
  flange.absarc(0,0,.014,pi/2+a0,5*pi/2-a0,false);
  flange.lineTo(.006,.009);
  flange.quadraticCurveTo(.006,.008,.005,.008);
  flange.lineTo(-.005,.008);
  flange.quadraticCurveTo(-.006,.008,-.006,.009);flange.closePath();
  // A common phase for the screw and notch across the four turn views.
  const flangeKey=at(shaft,'Keyed drive flange');
  flangeKey.rotation.y=23.5*pi/180;
  plate(flangeKey,'Scalloped drive flange',flange,3.05,brushed,[0,-23.58,0],'y',0,36);
  disk(shaft,'Spindle',5.87,7.57,nickel,[0,-30.415,0],'y',32);
  for(const s of sides){
    bolt(flangeKey,'Coupler bolt',[s*10.15,-26.63,-1.3],'y',-1,1.78,nut);
    const wall=outline([[21.35,-1.8],[21.35,-40],[20.35,-41],[-16.5,-41],[-16.5,-38],[-19.55,-25],[-19.55,-2],[-18.55,-1],[20.55,-1]]);
    hole(wall,7.1,-15.5,3.1);hole(wall,-16.2,-5.3,2.18);
    plate(neckBracket,'Yoke side cheek',wall,6,oxide,[s*25+3,0,0],'x',0,20);
    bolt(neckBracket,'Shelf screw',[s*28,-5.82,14.75],'x',s,2.98);
    for(const z of [16.5,-11.7])bolt(neckBracket,'Bridge screw',[s*28,-36,z],'x',s,2.82,brushed);
    // A radiused inside corner connects the upright to the black foot.
    const foot=new T.Shape();
    foot.moveTo(.013,-.041);foot.lineTo(.022,-.041);foot.lineTo(.022,-.026);
    foot.quadraticCurveTo(.022,-.031,.017,-.031);foot.lineTo(.013,-.031);foot.closePath();
    const pad=plate(neckBracket,'Lower bridge',foot,37.85,oxide,[0,0,-16.5],'z');
    if(s<0)pad.rotation.y=pi,pad.position.z=.02135;
  }
  const cross=roundRect(0,-3.25,26,26.5,.72);
  hole(cross,0,0,6.35);
  plate(neckBracket,'Machined clamp',cross,3.2,brushed,[0,-31,0],'y',0,26);
  const bite=new T.Shape();
  bite.moveTo(-.0049,.010);bite.lineTo(.0049,.010);bite.lineTo(.0049,.02195);
  bite.quadraticCurveTo(0,.01636,-.0049,.02195);bite.closePath();
  plate(neckBracket,'Scalloped clamp face',bite,10,brushed,[0,-31,0],'y',0,22);
  for(const s of sides){
    const front=roundRect(s*8.95,-36,8.1,10,.52);
    hole(front,s*8.12,-36.65,2.02);
    plate(neckBracket,'Clamp ear',front,11.95,brushed,[0,0,10],'z',0,26);
    disk(neckBracket,'Clamp socket',1.985,1.6,slot,[s*8.12,-36.65,18.1],'z',28);
    const mouth=ann(neckBracket,'Socket bevel',2.02,2.44,0,.29,zinc,[s*8.12,-36.65,21.95],.11);
    mouth.rotation.x=pi/2;
    block(neckBracket,'Clamp backing',2.88,6.8,25.5,brushed,[s*11.56,-37.6,-2.75]);
    block(neckBracket,'Clamp toe',8.88,1.83,8.4,nickel,[s*5.2,-41.915,14.6]);
    disk(neckBracket,'Clamp stud',1.48,3,nut,[s*5.12,-44.33,14.6]);
    bolt(neckBracket,'Clamp screw',[s*5.12,-45.83,14.6],'y',-1,3.16);
  }
  // REEFS 1100 SMART case, inverted. Nominal L/W/H 1.57 × .79 × 1.5 in.
  // The flange, cable gland and fin spacing are estimated from View 5320.
  const W=.79*25.4,L=1.57*25.4,H=1.5*25.4,Z=10-L/2;
  const graphiteCase=finish('Graphite heat sink',0x414248,.7,.375);
  rounded(lowerDrive,'Ribbed neck housing',W,H,L-3.6,1.12,chip,[0,-34.2-H/2,Z],0);
  for(const s of sides){
    block(lowerDrive,'End cap',W-1.2,13.8,1.8,oxide,[0,-41.1,Z+s*(L/2-.9)]);
    block(lowerDrive,'Base cap',W-1.2,4.3,1.8,oxide,[0,-70.15,Z+s*(L/2-.9)]);
    for(let i=0;i<5;i++)block(lowerDrive,'Housing fin',W-.38,2.05,1.8,graphiteCase,[0,-49.2-i*4.18,Z+s*(L/2-.9)]);
    for(const j of sides)bolt(lowerDrive,'Case fixing',[s*7.7,-72.3,Z+j*16.6],'y',-1,1.23,nut);
    const marking=at(lowerDrive,'Side lettering',[s*(W/2+.05),-56,Z]);
    marking.rotation.y=s*pi/2;
    print(marking,'Inverted rating','1100 SMART',26,5,[0,12,0],'#c3bcae',pi);
    print(marking,'Body marking','REEFS RC',19,4.3,[0,-2.1,0],'#e9e9e7',pi);
    print(marking,'Servo legend','WP - FULLY PROGRAMMABLE',31,2.15,[0,-11.6,0],'#e9e9e7',pi);
  }
  const tab=roundRect(0,14.43,19.7,8.86,.64);
  for(const s of sides)hole(tab,s*5.12,14.6,1.64);
  plate(lowerDrive,'Front servo lug',tab,3,oxide,[0,-42.83,0],'y',0,14);
  rounded(lowerDrive,'Drive strain relief',6.42,4.65,2.45,1.24,rubber,[0,-70,11.225],.18);
  // Parallel transport across each bend keeps the three leads apart.
  function ribbon(group,label,points,normal,colors,stride,r){
    const pts=points.map(p=>new T.Vector3(...p));
    const directions=pts.map((p,i)=>pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize());
    let v=new T.Vector3(...normal).projectOnPlane(directions[0]).normalize();
    const normals=directions.map((q,i)=>{
      if(i)v.applyQuaternion(new T.Quaternion().setFromUnitVectors(directions[i-1],q));
      return v.clone();
    });
    colors.forEach((color,j)=>{
      const offset=(j-(colors.length-1)/2)*stride;
      hose(group,label,pts.map((p,i)=>p.clone().addScaledVector(normals[i],offset).toArray()),r,color);
    });
  }
  ribbon(neckBracket,'Neck service loop',[[0,-70,12.43],[0,-70.22,14.8],[.56,-71.9,17.8],[3.5,-73.95,19],[7.2,-74.2,18.4],[19,-73.1,13],
    [31,-72,1.5],[38.38,-67,-16],[39.1,-63,-36],[39.45,-61,-50],[39.6,-62,-72],[39,-66,-87],[36.15,-76.65,-95]],
    [1,0,0],[cableBlack,cableBlack,cableBlack],1.64,.66);
  const serviceEnd=at(neckBracket,'Free neck connector',[35.4,-80,-96]);
  serviceEnd.rotation.z=-.18;
  rounded(serviceEnd,'Servo lead socket',4.3,7.3,7.4,.6,rubber,origin,0);
  for(const z of [-2.36,0,2.36])block(serviceEnd,'Crimp opening',1.5,.16,1.55,slot,[0,-3.73,z]);

  const electronics=part(robot,'Rear electronics bay','The controller, audio and power modules follow the November workbench views. Visible routing is illustrative.','View 5153–5162 · P10-A040');
  // Rear-local coordinates match the photographs. +X is right when looking
  // at the back, and +Z points out of the rear access face.
  electronics.rotation.y=pi;
  const wiring=part(robot,'Cable harness','Loose service loops, ribbon leads and plug housings follow the photos. Cable colors and endpoints do not establish an electrical pinout.',leadsPhoto);
  const maestro=part(wiring,'Pololu Mini Maestro 18','The small green controller hangs below the white rear apron. The visible pad pattern identifies the board. Channel assignments remain unknown.','View 5155 · P10-A028',[1,1203,-67]);
  maestro.rotation.set(-.15,pi,-.095,'YXZ');
  const controller=part(electronics,'Kyber control board','A green carrier holds the ESP32 board, plug-in microSD audio module, connectors and two small capacitors.','View 5154, View 5160 · P10-A040',[-40,823,-6]);
  const battery=part(electronics,'Kobalt battery adapter','The blue shoe sits empty on the transverse rail. Its open channels and two contacts follow the November photograph.','View 5154, View 5158',[0,582,27]);
  const amplifier=part(electronics,'Stereo amplifier','The lower blue board carries a rectangular black heat sink, four inductors, six capacitors, audio jack and volume knob. The chip and output power remain unidentified.','View 5153, View 5157',[0,481,-7]);

  // Printed boards. Exterior markings are rendered on demand in the browser.
  // The board, headers, cooling fins, connector housings and fasteners are solids.
  function board(g,w,h,t,mat,name) {
    const f=roundRect(0,0,w,h,1.4);
    for(const x of [-1,1])for(const y of [-1,1])hole(f,x*(w/2-3.5),y*(h/2-3.5),1.38);
    return plate(g,name,f,t,mat,[0,0,-t]);
  }
  function standoffs(g,w,h,z0,fastened=true) {
    for(const s of sides)for(const t of sides){
      const x=s*(w/2-3.5),y=t*(h/2-3.5);
      if(z0>1.6)disk(g,'Hex spacer',2.75,z0-1.6,brass,[x,y,-(z0+1.6)/2],'z',6);
      ring(g,'Plated mounting hole',1.86,.46,brass,[x,y,.06],'z',14);
      if(fastened)bolt(g,'Board fastener',[x,y,.2],'z',1,1.85);
    }
  }
  function cap(g,x,y,r,h,body=iron,z=0) {
    disk(g,'Electrolytic capacitor',r,h,body,[x,y,z+h/2],'z',18);
    disk(g,'Aluminium cap',r*.94,.36,solder,[x,y,z+h+.14],'z',18);
    block(g,'Pressure vent',r*1.2,.20,.1,nut,[x,y,z+h+.36]).rotation.z=pi/4;
    block(g,'Pressure vent',r*1.2,.20,.1,nut,[x,y,z+h+.36]).rotation.z=-pi/4;
  }
  function socket(g,x,y,z,width,n=2,col=terminal) {
    block(g,'Clamping terminal block',width,9,9,col,[x,y,z+4.5]);
    for(let j=0;j<n;j++){
      const v=x+width*((j+.5)/n-.5);
      disk(g,'Clamp screw',1.7,.5,brushed,[v,y,z+9.1],'z');
      block(g,'Screw slot',2.5,.4,.18,slot,[v,y,z+9.43]).rotation.z=.64;
      block(g,'Wire entry',2.7,.28,3,slot,[v,y-4.5,z+4]);
    }
  }
  function packageIC(g,x,y,w,h,n,z=0) {
    block(g,'Surface-mount IC',w,h,1.6,chip,[x,y,z+.8]);
    for(let i=0;i<n;i++)for(const s of sides)
      block(g,'IC lead',.42,1.2,.62,solder,[x+w*((i+.5)/n-.5),y+s*(h/2+.6),z+.31]);
    disk(g,'Pin index',.45,.12,nut,[x-w/2+1.05,y+h/2-.9,z+1.62],'z',8);
  }
  function passives(g,x0,y0,n,interval=3.3,z=0) {
    for(let i=0;i<n;i++){
      const x=x0+i*interval;
      block(g,'SMD lands',1.65,3,.4,solder,[x,y0,z+.2]);
      block(g,'Chip passive',1.45,1.7,.52,i%3===1?ceramic:chip,[x,y0,z+.45]);
    }
  }
  function jack(g,name,x,y,z,axis='y') {
    const a=at(g,name,[x,y,z]);
    if(axis==='x')a.rotation.z=pi/2;
    if(axis==='-x')a.rotation.z=-pi/2;
    block(a,'Socket body',7,11,6,chip,[0,0,3]);
    disk(a,'Socket rim',2.8,3,brushed,[0,-6.7,3]);
    disk(a,'Jack recess',1.9,.32,slot,[0,-8.26,3]);
  }
  function pinrow(g,name,n,p,pitch=2.54) {
    const a=at(g,name,p);
    block(a,'Header strip',n*pitch,2.4,2.4,chip,[0,0,1.2]);
    for(let i=0;i<n;i++)block(a,'Square post',.65,.65,6.75,brass,[(i-(n-1)/2)*pitch,0,3.5]);
    return a;
  }

  board(maestro,54,32,1.6,green,'Maestro PCB');
  standoffs(maestro,54,32,0,false);
  for(const s of sides) {
    const strip=at(maestro,'Servo and signal header bank',[s*21.5,0,-1.6]);
    for(let i=0;i<3;i++)block(strip,'Socket strip',2.4,24,8,chip,[(i-1)*2.54,0,-4]);
    for(let i=0;i<9;i++)for(let k=-1;k<=1;k++){
      const x=k*2.54,y=2.54*(i-4);
      disk(strip,'Solder pad',.94,.25,brass,[x,y,1.72],'z',8);
      disk(strip,'Through-pin solder',.66,.78,solder,[x,y,2.13],'z',8,.4);
    }
  }
  for(const s of sides)for(let i=0;i<8;i++)disk(maestro,'Expansion pad',.82,.3,solder,[(i-3.5)*3,s*12,.22],'z',8);
  block(maestro,'Control IC',12,13,2,chip,[0,0,-2.5]);
  block(maestro,'USB shell',8,8,3.5,nickel,[0,-13,-3.4]);
  print(maestro,'Controller ID','Mini Maestro 18',25,3.6,[0,7,.19]);
  print(maestro,'Board legend','Pololu',17,4.2,[0,1,.19]);
  for(const x of [-16,-10,10,16])block(maestro,'Board trace',.22,16,.08,trace,[x,0,.06]);
  for(const y of [-9,-8,9])block(maestro,'Board trace',31,.2,.08,trace,[0,y,.06]);

  board(controller,79,68,1.6,green,'Kyber carrier');
  standoffs(controller,79,68,14);
  for(let n=0;n<7;n++) {
    block(controller,'Carrier trace',46-n*2,.36,.07,trace,[-9,-4-2*n,.07]);
    block(controller,'Carrier trace',.36,32+n*.8,.07,trace,[12+1.4*n,3,.07]);
  }
  const esp=part(controller,'ESP32 module','Two rows of pins support the dark daughterboard. The rectangular metal shield, USB connector and antenna end follow the close-up.','View 5160 · P10-A040',[-15,12,7.5]);
  board(esp,56,31.5,1.4,chip,'ESP32 development board');
  for(const s of sides) {
    block(esp,'Header insulator',48.2,2.45,6.1,slot,[0,s*13.5,-4.45]);
    for(let i=0;i<19;i++){
      const x=(i-9)*2.54;
      disk(esp,'Header solder land',.91,.6,solder,[x,13.5*s,.35],'z',8);
      block(esp,'Header pin',.63,.63,1.1,brass,[x,13.5*s,1]);
    }
    block(esp,'Tactile button case',4,4,1.6,solder,[-25,s*9,.8]);
    disk(esp,'Button',1.4,1,slot,[-25,s*9,2],'z',10);
  }
  block(esp,'Radio module substrate',26,18.4,1,iron,[11,0,.55]);
  rounded(esp,'Radio shield',17,17.4,2.5,.5,brushed,[8.3,0,2.2],.12);
  print(esp,'Radio legend','ESP32',14,4,[8.2,0,3.57],'#555752',pi/2);
  block(esp,'Antenna keepout',6,16,1.3,slot,[21.2,0,.7]);
  rounded(esp,'USB connector',6.5,8.5,3.4,.8,solder,[-26,0,1.8],.13);
  block(esp,'USB opening',.15,6.3,1.85,slot,[-29.35,0,1.75]);
  packageIC(esp,-15,0,5.8,5.6,5);
  passives(esp,-19,7.6,5,3);
  passives(esp,-19,-8.4,5,3);
  block(esp,'Voltage regulator',8,5,1.2,iron,[-6.7,0,.65]);
  const player=part(controller,'microSD audio player','The plug-in audio board sits below the ESP32. The edge of a red card is visible in the metal socket.','View 5154, View 5160',[-31,-18,7]);
  block(player,'Player board',23,21,1.4,chip,[0,0,-.7]);
  for(const s of sides)block(player,'Player header strip',21,2.5,5.6,slot,[0,s*8,-4.2]);
  block(player,'Red microSD card',16,11,1.2,cableRed,[-6.5,0,1.1]);
  rounded(player,'Card socket',15,15,2.2,1,brushed,[-4,0,2.2],.18);
  for(const s of sides)for(let k=0;k<4;k++)block(player,'Socket tab',1.6,.7,.5,solder,[-10+3*k,s*7.7,1.6]);
  passives(player,5,-4,2);
  passives(player,5,4,2);
  socket(controller,5,-28,0,11,2,blue);
  block(controller,'Barrel jack body',14,10,10,chip,[31,26,5]);
  disk(controller,'DC barrel',5.1,4,iron,[38,26,5],'x');
  disk(controller,'Jack opening',3.3,.23,slot,[40.15,26,5],'x');
  for(const x of [23,32])cap(controller,x,11,3.45,8.5,x>25?iron:blue);
  for(const s of sides)pinrow(controller,'Signal header',3,[31,-7+s*1.4,0]);
  jack(controller,'Audio connector',32,-20,0,'x');
  passives(controller,15,-13,3);
  block(controller,'Through-hole resistor',8,2.2,2,ceramic,[10,-18,1.1]);
  for(const x of [7.5,9.5,11.5])block(controller,'Resistor band',.6,2.22,2.12,cableBrown,[x,-18,1.1]);
  print(controller,'Board ID','Kyber',17,3.3,[20,-2,.19]);

  const regulator=part(electronics,'Castle CC BEC Pro','A black finned regulator sits below the Kyber board. A recessed three-pin Link Port faces outward. The output setting is unverified.','View 5154, View 5161, View 5162',[-38,752,-7]);
  rounded(regulator,'Regulator casing',49,34,13,2.6,iron,[0,0,2],.5);
  block(regulator,'Mounting tape',42,31,8.5,rubber,[0,0,-8.75]);
  block(regulator,'Heat sink base',33,31,2.6,anod,[-7,0,9.4]);
  for(let i=0;i<7;i++)block(regulator,'Long cooling rib',31,1.15,7,anod,[-7,-14+i*4.65,14]);
  for(let i=0;i<8;i++)block(regulator,'Short cooling rib',1,30,6.2,anod,[-22+i*4.2,0,13.6]);
  for(const y of [-9.5,9.5]) {
    disk(regulator,'Round component',4.5,6,iron,[15,y,11.5],'z');
    for(const d of [-2,0,2])block(regulator,'Slotted component cover',6,.7,.3,nickel,[15,y+d,14.55]);
  }
  block(regulator,'Link socket',5.1,9.3,7,slot,[15,0,11.9]);
  for(const y of [-2.54,0,2.54])block(regulator,'Link pin',.55,.55,1.1,brass,[15,y,15.8]);
  print(regulator,'Regulator legend','CC BEC PRO',25,3,[21.5,0,9.04],'#d8c3aa',pi/2);

  const voice=part(electronics,'Voice changer','The narrow effects box has two upper buttons, a volume rocker and a round power button. The model number is unknown.','View 5154, View 5156',[71,827,-8]);
  rounded(voice,'Voice effects case',38,83,16,2.5,iron,[0,0,-4],.5);
  rounded(voice,'Keypad face',36.8,81.8,1.1,2,nut,[0,0,4.4],.15);
  for(const s of sides) {
    for(let i=0;i<4;i++){
      disk(voice,'Indicator aperture',.87,.4,slot,[s*11.1,35-i*4.7,5.1],'z',10);
      block(voice,'Mode mark',6.5,.45,.15,mint,[s*6,35-i*4.7,5]);
    }
    rounded(voice,'Effect key',10,6.5,1.85,3,iron,[s*8.3,13.6,5.8],.25);
    print(voice,'Key legend',s>0?'Voice':'Sound',8,2.25,[s*8.3,13.6,6.81],'#8fcda2');
  }
  block(voice,'Rocker bridge',4.5,13,2,iron,[8,-1,5.75]);
  for(const s of sides){
    disk(voice,'Volume rocker',3.9,2,iron,[8,-1+s*6.8,5.95],'z');
    block(voice,'Volume mark',3.1,.5,.2,mint,[8,-1+s*6.8,7.02]);
  }
  block(voice,'Plus sign',.5,3.1,.2,mint,[8,5.8,7.02]);
  disk(voice,'Power key',5.7,2,iron,[8,-25,6],'z');
  ring(voice,'Power legend',1.5,.2,mint,[8,-25,7.1],'z',18);
  block(voice,'Power legend',.45,2.2,.25,mint,[8,-23.9,7.24]);
  print(voice,'Indicator legend','Charging indicator',22,2.4,[0,-37,5.03],'#8fcda2');
  disk(voice,'Lower audio plug',2.6,10,cableBlack,[-7,-46,0]);

  // Amplifier, viewed from behind. The visible silkscreen gives V4 only.
  board(amplifier,89,84,1.6,navy,'V4 amplifier board');
  standoffs(amplifier,89,84,13);
  const sink=part(amplifier,'Amplifier heat sink','A rectangular black heat sink covers the amplifier chip. The photos leave the chip marking hidden.','View 5153, View 5157',[0,2,0]);
  block(sink,'Thermal pad',39,20,2,chip,[0,0,1]);
  block(sink,'Heat spreader',49,26,2,anod,[0,0,3]);
  for(let i=0;i<8;i++)block(sink,'Horizontal fin',49,.9,10,anod,[0,-12+i*3.4,9]);
  for(let i=0;i<11;i++)block(sink,'Vertical fin',1,25,9,anod,[-22+i*4.4,0,8.5]);
  for(const s of sides)disk(sink,'Heat sink stud',1.5,5,brass,[s*12,0,12],'z',10);
  for(const s of sides) {
    for(let j=0;j<3;j++){
      const x=s*36,y=-10+j*11.4;
      block(amplifier,'Capacitor base',10,10,1,chip,[x,y,.5]);cap(amplifier,x,y,4.9,10.2,iron,1);
      print(amplifier,'Capacitor legend','330',8,3.2,[x,y,11.78],'#28242a',s>0?pi:0);
    }
    for(const x of [s*36,s*7]){
      rounded(amplifier,'Inductor case',12,12,4,1.5,chip,[x,27,2.1],.2);
      disk(amplifier,'Inductor core',5.5,3.7,nut,[x,27,5.6],'z',20);
      print(amplifier,'Inductor legend','220',9,3.5,[x,27,7.55],'#c6c0ae',pi/2);
    }
    block(amplifier,'Film capacitor',8.7,5,4,yellowFilm,[s*21.5,23.3,2]);
    socket(amplifier,s*21,37,0,11);
    print(amplifier,'Channel legend',s>0?'OUT1':'OUT2',13,2.8,[s*21,30,.13]);
    passives(amplifier,s*13-5,18,4,2.8);
  }
  const dc=at(amplifier,'Side terminal',[38,-24,0]);dc.rotation.z=pi/2;
  socket(dc,0,0,0,11);
  passives(amplifier,-23,-14,17,2.9);
  passives(amplifier,-22,-24,5);
  passives(amplifier,5,-31,4);
  packageIC(amplifier,-6,-22,7,5,8);
  packageIC(amplifier,10,-21,4,5,4);
  cap(amplifier,20,-20,2.4,5);
  block(amplifier,'Diode package',4.5,8,3,chip,[28,-23,1.5]);
  block(amplifier,'Diode band',4.6,1.1,.2,nickel,[28,-20,3.11]);
  rounded(amplifier,'microSD socket',14,14,2.5,1,nickel,[-22,-35,1.5],.14);
  block(amplifier,'Card entry',12,.3,1.2,slot,[-22,-42.1,1.6]);
  for(let i=0;i<6;i++){
    block(amplifier,'Antenna trace',4.6,.38,.1,brass,[-39,-34+i*2.4,.11]);
    if(i<5)block(amplifier,'Trace return',.38,2.4,.1,brass,[-39+(i%2?-2.1:2.1),-32.8+i*2.4,.11]);
  }
  jack(amplifier,'AUX input',0,-36,0);
  disk(amplifier,'AUX plug',2.77,16,cableBlack,[0,-51,3]);
  disk(amplifier,'AUX strain relief',1.85,6,cableBlack,[0,-62,3]);
  print(amplifier,'Input legend','AUX',7.5,2.4,[7.5,-40,.14]);
  print(amplifier,'Volume legend','VOL',8,3,[21,-30,.14]);
  print(amplifier,'Revision mark','V4',5,2.4,[32,-40,.14]);
  const turquoise=finish('Potentiometer case',0x19968e,.13,.44);
  rounded(amplifier,'Volume potentiometer',9,9,9,1,turquoise,[22,-38,4.5]);
  disk(amplifier,'Potentiometer shaft',2.6,8,nickel,[22,-46,4.5]);
  disk(amplifier,'Volume knob',6.8,15,iron,[22,-56,4.5]);
  for(let j=0;j<18;j++){
    const a=2*pi*j/18;
    disk(amplifier,'Knob knurl',.36,12,nut,[22+6.72*Math.cos(a),-56,4.5+6.72*Math.sin(a)],'y',6);
  }
  block(amplifier,'Knob mark',.92,.2,4,pearl,[22,-63.55,7.2]);

  const shoe=roundRect(0,0,76,87,12);
  for(const x of [-24,24])hole(shoe,x,-23,2.5);
  hole(shoe,0,0,2.5);
  plate(battery,'Blue battery receiver',shoe,19.5,blue,[0,19.5,0],'y',.6);
  for(const s of sides){
    const runner=outline([[s*27,-42],[s*34,-42],[s*37,-32],[s*37,30],[s*28,30],[s*28,-15]]);
    plate(battery,'Adapter guide wall',runner,9,blue,[0,28.5,0],'y',.45);
    block(battery,'Guide overhang',6,3,59,blue,[s*26.2,27,-3]);
    for(let i=0;i<7;i++)block(battery,'Molded runner notch',2.1,1.5,3.6,navy,[s*24.35,28.02,-24+i*6.35]);
    block(battery,'Blade support',9,7.5,11,blue,[s*12,23.1,25]);
    block(battery,'Metal power blade',.84,11,12,brass,[s*12,24.65,16]);
    bolt(battery,'Rail mounting screw',[s*20,19.6,-23],'y',1,3.15);
    bolt(battery,'Runner screw',[s*32,28.55,-28],'y',1,2.2,nut);
    bolt(battery,'Cover fixing',[s*27,27.5,32],'y',1,2.05,nut);
  }
  const endShape=roundRect(0,0,70.5,16,5);
  plate(battery,'Rounded end stop',endShape,8,blue,[0,27.5,34],'y',.42);
  for(const s of sides)disk(battery,'Strain relief',3.2,3.1,blue,[s*10,10.2,44.1],'z');

  const junctions=part(electronics,'Lever connectors','Two multiway connectors sit near the bottom of the main panel. Smaller orange levers sit beside the Kyber board.','View 5154, View 5160 · P10-A040');
  const caseClear=finish('Translucent nylon appearance',0xbdbdb7,.13,.32);
  function leverBlock(x,y,count,angle=0){
    const g=at(junctions,count+'-position lever block',[x,y,-11.5]);g.rotation.z=angle;
    rounded(g,'Nylon clamp housing',count*5.5+1.8,17,15,1.7,caseClear,origin,.33);
    for(let i=0;i<count;i++){
      const u=5.5*(i-(count-1)/2);
      rounded(g,'Orange release lever',4.8,10.3,4,1.1,orange,[u,2.25,8],.15);
      block(g,'Lever ridge',4.3,.5,.3,ceramic,[u,4,10.1]);
      block(g,'Contact window',3.2,3.3,.6,brass,[u,-5.1,7.46]);
      disk(g,'Conductor entry',1.7,.4,nut,[u,-8.56,0]);
    }
  }
  leverBlock(-67,692,5,-.033);leverBlock(67,692,5,.027);
  leverBlock(14,842,2,.045);leverBlock(11,823,2,.32);

  // Leads are illustrative centerlines. They depict what can be seen in the
  // service views without assigning a connector number, rail voltage or pinout.
  const rear=part(wiring,'Equipment bay wiring','The red and black shoe leads loop around the cross rail. A loose AUX lead descends between the posts. Colors reflect the visible insulation.',leadsPhoto);
  rear.rotation.y=pi;
  const servoLeads=part(wiring,'Shoulder and waist looms','The shoulder leads descend through the white deck. The waist harness gathers behind the short front links and drops past the base.',leadsPhoto);
  const aux=part(rear,'Speaker and audio leads','The speaker pair has red crimp collars. A free end is visible above the lower audio board in the November close-up.','View 5153–5154, View 5157, View 5159');
  for(const s of sides) {
    const xs=s*72;
    rounded(servoLeads,sideName(s)+' chest loom plug',10,8,8,.9,chip,[xs,1276,-36],.18);
    for(let i=-1;i<=1;i++){
      const x=xs+s*i*3.5;
      const path=[[x,1272,-36],[x-s*.6,1264,-36],
        [s*(66+4*i),1246,-36-i],[s*(46+3*i),1220,-38],[s*(30+2*i),1205,-49],
        [s*(22+2.5*i),1199+3*i,-59]];
      loom(servoLeads,sideName(s)+' shoulder lead '+(i+2),path,
        i===0?[cableBlack,cableRed,cableWhite]:[cableBrown,cableRed,cableAmber],[0,0,1.3],.61);
    }
    const waistReturn=[[s*53,1144,-45],[s*53,1142,-53],[s*51,1106,-69],
      [s*40,1062,-87],[s*33,1013,-86],[s*22,982-15*s,-78],
      [s*10,995-15*s,-75],[s*6,1050,-84],[s*12,1110,-81],
      [s*19,1159,-70],[s*19,1196,-60]];
    loom(servoLeads,sideName(s)+' lower waist lead',waistReturn,[cableBlack,cableRed,cableWhite],[1.52,0,0],.72);
    const upperReturn=[[s*16,1181,-31],[s*12,1172,-45],[s*6,1144,-66],
      [s*24,1112,-80],[s*39,1071,-87],[s*33,1048,-92],[s*15,1061,-91],
      [s*4,1116,-80],[s*9,1163,-62],[s*18,1193,-59]];
    loom(servoLeads,sideName(s)+' upper waist lead',upperReturn,[cableWhite,cableRed,cableBlack],[1.48,0,0],.7);
    const plug=at(servoLeads,sideName(s)+' waist extension',[s*36,1032,-87]);plug.rotation.z=-s*.13;
    for(const y of [-7,7])rounded(plug,'In-line plug',8,13.4,5,.9,chip,[0,y,0],.2);
    block(plug,'Latch',5,4,.9,nut,[0,0,-2.75]);
    const frontLead=[[s*50,1240,-10],[s*50,1226,12],[s*39,1212,39],[s*17,1207,46],
      [s*12,1225,43],[s*19,1242,29],[s*13,1263,7],[s*7,1278,-26],[s*7,1294,-26],
      [s*8,1322,-23],[s*15,1356,-19],[s*18,1386,-28]];
    loom(servoLeads,sideName(s)+' service loop',frontLead,[cableBrown,cableRed,cableAmber],[1.3,0,0],.62);
    rounded(servoLeads,'Service connector',7.5,13,5,1,chip,[s*50,1242,-10]).rotation.x=.83;
  }
  loom(servoLeads,'Neck board ribbon',[[0,1394,-39],[-17,1387,-48],[-26,1350,-52],[-18,1321,-49],
    [-3,1303,-29],[-1,1297,-26],[0,1290,-26],[0,1280,-26],[0,1269,-26],[5,1230,-31],[14,1213,-41],[20,1202,-59]],
    [cableBlack,cableRed,cableWhite],[1.36,0,0],.61);
  const mainRibbon=[[17,1194,60],[14,1178,79],[12,1124,85],[17,1074,84],[15,1047,81],
    [29,999,68],[45,941,61],[52,852,53],[56,728,49],[60,615,50],[62,543,49],[60,486,48]];
  loom(rear,'Four-color ribbon',mainRibbon,[cableRed,cableBlue,cableGreen,cableBlack],[1.55,0,0],.74);
  rounded(rear,'Small in-line PCB',9,14,2,.8,green,[17,1051,82]);
  for(const x of [15,19])for(const y of [1047,1051,1055])block(rear,'Jumper pads',1.2,2.2,.5,solder,[x,y,83.2]);
  rounded(rear,'Ribbon sleeve',8,29,5,1.1,chip,[60,479,48]);
  loom(rear,'Loose ribbon tail',[[60,466,48],[55,428,51],[42,380,59],[53,297,43],[69,221,27],
    [74,159,28],[71,121,31]],[cableAmber,cableBrown],[1.55,0,0],.68);
  hose(rear,'Gray signal return',[[62,466,48],[63,414,34],[76,353,26],[86,299,24],[67,236,23],[81,174,24],[107,150,23]],.79,nut);
  block(rear,'Loose signal plug',7,3.5,3.2,chip,[107,150,23]);
  loom(rear,'Upper extension',[
    [-16,1196,57],[-11,1185,79],[-18,1152,91],[-24,1096,94],[-30,1038,87],
    [-34,983,77],[-32,932,67],[-37,855,46],[-33,775,39],[-35,704,41],
    [-49,660,44],[-55,644,43],[-54,627,42]],[cableBlack,cableRed,cableWhite],[1.48,0,0],.69);
  const service=at(rear,'Free three-wire connector',[-54,627,42]);service.rotation.z=-.10;
  rounded(service,'Black plug body',8,13,4,.7,chip,origin,.17);
  loom(rear,'Regulator service loop',[
    [-14,751,2],[-6,749,10],[3,754,13],[6,746,17],[0,741,21],[-5,745,17],[1,749,15],[8,718,14],
    [12,706,22],[20,711,29],[34,747,39],[43,835,41],[48,950,52],[44,1011,65],
    [30,1095,76],[9,1153,72],[15,1197,59]],[cableBlack,cableRed,cableWhite],[1.35,0,0],.65);
  ring(rear,'Regulator cable ferrite',5.7,2,nut,[0,747,16],'z',22);
  rounded(rear,'Extension plug',8,17,5,1,chip,[44,985,59],.25).rotation.x=.19;
  loom(rear,'Kyber signal stub',[[-10,816,-1],[3,816,6],[23,809,12],[35,794,11],[37,773,7],
    [39,754,7]],[cableRed,cableWhite,cableBlack],[1.35,.28,0],.64);
  rounded(rear,'Unassigned signal plug',7.5,13,4,1,chip,[39,750,7],.2);
  hose(rear,'Battery shoe red lead',[[-10,592,72],[-11,567,84],[-30,541,89],[-65,547,86],[-88,577,62],
    [-91,617,45],[-87,664,17],[-76,683,-8]],2.22,cableRed);
  hose(rear,'Battery shoe black lead',[[10,592,72],[14,570,81],[42,557,80],[78,566,74],[94,594,53],
    [88,630,28],[79,665,10],[77,684,-8]],2.17,cableBlack);
  rounded(rear,'Battery lead fuse housing',10,35,10,1.9,chip,[-90,602,52],.45).rotation.x=-.42;
  hose(rear,'Regulator red lead',[[-62,756,-1],[-78,766,7],[-99,764,8],[-100,743,11],[-83,716,3],[-67,700,-8]],1.55,cableRed);
  hose(rear,'Regulator black lead',[[-60,741,-2],[-53,729,6],[-10,720,9],[32,717,2],[61,711,-4],[67,700,-8]],1.55,cableBlack);
  hose(rear,'Yellow terminal jumper',[[-34,794,-1],[-65,794,-3],[-89,774,-2],[-92,743,1],[-78,721,-2],[-72,700,-9]],.83,cableAmber);
  hose(rear,'Yellow controller jumper',[[0,803,-3],[6,806,-1],[11,815,-6]],.86,cableAmber);
  hose(rear,'Green jumper',[[14,835,-5],[25,824,-9],[43,811,-10],[55,802,-11]],.87,cableGreen);
  hose(rear,'Green terminal lead',[[60,789,-8],[55,753,-7],[49,728,-7],[56,700,-8]],.87,cableGreen);
  hose(rear,'Amplifier green lead',[[43,459,-3],[66,470,7],[88,513,19],[89,595,28],[79,647,18],[70,683,-9]],.85,cableGreen);
  hose(rear,'Amplifier white lead',[[43,455,-3],[53,460,4],[45,489,9],[25,527,14],[9,540,24],
    [-32,549,36],[-69,565,31],[-76,621,20],[-64,684,-7]],.88,cableWhite);
  for(const [j,[x,y,c]] of [[0,[-39,-40,cableWhite]],[1,[-26,-51,cableRed]]]){
    hose(aux,'Speaker connection '+(j+1),[[x-8.7,y+910.4,27],[x-15,y+898,27],[-64,858+j*2,25],
      [-78,862-j*2,20],[-91,854+j*4,16],[-105,840-j*2,13],[-103,776+j*4,16],
      [-104,701+j*5,18],[-96,650+j*5,25],[-85,598+j*4,35],
      [-75,543+j*3,35],[-53,524-j*4,30],[-36,534+j*4,13],
      j?[-24,523,-2]:[-7,541,1]],.9,c);
  }
  span(aux,'Unconnected copper tip',[-7,541,1],[-8,532,0],.43,brass,8);
  hose(aux,'Looped audio cable',[[0,416,-4],[0,393,2],[-9,343,5],[-7,280,19],
    [-22,201,9],[-15,155,12],[10,147,14],[23,169,15],[9,206,16],
    [-11,237,15],[-13,176,6],[6,86,15],[37,55,14],[81,76,11],
    [101,165,14],[105,315,20],[98,440,15],[94,576,31],[85,669,11],[64,776,-8]],1.15,cableBlack);

  // The brass hardware is visible at the left shoulder, next to the collar.
  // A pair of local paths follows the selected still. Neither strap commands
  // a joint. The lower branch through the slot is an inferred attachment.
  const strap=part(robot,'Shoulder strap and rings','The cords are laced around the neck. The crossed webbing and medal rest behind the collar. The older stills record a different arrangement.','View 5316–5318, View 5320, P10-A024');
  const goldLoop=finish('Polished brass loop',0xd8af57,.92,.21);
  const weave=finish('Black nylon webbing',0x212029,.04,.76);
  const cordMat=finish('Braided cord',0x29282d,.065,.62);
  const earlyWear=at(strap,'Early shoulder loop');earlyWear.visible=false;
  const ringNormal=new T.Vector3(0,.80,.60).normalize();
  function clasp(name,xyz,rad,dia) {
    const tor=ring(earlyWear,name,rad,dia/2,goldLoop,xyz,'z',72);
    tor.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),ringNormal);
  }
  clasp('Outer brass loop',[91,1498,57],20.2,3.8);
  clasp('Inner brass loop',[119,1490,57],18.3,3.3);
  // Woven return, extruded across the width so the edge is visible in profile.
  const loop=new T.Shape();
  loop.moveTo(.049,1.461);loop.lineTo(.049,1.488);loop.quadraticCurveTo(.049,1.507,.041,1.507);
  loop.quadraticCurveTo(.033,1.507,.033,1.495);loop.lineTo( .033,1.481);loop.lineTo(.035,1.481);
  loop.lineTo(.035,1.495);loop.quadraticCurveTo(.035,1.505,.041,1.505);
  loop.quadraticCurveTo(.047,1.505,.047,1.488);loop.lineTo(.047,1.461);loop.closePath();
  plate(earlyWear,'Folded shoulder web',loop,12.7,weave,[126.5,0,0],'x');
  const ferrule=at(earlyWear,'Keeper buckle',[120.15,1481,39]);
  block(ferrule,'Crosspiece',13.3,4,10.4,weave,[0,0,1.8]);
  for(const s of sides)block(ferrule,'Buckle cheek',1.55,6.5,15,nut,[s*7.5,0,.5]);
  block(earlyWear,'Webbing tail',12.7,24,2,weave,[120.15,1449,48]);
  const keeper=at(earlyWear,'Folded keeper',[91,1510.12,40.84]);
  keeper.rotation.x=-.927295;
  const band=new T.Shape();band.absarc(0,0,.005,0,2*pi,false);hole(band,0,0,3.52);
  plate(keeper,'Wrapped keeper',band,13,weave,[6.5,0,0],'x');
  for(let k=0;k<3;k++)ring(keeper,'Binding turns',5.84,.79,cordMat,[-4+k*3.25,0,0],'x',28);
  // The newer views show the medal resting over the single rear slot.
  // Retain the former front arrangement only for the older stills.
  const backWear=at(strap,'Back clasp and medal');
  const second=finish('Worn gilt relief',0xd7ad62,.83,.39);
  const stamped=finish('Stamped metal',0xce9f52,.79,.47);
  const satin=finish('Ribbed nylon',0x25242b,.06,.77);
  const tie=at(backWear,'Folded keeper',[58,1521.6,-41.8]);
  tie.rotation.x=.927295;
  plate(tie,'Wrapped keeper',band,17,weave,[8.5,0,0],'x');
  for(let k=0;k<4;k++)ring(tie,'Binding turns',5.84,.79,cordMat,[-5.8+k*3.5,0,0],'x',28);
  const rings=[[58,1509.48,-57.96,20.2],[58,1493.2,-85,19.1]];
  for(const [i,[x,y,z,r]] of rings.entries()){
     const loop=ring(backWear,i?'Inner brass loop':'Outer brass loop',r,1.72,goldLoop,[x,y,z],'z',64);
     loop.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(0,.8,-.6));
  }
  function bandRun(label,a,b,w){
    const mid=a.map((x,i)=>(x+b[i])/2),p=at(backWear,label,mid);
    const d=new T.Vector3(...b).sub(new T.Vector3(...a));
    p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());
    rounded(p,'Woven ribbon',w,d.length(),2.25,1.05,satin,origin,.19);
  }
  bandRun('Crossed web',[45,1520,-46],[68,1499,-69],10.7);
  bandRun('Crossed web',[72,1520,-47],[48,1499,-74],10.7);
  bandRun('Medal loop',[47,1501,-76],[47,1475,-100],11.2);
  bandRun('Medal loop',[69,1501,-76],[69,1475,-100],11.2);
  const medal=part(backWear,'Hanging medal','The two raised motifs and rim follow the visible side of the gold disc. Relief, rear face and attachment are approximate.','View 5316, 5317 and 5320',[58,1447,-108]);
  medal.rotation.set(.28,pi,-.135);
  disk(medal,'Gilt medal blank',34.5,4.1,stamped,origin,'z',96);
  ring(medal,'Rolled medal bead',33.25,1.18,second,[0,0,2.05],'z',96);
  ring(medal,'Medal inner border',30.2,.48,goldLoop,[0,0,2.05],'z',96);
  const relief=[
    [[-3,36],[4,36],[6,33],[4,24],[2,17],[0,9],[-1,2],[-5,-10],[-8,-18],[-13,-25],[-16,-37],[-21,-34],[-20,-25],[-17,-19],[-12,-12],[-9,-3],[-7,4],[-14,2],[-20,1],[-27,4],[-26,7],[-19,8],[-22,12],[-27,16],[-25,19],[-20,18],[-13,15],[-7,17],[-4,22]],
    [[-10,0],[-14,-8],[-19,-14],[-24,-15],[-29,-12],[-31,-8],[-26,-10],[-21,-9],[-20,-5],[-16,-4]],
    [[5,13],[11,16],[18,19],[20,25],[23,25],[25,18],[33,12],[32,9],[24,12],[16,13],[8,10],[4,6]],
    [[9,6],[15,9],[26,8],[29,6],[29,2],[25,1],[24,-9],[20,-12],[18,-7],[19,0],[14,0],[14,-6],[12,-11],[7,-14],[6,-9],[10,-6],[10,1],[7,2]]
  ];
  for(const path of relief)plate(medal,'Raised medal relief',outline(path.map(v=>v.map(t=>t*.858))),3.15,second,[0,0,2.05],'z',.68);

  // Both legs are laced around the black receiver, below the swivel.
  // The loops move with the receiver. Both ends at the medal stay put.
  ring(neck,'Neck lacing',16.6,2.5,cordMat,[0,1591.05,44],'y',60);
  ring(neck,'Neck lacing',16.6,2.5,cordMat,[0,1596.35,44],'y',60);
  const laces=[];
  let laceAngle=0;
  function strapMatch(turn=0,early=earlyWear.visible,lean=laceAngle) {
    if(laces.length&&early===earlyWear.visible&&lean===laceAngle)return;
    laceAngle=lean;
    earlyWear.visible=early;backWear.visible=!early;
    for(let i=0;i<2;i++){
      const b=early?new T.Vector3(87+8*i,1515.58,44.935):new T.Vector3(54+8*i,1527.06,-45.895);
      const path=early?(i?[[16,1596.35,34],[26,1587,25],[40,1577,21],[66,1555,24],[84,1539,33],[94,1527,45],[95,1521.18,49.135]]:
                     [[19,1591.05,46],[28,1581.8,43],[40,1569,41],[61,1547,44],[78,1532,51.8],[87,1521.18,49.135]]):
        (i?[[18,1591.05,35],[17.3,1591.1,27],[14.4,1591.5,19],[11.5,1591.8,13],[7,1591.2,7.5],[4.7,1588.1,2.2],[10,1582,-2],[21,1574,-6],[36,1564,-16],[50,1554,-30],[58.5,1544,-45],[62,1532.66,-50.095]]:[[19,1596.35,47],[31,1587,39],[37,1572,22],[42,1553,1],[46,1547,-26],[51,1539,-50],[54,1532.66,-50.095]]);
      // Blend only the slack span. Keep the tight bends moving rigidly
      // with the receiver while the shoulder rings remain fixed.
      for(let j=0;j<path.length;j++){
        const [x,y,z]=path[j],u=Math.min(1,Math.max(0,(y-1533)/48));
        const a=u*u*(3-2*u)*lean*pi/180,c=Math.cos(a),s=Math.sin(a);
        path[j]=[x,axis[1]+c*(y-axis[1])-s*(z-axis[2]),axis[2]+s*(y-axis[1])+c*(z-axis[2])];
      }
      path.push(b.toArray());
      const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...xyz(p))));
      const g=new T.TubeGeometry(curve,44,.00248,12,false);
      if(laces[i]){
        const prev=laces[i].geometry;laces[i].geometry=g;prev.dispose()
      }else{
        const cord=shape(strap,'Knotted cheek cord',g,cordMat);
        cord.userData.flexible=true;laces.push(cord);
      }
    }
  }
  strapMatch(0,false);
  // Amber leads draped over the front of the waist are particularly visible
  // in A032. Tied service loops replace the loose dress in the earlier stills.
  const loose=part(wiring,'Front service leads','Loose amber and brown leads cross the front aperture and fall past the two waist horns. Their paths are representative.','P10-A032, A035–A038');
  const dressed=part(wiring,'Tied service leads','The short service leads are tied over the shelf in these views. Photo match recalls that cable arrangement.','P10-A024, A026, A027');
  const jacket=finish('Dark cable jacket',0x291d19,.025,.54);
  const amberFlex=finish('Amber servo insulation',0xda712d,.015,.5);
  const redFlex=finish('Red servo insulation',0xa63120,.015,.53);
  const triple=[cableBrown,redFlex,amberFlex];
  const loosePaths=[
    [[74,1398,66],[80,1385,71],[81,1362,73],[79,1344,73],[74,1308,80],[50,1290,84],[-25,1272,84],[-32,1217,85],[-7,1181,86],[20,1148,83],[26,1115,88],[10,1086,92],[-19,1103,94],[-22,1125,90],[16,1169,87],[47,1205,80],[52,1254,66],[14,1282,59],[8,1289,39],[6,1285,-22]],
    [[-66,1305,65],[-58,1294,72],[-62,1270,77],[-65,1204,77],[-42,1173,74],[-14,1181,76],[-18,1262,68],[-3,1279,48],[-9,1283,5],[-15,1249,-29],[-6,1208,-46]],
    [[-78,1280,88],[-77,1267,87],[-81,1240,85],[-74,1202,84],[-36,1178,79],[-14,1176,81],[-6,1206,81],[-3,1250,69],[-26,1268,54],[-42,1280,28],[-48,1280,-13],[-64,1263,-33]],
    [[65,1279,67],[60,1271,72],[57,1234,89],[41,1211,89],[9,1201,89],[-27,1208,75],[-26,1251,61],[-12,1279,51],[36,1284,30],[41,1263,-4],[32,1211,-40]]
  ];
  for(const [i,path] of loosePaths.entries()){
    // Parallel front leads remain independent of the animated shoulder bundles.
    loom(loose,'Front return '+(i+1),path,i===0?triple:i===1?[redFlex,cableBrown]:i===2?[cableBrown,amberFlex]:[jacket,cableBrown,redFlex],
      i===0?[.96,.28,.42]:[.94,.43,.48],i===0?.65:.62);
  }
  for(const [i,p] of [[0,[73,1400,66]],[1,[-69,1308,64]],[2,[-78,1284,88]],[3,[66,1284,68]]]){
    const g=at(loose,'Servo extension '+(i+1),p);g.rotation.z=(i-1)*.14;
    rounded(g,'Extension socket',5.4,10,4,.6,cableBlack,origin,.12);
    for(const x of [-1.55,0,1.55])block(g,'Socket opening',1.1,.25,1.3,slot,[x,5,0]);
  }
  const lowerDrop=[[-86,1290,-65],[-85,1268,-74],[-91,1247,-88],[-130,1212,-96],[-136,1202,-89],[-135,1154,-58],[-116,1073,-61],[-89,1055,-67],[-57,1097,-74],[-35,1150,-72],[-24,1198,-60]];
  loom(loose,'Outside extension',lowerDrop,[jacket,redFlex,cableBrown],[1.21,0,0],.68);
  for(const y of [1195,1204])rounded(loose,'Extension join',6,9,5,.9,chip,[-136,y,-55],.16);
  const rearDrop=[[83,1286,-66],[86,1262,-69],[91,1241,-89],[132,1211,-98],[141,1158,-62],[134,1090,-70],[132,1019,-73],[115,1002,-77],[88,1022,-83],[83,1109,-82],[42,1192,-72],[20,1198,-60]];
  loom(loose,'Rear service return',rearDrop,[redFlex,cableBrown,jacket],[1.26,0,0],.7);
  for(let k=0;k<3;k++){
    const path=[[66-k*10-(k===1?6:0),1289,30],[60-k*13-(k===1?6:0),1260,42],[42-11*k,1220,48],[16-12*k,1208,52],[-10-k*9,1224,42],[-16-5*k,1266,26],[-8-7*k,1272,4],[-8-6*k,1242,-28],[-7-3*k,1212,-47]];
    hose(loose,'Center service loop',path,1.6,k===1?chip:jacket)
  }
  // Two separate loops and tight, pale bindings above the waist. With the
  // loose wiring removed, these positions are conspicuous in A024 and A027.
  const lasso=[[-55,1314,50],[-51,1308,64],[-37,1294,78],[-22,1288,83],
    [-9,1288,83],[0,1285,84],[1,1278,84],[-4,1274,85],[-12,1278,86],[-21,1283,86],
    [-35,1284,86],[-46,1278,86],[-52,1270,86],[-51,1264,86],[-46,1263,85],
    [-39,1267,84],[-29,1276,84],[-21,1286,82],[-32,1287,82],[-43,1283,82],[-51,1279,82]];
  loom(dressed,'Tied front lead',lasso,triple,[0,0,1.38],.69);
  const loopTwo=[[55,1314,50],[49,1311,65],[40,1302,74],[40,1284,78],
    [43,1274,82],[47,1254,84],[54,1245,84],[60,1248,84],[59,1259,84],
    [51,1267,84],[46,1275,84],[42,1292,84],[42,1305,84],[47,1310,84],
    [51,1307,84],[49,1293,84],[46,1283,84],[44,1276,80],[42,1284,75],[46,1303,69],[54,1310,65]];
  loom(dressed,'Tied left lead',loopTwo,triple,[0,0,1.3],.68);
  for(const [p,rz,r] of [[[-21,1285.4,84],.18,4.9],[[44,1275,82],-1.36,4.8]]){
    const tie=at(dressed,'Cable tie',p);tie.rotation.z=rz;
    for(const x of [-.73,.73])ring(tie,'Cable tie wrap',r,.73,pearl,[x,0,0],'x',24)
  }
  for(const [p,rz] of [[[-54.5,1276.2,82],-.94],[[55.5,1314,63],-.4]]){
    const cl=at(dressed,'Open servo coupler',p);cl.rotation.z=rz;
    rounded(cl,'Moulded socket',5.6,10.8,3.9,.6,chip,origin,.09);
    for(const x of [-1.6,0,1.6])block(cl,'Open contact',1,.22,1.3,slot,[x,-5.4,.05]);
  }
  // The paired leads loop back toward the rear face of the green drum.
  // Positions are inferred from A028/A035 and deliberately clear the arbor.
  // The red/white pair descends from the recessed socket behind the
  // arbor. Only the short visible segment is constrained to the drum.
  const wireStart=u=>new T.Vector3(-14,u,-29).applyQuaternion(recess.quaternion).add(new T.Vector3(...low)).toArray();
  const rearSense=[[-10.6,1426,-18.8],[-12,1426,-25],[-14,1423.4,-33.4],wireStart(5),wireStart(-.3),wireStart(-3.9),[-10,1403,-30],[6,1402,-37],[19,1400,-50],
    [22,1393,-64],[21,1374,-80],[19,1355,-93],[17,1333,-102],[15,1313,-105],[12,1303,-104]];
  ribbon(neck,'Paired neck leads',rearSense,[1,0,0],[cableWhite,redFlex],1.89,.75);
  const hang=[[52,1440,-46],[52,1416,-56],[47,1388,-64],[38,1356,-69],
    [24,1325,-76],[17,1302,-76],[19,1299,-59],[18,1304,-40],[9,1311,-30],[6,1289,-27],[1,1244,-28]];
  loom(dressed,'Rear shoulder bundle',hang,[jacket,redFlex,cableBrown],[1.9,0,0],.94);
  const tails=[[52,1440,-46],[52,1416,-56],[47,1388,-64],[38,1356,-69],
    [24,1325,-76],[9,1305,-77],[2,1291,-83],[-8,1262,-85],[-16,1247,-86],[-25,1250,-85],[-36,1272,-83],
    [-49,1280,-79],[-71,1277,-82],[-91,1281,-91],[-101,1298,-102],[-107,1332,-105]];
  loom(loose,'Rear return at apron',tails,[jacket,redFlex,amberFlex],[1.48,0,.16],.77);

  dressed.visible=false;
  const litEye=head.getObjectByName('Left dark eye well');
  if(litEye){
    litEye.material=litEye.material.clone();
    litEye.material.name='Workshop eye reflection';
  }
  function matchPose(pose,key) {
    strapMatch(0,!!key&&/^A0/.test(key));
    const tied=['A024','A025','A026','A027','A028'].includes(key);
    // The later workbench views have an extra front extension bundle.
    // In View 5320 the drum lead is visible and the loose extensions are absent.
    const study=['Waist','Cradle','SideLink','OtherLink'].includes(key)||/^chest-\d/.test(key||'')||key==='NeckDrive'||key==='Bracket'||key==='Lean'||key==='Axle'||key==='A020';
    dressed.visible=tied;loose.visible=!(tied||study);
    for(const o of [...servoLeads.children,...cargo.children]){
      if(o.name==='Service connector'||o.name.includes(' service loop · '))o.visible=!(tied||study);
      if(o.name.startsWith('Neck board ribbon · '))o.visible=!(study||tied);
    }
    if(litEye)litEye.material.emissive.setHex(key==='A032'?0x0036ba:0x000000);
  }

  const linkage=host.buildHeadInterior?.({head,neck,neckBracket,post,lowerDrive,shaft,part,at,shape,block,rounded,roundRect,disk,plate,ann,turned,bolt,hole,outline,print,finish,loom,hose,
    anod,slot,iron,brushed,nickel,nut,zinc,brass,chip,cableRed,cableAmber,cableBrown,cableBlue,cableWhite,cableGreen,orange,emerald,strapMatch});
  // Waist transforms are separate from the fixed floor, electronics bay and turntable.
  const cargo=at(robot,'Waist payload'),leadLoop=[],frames={roll:rollStage,pitch:plates,cargo};
  const V=v=>new T.Vector3(...xyz(v)),rx=new T.Vector3(1,0,0),rz=new T.Vector3(0,0,1);
  const about=(o,p,q,b=p)=>{
    o.quaternion.copy(q);o.position.copy(V(b)).sub(V(p).applyQuaternion(q));
  };
  const worldPitch=new T.Matrix4(),raisedPt=new T.Vector3(),pt=new T.Vector3(),homePt=new T.Vector3();
  const registerLead=(m,low,upper)=>{
    const pos=m.geometry.attributes.position;
    const parentWorld=m.matrixWorld.clone();
    leadLoop.push({m,pos,base:pos.array.slice(),low,upper,parentWorld,toLocal:parentWorld.clone().invert()});
    m.frustumCulled=false;
  };
  function mountWaist(){
    const fixed=new Set([frame,electronics,wiring,waist,cargo]);
    for(const o of [...robot.children])if(!fixed.has(o))cargo.add(o);
    // The Maestro and the dressed upper leads move with the shelf. Cables
    // crossing a hinge flex between fixed, rolling and pitching attachments.
    robot.updateMatrixWorld(true);
    for(const o of [maestro,loose,dressed])cargo.add(o);
    for(const o of [...servoLeads.children]){
      if(/ (upper|lower) waist lead/.test(o.name)){
        registerLead(o,true,true);
      }else if(!o.name.endsWith('waist extension'))cargo.add(o);
    }
    for(const o of rear.children)if(/^(Four-color ribbon|Upper extension|Regulator service loop) · /.test(o.name))registerLead(o,false,true);
    robot.updateMatrixWorld(true);
    moveWaist(0,0);
  }
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  let lastPitch=NaN,lastRoll=NaN;
  function deform(){
    for(const rec of leadLoop){
      const {m,pos,base,low,parentWorld,toLocal}=rec;
      const count=pos.count,n=m.geometry.parameters.radialSegments+1;
      for(let i=0;i<count;i++){
        homePt.fromArray(base,i*3).applyMatrix4(parentWorld);
        const t=Math.floor(i/n)/(count/n-1),y=homePt.y;
        // First end is at the housing, the return end at the controller.
        const f=low?smooth((t-.42)/.38):1;
        const w=low?smooth((y-1.055)/.072):smooth((y-1.075)/.098);
        pt.copy(homePt).applyMatrix4(rollStage.matrix);
        if(f>0)pt.lerp(raisedPt.copy(homePt).applyMatrix4(worldPitch),f);
        pt.lerp(homePt,1-w).applyMatrix4(toLocal);
        pos.setXYZ(i,pt.x,pt.y,pt.z);
      }
      pos.needsUpdate=true;
    }
  }
  function moveWaist(pitch,roll,observed=null){
    const r=pi/180,ends=K.waistPose(pitch,roll,observed);
    about(rollStage,spec.roll,new T.Quaternion().setFromAxisAngle(rz,roll*r));
    about(plates,spec.pitch,new T.Quaternion().setFromAxisAngle(rx,pitch*r));
    plates.updateMatrix();rollStage.updateMatrix();
    worldPitch.multiplyMatrices(rollStage.matrix,plates.matrix);
    worldPitch.decompose(cargo.position,cargo.quaternion,cargo.scale);
    for(const [id,e] of Object.entries(ends)){
      const a=K.stages[id];
      about(cranks[id],a.shaft,new T.Quaternion().setFromAxisAngle(new T.Vector3(...a.axis),e.angle));
      const old=V(a.anchor).sub(V(a.pin)).normalize(),now=V(e.eye).sub(V(e.tip)).normalize();
      about(links[id],a.pin,new T.Quaternion().setFromUnitVectors(old,now),e.tip);
    }
    if(Math.abs(pitch-lastPitch)+Math.abs(roll-lastRoll)>1e-5||!Number.isFinite(lastPitch)){
      deform();lastPitch=pitch;lastRoll=roll;
    }
    waistModel.state={pitch,roll,ends};
    return ends;
  }
  const waistModel={mount:mountWaist,move:moveWaist,frames,spec,links,cranks,swivel,cradle,ties,plates,leadLoop,
    stages:K.stages,roots:[rollStage,cargo,plates,cradle,ties,...Object.values(cranks),...Object.values(links)]};

  return {waistModel,head,linkage,strap,matchPose,torso,frame,waist,shelf,neck,sleeve,saddle,leanDrive,leanMount,leanRotor,electronics,wiring,speaker,controller,maestro,amplifier,battery};
};
})(window);
