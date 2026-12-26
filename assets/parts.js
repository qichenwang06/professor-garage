// The Professor · shared build space. +Y up, +Z forward, robot left is +X.
// Input geometry is in metres. Each CAD occurrence is exported in millimetres.
'use strict';
const T=THREE, rad=Math.PI/180, scene=new T.Scene();
const robot=new T.Group();
robot.name='Professor';
scene.add(robot);
const mats={
 black:new T.MeshStandardMaterial({color:0x242b2b,roughness:.43,metalness:.35}),
 red:new T.MeshStandardMaterial({color:0x9e3544,roughness:.35,metalness:.55}),
 steel:new T.MeshStandardMaterial({color:0xc0c7c3,roughness:.28,metalness:.75}),
 ivory:new T.MeshStandardMaterial({color:0xd0cebf,roughness:.64}),
 brass:new T.MeshStandardMaterial({color:0xa88c46,metalness:.7,roughness:.3}),
 gear:new T.MeshStandardMaterial({color:0x444849,metalness:.16,roughness:.62,side:T.DoubleSide}),
 dark:new T.MeshStandardMaterial({color:0x101c20,roughness:.23}),
 active:new T.MeshStandardMaterial({color:0x71b598,emissive:0x183c2c,metalness:.5,roughness:.4})
};
// The source colors are specified in sRGB. Three r128 shades its materials in linear space.
for(const m of Object.values(mats))m.color.convertSRGBToLinear();
const pickable=[],axisMarks=[],shellParts=[],arms={};
function mesh(g,m,p,parent=scene){const o=new T.Mesh(g,m);o.position.set(...p);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,m,p,parent){return mesh(new T.BoxGeometry(w,h,d),m,p,parent)}
function cylinder(r,h,m,p,parent,axis='y',r2=r){const o=mesh(new T.CylinderGeometry(r2,r,h,32),m,p,parent);if(axis==='x')o.rotation.z=-Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
function group(parent,p=[0,0,0]){const g=new T.Group();g.position.set(...p);parent.add(g);return g}
function rod(a,b,r,m,parent){const o=cylinder(r,1,m,[0,0,0],parent);updateRod(o,new T.Vector3(...a),new T.Vector3(...b));return o}
function updateRod(o,a,b){o.position.copy(a).add(b).multiplyScalar(.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())}
function cable(parent,points,material=mats.black,r=.0015){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,5,false),material,[0,0,0],parent)}
function axis(parent,which){const a=new T.Vector3(),b=new T.Vector3();a[which]=-.075;b[which]=.075;const o=rod(a.toArray(),b.toArray(),.0017,mats.active,parent);o.visible=false;axisMarks.push(o)}

const hardware = Object.freeze({
  shoulderY:1.380, sprocketX:.108, plateX:.186, shelfY:1.296,
  pitch:.00635, teeth:[16,24], chainLinks:42, chainLeanDeg:28,
  bevel:[15,30,15], forearm:[11,11],
  referenceChest:[.351,.205], chestScale:.696
});
function assemble() {
  const exterior=window.buildExterior ? window.buildExterior() : {};
  for(const name of ['head','torso']) if(exterior[name] && !shellParts.includes(exterior[name]))shellParts.push(exterior[name]);
  makeArm('left',1);
  makeArm('right',-1);
  for (const a of Object.values(arms)) {
    a.q[5]=0;
    applyArm(a);
  }
  exterior.waistModel?.mount();
  robot.updateMatrixWorld(true);
  if(window.mapProfessorDrives)exterior.actuators=window.mapProfessorDrives(exterior);
  return exterior;
}
