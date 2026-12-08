(function () {
  // mobile menu
  var btn = document.querySelector('.menu-btn');
  if (btn) btn.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) {
    if (document.body.classList.contains('nav-open') && !e.target.closest('.sidebar') && !e.target.closest('.menu-btn')) {
      document.body.classList.remove('nav-open');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  });

  // copy buttons
  document.querySelectorAll('.code .copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.parentElement.querySelector('pre').innerText;
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
      } else { fallback(text); done(); }
    });
  });
  function fallback(t) {
    var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  // TOC highlight
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var visible = {};
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var heads = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
      var current = null;
      for (var i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top < 120) current = heads[i].id;
      }
      if (!current && heads.length) current = heads[0].id;
      links.forEach(function (a) { a.classList.remove('active'); });
      if (current && map[current]) map[current].classList.add('active');
    }, { rootMargin: '0px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
  }

  // search
  var q = document.getElementById('q'), box = document.getElementById('results');
  var idx = window.SEARCH_INDEX || [];
  idx.forEach(function (s) { s._t = (s.title || '').toLowerCase(); s._x = (s.text || '').toLowerCase(); });
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(s, terms) {
    var out = esc(s);
    terms.forEach(function (t) {
      if (!t) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }
  var sel = -1;
  function run() {
    var v = q.value.trim().toLowerCase();
    if (v.length < 2) { box.hidden = true; return; }
    var terms = v.split(/\s+/).filter(Boolean);
    var res = [];
    idx.forEach(function (s) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], inT = s._t.indexOf(t) >= 0, inX = s._x.indexOf(t) >= 0;
        if (!inT && !inX) return;
        score += inT ? 5 : 1;
      }
      if (s._t.indexOf(v) >= 0) score += 10; else if (s._x.indexOf(v) >= 0) score += 3;
      res.push([score, s]);
    });
    res.sort(function (a, b) { return b[0] - a[0]; });
    res = res.slice(0, 25);
    if (!res.length) { box.innerHTML = '<div class="empty">No matches</div>'; box.hidden = false; return; }
    box.innerHTML = res.map(function (r) {
      var s = r[1], i = s._x.indexOf(terms[0]), snip = '';
      if (i >= 0) { var a = Math.max(0, i - 60); snip = (a > 0 ? '…' : '') + s.text.slice(a, i + 110) + '…'; }
      return '<a href="' + s.p + '#' + s.id + '"><div class="r-doc">' + esc(s.d) + '</div><div class="r-title">' + hl(s.title, terms) + '</div>' + (snip ? '<div class="r-snip">' + hl(snip, terms) + '</div>' : '') + '</a>';
    }).join('');
    box.hidden = false; sel = -1;
  }
  if (q) {
    q.addEventListener('input', run);
    q.addEventListener('focus', run);
    q.addEventListener('keydown', function (e) {
      var items = box.querySelectorAll('a');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = Math.max(0, Math.min(items.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)));
        items.forEach(function (a, i) { a.classList.toggle('sel', i === sel); });
        if (items[sel]) items[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        var t = items[sel >= 0 ? sel : 0]; if (t) location.href = t.getAttribute('href');
      } else if (e.key === 'Escape') { box.hidden = true; q.blur(); }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.search')) box.hidden = true; });
  }
})();
