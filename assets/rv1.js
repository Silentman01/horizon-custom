/* Rivet sections: offer bar, gallery, bundles, rails, review dots, sticky bar. Adding to the cart is the theme's own product form. */
(function () {
  if (window.rv1Ready) return;
  window.rv1Ready = true;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var smooth = calm ? 'auto' : 'smooth';
  function all(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function once(s, fn) { all(s).forEach(function (e) { if (e.rv1On) return; e.rv1On = true; fn(e); }); }

  function nearest(t) {
    var best = 0, d = Infinity, pad = parseFloat(getComputedStyle(t).scrollPaddingLeft) || 0;
    [].forEach.call(t.children, function (c, i) {
      var x = Math.abs(c.offsetLeft - t.offsetLeft - pad - t.scrollLeft);
      if (x < d) { d = x; best = i; }
    });
    return best;
  }
  function go(t, i) {
    var c = t.children[Math.max(0, Math.min(i, t.children.length - 1))];
    if (c) t.scrollTo({ left: c.offsetLeft - t.offsetLeft - (parseFloat(getComputedStyle(t).scrollPaddingLeft) || 0), behavior: smooth });
  }
  /* Mouse drag: touch already scrolls by itself. */
  function drag(t) {
    var x = 0, from = 0, down = false, moved = false;
    t.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button) return;
      down = true; moved = false; x = e.clientX; from = t.scrollLeft;
    });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!moved && Math.abs(e.clientX - x) < 5) return;
      moved = true; t.classList.add('is-drag'); t.scrollLeft = from - (e.clientX - x);
    });
    addEventListener('pointerup', function (e) {
      if (!down) return;
      down = false;
      if (!moved) return;
      var dx = e.clientX - x, i = nearest(t);
      if (Math.abs(dx) > 40 && Math.abs(t.scrollLeft - from) > 10) {
        var c = t.children[i], off = c.offsetLeft - t.offsetLeft - t.scrollLeft;
        if (dx < 0 && off < -c.offsetWidth * 0.15) i++;
        if (dx > 0 && off > c.offsetWidth * 0.15) i--;
      }
      go(t, i);
      setTimeout(function () { t.classList.remove('is-drag'); }, calm ? 0 : 420);
    });
    t.addEventListener('dragstart', function (e) { e.preventDefault(); });
    t.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }
  function onScroll(t, fn) {
    var q = false;
    t.addEventListener('scroll', function () { if (q) return; q = true; requestAnimationFrame(function () { q = false; fn(); }); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(fn).observe(t);
    fn();
  }

  function bar(b) {
    var t = b.querySelector('.rv1-bar__t'), g = t.querySelector('.rv1-bar__g'), base = g.innerHTML;
    function fit() {
      g.innerHTML = base;
      var one = g.offsetWidth; if (!one) return;
      var n = Math.min(20, Math.ceil(b.offsetWidth / one)), h = '';
      for (var i = 0; i < n; i++) h += base;
      g.innerHTML = h;
      all('li', g).slice(all('li', g).length / n).forEach(function (l) { l.setAttribute('aria-hidden', 'true'); });
      while (t.children[1]) t.removeChild(t.children[1]);
      var c = g.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      all('a', c).forEach(function (a) { a.tabIndex = -1; });
      t.appendChild(c);
      b.style.setProperty('--dur', (g.offsetWidth / (Number(b.dataset.speed) || 50)) + 's');
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    var w = innerWidth; addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; fit(); } });
  }

  function count(c) {
    var n = c.querySelectorAll('b'), end = c.getAttribute('data-end') ? new Date(c.getAttribute('data-end')).getTime() : 0;
    function tick() {
      var now = new Date(), to = end || new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
      var s = Math.max(0, Math.floor((to - now.getTime()) / 1000));
      [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].forEach(function (v, i) { n[i].textContent = (v < 10 ? '0' : '') + v; });
    }
    tick(); setInterval(tick, 1000);
  }
  function gallery(g) {
    var t = g.querySelector('[data-rv1-track]'), s = g.querySelector('[data-rv1-strip]'), b = all('button', s);
    var p = g.querySelector('.rv1-prev'), n = g.querySelector('.rv1-next'), at = -1;
    drag(t); drag(s);
    b.forEach(function (x, i) { x.addEventListener('click', function () { go(t, i); }); });
    p.addEventListener('click', function () { go(t, at - 1); });
    n.addEventListener('click', function () { go(t, at + 1); });
    onScroll(t, function () {
      var i = Math.round(t.scrollLeft / (t.clientWidth || 1)); if (i === at) return; at = i;
      b.forEach(function (x, j) { x.setAttribute('aria-current', j === i); });
      p.disabled = i === 0; n.disabled = i === b.length - 1;
      var l = b[i] && b[i].parentNode; if (!l) return;
      s.scrollTo({ left: l.offsetLeft - s.offsetLeft - (s.clientWidth - l.offsetWidth) / 2, top: l.offsetTop - s.offsetTop - (s.clientHeight - l.offsetHeight) / 2, behavior: smooth });
    });
  }

  function rail(r) {
    var t = r.querySelector('[data-rv1-rail]'), p = r.querySelector('.rv1-prev'), n = r.querySelector('.rv1-next'), d = r.querySelector('[data-rv1-dots]'), pages = 0, per = 1;
    if (!t || !t.children.length) return;
    drag(t);
    function step() { return Math.max(1, Math.floor((t.clientWidth + 20) / (t.children[0].offsetWidth || 1))); }
    if (p) p.addEventListener('click', function () { go(t, nearest(t) - step()); });
    if (n) n.addEventListener('click', function () { go(t, nearest(t) + step()); });
    onScroll(t, function () {
      if (p) p.disabled = t.scrollLeft < 4;
      if (n) n.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 4;
      if (!d) return;
      per = step(); var c = Math.ceil(t.children.length / per);
      if (c !== pages) {
        pages = c; d.innerHTML = '';
        for (var i = 0; i < c; i++) (function (i) {
          var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', (i + 1) + ' / ' + c);
          x.addEventListener('click', function () { go(t, i * per); }); d.appendChild(x);
        })(i);
        d.hidden = c < 2;
      }
      var on = t.scrollLeft > t.scrollWidth - t.clientWidth - 4 ? c - 1 : Math.round(nearest(t) / per);
      all('button', d).forEach(function (x, i) { x.setAttribute('aria-current', i === on); });
    });
  }

  function bundles(f) {
    function sync() {
      var i = f.querySelector('input[name=quantity]:checked'); if (!i) return;
      var box = f.closest('.rv1-b') || document, now = box.querySelector('[data-rv1-now]'), was = box.querySelector('[data-rv1-was]'), save = box.querySelector('[data-rv1-save]');
      if (now) now.textContent = i.dataset.now;
      if (was) { was.textContent = i.dataset.was; was.hidden = !i.dataset.save; }
      if (save) { save.textContent = i.dataset.save; save.hidden = !i.dataset.save; }
      all('[data-rv1-picked]').forEach(function (e) { e.textContent = i.dataset.name; });
    }
    f.addEventListener('change', sync); sync();
    var v = f.querySelector('[data-rv1-variant]');
    if (v) v.addEventListener('change', function () { var u = new URL(location.href); u.searchParams.set('variant', v.value); location.href = u; });
  }

  /* Horizon scrolls .page-wrapper on desktop and the window on mobile, so the scroll listener sits on the document in capture. */
  function sticky(k) {
    var f = document.querySelector('[data-rv1-form]'), foot = document.querySelector('.shopify-section-group-footer-group'), q = false;
    if (!f) return;
    function show() {
      q = false;
      k.classList.toggle('is-on', f.getBoundingClientRect().bottom < 0 && !(foot && foot.getBoundingClientRect().top < innerHeight));
    }
    function ask() { if (!q) { q = true; requestAnimationFrame(show); } }
    document.addEventListener('scroll', ask, { capture: true, passive: true });
    addEventListener('resize', ask);
    show();
  }

  function init() {
    once('[data-rv1-bar]', bar);
    once('[data-rv1-count]', count);
    once('[data-rv1-gallery]', gallery);
    once('[data-rv1-railbox]', rail);
    once('[data-rv1-form]', bundles);
    once('[data-rv1-sticky]', sticky);
    once('[data-rv1-to]', function (a) {
      a.addEventListener('click', function (e) {
        var to = document.querySelector(a.dataset.rv1To); if (!to) return;
        e.preventDefault(); to.scrollIntoView({ behavior: smooth, block: 'start' });
      });
    });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && !calm) { var p = e.target.play(); if (p) p.catch(function () {}); } else e.target.pause(); });
      }, { threshold: 0.25 });
      once('.rv1-u__m video', function (x) { x.muted = true; io.observe(x); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('shopify:section:load', init);
})();
