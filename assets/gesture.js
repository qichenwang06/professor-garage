// Broad poses estimated from IMG_4170. No recorded servo channels.
const frames=[
 [0,[0,0,7,0,0],[0,0,7,0,0]],
 [.7,[0,0,7,0,0],[0,0,7,0,0]],
 [3,[47,-53,70,12,8],[47,48,68,-18,-12]],
 [6,[48,-46,80,30,25],[51,51,69,-26,-18]],
 [9,[1,0,7,0,0],[1,0,7,0,0]],
 [14.9,[0,0,9,0,0],[0,0,6,0,0]],
 [18,[5,-45,63,28,10],[2,18,28,-7,0]],
 [21,[6,-43,59,22,14],[2,15,26,-7,0]],
 [24,[1,0,8,0,0],[1,0,8,0,0]],
 [30,[0,0,8,0,0],[0,0,8,0,0]],
 [33,[9,-18,26,12,7],[14,33,40,-15,-8]],
 [36,[9,-19,28,12,9],[11,26,35,-15,-6]],
 [39,[12,-16,36,18,8],[18,46,70,-32,-13]],
 [42,[1,0,8,0,0],[1,0,7,0,0]],
 [44.74,[0,0,7,0,0],[0,0,7,0,0]]
];
// Return targets only. The same shoulder interlock handles manual and recorded motion.
function gesturePose(seconds){
  const t=Math.max(0,Math.min(seconds,44.74));let k=0;while(k<frames.length-2&&t>frames[k+1][0])k++;
  const f=frames[k],g=frames[k+1],u=(t-f[0])/(g[0]-f[0]),s=u*u*(3-2*u);
  const at=i=>[...f[i].map((v,j)=>v+(g[i][j]-v)*s),0];
  return {left:at(1),right:at(2)};
}
