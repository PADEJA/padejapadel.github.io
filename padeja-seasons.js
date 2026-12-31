(function (root) {
  'use strict';

  var KEYS = [
    'standard', 'christmas', 'newyear', 'winter', 'spring', 'easter',
    'summer', 'autumn', 'halloween', 'p1padel', 'wimbledon', 'worldcup', 'olympics'
  ];

  var THEMES = {
    christmas: { head: 'MERRY CHRISTMAS', pre: 'from', rule: '#F2C14E', kind: 'christmas', colors: ['#EDF3FC', '#E24B4A', '#1D9E75', '#F2C14E', '#5B7089'] },
    newyear:   { head: 'HAPPY NEW YEAR',  pre: 'from', rule: '#F2C14E', kind: 'fireworks', colors: ['#F2C14E', '#EDF3FC', '#3BC8F5', '#A98BEE', '#3DE39E', '#34D6C6'] },
    winter:    { head: 'WINTER PADEL',    pre: 'at',   rule: '#3BC8F5', kind: 'snow',      colors: ['#EDF3FC', '#3BC8F5'] },
    spring:    { head: 'SPRING IS HERE',  pre: 'at',   rule: '#35D6A4', kind: 'petals',    colors: ['#EDF3FC', '#35D6A4'] },
    easter:    { head: 'HAPPY EASTER',    pre: 'from', rule: '#A98BEE', kind: 'eggs',      colors: ['#A98BEE', '#F2C14E', '#3BC8F5', '#35D6A4'] },
    summer:    { head: 'SUMMER ON COURT', pre: 'at',   rule: '#F5B83D', kind: 'sparks',    colors: ['#F5B83D', '#F09537'] },
    autumn:    { head: 'AUTUMN ON COURT', pre: 'at',   rule: '#F09537', kind: 'leaves',    colors: ['#F09537', '#F5B83D', '#E24B4A'] },
    halloween: { head: 'HAPPY HALLOWEEN', pre: 'from', rule: '#F09537', kind: 'bats',      colors: ['#A98BEE'] },
    p1padel:   { head: 'P1 PADEL IS ON',  pre: 'at',   rule: '#3BC8F5', kind: 'padel',     colors: ['#3DE39E', '#F2C14E'] },
    wimbledon: { head: "IT'S TENNIS FORTNIGHT", pre: 'at', rule: '#1D9E75', kind: 'tennis', colors: ['#3DE39E', '#EDF3FC'] },
    worldcup:  { head: 'WORLD CUP FEVER', pre: 'at',   rule: '#F2C14E', kind: 'confetti',  colors: ['#F2C14E', '#EDF3FC', '#1D9E75'] },
    olympics:  { head: 'THE GAMES ARE ON', pre: 'at',  rule: '#F2C14E', kind: 'confetti',  colors: ['#3BC8F5', '#F2C14E', '#EDF3FC', '#E24B4A', '#1D9E75'] }
  };

  var TAU = Math.PI * 2;
  var SAFE_X = 0.56;
  var TOP_Y = 0.11;
  var BODY_CLASS = 'padeja-themed';

  var activeTimer = null;
  var barEl = null;
  var skyEl = null;
  var styleEl = null;

  function getDoc() { return root.document || (typeof document !== 'undefined' ? document : null); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function dropEl(el) {
    if (!el) return;
    if (el.parentNode && el.parentNode.removeChild) el.parentNode.removeChild(el);
    else if (el.remove) el.remove();
  }

  function setBodyClass(doc, on) {
    var cl = doc && doc.body && doc.body.classList;
    if (!cl) return;
    if (on) {
      if (cl.add) cl.add(BODY_CLASS);
      else if (cl.toggle) cl.toggle(BODY_CLASS, true);
    } else {
      if (cl.remove) cl.remove(BODY_CLASS);
      else if (cl.toggle) cl.toggle(BODY_CLASS, false);
    }
  }

  function reducedMotion() {
    try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  function clearAll() {
    if (activeTimer !== null) {
      if (root.clearInterval) root.clearInterval(activeTimer);
      else clearInterval(activeTimer);
      activeTimer = null;
    }
    var doc = getDoc();
    dropEl(barEl); dropEl(skyEl); dropEl(styleEl);
    if (doc && doc.getElementById) {
      dropEl(doc.getElementById('padejaSeasonBar'));
      dropEl(doc.getElementById('padejaSeasonSky'));
      dropEl(doc.getElementById('padejaSeasonStyle'));
    }
    barEl = skyEl = styleEl = null;
    setBodyClass(doc, false);
  }

  function buildCss(rule) {
    return (
      '#padejaSeasonBar{position:fixed;left:0;right:0;top:0;height:11vh;z-index:5150;display:flex;' +
      'align-items:center;justify-content:center;gap:2vw;box-sizing:border-box;background:#152540;' +
      'border-bottom:.4vh solid ' + rule + ';color:#EDF3FC;' +
      'font:800 4.6vh "Saira","Segoe UI",system-ui,sans-serif;white-space:nowrap}' +
      '#padejaSeasonBar b{color:' + rule + ';font-weight:800}' +
      '#padejaSeasonSky{position:fixed;inset:0;width:100%;height:100%;z-index:5160;pointer-events:none;display:block}'
    );
  }

  function makeSnow(count, w, h, colors, slow) {
    var items = [];
    for (var i = 0; i < count; i++) {
      items.push({
        x: rand(w * 0.01, w * 0.55), y: rand(0, h), r: rand(1.5, slow ? 3.2 : 3.5),
        vy: slow ? rand(0.35, 0.95) : rand(0.6, 1.5), sway: rand(0.25, 0.7),
        phase: rand(0, TAU), alpha: rand(0.35, 0.8),
        color: colors.length > 1 && i % 3 === 0 ? colors[1] : colors[0]
      });
    }
    return items;
  }

  function initScene(theme, w, h) {
    var items = [], i, r, bounce, maxX = w * 0.55;
    if (theme.kind === 'fireworks') return { bursts: [], wait: 0 };
    if (theme.kind === 'christmas') return { items: makeSnow(26, w, h, ['#EDF3FC'], false) };
    if (theme.kind === 'snow') return { items: makeSnow(18, w, h, theme.colors, true) };
    if (theme.kind === 'petals') {
      for (i = 0; i < 20; i++) {
        items.push({
          x: rand(w * 0.01, maxX), y: rand(0, h), r: rand(4.5, 7),
          vy: rand(0.55, 1.2), vx: rand(-0.35, 0.45), ang: rand(0, TAU), spin: rand(-0.07, 0.07),
          phase: rand(0, TAU), alpha: rand(0.45, 0.82), color: theme.colors[i % theme.colors.length]
        });
      }
      return { items: items };
    }
    if (theme.kind === 'eggs') {
      for (i = 0; i < 12; i++) {
        items.push({
          x: rand(w * 0.02, w * 0.53), y: rand(h * TOP_Y, h), r: rand(7.5, 10.5),
          vy: rand(0.45, 0.9), sway: rand(0.3, 0.7), phase: rand(0, TAU),
          color: theme.colors[i % theme.colors.length],
          band: theme.colors[(i + 1 + (i % 3)) % theme.colors.length]
        });
      }
      return { items: items };
    }
    if (theme.kind === 'sparks') {
      for (i = 0; i < 24; i++) {
        items.push({
          x: rand(w * 0.02, w * 0.54), y: rand(h * TOP_Y, h), r: rand(1.6, 3.2),
          vy: rand(0.8, 1.9), sway: rand(0.25, 0.7), phase: rand(0, TAU),
          alpha: rand(0.45, 0.9), color: theme.colors[i % theme.colors.length]
        });
      }
      return { items: items };
    }
    if (theme.kind === 'leaves') {
      for (i = 0; i < 16; i++) {
        items.push({
          x: rand(w * 0.01, maxX), y: rand(0, h), r: rand(6.5, 9.5),
          vy: rand(0.6, 1.25), sway: rand(0.5, 1.1), phase: rand(0, TAU),
          ang: rand(0, TAU), spin: rand(-0.06, 0.06), flip: rand(0, TAU), flipSpeed: rand(0.08, 0.16),
          alpha: rand(0.65, 0.88), color: theme.colors[i % theme.colors.length]
        });
      }
      return { items: items };
    }
    if (theme.kind === 'bats') {
      for (i = 0; i < 8; i++) {
        items.push({
          x: rand(0, w * SAFE_X), y: rand(h * 0.16, h * 0.86),
          vx: (i % 2 === 0 ? 1 : -1) * rand(1.4, 2.7), s: rand(7, 11), phase: rand(0, TAU)
        });
      }
      return { items: items };
    }
    if (theme.kind === 'padel' || theme.kind === 'tennis') {
      for (i = 0; i < 10; i++) {
        r = rand(6, 8.5);
        bounce = rand(h * 0.011, h * 0.017);
        items.push({
          x: rand(r, Math.max(r * 2, w * 0.54 - r)), y: rand(h * 0.25, Math.max(h * 0.3, h - r)),
          vx: (i % 2 === 0 ? 1 : -1) * rand(1.0, 2.1), vy: rand(-bounce, 0),
          r: r, bounce: bounce, ang: rand(0, TAU), spin: rand(-0.1, 0.1),
          color: theme.kind === 'padel' && i % 4 === 0 ? theme.colors[1] : theme.colors[0]
        });
      }
      return { items: items };
    }
    for (i = 0; i < 26; i++) {
      items.push({
        x: rand(w * 0.01, maxX), y: rand(0, h), w: rand(5, 8), h: rand(2.5, 4.2),
        vy: rand(0.8, 1.7), sway: rand(0.35, 0.85), phase: rand(0, TAU),
        ang: rand(0, TAU), spin: rand(-0.1, 0.1), flip: rand(0, TAU), flipSpeed: rand(0.14, 0.26),
        alpha: rand(0.65, 0.88), color: theme.colors[i % theme.colors.length]
      });
    }
    return { items: items };
  }

  function drawFairyLights(g, colors, w, h, tick) {
    var y0 = h * TOP_Y, swags = 8, seg = w / swags, sag = Math.max(4, h * 0.016);
    var bulbs = 24, palette = [colors[1], colors[2], colors[3]];
    var i, x0, bx, by, t, alpha;

    g.strokeStyle = colors[4];
    g.lineWidth = 1.5;
    g.globalAlpha = 0.85;
    g.beginPath();
    g.moveTo(0, y0);
    for (i = 0; i < swags; i++) {
      x0 = i * seg;
      g.quadraticCurveTo(x0 + seg * 0.5, y0 + sag * 2, x0 + seg, y0);
    }
    g.stroke();

    for (i = 0; i < bulbs; i++) {
      bx = ((i + 0.5) / bulbs) * w;
      t = (bx - Math.floor(bx / seg) * seg) / seg;
      by = y0 + 4 * sag * t * (1 - t) + 2.5;
      alpha = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tick * 0.14 + i * 1.3));
      g.fillStyle = palette[i % 3];
      g.globalAlpha = alpha * 0.28;
      g.beginPath(); g.arc(bx, by, 5.5, 0, TAU); g.fill();
      g.globalAlpha = alpha;
      g.beginPath(); g.arc(bx, by, 2.6, 0, TAU); g.fill();
    }
  }

  function drawFireworks(g, theme, state, w, h) {
    var i, j, b, p, x, y, colour, dots, a, v, kept = [];
    if (--state.wait <= 0 && state.bursts.length < 3) {
      x = w * (Math.random() * 0.5 + 0.02);
      y = h * (Math.random() * 0.35 + 0.05);
      colour = pick(theme.colors);
      dots = [];
      for (i = 0; i < 28; i++) {
        a = TAU * i / 28;
        v = h * (0.006 + Math.random() * 0.006);
        dots.push({ x: x, y: y, dx: Math.cos(a) * v, dy: Math.sin(a) * v });
      }
      state.bursts.push({ colour: colour, age: 0, dots: dots });
      state.wait = 14 + Math.floor(Math.random() * 20);
    }
    for (i = 0; i < state.bursts.length; i++) {
      b = state.bursts[i];
      if (++b.age >= 30) continue;
      kept.push(b);
      g.globalAlpha = Math.max(0, 1 - b.age / 30);
      g.fillStyle = b.colour;
      for (j = 0; j < b.dots.length; j++) {
        p = b.dots[j];
        p.x += p.dx; p.y += p.dy; p.dy += h * 0.00025; p.dx *= 0.96; p.dy *= 0.98;
        g.fillRect(p.x, p.y, 3, 3);
      }
    }
    state.bursts = kept;
  }

  function drawScene(g, theme, state, w, h, tick) {
    var kind = theme.kind;
    if (kind === 'fireworks') { drawFireworks(g, theme, state, w, h); return; }

    var items = state.items, i, p, rx, ry, flap, sy, fade, pulse;
    var maxX = w * 0.55, minY = h * TOP_Y;

    if (kind === 'christmas' || kind === 'snow') {
      for (i = 0; i < items.length; i++) {
        p = items[i];
        p.y += p.vy; p.x += Math.sin(tick * 0.05 + p.phase) * p.sway;
        if (p.y > h + p.r) { p.y = -p.r; p.x = rand(w * 0.01, maxX); }
        g.fillStyle = p.color; g.globalAlpha = p.alpha;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
      }
      return;
    }

    if (kind === 'petals') {
      for (i = 0; i < items.length; i++) {
        p = items[i];
        p.y += p.vy; p.x += p.vx + Math.sin(tick * 0.06 + p.phase) * 0.55; p.ang += p.spin;
        if (p.y > h + p.r || p.x < -p.r || p.x > maxX + p.r) { p.y = -p.r; p.x = rand(w * 0.01, maxX); }
        g.save(); g.translate(p.x, p.y); g.rotate(p.ang);
        g.fillStyle = p.color; g.globalAlpha = p.alpha;
        g.beginPath();
        g.moveTo(0, -p.r); g.quadraticCurveTo(p.r * 0.65, 0, 0, p.r); g.quadraticCurveTo(-p.r * 0.65, 0, 0, -p.r);
        g.closePath(); g.fill(); g.restore();
      }
      return;
    }

    if (kind === 'eggs') {
      for (i = 0; i < items.length; i++) {
        p = items[i];
        p.y += p.vy; p.x += Math.sin(tick * 0.04 + p.phase) * p.sway;
        if (p.y > h + p.r) { p.y = minY - p.r; p.x = rand(w * 0.02, w * 0.53); }
        rx = p.r * 0.72; ry = p.r;
        g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(tick * 0.05 + p.phase) * 0.25);
        g.globalAlpha = 0.74; g.fillStyle = p.color;
        g.beginPath();
        g.moveTo(0, -ry);
        g.bezierCurveTo(rx * 0.95, -ry, rx * 1.1, ry * 0.2, 0, ry);
        g.bezierCurveTo(-rx * 1.1, ry * 0.2, -rx * 0.95, -ry, 0, -ry);
        g.closePath(); g.fill();
        g.strokeStyle = p.band; g.lineWidth = Math.max(1.5, p.r * 0.2);
        g.beginPath(); g.moveTo(-rx * 0.76, ry * 0.05); g.quadraticCurveTo(0, ry * 0.28, rx * 0.76, ry * 0.05);
        g.stroke(); g.restore();
      }
      return;
    }

    if (kind === 'sparks') {
      for (i = 0; i < items.length; i++) {
        p = items[i];
        p.y -= p.vy; p.x += Math.sin(tick * 0.09 + p.phase) * p.sway;
        if (p.y < minY) { p.y = h + rand(0, 20); p.x = rand(w * 0.02, w * 0.54); }
        fade = Math.min(1, Math.max(0, (p.y - minY) / (h * 0.24)));
        pulse = 0.65 + 0.35 * Math.sin(tick * 0.22 + p.phase);
        g.fillStyle = p.color;
        g.globalAlpha = p.alpha * fade * pulse * 0.32;
        g.beginPath(); g.arc(p.x, p.y, p.r * 2.2, 0, TAU); g.fill();
        g.globalAlpha = p.alpha * fade * pulse;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
      }
      return;
    }

    if (kind === 'leaves') {
      for (i = 0; i < items.length; i++) {
        p = items[i];
        p.y += p.vy; p.x += Math.sin(tick * 0.05 + p.phase) * p.sway; p.ang += p.spin; p.flip += p.flipSpeed;
        if (p.y > h + p.r) { p.y = -p.r; p.x = rand(w * 0.01, maxX); }
        sy = Math.cos(p.flip);
        sy = sy < 0 ? Math.min(-0.18, sy) : Math.max(0.18, sy);
        g.save(); g.translate(p.x, p.y); g.rotate(p.ang); g.scale(1, sy);
        g.fillStyle = p.color; g.globalAlpha = p.alpha;
        g.beginPath();
        g.moveTo(0, -p.r); g.quadraticCurveTo(p.r * 0.9, -p.r * 0.15, 0, p.r); g.quadraticCurveTo(-p.r * 0.9, -p.r * 0.15, 0, -p.r);
        g.closePath(); g.fill(); g.restore();
      }
      return;
    }

    if (kind === 'bats') {
      g.fillStyle = theme.colors[0]; g.globalAlpha = 0.72;
      for (i = 0; i < items.length; i++) {
        p = items[i]; p.x += p.vx;
        if (p.vx > 0 && p.x > w * SAFE_X + 24) { p.x = -24; p.y = rand(h * 0.16, h * 0.86); }
        else if (p.vx < 0 && p.x < -24) { p.x = w * SAFE_X + 24; p.y = rand(h * 0.16, h * 0.86); }
        flap = Math.sin(tick * 0.38 + p.phase) * p.s * 0.65;
        g.save(); g.translate(p.x, p.y + Math.sin(tick * 0.1 + p.phase) * 4);
        g.beginPath();
        g.moveTo(0, -p.s * 0.28);
        g.quadraticCurveTo(p.s * 0.55, -p.s * 0.75 + flap, p.s * 1.45, -p.s * 0.1 + flap);
        g.quadraticCurveTo(p.s * 0.85, p.s * 0.15 + flap * 0.4, p.s * 0.35, p.s * 0.35);
        g.lineTo(0, p.s * 0.22); g.lineTo(-p.s * 0.35, p.s * 0.35);
        g.quadraticCurveTo(-p.s * 0.85, p.s * 0.15 + flap * 0.4, -p.s * 1.45, -p.s * 0.1 + flap);
        g.quadraticCurveTo(-p.s * 0.55, -p.s * 0.75 + flap, 0, -p.s * 0.28);
        g.closePath(); g.fill(); g.restore();
      }
      return;
    }

    if (kind === 'padel' || kind === 'tennis') {
      var grav = h * 0.00055, rightWall = w * 0.54;
      for (i = 0; i < items.length; i++) {
        p = items[i]; p.x += p.vx; p.y += p.vy; p.vy += grav; p.ang += p.spin;
        if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx); }
        else if (p.x > rightWall - p.r) { p.x = rightWall - p.r; p.vx = -Math.abs(p.vx); }
        if (p.y > h - p.r) { p.y = h - p.r; p.vy = -p.bounce; }
        else if (p.y < minY + p.r) { p.y = minY + p.r; p.vy = Math.abs(p.vy) * 0.5; }
        g.save(); g.translate(p.x, p.y); g.rotate(p.ang);
        g.globalAlpha = 0.76; g.fillStyle = p.color;
        g.beginPath(); g.arc(0, 0, p.r, 0, TAU); g.fill();
        if (kind === 'tennis') {
          g.strokeStyle = theme.colors[1]; g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(-p.r * 0.55, -p.r * 0.78); g.quadraticCurveTo(-p.r * 0.12, 0, -p.r * 0.55, p.r * 0.78);
          g.moveTo(p.r * 0.55, -p.r * 0.78); g.quadraticCurveTo(p.r * 0.12, 0, p.r * 0.55, p.r * 0.78);
          g.stroke();
        }
        g.restore();
      }
      return;
    }

    for (i = 0; i < items.length; i++) {
      p = items[i];
      p.y += p.vy; p.x += Math.sin(tick * 0.06 + p.phase) * p.sway; p.ang += p.spin; p.flip += p.flipSpeed;
      if (p.y > h + 10) { p.y = -10; p.x = rand(w * 0.01, maxX); }
      g.save(); g.translate(p.x, p.y); g.rotate(p.ang); g.scale(1, Math.cos(p.flip));
      g.fillStyle = p.color; g.globalAlpha = p.alpha;
      g.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
      g.restore();
    }
  }

  function apply(key, opts) {
    clearAll();
    var k = typeof key === 'string' ? key.trim().toLowerCase() : '';
    var theme = k && k !== 'standard' ? THEMES[k] : null;
    if (!theme) return;

    var doc = getDoc();
    if (!doc || !doc.body) return;
    var club = opts && opts.club != null ? String(opts.club).trim() : '';

    styleEl = doc.createElement('style');
    styleEl.id = 'padejaSeasonStyle';
    styleEl.textContent = buildCss(theme.rule);
    (doc.head || doc.documentElement || doc.body).appendChild(styleEl);

    barEl = doc.createElement('div');
    barEl.id = 'padejaSeasonBar';
    var headEl = doc.createElement('b');
    headEl.textContent = theme.head;
    barEl.appendChild(headEl);
    if (club) {
      var subEl = doc.createElement('span');
      subEl.textContent = theme.pre + ' ' + club;
      barEl.appendChild(subEl);
    }
    doc.body.appendChild(barEl);
    setBodyClass(doc, true);
    if (reducedMotion()) return;

    skyEl = doc.createElement('canvas');
    skyEl.id = 'padejaSeasonSky';
    if (skyEl.setAttribute) skyEl.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(skyEl);

    var g = skyEl.getContext ? skyEl.getContext('2d') : null;
    if (!g) return;

    var state = null, tickCount = 0;
    function frame() {
      if (!skyEl) return;
      var w = Math.max(2, Math.round((root.innerWidth || 1920) / 2));
      var h = Math.max(2, Math.round((root.innerHeight || 1080) / 2));
      if (skyEl.width !== w || skyEl.height !== h) {
        skyEl.width = w; skyEl.height = h;
        state = initScene(theme, w, h);
      } else if (!state) {
        state = initScene(theme, w, h);
      }
      tickCount += 1;
      g.clearRect(0, 0, w, h);
      drawScene(g, theme, state, w, h, tickCount);
      g.globalAlpha = 1;
      g.clearRect(w * SAFE_X, h * TOP_Y, w * (1 - SAFE_X), h * (1 - TOP_Y));
      if (theme.kind === 'christmas') {
        drawFairyLights(g, theme.colors, w, h, tickCount);
        g.globalAlpha = 1;
      }
    }

    activeTimer = root.setInterval ? root.setInterval(frame, 50) : setInterval(frame, 50);
  }

  root.PadejaSeasons = { KEYS: KEYS, apply: apply };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {}));
