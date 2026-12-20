/* The Professor · Workshop lighting. Scene units are metres, THREE r128.
 * Keep the room capture static. Only the main daylight casts dynamic shadows.
 * See docs/field-notes.html for lighting assumptions and WebGL compatibility. */
'use strict';
window.buildLighting=function buildLighting({T,renderer,scene,camera,robot,garage,exterior}){
  const vec=(...p)=>new T.Vector3(...p);
  const color=hex=>new T.Color(hex).convertSRGBToLinear();
  const warm=color(0xffeac6), day=color(0xdceaff);
  const lights=new T.Group();
  lights.name='Workshop light rig';
  scene.add(lights);
  scene.background=color(0x655c52);
  function add(o,name) {
    o.name=name;lights.add(o);
    if(o.target)lights.add(o.target);
    return o;
  }
  const hemi=add(new T.HemisphereLight(0xfbf3e8,0x989199,.285),'Plaster and floor bounce');
  const key=add(new T.DirectionalLight(day,.78),'Door and overhead daylight');
  key.target.position.set(0,.99,-.04);
  key.position.set(-2.5,4.55,3.75);
  key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.0008;
  key.shadow.bias=-.000073;
  Object.assign(key.shadow.camera,{near:2,far:10,left:-2.05,right:2.05,bottom:-1.98,top:1.98});
  key.shadow.camera.updateProjectionMatrix();

  for(const [i,[x,y,z]] of garage.stripCenters.entries()){
    const lamp=add(new T.SpotLight(warm,2.05,2.33,1.55,.38,2),'Bench task light '+(i+1));
    lamp.position.set(x,y-.015,z);
    lamp.target.position.set(x-.08,.89,z+.10);
  }
  const rim=add(new T.DirectionalLight(color(0xffeed5),.315),'Return from the bench');
  rim.position.set(1.28,.43,-.66);

  // Reuse the visible room geometry at its assembled location. The capture
  // camera sits at the origin, so shift each mesh by the modeled head center.
  // Per-zone gains approximate diffuse light with just two shader variants.
  function roomProbe(){
    const room=new T.Scene();
    room.background=new T.Color(0x302d2c);
    const center=new T.Box3().setFromObject(exterior.head).getCenter(vec());
    const mats=new Set();
    const intensity={ground:.34,ceiling:.09,opener:.44,fixture:.64,lights:1.28,backWall:.82,frontWall:.185,leftWall:.48,rightWall:.74,overhead:.315,storage:.43,utility:.89,peg:1.62,work:1.23,bench:.74};
    for(const [id,group] of Object.entries(garage.groups)){
      for(const obj of group.children){
        const src=obj.material;
        if(src.transparent)continue;
        let c=src.color.clone().multiplyScalar(intensity[id]??.69);
        if(src.name==='diffuse') c=color(0xfff5df).multiplyScalar(12);
        if(src.name==='glazing') c=day.clone().multiplyScalar(3.7);
        const mat=new T.MeshBasicMaterial({color:c,map:src.map,vertexColors:true});
        mats.add(mat);
        const item=new T.Mesh(obj.geometry,mat);
        item.position.sub(center);
        room.add(item);
      }
    }
    const pmrem=new T.PMREMGenerator(renderer);
    const env=pmrem.fromScene(room,0,.03,10);
    pmrem.dispose();
    for(const m of mats)m.dispose();
    return env;
  }
  function capture(){
    // The browser has discarded any previous target with its old context.
    scene.environment=roomProbe().texture;
  }
  // A render target loses its contents when the browser recreates WebGL.
  renderer.domElement.addEventListener('webglcontextrestored',capture);
  const gold=new Set();
  exterior.head.traverse(o=>{
    const m=o.material;
    if(!m||m.metalness<.89||gold.has(m))return;
    gold.add(m);
    m.roughness=m.metalness<.94 ? .161 : .103;
    m.metalness=.996;
    m.color.copy(color(0xe9d48a));
    m.envMapIntensity=1.32;
    // A small variation in the local surface normal breaks up reflections of
    // long straight bars without moving a vertex or requiring shell UVs.
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
        vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        vec3 wav=sin(437.*p+6.*sin(141.*p.yzx)-3.*cos(125.*p.zxy));
        wav+=.58*sin(1360.*p.zxy+sin(180.*p)*4.)+.52*sin(3400.*p.yzx);
        float graze=clamp(1.-17.*length(fwidth(p)),0.,1.);
        normal=normalize(normal+mat3(viewMatrix)*wav*(.0055*graze));
        roughnessFactor+=.012*wav.x;
      `);
    };
  });
  // Keep subtle differences between the black anodized rails, rubber and
  // painted plates visible at the workshop exposure. Shared finishes once.
  const finishes=new Set();
  robot.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshStandardMaterial||finishes.has(m)||gold.has(m))return;
    finishes.add(m);
    const k=Math.max(m.color.r,m.color.g,m.color.b);
    const f=1/(1+35*k);
    m.color.multiplyScalar(1+1.64*f);
    m.envMapIntensity*=1.18+.71*f;
  });
  // The head casts local shadows as a separate rigid volume. Transforming
  // the lookup with the actual cradle keeps those shadows on the socket in
  // every pose without rebuilding a texture during a servo sweep.
  let moveOcclusion=()=>{};
  function ambientVolume(){
    if(!renderer.capabilities.isWebGL2)return;
    const gl=renderer.getContext();
    const cells=vec(128,480,96),corner=vec(-.256,-.016,-.192),step=.004;
    const headCells=vec(128,160,176),headCorner=vec(-.16,1.48,-.16),headStep=.0025;
    function bake(roots,cells,corner,step){
      const {x:w,y:h,z:d}=cells;
      if(gl.getParameter(gl.MAX_3D_TEXTURE_SIZE)<Math.max(w,h,d))return;
      const map=new Uint8Array(w*h*d);
      const fromWorld=new T.Matrix4().makeScale(1/step,1/step,1/step).setPosition(corner.clone().multiplyScalar(-1/step));
      const m=new T.Matrix4(),a=vec(),b=vec(),c=vec();
      function mark(x,y,z){
        if(x>=0&&x<w&&y>=0&&y<h&&z>=0&&z<d)map[(x|0)+w*((y|0)+h*(z|0))]=255;
      }
      // Walk parallel to the shortest edge to avoid redundant samples on
      // long, narrow triangles, especially the long extruded aluminum rails.
      function raster(a,b,c){
        const abx=b.x-a.x,aby=b.y-a.y,abz=b.z-a.z;
        const acx=c.x-a.x,acy=c.y-a.y,acz=c.z-a.z;
        const n=Math.ceil(Math.sqrt(Math.max(abx*abx+aby*aby+abz*abz,acx*acx+acy*acy+acz*acz)));
        if(n<2)return;
        const lx=c.x-b.x,ly=c.y-b.y,lz=c.z-b.z;
        const l=Math.sqrt(lx*lx+ly*ly+lz*lz);
        for(let j=1;j<=n;j++){
          const t=j/n,N=Math.max(1,Math.ceil(t*l)),x=a.x+abx*t,y=a.y+aby*t,z=a.z+abz*t;
          for(let k=0;k<=N;k++){
            const f=t*k/N;
            mark(x+lx*f,y+ly*f,z+lz*f);
          }
        }
      }
      function fill(o){
        if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return;
        const {attributes:{position:p},index}=o.geometry;
        m.multiplyMatrices(fromWorld,o.matrixWorld);
        const points=new Float32Array(p.count*3);
        for(let i=0;i<p.count;i++){
          a.fromBufferAttribute(p,i).applyMatrix4(m).toArray(points,i*3);
          mark(a.x,a.y,a.z);
        }
        for(let i=0;i<(index?.count||p.count);i+=3){
          a.fromArray(points,(index?index.getX(i):i)*3);
          b.fromArray(points,(index?index.getX(i+1):i+1)*3);
          c.fromArray(points,(index?index.getX(i+2):i+2)*3);
          const ab=a.distanceToSquared(b),ac=a.distanceToSquared(c),bc=b.distanceToSquared(c);
          if(ab<=1&&bc<=1&&ac<=1)continue;
          if(ab<=ac&&ab<=bc)raster(c,a,b);
          else if(ac<=bc)raster(b,a,c);
          else raster(a,b,c);
        }
      }
      for(const root of roots)root?.traverseVisible(o=>{
        // Ear plates can be removed. Their shadow must never linger in a
        // window. Their own material still receives light from the cavity.
        for(let a=o;a&&a!==root;a=a.parent)if(a.userData.cover)return;
        fill(o);
      });
      const volume=new T.DataTexture3D(map,w,h,d);
      volume.format=T.RedFormat;
      volume.magFilter=T.LinearFilter;volume.minFilter=T.LinearMipmapLinearFilter;
      volume.generateMipmaps=volume.needsUpdate=true;
      return volume;
    }
    const volume=bake(['frame','shelf','neck','waist','wiring','electronics'].map(k=>exterior[k]),cells,corner,step);
    const shell=exterior.head;
    const hood=bake([shell],headCells,headCorner,headStep);
    if(!volume||!hood)return;
    const worldToHome=new T.Matrix4(),home=shell.matrixWorld.clone();
    const headScale=vec(1,1,1).divide(headCells.clone().multiplyScalar(headStep));
    moveOcclusion=()=>{
      shell.updateWorldMatrix(true,false);
      worldToHome.copy(shell.matrixWorld).invert().premultiply(home);
    };
    const shaderHeader=`
      uniform highp sampler3D occupancy;
      uniform vec3 corner,voxelScale,headCorner,headScale;
      uniform highp sampler3D headOccupancy;
      uniform mat4 worldToHome;
    `;
    const shaderAO=`
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 ws=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 vox=(ws-corner)*voxelScale;
      vec3 stepN=N*voxelScale;
      float mask=textureLod(occupancy,vox+stepN*.009,1.65).r
                +1.6*textureLod(occupancy,vox+stepN*.019,2.65).r
                +2.8*textureLod(occupancy,vox+stepN*.044,3.7).r;
      vec3 edge=min(vox,1.-vox);
      float within=smoothstep(0.,.05,min(edge.x,min(edge.y,edge.z)));
      float ao=clamp(1.09-.46*mask*within,.37,1.);
      if(ws.y>1.45){
        vec3 hc=(worldToHome*vec4(ws,1.)).xyz;
        vec3 u=(hc-headCorner)*headScale;
        vec3 border=min(u,1.-u);
        float inHead=smoothstep(0.,.07,min(border.x,min(border.y,border.z)));
        if(inHead>0.){
          vec3 hn=(mat3(worldToHome)*N)*headScale;
          float near=textureLod(headOccupancy,u+hn*.005,1.45).r;
          float middle=textureLod(headOccupancy,u+hn*.013,2.67).r;
          float broad=textureLod(headOccupancy,u+hn*.032,3.85).r;
          float crowd=clamp(1.055-.69*(near+1.35*middle+2.73*broad),.24,1.);
          // Suppress the reflected ceiling on buried faces. The openings
          // at either ear still admit light at the two sides of the casting.
          vec3 p=hc-vec3(0.,1.644,.044);
          float inside=(1.-smoothstep(.049,.082,abs(p.x)))*
               (1.-smoothstep(.054,.087,abs(p.z+.009)))*
               smoothstep(-.043,-.012,p.y)*(1.-smoothstep(.117,.15,p.y));
          float lumen=(1.-smoothstep(.045,.055,length(p.xz)))*
               smoothstep(-.044,-.031,p.y)*(1.-smoothstep(.014,.030,p.y));
          float shade=mix(1.,crowd*(1.-.46*max(inside,lumen)),inHead);
          ao*=shade;
          reflectedLight.directSpecular*=mix(1.,shade,.73);
          reflectedLight.directDiffuse*=mix(1.,shade,.47);
        }
      }
      reflectedLight.indirectDiffuse*=ao;
      reflectedLight.indirectSpecular*=ao;
      reflectedLight.directDiffuse*=mix(1.,ao,.42);
    `;
    const scale=cells.clone().multiplyScalar(step);
    const invSize=vec(1,1,1).divide(scale);
    for(const m of finishes){
      m.onBeforeCompile=s=>{
        s.uniforms.occupancy={value:volume};
        s.uniforms.headOccupancy={value:hood};
        s.uniforms.headCorner={value:headCorner};
        s.uniforms.headScale={value:headScale};
        s.uniforms.worldToHome={value:worldToHome};
        s.uniforms.corner={value:corner};
        s.uniforms.voxelScale={value:invSize};
        s.fragmentShader=shaderHeader+s.fragmentShader.replace('#include <aomap_fragment>',shaderAO);
      };
    }
  }
  ambientVolume();
  window.ProfessorHead.finishLighting?.(robot);
  // Shade the wall below the ceiling rack and preserve the lighter center
  // wash from the adjacent task lights.
  const smooth=x=>{
    const y=Math.max(0,Math.min(1,x));
    return y*y*(3-2*y);
  };
  for(const [name,group] of Object.entries(garage.groups)){
    for(const o of group.children){
      const m=o.material;
      if(m.name==='diffuse')m.emissiveIntensity=7.2;
      if(m.name==='glazing')m.emissiveIntensity=1.83;
      if(!['ground','backWall','rightWall','frontWall','peg','overhead','ceiling'].includes(name)||m.transparent)continue;
      const {position:p,color:c}=o.geometry.attributes;
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        let f=1;
        if(name==='backWall'){
          f*=1-.46*smooth((y-1.25)/.88)*smooth((x+1.55)/.68);
          f*=.82+.22*smooth((x+1.2)/2);
        }
        if(name==='rightWall')f*=1-.43*smooth((y-1.32)/.73)*smooth((1-z)/.89);
        if(name==='ground'){
          f*=1-.47*smooth((-z+.62)/1.25)*smooth((x+1.04)/1.1);
          f*=1-.32*smooth((x-.44)/.64)*smooth((1.24-z)/.69);
        }
        if(name==='ceiling')f*=1-.48*smooth((1.75-z)/2.04);
        if(name==='overhead')f*=.71;
        if(name==='frontWall') f*=.87+.44*smooth((y-.28)/1.95);
        if(name==='peg')f*=.87;
        c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f);
      }
      c.needsUpdate=true;
    }
  }
  capture();
  // Soft daylight. Use the same map as the robot. A room surface well behind
  // the caster gets a broader penumbra and picks up the surrounding bounce.
  const filter=`
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    float roomShadow(sampler2D sm,vec2 dims,float bias,float ignored,vec4 coord){
      vec3 p=coord.xyz/coord.w;
      vec2 edge=min(p.xy,1.-p.xy);
      if(min(edge.x,edge.y)<=0. || p.z<0. || p.z>1.) return 1.;
      p.z+=bias;
      float separation=p.z-unpackRGBAToDepth(texture2D(sm,p.xy));
      for(int k=0;k<4;k++) {
        vec2 q=vec2((k==1||k==3)?-.011:.011,k<2?-.011:.011);
        separation=max(separation,p.z-unpackRGBAToDepth(texture2D(sm,p.xy+q)));
      }
      if(separation<=0.)return 1.;
      float fade=smoothstep(.0,.09,min(edge.x,edge.y));
      float radius=clamp(.185*separation,1.15/dims.x,.024);
      float angle=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      vec2 direction=vec2(cos(angle),sin(angle));
      float blocked=0.;
      for(int k=0;k<16;k++){
        float dist=radius*sqrt((float(k)+.5)/16.);
        float dz=p.z-unpackRGBAToDepth(texture2D(sm,p.xy+dist*direction));
        blocked+=smoothstep(.25*dist,1.25*dist,dz)*(1.-.40*smoothstep(.04,.18,dz));
        direction=mat2(-.737369,.67549,-.67549,-.737369)*direction;
      }
      return 1.-.86*fade*blocked/16.;
    }
    #endif`;
  const roomLevel={value:1};
  const soft=new Set();
  garage.root.traverse(o=>{
    const m=o.material;
    if(!m?.isMeshStandardMaterial||soft.has(m))return;
    soft.add(m);
    m.onBeforeCompile=shader=>{
      shader.uniforms.roomLevel=roomLevel;
      shader.fragmentShader="uniform float roomLevel;\n"+shader.fragmentShader
        .replace("#include <tonemapping_fragment>","gl_FragColor.rgb*=roomLevel;\n#include <tonemapping_fragment>")
        .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n'+filter)
        .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap','roomShadow( directionalShadowMap'));
    };
  });
  // The floor plate is 708 by 358 mm. Two falloff distances model the
  // contact at the rim and the wider shadow cast by the frame's bulk.
  function footprint(){
    const w=512,h=512,canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=(i+.5-w/2)/w*1.54;
      const z=(j+.5-h/2)/h*1.155;
      const r=Math.hypot(Math.max(0,Math.abs(x)-.353),Math.max(0,Math.abs(z)-.178));
      const alpha=.54*Math.exp(-r/.010)+.24*Math.exp(-r/.058)+.15*Math.exp(-13*x*x-16*z*z);
      pixels.data[(j*w+i)*4+3]=Math.round(alpha*255);
    }
    ctx.putImageData(pixels,0,0);
    const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,toneMapped:false});
    const contact=new T.Mesh(new T.PlaneGeometry(1.54,1.155),material);
    contact.name='Stand contact shadow';
    contact.rotation.x=-Math.PI/2;
    contact.position.y=.00055;
    garage.groups.ground.add(contact);
  }
  footprint();
  let inspect=false;
  const inspectionDirection=vec(-.62,.72,1);
  function update(cam=camera){
    moveOcclusion();
    if(!inspect)return;
    rim.position.copy(inspectionDirection).applyQuaternion(cam.quaternion);
  }
  function setInspection(on){
    inspect=!!on;
    roomLevel.value=inspect ? .59 : 1;
    key.intensity=inspect ? .58 : .78;
    hemi.intensity=inspect ? .52 : .285;
    hemi.groundColor.setHex(inspect?0xd4d9de:0x989199);
    renderer.toneMappingExposure=inspect ? .909 : .862;
    rim.intensity=inspect ? .66 : .315;
    rim.color.copy(inspect?color(0xf6faff):color(0xffeed5));
    if(!inspect)rim.position.set(1.28,.43,-.66);
    update(camera);
  }
  setInspection(false);
  return {setInspection,update};
};
