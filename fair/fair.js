/* A Century of Progress deep dive: starlight, walk the fair, read an object, order, quick check.
   Answers and progress are kept by the site's own save feature through the form's fields. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s) }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)) };
  function fire(el) { try { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })) } catch (e) {} }

  // gallery rail
  var links = $$('.cp-rail a'), secs = links.map(function (a) { return $(a.getAttribute('href')) });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a, i) { if (secs[i] === e.target) { a.setAttribute('aria-current', 'true'); var r = a.parentNode.parentNode; r.scrollLeft = Math.max(0, a.offsetLeft - 40) } else a.removeAttribute('aria-current') })
      })
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) io.observe(s) })
  }

  // starlight
  var star = $('#cp-star'), sb = $('#cp-starbtn'), sm = $('#cp-starmsg');
  if (sb) sb.addEventListener('click', function () {
    var on = star.classList.toggle('on');
    sb.textContent = on ? 'Turn the lights off' : 'Catch the starlight';
    sm.textContent = on ? 'The starlight hits the cell, the signal travels the wire, and the fair lights up.' : 'The fair is dark. The telescope is pointed at Arcturus.'
  });

  // walk the fair
  var tabs = $$('.cp-stops [role=tab]'), wv = $('#cp-walk'), wc = $('#cp-walkcount');
  function seenSet(inp) { return (inp.value || '').split(',').filter(Boolean) }
  function walkPaint() {
    var s = seenSet(wv); tabs.forEach(function (t) { t.classList.toggle('seen', s.indexOf(t.id) >= 0) });
    $$('.cpm-stop').forEach(function (m) { m.classList.toggle('seen', s.indexOf(m.dataset.tab) >= 0) });
    wc.textContent = 'Stops visited: ' + s.length + ' of ' + tabs.length + (s.length === tabs.length ? '. You walked the whole fair.' : '')
  }
  function pick(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on });
    var s = seenSet(wv); if (s.indexOf(t.id) < 0) { s.push(t.id); wv.value = s.join(','); fire(wv) }
    walkPaint(); if (focus) t.focus()
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t) });
    t.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true) }
    })
  });

  // map layers and map stops
  var lays = $$('.cp-mapbar button');
  lays.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
      $$('.lay-' + b.dataset.lay).forEach(function (g) { on ? g.removeAttribute('hidden') : g.setAttribute('hidden', '') });
      $$('.cp-key [data-k="' + b.dataset.lay + '"]').forEach(function (k) { k.hidden = !on })
    })
  });
  $$('.cpm-stop').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); var t = $('#' + a.dataset.tab); pick(t); $('#g3').scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { t.focus({ preventScroll: true }) }, 500) })
  });

  // read an object
  $$('[data-obj]').forEach(function (o) {
    var card = $('[data-card]', o), cnt = $('[data-count]', o), inp = $('[data-seen]', o), dots = $$('.cp-dot', o), views = $$('.cp-views button', o);
    function paint() {
      var s = seenSet(inp); dots.forEach(function (d) { d.classList.toggle('seen', s.indexOf(d.dataset.n) >= 0) });
      cnt.textContent = 'Notes read: ' + s.length + ' of ' + dots.length + (s.length === dots.length ? '. You read the whole object.' : '')
    }
    o._paint = paint;
    dots.forEach(function (d) {
      d.addEventListener('click', function () {
        dots.forEach(function (x) { x.setAttribute('aria-pressed', x === d) });
        card.innerHTML = $('[data-note="' + d.dataset.n + '"]', o).innerHTML;
        var s = seenSet(inp); if (s.indexOf(d.dataset.n) < 0) { s.push(d.dataset.n); inp.value = s.join(','); fire(inp) }
        paint();
        if (innerWidth < 861) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      })
    });
    views.forEach(function (v) {
      v.addEventListener('click', function () {
        views.forEach(function (x) { x.setAttribute('aria-pressed', x === v) });
        $$('.cp-stage', o).forEach(function (st) { st.hidden = st.dataset.stage !== v.dataset.view })
      })
    })
  });

  // put it in order
  var ol = $('#cp-order'), ov = $('#cp-orderval'), om = $('#cp-ordermsg');
  function items() { return $$('li', ol) }
  function ends() { var L = items(); L.forEach(function (li, i) { var b = $$('button', li); b[0].disabled = i === 0; b[1].disabled = i === L.length - 1 }) }
  function keep() { ov.value = items().map(function (li) { return li.dataset.y }).join(''); fire(ov) }
  function applyOrder() {
    if (!/^[1-5]{5}$/.test(ov.value || '')) return;
    ov.value.split('').forEach(function (y) { var li = $('li[data-y="' + y + '"]', ol); if (li) ol.appendChild(li) }); ends()
  }
  if (ol) {
    ol.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var li = b.parentNode, up = b === $$('button', li)[0];
      if (up && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling);
      else if (!up && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li);
      items().forEach(function (x) { x.classList.remove('ok', 'no') }); om.textContent = ''; ends(); keep(); b.disabled ? $$('button:not(:disabled)', li)[0].focus() : b.focus()
    });
    $('#cp-ordercheck').addEventListener('click', function () {
      var n = 0; items().forEach(function (li, i) { var ok = +li.dataset.y === i + 1; li.classList.toggle('ok', ok); li.classList.toggle('no', !ok); if (ok) n++ });
      om.textContent = n === 5 ? 'All five are in order: 1920, April 1933, May 1933, December 1933, summer 1934.' : n + ' of 5 are in the right place. Move the ones marked in red and check again.'
    });
    ends()
  }

  // quick check
  var qs = $$('.cp-mc'), sc = $('#cp-score');
  function mark(fs) {
    var ch = $('input:checked', fs); $$('label', fs).forEach(function (l) { l.classList.remove('ok', 'no') });
    if (!ch) { $('.why', fs).hidden = true; return }
    var ok = ch.value === fs.dataset.a; ch.parentNode.classList.add(ok ? 'ok' : 'no'); $('.why', fs).hidden = false
  }
  function score() {
    var done = 0, right = 0; qs.forEach(function (fs) { var ch = $('input:checked', fs); if (ch) { done++; if (ch.value === fs.dataset.a) right++ } });
    sc.textContent = done ? 'Quick check: ' + right + ' right out of ' + done + ' answered' + (done < qs.length ? '.' : '. You can change an answer and try again.') : ''
  }
  qs.forEach(function (fs) { fs.addEventListener('change', function () { mark(fs); score() }) });

  // after the site restores saved work, repaint from the fields
  function repaint() { walkPaint(); $$('[data-obj]').forEach(function (o) { o._paint() }); applyOrder(); qs.forEach(mark); score() }
  addEventListener('load', function () { setTimeout(repaint, 350); setTimeout(repaint, 1500) });
  var fm = $('form.cp'); if (fm) fm.addEventListener('restored', function () { if (wv && !wv.value) wv.value = 't1'; repaint() });
  walkPaint(); if (wv && !wv.value) { wv.value = 't1'; walkPaint() }
})();
