'use strict';
// The chart is a record of matched trials. The adjacent links open the live solver.
(()=>{
 const rows=/* tested trials */[{"id":18,"mate":20,"load":0,"axis":"pitch","free":{"shaft":18.847704193321594,"partner":18.89169150348025,"body":4.980725593641496,"torque":-0.8879060392791649,"reaction":0.0},"hold":{"shaft":15.747144755051803,"partner":15.589651940720918,"body":4.154692272040314,"torque":2.3598674020483075,"reaction":-3.2}},{"id":18,"mate":20,"load":160,"axis":"pitch","free":{"shaft":15.912786157119049,"partner":15.841134337655722,"body":4.198049864479332,"torque":2.185352749325536,"reaction":0.0},"hold":{"shaft":3.1722349829486807,"partner":3.034695814801435,"body":0.8371097313019453,"torque":3.2,"reaction":-3.174524123725713}},{"id":20,"mate":18,"load":0,"axis":"pitch","free":{"shaft":18.847704192076574,"partner":18.89169149147276,"body":4.9807255908220345,"torque":-0.8879060229388961,"reaction":0.0},"hold":{"shaft":15.74714473899081,"partner":15.589651942394209,"body":4.1546922744983315,"torque":2.35986676867712,"reaction":-3.2}},{"id":20,"mate":18,"load":160,"axis":"pitch","free":{"shaft":15.912786158405416,"partner":15.841134356921467,"body":4.198049869360858,"torque":2.185352671661732,"reaction":0.0},"hold":{"shaft":3.172234877126681,"partner":3.0346957101630463,"body":0.8371097048245058,"torque":3.2,"reaction":-3.174524019297455}},{"id":17,"mate":19,"load":0,"axis":"roll","free":{"shaft":18.169198647723338,"partner":17.724883024245923,"body":-3.2426590345864845,"torque":-0.17718441054342376,"reaction":0.0},"hold":{"shaft":15.22717548955294,"partner":14.451692081986542,"body":-2.686023406357158,"torque":2.9036950494252864,"reaction":-3.2}},{"id":17,"mate":19,"load":160,"axis":"roll","free":{"shaft":16.794329895269332,"partner":16.194921631101586,"body":-2.96594693752604,"torque":1.2625747862529826,"reaction":0.0},"hold":{"shaft":3.2920138500071725,"partner":2.847551983269069,"body":-0.5601590895534864,"torque":3.2,"reaction":-2.981949472071081}},{"id":19,"mate":17,"load":0,"axis":"roll","free":{"shaft":18.18312957123229,"partner":18.74216766922014,"body":-3.332010202242984,"torque":-0.1917728761813876,"reaction":0.0},"hold":{"shaft":14.957504984688468,"partner":14.854377974899379,"body":-2.7046109855193547,"torque":3.1860930478166867,"reaction":-3.2}},{"id":19,"mate":17,"load":160,"axis":"roll","free":{"shaft":16.704682660540247,"partner":16.980544260504324,"body":-3.030446126584475,"torque":1.3564531405543656,"reaction":0.0},"hold":{"shaft":3.2128840147282167,"partner":2.7965972869978946,"body":-0.5496603119096288,"torque":3.2,"reaction":-2.928567548461938}}];
 const el=id=>document.getElementById(id),drive=el('drive');
 let spring=true;
 const fmt=(v,units)=>v.toFixed(2).replace('-','−')+units;
 const view={18:'SideLink',20:'OtherLink',17:'Cradle',19:'Cradle'};
 function render(){
   const id=Number(drive.value),r=rows.find(q=>q.id===id&&!!q.load===spring);
   el('axis').textContent='Actual '+r.axis;
   for(const mode of ['Free','Hold']){
     const v=r[mode.toLowerCase()].body;
     el('angle'+mode).textContent=fmt(v,'°');
     el('bar'+mode).style.width=(Math.abs(v)/6*100)+'%';
     el('run'+mode).href='../index.html#'+view[id]+'&drives&trial'+id+(spring?'&spring':'')+(mode==='Hold'?'&hold':'');
   }
   const body=el('values');
   body.replaceChildren();
   for(const [field,name,units] of [['shaft','Shaft '+id,'°'],['partner','Shaft '+r.mate,'°'],['torque','Motor '+id,' N·m'],['reaction','Motor '+r.mate,' N·m']]){
     const tr=body.insertRow(),th=document.createElement('th');
     th.textContent=name;th.scope='row';tr.appendChild(th);
     for(const k of ['free','hold'])tr.insertCell().textContent=fmt(r[k][field],units);
   }
   el('context').textContent=(spring?'Spring stiffness of 160 N·m/rad':'Gravity and friction only')+' · 3.2 N·m per motor limit · Bars show lean magnitude on a 0–6° scale.';
   el('insight').textContent='With '+r.mate+' holding, the body leans '+fmt(Math.abs(r.free.body)-Math.abs(r.hold.body),'°')+' less '+(r.axis==='pitch'?'forward.':'to the left.');
   for(const k of ['load','bare'])el(k).setAttribute('aria-pressed',String(spring===(k==='load')));
 }
 drive.onchange=render;
 el('load').onclick=()=>{spring=true;render()};
 el('bare').onclick=()=>{spring=false;render()};
 render();
})();
