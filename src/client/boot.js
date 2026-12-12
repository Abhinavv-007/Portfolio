// Runs before first paint. Decides, from what the browser already knows, how
// this page should open, so nothing flashes before the main script arrives.
(function () {
  var d = document.documentElement;
  d.classList.add('js');

  var reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (reduce) d.classList.add('reduce');

  // Section links burn through the sheet. Product films and history
  // navigation keep the browser's directional slide where supported.
  // Set TURN to 'burn' to use the burn for story links as well.
  var TURN = 'sheet';
  var can = typeof CSSViewTransitionRule !== 'undefined' && 'onpagereveal' in window;
  var sheet = can && TURN === 'sheet';
  if (sheet) d.classList.add('has-sheet');

  function skip(vt) {
    // A skipped snapshot rejects ready, sometimes only when the browser
    // restores this document from the back-forward cache.
    vt.ready.catch(function () {});
    vt.skipTransition();
  }

  // Which way the sheet travels. Sections run left to right in the order of
  // the index; a story sits below its section. Each page leaves its place
  // behind for the next one to read.
  var seq = Number(d.getAttribute('data-seq')) || 0;
  function way(from, to) {
    if (!(from >= 0) || from === to) return 'forward';
    var deeper = (to % 10 ? 1 : 0) - (from % 10 ? 1 : 0);
    if (deeper) return deeper > 0 ? 'in' : 'out';
    return to > from ? 'forward' : 'back';
  }
  function note() { try { sessionStorage.setItem('from', String(seq)); } catch (e) {} }
  window.addEventListener('pagehide', note);
  window.addEventListener('pageswap', function (e) {
    note();
    if (!e.viewTransition) return;
    e.viewTransition.finished.catch(function () {});
    if (!sheet || reduce || d.classList.contains('is-burning')) { skip(e.viewTransition); return; }
    // The pointer's lens and label are not part of the sheet being carried off.
    d.classList.add('is-swapping');
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) d.classList.remove('is-swapping'); });

  // Resolves with the running transition, or null when the page simply opened.
  window.__reveal = new Promise(function (resolve) {
    if (!can) { resolve(null); return; }
    window.addEventListener('pagereveal', function (e) {
      var vt = e.viewTransition || null;
      if (vt && (!sheet || reduce || d.classList.contains('is-arriving'))) { skip(vt); vt = null; }
      if (vt) {
        var from = NaN;
        try { var kept = sessionStorage.getItem('from'); if (kept !== null) from = Number(kept); } catch (err) {}
        var dir = way(from, seq);
        var clear = function () { d.removeAttribute('data-sheet'); };
        d.setAttribute('data-sheet', dir);
        window.__sheet = { dir: dir, at: performance.now() };
        vt.finished.then(clear, clear);
      }
      resolve(vt);
    });
  });

  try {
    var turn = sessionStorage.getItem('turn');
    sessionStorage.removeItem('turn');
    var t = turn && JSON.parse(turn);
    if (t && !reduce && t.to === location.pathname + location.search && Date.now() - t.time < 15000) {
      window.__turn = t;            // where the burn was lit; turn.js reads it
      d.classList.add('is-arriving');
      d.style.setProperty('--turn-letter', JSON.stringify(String(t.letter || '')));
      d.style.setProperty('--turn-label', JSON.stringify(String(t.label || '')));
    } else if (!reduce && d.getAttribute('data-page') === 'front' && !sessionStorage.getItem('seen') && !/[?&]notitles\b/.test(location.search)) {
      d.classList.add('is-intro');
    }
    sessionStorage.setItem('seen', '1');
  } catch (e) {}

  // A story opens on its film in a dark room (pages/story-open.js). The room
  // is hung here, before first paint, so the sheet that slides in is already
  // dark instead of turning dark half way across. Same tests as env.js.
  try {
    var nav = performance.getEntriesByType('navigation')[0];
    var low = !!(navigator.connection && navigator.connection.saveData) ||
      (navigator.hardwareConcurrency || 4) <= 4 && (navigator.deviceMemory || 4) <= 2 ||
      /[?&]tier=low\b/.test(location.search);
    if (d.getAttribute('data-page') === 'story' && !reduce && !low && location.hash.length < 2 && !(nav && nav.type === 'back_forward')) {
      d.classList.add('will-open');
    }
  } catch (e) {}

  // If the main script never runs, show the page anyway.
  setTimeout(function () {
    if (!d.classList.contains('ready')) {
      d.classList.add('failsafe');
      d.classList.remove('is-intro', 'is-arriving', 'will-open');
    }
  }, 6000);
})();
