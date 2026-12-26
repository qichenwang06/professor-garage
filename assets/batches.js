/* Render identical rigid runs together while retaining each source occurrence for
   CAD, ray casting and mechanism tests. No joint crosses a batch boundary. */
'use strict';
window.buildBatches=function buildBatches({T,robot,arms,exterior}){
 const roots=new Set([robot]),single=new Set();
 for(const g of Object.values(exterior))if(g?.isObject3D)roots.add(g);
 for(const g of exterior.head.children)if(g.userData.cover)roots.add(g);
 if(exterior.linkage){
   for(const g of Object.values(exterior.linkage.roots))roots.add(g);
   roots.add(exterior.linkage.moving);
 }
 for(const o of exterior.strap.children)if(['Back clasp and medal','Early shoulder loop'].includes(o.name))roots.add(o);
 for(const name of ['Front service leads','Tied service leads']){
    const g=robot.getObjectByName(name);if(g)roots.add(g);
 }
 for(const a of Object.values(arms)){
   for(const root of [a.shoulder,a.d.gearA,a.d.gearB,a.d.bankA,a.d.bankB,a.carrier,a.output,
         a.horn,a.pushrod,a.elbow,a.forearm,a.wrist,a.inputGear,a.backplate])if(root)roots.add(root);
   // The reference views with the yokes removed also omit the split
   // collars and journals. Keep each removable piece out of shared draws.
   for(const child of a.support.children)if(/^(Transverse shaft stop|Exposed transverse axle end|Yoke journal)$/.test(child.name)){
     roots.add(child);single.add(child);
   }
   for(const motor of [a.a,a.b,a.c,a.elbowServo,a.foreServo,a.wristServo])if(motor?.shaft)roots.add(motor.shaft);
   for(const o of [a.lowWheel.wheel,a.highWheel.wheel,a.backplate])single.add(o);
 }
 for(const root of exterior.waistModel?.roots||[])roots.add(root);
 const packets=new Map(),batches=[];
 robot.updateMatrixWorld(true);
 robot.traverseVisible(m=>{
    if(!m.isMesh||m.isInstancedMesh||single.has(m)||m.userData.cadKey||m.userData.flexible)return;
    const geo=m.geometry,mat=m.material;
    if(!geo?.attributes.normal||!geo?.attributes.position||Array.isArray(mat)||!mat?.isMeshStandardMaterial||mat.map||mat.vertexColors||mat.transparent||mat.alphaMap||mat.normalMap||mat.emissiveMap||mat.roughnessMap)return;
    if(geo.attributes.normal.normalized||geo.attributes.normal.isInterleavedBufferAttribute)return;
    let root=m.parent;
    while(root&&!roots.has(root))root=root.parent;
    if(!root)return;
    const key=[root.id,mat.id,m.castShadow,m.receiveShadow].join('/');
    if(!packets.has(key))packets.set(key,{root,mat,meshes:[]});
    packets.get(key).meshes.push(m);
 });
 let sources=0;
 for(const {root,mat,meshes} of packets.values()){
   if(meshes.length<3)continue;
   const inv=new T.Matrix4().copy(root.matrixWorld).invert();
   const count=meshes.reduce((s,m)=>s+m.geometry.attributes.position.count,0);
   const indices=meshes.reduce((s,m)=>s+(m.geometry.index?.count||m.geometry.attributes.position.count),0);
   const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3*count),3),normal=new T.BufferAttribute(new Float32Array(3*count),3);
   const tri=new T.BufferAttribute(count>65534?new Uint32Array(indices):new Uint16Array(indices),1);
   let start=0,at=0;
   const matrix=new T.Matrix4(),n=new T.Matrix3(),v=new T.Vector3();
   for(const m of meshes){
     matrix.multiplyMatrices(inv,m.matrixWorld);n.getNormalMatrix(matrix);
     const g=m.geometry,p=g.attributes.position,b=g.attributes.normal;
     for(let i=0;i<p.count;i++){
       v.fromBufferAttribute(p,i).applyMatrix4(matrix);pos.setXYZ(i+start,v.x,v.y,v.z);
       v.fromBufferAttribute(b,i).applyMatrix3(n).normalize();normal.setXYZ(i+start,v.x,v.y,v.z);
     }
     const len=g.index?.count||p.count,reverse=matrix.determinant()<0;
     for(let j=0;j<len;j++){
       const ix=reverse?(j%3===2?j-1:j%3===1?j+1:j):j;
       tri.setX(at++,start+(g.index?g.index.getX(ix):ix));
     }
     start+=p.count;sources++;
     m.layers.set(2);
   }
   geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setIndex(tri);
   geo.computeBoundingSphere();
   const m=new T.Mesh(geo,mat);m.castShadow=meshes[0].castShadow;m.receiveShadow=meshes[0].receiveShadow;
   m.name='Draw group';m.userData.renderBatch=true;root.add(m);
   batches.push({mesh:m,sources:meshes});
 }
 return {batches,sources};
};
