/* 4231 — the wall.
 * ==========================================================================
 * Two jobs, both small:
 *
 *   1. Paint the wall behind the piece onto the canvas: tar black, thrown
 *      splats of paint with their drips, clouds of overspray, stencilled
 *      crowns and arrows, and a crowd of old tags underneath the new piece.
 *      Painted once, from a seeded random so it is the same wall on every
 *      visit, and repainted only when the width changes. No loop: the
 *      only things that move on this page are CSS, and CSS stops them under
 *      prefers-reduced-motion.
 *
 *   2. The cipher. THIS, numbered one to four, rearranged into 4·2·3·1. The
 *      tiles slide to their new slots with a transform (CSS animates it; under
 *      reduced motion the same transform applies without a transition).
 *
 * No dependencies; bails quietly if the canvas is missing.
 * ========================================================================== */
(function(){
  'use strict';

  // A small seeded random (mulberry32) so the wall is the same wall each time.
  function rng(seed){
    var a = seed >>> 0;
    return function(){
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------ the wall --- */

  var canvas = document.getElementById('wall');
  if(canvas && canvas.getContext){
    var ctx = canvas.getContext('2d');

    // Words on the wall. Names and numbers from the page itself, and the kind
    // of thing that gets written on a wall — nothing that claims to be a fact.
    var WORDS = [
      '4231', 'CAESAR', 'SWIFT', 'DRE', 'THIS', 'SHIT', 'EST 02', '2002',
      'NO MERCY', 'MIC CHECK', 'ONE TWO', 'PEACE', 'RETIRED', 'STILL UP',
      'FOUR', 'TWO', 'THREE', 'ONE', 'WHO?', 'NEXT', '★', '✕✕', 'RIP',
      'DISS', 'CYPHER', 'BARS', 'WE OUT', '#1', 'OK', 'EL'
    ];
    var PALETTE = ['#C8FF00', '#FF3D00', '#B600FF', '#00E5FF'];
    var HANDS = [
      'Impact, Haettenschweiler, "Arial Narrow Bold", "Arial Black", sans-serif',
      '"Brush Script MT", "Segoe Script", "Bradley Hand", "Comic Sans MS", cursive',
      '"Arial Black", Arial, sans-serif'
    ];

    // One thrown splat: an irregular blob, a few satellite drops, and drips
    // running down from its underside.
    function splat(r, cx, cy, rad, col, alpha){
      // radii that vary smoothly round the blob, then a curve through them
      var n = 26 + Math.floor(r() * 12);
      var raw = [], k;
      for(k = 0; k < n; k++) raw.push(0.6 + r() * 0.8);
      var radii = [];
      for(k = 0; k < n; k++){
        radii.push((raw[(k + n - 1) % n] + raw[k] * 2 + raw[(k + 1) % n]) / 4 * rad);
      }
      var pts = [];
      for(k = 0; k < n; k++){
        var a = (k / n) * Math.PI * 2;
        pts.push([cx + Math.cos(a) * radii[k], cy + Math.sin(a) * radii[k] * 0.9]);
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
      for(k = 0; k < n; k++){
        var p = pts[k], q = pts[(k + 1) % n];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      }
      ctx.closePath();
      ctx.fill();
      // a few spikes thrown off the edge
      var sp = 2 + Math.floor(r() * 5);
      for(k = 0; k < sp; k++){
        var sa = r() * Math.PI * 2, sl = rad * (0.9 + r() * 0.9);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(sa - 0.12) * rad * 0.7, cy + Math.sin(sa - 0.12) * rad * 0.7);
        ctx.lineTo(cx + Math.cos(sa) * sl, cy + Math.sin(sa) * sl);
        ctx.lineTo(cx + Math.cos(sa + 0.12) * rad * 0.7, cy + Math.sin(sa + 0.12) * rad * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + Math.cos(sa) * sl, cy + Math.sin(sa) * sl, 2 + r() * rad * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      // satellites
      var m = 8 + Math.floor(r() * 16);
      for(k = 0; k < m; k++){
        var d = rad * (0.9 + r() * 1.4), a2 = r() * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a2) * d, cy + Math.sin(a2) * d, 1 + r() * (rad * 0.07), 0, Math.PI * 2);
        ctx.fill();
      }
      // drips
      var dn = Math.floor(r() * 4);
      for(k = 0; k < dn; k++){
        var dx = cx + (r() - 0.5) * rad * 1.2, w = 2 + r() * 5, len = rad * (0.4 + r() * 1.6);
        ctx.fillRect(dx - w / 2, cy, w, len);
        ctx.beginPath(); ctx.arc(dx, cy + len, w * 0.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function crown(r, x, y, s, col, alpha){
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2 + s * 0.06;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s * 0.15, y - s * 0.55);
      ctx.lineTo(x + s * 0.33, y - s * 0.2);
      ctx.lineTo(x + s * 0.5, y - s * 0.7);
      ctx.lineTo(x + s * 0.67, y - s * 0.2);
      ctx.lineTo(x + s * 0.85, y - s * 0.55);
      ctx.lineTo(x + s, y);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    var lastW = 0;

    function paint(){
      var rect = canvas.getBoundingClientRect();
      var w = Math.max(1, Math.round(rect.width));
      var h = Math.max(1, Math.round(rect.height));
      if(w === lastW && canvas.height === Math.round(h * dpr())) return;
      lastW = w;
      var s = dpr();
      canvas.width = Math.round(w * s);
      canvas.height = Math.round(h * s);
      ctx.setTransform(s, 0, 0, s, 0, 0);

      var r = rng(4231);

      // tar
      ctx.fillStyle = '#101010';
      ctx.fillRect(0, 0, w, h);

      // the grain of a painted-over wall: patches a shade off black
      for(var i = 0; i < 40; i++){
        var px = r() * w, py = r() * h, pr = 60 + r() * 260;
        var g = ctx.createRadialGradient(px, py, 0, px, py, pr);
        var tone = r() < 0.5 ? 'rgba(255,255,255,' : 'rgba(0,0,0,';
        g.addColorStop(0, tone + (0.025 + r() * 0.04) + ')');
        g.addColorStop(1, tone + '0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // old tags underneath
      var n = Math.round(w * h / 26000);
      for(i = 0; i < n; i++){
        var word = WORDS[Math.floor(r() * WORDS.length)];
        var size = 16 + r() * 44;
        ctx.save();
        ctx.translate(r() * w, r() * h);
        ctx.rotate((r() - 0.5) * 0.9);
        ctx.font = (r() < 0.5 ? 'bold ' : '') + size + 'px ' + HANDS[Math.floor(r() * HANDS.length)];
        var col = r() < 0.3 ? '#F3EBDD' : PALETTE[Math.floor(r() * PALETTE.length)];
        ctx.globalAlpha = 0.06 + r() * 0.16;
        if(r() < 0.35){ ctx.lineWidth = 1.5; ctx.strokeStyle = col; ctx.strokeText(word, 0, 0); }
        else { ctx.fillStyle = col; ctx.fillText(word, 0, 0); }
        ctx.restore();
      }

      // soft clouds of overspray
      for(i = 0; i < 10; i++){
        var cx = r() * w, cy = r() * h, rad = 80 + r() * 260;
        var cloud = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        var c = PALETTE[Math.floor(r() * PALETTE.length)];
        cloud.addColorStop(0, c);
        cloud.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.08 + r() * 0.12;
        ctx.fillStyle = cloud;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;

      // thrown paint: big splats toward the edges, smaller ones anywhere
      var big = 5 + Math.round(w / 400);
      for(i = 0; i < big; i++){
        var edge = r();
        var sx = edge < 0.5 ? r() * w * 0.3 : w - r() * w * 0.3;
        var sy = r() * h;
        splat(r, sx, sy, 40 + r() * 80, PALETTE[Math.floor(r() * PALETTE.length)], 0.7 + r() * 0.25);
      }
      var small = Math.round(w * h / 60000);
      for(i = 0; i < small; i++){
        splat(r, r() * w, r() * h, 8 + r() * 30, PALETTE[Math.floor(r() * PALETTE.length)], 0.5 + r() * 0.4);
      }

      // a few crowns and arrows, stencilled in dirty white
      for(i = 0; i < 4; i++){
        crown(r, r() * w, r() * h, 30 + r() * 50, '#F3EBDD', 0.25 + r() * 0.35);
      }
      ctx.strokeStyle = '#F3EBDD';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for(i = 0; i < 5; i++){
        var ax = r() * w, ay = r() * h, al = 40 + r() * 90, aa = (r() - 0.5) * 1.4;
        var ex = ax + Math.cos(aa) * al, ey = ay + Math.sin(aa) * al;
        ctx.globalAlpha = 0.2 + r() * 0.3;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - Math.cos(aa - 0.5) * 16, ey - Math.sin(aa - 0.5) * 16);
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex - Math.cos(aa + 0.5) * 16, ey - Math.sin(aa + 0.5) * 16);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // speckle, and a dark floor
      var dots = Math.round(w * h / 700);
      for(i = 0; i < dots; i++){
        ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.25)';
        ctx.fillRect(r() * w, r() * h, 1, 1);
      }
      var floor = ctx.createLinearGradient(0, h * 0.6, 0, h);
      floor.addColorStop(0, 'rgba(16,16,16,0)');
      floor.addColorStop(1, 'rgba(16,16,16,0.85)');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 0, w, h);
    }

    function dpr(){ return Math.min(window.devicePixelRatio || 1, 2); }

    var resizeT = null;
    window.addEventListener('resize', function(){
      clearTimeout(resizeT);
      resizeT = setTimeout(paint, 160);
    });
    paint();
  }

  /* ------------------------------------------------------- the living wall --- */

  // A handful of windows in the skyline blink, on their own slow clocks. Under
  // prefers-reduced-motion the CSS leaves them lit and still.
  var wins = document.querySelectorAll('.skyline .sky-w rect');
  if(wins.length){
    var pick = rng(2002);
    for(var wi = 0; wi < 14; wi++){
      var el = wins[Math.floor(pick() * wins.length)];
      el.setAttribute('class', 'blink');
      el.style.animationDelay = (-pick() * 9).toFixed(2) + 's';
      el.style.animationDuration = (6 + pick() * 8).toFixed(2) + 's';
    }
  }

  /* ---------------------------------------------------------- the cipher --- */

  var board = document.getElementById('cipher');
  var btn = document.getElementById('decode');
  var readout = document.getElementById('readout');
  if(board && btn && readout){
    var tiles = Array.prototype.slice.call(board.querySelectorAll('.tile'));
    var ORDER = ['4', '2', '3', '1'];          // the name, as slots
    var byN = {};
    tiles.forEach(function(t){ byN[t.getAttribute('data-n')] = t; });

    function layout(decoded){
      // Where each tile sits now, and where its slot is after the rearrangement.
      var slots = tiles.map(function(t){ return t.offsetLeft; });
      tiles.forEach(function(t, i){
        var target = i;
        if(decoded){
          target = ORDER.indexOf(t.getAttribute('data-n'));
        }
        var dx = slots[target] - slots[i];
        t.style.transform = dx ? 'translateX(' + dx + 'px)' : '';
      });
      var word = decoded
        ? ORDER.map(function(n){ return byN[n].getAttribute('data-letter'); }).join('')
        : tiles.map(function(t){ return t.getAttribute('data-letter'); }).join('');
      readout.innerHTML = '<b>' + word + '</b>.';
      board.setAttribute('data-state', decoded ? 'shit' : 'this');
      btn.textContent = decoded ? 'Put it back' : 'Rearrange';
      btn.setAttribute('aria-pressed', decoded ? 'true' : 'false');
    }

    btn.addEventListener('click', function(){
      layout(board.getAttribute('data-state') !== 'shit');
    });
    // keep the slide honest if the tiles change width
    window.addEventListener('resize', function(){
      if(board.getAttribute('data-state') === 'shit'){
        tiles.forEach(function(t){ t.style.transition = 'none'; });
        layout(true);
        // let the next frame restore the transition
        setTimeout(function(){ tiles.forEach(function(t){ t.style.transition = ''; }); }, 0);
      }
    });
  }
})();
