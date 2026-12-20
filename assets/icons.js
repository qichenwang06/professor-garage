'use strict';
const glyphs={
  pair:'<rect x="2" y="4" width="8" height="16" rx="1.5"/><rect x="14" y="4" width="8" height="16" rx="1.5"/>',
  wipe:'<path d="M12 2v20M9 5H4Q2 5 2 7v10q0 2 2 2h5m6-14h5q2 0 2 2v10q0 2-2 2h-5M15 16l4-4M15 11l3-3"/>',
  fade:'<circle cx="9" cy="12" r="7"/><circle cx="15" cy="12" r="7"/><path d="M9 12q0 3 3 5t3-5-3-5q-3 2-3 5" fill="currentColor" stroke="none"/>',
  orbit:'<circle cx="12" cy="12" r="8"/><path d="M3.6 10C-8 16 19 21 22 12q0-1-1.5-2M15 13l3 2-2 3"/>',
  marks:'<circle cx="12" cy="12" r="8"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1"/>',
  arrowLeft:'<path d="m15 6-6 6 6 6"/>',arrowRight:'<path d="m9 6 6 6-6 6"/>',
  handle:'<path d="m7 8-4 4 4 4m10-8 4 4-4 4"/>',
  folder:'<path d="M2 8V5q0-1 1-1h6l2 3h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zm0 2h20"/>',
  play:'<path fill="currentColor" stroke-width="1.6" d="M6 4 20 12 6 20Z"/>',
  pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  wave:'<path d="M2 10v4m4-8v12M10 3v18m4-13v8m4-11v14m4-9v4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  layers:'<path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  camera:'<path d="M2 8q0-2 2-2h4l2-3h4l2 3h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z"/><circle cx="12" cy="13" r="4"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
  minimize:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
  down:'<path d="m6 9 6 6 6-6"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>',
  sliders:'<path d="M2 5h5m5 0h10M2 12h12m5 0h3M2 19h2m5 0h13"/><circle cx="9.5" cy="5" r="2.5"/><circle cx="16.5" cy="12" r="2.5"/><circle cx="6.5" cy="19" r="2.5"/>',
  reset:'<path d="M3 4v6h6M4 9a8.5 8.5 0 1 1 .5 7"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  motor:'<path d="M2 8h3m14 0h3M2 16h3m14 0h3M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><circle cx="12" cy="12" r="3"/><path d="M12 9V2"/>',
  home:'<path d="M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9"/>'
};
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24">'+glyphs[key]+'</svg>'}
document.querySelectorAll('i[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
