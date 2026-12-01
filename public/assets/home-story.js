/* Homepage only (loaded after rmascot.js):
   1. The hero story: "Rise with Robust Tech" (HeroStory.astro). Progress q runs 0 → 1 while the hero track scrolls past
      its pinned stage; part 1 plays by itself on load. Preview: #q=0.5
   2. "Start with us": a monitor above the three stage rows (prototype → app in stages → idea + tech plugged in, LIVE).
      Preview: #g=0..3
   Both rewind on scroll up and only animate while on screen. Reduced motion: no intro, no blinking or hopping. */
/* Homepage hero story engine (HeroStory.astro). Progress q runs 0 → 1 while the 330vh track scrolls past the pinned stage.
   Every beat blends from where the last one left the R, so it never jumps and scrolling up rewinds.
   Preview a frozen moment: #q=0.5 */
(function () {
  var sec = document.querySelector('.rs'); if (!sec) return;
  var track = sec.querySelector('.rs-track');
  var T = {
    sketch: [0, .07], pop: [.04, .16], aside: [.24, .30], lapIn: [.25, .33], hop: [.35, .43], close: [.45, .51], ticks: [.47, .56],
    stamp: [.53, .58], stampOut: [.62, .65], reopen: [.63, .68], site: [.66, .70], toast: [.69, .73], jump: [.72, .79],
    toastOut: [.80, .83], lapOut: [.78, .86], d3: [.80, .85], split: [.82, .90], labels: [.88, .93], beats: [.30, .62],
  };
  var ph = innerWidth < 900, XS = function () { return ph ? [290, 500, 710] : [230, 500, 770]; };
  addEventListener('resize', function () { ph = innerWidth < 900; });
  var DESK = 768, isHero = sec.classList.contains('rs-hero'), t0 = performance.now();
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { a = a || 0; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var backOut = function (t) { var c = 1.9; return t <= 0 ? 0 : 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  var seg = function (q, w) { return clamp((q - w[0]) / (w[1] - w[0])); };
  var es = function (q, w) { return ease(seg(q, w)); };
  var P = function (x, y, s, r, sq) { return { x: x, y: y, s: s === undefined ? 1 : s, r: r || 0, sq: sq || 0 }; };
  var mix = function (A, B, t) { return P(lerp(A.x, B.x, t), lerp(A.y, B.y, t), lerp(A.s, B.s, t), lerp(A.r, B.r, t), lerp(A.sq, B.sq, t)); };
  var place = function (n, o) { n.setAttribute('transform', 'translate(' + o.x.toFixed(1) + ' ' + o.y.toFixed(1) + ') rotate(' + o.r.toFixed(1) + ') scale(' + (o.s * (1 + o.sq)).toFixed(3) + ' ' + (o.s * (1 - o.sq)).toFixed(3) + ')'); };
  var op = function (n, v) { n.setAttribute('opacity', clamp(v).toFixed(3)); };
  var stand = function (x, s) { return P(x, DESK - 106 * s, s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hero = $('rsHero'), wrap = $('rsWrap'), tw = [$('rsTw1'), $('rsTw2')], lap = $('rsLap'), lapF = $('rsLapF');
  hero.innerHTML = RM.inner(); tw.forEach(function (t) { t.innerHTML = RM.inner(); });
  var heroArm = hero.querySelector('.rm-armR'), eyes = sec.querySelectorAll('.rm-eyes');
  var words = sec.querySelectorAll('.rs-word'), beats = sec.querySelectorAll('.rs-beat'), next = sec.querySelector('.rs-next');
  var NS = 'http://www.w3.org/2000/svg';
  var dots = []; for (var i = 0; i < 9; i++) { var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 9); $('rsBurst').appendChild(c); dots.push(c); }
  var burst = function (cx, cy, t, R) { dots.forEach(function (d, i) { var a = i / dots.length * Math.PI * 2, r = R * (1 - Math.pow(1 - t, 2));
    d.setAttribute('cx', cx + r * Math.cos(a)); d.setAttribute('cy', cy + r * Math.sin(a)); op(d, t > 0 && t < 1 ? 1 - t : 0); }); };

  var lapPose = function (q) {
    var L = P(560, 2600, 1);
    L = mix(L, P(560, DESK, 1), es(q, T.lapIn));
    L.sq += .1 * Math.sin(Math.PI * seg(q, [.41, .45])) + .1 * Math.sin(Math.PI * seg(q, [.505, .53]));
    var k = es(q, T.lapOut); L = mix(L, P(1400, DESK, 1), k); L.y -= 60 * Math.sin(Math.PI * k);
    return L;
  };
  var heroPose = function (q, L) {
    var S = stand(500, 1), H;
    if (q < T.pop[0]) H = P(500, 760, .001);
    else { var k = seg(q, T.pop), land = seg(q, [.15, .2]);
      H = P(500, lerp(760, S.y, ease(k)) - 210 * Math.sin(Math.PI * k), lerp(.3, 1, ease(k)), lerp(-20, 0, k), .18 * Math.sin(Math.PI * land) * (1 - land * .3)); }
    H = mix(H, stand(260, .95), es(q, T.aside));
    var inside = P(L.x, L.y - 118 * L.s, .46 * L.s);
    if (q > T.hop[0]) { var t = seg(q, T.hop), y = t < .35 ? lerp(stand(260, .95).y, 380, ease(t / .35)) : lerp(380, inside.y, Math.pow((t - .35) / .65, 2));
      H = P(lerp(260, inside.x, t), y, lerp(.95, inside.s, t), 360 * ease(t)); }
    if (q > T.hop[1]) H = P(inside.x, inside.y, inside.s);
    if (q > T.jump[0]) { var j = es(q, T.jump), E = stand(500, 1); H = mix(inside, E, j); H.y -= 150 * Math.sin(Math.PI * j); H.sq = .15 * Math.sin(Math.PI * seg(q, [.78, .81])); }
    H = mix(H, stand(XS()[0], .82), es(q, T.split));
    return H;
  };

  var frozen = function () { var m = location.hash.match(/q=([\d.]+)/); return m ? +m[1] : null; };
  var freeze = frozen(); addEventListener('hashchange', function () { freeze = frozen(); });
  var progress = function () { if (freeze !== null) return clamp(freeze);
    var r = track.getBoundingClientRect(), max = r.height - innerHeight; return max > 0 ? clamp(-r.top / max) : 0; };

  var near = true, running = false;
  var kick = function () { if (!running) { running = true; requestAnimationFrame(frame); } };
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { near = e[0].isIntersecting; if (near) kick(); }, { rootMargin: '200px' }).observe(sec);
  addEventListener('hashchange', kick);
  function frame(now) {
    var q = progress(), tm = now / 1000;
    // as the hero, part 1 plays by itself on load: the R is sketched and pops up without scrolling
    if (isHero) q = Math.max(q, (reduce ? 1 : clamp((now - t0) / 2600)) * .2);
    // phones: push in on the single-R beats, pull back for the three-way split
    // phones: close on the single R, a step back for the laptop, wide only for the three-way split
    var zp = 1;
    if (ph) { zp = lerp(1.8, 1.45, es(q, [.24, .32])); zp = lerp(zp, 1.1, es(q, [.78, .86])); }
    $('rsCam').setAttribute('transform', 'translate(500 770) scale(' + zp.toFixed(3) + ') translate(-500 -770)');
    var L = lapPose(q), H = heroPose(q, L), k = clamp(1 - es(q, T.close) + es(q, T.reopen));

    // copy: which word of "Rise with Robust Tech" is lit
    var b = q < T.beats[0] ? 0 : q < T.beats[1] ? 1 : 2;
    words.forEach(function (w) { w.classList.toggle('on', +w.dataset.b === b); });
    beats.forEach(function (l) { l.classList.toggle('on', +l.dataset.b === b); });
    if (next) next.classList.toggle('on', q > .93);
    if (sec.dataset.b !== String(b)) sec.dataset.b = b;
    var shots = sec.querySelectorAll('.rs-shot'), sh = backOut(seg(q, T.labels));
    shots.forEach(function (n, i) { place(n, P(XS()[i], 500, Math.max(sh * (ph ? .86 : 1), .001), [-4, 0, 4][i])); op(n, sh); });

    // RISE
    $('rsSketch').setAttribute('stroke-dashoffset', (1 - seg(q, T.sketch)).toFixed(3));
    op($('rsD1'), 1 - es(q, [.24, .30]));
    // ROBUST
    op($('rsD2'), es(q, [.30, .35]) * (1 - es(q, [.64, .68])));
    $('rsD2').setAttribute('transform', ph ? 'translate(300 668) rotate(-4) scale(.78)' : 'translate(220 640) rotate(-4)');
    sec.querySelectorAll('.rs-tick').forEach(function (t, i) { t.setAttribute('stroke-dashoffset', (1 - es(q, [T.ticks[0] + i * .025, T.ticks[0] + i * .025 + .03])).toFixed(3)); });
    var lapOn = q > T.lapIn[0] ? 1 : 0; place(lap, L); place(lapF, L); op(lap, lapOn); op(lapF, lapOn);
    $('rsScreen').setAttribute('transform', 'scale(1 ' + Math.max(k, .02).toFixed(3) + ')');
    op($('rsShut'), k < .06 ? 1 : 0);
    var inside = q > T.hop[0] + .55 * (T.hop[1] - T.hop[0]) && q < T.jump[0] + .2 * (T.jump[1] - T.jump[0]);
    if (inside) { var cr = $('rsClipR'); cr.setAttribute('x', (L.x - 158).toFixed(1)); cr.setAttribute('width', 316);
      cr.setAttribute('y', (L.y - 218 * k).toFixed(1)); cr.setAttribute('height', Math.max(0, 200 * k).toFixed(1)); wrap.setAttribute('clip-path', 'url(#rsClip)'); }
    else wrap.removeAttribute('clip-path');
    op($('rsPeek'), k < .3 && q > T.close[0] && q < T.reopen[1] ? 1 : 0);
    var st = backOut(seg(q, T.stamp)) * (1 - es(q, T.stampOut)); place($('rsStamp'), P(L.x + (ph ? 140 : 230), L.y - (ph ? 300 : 220), Math.max(st, .001), -12)); op($('rsStamp'), st);
    // TECH
    op($('rsSite'), es(q, T.site));
    $('rsBars').setAttribute('transform', 'translate(0 -36) scale(1 ' + Math.max(.02, es(q, [.68, .74])).toFixed(3) + ') translate(0 36)');
    var tb = backOut(seg(q, T.toast)) * (1 - es(q, T.toastOut)); place($('rsToast'), P(L.x - (ph ? 40 : -10), L.y - (ph ? 330 : 410), Math.max(tb, .001))); op($('rsToast'), tb);
    op($('rsD3'), es(q, T.d3));
    [XS()[1], XS()[2]].forEach(function (x, i) { var W = mix(stand(500, .5), stand(x, .82), es(q, T.split)); place(tw[i], W); op(tw[i], seg(q, [T.split[0], T.split[0] + .01])); });
    var lab = backOut(seg(q, T.labels));
    XS().forEach(function (x, i) { var n = $('rsL' + i); place(n, P(x, 880, Math.max(lab * (ph ? .84 : 1), .001), [-3, 0, 3][i])); op(n, lab); });
    if (q > .04 && q < .1) burst(500, 740, seg(q, [.04, .1]), 150);
    else if (q > .53 && q < .59) burst(L.x, L.y - 40, seg(q, [.53, .59]), 230);
    else if (q > .82 && q < .88) burst(500, 640, seg(q, [.82, .88]), 180);
    else burst(0, 0, 0, 0);

    // the R
    place(hero, H); hero.style.opacity = q < T.pop[0] ? 0 : 1;
    var blink = !reduce && (tm % 3.4) < .13 ? .1 : 1;
    eyes.forEach(function (e) { e.setAttribute('transform', 'translate(0 -94) scale(1 ' + blink + ') translate(0 94)'); });
    var wave = Math.max(seg(q, [.17, .19]) * (1 - seg(q, [.24, .26])), seg(q, [.92, .94]));
    heroArm.setAttribute('transform', 'rotate(' + (-wave * (40 + (reduce ? 0 : 22 * Math.sin(tm * 9)))).toFixed(1) + ' 80 -20)');

    if (near || freeze !== null) requestAnimationFrame(frame); else running = false;
  }
  kick();
})();

(function () {
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var backOut = function (t) { var c = 1.9; return t <= 0 ? 0 : 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  var reduce = RM.reduce;
  var F = 'font-family="Instrument Sans, system-ui, sans-serif" font-weight="700"';

  // Partner ("Start with us"): from prototype to a live product, built together
  var partner = document.getElementById('partner'), ladder = partner && partner.querySelector('.hx-ladder');
  if (ladder) {
    var rows = ladder.querySelectorAll('li');
    var scene = document.createElement('div');
    scene.className = 'pt-scene'; scene.setAttribute('aria-hidden', 'true');
    var bars = [0, 1, 2].map(function (i) { var x = 532 + i * 56;
      return '<g><rect x="' + x + '" y="8" width="46" height="9" rx="4.5" fill="#C3CEDB"/><rect class="pt-bar" x="' + x + '" y="8" width="46" height="9" rx="4.5" fill="' + (i === 2 ? '#00708A' : '#0E1B2E') + '" transform="scale(0 1)"/>' +
        '<g class="pt-ok" opacity="0"><text x="' + (x + 23) + '" y="-2" text-anchor="middle" font-size="12" fill="#00708A" ' + F + '>agreed ✓</text></g></g>'; }).join('');
    scene.innerHTML =
      '<svg viewBox="250 -20 680 282" preserveAspectRatio="xMidYMax meet">' +
        '<path d="M-2000,232 H3000" stroke="#0E1B2E" stroke-width="5"/><path d="M-2000,236 H3000 V262 H-2000Z" fill="#E6EDF4"/>' +
        bars +
        // the monitor
        '<path d="M580,196 H600 L604,222 H576Z" fill="#C3CEDB" stroke="#0E1B2E" stroke-width="4" stroke-linejoin="round"/>' +
        '<rect x="545" y="222" width="90" height="10" rx="4" fill="#C3CEDB" stroke="#0E1B2E" stroke-width="4"/>' +
        '<rect x="466" y="34" width="248" height="164" rx="14" fill="#C3CEDB" stroke="#0E1B2E" stroke-width="5"/>' +
        '<rect x="480" y="48" width="220" height="136" rx="6" fill="#FFFFFF" stroke="#0E1B2E" stroke-width="3"/>' +
        // stage 1: the wireframe
        '<g id="ptWire" fill="none" stroke="#4B5B73" stroke-width="2.5" stroke-dasharray="6 5">' +
          '<rect x="490" y="58" width="200" height="18" rx="3"/><rect x="490" y="84" width="96" height="62" rx="3"/>' +
          '<path d="M598,90 H690 M598,104 H670 M598,118 H684"/><rect x="598" y="128" width="56" height="18" rx="9"/>' +
          '<rect x="490" y="154" width="200" height="22" rx="3"/>' +
        '</g>' +
        '<g id="ptTag" opacity="0"><rect x="488" y="155" width="120" height="22" rx="11" fill="#F6C343" stroke="#0E1B2E" stroke-width="3"/><text x="548" y="171" text-anchor="middle" font-size="12" fill="#0E1B2E" ' + F + '>Prototype · MVP</text></g>' +
        // stage 2: the real app, piece by piece
        '<g class="pt-part" data-at="1.08" data-o="590,67"><rect x="490" y="58" width="200" height="18" rx="3" fill="#0E1B2E"/><path transform="translate(494 60) scale(.22)" fill="#27C6E6" fill-rule="evenodd" d="' + RM.R + '"/><rect x="630" y="63" width="52" height="8" rx="4" fill="#27C6E6"/></g>' +
        '<g class="pt-part" data-at="1.32" data-o="538,115"><rect x="490" y="84" width="96" height="62" rx="5" fill="#27C6E6" stroke="#0E1B2E" stroke-width="2.5"/><circle cx="512" cy="104" r="9" fill="#fff"/><rect x="502" y="122" width="72" height="8" rx="4" fill="#fff"/></g>' +
        '<g class="pt-part" data-at="1.56" data-o="644,108"><rect x="598" y="86" width="92" height="9" rx="4.5" fill="#0E1B2E"/><rect x="598" y="102" width="70" height="7" rx="3.5" fill="#C3CEDB"/><rect x="598" y="114" width="84" height="7" rx="3.5" fill="#C3CEDB"/><rect x="598" y="128" width="56" height="18" rx="9" fill="#00708A"/></g>' +
        '<g class="pt-part" data-at="1.8" data-o="590,165"><rect x="490" y="154" width="200" height="22" rx="3" fill="#EAF0F6"/><rect x="500" y="166" width="14" height="6" fill="#C3CEDB"/><rect x="520" y="163" width="14" height="9" fill="#C3CEDB"/><rect x="540" y="160" width="14" height="12" fill="#27C6E6"/><rect x="560" y="158" width="14" height="14" fill="#27C6E6"/></g>' +
        // stage 3: live
        '<path id="ptLine" d="M590,170 L620,166 L640,168 L662,160 L684,152" stroke="#00708A" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>' +
        '<g id="ptLive" opacity="0"><rect x="644" y="88" width="52" height="20" rx="10" fill="#0E1B2E"/><circle cx="656" cy="98" r="4.5" fill="#4ADE80"/><text x="677" y="103" text-anchor="middle" font-size="11" fill="#fff" ' + F + '>LIVE</text></g>' +
        // the two cables: tech (from the R) and the idea (from the founder)
        '<path id="ptCableR" d="M392,170 C430,170 436,140 466,140" stroke="#0E1B2E" stroke-width="6" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>' +
        '<path id="ptCableP" d="M714,140 C750,140 770,96 806,90" stroke="#0E1B2E" stroke-width="6" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>' +
        '<g id="ptSpark" opacity="0" stroke="#F6C343" stroke-width="5" stroke-linecap="round"><path d="M455,124 l-8,-10 M466,120 v-14 M477,124 l8,-10"/><path d="M703,124 l-8,-10 M714,120 v-14 M725,124 l8,-10"/></g>' +
        // the R (left of the monitor)
        '<g id="ptR">' + RM.inner() + '</g>' +
        '<text id="ptTech" x="320" y="70" text-anchor="middle" font-size="13" fill="#4B5B73" opacity="0" ' + F + '>our tech</text>' +
        // the founder with the idea
        '<g id="ptP" opacity="0"><g transform="scale(1.05)">' +
          '<rect x="-14" y="44" width="11" height="44" rx="5" fill="#0E1B2E"/><rect x="5" y="44" width="11" height="44" rx="5" fill="#0E1B2E"/>' +
          '<path d="M-32,56 V0 A32,30 0 0 1 32,0 V56Z" fill="#F6C343" stroke="#0E1B2E" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M-28,8 Q-44,-8 -50,-30" stroke="#0E1B2E" stroke-width="9" stroke-linecap="round" fill="none"/>' +
          '<path d="M28,8 q14,20 6,40" stroke="#0E1B2E" stroke-width="9" stroke-linecap="round" fill="none"/>' +
          '<g transform="translate(-52 -50)"><path d="M-14,4 C-24,-8 -20,-30 0,-31 C20,-30 24,-8 14,4 C11,8 10,11 10,16 H-10 C-10,11 -11,8 -14,4Z" fill="#FFE27A" stroke="#0E1B2E" stroke-width="4" stroke-linejoin="round"/><rect x="-9" y="16" width="18" height="8" rx="2" fill="#C3CEDB" stroke="#0E1B2E" stroke-width="3"/></g>' +
          '<circle cy="-52" r="28" fill="#C68B59" stroke="#0E1B2E" stroke-width="5"/>' +
          '<path d="M-28,-56 C-26,-86 26,-88 28,-58 C14,-70 -12,-70 -28,-56Z" fill="#0E1B2E"/>' +
          '<circle cx="-10" cy="-50" r="4" fill="#0E1B2E"/><circle cx="8" cy="-50" r="4" fill="#0E1B2E"/><path d="M-8,-38 Q0,-31 8,-38" stroke="#0E1B2E" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
        '</g><text x="0" y="-122" text-anchor="middle" font-size="13" fill="#4B5B73" ' + F + '>your idea</text></g>' +
      '</svg>';
    ladder.parentNode.insertBefore(scene, ladder); ladder.classList.add('has-scene');
    var q = function (s) { return scene.querySelector(s); }, qa = function (s) { return scene.querySelectorAll(s); };
    var R = q('#ptR'), P = q('#ptP'), armR = R.querySelector('.rm-armR'), armL = R.querySelector('.rm-armL'), eyes = R.querySelector('.rm-eyes');
    var frozen = function () { var m = location.hash.match(/g=([\d.]+)/); return m ? +m[1] : null; };
    var stage = function () {
      var f = frozen(); if (f !== null) return Math.min(3, f);
      // the scene tells its steps while it travels from near the bottom of the screen to near the top;
      // scene and rows are on screen together, so the lit row is always readable
      var top = scene.getBoundingClientRect().top;
      return 3 * clamp((innerHeight * .82 - top) / (innerHeight * .62));
    };
    var run = false, vis = false;
    var tick = function (now) {
      var g = stage(), tm = now / 1000;
      var cur = g < .2 ? -1 : Math.min(2, Math.floor(g - .2));
      rows.forEach(function (r, i) { r.classList.toggle('lit', i === cur); });
      // stage bars: 1 fills in "Start small", 2 in "Build in stages", 3 in "Partner with us"
      qa('.pt-bar').forEach(function (b, i) { var x = 532 + i * 56, k = ease(clamp((g - [0.15, 1.1, 2.1][i]) / .55));
        b.setAttribute('transform', 'translate(' + x + ' 0) scale(' + Math.max(k, .001).toFixed(3) + ' 1) translate(' + (-x) + ' 0)'); });
      qa('.pt-ok').forEach(function (o, i) { o.setAttribute('opacity', clamp((g - [0.7, 1.7, 2.7][i]) / .15).toFixed(2)); });
      // wireframe → real app
      q('#ptWire').setAttribute('opacity', (clamp(g / .35) * (1 - clamp((g - 1.75) / .3))).toFixed(2));
      q('#ptTag').setAttribute('opacity', (clamp((g - .3) / .2) * (1 - clamp((g - 1.0) / .15))).toFixed(2));
      qa('.pt-part').forEach(function (p) { var k = Math.max(backOut(clamp((g - +p.dataset.at) / .3)), .001).toFixed(3), o = p.dataset.o.split(',');
        p.setAttribute('transform', 'translate(' + o[0] + ' ' + o[1] + ') scale(' + k + ') translate(' + (-o[0]) + ' ' + (-o[1]) + ')'); });
      // partner: the founder walks in with the idea, both plug in, the app goes live
      var pin = ease(clamp((g - 2.0) / .45));
      P.setAttribute('opacity', pin > 0 ? 1 : 0);
      var walk = reduce ? 0 : Math.abs(Math.sin(pin * Math.PI * 3)) * 8 * (pin < 1 ? 1 : 0);
      P.setAttribute('transform', 'translate(' + (1010 - 150 * pin).toFixed(1) + ' ' + (232 - 92 - walk).toFixed(1) + ')');
      q('#ptCableR').setAttribute('stroke-dashoffset', (1 - ease(clamp((g - 2.2) / .3))).toFixed(3));
      q('#ptCableP').setAttribute('stroke-dashoffset', (1 - ease(clamp((g - 2.35) / .3))).toFixed(3));
      var live = clamp((g - 2.65) / .2);
      q('#ptSpark').setAttribute('opacity', (live >= 1 ? (reduce ? .8 : .5 + .4 * Math.sin(tm * 6)) : live).toFixed(2));
      q('#ptLive').setAttribute('opacity', live.toFixed(2));
      q('#ptLine').setAttribute('stroke-dashoffset', (1 - ease(clamp((g - 2.7) / .25))).toFixed(3));
      q('#ptTech').setAttribute('opacity', clamp((g - 2.2) / .2).toFixed(2));
      // the R: points at the screen while it is built, plugs in, then cheers
      var hop = reduce ? 0 : (live >= 1 ? Math.abs(Math.sin(tm * 5)) * 8 : 0);
      R.setAttribute('transform', 'translate(320 ' + (232 - 106 * .58 - hop).toFixed(1) + ') scale(.58)');
      var point = clamp(g / .3) * (1 - clamp((g - 2.1) / .2));
      armR.setAttribute('transform', 'rotate(' + (live >= 1 ? -110 : -40 * point).toFixed(1) + ' 80 -20)');
      armL.setAttribute('transform', 'rotate(' + (live >= 1 ? 100 : 0) + ' -82 10)');
      var blink = !reduce && (tm % 3.6) < .13 ? .1 : 1;
      eyes.setAttribute('transform', 'translate(0 -94) scale(1 ' + blink + ') translate(0 94)');
      if (vis || frozen() !== null) requestAnimationFrame(tick); else run = false;
    };
    var kick = function () { if (!run) { run = true; requestAnimationFrame(tick); } };
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) kick(); }, { rootMargin: '100px' }).observe(partner);
    addEventListener('hashchange', kick); kick();
  }

})();
