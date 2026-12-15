/* OnFaitQuoi? — illustrations néon générées par code (une scène unique par activité, sans droits d'auteur).
   window.ONFQ_ILLUS(evenement, categories) renvoie un SVG. La scène dépend du type d'activité ;
   les couleurs, positions et détails dépendent de l'identifiant : deux activités n'ont jamais le même dessin. */
(function () {
  "use strict";
  function h32(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var NEON = ["#ff2bd6", "#19e3ff", "#b6ff3b", "#ffb020", "#8b5cff", "#ff4d6d", "#33e1a0", "#ffe14d"];
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function f(n) { return Math.round(n * 10) / 10; }
  function between(r, a, b) { return a + r() * (b - a); }

  /* ---------- éléments communs ---------- */
  function faisceaux(x, n) {
    var r = x.r, s = ""; n = n || 2 + Math.floor(r() * 3);
    for (var i = 0; i < n; i++) { var sx = between(r, 30, 370), ex = sx + (r() - .5) * 240; s += '<polygon points="' + f(sx - 6) + ',0 ' + f(sx + 6) + ',0 ' + f(ex + 55) + ',300 ' + f(ex - 55) + ',300" fill="' + (r() < .5 ? x.a1 : x.a2) + '" opacity="' + f(between(r, .1, .22)) + '"/>'; }
    return s;
  }
  function sol(y) { return '<rect y="' + (y || 236) + '" width="400" height="80" fill="#05020c" opacity=".5"/>'; }
  function notes(x, n) {
    var r = x.r, s = "";
    for (var i = 0; i < n; i++) s += '<text x="' + f(between(r, 20, 380)) + '" y="' + f(between(r, 40, 200)) + '" font-size="' + f(between(r, 18, 34)) + '" fill="' + pick(r, NEON) + '" opacity=".85" transform="rotate(' + f(between(r, -25, 25)) + ')">' + pick(r, ["♪", "♫", "♬", "♩"]) + "</text>";
    return s;
  }
  function etoiles(x, n) {
    var r = x.r, s = "";
    for (var i = 0; i < n; i++) s += '<circle cx="' + f(r() * 400) + '" cy="' + f(r() * 170) + '" r="' + f(between(r, .8, 2.2)) + '" fill="#fff" opacity="' + f(between(r, .4, 1)) + '"/>';
    return s;
  }
  function guirlande(x, y, amp) {
    var r = x.r, s = '<path d="M-10 ' + y + " Q 100 " + (y + amp) + " 200 " + y + " T 410 " + y + '" stroke="#fff" stroke-opacity=".25" fill="none"/>';
    for (var i = 0; i <= 20; i++) { var t = i / 20, px = -10 + t * 420, py = y + Math.sin(t * Math.PI * 2) * amp * .5 + amp * .25; s += '<circle cx="' + f(px) + '" cy="' + f(py) + '" r="3" fill="' + pick(r, NEON) + '"/>'; }
    return s;
  }
  function foule(x, n, y) {
    var r = x.r, s = '<g fill="#05020c">';
    for (var i = 0; i < n; i++) { var cx = between(r, 0, 400), k = between(r, .8, 1.25); s += '<circle cx="' + f(cx) + '" cy="' + f(y - 26 * k) + '" r="' + f(11 * k) + '"/><rect x="' + f(cx - 17 * k) + '" y="' + f(y - 14 * k) + '" width="' + f(34 * k) + '" height="60" rx="' + f(14 * k) + '"/>'; }
    return s + "</g>";
  }
  function neige(x) {
    var r = x.r, s = "";
    for (var i = 0; i < 14; i++) s += '<text x="' + f(r() * 400) + '" y="' + f(r() * 300) + '" font-size="' + f(between(r, 8, 16)) + '" fill="#fff" opacity="' + f(between(r, .35, .8)) + '">❄</text>';
    return s;
  }
  function silhouetteAix(x, y) { // toits et clocher stylisés
    var r = x.r, s = '<g fill="#05020c" opacity=".85">', cx = 0;
    while (cx < 400) { var w = between(r, 30, 60), h = between(r, 25, 60); s += '<rect x="' + f(cx) + '" y="' + f(y - h) + '" width="' + f(w + 1) + '" height="' + f(h + 80) + '"/><polygon points="' + f(cx - 2) + "," + f(y - h) + " " + f(cx + w / 2) + "," + f(y - h - 14) + " " + f(cx + w + 2) + "," + f(y - h) + '"/>'; cx += w; }
    var tx = between(r, 60, 320); s += '<rect x="' + f(tx) + '" y="' + f(y - 110) + '" width="22" height="120"/><polygon points="' + f(tx - 4) + "," + f(y - 110) + " " + f(tx + 11) + "," + f(y - 140) + " " + f(tx + 26) + "," + f(y - 110) + '"/>';
    return s + "</g>";
  }

  /* ---------- scènes ---------- */
  var S = {
    guitar: function (x) {
      var r = x.r, a = f(between(r, -35, 35)), cx = f(between(r, 160, 240));
      return faisceaux(x) + sol() + '<g transform="translate(' + cx + ' 165) rotate(' + a + ") scale(" + f(between(r, .8, 1.1)) + ')"><rect x="-6" y="-130" width="12" height="112" rx="3" fill="#2a1a3d" stroke="' + x.a1 + '" stroke-width="2"/><rect x="-11" y="-152" width="22" height="26" rx="5" fill="' + x.a1 + '"/><circle cx="0" cy="0" r="34" fill="' + x.a2 + '"/><circle cx="0" cy="40" r="45" fill="' + x.a2 + '"/><circle cx="0" cy="10" r="11" fill="#0b0614"/><rect x="-15" y="54" width="30" height="7" rx="2" fill="#0b0614"/><g stroke="#fff" stroke-width=".8" opacity=".8"><line x1="-3" y1="-142" x2="-3" y2="57"/><line x1="0" y1="-142" x2="0" y2="57"/><line x1="3" y1="-142" x2="3" y2="57"/></g></g>' + notes(x, 3 + Math.floor(r() * 3));
    },
    jazz: function (x) {
      var r = x.r, a = f(between(r, -25, 5));
      return faisceaux(x, 2) + sol() + '<g transform="translate(' + f(between(r, 170, 230)) + " 150) rotate(" + a + ')"><rect x="-110" y="-7" width="170" height="14" rx="7" fill="' + x.a1 + '"/><path d="M58 -7 L118 -40 L118 40 L58 7 Z" fill="' + x.a1 + '"/><ellipse cx="118" cy="0" rx="8" ry="40" fill="' + x.a2 + '"/><circle cx="-110" cy="0" r="9" fill="' + x.a2 + '"/><rect x="-40" y="-30" width="9" height="24" rx="3" fill="' + x.a2 + '"/><rect x="-22" y="-30" width="9" height="24" rx="3" fill="' + x.a2 + '"/><rect x="-4" y="-30" width="9" height="24" rx="3" fill="' + x.a2 + '"/></g>' + notes(x, 4 + Math.floor(r() * 3));
    },
    piano: function (x) {
      var r = x.r, n = 12 + Math.floor(r() * 4), w = 340 / n, y = between(r, 130, 160), s = faisceaux(x, 2) + '<g transform="skewX(' + f(between(r, -12, 12)) + ')">';
      for (var i = 0; i < n; i++) s += '<rect x="' + f(30 + i * w) + '" y="' + f(y) + '" width="' + f(w - 2) + '" height="110" rx="3" fill="#f6f1ff"/>';
      for (var j = 0; j < n - 1; j++) if ([2, 6].indexOf(j % 7) < 0) s += '<rect x="' + f(30 + j * w + w * .65) + '" y="' + f(y) + '" width="' + f(w * .7) + '" height="66" rx="2" fill="#0b0614"/>';
      return s + '<rect x="24" y="' + f(y - 12) + '" width="' + f(n * w + 12) + '" height="14" rx="4" fill="' + x.a1 + '"/></g>' + notes(x, 4);
    },
    orchestre: function (x) {
      var r = x.r, a = f(between(r, -30, 30));
      return faisceaux(x, 3) + sol() + '<g transform="translate(' + f(between(r, 170, 230)) + " 160) rotate(" + a + ')"><rect x="-4" y="-140" width="8" height="90" fill="#2a1a3d" stroke="' + x.a1 + '"/><circle cx="0" cy="-146" r="9" fill="' + x.a1 + '"/><path d="M0 -55 C -40 -55 -40 -20 -22 -10 C -42 0 -44 50 0 55 C 44 50 42 0 22 -10 C 40 -20 40 -55 0 -55 Z" fill="' + x.a2 + '"/><path d="M-12 -8 q -4 10 0 18 M12 -8 q 4 10 0 18" stroke="#0b0614" stroke-width="3" fill="none"/><line x1="-70" y1="-70" x2="80" y2="60" stroke="#fff" stroke-width="2" opacity=".8"/></g>' + notes(x, 3);
    },
    gospel: function (x) {
      var r = x.r, s = faisceaux(x, 2), rows = 2 + Math.floor(r() * 2);
      for (var k = 0; k < rows; k++) { var y = 150 + k * 45, n = 5 + k + Math.floor(r() * 2); for (var i = 0; i < n; i++) { var cx = 400 / (n + 1) * (i + 1) + between(r, -6, 6), col = pick(r, [x.a1, x.a2, "#f6f1ff"]); s += '<circle cx="' + f(cx) + '" cy="' + f(y) + '" r="12" fill="#1b0e33"/><rect x="' + f(cx - 18) + '" y="' + f(y + 12) + '" width="36" height="60" rx="14" fill="' + col + '" opacity=".9"/>'; } }
      return s + notes(x, 5);
    },
    candles: function (x) {
      var r = x.r, s = sol(250), n = 9 + Math.floor(r() * 8);
      for (var i = 0; i < n; i++) { var cx = between(r, 20, 380), h = between(r, 40, 120), y = 255 - h, w = between(r, 12, 22); s += '<rect x="' + f(cx - w / 2) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="3" fill="#f6efe0" opacity=".92"/><ellipse cx="' + f(cx) + '" cy="' + f(y - 10) + '" rx="' + f(w / 2.6) + '" ry="' + f(w / 1.3) + '" fill="#ffb020"/><ellipse cx="' + f(cx) + '" cy="' + f(y - 7) + '" rx="' + f(w / 6) + '" ry="' + f(w / 3) + '" fill="#fff8d6"/>'; }
      return s + (/noël/.test(x.txt) ? "" : notes(x, 2));
    },
    club: function (x) {
      var r = x.r, bx = between(r, 120, 280), s = "";
      for (var i = 0; i < 9; i++) s += '<line x1="' + f(bx) + '" y1="60" x2="' + f(between(r, -50, 450)) + '" y2="300" stroke="' + pick(r, NEON) + '" stroke-width="' + f(between(r, 1, 3)) + '" opacity=".8"/>';
      s += '<line x1="' + f(bx) + '" y1="0" x2="' + f(bx) + '" y2="25" stroke="#fff" opacity=".6"/><circle cx="' + f(bx) + '" cy="60" r="36" fill="#cfc8e8"/>';
      for (var a = -30; a <= 30; a += 12) s += '<line x1="' + f(bx - 36) + '" y1="' + f(60 + a) + '" x2="' + f(bx + 36) + '" y2="' + f(60 + a) + '" stroke="#6b5a8e" stroke-width="1.2"/><line x1="' + f(bx + a) + '" y1="24" x2="' + f(bx + a) + '" y2="96" stroke="#6b5a8e" stroke-width="1.2"/>';
      return s + foule(x, 9 + Math.floor(r() * 5), 300);
    },
    karaoke: function (x) {
      var r = x.r, cx = between(r, 150, 250);
      return faisceaux(x) + '<g transform="translate(' + f(cx) + " 150) rotate(" + f(between(r, -25, 25)) + ')"><rect x="-26" y="-70" width="52" height="70" rx="26" fill="' + x.a1 + '"/><g stroke="#0b0614" stroke-width="2" opacity=".5"><line x1="-24" y1="-50" x2="24" y2="-50"/><line x1="-26" y1="-35" x2="26" y2="-35"/><line x1="-24" y1="-20" x2="24" y2="-20"/></g><rect x="-10" y="0" width="20" height="90" rx="8" fill="#2a1a3d"/></g>' + notes(x, 6);
    },
    micro: function (x) {
      var r = x.r, mx = between(r, 170, 230);
      return rideaux(x) + '<ellipse cx="' + f(mx) + '" cy="262" rx="120" ry="22" fill="' + x.a1 + '" opacity=".35"/><polygon points="' + f(mx - 10) + ',0 ' + f(mx + 10) + ',0 ' + f(mx + 120) + ',262 ' + f(mx - 120) + ',262" fill="#fff" opacity=".1"/><line x1="' + f(mx) + '" y1="262" x2="' + f(mx) + '" y2="140" stroke="#ddd" stroke-width="5"/><line x1="' + f(mx - 25) + '" y1="262" x2="' + f(mx + 25) + '" y2="262" stroke="#ddd" stroke-width="6"/><rect x="' + f(mx - 12) + '" y="105" width="24" height="40" rx="12" fill="' + x.a2 + '"/>';
    },
    theatre: function (x) {
      var r = x.r, s = rideaux(x) + '<ellipse cx="200" cy="262" rx="150" ry="24" fill="' + x.a1 + '" opacity=".3"/>';
      for (var i = 0; i < 6; i++) s += '<text x="' + f(between(r, 110, 290)) + '" y="' + f(between(r, 90, 220)) + '" font-size="' + f(between(r, 12, 26)) + '" fill="' + pick(r, NEON) + '">★</text>';
      return s;
    },
    danse: function (x) {
      var r = x.r, s = faisceaux(x, 3) + sol(250);
      for (var i = 0; i < 3; i++) { var y = between(r, 60, 230); s += '<path d="M-20 ' + f(y) + " C 80 " + f(y - between(r, 60, 140)) + " 200 " + f(y + between(r, 60, 140)) + " 420 " + f(y - between(r, 20, 80)) + '" stroke="' + pick(r, NEON) + '" stroke-width="' + f(between(r, 3, 6)) + '" fill="none" stroke-linecap="round" opacity=".55"/>'; }
      var cx = between(r, 175, 225), lean = between(r, -8, 8);
      s += '<ellipse cx="' + f(cx) + '" cy="258" rx="90" ry="14" fill="' + x.a1 + '" opacity=".35"/>';
      s += '<g transform="rotate(' + f(lean) + " " + f(cx) + ' 250)" fill="#0b0614" stroke="' + x.a1 + '" stroke-width="2.5" stroke-linejoin="round">' +
        // danseuse (robe qui tourne)
        '<circle cx="' + f(cx - 28) + '" cy="112" r="14"/><path d="M' + f(cx - 36) + " 128 L " + f(cx - 20) + " 128 L " + f(cx - 12) + " 170 Q " + f(cx + 10) + " 205 " + f(cx - 2) + " 210 L " + f(cx - 62) + " 210 Q " + f(cx - 74) + " 200 " + f(cx - 44) + ' 170 Z"/>' +
        '<line x1="' + f(cx - 33) + '" y1="210" x2="' + f(cx - 38) + '" y2="252"/><line x1="' + f(cx - 24) + '" y1="210" x2="' + f(cx - 18) + '" y2="252"/>' +
        '<path d="M' + f(cx - 36) + " 136 L " + f(cx - 70) + ' 104" fill="none"/>' +
        // danseur
        '<circle cx="' + f(cx + 30) + '" cy="102" r="15"/><path d="M' + f(cx + 18) + " 120 L " + f(cx + 44) + " 120 L " + f(cx + 46) + " 185 L " + f(cx + 16) + ' 185 Z"/>' +
        '<line x1="' + f(cx + 22) + '" y1="185" x2="' + f(cx + 14) + '" y2="252"/><line x1="' + f(cx + 40) + '" y1="185" x2="' + f(cx + 52) + '" y2="252"/>' +
        '<path d="M' + f(cx + 20) + " 130 L " + f(cx - 20) + " 140 M" + f(cx + 42) + " 128 L " + f(cx + 70) + ' 96" fill="none"/></g>';
      return s;
    },
    bar: function (x) {
      var r = x.r, s = guirlande(x, f(between(r, 30, 60)), 26), a = between(r, 8, 18);
      function verre(cx, rot, col) { return '<g transform="translate(' + f(cx) + " 170) rotate(" + f(rot) + ')"><path d="M-38 -70 L38 -70 L4 -10 L-4 -10 Z" fill="' + col + '" opacity=".85"/><rect x="-3" y="-10" width="6" height="60" fill="#f6f1ff"/><rect x="-24" y="48" width="48" height="6" rx="3" fill="#f6f1ff"/><circle cx="' + f(between(r, -14, 14)) + '" cy="-58" r="6" fill="#b6ff3b"/></g>'; }
      s += verre(between(r, 150, 175), a, x.a1) + verre(between(r, 225, 250), -a, x.a2);
      for (var i = 0; i < 8; i++) s += '<circle cx="' + f(between(r, 150, 250)) + '" cy="' + f(between(r, 40, 110)) + '" r="' + f(between(r, 2, 5)) + '" fill="none" stroke="#fff" opacity=".6"/>';
      return s;
    },
    chess: function (x) {
      var r = x.r, s = "", n = 6;
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var y0 = 160 + i * 23, y1 = y0 + 23, k0 = .55 + i * .09, k1 = k0 + .09; s += '<polygon points="' + f(200 + (j - 3) * 60 * k0) + "," + f(y0) + " " + f(200 + (j - 2) * 60 * k0) + "," + f(y0) + " " + f(200 + (j - 2) * 60 * k1) + "," + f(y1) + " " + f(200 + (j - 3) * 60 * k1) + "," + f(y1) + '" fill="' + ((i + j) % 2 ? "#0b0614" : x.a1) + '" opacity="' + ((i + j) % 2 ? .8 : .7) + '"/>'; }
      var px = between(r, 150, 250);
      return s + '<g transform="translate(' + f(px) + ' 175)" fill="#f6f1ff"><rect x="-22" y="-8" width="44" height="12" rx="4"/><path d="M-16 -8 L-10 -70 L10 -70 L16 -8 Z"/><circle cx="0" cy="-82" r="13"/><rect x="-3" y="-112" width="6" height="22"/><rect x="-10" y="-105" width="20" height="6"/></g>' + notes(x, 0);
    },
    cinema: function (x) {
      var r = x.r, s = '<rect x="40" y="' + f(between(r, 30, 50)) + '" width="320" height="140" rx="6" fill="' + x.a1 + '" opacity=".85"/><rect x="40" y="40" width="320" height="140" rx="6" fill="#fff" opacity=".15"/>';
      for (var i = 0; i < 4; i++) s += '<circle cx="' + f(between(r, 70, 330)) + '" cy="' + f(between(r, 60, 160)) + '" r="' + f(between(r, 8, 26)) + '" fill="' + pick(r, NEON) + '" opacity=".55"/>';
      s += '<polygon points="40,180 360,180 420,300 -20,300" fill="#fff" opacity=".07"/>';
      for (var row = 0; row < 2; row++) for (var k = 0; k < 9; k++) { var cx = 25 + k * 45 + row * 22; s += '<circle cx="' + f(cx) + '" cy="' + (238 + row * 32) + '" r="14" fill="#05020c"/>'; }
      var rx = between(r, 20, 380);
      return s + '<g transform="translate(' + f(rx) + ' 40)" opacity=".9"><circle r="26" fill="#2a1a3d" stroke="' + x.a2 + '" stroke-width="4"/><circle r="5" fill="' + x.a2 + '"/><circle cx="0" cy="-14" r="6" fill="#0b0614"/><circle cx="14" cy="0" r="6" fill="#0b0614"/><circle cx="0" cy="14" r="6" fill="#0b0614"/><circle cx="-14" cy="0" r="6" fill="#0b0614"/></g>';
    },
    expo: function (x) {
      var r = x.r, s = sol(240), n = 2 + Math.floor(r() * 2), w = 360 / n;
      for (var i = 0; i < n; i++) {
        var fx = 20 + i * w + 10, fw = w - 20, fh = between(r, 100, 150), fy = 60 + (150 - fh) / 2;
        s += '<polygon points="' + f(fx + fw / 2 - 8) + ',0 ' + f(fx + fw / 2 + 8) + ',0 ' + f(fx + fw + 10) + "," + f(fy + fh) + " " + f(fx - 10) + "," + f(fy + fh) + '" fill="#fff" opacity=".06"/>';
        s += '<rect x="' + f(fx) + '" y="' + f(fy) + '" width="' + f(fw) + '" height="' + f(fh) + '" fill="#f6f1ff" stroke="' + x.a1 + '" stroke-width="5"/>';
        for (var k = 0; k < 3; k++) { var col = pick(r, NEON); s += r() < .5 ? '<circle cx="' + f(fx + between(r, 15, fw - 15)) + '" cy="' + f(fy + between(r, 15, fh - 15)) + '" r="' + f(between(r, 8, fw / 4)) + '" fill="' + col + '" opacity=".85"/>' : '<rect x="' + f(fx + between(r, 5, fw / 2)) + '" y="' + f(fy + between(r, 5, fh / 2)) + '" width="' + f(between(r, 12, fw / 2)) + '" height="' + f(between(r, 12, fh / 2)) + '" fill="' + col + '" opacity=".85" transform="rotate(' + f(between(r, -20, 20)) + " " + f(fx + fw / 2) + " " + f(fy + fh / 2) + ')"/>'; }
      }
      return s;
    },
    photo: function (x) {
      var r = x.r, s = "";
      for (var i = 0; i < 9; i++) s += '<rect x="' + f(i * 46 - 10) + '" y="232" width="38" height="28" rx="3" fill="' + pick(r, NEON) + '" opacity=".35"/>';
      return s + '<rect x="-10" y="226" width="420" height="40" fill="none" stroke="#fff" stroke-opacity=".2" stroke-dasharray="6 8" stroke-width="3"/><g transform="translate(' + f(between(r, 170, 230)) + " 130) rotate(" + f(between(r, -12, 12)) + ')"><rect x="-90" y="-50" width="180" height="110" rx="16" fill="#1b0e33" stroke="' + x.a1 + '" stroke-width="4"/><rect x="-40" y="-68" width="60" height="22" rx="6" fill="#1b0e33" stroke="' + x.a1 + '" stroke-width="4"/><circle r="42" cy="6" fill="#0b0614" stroke="' + x.a2 + '" stroke-width="6"/><circle r="24" cy="6" fill="' + x.a2 + '" opacity=".5"/><circle r="8" cx="-10" cy="-4" fill="#fff" opacity=".8"/><rect x="55" y="-38" width="22" height="12" rx="3" fill="#ffe14d"/></g>';
    },
    mapping: function (x) {
      var r = x.r, s = '<rect x="60" y="50" width="280" height="200" fill="#1b0e33"/><polygon points="50,50 200,10 350,50" fill="#1b0e33"/>';
      for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) s += '<rect x="' + (85 + i * 64) + '" y="' + (75 + j * 55) + '" width="34" height="40" rx="10" fill="#0b0614"/>';
      for (var k = 0; k < 6; k++) s += '<circle cx="' + f(between(r, 70, 330)) + '" cy="' + f(between(r, 60, 240)) + '" r="' + f(between(r, 20, 60)) + '" fill="' + pick(r, NEON) + '" opacity=".35"/>';
      return s + foule(x, 10, 300);
    },
    carousel: function (x) {
      var r = x.r, cx = between(r, 170, 230), s = '<polygon points="' + f(cx - 150) + ",95 " + f(cx) + ",30 " + f(cx + 150) + ',95" fill="' + x.a1 + '"/>';
      for (var i = 0; i < 10; i++) s += '<path d="M' + f(cx - 150 + i * 30) + " 95 q 15 18 30 0" + '" fill="' + (i % 2 ? x.a2 : "#f6f1ff") + '"/>';
      for (var p = 0; p < 5; p++) { var px = cx - 120 + p * 60, hy = between(r, 160, 200); s += '<line x1="' + f(px) + '" y1="100" x2="' + f(px) + '" y2="250" stroke="#ffe14d" stroke-width="4"/><ellipse cx="' + f(px) + '" cy="' + f(hy) + '" rx="24" ry="14" fill="#f6f1ff"/><circle cx="' + f(px + 22) + '" cy="' + f(hy - 14) + '" r="10" fill="#f6f1ff"/>'; }
      s += '<rect x="' + f(cx - 160) + '" y="250" width="320" height="16" rx="6" fill="' + x.a2 + '"/>';
      for (var d = 0; d < 14; d++) s += '<circle cx="' + f(cx - 145 + d * 22) + '" cy="96" r="3" fill="#ffe14d"/>';
      return s;
    },
    marche: function (x) {
      var r = x.r, s = sol(240), n = 3 + Math.floor(r() * 2), w = 380 / n;
      for (var i = 0; i < n; i++) { var cx = 10 + i * w, h = between(r, 70, 95), col = pick(r, [x.a1, x.a2, "#ff6a3d"]); s += '<rect x="' + f(cx + 8) + '" y="' + f(240 - h) + '" width="' + f(w - 16) + '" height="' + f(h) + '" fill="#3a2414"/><polygon points="' + f(cx) + "," + f(240 - h) + " " + f(cx + w / 2) + "," + f(240 - h - 45) + " " + f(cx + w) + "," + f(240 - h) + '" fill="#f6f1ff"/><rect x="' + f(cx + 18) + '" y="' + f(250 - h) + '" width="' + f(w - 36) + '" height="' + f(h * .45) + '" fill="' + col + '" opacity=".9"/>'; }
      return s + guirlande(x, f(between(r, 40, 70)), 30) + neige(x);
    },
    kids: function (x) {
      var r = x.r, s = "", bx = between(r, 130, 270);
      for (var i = 0; i < 5; i++) { var cx = between(r, 20, 380), cy = between(r, 30, 120), col = pick(r, NEON); s += '<line x1="' + f(cx) + '" y1="' + f(cy + 26) + '" x2="' + f(cx + between(r, -10, 10)) + '" y2="' + f(cy + 90) + '" stroke="#fff" opacity=".5"/><ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="20" ry="26" fill="' + col + '"/>'; }
      s += '<rect x="' + f(bx - 90) + '" y="120" width="180" height="150" fill="' + x.a1 + '"/><rect x="' + f(bx - 65) + '" y="140" width="130" height="80" fill="#0b0614"/><path d="M' + f(bx - 65) + " 140 q 30 50 0 80 Z M" + f(bx + 65) + ' 140 q -30 50 0 80 Z" fill="' + x.a2 + '"/><circle cx="' + f(bx) + '" cy="190" r="14" fill="#ffe14d"/><rect x="' + f(bx - 12) + '" y="202" width="24" height="18" fill="#ffe14d"/>';
      return s + etoiles(x, 15);
    },
    atelier: function (x) {
      var r = x.r, s = '<g transform="translate(' + f(between(r, 170, 230)) + " 160) rotate(" + f(between(r, -20, 20)) + ')"><path d="M-110 0 C -110 -80 110 -90 110 -10 C 110 40 40 30 30 55 C 20 80 -110 80 -110 0 Z" fill="#f6efe0"/><circle cx="20" cy="30" r="14" fill="#0b0614" opacity=".6"/>';
      for (var i = 0; i < 6; i++) s += '<circle cx="' + f(-75 + i * 30 + between(r, -5, 5)) + '" cy="' + f(-35 + between(r, -12, 12)) + '" r="13" fill="' + pick(r, NEON) + '"/>';
      return s + '</g><line x1="' + f(between(r, 260, 300)) + '" y1="60" x2="' + f(between(r, 330, 370)) + '" y2="200" stroke="#ffb020" stroke-width="8" stroke-linecap="round"/>' + etoiles(x, 10);
    },
    nature: function (x) {
      var r = x.r, sy = between(r, 50, 90), s = '<circle cx="' + f(between(r, 60, 340)) + '" cy="' + f(sy) + '" r="28" fill="#ffb020"/>';
      var pk = between(r, 150, 260);
      s += '<path d="M-10 240 L ' + f(pk - 120) + " 170 L " + f(pk - 40) + " 120 L " + f(pk) + " 95 L " + f(pk + 30) + " 110 L " + f(pk + 120) + ' 160 L 410 200 L 410 300 L -10 300 Z" fill="#d9c2a6" opacity=".9"/>';
      s += '<path d="M-10 260 Q 120 220 240 250 T 410 240 L 410 300 L -10 300 Z" fill="#1d3b2a"/>';
      for (var i = 0; i < 7; i++) { var tx = between(r, 0, 400), th = between(r, 40, 70); s += '<polygon points="' + f(tx) + "," + f(270 - th) + " " + f(tx - 16) + ",272 " + f(tx + 16) + ',272" fill="#0f2a1c"/>'; }
      return s;
    },
    conference: function (x) {
      var r = x.r, lx = between(r, 150, 250);
      return faisceaux(x, 1) + sol() + '<polygon points="' + f(lx - 45) + ",170 " + f(lx + 45) + ",170 " + f(lx + 35) + ",262 " + f(lx - 35) + ',262" fill="#2a1a3d" stroke="' + x.a1 + '" stroke-width="3"/><rect x="' + f(lx - 55) + '" y="160" width="110" height="14" rx="4" fill="' + x.a1 + '"/><path d="M' + f(lx + 40) + " 60 h 110 a 14 14 0 0 1 14 14 v 40 a 14 14 0 0 1 -14 14 h -80 l -20 18 v -18 h -10 a 14 14 0 0 1 -14 -14 v -40 a 14 14 0 0 1 14 -14 z" + '" fill="' + x.a2 + '" opacity=".9"/><text x="' + f(lx + 82) + '" y="102" font-size="30" fill="#0b0614">?!</text>';
    },
    visite: function (x) {
      var r = x.r, cx = between(r, 150, 250), s = "";
      for (var t = 0; t < 2; t++) { var px = t ? between(r, 300, 380) : between(r, 20, 100); s += '<rect x="' + f(px - 6) + '" y="140" width="12" height="110" fill="#3a2a20"/><circle cx="' + f(px) + '" cy="120" r="' + f(between(r, 40, 55)) + '" fill="#2f5a3a" opacity=".9"/>'; }
      s += '<ellipse cx="' + f(cx) + '" cy="250" rx="110" ry="20" fill="#cfc8e8"/><ellipse cx="' + f(cx) + '" cy="244" rx="100" ry="14" fill="' + x.a2 + '" opacity=".7"/><rect x="' + f(cx - 10) + '" y="150" width="20" height="94" fill="#cfc8e8"/><ellipse cx="' + f(cx) + '" cy="190" rx="50" ry="9" fill="#cfc8e8"/><ellipse cx="' + f(cx) + '" cy="150" rx="28" ry="6" fill="#cfc8e8"/>';
      for (var j = -1; j <= 1; j += 2) s += '<path d="M' + f(cx) + " 140 q " + (j * 60) + " -30 " + (j * 90) + ' 100" stroke="' + x.a1 + '" stroke-width="3" fill="none" opacity=".8"/>';
      return silhouetteAix(x, 300).replace('opacity=".85"', 'opacity=".35"') + s;
    },
    festival: function (x) {
      var r = x.r, s = etoiles(x, 20);
      for (var b = 0; b < 4; b++) { var cx = between(r, 50, 350), cy = between(r, 50, 150), col = pick(r, NEON), n = 14; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, l = between(r, 30, 55); s += '<line x1="' + f(cx + Math.cos(a) * 8) + '" y1="' + f(cy + Math.sin(a) * 8) + '" x2="' + f(cx + Math.cos(a) * l) + '" y2="' + f(cy + Math.sin(a) * l) + '" stroke="' + col + '" stroke-width="2.5" stroke-linecap="round"/>'; } }
      return s + silhouetteAix(x, 300);
    },
    foot: function (x) {
      var r = x.r, s = "";
      for (var l = 0; l < 2; l++) { var lx = l ? between(r, 330, 380) : between(r, 20, 70); s += '<line x1="' + f(lx) + '" y1="20" x2="' + f(lx) + '" y2="120" stroke="#cfc8e8" stroke-width="4"/><rect x="' + f(lx - 22) + '" y="10" width="44" height="18" rx="3" fill="#f6f1ff"/><polygon points="' + f(lx - 22) + ",28 " + f(lx + 22) + ",28 " + f(lx + 140) + ",300 " + f(lx - 140) + ',300" fill="#fff" opacity=".07"/>'; }
      s += '<polygon points="70,140 330,140 420,300 -20,300" fill="#1f8a4c" opacity=".85"/><g stroke="#fff" stroke-width="3" fill="none" opacity=".85"><polygon points="70,140 330,140 420,300 -20,300"/><line x1="200" y1="140" x2="200" y2="300"/><ellipse cx="200" cy="210" rx="55" ry="22"/></g>';
      var bx = between(r, 120, 280), by = between(r, 190, 250);
      return s + '<g transform="translate(' + f(bx) + " " + f(by) + ") rotate(" + f(r() * 360) + ')"><circle r="22" fill="#f6f1ff"/><polygon points="0,-8 7.6,-2.5 4.7,6.5 -4.7,6.5 -7.6,-2.5" fill="#0b0614"/><g stroke="#0b0614" stroke-width="2"><line x1="0" y1="-8" x2="0" y2="-21"/><line x1="7.6" y1="-2.5" x2="20" y2="-6"/><line x1="4.7" y1="6.5" x2="12" y2="17"/><line x1="-4.7" y1="6.5" x2="-12" y2="17"/><line x1="-7.6" y1="-2.5" x2="-20" y2="-6"/></g></g>';
    },
    rugby: function (x) {
      var r = x.r, px = between(r, 120, 280);
      return faisceaux(x, 2) + '<polygon points="60,170 340,170 420,300 -20,300" fill="#1f8a4c" opacity=".85"/><g stroke="#f6f1ff" stroke-width="7" stroke-linecap="round"><line x1="' + f(px - 45) + '" y1="40" x2="' + f(px - 45) + '" y2="215"/><line x1="' + f(px + 45) + '" y1="40" x2="' + f(px + 45) + '" y2="215"/><line x1="' + f(px - 45) + '" y1="150" x2="' + f(px + 45) + '" y2="150"/></g><g transform="translate(' + f(between(r, 120, 280)) + " " + f(between(r, 70, 120)) + ") rotate(" + f(between(r, -50, 50)) + ')"><ellipse rx="40" ry="24" fill="#a0522d"/><line x1="-16" y1="0" x2="16" y2="0" stroke="#fff" stroke-width="3"/><g stroke="#fff" stroke-width="2"><line x1="-8" y1="-5" x2="-8" y2="5"/><line x1="0" y1="-5" x2="0" y2="5"/><line x1="8" y1="-5" x2="8" y2="5"/></g></g>';
    },
    volley: function (x) {
      var r = x.r, ny = between(r, 110, 140), s = faisceaux(x, 2) + sol(250) + '<rect x="20" y="' + f(ny) + '" width="360" height="60" fill="none" stroke="#f6f1ff" stroke-width="3"/>';
      for (var i = 1; i < 18; i++) s += '<line x1="' + (20 + i * 20) + '" y1="' + f(ny) + '" x2="' + (20 + i * 20) + '" y2="' + f(ny + 60) + '" stroke="#fff" opacity=".35"/>';
      for (var j = 1; j < 3; j++) s += '<line x1="20" y1="' + f(ny + j * 20) + '" x2="380" y2="' + f(ny + j * 20) + '" stroke="#fff" opacity=".35"/>';
      s += '<line x1="20" y1="' + f(ny) + '" x2="20" y2="270" stroke="#cfc8e8" stroke-width="6"/><line x1="380" y1="' + f(ny) + '" x2="380" y2="270" stroke="#cfc8e8" stroke-width="6"/>';
      var bx = between(r, 80, 320), by = between(r, 40, ny - 30);
      return s + '<g transform="translate(' + f(bx) + " " + f(by) + ") rotate(" + f(r() * 360) + ')"><circle r="24" fill="#ffe14d"/><path d="M-24 0 Q 0 -10 24 0 M-12 -21 Q 6 0 -12 21 M12 -21 Q -2 0 12 21" stroke="' + x.a2 + '" stroke-width="3" fill="none"/></g>';
    },
    run: function (x) {
      var r = x.r, s = silhouetteAix(x, 230) + '<polygon points="170,230 230,230 400,300 0,300" fill="#2a1a3d"/><line x1="200" y1="232" x2="200" y2="300" stroke="#ffe14d" stroke-width="3" stroke-dasharray="10 10"/>';
      s += '<path d="M60 230 L60 110 Q 200 60 340 110 L340 230" stroke="' + x.a1 + '" stroke-width="14" fill="none"/><rect x="120" y="88" width="160" height="30" rx="6" fill="' + x.a2 + '"/><text x="200" y="110" text-anchor="middle" font-size="18" font-weight="700" fill="#0b0614">ARRIVÉE</text>';
      return s + neige(x);
    },
    bowling: function (x) {
      var r = x.r, s = '<polygon points="160,60 240,60 380,300 20,300" fill="#c79a5a" opacity=".9"/><g stroke="#000" opacity=".15">';
      for (var i = 1; i < 8; i++) s += '<line x1="' + (160 + i * 10) + '" y1="60" x2="' + (20 + i * 45) + '" y2="300"/>';
      s += "</g>";
      function quille(px, py, k) { return '<g transform="translate(' + f(px) + " " + f(py) + ") scale(" + f(k) + ')"><path d="M0 -38 C 8 -38 8 -26 5 -20 C 12 -10 14 6 8 16 L -8 16 C -14 6 -12 -10 -5 -20 C -8 -26 -8 -38 0 -38 Z" fill="#f6f1ff"/><rect x="-6" y="-22" width="12" height="3" fill="#ff4d6d"/><rect x="-6" y="-16" width="12" height="3" fill="#ff4d6d"/></g>'; }
      var rows = [[200], [188, 212], [176, 200, 224], [164, 188, 212, 236]];
      rows.forEach(function (row, k) { row.forEach(function (px) { if (r() < .88) s += quille(px + between(r, -2, 2), 92 + k * 10, .7 + k * .05); }); });
      var bx = between(r, 150, 250);
      return s + '<circle cx="' + f(bx) + '" cy="250" r="34" fill="' + x.a1 + '"/><circle cx="' + f(bx - 10) + '" cy="238" r="5" fill="#0b0614"/><circle cx="' + f(bx + 4) + '" cy="234" r="5" fill="#0b0614"/><circle cx="' + f(bx + 2) + '" cy="250" r="5" fill="#0b0614"/>';
    },
    laser: function (x) {
      var r = x.r, s = "";
      for (var i = 0; i < 6; i++) s += '<rect x="' + f(between(r, 0, 360)) + '" y="' + f(between(r, 90, 200)) + '" width="' + f(between(r, 30, 80)) + '" height="' + f(between(r, 50, 110)) + '" fill="#1b0e33" stroke="' + pick(r, NEON) + '" stroke-opacity=".5"/>';
      for (var j = 0; j < 7; j++) s += '<line x1="' + f(between(r, 0, 400)) + '" y1="' + f(between(r, 0, 300)) + '" x2="' + f(between(r, 0, 400)) + '" y2="' + f(between(r, 0, 300)) + '" stroke="' + pick(r, ["#ff2bd6", "#19e3ff", "#b6ff3b"]) + '" stroke-width="3"/>';
      var tx = between(r, 80, 320), ty = between(r, 60, 140);
      return s + '<g fill="none" stroke="#ff4d6d" stroke-width="3"><circle cx="' + f(tx) + '" cy="' + f(ty) + '" r="26"/><circle cx="' + f(tx) + '" cy="' + f(ty) + '" r="12"/><line x1="' + f(tx - 36) + '" y1="' + f(ty) + '" x2="' + f(tx + 36) + '" y2="' + f(ty) + '"/><line x1="' + f(tx) + '" y1="' + f(ty - 36) + '" x2="' + f(tx) + '" y2="' + f(ty + 36) + '"/></g>';
    },
    escape: function (x) {
      var r = x.r, dx = between(r, 120, 200);
      return '<rect x="' + f(dx) + '" y="40" width="160" height="240" rx="8" fill="#3a2414" stroke="' + x.a1 + '" stroke-width="4"/><rect x="' + f(dx + 15) + '" y="60" width="130" height="90" rx="4" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3"/><rect x="' + f(dx + 15) + '" y="165" width="130" height="95" rx="4" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3"/><circle cx="' + f(dx + 130) + '" cy="160" r="14" fill="#ffe14d"/><path d="M' + f(dx + 124) + " 160 h 12 l 4 24 h -20 z" + '" fill="#0b0614"/><g transform="translate(' + f(between(r, 40, 90)) + " " + f(between(r, 60, 230)) + ") rotate(" + f(between(r, -40, 40)) + ')"><circle r="16" fill="none" stroke="#ffe14d" stroke-width="6"/><rect x="14" y="-3" width="50" height="6" fill="#ffe14d"/><rect x="50" y="3" width="6" height="12" fill="#ffe14d"/><rect x="40" y="3" width="6" height="8" fill="#ffe14d"/></g><text x="' + f(between(r, 300, 370)) + '" y="' + f(between(r, 60, 120)) + '" font-size="40" fill="' + x.a2 + '">?</text>';
    },
    vr: function (x) {
      var r = x.r, s = '<polygon points="0,200 400,200 400,300 0,300" fill="#1b0e33"/><g stroke="' + x.a1 + '" stroke-opacity=".7">';
      for (var i = -6; i <= 6; i++) s += '<line x1="' + (200 + i * 15) + '" y1="200" x2="' + (200 + i * 90) + '" y2="300"/>';
      for (var j = 0; j < 5; j++) s += '<line x1="0" y1="' + (205 + j * j * 5) + '" x2="400" y2="' + (205 + j * j * 5) + '"/>';
      s += "</g>" + '<circle cx="200" cy="200" r="70" fill="' + x.a2 + '" opacity=".35"/>';
      var hx = between(r, 160, 240);
      return s + '<g transform="translate(' + f(hx) + " 120) rotate(" + f(between(r, -10, 10)) + ')"><rect x="-90" y="-40" width="180" height="80" rx="30" fill="#f6f1ff"/><rect x="-75" y="-25" width="150" height="50" rx="20" fill="#0b0614"/><circle cx="-35" cy="0" r="16" fill="' + x.a1 + '" opacity=".8"/><circle cx="35" cy="0" r="16" fill="' + x.a2 + '" opacity=".8"/><path d="M-90 -10 q -40 0 -50 30 M90 -10 q 40 0 50 30" stroke="#f6f1ff" stroke-width="8" fill="none"/></g>';
    }
  };
  function rideaux(x) {
    var r = x.r, c = pick(r, ["#b3123f", "#7a1fd1", x.a2]), s = "";
    for (var side = 0; side < 2; side++) for (var i = 0; i < 4; i++) { var px = side ? 400 - i * 22 : i * 22; s += '<path d="M' + px + " 0 Q " + (px + (side ? -14 : 14)) + " 150 " + px + ' 300" stroke="' + c + '" stroke-width="24" fill="none" opacity=".9"/>'; }
    return s + '<path d="M0 0 H400 V40 Q 300 70 200 40 Q 100 70 0 40 Z" fill="' + c + '"/>' + sol(262);
  }

  var REGLES = [
    ["candles", /candlelight|bougie/], ["bowling", /bowling/], ["laser", /laser/], ["vr", /réalité virtuelle|\bvr\b/], ["escape", /escape/],
    ["conference", /conférence|caruso|\bweb\b/], ["micro", /humour|stand-up|comedy|one-woman|seul en scène|rires/],
    ["rugby", /rugby/], ["volley", /volley/], ["atelier", /ateliers de|créatif|vasarely/],
    ["kids", /jeune public|enfants|marionnettes|\bconte\b|hibou|père noël|lulu|patapon|elfi|monstrueusement/],
    ["danse", /salsa|bachata|kizomba|danse|\bbal\b|balèti|crossover/],
    ["foot", /\bfoot|\bom\b|psg|coupe de france|z5|padel/], ["run", /\brun\b|course|trail/],
    ["chess", /échecs|quiz/], ["piano", /piano|zygel|trio|chambre/], ["cinema", /ciné|cinéma|film/], ["photo", /photo|cartier|mccartney/],
    ["mapping", /mapping/], ["carousel", /manège/], ["marche", /marché|chalets|desserts|truffes/], ["karaoke", /karaoké/],
    ["club", /\bclub\b|\bdj\b|électro|ipn|techno|disco|années 80|mistral|guitares/],
    ["orchestre", /orchestre|classique|oratorio|archets|cordes|bach|ballet|casse-noisette|ensemble|tambourin/],
    ["gospel", /gospel|chœur|chorale|voix|renaissance/], ["jazz", /jazz|soul|jam/],
    ["guitar", /rock|punk|guitare|ukulélé|pop|tribute|beatles|concert/],
    ["theatre", /théâtre|comédie|spectacle|jury|cirque|paradoxe|invitation|coach|venise|talons|siècle/],
    ["nature", /plantes|nature|bibémus|cézanne|carrières/], ["visite", /visite|essentiels|zola|rois|patrimoine|balade/],
    ["expo", /expo|vernissage|\bart\b|galerie|biennale|immersive|hublot|astrale/], ["bar", /apéro|\bbar\b|afterwork|soirée|randonneurs/], ["festival", /festival|veillée|calendale|momaix/]
  ];
  var DEFAUT = { concert: "guitar", soiree: "bar", theatre: "theatre", sport: "foot", expo: "expo", marche: "marche", festival: "festival", cinema: "cinema", famille: "kids", decouverte: "visite" };
  function choisirScene(e) {
    var txt = (e.titre + " " + (e.tags || []).join(" ") + " " + e.lieu.nom).toLowerCase();
    for (var i = 0; i < REGLES.length; i++) if (REGLES[i][1].test(txt)) return { scene: REGLES[i][0], txt: txt };
    return { scene: DEFAUT[e.categorie] || "festival", txt: txt };
  }
  var compteur = 0;
  window.ONFQ_ILLUS = function (e, cats) {
    var r = rng(h32(e.id)), c = cats[e.categorie] || cats.decouverte, u = "i" + (compteur++) + "_" + h32(e.id).toString(36);
    var ch = choisirScene(e), a1 = pick(r, NEON), a2 = pick(r, NEON.filter(function (k) { return k !== a1; }));
    var x = { r: r, u: u, a1: a1, a2: a2, c: c, txt: ch.txt };
    var s = '<svg class="illus" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="' + u + 'g" x1="0" y1="0" x2="' + f(r()) + '" y2="1"><stop offset="0" stop-color="#0b0614"/><stop offset=".6" stop-color="' + c.c2 + '" stop-opacity=".6"/><stop offset="1" stop-color="' + c.c1 + '" stop-opacity=".9"/></linearGradient>' +
      '<filter id="' + u + 'b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="' + u + 's" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs><rect width="400" height="300" fill="url(#' + u + 'g)"/><g filter="url(#' + u + 'b)" opacity=".6">';
    var n = 6 + Math.floor(r() * 7);
    for (var i = 0; i < n; i++) s += '<circle cx="' + f(r() * 400) + '" cy="' + f(r() * 220) + '" r="' + f(between(r, 6, 26)) + '" fill="' + pick(r, NEON) + '" opacity="' + f(between(r, .25, .7)) + '"/>';
    s += '</g><g filter="url(#' + u + 's)">' + S[ch.scene](x) + "</g>";
    if (/noël|noel/.test(ch.txt) && ["marche", "run"].indexOf(ch.scene) < 0) s += neige(x);
    return s + "</svg>";
  };
  window.ONFQ_SCENE = function (e) { return choisirScene(e).scene; };
})();
