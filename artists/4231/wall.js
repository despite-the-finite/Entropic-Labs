/* 4231 — the wall.
 * ==========================================================================
 * Two jobs, both small:
 *
 *   1. Paint the brick wall behind the piece onto the canvas. Bricks, mortar,
 *      grime, a few clouds of overspray and a crowd of old tags underneath the
 *      new piece. Painted once, from a seeded random so it is the same wall on
 *      every visit, and repainted only when the width changes. No loop: the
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
    var PALETTE = ['#A855F7', '#FF8A1F', '#2FE0C7', '#FF3FA0', '#D7F23A', '#FFD23F', '#F3EEF7'];
    var HANDS = [
      'Impact, Haettenschweiler, "Arial Narrow Bold", "Arial Black", sans-serif',
      '"Brush Script MT", "Segoe Script", "Bradley Hand", "Comic Sans MS", cursive',
      '"Arial Black", Arial, sans-serif'
    ];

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

      // base
      ctx.fillStyle = '#140B1A';
      ctx.fillRect(0, 0, w, h);

      // bricks
      var bw = 72, bh = 30, gap = 3;
      var rows = Math.ceil(h / (bh + gap)) + 1;
      var cols = Math.ceil(w / (bw + gap)) + 2;
      for(var y = 0; y < rows; y++){
        var off = (y % 2) ? -(bw + gap) / 2 : 0;
        for(var x = 0; x < cols; x++){
          var bx = off + x * (bw + gap);
          var by = y * (bh + gap);
          var tone = 0.72 + r() * 0.5;                 // 0.72 .. 1.22
          var warm = r() < 0.12;                       // the odd browner brick
          var rr = Math.round((warm ? 62 : 44) * tone);
          var gg = Math.round((warm ? 30 : 22) * tone);
          var bb = Math.round((warm ? 34 : 44) * tone);
          ctx.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
          ctx.fillRect(bx, by, bw, bh);
          // a lighter top edge catches the lamp
          ctx.fillStyle = 'rgba(255,230,210,' + (0.02 + r() * 0.04) + ')';
          ctx.fillRect(bx, by, bw, 2);
          // chips
          if(r() < 0.18){
            ctx.fillStyle = 'rgba(0,0,0,' + (0.15 + r() * 0.25) + ')';
            ctx.beginPath();
            ctx.arc(bx + r() * bw, by + r() * bh, 2 + r() * 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // damp: a dark bloom low on the wall, a couple of water stains
      var damp = ctx.createLinearGradient(0, h * 0.55, 0, h);
      damp.addColorStop(0, 'rgba(0,0,0,0)');
      damp.addColorStop(1, 'rgba(5,2,8,0.75)');
      ctx.fillStyle = damp;
      ctx.fillRect(0, 0, w, h);
      for(var i = 0; i < 3; i++){
        var sx = r() * w, sy = r() * h * 0.5;
        var stain = ctx.createRadialGradient(sx, sy, 0, sx, sy, 80 + r() * 160);
        stain.addColorStop(0, 'rgba(0,0,0,0.35)');
        stain.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = stain;
        ctx.fillRect(0, 0, w, h);
      }

      // old tags, under everything that follows
      var n = Math.round(w * h / 22000);
      for(i = 0; i < n; i++){
        var word = WORDS[Math.floor(r() * WORDS.length)];
        var size = 16 + r() * 40;
        var px = r() * w, py = r() * h;
        var rot = (r() - 0.5) * 0.9;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.font = (r() < 0.5 ? 'bold ' : '') + size + 'px ' + HANDS[Math.floor(r() * HANDS.length)];
        var col = PALETTE[Math.floor(r() * PALETTE.length)];
        var alpha = 0.08 + r() * 0.22;
        ctx.globalAlpha = alpha;
        if(r() < 0.35){
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = col;
          ctx.strokeText(word, 0, 0);
        }else{
          ctx.fillStyle = col;
          ctx.fillText(word, 0, 0);
        }
        // the odd drip off a letter
        if(r() < 0.3){
          ctx.fillStyle = col;
          var dx = r() * size * 1.5, dl = 6 + r() * 26;
          ctx.fillRect(dx, 2, 2, dl);
          ctx.beginPath(); ctx.arc(dx + 1, 2 + dl, 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // overspray: soft clouds in the piece's colours
      for(i = 0; i < 9; i++){
        var cx = r() * w, cy = r() * h;
        var rad = 60 + r() * 220;
        var cloud = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        var c = PALETTE[Math.floor(r() * (PALETTE.length - 1))];
        cloud.addColorStop(0, c);
        cloud.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.07 + r() * 0.09;
        ctx.fillStyle = cloud;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;

      // speckle: the grain of a wall
      var dots = Math.round(w * h / 900);
      for(i = 0; i < dots; i++){
        ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(r() * w, r() * h, 1, 1);
      }

      // the lamp's pool on the bricks (the CSS lamp flickers over this)
      var pool = ctx.createRadialGradient(w / 2, -h * 0.1, 0, w / 2, -h * 0.1, h * 0.9);
      pool.addColorStop(0, 'rgba(255,236,200,0.16)');
      pool.addColorStop(1, 'rgba(255,236,200,0)');
      ctx.fillStyle = pool;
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
      readout.innerHTML = 'Reads: <b>' + word + '</b>';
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
