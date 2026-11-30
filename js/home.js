/* Drishti Interiors — homepage behaviour (no libraries) */
(function () {
  'use strict';
  var D = window.DRISHTI || { rooms: [], hot: [], intro: {} };
  var root = document.querySelector('.dr');
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var ref = function (name) { return document.querySelector('[data-ref="' + name + '"]'); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return (root ? root.clientWidth : window.innerWidth) < 640; };
  var navH = function () { return isMobile() ? 64 : 72; };

  /* ---------- menu ---------- */
  var menuBtn = $('.menu-btn');
  var menu = $('#mmenu');
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });

  /* ---------- in-page links ---------- */
  $$('[data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('data-go');
      var el = h === '#top' ? document.body : document.querySelector(h);
      if (!el) return;
      e.preventDefault();
      setMenu(false);
      var y = h === '#top' ? 0 : el.getBoundingClientRect().top + window.pageYOffset - navH() - 12;
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      /* the pinned walkthrough can change height while scrolling: settle once more */
      setTimeout(function () {
        if (h === '#top') return;
        var y2 = el.getBoundingClientRect().top + window.pageYOffset - navH() - 12;
        if (Math.abs(y2 - window.pageYOffset) > 40) window.scrollTo({ top: y2, behavior: 'auto' });
      }, reduced ? 50 : 900);
      if (h === '#enquiry-form') setTimeout(function () { var n = document.getElementById('f-name'); if (n) n.focus({ preventScroll: true }); }, 500);
      try { history.replaceState(null, '', h === '#top' ? location.pathname : h); } catch (err) {}
    });
  });

  /* ---------- walkthrough: the video follows the scroll ---------- */
  var wt = ref('wt'), frame = ref('frame'), video = ref('video');
  var sticky = wt ? $('.wt-sticky', wt) : null;
  var poster = $('.wt-poster'), loading = $('.wt-load'), hint = $('.wt-hint');
  var rooms = D.rooms || [];
  var FADE = 0.45;
  var dur = 0, ready = false, failed = false, p = 0, lastT = -1, seekBusy = false, seekAt = 0, lastFrame = 0, interacted = false;

  function innerH() { return window.innerHeight - navH() - (isMobile() ? 8 : 12); }
  function pinned() { return wt && wt.classList.contains('pin'); }
  function layout() {
    if (!wt || !sticky) return;
    if (!reduced && !failed) {
      wt.classList.add('pin');
      wt.style.height = Math.round(innerH() + window.innerHeight * (D.scrollLengthScreens || 8)) + 'px';
      sticky.style.height = innerH() + 'px';
    } else {
      wt.classList.remove('pin');
      wt.style.height = 'auto';
      sticky.style.height = isMobile() ? '700px' : '780px';
    }
  }
  function duration() {
    if (dur) return dur;
    var last = rooms[rooms.length - 1];
    return last ? Math.max(last.start + 1, Math.min(last.end, last.start + 4)) : 10;
  }
  function fail() {
    if (ready || failed) return;
    failed = true;
    if (poster) poster.hidden = false;
    if (loading) loading.hidden = true;
    layout();
  }
  function paint(t) {
    if (!frame) return;
    var titles = $$('.sc-t', frame), segs = $$('.seg i', frame);
    for (var i = 0; i < rooms.length; i++) {
      var rm = rooms[i], end = Math.min(rm.end, duration()), isLast = i === rooms.length - 1;
      var tin = i === 0 && rm.start <= 0 ? 1 : clamp((t - rm.start) / FADE, 0, 1);
      var tout = isLast && rm.end >= duration() ? 1 : clamp((end - t) / FADE, 0, 1);
      var o = tin * tout, el = titles[i];
      if (el) {
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
        el.style.transform = reduced ? 'none' : 'translate3d(0,' + ((1 - tin) * 40 - (1 - tout) * 20).toFixed(1) + 'px,0)';
        el.style.filter = reduced || o > 0.98 ? 'none' : 'blur(' + ((1 - o) * 8).toFixed(1) + 'px)';
      }
      if (segs[i]) segs[i].style.transform = 'scaleX(' + clamp((t - rm.start) / Math.max(0.1, end - rm.start), 0, 1).toFixed(3) + ')';
    }
  }
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = lastFrame ? clamp(now - lastFrame, 0, 80) : 16;
    lastFrame = now;
    var target = 0;
    if (pinned()) {
      var r = wt.getBoundingClientRect();
      target = clamp((navH() - r.top) / Math.max(1, r.height - innerH()), 0, 1);
    }
    var k = reduced ? 1 : 1 - Math.pow(0.0015, dt / 1000);
    p += (target - p) * k;
    if (Math.abs(target - p) < 0.0002) p = target;
    if (!interacted && p > 0.01 && hint) { interacted = true; hint.style.display = 'none'; }
    var t = p * Math.max(0, duration() - 0.05);
    if (video && ready && video.readyState >= 1) {
      if (seekBusy && now - seekAt > 300) seekBusy = false;
      if (!seekBusy && Math.abs(video.currentTime - t) > 0.01) {
        seekBusy = true; seekAt = now;
        try { video.currentTime = t; } catch (err) { seekBusy = false; }
      }
    }
    if (Math.abs(t - lastT) < 0.001) return;
    lastT = t;
    paint(t);
  }
  if (video) {
    video.muted = true; video.playsInline = true;
    video.addEventListener('loadedmetadata', function () {
      dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      ready = true; lastT = -1;
      if (loading) loading.hidden = true;
      layout();
    });
    video.addEventListener('seeked', function () { seekBusy = false; });
    video.addEventListener('error', fail);
    var src = video.getAttribute('data-src');
    var timer = setTimeout(fail, 20000);
    video.addEventListener('loadedmetadata', function () { clearTimeout(timer); });
    var direct = function () { video.src = src; video.load(); };
    /* fetch the whole file first so every frame can be reached instantly while scrubbing */
    if (window.fetch && window.URL && URL.createObjectURL && location.protocol !== 'file:') {
      fetch(src).then(function (res) { if (!res.ok) throw new Error(res.status); return res.blob(); })
        .then(function (blob) { video.src = URL.createObjectURL(blob); video.load(); })
        .catch(direct);
    } else { direct(); }
    /* some mobile browsers only paint seeked frames after one play() */
    var unlock = function () {
      document.removeEventListener('touchstart', unlock, true);
      document.removeEventListener('pointerdown', unlock, true);
      try { var pr = video.play(); if (pr && pr.then) pr.then(function () { video.pause(); }).catch(function () {}); } catch (err) {}
    };
    document.addEventListener('touchstart', unlock, true);
    document.addEventListener('pointerdown', unlock, true);
  }
  $$('.seg[data-room]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = +btn.getAttribute('data-room');
      var rm = rooms[i]; if (!rm || !pinned()) return;
      var pt = clamp((rm.start + FADE + 0.2) / duration(), 0, 1);
      var r = wt.getBoundingClientRect();
      var want = navH() - pt * (r.height - innerH());
      window.scrollBy({ top: r.top - want, behavior: reduced ? 'auto' : 'smooth' });
    });
  });
  layout();
  paint(0);
  window.addEventListener('resize', layout);
  requestAnimationFrame(loop);

  /* ---------- reveal on scroll + process steps ---------- */
  var reveal = ['work', 'ba2', 'details', 'services', 'about'].map(function (n) {
    var sec = ref(n); return sec ? (sec.querySelector('.wrap, .ba-wrap, .about-grid, :scope > div') || sec) : null;
  }).filter(Boolean);
  if (!reduced) {
    root.classList.add('anim');
    reveal.forEach(function (el) { el.classList.add('rv'); });
  }
  var steps = $$('.step');
  var proc = ref('proc');
  function onScroll() {
    var vh = window.innerHeight;
    reveal.forEach(function (el) { if (el.getBoundingClientRect().top < vh * 0.88) el.classList.add('is-in'); });
    if (proc) {
      var pr = proc.getBoundingClientRect();
      var tp = clamp((vh * 0.85 - pr.top) / Math.max(1, pr.height + vh * 0.3), 0, 1);
      var step = Math.min(3, Math.floor(tp * 4.4));
      steps.forEach(function (s, i) { s.classList.toggle('on', reduced || i <= step); });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- project row arrows ---------- */
  var row = ref('pjRow');
  $$('.arr').forEach(function (b, i) {
    b.addEventListener('click', function () {
      if (row) row.scrollBy({ left: (i === 0 ? -1 : 1) * row.clientWidth * 0.7, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  /* ---------- before / after slider ---------- */
  $$('figure.ba').forEach(function (ba) {
    var range = $('.ba-range', ba), dragging = false;
    function set(v) {
      v = clamp(v, 0, 100);
      ba.style.setProperty('--split', v.toFixed(2) + '%');
      if (range) { range.value = String(Math.round(v)); range.setAttribute('aria-valuetext', Math.round(v) + '% before, ' + (100 - Math.round(v)) + '% after'); }
    }
    function fromEvent(e) { var r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    ba.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; dragging = true; try { ba.setPointerCapture(e.pointerId); } catch (err) {} fromEvent(e); });
    ba.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    ba.addEventListener('pointerup', function () { dragging = false; });
    ba.addEventListener('pointercancel', function () { dragging = false; });
    if (range) range.addEventListener('input', function () { set(parseFloat(range.value)); });
    set(50);
  });

  /* ---------- design details ---------- */
  var panel = $('#det-panel');
  function pick(i) {
    $$('[data-hot]').forEach(function (b) {
      var on = +b.getAttribute('data-hot') === i;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('.det-layer').forEach(function (l) {
      var m = /mk(\d+)/.exec(l.className);
      var h = D.hot[i];
      l.classList.toggle('on', !!m && h && +m[1] === (h.mk != null ? h.mk : i));
    });
    var h = D.hot[i];
    if (panel && h) {
      $('.lbl', panel).textContent = 'Material';
      $('h3', panel).textContent = h.key;
      $('.det-why', panel).textContent = h.why;
    }
  }
  $$('[data-hot]').forEach(function (b) { b.addEventListener('click', function () { pick(+b.getAttribute('data-hot')); }); });

  /* ---------- enquiry form: opens the visitor's email app ---------- */
  var form = $('form.form'), sent = $('.sent');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var to = (form.getAttribute('action') || '').replace('mailto:', '');
      var subject = 'Project enquiry from ' + f.name.value;
      var bodyTxt = 'Name: ' + f.name.value + '\nEmail: ' + f.email.value + '\nType of space: ' + f.type.value + '\n\n' + f.message.value;
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyTxt);
      form.hidden = true;
      if (sent) sent.hidden = false;
    });
  }
  if (sent) {
    var again = $('button', sent);
    if (again) again.addEventListener('click', function () { form.reset(); form.hidden = false; sent.hidden = true; });
  }
})();
