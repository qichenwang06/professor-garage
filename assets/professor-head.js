/* Professor's workshop head. New panel lofts and mechanical details derived
 * from the workshop’s P10-A024, A026, A032 and A036–A038 photographs. Dimensions
 * are fitted visual estimates. The panel solids and their provenance travel
 * with the CAD package. See docs/field-notes.html and JESSE-M-SHELLS-LICENSE.txt. */
window.ProfessorHead=(function(){
  'use strict';
  const cache=new Map();
  const photos='P10-A024, A026, A032, A036, A037, A038';
  const unit=.00111; // One fitted profile unit spans 1.11 mm
  const eyes=[0,.136,.167];
  function panel(T,name) {
    if(cache.has(name))return cache.get(name);
    const data=window.ProfessorHeadData[name];
    const bytes=code=>Uint8Array.from(atob(code),c=>c.charCodeAt(0)).buffer;
    const words=new Uint16Array(bytes(data.data)),packed=new Int16Array(bytes(data.normals));
    const pos=new Float32Array(3*data.count),normal=new Float32Array(pos.length);
    for(let i=0;i<pos.length;i++){
      pos[i]=data.min[i%3]+data.extent[i%3]*words[i]/65534;
      normal[i]=packed[i]/32767;
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.BufferAttribute(normal,3));
    geo.setIndex(new T.BufferAttribute(words.subarray(pos.length),1));
    geo.computeBoundingSphere();cache.set(name,geo);
    return geo;
  }
  function build(T,robot){
    const head=new T.Group();
    head.name='Professor head';
    head.position.set(0,1.540,0);
    head.userData={part:head.name,source:photos};
    robot.add(head);
    function finish(name,color,metalness,roughness,envMapIntensity=1){
      const mat=new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity,side:T.DoubleSide});
      mat.name=name;mat.color.convertSRGBToLinear();return mat;
    }
    const gold=finish('Gold face',0xecca70,.968,.138,1.31);
    const warm=finish('Brushed gold return',0xdab063,.913,.18,1.16);
    const dark=finish('Felt black joint',0x080909,.04,.68,.28);
    const temple=finish('Metallic green temple',0x358c6e,.878,.116,1.1);
    const darkGreen=finish('Dark green brow insert',0x45554a,.76,.168,.91);
    const green=finish('Green plated ear ring',0x317562,.858,.156,1.06);
    const eye=finish('Anodized green eyepiece',0x344844,.75,.27,.88);
    const edges=finish('Polished green edge',0x497e6a,.87,.16,1.14);
    const band=finish('Burnished socket',0x343332,.86,.180,1.16);
    const chrome=finish('Nickel trim',0xd7d2b4,.88,.18,1.07);
    const deep=finish('Recess under ring',0x121414,.16,.5,.52);
    const hub=finish('Gold ear medallion',0xe9c161,.906,.21,1.07);
    const ribs=finish('Dark green grille bars',0x23322f,.7,.26,.82);
    function mesh(parent,geometry,material,name){
      const o=new T.Mesh(geometry,material);o.name=name;
      o.userData={part:name,section:head.name,source:photos};
      o.castShadow=o.receiveShadow=true;parent.add(o);return o;
    }
    for(const [name,m] of [['Forehead and crown',gold],['Rear shell',warm],
      ['Upper faceplate',gold],['Lower jaw',gold],['Jaw gasket',dark],
      ['Temple inlays',temple],['Brow inserts',darkGreen],['Inner head support',deep],['Chin return',warm]]){
      mesh(head,panel(T,name),m,name);
    }
    // The fitted grille centers form a repeatable local datum for the static
    // photo angles. The head pivots at the neck and has no simulated motor.
    function assembly(label,x,y,z){
      const g=new T.Group();g.name=label;
      g.position.set(x*unit+eyes[0],y*unit+eyes[1],z*unit+eyes[2]);
      head.add(g);return g;
    }
    function turned(g,label,profile,material,n=72){
      const pts=profile.concat([profile[0]]).map(([r,z])=>new T.Vector2(r*unit,z*unit));
      const geo=new T.LatheGeometry(pts,n);geo.rotateX(Math.PI/2);
      return mesh(g,geo,material,label);
    }
    function disk(g,label,r,z0,z1,material,n=64){
      const geo=new T.CylinderGeometry(r*unit,r*unit,(z1-z0)*unit,n);geo.rotateX(Math.PI/2);
      const o=mesh(g,geo,material,label);o.position.z=(z1+z0)*unit/2;return o;
    }
    function bead(g,label,r,z,thick,material){
      const o=mesh(g,new T.TorusGeometry(r*unit,thick*unit,8,72),material,label);
      o.position.z=z*unit;return o;
    }
    function plate(g,label,outline,d,z,material,bevel=.35){
      const shape=new T.Shape();
      for(const [j,[x,y]] of outline.entries())shape[j?'lineTo':'moveTo'](x*unit,y*unit);
      shape.closePath();
      const geo=new T.ExtrudeGeometry(shape,{depth:d*unit,bevelEnabled:bevel>0,bevelSize:bevel*unit,bevelThickness:bevel*unit,bevelSegments:2});
      const o=mesh(g,geo,material,label);o.position.z=z*unit;return o;
    }
    // Head-side bearing cup. The neck itself belongs to the chassis.
    const shoe=turned(head,'Head flange',[[30,0],[42.8,0],[45,.85],[45,5.25],[44,6.3],[38,6.3],[35,9],[30,9]],band);
    shoe.rotation.x=-Math.PI/2;
    for(const sign of [-1,1]){
      // Source side names are translated to anatomical sides by exterior.js.
      const side=sign<0?'Left':'Right';
      const e=assembly(side+' eye',sign*33.45,0,0);
      e.rotation.y=sign*.0265;e.rotation.x=.065;e.rotation.z=sign<0?.029:.098;
      turned(e,side+' socket wall',[
        [24,-55],[27.6,-54],[28.35,-38],[28.35,-6.5],[28.92,-4.8],
        [28.92,-3.2],[27.5,-2.6],[21,-2.6],[21,-7],[24,-20]
      ],band);
      turned(e,side+' bright socket edge',[
        [27.8,-4.2],[29.65,-4.2],[30,-3.9],[30,-2.85],[29.8,-2.62],[27.8,-2.62]
      ],chrome);
      turned(e,side+' raised eye bezel',[
        [17.05,-6.3],[24,-6.3],[24,-3.2],[29.3,-3.2],[29.94,-2.8],[30,-2.2],
        [30,-1.44],[29.92,-.8],[29.6,-.34],[29.1,-.08],[28.6,0],[28.1,-.03],[27.4,-.5],
        [26.32,-1.9],[25.6,-2.3],[24.6,-2.44],[22.25,-2.44],[21.45,-2.22],
        [20.2,-1.51],[19.4,-1.20],[18.4,-1.20],[17.7,-1.4],[17.15,-2.02],[17.05,-2.8]
      ],eye);
      bead(e,side+' outer grille line',28.91,-.20,.325,edges);
      bead(e,side+' inner grille line',18.4,-1.35,.265,edges);
      disk(e,side+' dark eye well',20.9,-10,-7.4,dark);
      // Five raised vertical ribs split the circular aperture into six slots.
      for(let i=-2;i<=2;i++){
        const x=i*5.34, half=.955;
        const y=Math.sqrt(17.92**2-x*x);
        plate(e,side+' grille rib',[
          [x-half,-y],[x+half,-y],[x+half,y],[x-half,y]
        ],1.46,-4.49,ribs,.19);
      }
      const ear=assembly(side+' ear',sign*88.1,-27.4,-164.45);
      ear.rotation.y=sign*Math.PI/2;
      // Local +Z follows the ear shaft. The open notch above the jaw strut
      // and the gap above each circular backplate are visible from the front.
      function wing(label,path,t,z,m,bevel=.42){
        return plate(ear,side+' '+label,path.map(([forward,height])=>[-sign*forward,height]),t,z,m,bevel);
      }
      wing('suspension cheek',[[9,-49],[41,-22],[64,-34],[73,-42],[63,-47],[68,-87],[31,-86],[11,-63]],6,-14.5,deep,.8);
      wing('lower gold bracket',[[5,-42],[34,-17],[58,-21],[76,-37],[78,-41],[60,-42],[67,-87],[30,-85],[8,-62]],4.5,-8.7,gold,.7);
      wing('bracket inset',[[12,-41],[36,-22],[56,-24],[70,-36],[55,-37],[61,-82],[33,-81],[13,-59]],1.1,-4.1,deep,.32);
      wing('bracket enamel',[[15,-42],[37,-25],[54,-27],[64,-34],[52,-35],[57.8,-79],[34,-78],[16,-58]],.85,-3.06,temple,.25);
      disk(ear,side+' recessed backing',61.2,-22,-3.5,deep);
      disk(ear,side+' dark opening return',74.5,-22.7,-13.2,dark).position.y=11.8*unit;
      disk(ear,side+' shaft spacer',47,-31.5,-22.7,band);
      turned(ear,side+' gold ear base',[
        [34,-7],[59,-7],[61.4,-5],[61.85,-4.2],[61.85,-1.3],[61.24,-.4],
        [60.65,0],[58.1,0],[57.4,-.30],[54.2,-.30],[53.1,-.71],[47.5,-.8],[46,0],[34,0]
      ],gold,96);
      turned(ear,side+' ear gasket',[[34,-1],[54,-1],[54.4,.4],[54.3,1.8],[52.8,2.8],[34,2.8]],deep);
      turned(ear,side+' flared ear rim',[
        [40.2,2],[52,2],[52.5,2.3],[52.6,3.4],[52.6,6.8],[52.4,7.9],[52.1,8.8],
        [45.3,18.7],[44.7,19.3],[44.16,19.6],[43,19.6],[42.4,19.4],[41.9,18.8],[41.9,12.5],[40.2,12]
      ],green,96);
      bead(ear,side+' ear lip',43.6,19.35,.59,edges);
      turned(ear,side+' circular recess',[[30,3],[41.8,3],[41.8,13],[41.65,17.2],[40.9,17.3],[36.3,13.7],[30,13.7]],band);
      turned(ear,side+' stepped medallion',[
        [6.1,2.8],[33.4,2.8],[33.4,13.4],[33.2,14.3],[32.5,14.9],[31.7,15.1],
        [27.2,15.1],[26.8,14.9],[26.3,14.1],[26.3,11.2],[25.9,10.9],[19.1,10.9],
        [18.7,11.1],[18.7,15.5],[18.35,16.2],[17.5,16.6],[6.1,16.6]
      ],hub,80);
      turned(ear,side+' medallion groove',[[18.85,11.2],[25.6,11.2],[25.6,11.5],[18.85,11.5]],band);
      turned(ear,side+' stepped hub ring',[[19.45,11.45],[24.9,11.45],[24.9,11.9],[24.3,12.6],[20.1,12.6],[19.45,12.1]],hub);
      bead(ear,side+' medallion bright edge',26.8,14.7,.42,gold);
      disk(ear,side+' ear boss',7.55,15.7,19.8,hub);
      bead(ear,side+' ear boss rolled rim',7.08,19.69,.53,hub);
      disk(ear,side+' ear boss crown',5.84,19.35,20.45,gold);
      if(sign<0){
        wing('upper locating tab',[[-5,45],[4,45],[7,70],[-3,70]],3.8,6.5,band,.5);
      }
    }
    return head;
  }
  // Apply the clear coat after workshop lighting has installed its occlusion
  // shader. The surface variation is procedural and stays attached to each
  // panel as the camera moves. Mipmapping removes subpixel sparkle at distance.
  function finishLighting(head){
    const T=window.THREE;
    if(!T?.DataTexture||!head)return;
    const settings={
      'Gold face':[0xedd490,.975,.107,1.34,1.0],
      'Brushed gold return':[0xe3c886,.966,.142,1.22,.86],
      'Gold ear medallion':[0xecd396,.955,.16,1.22,1.05],
      'Metallic green temple':[0x5a9984,.89,.127,1.11,1.16],
      'Dark green brow insert':[0x657361,.73,.151,1.07,1.16],
      'Green plated ear ring':[0x639787,.90,.136,1.29,1.18],
      'Anodized green eyepiece':[0x435d59,.75,.219,1.08,1.06],
      'Polished green edge':[0x5c907c,.916,.160,1.33,1.02],
      'Burnished socket':[0x454342,.891,.177,.97,1.08],
      'Dark green grille bars':[0x48615b,.58,.241,1.02,1.03],
      'Recess under ring':[0x4a4c42,.70,.307,1.01,.68]
    };
    const size=128,rgba=new Uint8Array(size*size*4);
    let seed=0x135fad28;
    for(let i=0;i<rgba.length;i++){
      seed=Math.imul(seed,1664525)+1013904223|0;
      rgba[i]=seed>>>24;
    }
    const texture=new T.DataTexture(rgba,size,size,T.RGBAFormat);
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
    texture.generateMipmaps=texture.needsUpdate=true;
    const seen=new Set();
    head.traverse(o=>{
      const m=o.material;
      if(!m||seen.has(m)||!settings[m.name])return;
      seen.add(m);
      const [hex,metal,roughness,gain,strength]=settings[m.name];
      m.color.setHex(hex).convertSRGBToLinear();
      m.metalness=metal;m.roughness=roughness;m.envMapIntensity=gain;
      const goldFinish=['Gold face','Brushed gold return','Gold ear medallion'].includes(m.name);
      const base=goldFinish?null:m.onBeforeCompile;
      const key=m.customProgramCacheKey();
      m.customProgramCacheKey=()=>key+'|Professor finish 1';
      m.onBeforeCompile=(program,renderer)=>{
        if(base)base.call(m,program,renderer);
        program.uniforms.panelFinish={value:texture};
        program.uniforms.panelGrain={value:strength};
        const varying='varying vec3 vPanelPoint;\nvarying vec3 vPanelNormal;\n';
        program.vertexShader=varying+program.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vPanelPoint=position;vPanelNormal=normal;
        `);
        program.fragmentShader='uniform sampler2D panelFinish;\nuniform float panelGrain;\n'+varying+`
          vec4 panelNoise(vec3 p,vec3 w){
            return texture2D(panelFinish,p.yz)*w.x+texture2D(panelFinish,p.zx)*w.y+texture2D(panelFinish,p.xy)*w.z-.5;
          }
        `+
          program.fragmentShader.replace('#include <normal_fragment_maps>',`
            #include <normal_fragment_maps>
            vec3 weights=pow(abs(normalize(vPanelNormal)),vec3(4.));
            weights/=dot(weights,vec3(1.));
            vec4 grain=panelNoise(vPanelPoint*22.6,weights);
            vec4 grainB=panelNoise(vPanelPoint*7.08,weights);
            vec4 waviness=panelNoise(vPanelPoint*1.43,weights);
            vec3 shift=panelGrain*(.031*grain.xyz+.021*grainB.xyz+.014*waviness.xyz);
            normal=normalize(normal+mat3(viewMatrix)*shift);
            roughnessFactor=clamp(roughnessFactor+panelGrain*(.043*grain.w+.026*grainB.w),.067,.88);
            diffuseColor.rgb*=1.+panelGrain*(.058*grainB.w+.095*waviness.w);
          `);
      };
    });
  }
  return Object.freeze({build,finishLighting});
})();
