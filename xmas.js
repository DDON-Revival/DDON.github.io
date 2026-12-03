/* ── DDON Revival – Christmas decoration ─────────────────────────────
   ┌──────────────────────────────────────────────┐
   │  TOGGLE:  true  = Christmas design           │
   │           false = normal design              │
   └──────────────────────────────────────────────┘
   Included on: index.html, news-s31.html, news-s31-patch.html,
   news-xmas.html, mandragora.html  (<script src="xmas.js"></script>)
   Everything is drawn by code (canvas / CSS / inline SVG), no images. */
// Automatisch jedes Jahr vom 1.12. bis 31.12. (Monat 11 = Dezember). Zum Testen: true / false.
var XMAS_DESIGN = (new Date().getMonth() === 11);

(function () {
    if (!XMAS_DESIGN) return;

    var GREET = {
        en: 'Merry Christmas & Happy New Year!', de: 'Frohe Weihnachten & ein gutes neues Jahr!',
        jp: 'メリークリスマス＆よいお年を！', zh: '圣诞快乐，新年快乐！',
        pt: 'Feliz Natal e Feliz Ano Novo!', es: '¡Feliz Navidad y Próspero Año Nuevo!',
        ru: 'С Рождеством и Новым годом!', tr: 'Mutlu Noeller ve Mutlu Yıllar!',
        pl: 'Wesołych Świąt i Szczęśliwego Nowego Roku!', kr: '메리 크리스마스, 새해 복 많이 받으세요!',
        it: 'Buon Natale e Felice Anno Nuovo!', fr: 'Joyeux Noël et Bonne Année !',
        gr: 'Καλά Χριστούγεννα και Ευτυχισμένο το Νέο Έτος!'
    };
    var SNOW_TIP = {
        en: 'Snow on/off', de: 'Schnee an/aus', jp: '雪 オン/オフ', zh: '雪花 开/关', pt: 'Neve lig./desl.',
        es: 'Nieve sí/no', ru: 'Снег вкл./выкл.', tr: 'Kar aç/kapat', pl: 'Śnieg wł./wył.', kr: '눈 켜기/끄기',
        it: 'Neve on/off', fr: 'Neige on/off', gr: 'Χιόνι on/off'
    };

    function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
    function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function lang() { return get('lang', 'en'); }

    /* snow cap tile (white bumps with small drips), used on cards */
    var CAP = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="16" viewBox="0 0 64 16">' +
        '<path fill="#f4f8ff" d="M0 6 Q4 0 10 3 Q16 -1 22 3 Q27 0 32 4 Q38 0 44 3 Q50 -1 56 3 Q60 1 64 6 L64 8 ' +
        'Q60 9 57 8 Q55 14 52 8 Q46 10 40 8 Q36 9 33 8 Q31 15 28 8 Q22 10 16 8 Q12 10 9 8 Q7 12 5 8 Q2 9 0 8 Z"/>' +
        '</svg>');

    var css = '' +
        /* snow replaces the gold sparks */
        'body.xmas-snow #particles .spark{display:none;}' +
        '#xmasSnow{position:absolute;inset:0;width:100%;height:100%;display:block;}' +
        'body:not(.xmas-snow) #xmasSnow{display:none;}' +
        /* string of lights under the header */
        '.xmas-lights{position:absolute;left:0;right:0;top:100%;height:30px;pointer-events:none;z-index:11;overflow:visible;}' +
        '.xmas-lights svg{display:block;width:100%;height:30px;overflow:visible;}' +
        '.xmas-bulb{animation:xmasBlink 2.4s ease-in-out infinite;}' +
        '@keyframes xmasBlink{0%,100%{opacity:1;}50%{opacity:.35;}}' +
        '@media (prefers-reduced-motion:reduce){.xmas-bulb{animation:none;}}' +
        /* snow on cards / article head */
        '.news-feature,.article-head{position:relative;}' +
        '.news-feature::before,.article-head::before{content:"";position:absolute;left:-1px;right:-1px;top:-9px;height:16px;' +
        'background:url("' + CAP + '") repeat-x left top/64px 16px;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));}' +
        /* Xmas card: red frame */
        '#xmasCard{border-color:rgba(235,75,75,.95);}' +
        '#xmasCard:hover{box-shadow:0 0 28px rgba(214,56,56,.45)!important;}' +
        /* hat on the logo */
        'header h2.xmas-logo{position:relative;}' +
        '.xmas-hat{position:absolute;left:-17px;top:-20px;width:34px;height:30px;transform:rotate(-22deg);pointer-events:none;}' +
        /* footer greeting */
        '.xmas-greet{color:#e05555;}' +
        /* snow on/off button */
        '#xmasToggle{position:fixed;right:16px;bottom:16px;z-index:50;width:42px;height:42px;border-radius:50%;' +
        'border:1px solid #c8a75d;background:#1b1b25;color:#f4f8ff;font-size:20px;line-height:40px;text-align:center;cursor:pointer;padding:0;}' +
        '#xmasToggle:hover{box-shadow:0 0 14px rgba(244,248,255,.35);}' +
        'body:not(.xmas-snow) #xmasToggle{opacity:.45;}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    /* ── 1. Snow ── */
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var host = document.getElementById('particles');
    var cv = null, ctx = null, flakes = [], running = false, W = 0, H = 0;
    function resize() {
        if (!cv) return;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.min(160, Math.round(W * H / 9000));
        while (flakes.length < n) flakes.push(flake(true));
        flakes.length = n;
        if (reduce) draw();
    }
    function flake(anyY) {
        var r = 0.8 + Math.pow(Math.random(), 2.2) * 3.2;
        return { x: Math.random() * W, y: anyY ? Math.random() * H : -10, r: r,
                 v: 0.25 + r * 0.22 + Math.random() * 0.25, a: Math.random() * 6.28, s: 0.004 + Math.random() * 0.012,
                 o: 0.45 + Math.random() * 0.5, star: r > 2.9 };
    }
    function draw() {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            ctx.globalAlpha = f.o;
            if (f.star) {
                ctx.strokeStyle = '#f4f8ff'; ctx.lineWidth = 1; ctx.beginPath();
                for (var k = 0; k < 3; k++) {
                    var an = f.a + k * Math.PI / 3, dx = Math.cos(an) * f.r * 1.6, dy = Math.sin(an) * f.r * 1.6;
                    ctx.moveTo(f.x - dx, f.y - dy); ctx.lineTo(f.x + dx, f.y + dy);
                }
                ctx.stroke();
            } else {
                ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
    }
    function step() {
        if (!running) return;
        if (!document.hidden) {
            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                f.a += f.s; f.y += f.v; f.x += Math.sin(f.a) * 0.45;
                if (f.y > H + 10) { flakes[i] = flake(false); }
                if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
            }
            draw();
        }
        requestAnimationFrame(step);
    }
    function setSnow(on) {
        document.body.classList.toggle('xmas-snow', on);
        put('xmasSnow', on ? '1' : '0');
        if (on && !reduce && !running) { running = true; requestAnimationFrame(step); }
        if (!on) running = false;
    }
    if (host) {
        cv = document.createElement('canvas'); cv.id = 'xmasSnow'; ctx = cv.getContext('2d');
        host.appendChild(cv); resize(); window.addEventListener('resize', resize);
        setSnow(get('xmasSnow', '1') !== '0');
        var btn = document.createElement('button'); btn.id = 'xmasToggle'; btn.type = 'button'; btn.textContent = '❄';
        btn.onclick = function () { setSnow(!document.body.classList.contains('xmas-snow')); };
        document.body.appendChild(btn);
    }

    /* ── 2. String of lights ── */
    var header = document.querySelector('header');
    var COLORS = ['#e53935', '#ffd54f', '#43a047', '#e53935', '#4fc3f7', '#ffd54f', '#43a047'];
    var lightsBox = null;
    function buildLights() {
        if (!header) return;
        if (!lightsBox) { lightsBox = document.createElement('div'); lightsBox.className = 'xmas-lights'; header.appendChild(lightsBox); }
        var w = header.clientWidth, gap = 46, n = Math.max(4, Math.round(w / gap)), seg = w / n, sag = 9;
        var NS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + w + ' 30'); svg.setAttribute('preserveAspectRatio', 'none');
        var d = 'M0 1';
        for (var i = 0; i < n; i++) d += ' Q' + (i * seg + seg / 2) + ' ' + (1 + sag * 2) + ' ' + ((i + 1) * seg) + ' 1';
        var wire = document.createElementNS(NS, 'path');
        wire.setAttribute('d', d); wire.setAttribute('fill', 'none'); wire.setAttribute('stroke', '#2d3a2a'); wire.setAttribute('stroke-width', '1.6');
        svg.appendChild(wire);
        for (var j = 0; j < n; j++) {
            var x = j * seg + seg / 2, y = 1 + sag, c = COLORS[j % COLORS.length];
            var g = document.createElementNS(NS, 'g');
            g.setAttribute('class', 'xmas-bulb'); g.style.animationDelay = (-(j % 4) * 0.6) + 's';
            var cap = document.createElementNS(NS, 'rect');
            cap.setAttribute('x', x - 2.5); cap.setAttribute('y', y - 1); cap.setAttribute('width', 5); cap.setAttribute('height', 4); cap.setAttribute('fill', '#555b4f');
            var glow = document.createElementNS(NS, 'ellipse');
            glow.setAttribute('cx', x); glow.setAttribute('cy', y + 9); glow.setAttribute('rx', 9); glow.setAttribute('ry', 10);
            glow.setAttribute('fill', c); glow.setAttribute('opacity', '.18');
            var bulb = document.createElementNS(NS, 'ellipse');
            bulb.setAttribute('cx', x); bulb.setAttribute('cy', y + 8); bulb.setAttribute('rx', 4); bulb.setAttribute('ry', 6); bulb.setAttribute('fill', c);
            var shine = document.createElementNS(NS, 'ellipse');
            shine.setAttribute('cx', x - 1.3); shine.setAttribute('cy', y + 6); shine.setAttribute('rx', 1.1); shine.setAttribute('ry', 2); shine.setAttribute('fill', '#fff'); shine.setAttribute('opacity', '.55');
            g.appendChild(glow); g.appendChild(cap); g.appendChild(bulb); g.appendChild(shine);
            svg.appendChild(g);
        }
        lightsBox.innerHTML = ''; lightsBox.appendChild(svg);
    }
    buildLights();
    var rt = null; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildLights, 150); });

    /* ── 4a. Hat on the logo ── */
    var logo = header && header.querySelector('h2');
    if (logo) {
        logo.classList.add('xmas-logo');
        var hat = document.createElement('span'); hat.className = 'xmas-hat'; hat.setAttribute('aria-hidden', 'true');
        hat.innerHTML = '<svg viewBox="0 0 34 30" width="34" height="30" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M5 22 C7 12 14 3 25 4 C29 4 31 8 30 12 C27 9 24 10 24 14 L27 22 Z" fill="#d32f2f"/>' +
            '<path d="M5 22 C7 12 14 3 25 4 C21 7 17 13 15 22 Z" fill="#b71c1c" opacity=".55"/>' +
            '<rect x="2" y="20" width="28" height="7" rx="3.5" fill="#f4f8ff"/>' +
            '<circle cx="30" cy="13" r="3.6" fill="#f4f8ff"/></svg>';
        logo.appendChild(hat);
    }

    /* ── 4b. Footer greeting (follows the page language) ── */
    var foot = document.querySelector('footer'), greet = null, lastLang = null;
    if (foot) { greet = document.createElement('span'); greet.className = 'xmas-greet'; foot.appendChild(greet); }
    var btnEl = document.getElementById('xmasToggle');
    function syncLang() {
        var l = lang(); if (l === lastLang) return; lastLang = l;
        if (greet) greet.textContent = ' • ❄ ' + (GREET[l] || GREET.en) + ' ❄';
        if (btnEl) { btnEl.title = SNOW_TIP[l] || SNOW_TIP.en; btnEl.setAttribute('aria-label', btnEl.title); }
    }
    syncLang(); setInterval(syncLang, 1000);
})();
