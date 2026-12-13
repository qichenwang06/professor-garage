/*
 * The Professor / workshop. All dimensions are scenic estimates in metres.
 * Uses the viewer's bundled THREE r128. No requests, image files or extra scripts.
 * For the photographs and which details are inferred, see docs/field-notes.html.
 */
(function () {
  'use strict';

  window.buildGarage = function buildGarage(T, scene) {
    const PI = Math.PI, TAU = PI * 2, half = PI / 2;
    const bounds = {left:-4.05, right:1.60, back:-1.04, front:4.65, bottom:0, top:2.78};
    // Shelf, lights and bench share their offsets so fixtures stay seated.
    // Camera fits are a compromise across A024, A032, A035–38, not survey data.
    const rise=.228, benchRise=.056, battenZ=.096;
    const stripCenters = [1.08,1.38].map(x=>[x,1.91+rise,-.32+battenZ]);
    const root = new T.Group(), groups = {};
    root.name = 'Garage workshop';
    scene.add(root);

    // A deterministic finish, including tool placement, on every load.
    let seed = 0x42514171;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const range = (a,b) => a + random()*(b-a);
    const pick = a => a[Math.floor(random()*a.length)];
    const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
    function canvas(w,h,fill) {
      const can = document.createElement('canvas');
      can.width=w; can.height=h;
      const g = can.getContext('2d');
      if (fill) { g.fillStyle=fill; g.fillRect(0,0,w,h); }
      return g;
    }
    function map(g, repeat=false) {
      const tex = new T.CanvasTexture(g.canvas);
      tex.encoding = T.sRGBEncoding;
      if (repeat) tex.wrapS=tex.wrapT=T.RepeatWrapping;
      tex.anisotropy=4;
      return tex;
    }
    function line(g,x,y,u,v,color,width=1) {
      g.beginPath(); g.moveTo(x,y); g.lineTo(u,v); g.lineWidth=width;
      g.strokeStyle=color; g.stroke();
    }
    function spot(g,x,y,rx,ry,color,angle=0) {
      g.save(); g.translate(x,y); g.rotate(angle); g.scale(rx,ry);
      const grad=g.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,color); grad.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=grad; g.fillRect(-1,-1,2,2); g.restore();
    }
    function print(g,text,x,y,size,color='#fff',font='Arial',max=1e4) {
      g.font='bold '+size+'px '+font; g.fillStyle=color; g.textAlign='left';
      g.fillText(text,x,y,max);
    }
    // Add layers of smooth mottling and finer grain. Wrapping the one-pixel
    // border before filtering avoids a visible seam across repeats.
    function noise(g,nx,ny,opacity,mode='soft-light') {
      const src=canvas(nx+2,ny+2), data=src.createImageData(nx+2,ny+2), a=data.data;
      const stride=(nx+2)*4;
      for (let y=1;y<=ny;y++) {
        const row=y*stride;
        for (let x=1;x<=nx;x++) {
          const i=row+x*4;
          a[i]=a[i+1]=a[i+2]=random()*255; a[i+3]=255;
        }
        a.copyWithin(row,row+nx*4,row+nx*4+4);
        a.copyWithin(row+(nx+1)*4,row+4,row+8);
      }
      a.copyWithin(0,stride*ny,stride*(ny+1)); a.copyWithin(stride*(ny+1),stride,2*stride);
      src.putImageData(data,0,0);
      g.save(); g.globalAlpha=opacity; g.globalCompositeOperation=mode;
      const sx=g.canvas.width/nx, sy=g.canvas.height/ny;
      g.drawImage(src.canvas,-sx,-sy,sx*(nx+2),sy*(ny+2)); g.restore();
    }
    function finish(g,octaves) {
      for (const [w,h,opacity] of octaves) noise(g,w,h,opacity);
      return map(g,true);
    }

    function cement() {
      const g=canvas(1024,1024,'#b9b3aa');
      for (let k=0;k<120;k++) {
        const x=range(60,950),y=range(60,950),r=range(8,80);
        spot(g,x,y,r,range(.1,1)*r,pick(['#55442c21','#665a5022','#eeeade30']),range(0,PI));
      }
      // Light arc-shaped trowel marks, wheel rubs and mineral spall.
      for (let i=0;i<27;i++) {
        const x=range(220,804),y=range(220,804),r=range(48,190),a=range(0,TAU);
        for (let j=0;j<9;j++) {
          g.beginPath(); g.arc(x,y,r+j*1.2,a+range(-.12,.12),a+range(.4,1.5));
          g.strokeStyle=pick(['#3b332b0e','#fef4dc12']); g.lineWidth=range(.2,2.1); g.stroke();
        }
      }
      for (let i=0;i<14500;i++) {
        const x=random()*1024,y=random()*1024,s=Math.pow(random(),5)*1.75+.34;
        g.fillStyle=pick(['#443e362e','#26252528','#fff6d939','#ffffff49']);
        g.fillRect(x,y,s,s*.74);
      }
      for (let i=0;i<170;i++) {
        const x=range(25,999), y=range(25,999), l=range(1,19), a=range(0,TAU);
        line(g,x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,'#423b3041',range(.45,1.65));
      }
      return finish(g,[[9,9,.15],[24,24,.13],[73,73,.12],[240,240,.115],[1024,1024,.19]]);
    }
    function drywall() {
      const g=canvas(2048,1024,'#cabcaa');
      function compound(x,y,w,h,a) {
        g.save(); g.translate(x,y); g.rotate(a);
        for (let k=0;k<7;k++) {
          g.beginPath(); g.moveTo(-w/2,-h/2);
          const n=Math.max(4,Math.round(w/16));
          for(let i=1;i<=n;i++) g.lineTo(w*(i/n-.5),-h*range(.32,.59));
          for(let i=n;i>=0;i--) g.lineTo(w*(i/n-.5),h*range(.34,.59));
          g.closePath(); g.fillStyle='#f4f1ea38'; g.fill();
          g.translate(0,h*range(-.05,.05));
          if(w<100) {g.scale(range(.84,1.08),range(.8,1.08));g.rotate(range(-.13,.13));}
        }
        g.restore();
      }
      // Horizontal drywall seam and a few unfinished joint patches.
      compound(1024,436,2080,54,0);
      line(g,0,437,2048,437,'#a48e792d',2);
      line(g,0,439,2048,439,'#fff9eb99');
      for (const x of [130,620,1882]) {
        compound(x,512,2430,47,.002+half);
        for (let i=0;i<14;i++) compound(x+range(-8,8),65+i*71,range(28,57),range(15,34),range(-.4,.4));
      }
      for(let i=0;i<29;i++) {
        const x=range(10,2038), y=range(14,1010);
        const w=range(15,46),h=range(12,30);
        g.save();g.translate(x,y);g.rotate(range(-1.2,1.3));
        for(let j=0;j<5;j++) {
          g.fillStyle='#f4f1ea38';g.beginPath();
          g.ellipse(range(-3,3),range(-2,2),w*.56,h*.59,range(-.15,.15),0,TAU);g.fill();
        }
        g.restore();
      }
      for (let i=0;i<20;i++) {
        const x=range(0,2048), y=range(40,985);
        spot(g,x,y,15,4,'#483c2b29',range(0,TAU));
        line(g,x,y,x+range(-2,5),y+range(-6,7),'#4d45384b',1.5);
      }
      for(let j=0;j<47;j++)line(g,1203+j*4,429,1205+j*4,429,'#92887850',(j%4)+1);
      for(let i=0;i<9;i++) {
        const x=1774+(i%2)*27,y=375+Math.floor(i/2)*56;
        spot(g,x,y,4,5,'#fdf8ed'); spot(g,x,y-.3,1.8,2.4,'#221c16de');
      }
      return finish(g,[[25,12,.045],[240,120,.03],[1024,512,.072]]);
    }
    function pine() {
      const g=canvas(512,256,'#dcac79');
      for(let i=0;i<260;i++) {
        const y=random()*256,o=range(0,.2);
        g.beginPath(); g.moveTo(0,y);
        g.bezierCurveTo(150,y+range(-9,9),390,y+range(-10,10),512,y);
        g.strokeStyle=random()<.53?'rgba(69,28,14,'+o+')':'rgba(255,236,205,'+o+')';
        g.lineWidth=range(.3,1.8);g.stroke();
      }
      for(const [x,y] of [[93,54],[384,182]]) {
        spot(g,x,y,40,8,'#62371e93');
        for(let i=0;i<10;i++) {
          g.beginPath();g.ellipse(x,y,6+i*3,2+i,.03,0,TAU);
          g.strokeStyle='#8143224d';g.lineWidth=.8;g.stroke();
        }
      }
      return finish(g,[[8,64,.15],[120,256,.09],[512,256,.11]]);
    }
    function laminate() {
      const g=canvas(1024,512,'#247461');
      for(let i=0;i<440;i++) {
        const x=range(0,1024), y=range(5,500), a=range(-PI,PI), l=range(4,115);
        line(g,x,y,x+l*Math.cos(a),y+l*Math.sin(a),pick(['#13252424','#e3dfc11f','#97e5c51b']),range(.25,1.13));
      }
      for(let i=0;i<25;i++) spot(g,range(0,1024),range(0,512),range(10,100),range(6,32),'#ecf3e710',range(0,TAU));
      return finish(g,[[20,10,.1],[350,160,.075],[1024,512,.1]]);
    }
    function perforatedBoard() {
      const g=canvas(2048,1024,'#eeeae4');
      // 56 by 46 one-inch centres. Slight bevel and occlusion inside each bore.
      const dx=2048/56,dy=1024/46;
      g.save();g.scale(dx,dy);
      for(let i=.5;i<56;i++) for(let j=.5;j<46;j++) {
        for(const [h,r,c] of [[.015,.141,'#fffdfb'],[-.008,.133,'#b3aca7'],[0,.112,'#6e665e'],[.024,.085,'#3f3933']]) {
          g.beginPath();g.arc(i,j+h,r,0,TAU);g.fillStyle=c;g.fill();
        }
      }
      g.restore();
      return finish(g,[[24,12,.035],[512,256,.045]]);
    }
    function fabric() {
      const g=canvas(128,128,'#baaa96');
      for(let i=0;i<16;i++) for(let j=0;j<16;j++) {
        const x=i*8,y=j*8;
        g.fillStyle='#866f55';g.fillRect(x+1,y+2,4,4);
        g.fillStyle=(i+j)%2?'#e7d5bf':'#b69c7e';g.fillRect(x+4,y,2,7);
        g.fillStyle='#d1bca2';g.fillRect(x,y,7,2);
      }
      return finish(g,[[128,128,.29]]);
    }
    // Printed details share an atlas to keep their GPU cost independent of quantity.
    function decals() {
      const g=canvas(1024,1024,'#f1eedf');
      const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
      rect(0,0,1024,60,'#1468a1');rect(0,0,1024,5,'#339cd2');rect(0,54,1024,6,'#103e62');
      rect(38,10,83,40,'#e6e5db');rect(48,22,20,13,'#b62f32');rect(80,22,21,13,'#527cbe');
      for(let x=136;x<348;x+=54) {
        rect(x,10,46,40,'#e4e5de');line(g,x+9,41,x+35,17,'#493f39',4);line(g,x+7,41,x+19,29,'#cb432d',7);
      }
      print(g,'18”  MAGNETIC TOOL HOLDER',456,42,36);
      rect(0,64,512,256,'#dfd9c7');rect(10,74,490,235,'#fcf8e9');
      for(let y=87;y<128;y+=10){rect(21,y,range(38,211),5,'#505457');rect(328,y,range(65,142),4,'#4b4d58');}
      line(g,24,142,482,142,'#343433',5);
      for(let x=28;x<348;x+=7)rect(x,161,range(1,6),98,'#292821');
      for(let y=174;y<=253;y+=15)rect(370,y,range(50,115),5,'#4a4b48');
      for(let i=34;i<344;i+=9)rect(i,271,range(2,7),9,'#63635a');
      rect(520,64,504,256,'#1b2022');rect(538,84,468,104,'#eab32b');
      for(let j=0;j<4;j++)rect(560,95+j*17,range(190,415),11,'#2a2824');
      for(let y=209;y<301;y+=11)rect(547,y,range(135,295),4,'#bbbdb5');
      rect(865,223,120,43,'#434343');rect(879,240,68,8,'#6ff7a3');
      // Red packing crates are seen through the wire grid. A scuffed set
      // of folded seams and tiny tape patches avoids fictitious branding.
      rect(0,330,1024,188,'#bc292a');
      for(let i=0;i<4;i++) {
        const x=5+254*i;
        rect(x,336,248,173,i%2?'#b82028':'#a91b24');
        rect(x,339,241,5,'#df6b56');rect(x,350,2,139,'#702325');
        rect(x+7,376,228,3,'#6e1d24');rect(x+7,416,228,5,'#d9494c');
        rect(x+8,455,82,42,'#e7d2bf');
        for(let j=0;j<21;j++)rect(x+17+j*3,461,range(.7,2.3),24,'#653938');
        for(let j=0;j<7;j++)rect(x+101,454+j*6,range(34,112),3,'#d5b7aa');
        for(let j=0;j<6;j++)rect(x+14,352+j*3,range(16,60),1.8,'#e5c3b5');
        rect(x+185,336,25,82,'#f6d4ab30');rect(x+217,382,7,113,'#ffffff2a');
      }
      for(let i=0;i<170;i++){
        const x=range(12,1011),y=range(341,509);
        line(g,x,y,x+range(-14,12),y+range(-6,5),'#ffd7b345',range(.4,1.9));
      }
      rect(0,532,1024,492,'#8b8f93');
      for(let i=0;i<6;i++) {
        let x=8;
        for(let j=0;j<15 && x<980;j++) {
          const width=i===5 && j===4?364:(j===0&&i>0?83:64);
          rect(x,540+i*79,width-5,72,'#272933');
          if(width<90) rect(x+width*.4,569+i*79,10,7,'#aeb3b1');
          x+=width;
        }
      }
      return map(g);
    }
    // A light editor-like display drawn from scratch. No captured text,
    // documents, logos or screen pixels are used, including at full zoom.
    function workScreen() {
      const g=canvas(768,480,'#343844'),previous=seed;
      const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      rect(0,0,768,14,'#c3c6cc');rect(12,41,740,393,'#dde2e3');
      rect(13,57,739,35,'#f6f3ed');rect(13,94,122,334,'#d8d7d2');
      rect(139,96,580,339,'#faf8f3');rect(721,96,28,333,'#e6e5df');
      rect(161,248,549,13,'#d8e4ef');rect(28,187,107,15,'#a6bdd3');
      rect(590,65,123,16,'#d3d8db');rect(614,109,124,136,'#cccfd1');
      rect(616,111,119,130,'#edece7');rect(617,112,116,12,'#aeb9c8');
      for(let j=0;j<6;j++)rect(18+j*31,21,28,13,['#6e7e91','#525565'][j%2]);
      for(let j=0;j<16;j++)rect(20+j*24,65,14,13,['#a89773','#709a92','#8394a6','#c7b494'][j%4]);
      for(let j=0;j<22;j++){
        rect(151,104+j*14,10,3,'#a7a9a9');
        const y=103+j*14;
        if(j<13){
          rect(29+j%3*8,y,7,7,j%3?'#879bb2':'#ccac61');
          rect(39+j%3*8,y,range(17,66),5,'#70787c');
        }
        let x=182+(j%7)*14;
        if(j===9||j===16)continue;
        for(let k=0;k<(j%7)+2;k++){
          const n=range(7,49);
          rect(x,y,n,4,pick(['#445969','#a44d64','#506798','#567869','#454646']));
          x+=n+6;
        }
      }
      for(let j=0;j<10;j++)rect(628,132+j*10,range(23,93),4,'#7f8184');
      rect(115,447,551,27,'#a2a4a9');
      for(let i=0;i<23;i++)rect(120+i*23,451,17,17,pick(['#7dbfc9','#cfbea0','#b57c66','#636988']));
      seed=previous;
      return map(g);
    }
    const shadowTexture=canvas(256,128);
    spot(shadowTexture,64,64,64,64,'#000000eb');
    // A second soft rectangular footprint for flat items, shelf edges and feet.
    for(let j=0;j<32;j++) {
      shadowTexture.fillStyle='rgba(0,0,0,'+(.037*Math.sin((j+1)*PI/33))+')';
      shadowTexture.fillRect(128+j,j,128-2*j,128-2*j);
    }
    const ambientMap=map(shadowTexture);
    const concreteMap=cement();
    const standard=(roughness,metalness,opts={})=>new T.MeshStandardMaterial({
      vertexColors:true,roughness,metalness,envMapIntensity:.48,...opts
    });
    const painted=standard(.52,.12), rubber=standard(.77,.015), metal=standard(.34,.82);
    const satin=standard(.51,.61), matte=standard(.88,.008), polished=standard(.21,.49);
    const timber=standard(.68,0,{map:pine()});
    const fabricMat=standard(.94,0,{map:fabric()});
    const plaster=standard(.92,0,{map:drywall()});
    const perforated=standard(.7,0,{map:perforatedBoard()});
    const surface=standard(.671,.015,{map:laminate()});
    const slab=standard(.84,0,{map:concreteMap,bumpMap:concreteMap,bumpScale:.014});
    const printMat=standard(.58,.025,{map:decals()});
    const diffuse=standard(.81,.01,{emissive:0xfff8ed,emissiveIntensity:3.3});
    const glazing=standard(.24,.04,{emissive:0xbdd1e3,emissiveIntensity:.7});
    const indicator=standard(.25,.12,{emissive:0x2ad790,emissiveIntensity:1.3});
    // Paper fibres, scored edges and rubbed corners on the loaded rack.
    function kraft() {
      const g=canvas(512,512,'#e7e2da'),previous=seed;
      for(let j=0;j<164;j++){
        const y=j*3.15;
        line(g,0,y,512,y+range(-.21,.21),j%2?'#fff5cd12':'#a8875a0e',1.1);
      }
      for(let i=0;i<68;i++) {
        const x=range(4,508),y=range(2,512);
        line(g,x,y,x+range(-17,53),y+range(-4,6),'#b6a58235',range(1,3));
      }
      for(let q=0;q<4;q++){
        const x=range(40,470);
        line(g,1,0,1,512,'#baa68494',4);
        line(g,4,0,4,512,'#fff8e793',3);
        line(g,x-16,0,x,26,'#72574350',2);
        line(g,x-14,1,x+1,24,'#fff2ce80',2);
        spot(g,.5,range(20,490),57,15,'#98755563',range(-.5,.5));
        g.translate(512,0);g.rotate(half);
      }
      const tex=finish(g,[[17,17,.093],[106,106,.051],[512,512,.13]]);
      seed=previous;return tex;
    }
    const boardMap=kraft();
    const cardboard=standard(.89,.01,{map:boardMap,bumpMap:boardMap,bumpScale:.002});
    const lcd=workScreen();
    const display=standard(.45,.07,{map:lcd,emissive:0xf1f4ff,emissiveMap:lcd,emissiveIntensity:.21});
    const blueGlass=standard(.39,.02,{emissive:0x205ad7,emissiveIntensity:.78});
    const bloomTexture=canvas(128,32);
    for(let j=1;j<31;j++) {
      const a=Math.exp(-((j-16)*(j-16))/52);
      bloomTexture.fillStyle='rgba(188,213,255,'+(.229*a)+')';
      bloomTexture.fillRect(0,j,128,1);
    }
    const glow=map(bloomTexture);
    const halo=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,side:T.DoubleSide,
      blending:T.AdditiveBlending,toneMapped:false,fog:false,opacity:.65});
    const ao = new T.MeshBasicMaterial({map:ambientMap,transparent:true,depthWrite:false,
      opacity:.47,toneMapped:false,fog:false});
    // One indexed mesh per surface type in each removable area. All little parts
    // are transformed once here, so no per-part scene graph traversal is needed.
    const v=(x,y,z)=>new T.Vector3(x,y,z);
    const cube=new T.BoxGeometry(1,1,1), plane=new T.PlaneGeometry(1,1);
    const pos=v(), nrm=v(), mat3=new T.Matrix3(), world=new T.Matrix4();
    const shapes=new Map(), colors=new Map();
    const white=0xffffff, ink=0x212327, coal=0x16191c, steel=0xb8baba, grey=0x7a8081;
    let frame=new T.Matrix4(), current, batches, cast;
    function cached(key,make) {
      if(!shapes.has(key)) shapes.set(key,make());
      return shapes.get(key);
    }
    function tint(key) {
      if(!colors.has(key)) colors.set(key,new T.Color(key).convertSRGBToLinear());
      return colors.get(key);
    }
    function local(x,y,z,rx,ry,rz,fn) {
      const previous=frame;
      frame=frame.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z));
      fn();frame=previous;
    }
    function flush() {
      if(!batches) return;
      batches.forEach((b,material)=>{
        const geometry=new T.BufferGeometry();
        for(const [name,data,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.t,2],['color',b.c,3]])
          geometry.setAttribute(name,new T.Float32BufferAttribute(data,size));
        geometry.setIndex(b.i);
        geometry.computeBoundingSphere();
        const mesh=new T.Mesh(geometry,material);
        mesh.name=current.name+' · '+(material.name||'finish');
        mesh.castShadow=cast && !material.transparent && material!==diffuse && material!==glazing && material!==printMat;
        mesh.receiveShadow=!material.transparent&&material!==diffuse&&material!==glazing;
        current.add(mesh);
      });
      batches.clear();
    }
    for(const [name,m] of Object.entries({painted,rubber,metal,satin,matte,polished,timber,fabricMat,plaster,
      perforated,surface,slab,printMat,diffuse,glazing,indicator,ao,display,blueGlass,halo,cardboard})) m.name=name;
    function zone(key,name,casts=true) {
      flush(); current=groups[key]=new T.Group();current.name=name;root.add(current);
      cast=casts; batches=new Map();frame.identity();
    }
    function shape(geo,material,color,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0,uv=null,orient=null) {
      if(!batches.has(material)) batches.set(material,{p:[],n:[],t:[],c:[],i:[]});
      const b=batches.get(material), offset=b.p.length/3, c=tint(color);
      if(orient) world.makeRotationFromQuaternion(orient);
      else world.makeRotationFromEuler(new T.Euler(rx,ry,rz));
      world.scale(v(w,h,d));world.setPosition(x,y,z);world.premultiply(frame);
      mat3.getNormalMatrix(world);
      const {position:p,normal:n,uv:t}=geo.attributes;
      const [u0,v0,du,dv]=uv||[0,0,1,1];
      for(let i=0;i<p.count;i++) {
        pos.fromBufferAttribute(p,i).applyMatrix4(world);
        nrm.fromBufferAttribute(n,i).applyNormalMatrix(mat3);
        b.p.push(pos.x,pos.y,pos.z);b.n.push(nrm.x,nrm.y,nrm.z);
        b.t.push(u0+(t?t.getX(i):0)*du,v0+(t?t.getY(i):0)*dv);
        // Soft ambient occlusion for inside corners and underneath the bench.
        const wall=Math.min(pos.x+4.05,1.60-pos.x,pos.z+1.04,4.65-pos.z);
        let f=1;
        if(!material.transparent&&material!==diffuse&&material!==glazing&&material!==slab) {
          if(material!==plaster && material!==perforated)
            f*=.72+.28*clamp(wall/.21);
          f*=.59+.41*clamp(pos.y/.24);
          if(pos.y<.8+benchRise && pos.z<.81 && pos.x>.93) f*=.48;
          if(pos.y>.85+benchRise && pos.y<1.02+benchRise && pos.z<.81 && pos.x>.93)
            f*=.74+.26*clamp((pos.y-.865-benchRise)/.055);
          if(pos.y>2.015+rise && pos.z<.38 && pos.x>-1.12) f*=.82;
          if(current===groups.storage && pos.y<1.604) {
            // Interior shelf bounce darkens toward the back of each tier.
            f*=.56+.42*clamp((2.31-pos.z)/.485);
            const y=pos.y;
            const gap=Math.min(Math.abs(y-.416),Math.abs(y-.813),Math.abs(y-1.195),Math.abs(y-1.604));
            f*=.69+.31*clamp(gap/.113);
          }
          f*=.915+.085*nrm.y;
        }
        b.c.push(c.r*f,c.g*f,c.b*f);
      }
      if(geo.index) for(const index of geo.index.array) b.i.push(offset+index);
      else for(let i=0;i<p.count;i++) b.i.push(offset+i);
    }
    function box(m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,uv=null) {
      shape(cube,m,c,x,y,z,w,h,d,rx,ry,rz,uv);
    }
    function face(m,c,x,y,z,w,h,rx=0,ry=0,rz=0,uv=null) {
      shape(plane,m,c,x,y,z,w,h,1,rx,ry,rz,uv);
    }
    function shade(x,y,z,w,h,rx=-half,ry=0,rz=0) {face(ao,white,x,y,z,w,h,rx,ry,rz,[.002,.004,.496,.992]);}
    function contact(x,y,z,w,h,rx=-half,ry=0,rz=0) {
      face(ao,white,x,y,z,w,h,rx,ry,rz,[.502,.004,.496,.992]);
    }
    function label(x,y,z,w,h,row,rx=0,ry=0,rz=0) {
      const [i,j,s,t]=[[3,1,1018,57],[4,68,504,248],[526,68,492,248],[5,335,1014,178],[4,535,1016,485]][row];
      face(printMat,white,x,y,z,w,h,rx,ry,rz,[i/1024,(1024-j-t)/1024,s/1024,t/1024]);
    }
    // Rounded edges catch the strip reflections. Corners are projected onto a
    // smaller sphere, with the flat parts of the six faces left unsegmented.
    function soft(m,c,x,y,z,w,h,d,r,rx=0,ry=0,rz=0,uv=null,segments=3) {
      r=Math.min(r,w*.496,h*.496,d*.496);
      const g=cached('rounded'+[w,h,d,r,segments],()=>{
        const q=new T.BoxGeometry(1,1,1,segments,segments,segments);
        const {position:p,normal:n,uv:t}=q.attributes;
        const dim=[w,h,d], ax=v(), center=v();
        for(let i=0;i<p.count;i++) {
          ax.fromBufferAttribute(p,i);
          for(let j=0;j<3;j++) {
            const a=ax.getComponent(j),s=Math.sign(a);
            center.setComponent(j,(dim[j]*.5-r)*s);
            ax.setComponent(j,s*clamp((Math.abs(a)*segments-.5)/((segments-1)*.5)));
          }
          ax.normalize();n.setXYZ(i,ax.x,ax.y,ax.z);
          center.addScaledVector(ax,r);
          p.setXYZ(i,center.x,center.y,center.z);
          const axis=Math.floor(i/((segments+1)**2*2));
          const u=axis===0?center.z/d:center.x/w;
          const b=axis===1?center.z/d:center.y/h;
          t.setXY(i,u+.5,b+.5);
        }
        return q;
      });
      shape(g,m,c,x,y,z,1,1,1,rx,ry,rz,uv);
    }
    function drum(m,c,x,y,z,r,l,rx=0,ry=0,rz=0,n=16,top=1) {
      shape(cached('drum'+[n,top],()=>new T.CylinderGeometry(top,1,1,n)),m,c,x,y,z,r,l,r,rx,ry,rz);
    }
    function ball(m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=14) {
      shape(cached('ball'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.68))),m,c,x,y,z,w,h,d,rx,ry,rz);
    }
    function ring(m,c,x,y,z,r,t,rx=0,ry=0,rz=0,n=24) {
      shape(cached('ring'+[r,t,n],()=>new T.TorusGeometry(r,t,6,n)),m,c,x,y,z,1,1,1,rx,ry,rz);
    }
    function rod(m,c,a,b,r,n=8) {
      const from=v(...a),to=v(...b),mid=from.clone().lerp(to,.5),axis=to.sub(from),length=axis.length();
      if(length<1e-7) return;
      shape(cached('drum'+[n,1],()=>new T.CylinderGeometry(1,1,1,n)),m,c,mid.x,mid.y,mid.z,r,length,r,0,0,0,null,
        new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()));
    }
    function tube(m,c,path,r,segments=0,sides=6) {
      const curve=new T.CatmullRomCurve3(path.map(a=>v(...a)));
      shape(new T.TubeGeometry(curve,segments||path.length*3,r,sides,false),m,c);
    }
    function screw(x,y,z,r=.004) {
      drum(metal,steel,x,y,z,r,.0022,half,0,0,8);
      box(rubber,ink,x,y,z+.0012,r*1.2,r*.21,.00025,0,0,.6);
    }
    function back(fn){ local(0,0,-1.04,0,0,0,fn); }
    function right(fn){ local(1.60,0,0,0,-half,0,fn); }
    function left(fn){ local(-4.05,0,0,0,half,0,fn); }
    function front(fn){ local(0,0,4.65,0,PI,0,fn); }

    // Enclosure. Grid vertices carry corner shading without additional maps.
    function panel(m,c,x,y,z,w,h,rx,textureScale=1) {
      const nx=64, ny=36, g=new T.PlaneGeometry(1,1,nx,ny);
      shape(g,m,c,x,y,z,w,h,1,rx,0,0,[0,0,textureScale,textureScale]);
      const data=batches.get(m).c, base=data.length-3*(nx+1)*(ny+1);
      for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
        const dx=Math.min(i,nx-i)/nx*w, dy=Math.min(j,ny-j)/ny*h;
        let f=(1-.54*Math.exp(-dx*5.4))*(1-.57*Math.exp(-dy*5.8));
        const u=x+(i/nx-.5)*w,vt=y+(.5-j/ny)*h;
        if(m===plaster) {
          // Falloff at the bottom of the wall and the ceiling joint.
          f*=.79+.21*Math.sin(Math.PI*clamp(vt/2.78));
          f*=1-.27*Math.exp(-vt*3.05);
          if(current===groups.backWall||current===groups.rightWall) {
            f*=1-.32*clamp((u+1.16)/.46)*clamp((vt-1.59)/.54)
              *(current===groups.rightWall?clamp((.64-u)/.48):1);
          }
        }
        const idx=base+(j*(nx+1)+i)*3;
        for(let k=0;k<3;k++) data[idx+k]*=f;
      }
    }
    zone('ground','Trowelled concrete',false);
    panel(slab,0xf7f6f3,-1.225,0,1.805,5.65,5.69,-half,2.05);
    for(const [x,z,len,a] of [[-1.69,1.805,5.69,0],[-1.225,1.52,5.65,half]]) {
      local(x,0,z,0,a,0,()=>{
        box(matte,0x766f67,0,.0002,0,.004,.0003,len);
        box(matte,0xc9c4ba,.003,.00023,0,.0015,.0003,len);
      });
    }
    flush();
    const floor=groups.ground.children[0];

    function drywallPanel(u,w,tint=white) {
      panel(plaster,tint,u,1.39,0,w,2.78,0);
      box(matte,0x938c7e,u,.04,.009,w,.08,.018);
      box(painted,0xe9e2d7,u,.074,.014,w,.012,.023);
      box(matte,0xb8ac9b,u,2.774,.003,w,.012,.012);
    }
    function personnelDoor(u,c=0xecebe8,hand=1) {
      local(u,0,0,0,0,0,()=>{
        box(rubber,0x494641,0,1.023,.011,.931,2.045,.021);
        box(painted,c,0,1.027,.024,.904,2.022,.022);
        for(const x of [-.212,.212]) for(const [y,h] of [[.501,.653],[1.306,.684],[1.817,.258]]) {
          const w=.318;
          box(matte,0xcac9c2,x,y,.036,w+.024,h+.025,.005);
          box(painted,0xdedbd4,x,y,.04,w,h,.008);
          box(painted,c,x,y,.045,w-.053,h-.054,.009);
          for(const q of [-1,1]) {
            box(painted,0xf7f5ee,x+q*(w/2+.007),y,.041,.009,h+.02,.007);
            box(painted,0xf7f5ee,x,y+q*(h/2+.007),.041,w+.014,.009,.007);
          }
        }
        for(const q of [-1,1]) {
          box(painted,0xe5e3dc,q*.493,1.038,.026,.067,2.076,.053);
          box(painted,0xfbf8f0,q*.472,1.036,.055,.011,2.072,.009);
          box(painted,0xd1d0cb,q*.517,1.036,.054,.008,2.072,.007);
        }
        box(painted,0xf2f0e9,0,2.076,.027,1.053,.068,.054);
        box(painted,0xfefcf6,0,2.053,.055,.97,.012,.007);
        box(satin,0x9c9890,0,.012,.078,.93,.024,.154);
        for(const y of [.26,1.06,1.78]) drum(satin,0xd9ceaf,hand*.45,y,.052,.008,.095);
        drum(metal,steel,-hand*.383,.931,.048,.037,.024,half);
        drum(satin,grey,-hand*.383,.931,.071,.012,.043,half);
        ball(metal,0xbbbab4,-hand*.383,.931,.10,.034,.033,.031);
        drum(metal,steel,-hand*.383,1.079,.048,.032,.021,half);
        box(rubber,ink,-hand*.383,1.079,.059,.003,.013,.003);
      });
    }
    function outlet(x,y) {
      soft(painted,0xece8dd,x,y,.008,.074,.12,.014,.003);
      for(const s of [-1,1]) {
        const h=y+.024*s;
        drum(painted,0xdedacc,x,h,.015,.019,.003,half);
        for(const a of [-1,1])box(rubber,ink,x+.006*a,h+.003,.017,.002,.008,.001);
        drum(rubber,ink,x,h-.008,.017,.003,.001,half);
      }
      screw(x,y,.016,.002);
    }
    zone('backWall','Patched service wall and six-panel door',false);
    back(()=>{
      drywallPanel(-1.225,5.65);
      personnelDoor(-1.915,0xf1efea,-1);outlet(-.67,.353);
      // Two light switches next to the wall control and its recessed display.
      const x=-1.236,y=1.232;
      soft(painted,0xf1eee6,x,y,.011,.134,.129,.02,.008);
      for(const q of [-1,1]){
        const u=x+q*.032;
        soft(matte,0xd2cdc1,u,y,.021,.021,.038,.003,.001);
        box(matte,0x887d6e,u,y,.022,.01,.021,.002);
        soft(painted,0xf4eee7,u,y,.034,.009,.011,.023,.003,.32*q);
        for(const k of [-1,1])screw(u,y+k*.043,.022,.002);
      }
      local(x-.126,y+.003,.024,0,0,.012,()=>{
        shade(0,-.008,-.023,.141,.189,0);
        soft(rubber,0x1c2026,0,0,0,.091,.145,.046,.011);
        soft(painted,0x474950,0,.049,.023,.074,.033,.008,.003);
        box(blueGlass,0x3558ab,0,.009,.023,.062,.023,.003);
        for(let j=0;j<6;j++)box(painted,0xbac7fb,-.021+j*.008,.009,.0248,.004,.007,.0005);
        for(const q of [-1,1])soft(painted,0x393a41,q*.018,-.025,.024,.029,.014,.005,.002);
        box(painted,0x777a83,0,-.048,.025,.022,.007,.002);
      });
      tube(rubber,0xd5cbbb,[[x-.126,y+.064,.018],[x-.124,1.74,.012],[x-.124,2.056,.013],[-1.29,2.19,.017],[-1.085,2.251,.022]],.002,15);
      // Weather strip beneath the coated wall trim.
      box(satin,0xb19b73,-.183,.006,.132,2.244,.009,.021);
      box(rubber,0x605440,-.183,.004,.119,2.244,.006,.004);
      soft(rubber,0x706b61,-1.909,.006,.401,.85,.012,.571,.005);
      for(let i=0;i<34;i++) box(matte,i%3?0xa09888:0xb5ac98,-1.909,.013,.14+i*.0157,.816,.004,.01);
      for(const q of [-1,1]) box(matte,0x605b50,-1.909+.39*q,.015,.4,.008,.002,.536);
    });
    zone('rightWall','Workshop wall and side door',false);
    right(()=>{drywallPanel(1.805,5.69,0xf5f3ef);personnelDoor(1.523,0xcac9c6);outlet(.972,.417);
      for(const q of [-1,1])box(rubber,ink,.972,.417+.024*q,.039,.027,.023,.046);});
    zone('leftWall','Garage utility wall',false);
    left(()=>{drywallPanel(-1.805,5.69,0xe0e1e2);outlet(-2.72,.34);outlet(-.43,.34);});
    zone('frontWall','Sectional overhead door',false);
    front(()=>{
      drywallPanel(1.225,5.65,0xebe9e4);
      local(1.225,0,0,0,0,0,()=>{
        box(rubber,0x484746,0,1.132,.016,4.978,2.264,.03);
        for(let row=0;row<5;row++) {
          const y=.235+row*.448;
          box(painted,0xd1d2ce,0,y,.045,4.864,.437,.049);
          for(let i=0;i<8;i++) {
            const x=(i-3.5)*.604;
            box(matte,0xb4b6b4,x,y,.073,.531,.312,.006);
            if(row===4) {
              box(painted,0xd5d7d5,x,y,.08,.515,.292,.014);
              box(glazing,0x9baeb6,x,y,.089,.47,.249,.008);
              box(painted,0xd3d4d3,x,y,.099,.009,.25,.017);
            } else {
              box(painted,0xe1e2de,x,y,.078,.502,.283,.009);
              box(painted,0xd2d3d0,x,y,.086,.473,.252,.011);
            }
          }
          for(let j=0;j<2;j++)box(satin,steel,0,y-.174+j*.35,.084,4.906,.024,.036);
          for(let j=-2;j<=2;j++) {
            const x=j*1.197;
            box(satin,0xb1b6b5,x,y,.097,.059,.433,.025);
            if(row<4) {
              box(satin,0x929695,x,y+.216,.112,.074,.139,.015);
              drum(metal,steel,x,y+.222,.129,.012,.075,0,0,half,10);
              for(const q of [-1,1])screw(x+.02*q,y+.174,.123,.0056);
            }
          }
        }
        for(const x of [-2.467,2.467]) {
          box(satin,0xc7c7bf,x,1.168,.077,.04,2.336,.101);
          box(metal,0xa19f98,x,1.168,.136,.044,2.336,.015);
          for(let i=1;i<=5;i++)drum(satin,grey,x,i*.444,.106,.024,.06,0,0,half,10);
        }
        drum(metal,steel,0,2.377,.103,.025,5.113,0,0,half,12);
        for(const x of [-.64,.64]) {
          drum(satin,0x575354,x,2.377,.103,.048,.872,0,0,half,16);
          for(let i=0;i<21;i++) drum(satin,0x343536,x-.4+i*.04,2.377,.103,.05,.013,0,0,half,10);
        }
        tube(metal,steel,[[-.115,.57,.119],[-.091,.58,.158],[.091,.58,.158],[.115,.57,.119]],.009);
      });
    });
    zone('ceiling','Ceiling, overhead door tracks and shop light',false);
    panel(matte,0xe2dfd8,-1.225,2.78,1.805,5.65,5.69,half);
    zone('opener','Overhead door tracks and drive',false);
    for(const x of [-3.692,1.242]) {
      box(satin,steel,x,2.447,3.37,.055,.04,1.988);
      box(metal,grey,x,2.464,3.37,.013,.038,1.988);
      for(const z of [2.392,3.815]) {
        box(satin,0x9e9f98,x,2.606,z,.039,.348,.024);
        box(satin,steel,x,2.752,z,.12,.032,.076);
      }
      tube(satin,steel,[[x,2.447,4.31],[x,2.433,4.43],[x,2.382,4.511],[x,2.311,4.542]],.022,12,8);
    }
    box(satin,0xa7a8a0,-1.225,2.475,3.338,.053,.052,2.375);
    soft(rubber,0x3c4244,-1.225,2.467,2.175,.357,.182,.394,.04);
    soft(painted,0xa9a9a5,-1.225,2.452,2.021,.346,.117,.117,.036);
    for(const q of [-1,1])box(satin,grey,-1.225+q*.142,2.67,2.162,.03,.217,.03);
    zone('fixture','Ceiling shop light',false);
    box(painted,0xe3e1d9,-1.26,2.748,1.55,1.23,.064,.195);
    for(const d of [-.054,.054])drum(diffuse,white,-1.26,2.7,1.55+d,.021,1.18,0,0,half);
    for(const d of [-.59,.59])box(matte,0xcecdc6,-1.26+d,2.714,1.55,.037,.068,.18);

    function carton(u,y,d,w,h,l,c=0xc29b6d,angle=0,plain=false) {
      local(u,y,d,0,angle,0,()=>{
        box(cardboard,c,0,h*.5,0,w,h,l);
        // The taped top seam carries over the front panel.
        box(matte,0x846745,0,.022,l*.5+.0005,w*.958,.0014,.001);
        for(const q of [-1,1])box(matte,0xa99175,w*.487*q,h*.98,l*.5+.0007,.003,h*.046,.001,0,0,.22*q);
        box(matte,0x88704f,0,h+.0007,0,.003,.001,l*.965);
        const tape=pick([0xc2ab80,0xc3a579,0x927346,0x406094]);
        box(painted,tape,0,h+.001,0,.048,.0015,l);
        box(painted,tape,0,h*.828,l*.5+.001,.048,h*.347,.0014);
        if(!plain&&Math.round(w*1000)%4!==1) {
          const a=Math.round(w*1000)%3===0?-.271:.238;
          label(w*a,h*.55,l*.5+.002,Math.min(w*.264,.116),Math.min(h*.51,.056),1,0,0,.031);
        }
        for(const x of [-1,1])box(matte,0x87765c,x*w*.465,.032,l*.5+.0007,.002,.055,.001);
      });
    }
    // Black ceiling-hung grid directly above the stand in the front photo.
    zone('overhead','Overhead steel grid, cartons and suspension',false);
    local(0,rise,0,0,0,0,()=>{
      for(const x of [-1.09,-.22,.68,1.548]) {
        box(painted,coal,x,2.048,-.38,.039,.056,1.27);
        for(const z of [-.99,.228]) {
          box(painted,ink,x,2.414-rise/2,z,.032,.724-rise,.032);
          box(satin,0x514c44,x,2.768-rise,z,.081,.024,.04);
          for(let i=0;i<6;i++)drum(rubber,0x080b10,x,2.127+i*.069,z+.0166,.005,.002,half,0,0,6);
          screw(x,2.044,z+.019,.008);
        }
      }
      for(const z of [-.99,.228]) {
        box(painted,ink,.23,2.045,z,2.678,.05,.047);
        for(let i=0;i<14;i++)drum(satin,0xd7b778,-1.04+i*.197,2.043,z+.026,.008,.006,half,0,0,6);
      }
      for(let j=0;j<35;j++) box(painted,ink,-1.07+j*.076,2.074,-.38,.005,.006,1.19);
      for(let j=0;j<16;j++) box(painted,ink,.23,2.079,-.962+j*.077,2.61,.005,.005);
      for(let j=0;j<2;j++) {
        const z=-.695+j*.578;
        carton(-.738,2.082,z,.606,.327,.532,0xb18f69,.006);
        carton(-.758,2.41,z,.556,.122,.453,0xa6835d,-.018);
        carton(.946,2.082,z,.652,.351,.499,0xab865c,-.031);
        carton(1.398,2.082,z,.212,.331,.46,0xcba77b);
        box(cardboard,0xb92727,.076,2.273,z,.9,.382,.535);
        label(-.738,2.0818,z,.398,.157,1,half);
        label(.946,2.0818,z,.26,.113,1,half);
        for(let i=-1;i<=1;i++)label(.076,2.0818,z+i*.17,.883,.167,3,half);
        label(.076,2.273,z+.268,.842,.215,3);
        box(matte,0x781615,.076,2.454,z,.882,.029,.543);
      }
    });
    zone('cords','Thin drops from the overhead grid',false);
    local(0,rise,0,0,0,0,()=>{
      // Two thin pull cords draped through the wire rack, clear of the arms.
      for(const q of [-1,1]) {
        const x=q<0?-.883:.788;
        tube(satin,0xcdc8c2,[[x+.043,2.077,-.577],[x+.012,2.013,-.576],[x,1.3,-.602],
          [x-.016,.885,-.608],[x+.002,.768,-.62],[x-.007,.701,-.607]],.0012,16,5);
        ring(satin,0xa9a29b,x-.002,.721,-.61,.009,.0011,.18,.02,-.09,11);
      }
    });
    // The task light shelf sits below this grid, with two diffusers per batten.
    zone('lights','Plywood under-shelf and twin task battens',false);
    right(()=>local(0,rise,0,0,0,0,()=>{
      local(battenZ,0,0,0,0,0,()=>{
        box(timber,0xfff2db,-.32,1.989,.347,1.213,.025,.682);
        for(let i=0;i<3;i++)box(matte,0xaf8665,-.32,1.98+i*.006,.688,1.212,.002,.001);
        for(const x of [-.845,.203])box(timber,white,x,2.004,.347,.073,.024,.626);
        for(const d of [.22,.52]) {
          soft(painted,0xe0ded8,-.32,1.953,d,.779,.047,.082,.005);
          for(const a of [-.018,.018]) drum(diffuse,white,-.32,1.91,d+a,.014,.744,0,0,half,16);
          // Soft halo on the diffuser, baked as translucent planes.
          for(const a of [-half,0])face(halo,white,-.32,1.91,d,.758,.176,a);
          for(const x of [-.704,.064]) {
            box(matte,0xd3d3ce,x,1.938,d,.015,.069,.078);
            screw(x,1.949,d+.042,.0031);
          }
          for(const x of [-.649,.009])screw(x,1.958,d+.041,.002);
        }
        box(satin,0x8a8986,.139,1.952,.345,.095,.048,.079);
        box(painted,0xe7e5db,.139,1.924,.345,.105,.009,.086);
        tube(rubber,0xe6e3da,[[.046,1.955,.52],[.139,1.96,.488],[.138,1.961,.379]],.004);
        tube(rubber,0xe6e3da,[[.046,1.955,.22],[.106,1.964,.233],[.138,1.961,.311]],.004);
        tube(rubber,ink,[[.14,1.952,.305],[.193,1.953,.145],[.235,1.942,.048],[.582,1.947,.034],[.711,1.935,.052],[.748,1.812,.053],[.749,1.757,.057]],.004);
        // Rounded white device visible in the corner below the light shelf.
        drum(matte,0xe5e4df,-.854,1.946,.179,.05,.063,0,0,0,15,1.08);
        ball(painted,0xe5e4de,-.854,1.889,.179,.047,.05,.047);
        drum(polished,0x414245,-.84,1.857,.205,.019,.013,.82,.34);
      });
      // Small strapped tissue box on the wire grid.
      soft(matte,0xb9b8af,-.272,1.993,.790,.195,.07,.102,.012);
      for(const x of [-.356,-.19])box(painted,ink,x,2.003,.789,.016,.101,.109);
      box(rubber,0x565352,-.272,1.956,.789,.112,.002,.023);
      for(let i=0;i<5;i++)box(matte,0xf6f4ec,-.272+i*.005,1.918,.793+i*.002,.055,.088,.004,
          -.34-i*.038,-.312+i*.117,-.34+i*.05);
      for(let j=0;j<27;j++)box(matte,0xe0ded9,-.361+j*.0067,1.994,.844,.002,.051,.003);
    }));

    function rail(x,y,z,w=.461) {
      shade(x,y-.014,z-.0005,w*1.69,.114,0);
      box(satin,ink,x,y,z+.009,w,.036,.018);
      for(const h of [-.016,.016]) {
        box(metal,0x929392,x,y+h,z+.013,w-.018,.003,.018);
        box(polished,0xa9acad,x,y+h+.001,z+.021,w-.023,.001,.002);
      }
      label(x,y,z+.019,w-.065,.026,0);
      for(const a of [-1,1]) {
        box(painted,coal,x+a*(w*.5-.015),y,z+.014,.029,.034,.02);
        screw(x+a*(w*.5-.015),y,z+.026,.0041);
      }
    }
    function pliers(x,y,z,col,scale=1,angle=0) {
      local(x,y,z,0,0,angle,()=>{
        const s=scale;
        for(const a of [-1,1]) {
          tube(rubber,col,[[a*.008*s,-.015*s,0],[a*.017*s,-.047*s,0],[a*.022*s,-.083*s,0],[a*.022*s,-.105*s,0]],.007*s,9);
          rod(satin,steel,[a*.009*s,-.018*s,0],[-a*.008*s,.014*s,0],.0056*s);
          drum(satin,0x949694,a*.0041*s,.025*s,0,.0046*s,.031*s,0,0,a*.052,7,.49);
        }
        drum(metal,steel,0,0,0,.011*s,.014*s,half,0,0,10);
        drum(satin,grey,0,0,.008*s,.0044*s,.003*s,half,0,0,8);
      });
    }
    function driver(x,y,z,col,angle=0,small=false) {
      local(x,y,z,0,0,angle,()=>{
        const r=small?.012:.017;
        drum(rubber,col,0,.061,0,r,.078,0,0,0,12,.88);
        drum(painted,col,0,.024,0,r*1.1,.017);
        ball(rubber,col,0,.1,0,r*.9,.008,r*.9);
        for(const h of [.035,.089])drum(painted,0xc4b394,0,h,0,r*1.017,.003);
        drum(satin,steel,0,.007,0,.006,.019);
        drum(metal,steel,0,-.062,0,.0038,.129,0,0,0,8);
        box(satin,grey,0,-.128,0,.006,.012,.0015);
      });
    }
    zone('rearTools','Blue magnetic strips, hand tools and mesh basket');
    back(()=>local(-.048,.283,0,0,0,0,()=>{
      for(const x of [.694,1.166])rail(x,1.767,.002);
      for(const y of [1.463,1.102])rail(1.184,y,.002);
      local(1.027,1.466,.043,0,0,.197,()=>{
        soft(rubber,0x626570,0,-.083,0,.036,.14,.022,.01);
        box(painted,0x5c67ad,0,-.024,0,.038,.013,.026);
        for(let i=0;i<7;i++)box(satin,0xa9a59c,0,-.11+i*.008,.011,.012,.003,.001);
        box(metal,steel,0,.016,0,.017,.063,.014);
        box(satin,steel,.002,.042,0,.057,.016,.017);
        drum(painted,0x161b29,0,-.135,.012,.006,.002,half);
      });
      soft(painted,0xc8312e,1.1,1.437,.037,.031,.094,.021,.007,0,0,.116);
      drum(metal,grey,1.1,1.453,.049,.007,.008,half);
      // Slender spanner and an asymmetric red utility tool.
      drum(metal,0xd0d4d2,1.105,1.448,.054,.003,.002,half,0,0,7);
      box(painted,0xdd6160,1.106,1.427,.049,.01,.034,.002,0,0,.115);
      local(1.18,1.463,.039,0,0,.067,()=>{
        box(satin,0xd1d0c9,0,-.072,0,.013,.193,.008);
        box(metal,0x87898b,0,-.072,.0042,.006,.141,.001);
        ring(satin,steel,0,-.177,0,.012,.004,0,0,0,14);
        for(const q of [-1,1])box(metal,steel,q*.007,.018,0,.008,.032,.011,0,0,-.27*q);
      });
      pliers(1.251,1.463,.04,0xc93832,1.03,.135);
      pliers(1.348,1.454,.04,0x832326,.84,.32);
      pliers(1.145,1.094,.042,0xb73030,1.03,.143);
      pliers(1.337,1.077,.04,0xdfaa32,.92,.012);
      for(const [x,y,w,h] of [[1.289,1.205,.308,.203],[1.214,1.396,.092,.203],[1.031,1.38,.084,.246],
        [1.356,1.398,.07,.129],[1.117,1.418,.082,.141],[1.332,1.022,.078,.162],[1.159,1.036,.084,.179]]) shade(x,y,.001,w,h,0);
      local(1.036,1.1,.037,0,0,-.492,()=>{
        for(let j=-1;j<=1;j++)ring(metal,0xd6d4ce,0,j*.032,0,.012,.004,0,0,0,12);
        for(const q of [-1,1])box(satin,steel,.012*q,0,0,.006,.069,.006);
        ring(metal,steel,0,-.062,0,.017,.002,0,0,0,16);
      });
      // Wire basket with gloves and a broad putty knife.
      const x=1.287,y=1.237;
      box(rubber,ink,x,y-.046,.081,.185,.006,.113);
      for(const h of [-.044,.046]) {
        box(satin,coal,x,y+h,.137,.193,.005,.004);
        for(const a of [-1,1])box(satin,coal,x+a*.094,y+h,.081,.004,.005,.116);
      }
      for(let i=0;i<24;i++)rod(satin,ink,[x-.093+.008*i,y-.045,.137],[x-.093+.008*i,y+.045,.137],.0012,5);
      for(let i=0;i<10;i++)box(satin,ink,x,y-.045+i*.01,.136,.19,.0017,.002);
      for(const side of [-1,1])for(let i=0;i<10;i++)
        rod(satin,0x464847,[x+side*.093,y-.045,.026+i*.011],[x+side*.093,y+.046,.026+i*.011],.0012,5);
      for(let i=0;i<6;i++) ball(matte,i<3?0x545144:0xd2cbbb,x-.062+i*.021,y+.024,.085,.021,.043,.032,.17,0,range(-.38,.38),9);
      box(rubber,ink,x+.047,y+.036,.092,.02,.142,.025,.13,0,-.49);
      box(satin,steel,x+.085,y+.11,.097,.074,.061,.003,.13,0,-.49);
    }));


    // Cordless drill, air vents, grip and battery shoe.
    function drill(x,y,z,col) {
      local(x,y,z,0,0,0,()=>{
        soft(rubber,ink,.033,-.089,0,.046,.131,.044,.014,0,0,.156);
        box(painted,col,.062,-.091,0,.01,.099,.033,0,0,.159);
        soft(painted,col,.049,-.151,0,.096,.018,.068,.007);
        soft(rubber,ink,.048,-.165,0,.081,.016,.06,.006);
        for(const dz of [-.023,.023])box(painted,col,.044,-.174,dz,.074,.006,.009);
        soft(painted,col,.023,-.03,0,.069,.053,.053,.016,0,0,.096);
        drum(painted,col,.03,0,0,.033,.118,0,0,half,18,.9);
        drum(rubber,ink,.092,0,0,.031,.015,0,0,half);
        drum(painted,col,.098,0,0,.026,.007,0,0,half);
        soft(painted,col,.023,0,0,.087,.053,.066,.011);
        for(const side of [-1,1]) {
          box(rubber,ink,.019,.002,.033*side,.056,.02,.002);
          for(let i=0;i<4;i++)box(rubber,ink,.076-i*.005,.002,.032*side,.002,.028,.003,0,0,-.19);
          for(let i=0;i<3;i++)box(painted,col,.008+i*.011,.003,.0348*side,.006,.011,.001);
        }
        drum(satin,0x434543,-.037,0,0,.031,.022,0,0,half);
        drum(rubber,0x242528,-.066,0,0,.027,.041,0,0,half,16,.72);
        for(let i=0;i<6;i++)drum(rubber,0x151515,-.05-i*.004,0,0,.027-.0012*i,.0015,0,0,half);
        drum(metal,grey,-.095,0,0,.015,.019,0,0,half,14,.734);
        drum(metal,steel,-.114,0,0,.003,.027,0,0,half,6);
        soft(rubber,ink,-.008,-.049,0,.015,.03,.026,.005,0,0,.125);
      });
    }
    function toolbox(x,y,z) {
      local(x,y,z,0,-.035,0,()=>{
        shade(0,.001,0,.91,.52);
        contact(0,.0012,0,.741,.434);
        soft(rubber,0x1c2021,0,.115,0,.568,.229,.28,.02);
        soft(rubber,0x292c2d,0,.241,0,.58,.086,.289,.014);
        box(painted,0x7e271f,0,.046,.142,.209,.078,.004);
        for(let i=0;i<4;i++)box(matte,0xd18778,-.049,.067-.008*i,.1442,.059+i*.005,.002,.0006);
        for(const h of [.166,.208,.263])box(rubber,0x313334,0,h,.146,.482,.008,.005);
        for(const q of [-1,1]){
          box(rubber,0x19191a,q*.121,.119,.146,.018,.213,.01);
          for(const v of [.065,.097,.128])box(rubber,0x141618,q*.177,v,.145,.069,.005,.005);
        }
        label(.053,.046,.145,.069,.036,1);
        for(const s of [-1,1]) {
          box(satin,0xb2aea4,s*.171,.201,.153,.055,.084,.016);
          box(metal,steel,s*.171,.176,.164,.047,.012,.006);
          for(const d of [-1,1])screw(s*.171+d*.016,.222,.162,.003);
          box(satin,0x8d897b,s*.171,.24,.161,.051,.012,.006);
          box(rubber,ink,s*.171,.162,.151,.057,.013,.016);
          for(let i=0;i<2;i++)box(rubber,coal,s*(.24+i*.017),.11,.141,.011,.202,.011);
        }
        box(rubber,coal,0,.283,0,.211,.004,.095);
        tube(rubber,0x303033,[[-.086,.28,-.021],[-.077,.296,.018],[.079,.296,.018],[.087,.28,-.021]],.014);
        box(painted,0x7e6755,0,.309,.024,.094,.004,.022);
      });
    }
    zone('bench','Pine workbench, green laminate and steel vise');
    right(()=>{
      shade(-.104,.0017,.307,2.65,1.11);
      contact(-.109,.001,.329,2.49,.899);
      contact(-.115,.417,.002,2.333,1.066,0);
      contact(-.119,.755,.002,2.433,.364,0);
      contact(-.767,.002,.307,.572,.86);
      contact(-.769,.003,.433,.54,.368);
      for(const x of [-.963,.749])for(const d of [.071,.568]) {
        box(timber,0xf1e0c4,x,.422+benchRise/2,d,.077,.843+benchRise,.067,0,0,0,[0,0,.53,1]);
        box(matte,0x816447,x,.015,d,.081,.03,.071);
        shade(x,.0012,d,.26,.192);
        contact(x,.0015,d,.146,.118);
        for(const y of [.772,.816])screw(x,y+benchRise,d+.035);
      }
      local(0,benchRise,0,0,0,0,()=>{
        box(timber,0xe4d5bd,-.111,.797,.592,1.826,.103,.044,0,0,0,[0,0,2.3,.56]);
        box(timber,0xdfc8ab,-.111,.797,.04,1.826,.103,.044);
        for(const x of [-.992,.779]) box(timber,0xe6d6be,x,.797,.319,.044,.103,.563);
        box(timber,0xf6e8d0,-.11,.852,.323,1.84,.022,.63);
        for(let i=0;i<4;i++)box(matte,0x967759,-.11,.845+.005*i,.639,1.84,.0015,.0013);
        box(painted,0x1d5649,-.11,.863,.323,1.835,.003,.625);
        face(surface,white,-.11,.865,.323,1.834,.624,-half);
        for(const x of [-.967,-.523,.096,.58,.745])for(const y of [.768,.824])screw(x,y,.615);
        // Light scuff marks on the exposed posts and a folded cotton cloth.
        for(let i=0;i<13;i++)box(matte,0x927953,.75,.36+i*.008,.603,range(.006,.019),.0015,.001);
        box(painted,ink,.75,.408,.606,.036,.392,.01);
        label(.75,.411,.612,.346,.02,0,0,0,half);
        tube(satin,steel,[[.604,.797,.616],[.604,.778,.641],[.604,.769,.666],[.604,.79,.681]],.003);
        // A folded rag flares out from the hook under the worktop.
        const rag=new T.PlaneGeometry(1,1,22,11),p=rag.attributes.position;
        for(let i=0;i<p.count;i++) {
          const x=p.getX(i),y=.5-p.getY(i);
          p.setXYZ(i,.604+x*(.022+.114*y)+.013*Math.sin(3.4*y),.769-y*(.337+.027*x)+.008*Math.sin(6*x)*y,
            .666+.013*Math.sin(x*21+.57*y)-.02*y+.008*Math.cos(y*7));
        }
        rag.computeVertexNormals();
        shape(rag,fabricMat,0xefe9df,0,0,0,1,1,1,0,0,0,[0,0,1.43,4.88]);
        for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-.0027);
        const id=rag.index;
        for(let i=0;i<id.count;i+=3){
          const a=id.getX(i);id.setX(i,id.getX(i+1));id.setX(i+1,a);
        }
        rag.computeVertexNormals();
        shape(rag,fabricMat,0xefe9df,0,0,0,1,1,1,0,0,0,[0,0,1.43,4.88]);
      });
      toolbox(.21,0,.303);
      soft(rubber,0x25282c,-.772,.367,.294,.351,.68,.485,.026);
      for(let i=0;i<4;i++)box(satin,grey,-.77,.242+.117*i,.543,.265,.014,.023);
      for(let i=0;i<2;i++)box(rubber,0x292626,-.761,.056,.125+i*.365,.372,.066,.071);
      // Clamp-on vise with threaded pin, swivel base, knurled jaws and tommy bar.
      local(.737,.865+benchRise,.592,0,-.26,0,()=>{
        const green=0x1e5148;
        shade(0,.001,0,.224,.179);
        drum(painted,green,0,.012,0,.059,.024);
        drum(metal,grey,0,.026,0,.051,.007);
        drum(painted,green,0,.046,0,.044,.038);
        box(painted,green,0,.071,.004,.06,.045,.116);
        for(const s of [-1,1]) {
          soft(painted,green,0,.105,s*.039,.093,.056,.03,.007);
          box(satin,steel,0,.125,s*.021,.095,.024,.008);
          for(let a=-2;a<=2;a++)box(satin,grey,a*.015,.125,s*.0166,.002,.02,.001);
        }
        drum(metal,steel,0,.072,.066,.011,.084,half);
        drum(satin,grey,0,.072,.108,.015,.024,half);
        rod(metal,steel,[-.067,.038,.109],[.054,.099,.109],.004);
        for(const q of [[-.067,.038,.109],[.054,.099,.109]])ball(satin,steel,...q,.007,.007,.007);
        tube(painted,green,[[.021,.004,.013],[.019,-.003,.076],[.018,-.051,.084],[.018,-.104,.077],[.018,-.11,.016]],.012);
        drum(metal,steel,.019,-.101,.015,.006,.095);
        rod(metal,steel,[-.023,-.141,.015],[.061,-.141,.015],.0032);
      });
    });

    zone('peg','Perforated board, chargers and hanging hand tools');
    right(()=>{
      const d=.035;
      box(matte,0xb1ada4,.026,1.509,.026,1.465,1.173,.016);
      face(perforated,white,.026,1.509,d,1.459,1.169);
      for(const x of [-.69,.026,.742])for(const y of [.944,2.068])screw(x,y,d+.001,.0055);
      for(const y of [.925,2.094])box(matte,0x9d978c,.026,y,.027,1.463,.006,.014);
      local(.051,.081,0,0,0,0,()=>{
        for(const x of [-.522,-.404,-.249,-.098,.121,.271,.373,.475,.577,.679]) {
          const y=x>.15?1.322:1.908;
          tube(metal,steel,[[x-.018,y,.036],[x-.012,y-.006,.051],[x+.01,y-.006,.058],[x+.023,y-.006,.078],[x+.023,y+.008,.081]],.0021);
          drum(satin,0xa09b92,x-.018,y,.038,.005,.004,half);
        }
        rail(.012,1.206,.037,.47);
        for(const x of [-.076,.002,.04]) {
          const h=x<0?.209:.26;
          box(satin,x===.04?0x82837f:0x8d8a83,x,1.248,.063,.011,h,.006,0,0,x*1.33);
          drum(satin,grey,x,1.249+h*.5,.063,.005,.055);
        }
        box(painted,ink,.034,1.219,.078,.017,.167,.006,0,0,.05);
        driver(-.299,1.269,.057,0x2e3532,-.091);
        local(.094,1.274,.071,0,0,.065,()=>{
          // Marking dividers with one leg left open.
          for(const q of [-1,1]) {
            const angle=q<0?.077:.668;
            local(0,0,0,0,0,angle,()=>{
              box(q<0?metal:rubber,q<0?steel:0x252d40,0,-.079,0,.013,.154,.009);
              drum(metal,steel,0,-.164,0,.005,.041,0,0,0,8,1.05);
              box(satin,0x837c73,0,-.184,0,.002,.014,.004);
            });
          }
          drum(metal,0xcca26c,0,0,.004,.016,.014,half);
          screw(0,0,.012,.005);
        });
        ring(metal,steel,-.174,1.277,.064,.019,.0025);
        drum(satin,steel,-.174,1.188,.064,.004,.142);
        // A red and black tape rule hanging from a curved hook.
        tube(satin,steel,[[-.456,1.385,d],[-.478,1.406,.079],[-.504,1.391,.08],[-.493,1.367,.07]],.004);
        soft(painted,0xbf4036,-.452,1.342,.077,.094,.074,.034,.011,0,0,.428);
        soft(rubber,ink,-.452,1.342,.093,.081,.062,.027,.011,0,0,.428);
        drum(satin,0x464848,-.452,1.342,.11,.018,.009,half);
      });
      local(.072,.182,0,0,0,0,()=>{
        // Protective glasses, paper respirator and headlamp strap.
        tube(rubber,ink,[[-.469,1.809,.062],[-.54,1.713,.064],[-.537,1.614,.068],[-.441,1.569,.068],[-.407,1.652,.066],[-.469,1.809,.062]],.008,25);
        tube(rubber,0x40434c,[[-.521,1.819,.069],[-.633,1.78,.077],[-.557,1.703,.094],
            [-.411,1.681,.079],[-.349,1.701,.066],[-.429,1.787,.059]],.009,20);
        tube(satin,0x62636a,[[-.554,1.71,.054],[-.573,1.649,.094],[-.521,1.627,.092],[-.469,1.637,.078],
            [-.419,1.618,.084],[-.39,1.631,.065]],.0042,18);
        for(let i=0;i<6;i++)box(matte,0x959594,-.481+i*.012,1.699-i*.002,.093,.003,.005,.002);
        for(let q=0;q<3;q++)tube(matte,0xdedbd4,[[-.166,1.656+q*.013,.08],[-.119,1.655+q*.013,.1],
          [-.067,1.655+q*.013,.083]],.0025,8);
        tube(rubber,0xaaa28a,[[-.157,1.647,.066],[-.127,1.568,.074],[-.088,1.546,.072],[-.054,1.607,.074]],.0018,15);
        for(let i=0;i<2;i++) {
          tube(matte,0xc7c4bd,[[-.163,1.712,d],[-.137,1.79+i*.027,.048],[-.097,1.823,.058],[-.046,1.721,.056]],.0018);
          tube(rubber,i?0x845324:ink,[[.019,1.846,.043],[.021+i*.014,1.785,.065],[.004+i*.052,1.641,.072]],.006);
        }
        ball(matte,0xfaf9f4,-.111,1.663,.062,.068,.067,.038,-.257,0,.118);
        ring(matte,0xd4d2cd,-.111,1.663,.067,.065,.003,-.193);
        soft(rubber,ink,.033,1.624,.075,.08,.046,.035,.012,0,0,-.228);
        drum(polished,grey,.037,1.622,.095,.015,.013,half);
        soft(matte,0xecece8,-.274,1.654,.046,.048,.077,.013,.006);
        box(painted,0xbc392c,-.274,1.686,.054,.048,.011,.0015);
        for(const [x,y,w,h] of [[-.467,1.214,.146,.159],[-.102,1.64,.214,.196],[.03,1.631,.122,.149],
          [-.468,1.651,.225,.309],[-.325,1.136,.067,.275],[.095,1.118,.064,.229],[.147,1.096,.064,.195],
          [-.01,1.134,.154,.314],[-.266,1.64,.088,.13]])shade(x,y,.0355,w,h,0);
        for(let j=0;j<3;j++)box(painted,0x5eafbe,-.285+j*.011,1.639,.055,.009,.019,.002,0,0,.31);
        shade(.385,1.712,.036,.29,.348,0);
        drill(.348,1.803,.074,0xe9a322);
        for(const x of [.326,.389]) {
          tube(satin,steel,[[x,1.824,.034],[x,1.821,.058],[x,1.816,.084],[x,1.834,.093]],.0028,9);
          screw(x,1.83,.041,.003);
        }
      });
      // The vertical auxiliary board runs into the door casing.
      box(timber,0xede8df,.861,1.516,.021,.154,1.186,.028,0,0,0,[0,0,.81,1.74]);
      for(const y of [.957,1.297,1.677,2.057])for(const x of [.798,.89])screw(x,y,.036);
      for(const [y,w,h] of [[1.923,.166,.124],[1.285,.085,.117]]) {
        soft(rubber,0x1d1d21,.847,y,.059,w,h,.06,.012);
        if(y>1.6) {
          label(.88,y,.0893,.079,.089,2);
          for(let i=0;i<5;i++)box(matte,0x343336,.798,y+i*.009-.019,.0898,.048,.004,.002);
        } else {
          box(painted,0x802424,.847,y+.016,.09,.065,.006,.002);
          drum(indicator,white,.863,y-.023,.092,.004,.002,half);
        }
      }
      tube(rubber,ink,[[.781,1.909,.063],[.763,1.421,.068],[.797,1.143,.059],[.842,.948,.072],[.906,.755,.041],[.914,.605,.061],[.97,.47,.043]],.0036);
      tube(rubber,ink,[[.853,1.233,.065],[.884,.937,.071],[.928,.82,.068],[.918,.706,.092],[.886,.529,.065],[.97,.426,.056]],.003);
    });


    function penCup(u,d,tin) {
      local(u,.865,d,0,0,0,()=>{
        shade(0,.001,0,.186,.159);
        drum(satin,0xbab7ad,0,.056,0,.047,.111,0,0,0,20);
        if(tin) for(let i=0;i<16;i++)ring(metal,steel,0,.013+i*.0056,0,.0465,.0013,half,0,0,16);
        ring(metal,0xe2e3df,0,.112,0,.047,.002,half);
        drum(rubber,0x4b4539,0,.112,0,.045,.001);
        const cols=[0x245ea4,0xa52c27,0x555654,0xe49838,0xdfce27,0xefefe7];
        for(let i=0;i<6;i++) {
          const a=TAU*i/6, l=range(.065,.119), c=cols[(i+(tin?0:3))%6];
          local(Math.cos(a)*.025,.096,Math.sin(a)*.025,Math.sin(a)*.28,0,-Math.cos(a)*.28,()=>{
            drum(painted,c,0,l*.5,0,.006,l,0,0,0,7);
            if(i%2)drum(matte,0xd7b88f,0,l+.006,0,.005,.013,0,0,0,7,.1);
            else drum(rubber,c,0,l-.003,0,.008,.022,0,0,0,9);
          });
        }
      });
    }
    function partsTray(x,z,angle) {
      local(x,.866,z,0,angle,0,()=>{
        shade(0,.001,0,.322,.217);
        box(matte,0xb4b6b1,0,.006,0,.201,.011,.134);
        for(let i=-2;i<=2;i++)box(painted,0xebece5,i*.05,.015,0,.003,.021,.132);
        for(let i=-1;i<=1;i++)box(painted,0xe2e4df,0,.015,i*.066,.201,.021,.003);
        for(let j=0;j<39;j++) {
          const u=range(-.093,.093),d=range(-.056,.056);
          if(j%2) drum(satin,steel,u,.015,d,.005,.006,0,0,0,6);
          else drum(metal,j%3?0x868c8b:0xbba878,u,.015,d,.002,.021,half,random()*TAU,0,6);
        }
      });
    }
    zone('work','Electronics worktop and hand tools');
    right(()=>local(0,benchRise,0,0,0,0,()=>{
      // A035 shows a silver laptop perched diagonally over the front lip.
      // Its centre sits on the bench and the cable hangs clear of the seat.
      local(-.067,.866,.60,0,1.04,0,()=>{
        shade(.07,.0007,-.085,.43,.291);
        soft(satin,0xc7c7c8,0,.009,0,.354,.016,.242,.005);
        label(0,.0174,-.035,.302,.13,4,-half);
        soft(satin,0xa8aaad,0,.017,.072,.141,.001,.078,.0003);
        drum(satin,0x595c61,0,.019,-.112,.008,.308,0,0,half,10);
        for(const q of [-1,1]){
          for(let j=0;j<24;j++)box(satin,0x919494,q*.164,.0172,-.092+j*.005,.013,.0005,.0021);
          for(const z of [-.036,.058])box(rubber,0x424243,q*.177,.009,z,.001,.004,.011);
          for(const z of [-.099,.099])drum(rubber,0x615e5d,q*.148,.0006,z,.007,.0012,0,0,0,9);
        }
        box(satin,0x8c8e91,0,.014,.12,.064,.004,.002);
        local(0,.019,-.114,-.75,0,0,()=>{
          soft(satin,0xadadb2,0,.115,0,.353,.232,.008,.004);
          box(rubber,ink,0,.115,.0045,.349,.226,.002);
          face(display,0xadaeb3,0,.117,.0059,.331,.207);
          drum(satin,grey,0,.225,.0059,.0018,.001,half);
          box(rubber,coal,0,.008,.006,.334,.01,.001);
        });
        box(matte,0xe8e8e4,-.186,.01,-.024,.019,.008,.015);
        tube(rubber,0xe9e6de,[[-.195,.012,-.024],[-.214,-.005,-.027],[-.21,-.049,-.025],[-.202,-.076,.017]],.0024,14);
        local(-.202,-.103,.041,0,.055,-.134,()=>{
          soft(satin,0x97979b,0,0,0,.018,.066,.053,.004);
          box(rubber,0x27272a,0,0,.027,.017,.063,.004);
          for(const y of [-.019,0,.019])box(rubber,0x514f51,-.009,y,0,.001,.007,.012);
          box(rubber,ink,0,.016,.035,.012,.009,.016);
          tube(rubber,ink,[[0,.016,.042],[-.015,.001,.081],[-.005,-.01,.173],[.063,.014,.224],[.166,.013,.268],[.233,.104,.222],[.253,.152,.184],[.274,.155,.167],[.298,.156,.158]],.0027,24);
        });
      });
      // A second keyboard and mouse, with a curled lead on the work surface.
      local(-.119,.867,.273,0,.086,0,()=>{
        contact(0,.001,0,.392,.163);
        soft(rubber,0x23252a,0,.008,0,.287,.015,.104,.006);
        for(let j=0;j<5;j++)for(let i=0;i<15;i++){
          if(j===4&&i>=4&&i<=9)continue;
          box(painted,0x323238,-.127+i*.0183,.018,-.038+j*.018,.0158,.008,.0154);
          box(matte,0x9a9ba0,-.13+i*.0183,.0223,-.041+j*.018,.004,.0005,.002);
        }
        box(painted,0x333338,-.009,.018,.034,.107,.008,.016);
        tube(rubber,ink,[[.081,.008,-.05],[.111,.013,-.072],[.146,.007,-.094],[.176,.009,-.159],[.159,.012,-.209]],.0025,16);
      });
      local(.112,.866,.335,0,.151,0,()=>{
        soft(rubber,0x24373b,0,.002,0,.153,.004,.169,.002);
        soft(rubber,0x418583,0,.004,0,.151,.002,.164,.001);
        shade(.014,.0054,.002,.119,.142);
        ball(rubber,0x404349,.01,.023,0,.032,.018,.049,.1);
        box(rubber,0x131617,.01,.039,-.019,.002,.002,.047,.179);
        drum(rubber,0x11161a,.01,.041,-.008,.007,.007,0,0,half,10);
        tube(rubber,ink,[[.01,.024,-.045],[.012,.008,-.082],[.058,.01,-.097],[.109,.012,-.089],[.18,.007,-.083],[.193,.015,-.132]],.0017,15);
      });
      // Wipes, loose packets, small bins and a grey folding board in the corner.
      local(-.785,.867,.146,-.143,-.354,-.087,()=>{
        soft(rubber,0x777571,0,.174,0,.289,.322,.056,.028,0,0,0,null,5);
        ball(rubber,0x777571,0,.297,0,.142,.143,.027,0,0,0,22);
        ball(rubber,0x777571,0,.101,0,.143,.099,.027,0,0,0,22);
        for(let i=0;i<4;i++)box(matte,0x9b9589,-.072+.04*i,.197,.029,.022,.011,.001,0,0,.11);
        ball(rubber,0x343637,0,.364,.027,.055,.023,.002);
        ball(matte,0xbab4a7,0,.364,.029,.047,.016,.002);
      });
      shade(-.916,.866,.325,.199,.187);
      drum(matte,0xf0efe9,-.918,.965,.307,.062,.195);
      drum(painted,0x326599,-.918,.97,.307,.063,.136);
      drum(painted,0xf0d442,-.918,.928,.307,.064,.03);
      drum(matte,0xf4f2ec,-.918,1.067,.307,.066,.019);
      for(let j=0;j<3;j++) {
        local(-.871,.867+j*.014,.493,0,.102-j*.069,0,()=>{
          box(matte,[0xd2c6ad,0xece8df,0x375987][j],0,.008,0,.213,.014,.125);
          label(.013,.0157,.006,.12,.069,1,-half);
        });
      }
      partsTray(-.601,.301,-.087);
      // Lidded hardware cases and a handful of packets beside the laptop.
      for(const [i,x,z,w,d,c] of [[0,-.608,.524,.179,.102,0xd4d2c9],[1,-.44,.41,.106,.112,0x3f916a],
        [2,-.769,.297,.076,.137,0xc4bfaa],[3,-.43,.558,.14,.093,0x5e6461]]){
        local(x,.867,z,0,[.069,-.082,.21,.095][i],0,()=>{
          shade(0,.0005,0,w*1.67,d*1.52);
          soft(rubber,c,0,.015,0,w,.029,d,.007);
          box(painted,0xbcc1c1,0,.031,0,w-.001,.003,d-.001);
          for(let k=0;k<6;k++)box(satin,0x888b86,w*(k/6-.433),.033,0,.002,.003,d-.006);
          for(let q=0;q<2;q++)box(matte,i?0xa1aa99:0xe5e6de,0,.034,q*d*.38-d*.172,w-.011,.002,d*.245);
          label(.006,.0355,-.004,w*.65,d*.58,1,-half);
          for(const q of [-1,1])box(satin,0xa2a6a1,q*w*.242,.022,d*.5,.019,.012,.005);
        });
      }
      local(-.431,.867,.214,0,-.239,0,()=>{
        box(matte,0x87b288,0,.051,0,.139,.101,.085);
        box(painted,0xede17a,0,.105,0,.142,.009,.092);
        label(0,.052,.044,.108,.054,1);
        label(.007,.111,0,.069,.04,1,-half);
      });
      penCup(-.174,.12,false);penCup(-.033,.122,true);
      soft(matte,0xede9db,-.322,.945,.112,.076,.157,.054,.018);
      drum(matte,white,-.324,1.034,.112,.016,.037);
      box(painted,0x446c54,-.322,.942,.14,.066,.093,.002);
      box(painted,0xdeb759,-.322,.978,.142,.065,.011,.001);
      label(-.322,.947,.142,.053,.029,1);
      for(let i=0;i<3;i++) {
        drum(polished,0xbbb8ae,-.544,.907+i*.074,.132,.044,.07);
        drum(rubber,0x363636,-.544,.941+i*.074,.132,.045,.008);
      }
      // Soldering base and its helical iron rest.
      local(.175,.867,.144,0,.033,0,()=>{
        shade(0,0,0,.317,.224);
        contact(0,-.0009,0,.256,.213);
        soft(rubber,ink,0,.036,0,.19,.071,.139,.013);
        box(matte,0xe1e0d7,0,.044,.07,.165,.043,.003);
        box(polished,0x24404a,-.042,.046,.072,.056,.026,.002);
        for(let i=0;i<3;i++) drum(painted,0x467e9a,.006+.021*i,.046,.074,.007,.005,half);
        drum(indicator,white,.071,.045,.074,.0028,.008,half);
        local(-.042,.063,.005,.174,.032,.39,()=>{
          const wire=[];
          for(let j=0;j<78;j++) {
            const a=j*.55,r=.03-.015*j/78;
            wire.push([r*Math.cos(a),.0011*j,r*Math.sin(a)]);
          }
          tube(satin,0x4e4d47,wire,.0027,93,5);
          drum(metal,steel,0,.064,0,.005,.083);
          drum(rubber,0x9c2e25,0,.12,0,.013,.079);
          drum(rubber,ink,0,.17,0,.011,.054);
        });
        tube(rubber,ink,[[-.116,.244,.032],[-.109,.29,.026],[-.084,.279,-.022],[.109,.123,-.025],[.093,.038,.008]],.0035,34);
      });
      tube(rubber,ink,[[.273,.892,.128],[.371,.884,.089],[.494,.88,.21],[.54,.879,.285],[.6,.904,.131],[.611,.892,.121]],.003,28);
      tube(rubber,0x813526,[[.273,.882,.164],[.331,.888,.19],[.382,.874,.162],[.446,.876,.205],[.531,.882,.18],[.612,.91,.148]],.0028);
      // Spare spur wheels, tape measure, clamp meter case and ruler.
      for(const [x,d,r,h] of [[.244,.324,.032,.014],[-.261,.392,.021,.009],[.329,.291,.022,.014]]) {
        const col=h>.01?0x505352:0xeeebdf;
        shade(x,.866,d,3.7*r,3.7*r);
        drum(painted,col,x,.867+h/2,d,r,h,0,0,0,22);
        for(let j=0;j<20;j++) {
          const a=TAU*j/20;
          box(painted,col,x+r*Math.cos(a),.867+h/2,d+r*Math.sin(a),.009,h,.005,0,-a,0);
        }
        drum(matte,0x272727,x,.8675+h,d,.008,.001);
      }
      local(.241,.866,.414,0,-.233,0,()=>{
        soft(rubber,0x98302b,0,.023,0,.08,.043,.085,.009);
        drum(rubber,ink,0,.045,0,.034,.008,0,0,0,16);
        ring(metal,steel,0,.049,0,.028,.0019,half);
        box(painted,0xf2b942,.036,.022,0,.018,.015,.024);
      });
      box(satin,steel,.436,.869,.59,.302,.004,.033,0,-.058);
      for(let j=0;j<31;j++)box(rubber,ink,.294+j*.009,.8713,.579+j*.00052,.0008,.0005,j%5?.006:.014);
      local(.359,.866,.412,0,-.07,0,()=>{
        soft(rubber,0xa5302e,0,.024,0,.127,.048,.095,.016);
        soft(rubber,ink,0,.051,0,.127,.016,.095,.007);
        box(polished,0x466567,.026,.061,0,.043,.004,.036);
        drum(painted,0x333537,-.018,.063,0,.023,.013,0,0,0,12);
        box(matte,0xccc7bb,-.018,.07,0,.032,.002,.005,0,.419);
        for(let i=0;i<3;i++)drum(rubber,i?ink:0xb63a2f,-.049,.061,-.025+i*.024,.006,.008,0,0,0,8);
        for(let i=0;i<2;i++){
          const z=i?.024:-.024,c=i?0xbd3523:0x2d3237;
          tube(rubber,c,[[-.053,.062,z],[-.071,.076,z],[-.076,.05,-.055],[-.017,.036,-.092-i*.011],
            [.056,.04,-.083-i*.011],[.082,.042,-.041-i*.011],[.086,.037,.076+i*.01],[.052,.025,.097+i*.018],
            [-.009,.011,.096+i*.019]],.0024,26);
          rod(rubber,c,[-.009,.011,.096+i*.019],[.112,.012,.096+i*.019],.0055,7);
          rod(satin,steel,[.112,.012,.096+i*.019],[.144,.012,.096+i*.019],.0015,6);
        }
      });
      for(let j=0;j<2;j++)box(matte,0xeeeae0,.551,.867+j*.002,.443,.197,.002,.188,0,.036-j*.074);
      shade(.522,.871,.426,.324,.272);
      // Wrenches and handles dropped diagonally on a small pile of papers.
      for(let i=0;i<3;i++) {
        local(.567+i*.011,.877+i*.006,.366,0,-.424+i*.148,0,()=>{
          box(satin,0xc2c3c4,0,0,0,.151,.005,.013);
          for(const q of [-1,1])ring(satin,steel,.083*q,0,0,.011,.004,half,0,0,10);
          box(metal,0x959795,0,.0026,0,.107,.0008,.005);
        });
      }
      for(const [x,d,rot,c] of [[.617,.528,-.015,0x9a2926],[.603,.471,-.069,0x545359],[.21,.244,-.022,0xeeb42d]]){
        local(x,.883,d,0,rot,0,()=>{
          drum(rubber,c,0,0,0,.011,.098,0,0,half,9);
          drum(metal,steel,-.088,0,0,.003,.086,0,0,half,7);
          for(let i=0;i<3;i++)drum(rubber,ink,.029+i*.006,0,0,.012,.003,0,0,half,10);
        });
      }
      tube(rubber,0xd3cfbf,[[.173,.878,.566],[.187,.878,.568],[.19,.88,.571],
        [.19,.878,.586],[.188,.875,.621],[.191,.857,.658],[.228,.783,.681],[.237,.671,.63],[.284,.717,.398],[.312,.726,.342]],.0032,31);
      soft(rubber,0x373638,.32,.723,.321,.078,.046,.079,.008);
      box(painted,0x534c47,.32,.745,.321,.092,.002,.079);
      soft(matte,0xe5e6e2,.151,.878,.567,.047,.022,.043,.005,0,-.14);
      for(let i=0;i<5;i++)box(matte,0xd1d3ce,.15,.889,.554+i*.006,.022,.001,.0012,0,-.14);
      local(-.313,.876,.199,-half,0,.296,()=>pliers(0,0,0,0x993b2c,.71));
      local(.25,.875,.505,-half,0,-.114,()=>pliers(0,0,0,0xbe4434,.84));
      soft(rubber,0x26262b,.691,.905,.164,.157,.075,.153,.015,0,-.093);
      label(.694,.946,.156,.113,.09,2,-half,0,.092);
      for(let j=0;j<4;j++) {
        const x=.321+j*.055,z=.133+Math.sin(j)*.025;
        soft(rubber,ink,x,.889,z,.04,.042,.048,.008);
        label(x,.911,z,.038,.026,1,-half);
      }
      // Shadows along the back edge.
      for(const [x,d,w,h] of [[-.104,.06,2.507,.146],[-.74,.248,.724,.521],[-.812,.455,.415,.211],
        [-.443,.119,.426,.251],[.625,.146,.34,.225],[.281,.475,.281,.271],[.204,.403,.24,.145],
        [.374,.324,.365,.132],[.542,.447,.348,.246]]) contact(x,.8665,d,w,h);
      for(let i=0;i<3;i++)ring(rubber,[0xca6426,0x894735,0x492c1e][i],.411,.87+.004*i,.244,.042,.0025,half,.04,.04);
      shade(.353,.867,.163,.295,.154);
      // Scattered fasteners, bits of heat shrink and crimped leads.
      for(const [x,d] of [[-.742,.465],[-.303,.526],[-.293,.327],[.387,.208],[.69,.413],[-.66,.406]]) {
        local(x,.868,d,0,range(-.28,.33),0,()=>{
          shade(0,.0003,0,.056,.045);
          for(let i=0;i<3;i++) {
            const a=i*.023-.021,b=.013*Math.sin(i*3.865);
            drum(metal,i===1?0xc2aa7e:steel,a,0,b,.004,.004,0,0,0,6);
            drum(rubber,0x3d4146,a,.0022,b,.0015,.0005,0,0,0,7);
            if(i===0)drum(satin,0x8f9196,a,.0005,b+.014,.0017,.022,half,.636,0,6);
          }
        });
      }
      for(let i=0;i<4;i++){
        const z=.252+i*.006;
        tube(rubber,[0xc23735,0x232323,0xcd992a,0x343945][i],[[.584,.88,z],[.631,.893,z-.014],[.686,.883,z+.024],
          [.721,.89,z+.069],[.706,.884,z+.107]],.0016,14,5);
      }
      for(const [x,z] of [[.584,.261],[.707,.366]])box(rubber,ink,x,.884,z,.019,.013,.031,0,.067);
      // Soft contact shadows under the device feet and loose tools.
      for (const [x,z,w,d] of [[.36,.404,.204,.122],[.243,.411,.125,.105],[.25,.553,.084,.104],
        [.547,.34,.219,.083],[.426,.241,.131,.101],[.138,.567,.078,.082],[-.343,.18,.065,.114],
        [-.758,.157,.388,.19],[-.405,.209,.202,.109],[-.625,.313,.29,.2],[-.264,.383,.08,.07]])
        shade(x,.8665,z,w,d);
    }));


    // Raised upholstery follows a rounded, slightly compressed envelope.
    // The weave uses local planar coordinates to keep its scale over the crown.
    function cushion(x,y,z,w,h,d,backrest,c) {
      const q=new T.SphereGeometry(1,36,22),a=q.attributes.position;
      const p=(n,c)=>Math.sign(n)*Math.pow(Math.abs(n),c);
      for(let i=0;i<a.count;i++) {
        const x=p(a.getX(i),.554),y=p(a.getY(i),.545),z=p(a.getZ(i),.614);
        const s=x*x;
        const shift=backrest?.023*s:-.012*(1-s)*(1-z*z);
        const u=x*w*.5*(backrest?1-.071*Math.max(y,0):1-.03*z);
        const v=y*h*.5+(backrest?-.008*s:shift);
        const k=z*d*.5+(backrest?shift:0);
        a.setXYZ(i,u,v,k);
      }
      q.computeVertexNormals();
      // Project the weave along each triangle’s dominant plane to avoid
      // pinching the fabric pattern along the rounded cushion edges.
      const shell=q.toNonIndexed(),{position:pnt,normal:n,uv:tex}=shell.attributes;
      for(let j=0;j<pnt.count;j+=3) {
        const x=Math.abs(n.getX(j)),y=Math.abs(n.getY(j)),z=Math.abs(n.getZ(j));
        for(let k=j;k<j+3;k++){
          const u=x>y&&x>z?pnt.getZ(k):pnt.getX(k),v=y>x&&y>z?pnt.getZ(k):pnt.getY(k);
          tex.setXY(k,u*18.7,v*20.9);
        }
      }
      shape(shell,fabricMat,c,x,y,z,1,1,1,backrest?-.152:0);
    }
    zone('chairs','Woven workshop chair');
    local(.573,0,-.582,0,.314,0,()=>{
      const frameColor=0xa5947f;
      shade(0,.001,0,1.048,.873);
      contact(0,.0021,0,.755,.628);
      // Five caster feet beneath the pneumatic pedestal in A037.
      for(let i=0;i<5;i++) {
        local(0,0,0,0,TAU*i/5+.582,0,()=>{
          tube(painted,frameColor,[[0,.156,0],[0,.13,.129],[0,.099,.244],[0,.089,.288]],.019,11,8);
          drum(satin,steel,0,.072,.288,.009,.047,0,0,0,8);
          local(0,0,.289,0,i*1.173,0,()=>{
            box(painted,0x716b5e,0,.058,.007,.043,.017,.037);
            for(const q of [-1,1]) {
              drum(rubber,0x514b42,q*.012,.029,.014,.029,.021,0,0,half,13);
              drum(painted,0x746e64,q*.023,.029,.014,.017,.003,0,0,half,10);
            }
            shade(0,.001,.015,.13,.116);
          });
        });
      }
      drum(rubber,0x403b36,0,.22,0,.043,.193);
      drum(satin,0xb0aca2,0,.316,0,.028,.122);
      soft(rubber,0x37302c,0,.361,0,.221,.039,.223,.014);
      for(const side of [-1,1]) {
        const a=.276*side;
        tube(painted,frameColor,[[a*.21,.383,.071],[a*.78,.383,.086],[a,.39,.121],
          [a,.446,.189],[a,.512,.208],[a,.572,.198],[a,.615,.143],[a,.62,.073],
          [a,.615,-.137],[a,.565,-.192],[a,.459,-.193],[a,.389,-.161],[a*.57,.383,-.136]],.014,39,8);
        for(let j=0;j<13;j++)ball(matte,0x726050,a+side*.011,.582+j*.0026,
          .192-j*.0022,.003,.004,.004,.31,0,range(-.42,.42),6);
        soft(fabricMat,0xd8ccc0,a,.628,.003,.065,.045,.302,.022,0,0,0,[0,0,4.49,1.04],5);
        for(const y of [.427,.568])drum(satin,0xaca098,a+side*.014,y,-.194,.006,.003,0,0,half,8);
      }
      for(const z of [-.14,.087])drum(painted,frameColor,0,.38,z,.013,.51,0,0,half,9);
      tube(painted,frameColor,[[0,.377,-.097],[0,.381,-.223],[0,.438,-.251],[0,.623,-.287],[0,.736,-.307]],.026,17,10);
      box(painted,0x826e56,0,.641,-.262,.135,.179,.041,-.152);
      soft(rubber,0x735c4b,0,.397,.012,.494,.043,.427,.021);
      cushion(0,.457,.01,.517,.121,.458,false,0xd9cfc6);
      cushion(0,.705,-.19,.492,.418,.133,true,0xdad0c7);
      soft(matte,0x856e5c,0,.682,-.236,.352,.264,.036,.017,-.152);
      // Worn spots and a little fraying along the front seam.
      for(let j=0;j<5;j++)box(matte,j%2?0x846b54:0xeadcc1,.061+range(-.013,.016),.507,.097+range(-.008,.005),
        range(.003,.011),.0009,.003,0,random()*PI);
    });
    zone('seat','Striped folding seat');
    local(-.858,0,-.504,0,-1.269,0,()=>{
      shade(0,.001,0,.791,.771);
      const bronze=0x928373;
      for(const a of [-.213,.213]) {
        rod(painted,bronze,[a,.017,-.228],[a,.426,.177],.012);
        tube(painted,bronze,[[a,.017,.22],[a,.213,.003],[a,.409,-.166],[a,.512,-.207],[a,.707,-.271]],.012,17);
        for(const d of [-.224,.22]){
          shade(a,.0013,d,.105,.127);
          drum(rubber,d>0?0x534a3e:0xc3b6a3,a,.019,d,.017,.038,0,0,0,8);
        }
        drum(satin,grey,a,.223,-.004,.015,.038,0,0,half,8);
        box(painted,0x887b69,a,.387,.001,.013,.026,.295);
      }
      for(const d of [-.139,.143])rod(painted,bronze,[-.215,.099,d],[.215,.099,d],.009);
      soft(painted,bronze,0,.421,0,.432,.067,.389,.032,0,0,0,null,5);
      soft(fabricMat,0xeee8e3,0,.455,0,.415,.052,.382,.025,0,0,0,[0,0,6.42,5.15],5);
      for(let j=-10;j<=10;j++){
        box(matte,0x8e8276,j*.018,.4813,0,.004,.001,.343);
        box(matte,0xddd4bc,j*.018+.006,.4813,0,.005,.001,.343);
      }
      soft(painted,0x998472,0,.641,-.245,.436,.143,.027,.013,-.323);
      soft(satin,0xcabbad,0,.637,-.232,.369,.093,.016,.007,-.323);
      tube(painted,bronze,[[-.212,.67,-.258],[-.198,.713,-.272],[-.136,.719,-.273],
           [.154,.719,-.273],[.203,.704,-.27],[.212,.672,-.257]],.011,19);
      local(-.017,.483,.016,0,-.319,0,()=>{
        shade(0,.0002,-.007,.167,.298);
        soft(rubber,0x27282a,0,.012,.032,.088,.023,.119,.011,0,0,.04);
        box(rubber,0x353638,0,.011,.084,.097,.024,.038);
        for(let i=-1;i<=2;i++){
          const l=[.065,.087,.084,.071][i+1];
          rod(rubber,0x202124,[i*.02-.009,.01,-.002],[i*.029-.015,.012,-l],.01,7);
        }
        rod(rubber,0x202124,[-.032,.011,.041],[-.067,.012,-.024],.012,7);
        box(matte,0xc5beb1,0,.017,.103,.096,.003,.002);
      });
    });

    function rollingBin(x,z,tone) {
      local(x,0,z,0,.03,0,()=>{
        shade(0,.001,0,1.01,1.16);contact(0,.0012,0,.775,.774);
        for(const q of [-1,1]) {
          drum(rubber,coal,.277*q,.102,-.216,.102,.056,0,0,half,16);
          drum(satin,0x666968,.277*q,.102,-.216,.054,.059,0,0,half,12);
          box(rubber,0x272b30,.22*q,.073,.199,.056,.14,.077);
          box(rubber,0x2c3034,.205*q,.544,.287,.039,.735,.039);
        }
        soft(rubber,0x3d4349,0,.508,0,.545,.875,.571,.042);
        soft(rubber,0x282f32,0,.925,0,.612,.083,.634,.019);
        soft(painted,tone,0,.984,0,.624,.065,.657,.024);
        for(let i=-2;i<=2;i++)box(painted,tone,i*.109,1.021,-.01,.021,.017,.524);
        tube(rubber,0x292b2f,[[-.22,.924,.303],[-.199,.938,.378],[.199,.938,.378],[.22,.924,.303]],.017);
      });
    }
    zone('entry','Shoe rack, hanging bag and wheeled bins');
    back(()=>{
      local(-2.79,0,.257,0,-.061,0,()=>{
        shade(0,.001,0,.911,.645);
        for(const x of [-.301,.301])for(const z of [-.16,.16])drum(satin,0x4d4841,x,.226,z,.009,.448,0,0,0,8);
        for(const y of [.075,.247,.419]) {
          for(let j=0;j<9;j++)box(satin,0x4b4339,0,y,-.16+j*.04,.604,.007,.006);
          for(const x of [-.3,.3]) box(satin,0x3b3935,x,y,0,.011,.012,.343);
          for(let j=0;j<4;j++) {
            const a=-.204+j*.135;
            local(a,y+.012,0,0,range(-.12,.12),0,()=>{
              const c=y>.3?0xe0dfdb:y>.1?0x60584f:0x424e6b;
              soft(rubber,0xd3cec6,0,.018,0,.109,.035,.263,.016);
              ball(matte,c,0,.042,.013,.056,.038,.126,.064,0,0,10);
              ball(matte,c,0,.069,-.061,.054,.057,.076,.032,0,0,10);
              ball(rubber,0x302f2f,0,.109,-.07,.041,.019,.051,.1,0,0,9);
              for(let k=0;k<4;k++) rod(matte,0xccc8c0,[-.027,.095-.008*k,.018*k],[.027,.096-.008*k,.018*k+.008],.0027,5);
            });
          }
        }
      });
      // Backpack on the strip between the door and the bins.
      local(-.257,0,0,0,0,0,()=>{
        box(timber,0xd6ba91,-2.538,1.667,.035,.64,.088,.04);
        for(const x of [-2.74,-2.535,-2.346])tube(satin,grey,[[x,1.664,.05],[x,1.65,.112],[x,1.677,.126]],.008);
        soft(rubber,0x253457,-2.547,1.353,.165,.343,.496,.195,.089,-.055,.037,-.097,null,5);
        soft(rubber,0x242631,-2.54,1.313,.266,.262,.324,.103,.048,-.091,.074,-.086);
        tube(rubber,ink,[[-2.594,1.572,.116],[-2.53,1.678,.134],[-2.47,1.572,.117]],.012);
        tube(painted,0x6a86ba,[[-2.682,1.485,.248],[-2.701,1.313,.254],[-2.652,1.15,.238],
          [-2.409,1.144,.236],[-2.371,1.237,.226],[-2.388,1.451,.223]],.006);
        tube(rubber,ink,[[-2.674,1.315,.165],[-2.625,1.108,.095],[-2.671,.951,.126]],.007);
      });
      rollingBin(-3.589,.393,0x41547c);

    });

    // The far shelves are assembled from repeated steel angle, plywood and
    // loosely packed cartons as visible behind the stand in the reverse view.
    function shelving(start,length,height,rows,depth) {
      const end=start+length;
      shade(start+length/2,.0012,depth/2+.052,length*1.53,1.049);
      contact(start+length/2,.0014,depth/2+.036,length*1.296,.737);
      contact(start+length/2,.002,depth/2+.035,length*1.496,.851);
      if(current===groups.utility){
        contact(start+length/2,height*.49,.002,length*1.37,height*1.42,0);
        for(const y of rows)contact(start+length/2,y-.008,.002,length*1.36,.307,0);
      }
      for(const x of [start,(start+end)/2,end])for(const z of [.055,depth]) {
        box(painted,ink,x,height/2,z,.034,height,.029);
        box(satin,0x34373a,x-.015,height/2,z-.007,.006,height,.044);
        if(z===depth)for(let i=0;.136+i*.063<height;i++)box(rubber,0x0c1013,x,.122+i*.063,z+.015,.009,.024,.001);
        box(rubber,coal,x,.018,z,.061,.036,.051);
      }
      for(const y of rows) {
        box(timber,0xd1c7b3,start+length/2,y-.014,depth/2+.025,length,.026,depth-.052);
        for(const z of [.054,depth])box(painted,0x25292c,start+length/2,y-.032,z,length+.027,.043,.031);
        for(const x of [start,(start+end)/2,end])box(painted,0x232528,x,y-.027,depth/2+.023,.033,.033,depth-.029);
      }
    }
    function tote(x,y,z,w,h,d,col,lid) {
      soft(rubber,col,x,y+h*.493,z,w,h*.975,d,.028);
      soft(rubber,lid,x,y+h-.018,z,w+.021,.046,d+.019,.011);
      box(matte,0x454b4b,x,y+h-.065,z+d/2+.004,.156,.042,.009);
      box(painted,lid,x,y+h-.046,z+d/2+.013,.171,.019,.02);
      for(const q of [-1,1])box(rubber,col,x+q*w*.404,y+h*.46,z+d/2,.016,h*.664,.011);
    }
    // The bulk bags have irregular folded sides and pulled-in necks. Their
    // shapes come from a small deterministic mesh, so they read at grazing angles.
    function packageBag(x,y,z,w,h,d,c,phase=0) {
      const q=new T.SphereGeometry(1,24,14),a=q.attributes.position;
      for(let i=0;i<a.count;i++){
        const u=a.getX(i),v=a.getY(i),b=a.getZ(i),t=Math.atan2(b,u);
        const pinch=1-.52*clamp((v-.58)/.37);
        const r=(1+.072*Math.sin(10*t+v*5+phase)+.076*Math.cos(5*t-v*7+phase)
          +.044*Math.sin(2*t+v*15+phase))*pinch;
        const s=n=>Math.sign(n)*Math.pow(Math.abs(n),.503);
        a.setXYZ(i,s(u)*r+v*.11,(s(v)+1)*.49+.027*Math.sin(7*t+v+phase)*(1-v*v),s(b)*r-.06*v);
      }
      q.computeVertexNormals();
      shape(q,matte,c,x,y,z,w*.46,h,d*.46,0,phase*.13);
      local(x+.052*w,y+.912*h,z-.035*d,.127,.29,.05,()=>{
        drum(rubber,0xbfb6aa,0,0,0,w*.094,.01,0,0,0,9);
        for(let j=-2;j<=2;j++)box(matte,c,w*.043*j,.019,0,.036,.045,.011,.32*j,.151,.356*j);
      });
      shade(x,y+.001,z,w*1.32,d*1.28);
    }
    function openBox(x,y,z,w,h,d,c) {
      local(x,y,z,0,0,0,()=>{
        box(cardboard,c,0,.005,0,w,.009,d);
        for(const q of [-1,1]){
          box(cardboard,c,0,h*.5,q*d*.5,w,h,.009);
          box(cardboard,c,q*w*.5,h*.5,0,.009,h,d);
          box(matte,0xb29168,0,h+.001,q*d*.5,w,.003,.01);
        }
        box(matte,0x8b694b,0,h*.58,d*.5+.005,.68*w,.007,.001);
        for(let j=0;j<5;j++)box(matte,0x554636,-w*.302+j*.013,h*.31,d*.5+.005,.005,.021,.001);
      });
    }
    // A035 looks across the open aisle at the ends of stacked workshop
    // supplies. The rack runs across the room, clear of the side entrance.
    zone('storage','Steel rack, stacked supplies, bags and hardware cartons');
    local(.032,0,2.318,0,PI+.012,0,()=>{
      const rows=[.061,.416,.813,1.195,1.604],a=[0xb69a72,0x997c58,0xa48668,0xc1a079];
      shelving(-1.059,2.118,1.648,rows,.504);
      for(const y of rows){
        contact(0,y+.001,.272,2.512,.634);
        for(const x of [-1.055,.001,1.055])screw(x,y-.027,.521,.005);
      }
      // Bags of fasteners in open trays. A few heavier sealed totes at the side.
      for(let i=0;i<2;i++) {
        const x=.269+.511*i;
        openBox(x,.062,.277,.463,.153,.369,i?0x50762e:0x9e572c);
        for(let j=0;j<3;j++)packageBag(x-.144+j*.143,.073,.293,.151,.209+(j===1?.047:0),.257,
          [0xd5c9b3,0xa8a8a6,0xb7ada1][(j+i)%3],j-i);
        box(matte,i?0x487015:0xd3964c,x,.138,.469,.435,.081,.003);
        for(let j=0;j<7;j++)box(matte,i?0xcbbca6:0x9f7247,x-.151+j*.032,.135,.471,.024,.011,.001);
      }
      for(const [j,y] of rows.slice(0,3).entries()) {
        const x=-.775;
        tote(x,y,.271,.461,.285,.373,j===1?0x9e9c95:0x525758,j===1?0x2f455e:0x242931);
        if(j===0)carton(-.272,y,.276,.441,.275,.344,a[0],-.043);
        else if(j===1) {
          openBox(-.285,y,.283,.405,.079,.33,0x854731);
          packageBag(-.29,y+.008,.289,.364,.269,.29,0xe1ded6,.3);
        }else {
          carton(-.265,y,.283,.409,.146,.347,0x75685d,.024);
          for(let k=0;k<5;k++)box(matte,0x9b7e57,-.29,y+.151+k*.011,.267,.37,.01,.294,0,.029*k);
        }
      }
      openBox(.178,.416,.295,.269,.077,.333,0x9c4537);
      packageBag(.179,.423,.303,.243,.238,.288,0xe6e2db,1.9);
      packageBag(.488,.416,.28,.274,.311,.328,0xb4b4ac,1.1);
      carton(.825,.417,.28,.375,.076,.311,0xc3af92,-.034);
      local(.839,.495,.284,0,.076,0,()=>{
        box(painted,0x174b91,0,.056,0,.344,.113,.311);
        box(matte,0xd8d4be,0,.105,.157,.343,.012,.002);
        for(let j=0;j<5;j++)box(matte,0xd1d8d4,-.128+j*.01,.064,.157,.006,.028,.003,0,0,.22*(2-j));
        for(let k=0;k<4;k++)box(rubber,k%2?ink:0x91362b,.021,.13+.018*k,.012,.288,.016,.241,0,range(-.03,.08));
      });
      // Thin latching cases, a taped parcel, then electronics packaging.
      for(let j=0;j<2;j++){
        const y=.866+j*.094;
        soft(rubber,0x9a9d9b,.202,y,.3,.304,.088,.295,.009);
        box(satin,0xb2bbc1,.202,y+.033,.302,.312,.015,.301);
        for(const q of [-1,1])box(painted,0x2b405d,.203+.092*q,y+.027,.456,.035,.035,.011);
      }
      carton(.523,.814,.284,.281,.141,.345,0xa48968,.063);
      carton(.543,.956,.281,.323,.047,.346,0xd1b8a0,-.052);
      for(let j=0;j<5;j++)box(matte,j%2?0xc3a37c:0xb99769,.861,.821+j*.014,.25,.33,.013,.332,0,.026*j);
      carton(.83,.884,.268,.323,.089,.326,0x907158,-.053);
      for(const [j,x] of [-.884,-.557,-.202,.194,.492,.819].entries()){
        const h=[.208,.259,.147,.164,.212,.127][j],w=[.268,.338,.266,.274,.286,.324][j];
        local(x,1.195,.295,0,[.028,-.033,.096,-.041,.049,-.028][j],0,()=>{
          const c=[0x313639,0x665243,0x907862,0x272526,0x28282b,0x303132][j];
          box(matte,c,0,h*.5,0,w,h,.295);
          box(matte,j===4?0xb53f24:0x494747,0,h*.79,.149,w,.028,.003);
          label(-w*.247,h*.612,.152,w*.329,h*.299,1);
          for(let k=0;k<4;k++)box(matte,0xaaa9a6,w*.132,h*.277-k*.008,.149,w*(.302+k*.03),.003,.002);
          if(j===3||j===4)carton(0,h,.006,w*.932,.068,.268,j===3?0xd5d0c1:0x191b1d,.035);
        });
      }
      const top=1.604;
      for(let j=0;j<13;j++)box(matte,j%3?0xd6a944:0xaa742c,.461,top+.005+j*.008,.275,
        1.131,.0079,.424,0,range(-.011,.011));
      carton(-.82,top,.273,.368,.388,.304,0xb89772,-.036);
      carton(-.408,top,.275,.421,.346,.361,0x8e7458,.017);
      carton(.067,top+.106,.285,.431,.163,.356,0xb0875a,.039);
      carton(.041,top+.27,.288,.359,.188,.331,0xa37f5a,-.052,true);
      box(painted,0x3d619c,-.048,top+.377,.46,.051,.125,.003,0,0,-.098);
      packageBag(-.408,top+.347,.266,.394,.149,.323,0xa7a29d,3.31);
      local(.553,top+.106,.27,0,-.039,0,()=>{
        carton(0,0,0,.496,.471,.379,0xd4c2a5,0,true);
        box(matte,0x252727,0,.381,.191,.494,.101,.004);
        box(matte,0xb45636,0,.423,.194,.495,.057,.003);
        label(.052,.142,.193,.204,.096,1);
        for(let k=0;k<5;k++)box(matte,0x7a7269,.009,.237+k*.009,.193,.24+k*.018,.003,.001);
      });
      carton(.913,top+.106,.271,.198,.243,.303,0x765f4b,.023);
      carton(.914,top+.35,.284,.193,.126,.316,0x916044,-.039);
    });
    // Only the front of this dark bicycle is documented in A035. The
    // rest is inferred so an orbit never reveals an isolated wheel.
    zone('cycle','Bicycle in front of the rack');
    local(-.467,0,1.367,0,-.087,0,()=>{
      const rim=0x505355;
      shade(-.528,.001,0,2.086,.596);
      for(const x of [-1.036,0]) local(x,0,0,0,x?0:1.367,0,()=>{
        const r=.317;
        shade(0,.001,0,.318,.122);
        ring(rubber,0x252526,0,r,0,.297,.02,0,0,0,39);
        ring(satin,rim,0,r,0,.271,.009,0,0,0,36);
        drum(satin,grey,0,r,0,.021,.12,half,0,0,11);
        for(let j=0;j<26;j++){
          const a=TAU*j/26;
          rod(metal,0x898b8c,[0,r,j%2?.028:-.028],[.267*Math.cos(a),r+.267*Math.sin(a),0],.001,5);
        }
        for(let j=0;j<31;j++) {
          const a=j*TAU/31;
          box(rubber,0x303030,.314*Math.cos(a),r+.314*Math.sin(a),0,.005,.017,.018,0,.23,a);
        }
        if(!x){
          for(const q of [-1,1])rod(painted,ink,[0,r,.057*q],[-.055,.662,.035*q],.014);
          box(painted,ink,-.052,.664,0,.036,.029,.111);
        }
      });
      for(const q of [-1,1]){
        rod(painted,ink,[-1.036,.317,.058*q],[-.573,.286,.03*q],.011);
        rod(painted,ink,[-1.036,.317,.058*q],[-.694,.692,.027*q],.012);
        rod(painted,ink,[-.574,.287,.079*q],[-.575+.129*q,.271,.079*q],.009);
        box(rubber,ink,-.575+.131*q,.27,.121*q,.069,.017,.081);
      }
      const h=[-.111,.719,.027];
      rod(painted,0x454447,[-.081,.725,.023],[-.166,.712,.033],.022);
      drum(satin,0x646a6c,-.118,.783,.033,.021,.014,-.13,0,.216,10);
      rod(painted,0x303234,[-.579,.282,0],h,.028,10);
      rod(painted,ink,[-.695,.684,0],h,.02);
      rod(satin,0x393939,[-.579,.282,0],[-.739,.85,0],.017);
      rod(painted,ink,[-.011,.665,.054],h,.017);
      rod(painted,ink,h,[-.137,.844,.041],.018);
      rod(satin,grey,[-.688,.308,0],[-.766,.004,.157],.009);
      soft(rubber,0x343336,-.727,.855,0,.217,.042,.119,.021);
      ring(satin,0x767672,-.579,.283,.056,.094,.008);
      drum(satin,rim,-.577,.285,0,.031,.143,half,0,0,12);
      for(const q of [-1,1]) rod(satin,0x4a4843,[-1.036,.317+q*.056,.055],[-.579,.283+q*.094,.055],.004);
      local(-.138,.843,.041,0,1.367,0,()=>{
        tube(painted,ink,[[0,.029,-.29],[.046,.019,-.127],[0,0,-.064],[0,0,.064],[.046,.019,.127],[0,.029,.29]],.013,14);
        for(const q of [-1,1]){
          rod(rubber,0x292b2b,[.023,.023,.174*q],[0,.029,.302*q],.021);
          tube(rubber,ink,[[.022,.023,.154*q],[.11,.021,.151*q],[.186,-.086,.077*q],
              [.098,-.141,.042*q],[-.059,-.16,.012*q]],.003,14);
        }
      });
    });
    zone('bins','Utility-side rolling bin');
    right(()=>rollingBin(3.904,.421,0x4a5157));
    zone('utility','Utility side shelves and cabinets');
    left(()=>{
      shelving(-2.118,2.238,1.839,[.081,.484,.902,1.319,1.819],.492);
      for(let i=0;i<4;i++) {
        const x=-1.837+.558*i;
        for(const [j,y] of [.081,.484,.902,1.319,1.819].entries()) {
          if(j<2&&i!==2) tote(x,y,.267,.461,.302,.363,0x686d6d,j?0x333e46:0x495c69);
          else {
            const h=range(.159,.281);
            carton(x,y,.264,.436,h,.35,pick([0xb9956c,0xc3ab8b,0x9e8363]),range(-.071,.071));
            if(h<.226)carton(x-.043,y+h+.001,.276,.314,.153,.317,0xc3aa7d,.036);
          }
        }
      }
      for(let i=0;i<2;i++) {
        const a=-3.986+i*.807;
        contact(a,.001,.297,1.15,.723);contact(a,.003,.284,1.18,.654);
        contact(a,.96,.002,1.205,2.517,0);
        box(painted,0x555d60,a,.93,.263,.782,1.832,.466);
        box(rubber,0x272c2f,a,.947,.503,.746,1.741,.018);
        for(const q of [-1,1]) {
          box(painted,0x828a8d,a+q*.184,.955,.52,.358,1.715,.024);
          box(satin,steel,a+q*.054,1.033,.545,.02,.202,.037);
          for(let j=0;j<4;j++)box(rubber,0x41484c,a+q*.201,1.579+j*.029,.534,.212,.009,.002);
        }
      }
      box(painted,0x999c9a,.564,1.54,.057,.491,.713,.105);
      box(satin,0x696d6c,.564,1.54,.116,.376,.58,.016);
      box(painted,0x969a99,.564,1.54,.124,.364,.571,.012);
      label(.572,1.64,.132,.13,.069,1);
      for(const x of [.463,.611,.713]) drum(metal,0x797c79,x,2.337,.047,.018,.881,0,0,0,9);
    });

    // Finish the static batches, leaving the camera update independent of geometry.
    flush();
    shapes.clear();colors.clear();
    const eye=new T.Vector3();
    // The eye and a target box form a truncated pyramid. At any distance t
    // from the eye, its three coordinate intervals vary linearly. Intersect
    // those inequalities with each prop's bounds to detect partial occlusion
    // at oblique angles, including a seat across the stand in low views.
    const envelopes = [
      [-.267,.267,.006,1.067,-.167,.166],
      [-.417,.417,1.064,1.518,-.172,.189],
      [-.176,.176,1.518,1.837,-.159,.164]
    ];
    const tests={};
    for (const [key,group] of Object.entries(groups)) {
      if(!['bench','peg','work','chairs','seat','entry','storage','cycle','bins','utility','lights','overhead','rearTools','cords'].includes(key))continue;
      const box=new T.Box3().makeEmpty();
      for(const o of group.children) if(!o.material.transparent) {
        o.geometry.computeBoundingBox();
        box.union(o.geometry.boundingBox);
      }
      box.expandByScalar(.022);
      tests[key]=[box.min.x,box.max.x,box.min.y,box.max.y,box.min.z,box.max.z];
    }
    function blocked(key) {
      const limits=tests[key];
      for(const body of envelopes) {
        let near=0, far=1;
        for(let a=0;a<3;a++) {
          const view=eye.getComponent(a),k=a*2;
          // view + t (targetLow - view) <= propHigh
          // view + t (targetHigh - view) >= propLow
          const d0=body[k]-view,d1=body[k+1]-view;
          if(d0<0)near=Math.max(near,(limits[k+1]-view)/d0);
          else if(d0>0)far=Math.min(far,(limits[k+1]-view)/d0);
          else if(view>limits[k+1])far=-1;
          if(d1>0)near=Math.max(near,(limits[k]-view)/d1);
          else if(d1<0)far=Math.min(far,(limits[k]-view)/d1);
          else if(view<limits[k])far=-1;
          if(near>far)break;
        }
        if(near<=far)return true;
      }
      return false;
    }
    function update(camera) {
      if(!camera||!root.visible)return;
      if(camera.getWorldPosition)camera.getWorldPosition(eye);else eye.copy(camera.position);
      const {x,y,z}=eye,g=groups;
      g.backWall.visible=z>bounds.back+.082;
      g.rightWall.visible=x<bounds.right-.085;
      g.leftWall.visible=x>bounds.left+.065;
      g.frontWall.visible=z<bounds.front-.15;
      g.ceiling.visible=y<bounds.top-.046;
      g.opener.visible=g.ceiling.visible&&(y<2.284||z<1.77);
      g.fixture.visible=g.ceiling.visible&&y<2.657;
      g.ground.visible=y>0;
      g.rearTools.visible=g.backWall.visible&&!blocked('rearTools');
      g.overhead.visible=g.ceiling.visible&&!blocked('overhead');
      g.cords.visible=g.overhead.visible&&!blocked('cords');
      g.lights.visible=g.overhead.visible&&g.rightWall.visible&&!blocked('lights');
      g.bench.visible=g.rightWall.visible&&!blocked('bench')&&!blocked('work');
      g.work.visible=g.bench.visible;
      g.peg.visible=g.rightWall.visible&&!blocked('peg');
      g.chairs.visible=!blocked('chairs');
      g.seat.visible=!blocked('seat');
      g.entry.visible=g.backWall.visible&&!blocked('entry');
      g.storage.visible=!blocked('storage');
      g.cycle.visible=!blocked('cycle');
      g.bins.visible=g.rightWall.visible&&!blocked('bins');
      g.utility.visible=g.leftWall.visible&&!blocked('utility');
    }
    return {root,update,floor,groups,bounds,stripCenters};
  };
})();
