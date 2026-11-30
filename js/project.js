/* Drishti Interiors — project page: photo viewer */
(function () {
  'use strict';
  var photos = window.PHOTOS || [];
  var lb = document.querySelector('.lb');
  if (!lb || !photos.length) return;
  var img = lb.querySelector('img');
  var cap = lb.querySelector('.lb-cap');
  var cur = 0, opener = null;

  function show(i) {
    cur = (i + photos.length) % photos.length;
    var ph = photos[cur];
    img.src = ph.src;
    img.alt = ph.alt;
    cap.textContent = ph.room + ' · ' + (cur + 1) + ' / ' + photos.length;
  }
  function open(i, from) {
    opener = from || null;
    show(i);
    lb.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    lb.focus({ preventScroll: true });
  }
  function close() {
    lb.hidden = true;
    document.documentElement.style.overflow = '';
    if (opener) opener.focus({ preventScroll: true });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-lb]'), function (b) {
    b.addEventListener('click', function () { open(+b.getAttribute('data-lb'), b); });
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  lb.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'ArrowLeft') show(cur - 1);
  });
})();
