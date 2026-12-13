// Offer the static guide and comparison gallery if the live view fails to load.
(() => {
  'use strict';
  let failed = false;
  function fallback() {
    const card = document.getElementById('loading');
    if (!card || card.hidden) return;
    failed = true;
    document.getElementById('opening').textContent =
      'The 3D workshop could not start. Check your connection and WebGL support, or explore the rendered views.';
    document.getElementById('alternatives').hidden = false;
  }
  window.addEventListener('error', e => {
    if (e.target?.tagName === 'SCRIPT' || e.message) fallback();
  }, true);
  window.addEventListener('load', () => {
    if (!failed && !document.getElementById('loading').hidden) fallback();
  });
  setTimeout(() => {
    const el = document.getElementById('alternatives');
    if (el && !document.getElementById('loading').hidden) el.hidden = false;
  }, 12000);
})();
