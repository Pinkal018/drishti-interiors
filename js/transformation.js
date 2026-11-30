/* Drishti Interiors — before & after page */
(function () {
  'use strict';
  var T = window.TRANSFORMATIONS || [];
  var ba = document.querySelector('figure.ba');
  if (!ba || !T.length) return;
  var range = ba.querySelector('.ba-range');
  var imgs = ba.querySelectorAll('img');
  var before = imgs[0], after = imgs[1];
  var meta = document.querySelector('.tmeta');
  var cards = document.querySelectorAll('.tcard p');
  var tabs = document.querySelectorAll('.ttab');
  var stepBtns = document.querySelectorAll('[data-step]');
  var count = document.querySelector('.tstep .pcount');
  var cur = 0, dragging = false;
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function set(v) {
    v = clamp(v, 0, 100);
    ba.style.setProperty('--split', v.toFixed(2) + '%');
    range.value = String(Math.round(v));
    range.setAttribute('aria-valuetext', Math.round(v) + '% before, ' + (100 - Math.round(v)) + '% after');
  }
  function fromEvent(e) { var r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
  ba.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; dragging = true; try { ba.setPointerCapture(e.pointerId); } catch (err) {} fromEvent(e); });
  ba.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  ba.addEventListener('pointerup', function () { dragging = false; });
  ba.addEventListener('pointercancel', function () { dragging = false; });
  range.addEventListener('input', function () { set(parseFloat(range.value)); });

  function go(i) {
    var n = T.length;
    cur = (i + n) % n;
    var t = T[cur];
    before.src = t.before; before.alt = t.beforeAlt;
    after.src = t.after; after.alt = t.afterAlt;
    ba.style.cssText = t.ratio ? 'aspect-ratio: ' + t.ratio + '; max-width: calc(680px * ' + t.ratio + '); margin-left: auto; margin-right: auto' : '';
    meta.querySelector('.lbl').textContent = t.n + (t.project ? ' · ' + t.project : '');
    meta.querySelector('h2').textContent = t.room;
    cards[0].textContent = t.challenge; cards[1].textContent = t.approach; cards[2].textContent = t.result;
    Array.prototype.forEach.call(tabs, function (b, k) { b.classList.toggle('on', k === cur); b.setAttribute('aria-selected', k === cur ? 'true' : 'false'); });
    stepBtns[0].lastChild.textContent = T[(cur - 1 + n) % n].room;
    stepBtns[1].firstChild.textContent = T[(cur + 1) % n].room;
    if (count) count.textContent = t.n + ' / ' + pad2(n);
    set(50);
  }
  Array.prototype.forEach.call(tabs, function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-t')); }); });
  stepBtns[0].addEventListener('click', function () { go(cur - 1); });
  stepBtns[1].addEventListener('click', function () { go(cur + 1); });
  set(50);
})();
