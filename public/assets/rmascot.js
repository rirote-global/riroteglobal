/* The R character (Rirote Global's mascot), drawn from public/assets/brand/mark.svg.
   Drawn from public/assets/brand/mark.svg (the logo R with its up-arrow cut-out), flat cartoon:
   navy #0E1B2E outline, body #0090C2 (between the logo's #0077B6 and #00D4FF), highlight #27C6E6.
   RM.markup(cls)  → SVG string (viewBox centred on the R; feet at y ≈ 107)
   RM.inner()      → the same drawing as a <g> string, for use inside a bigger scene
   RM.live(svgEl)  → blinks; RM.wave(svgEl, on) waves the right arm. One rAF loop, paused when nothing is on screen.
   Reduced motion: no blinking or waving. */
(function () {
  var R = 'M13 9H37C46.9 9 54 15.8 54 24.8C54 31.4 50.2 36.7 44.4 39L54 55H41.6L33.4 40.6H25V55H13ZM33.5 15.5L42.6 26.4H36.9V32.8H30.1V26.4H24.4Z';
  var inner = function () {
    return '<g class="rm-fig">' +
      '<ellipse class="rm-foot" cx="-58" cy="96" rx="26" ry="11" fill="#0E1B2E"/><ellipse class="rm-foot" cx="62" cy="96" rx="26" ry="11" fill="#0E1B2E"/>' +
      '<path class="rm-armL" d="M-82,10 q-26,8 -30,34" stroke="#0E1B2E" stroke-width="9" stroke-linecap="round" fill="none"/>' +
      '<g class="rm-armR"><path d="M80,-20 q26,0 34,24" stroke="#0E1B2E" stroke-width="9" stroke-linecap="round" fill="none"/></g>' +
      '<path class="rm-r" fill-rule="evenodd" transform="translate(-134 -128) scale(4)" d="' + R + '" fill="#0090C2" stroke="#0E1B2E" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M-74,-82 H-46 V60 H-74Z" fill="#27C6E6" opacity=".55"/>' +
      '<g class="rm-eyes">' +
        '<ellipse cx="-56" cy="-94" rx="20" ry="23" fill="#fff" stroke="#0E1B2E" stroke-width="5"/><ellipse cx="-10" cy="-94" rx="20" ry="23" fill="#fff" stroke="#0E1B2E" stroke-width="5"/>' +
        '<circle cx="-51" cy="-90" r="9" fill="#0E1B2E"/><circle cx="-5" cy="-90" r="9" fill="#0E1B2E"/><circle cx="-54" cy="-94" r="3" fill="#fff"/><circle cx="-8" cy="-94" r="3" fill="#fff"/>' +
      '</g>' +
      '<path d="M-14,16 Q4,34 22,16" stroke="#0E1B2E" stroke-width="5" fill="#fff" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<ellipse cx="-24" cy="22" rx="8" ry="5" fill="#F4A3B8"/><ellipse cx="34" cy="22" rx="8" ry="5" fill="#F4A3B8"/>' +
    '</g>';
  };
  var markup = function (cls, extra) {
    return '<svg class="rm ' + (cls || '') + '" viewBox="-130 -128 262 248" aria-hidden="true" focusable="false">' + inner() + (extra || '') + '</svg>';
  };

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var figs = [], visible = new Set(), running = false;
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); });
    if (visible.size && !running) { running = true; requestAnimationFrame(loop); }
  }) : null;
  function loop(now) {
    if (!visible.size) { running = false; return; }
    var t = now / 1000;
    figs.forEach(function (f, i) {
      if (!visible.has(f.el)) return;
      var blink = (t + i * 1.3) % 3.6 < .13 ? .1 : 1;
      f.eyes.setAttribute('transform', 'translate(0 -94) scale(1 ' + blink + ') translate(0 94)');
      var w = f.wave ? -(38 + 24 * Math.sin(t * 9)) : f.armUp ? -110 : 0;
      f.arm.setAttribute('transform', 'rotate(' + w.toFixed(1) + ' 80 -20)');
      if (f.armL) f.armL.setAttribute('transform', 'rotate(' + (f.armUp ? 100 : 0) + ' -82 10)');
    });
    requestAnimationFrame(loop);
  }
  var live = function (el) {
    var f = { el: el, eyes: el.querySelector('.rm-eyes'), arm: el.querySelector('.rm-armR'), armL: el.querySelector('.rm-armL'), wave: false, armUp: false };
    figs.push(f);
    if (!reduce && io) io.observe(el);
    return f;
  };
  var find = function (el) { for (var i = 0; i < figs.length; i++) if (figs[i].el === el) return figs[i]; return live(el); };
  window.RM = {
    R: R, inner: inner, markup: markup, live: live, reduce: reduce,
    wave: function (el, on) { var f = find(el); f.wave = !reduce && on; if (reduce) f.arm.setAttribute('transform', on ? 'rotate(-50 80 -20)' : ''); },
    cheer: function (el, on) { var f = find(el); f.armUp = on; if (reduce) { f.arm.setAttribute('transform', on ? 'rotate(-110 80 -20)' : ''); f.armL.setAttribute('transform', on ? 'rotate(100 -82 10)' : ''); } },
  };
})();

/* The R's small moments on every page (2026-12):
   · Contact panels: hops up beside "You have reached the top" and waves.
   · Contact form: cheers in the status line after a real send (site.js fires "rg:sent").
   · 404: a lost R holding a map upside down. */
(function () {
  if (!window.RM) return;
  // contact summit and sent
  // site.js adds .reached to the section holding the note when the visitor arrives (home, /contact, product pages)
  var note = document.querySelector('.summit-note'), contact = note && note.closest('section');
  if (note && contact) {
    note.classList.add('m3-note');
    note.insertAdjacentHTML('afterbegin', RM.markup('m3-summit'));
    var f2 = note.querySelector('.m3-summit'); RM.live(f2);
    var was = false;
    new MutationObserver(function () {
      var on = contact.classList.contains('reached');
      if (on === was) return; was = on;
      RM.wave(f2, on);
      if (on && !RM.reduce) setTimeout(function () { RM.wave(f2, false); }, 3200);
    }).observe(contact, { attributes: true, attributeFilter: ['class'] });
  }
  document.addEventListener('rg:sent', function () {
    var st = document.getElementById('contactStatus'); if (!st) return;
    // keep the real success message; the R cheers in front of it
    st.classList.add('m3-sent');
    st.innerHTML = RM.markup('m3-cheer') + '<span>' + st.innerHTML + '</span>';
    var f3 = st.querySelector('.m3-cheer'); RM.live(f3); RM.cheer(f3, true);
  });

  // 404
  (function () {
  var hero = document.querySelector('.page-hero.nf'); if (!hero) return;
  var map = '<g id="nfMap" transform="translate(150 -10)"><g transform="rotate(180)">' +
    '<path d="M-62,-44 L-20,-56 L22,-44 L62,-56 V44 L22,56 L-20,44 L-62,56Z" fill="#F4E3C1" stroke="#0E1B2E" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M-20,-56 V44 M22,-44 V56" stroke="#0E1B2E" stroke-width="3"/>' +
    '<path d="M-48,20 C-30,-4 -6,30 10,0 S40,-20 50,-30" stroke="#C2410C" stroke-width="4" fill="none" stroke-dasharray="7 7" stroke-linecap="round"/>' +
    '<path d="M44,-38 l12,12 M56,-38 l-12,12" stroke="#C2410C" stroke-width="5" stroke-linecap="round"/></g></g>' +
    '<g id="nfQ" transform="translate(-60 -190)"><circle r="34" fill="#fff" stroke="#0E1B2E" stroke-width="5"/><text y="15" text-anchor="middle" font-size="44" font-weight="700" fill="#0E1B2E" font-family="Instrument Sans, system-ui, sans-serif">?</text></g>';
  var box = document.createElement('div');
  box.className = 'nf-r'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<svg viewBox="-150 -240 360 370" focusable="false">' + RM.inner() + map + '</svg>';
  hero.appendChild(box);
  var svg = box.querySelector('svg'), pupils = svg.querySelectorAll('.rm-eyes circle[r="9"], .rm-eyes circle[r="3"]'), q = svg.querySelector('#nfQ'), m = svg.querySelector('#nfMap');
  RM.live(svg);
  if (RM.reduce) return;
  (function loop(now) {
    var t = now / 1000, look = Math.sin(t * 1.3) > 0 ? 1 : -1, x = look * 7;
    pupils.forEach(function (p) { p.setAttribute('transform', 'translate(' + x + ' 0)'); });
    q.setAttribute('transform', 'translate(-60 ' + (-190 + 6 * Math.sin(t * 2.4)).toFixed(1) + ') rotate(' + (8 * Math.sin(t * 1.7)).toFixed(1) + ')');
    m.setAttribute('transform', 'translate(150 -10) rotate(' + (5 * Math.sin(t * 1.1)).toFixed(1) + ')');
    requestAnimationFrame(loop);
  })(performance.now());
  })();
})();
