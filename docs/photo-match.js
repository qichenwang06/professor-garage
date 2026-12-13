'use strict';
(() => {
  const data=window.photoReport, ids=Object.keys(data), $=id=>document.getElementById(id);
  const select=$('views'),areas=['head','chest','full'],films=Array.from(document.querySelectorAll('.film'));
  const region={head:'Head',front:'Front chest',rear:'Rear chest',supplement:'Detail'};
  let key='',view='head';
  const headStroke=n=>/^(outer|chin|seam|eye)/.test(n);
  const areaOf=name=>headStroke(name)?'head':'chest';
  const activeHash=()=>location.hash.slice(1).split('/');
  const areaKey=k=>k==='head'?'head':'chest';
  const scope=(v,a)=>v.scores.filter(r=>a==='full'||areaKey(r[0])===a);
  ids.forEach(k=>select.add(new Option(k+' · '+data[k].name,k)));
  const digits=x=>x.toFixed(1);
  function choose(newKey,crop){
    const id=ids.includes(newKey)?newKey:ids[0];
    const v=data[id], a=areas.includes(crop)&&scope(v,crop).length?crop:v.head?'head':'chest';
    key=id;view=a;select.value=id;
    const chosen=scope(v,a);
    $('name').textContent=id+' · '+v.name;
    $('detail').textContent=v.notes;
    $('counter').textContent=String(ids.indexOf(id)+1).padStart(2,'0')+' / '+ids.length+'  ·  '+v.side;
    $('lens').textContent=digits(v.fov)+'° vertical field of view';
    $('tags').textContent=v.bodyMarks+' body marks'+(v.headMarks?'  ·  '+v.headMarks+' head marks':'');
    for(const k of ['actual','live'])$(k).href='../index.html#match/'+id;
    for(const k of areas){
      $(k).hidden=scope(v,k).length===0;
      $(k).setAttribute('aria-pressed',String(k===a))
    }
    $('chest').textContent=id==='A025'?'Shoulder':id==='A027'?'Arch':'Chest';
    $('score').replaceChildren();
    for(const [name,previous,after,p90,inside] of chosen){
      const row=$('score').insertRow();
      for(const text of [region[name],digits(previous),digits(after),digits(p90),digits(inside)+'%'])row.insertCell().textContent=text;
    }
    $('note').textContent='Distances in pixels, normalized to a 1,056 px long edge.'+
      (chosen.some(r=>r[0]==='supplement')?' This detail is excluded from the pooled result.':'');
    const lines=v.lines.filter(([n])=>a==='full'||areaOf(n)===a);
    const w=v.w,h=v.h;
    // Expand one shared crop to include every measured edge. Never squeeze an axis.
    let box=[0,0,w,h];
    if(a!=='full'){
      const [cx,cy,sw,sh]=v[a], pts=lines.flatMap(([_,s])=>s.split(' ').map(q=>q.split(',').map(Number)));
      box=[Math.max(0,Math.min((cx-sw/2)*w,...pts.map(p=>p[0]-12))),
           Math.max(0,Math.min((cy-sh/2)*h,...pts.map(p=>p[1]-12))),
           Math.min(w,Math.max((cx+sw/2)*w,...pts.map(p=>p[0]+12))),
           Math.min(h,Math.max((cy+sh/2)*h,...pts.map(p=>p[1]+12)))];
    }
    const [x,y,ex,ey]=box, dx=ex-x,dy=ey-y;
    $('panes').style.setProperty('--ar',String(dx/dy));
    films.forEach((film,i)=>{
      const source='../previews/'+(i?'matched':'previous')+'/'+id+'.webp';
      const img=film.querySelector('img'),svg=film.querySelector('svg');
      if(img.getAttribute('src')!==source)img.src=source;
      img.alt=(i?'Revised':'Earlier')+' model at the '+id+' camera, '+v.name.toLowerCase();
      film.style.width=(w/dx*100)+'%';film.style.height=(h/dy*100)+'%';
      film.style.left=(-x/dx*100)+'%';film.style.top=(-y/dy*100)+'%';
      svg.setAttribute('viewBox',[0,0,w,h].join(' '));svg.setAttribute('preserveAspectRatio','none');
      svg.replaceChildren();
      for(const edge of [true,false])for(const [name,path] of lines){
        const shape=document.createElementNS('http://www.w3.org/2000/svg','polyline');
        shape.setAttribute('points',path);
        if(edge)shape.classList.add('edge');
        svg.append(shape);
      }
    });
    document.title=id+' · '+v.name+' | The Professor';
  }
  const navigate=(k,a)=>{
    const id=ids.includes(k)?k:ids[0];
    const suffix=a&&scope(data[id],a).length?'/'+a:'';
    const route='#'+id+suffix;
    if(location.hash!==route)location.hash=route;
    else choose(id,a)
  };
  const step=n=>navigate(ids[(ids.indexOf(key)+n+ids.length)%ids.length],view==='full'?'full':null);
  $('lines').onchange=e=>$('panes').classList.toggle('off',!e.target.checked);
  $('back').onclick=()=>step(-1);$('next').onclick=()=>step(1);
  select.onchange=()=>navigate(select.value);
  areas.forEach(a=>$(a).onclick=()=>navigate(key,a));
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  });
  window.addEventListener('hashchange',()=>choose(...activeHash()));
  document.querySelectorAll('.methods a[href^="#"]').forEach(a=>a.addEventListener('click',()=>document.querySelector('.viewer').scrollIntoView({block:'start'})));
  choose(...activeHash());
})();
