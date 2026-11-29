(function () {
  // 3D is the default. Fall back to the 2D game (2d.html) when WebGL or ES modules are missing, or with ?2d.
  var ok = 'noModule' in HTMLScriptElement.prototype && !/[?&]2d\b/.test(location.search);
  if (ok) { try { var c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { ok = false; } }
  if (!ok) { var q = location.search; location.replace('2d.html' + q.replace(/[?&]2d\b/, '')); window.ZR_REDIRECT = 1; return; }
  window.ZR_3D = 1;
})();
