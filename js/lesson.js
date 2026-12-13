/* Shared lesson player for a course registered on window.AP_COURSES.
   The page's data-course attribute wins; otherwise the address uses
   ?course=, and a topic opened with no course is Grade 1. */
(function () {
  'use strict';

  var PRAISE = ['Brilliant!', 'Fantastic!', 'Superb!', 'Wonderful!'];
  var praiseAt = 0;
  var cheerCtx = null;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function nextPraise() {
    var word = PRAISE[praiseAt % PRAISE.length];
    praiseAt += 1;
    return word;
  }

  function motionStill() {
    var root = document.documentElement;
    return root.getAttribute('data-motion') === 'off' || root.classList.contains('is-motion-paused');
  }

  function playCheer() {
    if (document.hidden) return;
    var store = null;
    try { store = window.localStorage; } catch (e) { store = null; }
    if (store && store.getItem('apporatory:sound') === 'off') return;
    var master = 100, effects = 70;
    try {
      var saved = JSON.parse((store && store.getItem('apporatory:volume')) || 'null');
      if (saved) {
        if (saved.master >= 0 && saved.master <= 100) master = saved.master;
        if (saved.effects >= 0 && saved.effects <= 100) effects = saved.effects;
      }
    } catch (e) { /* use the usual levels */ }
    if (!master || !effects) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!cheerCtx) cheerCtx = new AC();
      if (cheerCtx.state === 'suspended') cheerCtx.resume();
      var t = cheerCtx.currentTime;
      var level = 0.2 * (master / 100) * (effects / 100);
      [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
        var osc = cheerCtx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        var g = cheerCtx.createGain();
        var start = t + i * 0.07;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(level, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
        osc.connect(g);
        g.connect(cheerCtx.destination);
        osc.start(start);
        osc.stop(start + 0.34);
      });
    } catch (e) { /* this browser would not play it */ }
  }

  function cheerBlock() {
    var box = el('div', 'cheer');
    box.appendChild(el('p', 'cheer__word', nextPraise()));
    var stars = el('div', 'cheer__stars');
    stars.setAttribute('aria-hidden', 'true');
    var count = motionStill() ? 5 : 8;
    for (var i = 0; i < count; i++) {
      var star = el('i', 'cheer__star');
      var angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      var dist = i % 2 ? 58 : 96;
      star.style.setProperty('--x', Math.round(Math.cos(angle) * dist) + 'px');
      star.style.setProperty('--y', Math.round(Math.sin(angle) * dist) + 'px');
      star.style.setProperty('--i', String(i));
      stars.appendChild(star);
    }
    box.appendChild(stars);
    return box;
  }

  function choiceText(question, id) {
    var choices = question.choices;
    for (var i = 0; i < choices.length; i++) if (choices[i].id === id) return choices[i].text;
    return '';
  }

  var SVGNS = 'http://www.w3.org/2000/svg';

  function svgEl(name, attrs, text) {
    var node = document.createElementNS(SVGNS, name);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (attrs[key] != null) node.setAttribute(key, String(attrs[key]));
      });
    }
    if (text != null) node.textContent = String(text);
    return node;
  }

  function diagram(w, h, subject) {
    return svgEl('svg', {
      class: 'figdiagram figdiagram--' + (subject || 'maths'),
      viewBox: '0 0 ' + w + ' ' + h
    });
  }

  function figure(node, label, showCaption) {
    var wrap = el('figure', 'pic');
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('focusable', 'false');
    wrap.appendChild(node);
    if (showCaption && label) wrap.appendChild(el('figcaption', 'pic__cap', label));
    else if (label) {
      wrap.setAttribute('role', 'img');
      wrap.setAttribute('aria-label', label);
    }
    return wrap;
  }

  function legend(root, x, y, rows) {
    rows.forEach(function (row, i) {
      var yy = y + i * 28;
      root.appendChild(svgEl('rect', {
        x: x,
        y: yy,
        width: 18,
        height: 18,
        rx: row.round ? 9 : 0,
        fill: row.fill || 'var(--bg)',
        stroke: row.stroke || 'var(--line-strong)',
        'stroke-width': row.thick || 2
      }));
      if (row.none) {
        root.appendChild(svgEl('line', {
          x1: x + 1,
          y1: yy + 17,
          x2: x + 17,
          y2: yy + 1,
          stroke: 'var(--accent)',
          'stroke-width': 2
        }));
      }
      root.appendChild(svgEl('text', { x: x + 26, y: yy + 14, 'font-size': 14 }, row.label));
    });
  }

  function dotsDiagram(pic) {
    var n = pic.n;
    var name = pic.name || 'counter';
    var w = 520;
    var size = 44;
    var gap = 18;
    var total = n * size + Math.max(0, n - 1) * gap;
    var x0 = (w - total) / 2;
    var svg = diagram(w, 120);
    for (var i = 0; i < n; i++) {
      svg.appendChild(svgEl('rect', {
        x: x0 + i * (size + gap),
        y: 38,
        width: size,
        height: size,
        fill: 'var(--maths-fill)',
        stroke: 'var(--line-strong)',
        'stroke-width': 2
      }));
    }
    var words = [];
    for (var c = 0; c < n; c++) words.push(name);
    return figure(svg, words.join(', '), false);
  }

  function countDiagram(pic) {
    var svg = diagram(520, 248);
    var n = pic.dots || 5;
    var size = 36;
    var gap = 12;
    var total = n * size + (n - 1) * gap;
    var x0 = (520 - total) / 2;
    for (var i = 0; i < n; i++) {
      var x = x0 + i * (size + gap);
      svg.appendChild(svgEl('rect', {
        x: x, y: 16, width: size, height: size,
        fill: 'var(--maths-fill)', stroke: 'var(--line-strong)', 'stroke-width': 2
      }));
      svg.appendChild(svgEl('text', {
        class: 'figdiagram__num', x: x + size / 2, y: 40,
        'text-anchor': 'middle', 'font-size': 18, fill: 'var(--on-fill)'
      }, i + 1));
    }
    var from = pic.from;
    var to = pic.to;
    var y = 150;
    svg.appendChild(svgEl('line', { x1: 36, y1: y, x2: 484, y2: y, stroke: 'var(--line-strong)', 'stroke-width': 3 }));
    function nx(v) { return 36 + (v - from) / (to - from) * 448; }
    for (var v = from; v <= to; v++) {
      var px = nx(v);
      svg.appendChild(svgEl('line', { x1: px, y1: y - 8, x2: px, y2: y + 8, stroke: 'var(--line-strong)', 'stroke-width': 2 }));
      svg.appendChild(svgEl('text', {
        class: 'figdiagram__num', x: px, y: y + 32,
        'text-anchor': 'middle', 'font-size': 16
      }, v));
      if (v === pic.focus) {
        svg.appendChild(svgEl('rect', {
          x: px - 16, y: y - 16, width: 32, height: 32,
          fill: 'none', stroke: 'var(--accent)', 'stroke-width': 3
        }));
      }
    }
    var a = nx(pic.focus);
    var b = nx(pic.focus + 1);
    var c = nx(pic.focus - 1);
    svg.appendChild(svgEl('line', { x1: a, y1: y - 28, x2: b - 8, y2: y - 28, stroke: 'var(--accent)', 'stroke-width': 2 }));
    svg.appendChild(svgEl('polygon', { points: (b - 2) + ',' + (y - 28) + ' ' + (b - 12) + ',' + (y - 34) + ' ' + (b - 12) + ',' + (y - 22), fill: 'var(--accent)' }));
    svg.appendChild(svgEl('text', { x: (a + b) / 2, y: y - 36, 'text-anchor': 'middle', 'font-size': 14 }, '+1'));
    svg.appendChild(svgEl('line', { x1: a, y1: y + 52, x2: c + 8, y2: y + 52, stroke: 'var(--accent-2)', 'stroke-width': 2 }));
    svg.appendChild(svgEl('polygon', { points: (c + 2) + ',' + (y + 52) + ' ' + (c + 12) + ',' + (y + 46) + ' ' + (c + 12) + ',' + (y + 58), fill: 'var(--accent-2)' }));
    svg.appendChild(svgEl('text', { x: (a + c) / 2, y: y + 72, 'text-anchor': 'middle', 'font-size': 14 }, '−1'));
    return figure(svg, pic.caption, true);
  }

  function wordsDiagram(pic) {
    var pairs = pic.pairs;
    var svg = diagram(520, 36 + pairs.length * 44);
    svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: 36, y: 24, 'font-size': 14 }, 'Digits'));
    svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: 250, y: 24, 'font-size': 14 }, 'Word'));
    pairs.forEach(function (pair, i) {
      var y = 36 + i * 44;
      var on = pair[0] === pic.highlight;
      svg.appendChild(svgEl('rect', {
        x: 16, y: y, width: 488, height: 36,
        fill: on ? 'var(--surface)' : 'var(--bg)',
        stroke: 'var(--line-strong)',
        'stroke-width': on ? 3 : 2
      }));
      svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: 48, y: y + 25, 'font-size': 20 }, pair[0]));
      svg.appendChild(svgEl('text', { x: 180, y: y + 24, 'font-size': 16 }, '='));
      svg.appendChild(svgEl('text', { x: 250, y: y + 24, 'font-size': 18 }, pair[1]));
    });
    return figure(svg, pic.caption, true);
  }

  function tensDiagram(pic) {
    var tens = pic.tens || 0;
    var ones = pic.ones || 0;
    var h = pic.value ? 220 : 180;
    var svg = diagram(520, h);
    svg.appendChild(svgEl('rect', { x: 16, y: 16, width: 312, height: pic.value ? 150 : h - 32, fill: 'var(--surface)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
    svg.appendChild(svgEl('rect', { x: 340, y: 16, width: 164, height: pic.value ? 150 : h - 32, fill: 'var(--bg)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
    svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: 28, y: 38, 'font-size': 14 }, 'Tens'));
    svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: 352, y: 38, 'font-size': 14 }, 'Ones'));
    for (var t = 0; t < tens; t++) {
      svg.appendChild(svgEl('rect', {
        x: 28 + t * 36, y: 52, width: 28, height: 72,
        fill: 'var(--maths-fill)', stroke: 'var(--line-strong)', 'stroke-width': 2
      }));
      svg.appendChild(svgEl('text', {
        class: 'figdiagram__num', x: 42 + t * 36, y: 94,
        'text-anchor': 'middle', 'font-size': 13, fill: 'var(--on-fill)'
      }, '10'));
    }
    for (var o = 0; o < ones; o++) {
      svg.appendChild(svgEl('rect', {
        x: 352 + (o % 5) * 30, y: 96, width: 24, height: 24,
        fill: 'var(--maths)', stroke: 'var(--line-strong)', 'stroke-width': 2
      }));
    }
    svg.appendChild(svgEl('text', { x: 28, y: 148, 'font-size': 14 }, tens + (tens === 1 ? ' ten' : ' tens')));
    svg.appendChild(svgEl('text', { x: 352, y: 148, 'font-size': 14 }, ones + (ones === 1 ? ' one' : ' ones')));
    if (pic.value) {
      svg.appendChild(svgEl('text', {
        class: 'figdiagram__num', x: 16, y: 202, 'font-size': 20
      }, tens + ' × 10 + ' + ones + ' = ' + (tens * 10 + ones)));
    }
    var label = pic.caption || (tens + ' tens and ' + ones + ' ones');
    return figure(svg, label, !!pic.caption);
  }

  function compareDiagram(pic) {
    var svg = diagram(520, 180);
    function pair(n, x) {
      var s = String(n);
      svg.appendChild(svgEl('rect', { x: x, y: 48, width: 52, height: 64, fill: 'var(--maths-fill)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
      svg.appendChild(svgEl('rect', { x: x + 60, y: 48, width: 52, height: 64, fill: 'var(--bg)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
      svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: x + 26, y: 92, 'text-anchor': 'middle', 'font-size': 32, fill: 'var(--on-fill)' }, s.charAt(0)));
      svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: x + 86, y: 92, 'text-anchor': 'middle', 'font-size': 32 }, s.charAt(1)));
      svg.appendChild(svgEl('text', { x: x + 26, y: 132, 'text-anchor': 'middle', 'font-size': 13 }, 'tens'));
      svg.appendChild(svgEl('text', { x: x + 86, y: 132, 'text-anchor': 'middle', 'font-size': 13 }, 'ones'));
    }
    pair(pic.a, 36);
    pair(pic.b, 332);
    var sign = pic.a < pic.b ? '<' : (pic.a > pic.b ? '>' : '=');
    svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: 260, y: 96, 'text-anchor': 'middle', 'font-size': 40 }, sign));
    return figure(svg, pic.caption, true);
  }

  function shiftDiagram(pic) {
    var n = pic.n;
    var svg = diagram(520, 200);
    var cards = [n - 10, n, n + 10];
    var tags = ['10 less', 'start', '10 more'];
    cards.forEach(function (value, i) {
      var x = 28 + i * 168;
      var s = String(value);
      svg.appendChild(svgEl('rect', {
        x: x, y: 28, width: 128, height: 108,
        fill: i === 1 ? 'var(--surface)' : 'var(--bg)',
        stroke: 'var(--line-strong)',
        'stroke-width': i === 1 ? 3 : 2
      }));
      svg.appendChild(svgEl('rect', { x: x + 16, y: 48, width: 40, height: 48, fill: 'var(--maths-fill)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
      svg.appendChild(svgEl('rect', { x: x + 64, y: 48, width: 40, height: 48, fill: 'var(--bg)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
      svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: x + 36, y: 82, 'text-anchor': 'middle', 'font-size': 24, fill: 'var(--on-fill)' }, s.charAt(0)));
      svg.appendChild(svgEl('text', { class: 'figdiagram__num', x: x + 84, y: 82, 'text-anchor': 'middle', 'font-size': 24 }, s.charAt(1)));
      svg.appendChild(svgEl('text', { x: x + 64, y: 122, 'text-anchor': 'middle', 'font-size': 14 }, tags[i]));
    });
    svg.appendChild(svgEl('text', { x: 176, y: 86, 'text-anchor': 'middle', 'font-size': 14 }, '−10'));
    svg.appendChild(svgEl('text', { x: 344, y: 86, 'text-anchor': 'middle', 'font-size': 14 }, '+10'));
    svg.appendChild(svgEl('text', { x: 28, y: 172, 'font-size': 14 }, 'The coloured digit is the tens. The ones digit stays the same.'));
    return figure(svg, pic.caption, true);
  }

  function leader(svg, x1, y1, x2, y2) {
    svg.appendChild(svgEl('line', {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: 'var(--ink)', 'stroke-width': 1.6
    }));
    svg.appendChild(svgEl('circle', { cx: x1, cy: y1, r: 3.4, fill: 'var(--ink)' }));
  }

  function labelLines(svg, x, y, rows, anchor) {
    rows.forEach(function (row, i) {
      svg.appendChild(svgEl('text', {
        class: i === 0 ? null : 'figdiagram__soft',
        x: x,
        y: y + i * 22,
        'text-anchor': anchor || 'start',
        'font-size': i === 0 ? 18 : 15
      }, row));
    });
  }

  function noteBox(svg, x, y, w, h, rows) {
    svg.appendChild(svgEl('rect', {
      x: x, y: y, width: w, height: h,
      fill: 'var(--bg)', stroke: 'var(--line-strong)', 'stroke-width': 2
    }));
    labelLines(svg, x + 14, y + 24, rows, 'start');
  }

  function mitochondrion(svg, cx, cy, rx, ry) {
    svg.appendChild(svgEl('ellipse', {
      cx: cx, cy: cy, rx: rx, ry: ry,
      fill: 'var(--accent)', stroke: 'var(--line-strong)', 'stroke-width': 2
    }));
    [-0.45, 0, 0.45].forEach(function (t) {
      svg.appendChild(svgEl('path', {
        d: 'M ' + (cx - rx * 0.55) + ' ' + (cy + ry * t) +
          ' Q ' + cx + ' ' + (cy + ry * (t - 0.55)) +
          ' ' + (cx + rx * 0.55) + ' ' + (cy + ry * t),
        fill: 'none', stroke: 'var(--bg)', 'stroke-width': 2
      }));
    });
  }

  function chloroplast(svg, cx, cy, rx, ry) {
    svg.appendChild(svgEl('ellipse', {
      cx: cx, cy: cy, rx: rx, ry: ry,
      fill: 'var(--biology-fill)', stroke: 'var(--biology)', 'stroke-width': 2.5
    }));
    for (var i = -1; i <= 1; i++) {
      svg.appendChild(svgEl('line', {
        x1: cx - rx * 0.28, y1: cy + i * ry * 0.28,
        x2: cx + rx * 0.28, y2: cy + i * ry * 0.28,
        stroke: 'var(--biology)', 'stroke-width': 2.4
      }));
    }
  }

  function ribosome(svg, x, y) {
    svg.appendChild(svgEl('circle', { cx: x, cy: y, r: 5.5, fill: 'var(--ink)' }));
    svg.appendChild(svgEl('circle', { cx: x + 8, cy: y + 3, r: 3.6, fill: 'var(--ink)' }));
  }

  function nucleusDraw(svg, cx, cy, r) {
    svg.appendChild(svgEl('circle', {
      cx: cx, cy: cy, r: r + 5,
      fill: 'none', stroke: 'var(--accent-2)', 'stroke-width': 2
    }));
    svg.appendChild(svgEl('circle', {
      cx: cx, cy: cy, r: r,
      fill: 'var(--bg)', stroke: 'var(--accent-2)', 'stroke-width': 2.5
    }));
    svg.appendChild(svgEl('path', {
      d: 'M ' + (cx - r * 0.55) + ' ' + (cy - r * 0.1) +
        ' C ' + (cx - r * 0.1) + ' ' + (cy - r * 0.55) +
        ' ' + (cx + r * 0.15) + ' ' + (cy - r * 0.05) +
        ' ' + (cx + r * 0.05) + ' ' + (cy + r * 0.02) +
        ' S ' + (cx - r * 0.15) + ' ' + (cy + r * 0.35) +
        ' ' + (cx + r * 0.4) + ' ' + (cy + r * 0.12),
      fill: 'none', stroke: 'var(--accent-2)', 'stroke-width': 2.6
    }));
    if (r >= 52) {
      svg.appendChild(svgEl('text', {
        class: 'figdiagram__soft',
        x: cx, y: cy + r * 0.62,
        'text-anchor': 'middle', 'font-size': 14,
        fill: 'var(--accent-2)'
      }, 'DNA'));
    }
  }

  function cellDiagram(pic) {
    var kind = pic.kind;
    var svg = diagram(1080, 660, 'bio');

    if (kind === 'animal') {
      svg.appendChild(svgEl('ellipse', {
        cx: 520, cy: 268, rx: 230, ry: 178,
        fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 3.5
      }));
      nucleusDraw(svg, 430, 268, 74);
      mitochondrion(svg, 640, 175, 58, 24);
      mitochondrion(svg, 655, 365, 50, 22);
      ribosome(svg, 590, 250);
      ribosome(svg, 630, 275);
      ribosome(svg, 575, 300);
      ribosome(svg, 615, 315);
      leader(svg, 290, 200, 230, 92);
      labelLines(svg, 20, 78, ['Cell membrane', 'Thin outer layer']);
      leader(svg, 340, 210, 220, 196);
      labelLines(svg, 20, 182, ['Cytoplasm', 'Jelly that fills the cell']);
      leader(svg, 356, 268, 230, 292);
      labelLines(svg, 20, 278, ['Nucleus', 'The DNA stays in here']);
      leader(svg, 698, 175, 790, 128);
      labelLines(svg, 800, 114, ['Mitochondrion', 'Releases energy from food']);
      leader(svg, 640, 275, 790, 248);
      labelLines(svg, 800, 234, ['Ribosome', 'Dots that build proteins']);
      noteBox(svg, 250, 500, 580, 78, [
        'No cell wall outside the membrane.',
        'No chloroplasts, so it cannot photosynthesise.'
      ]);
    } else if (kind === 'plant') {
      svg.appendChild(svgEl('rect', {
        x: 250, y: 36, width: 540, height: 448,
        fill: 'var(--biology)', stroke: 'var(--line-strong)', 'stroke-width': 2
      }));
      svg.appendChild(svgEl('rect', {
        x: 286, y: 72, width: 468, height: 376,
        fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2
      }));
      svg.appendChild(svgEl('rect', {
        x: 430, y: 108, width: 280, height: 250,
        fill: 'var(--bg)', stroke: 'var(--accent-2)', 'stroke-width': 2.5
      }));
      svg.appendChild(svgEl('text', {
        class: 'figdiagram__soft',
        x: 570, y: 242, 'text-anchor': 'middle', 'font-size': 16
      }, 'cell sap'));
      chloroplast(svg, 360, 150, 48, 24);
      chloroplast(svg, 372, 250, 52, 26);
      nucleusDraw(svg, 370, 380, 40);
      mitochondrion(svg, 560, 400, 42, 18);
      ribosome(svg, 500, 400);
      ribosome(svg, 660, 420);
      leader(svg, 250, 70, 210, 78);
      labelLines(svg, 20, 64, ['Cellulose wall', 'Thick rigid outer layer']);
      leader(svg, 286, 170, 210, 176);
      labelLines(svg, 20, 162, ['Cell membrane', 'Just inside the wall']);
      leader(svg, 328, 250, 210, 268);
      labelLines(svg, 20, 254, ['Chloroplast', 'Where it makes food']);
      leader(svg, 330, 380, 210, 368);
      labelLines(svg, 20, 354, ['Nucleus', 'Pushed to one side']);
      leader(svg, 710, 200, 800, 120);
      labelLines(svg, 810, 106, ['Large vacuole', 'Keeps the cell firm']);
      leader(svg, 602, 400, 820, 400);
      labelLines(svg, 830, 386, ['Mitochondrion', 'Still releases energy']);
      noteBox(svg, 250, 510, 640, 78, [
        'A root cell often has no chloroplasts.',
        'It is still a plant cell. Look for the cellulose wall.'
      ]);
    } else if (kind === 'bacteria') {
      svg.appendChild(svgEl('rect', {
        x: 230, y: 130, width: 560, height: 250, rx: 125,
        fill: 'var(--ink)'
      }));
      svg.appendChild(svgEl('rect', {
        x: 258, y: 158, width: 504, height: 194, rx: 97,
        fill: 'var(--surface)', stroke: 'var(--line-strong)', 'stroke-width': 2
      }));
      svg.appendChild(svgEl('path', {
        d: 'M330 250 C380 190, 420 320, 480 245 S560 200, 600 275',
        fill: 'none', stroke: 'var(--accent-2)', 'stroke-width': 3.2
      }));
      svg.appendChild(svgEl('path', {
        d: 'M360 290 C410 250, 450 320, 510 280',
        fill: 'none', stroke: 'var(--accent-2)', 'stroke-width': 2.4
      }));
      svg.appendChild(svgEl('circle', {
        cx: 690, cy: 230, r: 22,
        fill: 'none', stroke: 'var(--accent)', 'stroke-width': 3
      }));
      ribosome(svg, 320, 210);
      ribosome(svg, 560, 300);
      ribosome(svg, 430, 330);
      ribosome(svg, 640, 300);
      leader(svg, 230, 190, 200, 88);
      labelLines(svg, 20, 74, ['Cell wall', 'Tough outer coat']);
      leader(svg, 258, 280, 200, 188);
      labelLines(svg, 20, 174, ['Cell membrane', 'Just inside the wall']);
      leader(svg, 370, 290, 210, 300);
      labelLines(svg, 20, 278, ['Loose DNA', 'Not in a nucleus']);
      leader(svg, 712, 230, 820, 130);
      labelLines(svg, 830, 116, ['Plasmid', 'A small extra loop of DNA']);
      leader(svg, 575, 300, 820, 250);
      labelLines(svg, 830, 236, ['Ribosome', 'Builds proteins']);
      noteBox(svg, 230, 450, 660, 110, [
        'Drawn large so the parts show.',
        'A real bacterium is much smaller than an animal cell.',
        'No nucleus, no mitochondria and no chloroplasts.'
      ]);
    } else if (kind === 'fungus') {
      svg.appendChild(svgEl('ellipse', {
        cx: 500, cy: 250, rx: 220, ry: 168, fill: 'var(--ink)'
      }));
      svg.appendChild(svgEl('ellipse', {
        cx: 500, cy: 250, rx: 184, ry: 132,
        fill: 'var(--surface)', stroke: 'var(--line-strong)', 'stroke-width': 2
      }));
      nucleusDraw(svg, 450, 255, 62);
      mitochondrion(svg, 590, 175, 48, 20);
      mitochondrion(svg, 575, 340, 42, 18);
      ribosome(svg, 560, 240);
      ribosome(svg, 600, 265);
      ribosome(svg, 545, 290);
      leader(svg, 280, 180, 210, 86);
      labelLines(svg, 20, 72, ['Chitin wall', 'Thick, but not cellulose']);
      leader(svg, 336, 190, 210, 180);
      labelLines(svg, 20, 172, ['Cell membrane', 'Just inside the wall']);
      leader(svg, 395, 280, 210, 290);
      labelLines(svg, 20, 272, ['Nucleus', 'Not a bacterium']);
      leader(svg, 638, 175, 760, 120);
      labelLines(svg, 770, 106, ['Mitochondrion', 'Energy from absorbed food']);
      leader(svg, 610, 265, 760, 230);
      labelLines(svg, 770, 216, ['Ribosome', 'Builds proteins']);
      noteBox(svg, 40, 470, 620, 100, [
        'No chloroplasts, so it cannot photosynthesise.',
        'It releases enzymes and absorbs the nutrients.',
        'Yeast is one cell. A mould is cells joined in a thread.'
      ]);
      svg.appendChild(svgEl('text', {
        x: 760, y: 470, 'font-size': 16
      }, 'A mould thread'));
      [0, 1, 2].forEach(function (i) {
        var x = 750 + i * 68;
        svg.appendChild(svgEl('rect', {
          x: x, y: 490, width: 78, height: 56, rx: 28,
          fill: 'var(--ink)'
        }));
        svg.appendChild(svgEl('rect', {
          x: x + 8, y: 500, width: 62, height: 36, rx: 18,
          fill: 'var(--surface)', stroke: 'var(--line-strong)', 'stroke-width': 1.5
        }));
        svg.appendChild(svgEl('circle', {
          cx: x + 39, cy: 518, r: 7,
          fill: 'var(--bg)', stroke: 'var(--accent-2)', 'stroke-width': 1.6
        }));
      });
    }
    return figure(svg, pic.caption, true);
  }

  function mitosisDiagram(pic) {
    var svg = diagram(1120, 460, 'bio');
    function xsome(cx, cy, s) {
      svg.appendChild(svgEl('line', {
        x1: cx - s, y1: cy - s, x2: cx + s, y2: cy + s,
        stroke: 'var(--accent-2)', 'stroke-width': 3.5
      }));
      svg.appendChild(svgEl('line', {
        x1: cx + s, y1: cy - s, x2: cx - s, y2: cy + s,
        stroke: 'var(--accent-2)', 'stroke-width': 3.5
      }));
    }
    function caption(x, title, line, line2) {
      svg.appendChild(svgEl('text', {
        x: x, y: 36, 'text-anchor': 'middle', 'font-size': 18
      }, title));
      svg.appendChild(svgEl('text', {
        class: 'figdiagram__soft',
        x: x, y: 390, 'text-anchor': 'middle', 'font-size': 15
      }, line));
      if (line2) {
        svg.appendChild(svgEl('text', {
          class: 'figdiagram__soft',
          x: x, y: 412, 'text-anchor': 'middle', 'font-size': 15
        }, line2));
      }
    }
    function bodyEllipse(cx, cy, rx, ry) {
      svg.appendChild(svgEl('ellipse', {
        cx: cx, cy: cy, rx: rx, ry: ry,
        fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2.5
      }));
    }
    function arrow(x1, x2) {
      var y = 210;
      svg.appendChild(svgEl('line', {
        x1: x1, y1: y, x2: x2 - 10, y2: y,
        stroke: 'var(--ink)', 'stroke-width': 2
      }));
      svg.appendChild(svgEl('polygon', {
        points: x2 + ',' + y + ' ' + (x2 - 14) + ',' + (y - 7) + ' ' + (x2 - 14) + ',' + (y + 7),
        fill: 'var(--ink)'
      }));
    }

    bodyEllipse(130, 210, 90, 72);
    xsome(108, 190, 14);
    xsome(155, 230, 14);
    leader(svg, 155, 216, 155, 128);
    svg.appendChild(svgEl('text', {
      class: 'figdiagram__soft', x: 130, y: 118, 'text-anchor': 'middle', 'font-size': 14
    }, 'Copied DNA'));
    caption(130, '1. Copy', 'Each X is one chromosome', 'with two copies joined.');

    arrow(230, 290);
    bodyEllipse(400, 210, 90, 72);
    xsome(345, 210, 14);
    xsome(455, 210, 14);
    caption(400, '2. Separate', 'One full set moves each way.', 'The two sets match.');

    arrow(500, 572);
    bodyEllipse(640, 210, 46, 58);
    bodyEllipse(712, 210, 46, 58);
    svg.appendChild(svgEl('circle', { cx: 640, cy: 210, r: 12, fill: 'var(--bg)', stroke: 'var(--accent-2)', 'stroke-width': 2 }));
    svg.appendChild(svgEl('circle', { cx: 712, cy: 210, r: 12, fill: 'var(--bg)', stroke: 'var(--accent-2)', 'stroke-width': 2 }));
    caption(676, '3. Animal cell', 'The membrane pinches in.', 'Two identical cells.');
    svg.appendChild(svgEl('text', {
      x: 830, y: 216, 'text-anchor': 'middle', 'font-size': 16
    }, 'or'));

    svg.appendChild(svgEl('rect', {
      x: 900, y: 145, width: 190, height: 130,
      fill: 'var(--biology)', stroke: 'var(--line-strong)', 'stroke-width': 2
    }));
    svg.appendChild(svgEl('rect', { x: 914, y: 159, width: 74, height: 102, fill: 'var(--surface)' }));
    svg.appendChild(svgEl('rect', { x: 1002, y: 159, width: 74, height: 102, fill: 'var(--surface)' }));
    svg.appendChild(svgEl('rect', { x: 984, y: 159, width: 22, height: 102, fill: 'var(--accent)' }));
    svg.appendChild(svgEl('circle', { cx: 951, cy: 210, r: 12, fill: 'var(--bg)', stroke: 'var(--accent-2)', 'stroke-width': 2 }));
    svg.appendChild(svgEl('circle', { cx: 1039, cy: 210, r: 12, fill: 'var(--bg)', stroke: 'var(--accent-2)', 'stroke-width': 2 }));
    svg.appendChild(svgEl('text', {
      class: 'figdiagram__soft',
      x: 995, y: 128, 'text-anchor': 'middle', 'font-size': 14
    }, 'New wall'));
    caption(995, '4. Plant cell', 'A new wall grows down', 'the middle.');
    return figure(svg, pic.caption, true);
  }

  function picture(pic) {
    if (!pic) return null;
    if (pic.type === 'dots') return dotsDiagram(pic);
    if (pic.type === 'count') return countDiagram(pic);
    if (pic.type === 'words') return wordsDiagram(pic);
    if (pic.type === 'tens') return tensDiagram(pic);
    if (pic.type === 'compare') return compareDiagram(pic);
    if (pic.type === 'shift') return shiftDiagram(pic);
    if (pic.type === 'cell') return cellDiagram(pic);
    if (pic.type === 'mitosis') return mitosisDiagram(pic);
    return null;
  }

  function byId(course, id) {
    var topics = course.topics;
    for (var i = 0; i < topics.length; i++) if (topics[i].id === id) return topics[i];
    return null;
  }

  function renderList(course, list) {
    course.topics.forEach(function (topic, index) {
      var item = el('li');
      var link = el('a', 'topic-card');
      link.href = 'topic.html?course=' + encodeURIComponent(course.id) + '&id=' + encodeURIComponent(topic.id);
      link.appendChild(el('span', 'topic-card__no', String(index + 1)));
      var body = el('span', 'topic-card__body');
      body.appendChild(el('span', 'topic-card__title', topic.title));
      body.appendChild(el('span', 'topic-card__line', topic.line));
      link.appendChild(body);
      var meta = el('span', 'topic-card__meta');
      meta.appendChild(el('span', null, 'Score up to 100'));
      link.appendChild(meta);
      item.appendChild(link);
      list.appendChild(item);
    });
  }

  function renderLesson(course, root) {
    var topic = byId(course, new URLSearchParams(location.search).get('id'));
    if (!topic) {
      root.appendChild(el('h1', 'acct__title', 'That topic is not here'));
      root.appendChild(el('p', 'acct__text', course.missing));
      var back = el('a', 'button button--primary', course.backLabel);
      back.href = course.listHref;
      root.appendChild(back);
      return;
    }

    document.title = topic.title + ' · ' + course.titleSuffix + ' · Apporatory';
    document.body.classList.add('is-desk');
    var skip = document.querySelector('.skip');
    if (skip) skip.setAttribute('href', '#desk-title');

    var storeKey = 'apporatory:score:' + course.id + ':' + topic.id;
    var smart = 0;
    try {
      var savedScore = Number(sessionStorage.getItem(storeKey));
      if (savedScore >= 0 && savedScore <= 100) smart = Math.round(savedScore);
    } catch (e) { smart = 0; }

    var lastPrompt = '';
    var showingLearn = course.id === 'g9bio';
    var current = null;
    var padApi = null;
    var advanceTimer = 0;
    var heldAdvance = null;

    var desk = el('div', 'desk');
    if (course.id === 'g9bio') desk.setAttribute('data-subject', 'biology');
    else desk.setAttribute('data-subject', 'maths');

    var bar = el('header', 'desk__bar');
    var back = el('a', 'desk__back', 'Topics');
    back.href = course.listHref;
    var backIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    backIcon.setAttribute('class', 'icon');
    backIcon.setAttribute('aria-hidden', 'true');
    var backUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    backUse.setAttribute('href', '#i-back');
    backIcon.appendChild(backUse);
    back.insertBefore(backIcon, back.firstChild);
    bar.appendChild(back);

    var title = el('h1', 'desk__title', topic.title);
    title.id = 'desk-title';
    title.tabIndex = -1;
    bar.appendChild(title);

    var learnBtn = el('button', 'button button--secondary desk__learn', showingLearn ? 'Start the questions' : 'Tutorial');
    learnBtn.type = 'button';
    learnBtn.setAttribute('aria-pressed', showingLearn ? 'true' : 'false');
    learnBtn.addEventListener('click', function () { setLearn(!showingLearn); });
    bar.appendChild(learnBtn);

    var penToggle = el('button', 'button button--secondary desk__pen-toggle', 'Pen');
    penToggle.type = 'button';
    penToggle.setAttribute('aria-pressed', 'false');
    penToggle.addEventListener('click', function () {
      var on = desk.classList.toggle('is-pad');
      penToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      penToggle.textContent = on ? 'Hide pen' : 'Pen';
      if (on && padApi) padApi.resize();
    });
    bar.appendChild(penToggle);

    var scoreBox = el('div', 'desk__score');
    scoreBox.appendChild(el('p', 'desk__score-label', 'Score'));
    var scoreRow = el('p', 'desk__score-num');
    var scoreNum = el('span', 'desk__score-value', '0');
    var scoreOf = el('span', 'desk__score-of', '/ 100');
    var deltaEl = el('span', 'desk__delta');
    deltaEl.hidden = true;
    scoreRow.appendChild(scoreNum);
    scoreRow.appendChild(scoreOf);
    scoreRow.appendChild(deltaEl);
    scoreBox.appendChild(scoreRow);
    var meter = el('div', 'desk__meter');
    var meterFill = el('i');
    meter.appendChild(meterFill);
    scoreBox.appendChild(meter);
    bar.appendChild(scoreBox);
    desk.appendChild(bar);

    var body = el('div', 'desk__body');
    var ask = el('section', 'desk__ask');
    ask.setAttribute('aria-label', 'Question');
    var pad = el('aside', 'desk__pad');
    pad.setAttribute('aria-label', 'Work it out');
    body.appendChild(ask);
    body.appendChild(pad);
    desk.appendChild(body);
    root.appendChild(desk);

    var live = el('p', 'visually-hidden');
    live.setAttribute('aria-live', 'polite');
    desk.appendChild(live);

    padApi = mountPad(pad);
    paintScore(smart, 0);

    function paintScore(value, delta) {
      scoreNum.textContent = String(value);
      meterFill.style.width = value + '%';
      scoreBox.classList.toggle('is-done', value >= 100);
      if (!delta) {
        deltaEl.hidden = true;
      } else {
        deltaEl.hidden = false;
        deltaEl.textContent = (delta > 0 ? '+' : '') + delta;
        deltaEl.className = 'desk__delta ' + (delta > 0 ? 'desk__delta--up' : 'desk__delta--down');
      }
      live.textContent = 'Score ' + value + ' out of 100.';
    }

    function writeScore(value) {
      try { sessionStorage.setItem(storeKey, String(value)); } catch (e) { /* keep it for this page */ }
    }

    function band(score) {
      var practice = topic.practice;
      var challenge = topic.challenge;
      if (score >= 70 && challenge.length) return { bank: challenge, hard: true };
      if (score >= 40 && practice.length > 1) {
        return { bank: practice.slice(Math.floor(practice.length / 2)), hard: false };
      }
      var easyCount = Math.max(2, Math.ceil(practice.length * 0.6));
      var easy = practice.slice(0, easyCount);
      if (!easy.length) easy = challenge.slice();
      return { bank: easy, hard: false };
    }

    function choose() {
      var picked = band(smart);
      var options = [];
      for (var i = 0; i < picked.bank.length; i++) {
        if (picked.bank[i].prompt !== lastPrompt) options.push(picked.bank[i]);
      }
      if (!options.length) options = picked.bank.slice();
      var question = options[Math.floor(Math.random() * options.length)];
      return { question: question, hard: picked.hard };
    }

    function bump(correct) {
      var before = smart;
      var delta;
      if (correct) {
        if (before >= 100) delta = 0;
        else if (before >= 90) delta = 1;
        else if (before >= 80) delta = 2;
        else if (before >= 70) delta = 3;
        else if (before >= 50) delta = 5;
        else if (before >= 30) delta = 8;
        else delta = 11;
        smart = Math.min(100, before + delta);
      } else {
        if (before >= 90) delta = -8;
        else if (before >= 70) delta = -5;
        else if (before >= 40) delta = -3;
        else delta = -2;
        smart = Math.max(0, before + delta);
      }
      writeScore(smart);
      paintScore(smart, smart - before);
    }

    function paintLearnChrome() {
      desk.classList.toggle('is-learn', showingLearn);
      penToggle.hidden = showingLearn;
      if (showingLearn) {
        desk.classList.remove('is-pad');
        penToggle.textContent = 'Pen';
        penToggle.setAttribute('aria-pressed', 'false');
      }
    }

    function goNext(q) {
      window.clearTimeout(advanceTimer);
      advanceTimer = 0;
      heldAdvance = null;
      lastPrompt = q.prompt;
      current = choose();
      if (padApi) padApi.clear();
      showingLearn = false;
      learnBtn.setAttribute('aria-pressed', 'false');
      learnBtn.textContent = 'Tutorial';
      paintLearnChrome();
      drawAsk();
      var heading = document.getElementById('lesson-q');
      if (heading) heading.focus();
    }

    function scheduleAdvance(q, delay) {
      window.clearTimeout(advanceTimer);
      advanceTimer = window.setTimeout(function () {
        advanceTimer = 0;
        if (showingLearn) heldAdvance = q;
        else goNext(q);
      }, delay);
    }

    function setLearn(on) {
      showingLearn = on;
      learnBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      learnBtn.textContent = on ? (current ? 'Back to questions' : 'Start the questions') : 'Tutorial';
      paintLearnChrome();
      if (!on && heldAdvance) {
        goNext(heldAdvance);
        return;
      }
      drawAsk();
      if (!on) {
        var heading = document.getElementById('lesson-q');
        if (heading) heading.focus();
      } else {
        title.focus();
      }
    }

    function filled(value) {
      return typeof value === 'string' && value.trim() !== '';
    }

    function walkList(steps) {
      var list = el('ol', 'walk');
      steps.forEach(function (step) {
        var item = el('li');
        if (typeof step === 'string') {
          item.appendChild(el('p', 'walk__text', step));
        } else {
          if (filled(step.title)) item.appendChild(el('p', 'walk__title', step.title));
          if (filled(step.text)) item.appendChild(el('p', 'walk__text', step.text));
        }
        list.appendChild(item);
      });
      return list;
    }

    function keyBoxes() {
      var tut = topic.tutorial;
      var hasIdea = filled(tut.idea);
      var hasFormula = filled(tut.formula);
      if (!hasIdea && !hasFormula) return null;
      var pair = el('div', 'key-pair');
      if (hasIdea) {
        var idea = el('div', 'keybox');
        idea.appendChild(el('p', 'keybox__label', 'Key idea'));
        idea.appendChild(el('p', 'keybox__text', tut.idea));
        pair.appendChild(idea);
      }
      if (hasFormula) {
        var formula = el('div', 'keybox keybox--formula');
        formula.appendChild(el('p', 'keybox__label', 'Key formula'));
        formula.appendChild(el('p', 'keybox__text', tut.formula));
        pair.appendChild(formula);
      }
      return pair;
    }

    function workedExample(example) {
      var box = el('div', 'worked');
      box.appendChild(el('p', 'keybox__label', 'Worked example'));
      if (typeof example === 'string') {
        box.appendChild(el('p', 'lesson-copy', example));
        return box;
      }
      if (filled(example.prompt)) box.appendChild(el('p', 'lesson-copy', example.prompt));
      if (example.steps && example.steps.length) box.appendChild(walkList(example.steps));
      return box;
    }

    function splitWith(panel, mainNodes, shot) {
      if (!shot) {
        mainNodes.forEach(function (node) { if (node) panel.appendChild(node); });
        return;
      }
      var split = el('div', 'lesson-split');
      var main = el('div', 'lesson-split__main');
      mainNodes.forEach(function (node) { if (node) main.appendChild(node); });
      var side = el('aside', 'lesson-split__side');
      side.appendChild(shot);
      split.appendChild(main);
      split.appendChild(side);
      panel.appendChild(split);
    }

    function drawTutorial() {
      var tut = topic.tutorial;
      var panel = el('article', 'lesson-panel desk__learn-panel');
      panel.appendChild(el('h2', 'acct__h2', 'Tutorial'));
      var lead = tut.lead || tut.text;
      if (filled(lead)) panel.appendChild(el('p', 'acct__text lesson-copy', lead));
      var steps = (tut.steps && tut.steps.length) ? walkList(tut.steps) : null;
      var shot = picture(tut.picture);
      if (course.id === 'g9bio') {
        if (shot) panel.appendChild(shot);
        if (steps) panel.appendChild(steps);
      } else {
        splitWith(panel, [steps], shot);
      }
      var boxes = keyBoxes();
      if (boxes) panel.appendChild(boxes);
      if (tut.example) panel.appendChild(workedExample(tut.example));
      var next = el('button', 'button button--primary', current ? 'Back to the question' : 'Start the questions');
      next.type = 'button';
      next.addEventListener('click', function () { setLearn(false); });
      panel.appendChild(next);
      ask.appendChild(panel);
    }

    function drawQuestion() {
      if (!current) current = choose();
      var question = current.question;
      var hard = current.hard;
      var wrap = el('div', 'desk__question');
      if (hard) wrap.appendChild(el('p', 'desk__hard', 'Harder question'));
      var qTitle = el('h2', 'desk__q');
      qTitle.id = 'lesson-q';
      qTitle.tabIndex = -1;
      qTitle.textContent = question.prompt;
      wrap.appendChild(qTitle);
      var shot = picture(question.picture);
      if (shot) wrap.appendChild(shot);

      var picks = el('div', 'picks');
      picks.setAttribute('role', 'group');
      picks.setAttribute('aria-labelledby', 'lesson-q');
      question.choices.forEach(function (choice) {
        var button = el('button', 'button button--secondary pick', choice.text);
        button.type = 'button';
        button.addEventListener('click', function () { mark(question, choice.id, picks, hard); });
        picks.appendChild(button);
      });
      wrap.appendChild(picks);

      var feedback = el('div', 'lesson-feedback');
      feedback.tabIndex = -1;
      feedback.setAttribute('role', 'status');
      feedback.hidden = true;
      wrap.appendChild(feedback);
      ask.appendChild(wrap);

      function mark(q, picked, group, isHard) {
        var buttons = group.querySelectorAll('button');
        var rightText = choiceText(q, q.answer);
        var correct = picked === q.answer;
        for (var i = 0; i < buttons.length; i++) {
          buttons[i].disabled = true;
          if (q.choices[i].id === q.answer) {
            buttons[i].classList.add('pick--right');
            if (correct) buttons[i].classList.add('pick--cheer');
            buttons[i].appendChild(el('span', 'pick__tag', 'Right answer'));
          } else if (q.choices[i].id === picked) {
            buttons[i].classList.add('pick--wrong');
            buttons[i].appendChild(el('span', 'pick__tag', 'Your answer'));
          }
        }
        bump(correct);
        feedback.hidden = false;
        feedback.textContent = '';
        if (correct) {
          feedback.appendChild(cheerBlock());
          playCheer();
          scheduleAdvance(q, 700);
        } else {
          feedback.appendChild(el('p', 'lesson-feedback__title', 'Not quite.'));
          if (q.slips && q.slips[picked]) feedback.appendChild(el('p', 'lesson-copy', q.slips[picked]));
          feedback.appendChild(el('p', 'lesson-copy', 'The right answer is ' + rightText + '.'));
          if (isHard) {
            var boxes = keyBoxes();
            if (boxes) feedback.appendChild(boxes);
          }
          feedback.focus();
          scheduleAdvance(q, isHard ? 4200 : 2600);
        }
      }
    }

    function drawAsk() {
      ask.textContent = '';
      if (showingLearn) drawTutorial();
      else drawQuestion();
    }

    function mountPad(host) {
      var head = el('div', 'pad__head');
      head.appendChild(el('p', 'pad__title', 'Work it out'));
      var tools = el('div', 'pad__tools');
      tools.setAttribute('role', 'group');
      tools.setAttribute('aria-label', 'Pen tools');
      var penBtn = el('button', 'pad__tool is-on', 'Pen');
      var eraseBtn = el('button', 'pad__tool', 'Eraser');
      var clearBtn = el('button', 'pad__tool', 'Clear');
      [penBtn, eraseBtn, clearBtn].forEach(function (button) { button.type = 'button'; });
      penBtn.setAttribute('aria-pressed', 'true');
      eraseBtn.setAttribute('aria-pressed', 'false');
      tools.appendChild(penBtn);
      tools.appendChild(eraseBtn);
      tools.appendChild(clearBtn);
      head.appendChild(tools);
      host.appendChild(head);
      host.appendChild(el('p', 'pad__note', 'Draw your working here. It is not marked.'));
      var stage = el('div', 'pad__stage');
      var canvas = el('canvas', 'pad__canvas');
      stage.appendChild(canvas);
      host.appendChild(stage);

      var ctx = canvas.getContext('2d');
      var mode = 'pen';
      var drawing = false;
      var dpr = 1;

      function ink() {
        var value = getComputedStyle(document.documentElement).getPropertyValue('--ink');
        return (value && value.trim()) || '#1c1a18';
      }

      function resize() {
        var rect = stage.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return;
        dpr = window.devicePixelRatio || 1;
        var snap = canvas.width ? canvas.toDataURL() : '';
        canvas.width = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (snap) {
          var img = new Image();
          img.onload = function () { ctx.drawImage(img, 0, 0, rect.width, rect.height); };
          img.src = snap;
        }
      }

      function point(event) {
        var rect = canvas.getBoundingClientRect();
        return { x: event.clientX - rect.left, y: event.clientY - rect.top };
      }

      function setMode(next) {
        mode = next;
        penBtn.setAttribute('aria-pressed', next === 'pen' ? 'true' : 'false');
        eraseBtn.setAttribute('aria-pressed', next === 'erase' ? 'true' : 'false');
        penBtn.classList.toggle('is-on', next === 'pen');
        eraseBtn.classList.toggle('is-on', next === 'erase');
        canvas.classList.toggle('is-erase', next === 'erase');
      }

      penBtn.addEventListener('click', function () { setMode('pen'); });
      eraseBtn.addEventListener('click', function () { setMode('erase'); });
      clearBtn.addEventListener('click', function () { clear(); });

      canvas.addEventListener('pointerdown', function (event) {
        if (event.button != null && event.button !== 0) return;
        canvas.setPointerCapture(event.pointerId);
        drawing = true;
        var p = point(event);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineWidth = mode === 'erase' ? 22 : 2.6;
        ctx.strokeStyle = ink();
        ctx.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
      });
      canvas.addEventListener('pointermove', function (event) {
        if (!drawing) return;
        var p = point(event);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });
      function stopDraw(event) {
        if (!drawing) return;
        drawing = false;
        try { canvas.releasePointerCapture(event.pointerId); } catch (e) { /* already released */ }
      }
      canvas.addEventListener('pointerup', stopDraw);
      canvas.addEventListener('pointercancel', stopDraw);

      function clear() {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (window.ResizeObserver) {
        var observer = new ResizeObserver(function () { resize(); });
        observer.observe(stage);
      } else {
        window.addEventListener('resize', resize);
      }
      resize();
      return { clear: clear, resize: resize };
    }

    paintLearnChrome();
    drawAsk();
  }

  var key = document.documentElement.getAttribute('data-course');
  if (!key) key = new URLSearchParams(location.search).get('course') || 'g1';
  var course = window.AP_COURSES && window.AP_COURSES[key];
  if (!course) return;
  var list = document.querySelector('[data-topic-list]');
  if (list) renderList(course, list);
  var lesson = document.querySelector('[data-lesson]');
  if (lesson) renderLesson(course, lesson);
})();
