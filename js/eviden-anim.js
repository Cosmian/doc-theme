/* Eviden scenario animations: one source, two outputs.
   - In-docs player: <div class="ev-anim" data-product="kms" data-video-base="videos/"></div>
   - MP4 frames: <div class="ev-anim" data-mode="video"> + EvidenAnim.renderVideoFrame(t)
   Scenario data comes from window.EVIDEN_ANIM (eviden-anim-scenarios.js).
   seek(t) is a pure function of t: the same t always draws the same frame.
   Icons: Lucide (ISC License) https://lucide.dev */
(function () {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';
    var ICONS = {
        user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
        users: '<path d="M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1"/><path d="M22 16v-1a3 3 0 0 0-3-3h-4"/><circle cx="16" cy="5" r="3"/><circle cx="8" cy="11" r="3"/>',
        terminal: '<path d="M12 19h8"/><path d="m4 17 6-6-6-6"/>',
        server: '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
        database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
        cpu: '<path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
        cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9"/>',
        app: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M14 4v4"/><path d="M18 4v4"/><path d="M2 8h20"/>',
        key: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
        lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
        doc: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
        cert: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76"/><path d="m16 9-5.5 5.5L8 12"/>',
        search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
        shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
        id: '<path d="M13 19a4 4 0 0 0-8 0"/><path d="M16 10h2"/><path d="M16 14h2"/><circle cx="9" cy="12" r="3"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
        box: '<path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"/><path d="M10 21.9V14L2.1 9.1"/><path d="m10 14 11.9-6.9"/><path d="M14 19.8v-8.1"/><path d="M18 17.5V9.4"/>',
        sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
        play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
        pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
        replay: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    };
    var COLS = [150, 395, 640, 885, 1130];
    var ROWS = [150, 310, 470];
    var BW = 200, BH = 100;
    var TONES = {
        plain:  { fill: '#FFFFFF', text: '#002D3C', stroke: '#C9D3D6' },
        secret: { fill: '#F14611', text: '#FFFFFF', stroke: '#F14611' },
        cipher: { fill: '#1F5866', text: '#CFE9EC', stroke: '#82C0C7' },
        ok:     { fill: '#1F7A3A', text: '#FFFFFF', stroke: '#1F7A3A' },
        deny:   { fill: '#A8322B', text: '#FFFFFF', stroke: '#A8322B' }
    };
    var STATES = {
        ok:   { fill: '#1F7A3A', stroke: '#1F7A3A', icon: 'check', color: '#FFFFFF' },
        deny: { fill: '#A8322B', stroke: '#A8322B', icon: 'x', color: '#FFFFFF' },
        lock: { fill: '#1F5866', stroke: '#82C0C7', icon: 'lock', color: '#CFE9EC' }
    };
    var ZONE_TONES = ['trusted', 'untrusted', 'tee'];
    var LINK_STYLES = ['plain', 'secure', 'cut'];
    var ACTIONS = ['show', 'hide', 'link', 'send', 'stream', 'badge', 'glow', 'state'];
    var FONT_HEAD = "'Montserrat', sans-serif";
    var FONT_BODY = "'Inter', sans-serif";

    // ---- small helpers ---------------------------------------------------
    function el(tag, attrs, parent) {
        var e = document.createElementNS(NS, tag);
        if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
    }
    function txt(parent, x, y, s, attrs) {
        var t = el('text', Object.assign({ x: x, y: y }, attrs), parent);
        t.textContent = s;
        return t;
    }
    function icon(parent, name, x, y, size, color, sw) {
        var g = el('g', {
            transform: 'translate(' + x + ',' + y + ') scale(' + size / 24 + ')',
            fill: 'none', stroke: color, 'stroke-width': sw || 2,
            'stroke-linecap': 'round', 'stroke-linejoin': 'round'
        }, parent);
        g.innerHTML = ICONS[name] || '';
        return g;
    }
    function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function ease(x) { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function easeOutBack(x) { x = clamp01(x); var c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
    function fmt(s) { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
    function cell(pos) { var m = /^c([1-5])r([1-3])$/.exec(pos); return { x: COLS[m[1] - 1], y: ROWS[m[2] - 1], c: +m[1], r: +m[2] }; }
    function opt(a) { var o = a[a.length - 1]; return (o && typeof o === 'object') ? o : {}; }
    function start(step, a) { return step.at + (opt(a).delay || 0); }
    // visibility (not display) so hidden text can still be measured
    function vis(e, op) {
        e.setAttribute('opacity', op <= 0 ? 0 : op >= 1 ? 1 : op.toFixed(3));
        if (op <= 0) e.setAttribute('visibility', 'hidden'); else e.removeAttribute('visibility');
    }
    // Point where the ray from c along d leaves a hw x hh half-size box.
    function edge(c, d, hw, hh) {
        var ax = Math.abs(d.x), ay = Math.abs(d.y);
        var s = Math.min(ax ? hw / ax : Infinity, ay ? hh / ay : Infinity);
        return { x: c.x + d.x * s, y: c.y + d.y * s };
    }
    function wrap(s, max) {
        if (s.length <= max) return [s];
        var w = s.split(' '), best = null;
        for (var i = 1; i < w.length; i++) {
            var a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
            var m = Math.max(a.length, b.length);
            if (a.length <= max && b.length <= max && (!best || m < best.m)) best = { m: m, l: [a, b] };
        }
        return best ? best.l : [s];
    }
    function actorIds(a) {
        switch (a[0]) {
            case 'show': case 'hide': return a.slice(1).filter(function (x) { return typeof x === 'string'; });
            case 'link': case 'send': case 'stream': return [a[1], a[2]];
            default: return [a[1]];
        }
    }

    // ---- pills (tokens, badges, link labels) ------------------------------
    function pill(parent, label, tone, iconName, size) {
        var T = TONES[tone] || TONES.plain;
        var h = size.h, g = el('g', null, parent);
        var rect = el('rect', { y: -h / 2, height: h, rx: h / 2, fill: T.fill, stroke: T.stroke, 'stroke-width': 1.5 }, g);
        if (!iconName && tone === 'cipher') iconName = 'lock';
        var ic = iconName ? icon(g, iconName, 0, -size.icon / 2, size.icon, T.text) : null;
        var t = txt(g, 0, size.font * 0.36, label, {
            'font-family': FONT_BODY, 'font-weight': size.weight, 'font-size': size.font, fill: T.text
        });
        var p = { g: g, rect: rect, icon: ic, text: t, h: h, size: size, w: label.length * size.font * 0.6 + 28 };
        layoutPill(p, p.w - 28 - (ic ? size.icon + 8 : 0));
        return p;
    }
    function layoutPill(p, tw) {
        var s = p.size, iw = p.icon ? s.icon + 8 : 0;
        p.w = tw + iw + 28;
        p.rect.setAttribute('x', -p.w / 2);
        p.rect.setAttribute('width', p.w);
        if (p.icon) p.icon.setAttribute('transform', 'translate(' + (-p.w / 2 + 14) + ',' + (-s.icon / 2) + ') scale(' + s.icon / 24 + ')');
        p.text.setAttribute('x', -p.w / 2 + 14 + iw);
    }
    var TOKEN = { h: 34, icon: 20, font: 16, weight: 600 };
    var BADGE = { h: 28, icon: 16, font: 14, weight: 600 };
    var LABEL = { h: 24, icon: 14, font: 13, weight: 500 };

    // ---- one scenario on one SVG -------------------------------------------
    function Scene(svg, product, data, sc) {
        var self = this;
        this.sc = sc; this.duration = sc.duration;
        var pills = [], fits = [];
        svg.textContent = '';
        el('rect', { width: 1280, height: 720, style: 'fill:var(--ev-bg)' }, svg);
        var L = {};
        ['zones', 'links', 'actors', 'marks', 'tokens', 'chrome'].forEach(function (n) { L[n] = el('g', { 'class': 'ev-l-' + n }, svg); });

        // Header: eyebrow + legend
        txt(L.chrome, 40, 44, (data.name + ' · ' + sc.title).toUpperCase(), {
            'font-family': FONT_BODY, 'font-weight': 600, 'font-size': 14, 'letter-spacing': '0.12em', style: 'fill:var(--ev-accent)'
        });
        var legend = el('g', null, L.chrome), legendItems = [];
        [['sw', 'secret', 'secret'], ['sw', 'cipher', 'encrypted'], ['st', 'ok', 'allowed'], ['st', 'deny', 'refused']].forEach(function (it) {
            var g = el('g', null, legend);
            if (it[0] === 'sw') el('rect', { x: 0, y: -12, width: 14, height: 14, rx: 3, fill: TONES[it[1]].fill, stroke: TONES[it[1]].stroke, 'stroke-width': 1.5 }, g);
            else { el('circle', { cx: 7, cy: -5, r: 8, fill: STATES[it[1]].fill }, g); icon(g, STATES[it[1]].icon, 1, -11, 12, '#FFFFFF', 3); }
            var t = txt(g, 22, 0, it[2], { 'font-family': FONT_BODY, 'font-size': 13, style: 'fill:var(--ev-muted)' });
            legendItems.push({ g: g, t: t });
        });
        function layoutLegend() {
            var x = 1240;
            for (var i = legendItems.length - 1; i >= 0; i--) {
                var it = legendItems[i];
                x -= 22 + (it.t.getComputedTextLength() || it.t.textContent.length * 7);
                it.g.setAttribute('transform', 'translate(' + x + ',44)');
                x -= 20;
            }
        }

        // Caption band
        el('rect', { y: 600, width: 1280, height: 120, style: 'fill:var(--ev-band)' }, L.chrome);
        var caps = sc.steps.map(function (st) {
            var lines = wrap(st.caption, 60), g = el('g', null, L.chrome);
            lines.forEach(function (ln, i) {
                txt(g, 640, (lines.length === 1 ? 668 : 652) + i * 34, ln, {
                    'text-anchor': 'middle', 'font-family': FONT_BODY, 'font-weight': 500, 'font-size': 26, style: 'fill:var(--ev-text)'
                });
            });
            return { at: st.at, g: g };
        });
        var dots = sc.steps.map(function (st, i) {
            return el('circle', { cx: 44 + i * 16, cy: 702, r: 4.5, 'stroke-width': 1.5 }, L.chrome);
        });

        // Actors
        var actors = {}, acts = [];
        sc.actors.forEach(function (a) {
            var c = cell(a.pos), g = el('g', null, L.actors);
            el('rect', { x: -BW / 2, y: -BH / 2, width: BW, height: BH, rx: 10, 'stroke-width': 1.5, style: 'fill:var(--ev-box);stroke:var(--ev-stroke)' }, g);
            var ig = icon(g, a.icon, -16, -BH / 2 + 14, 32, 'currentColor');
            ig.setAttribute('style', 'color:var(--ev-accent)');
            var lab = txt(g, 0, a.sub ? 18 : 26, a.label, {
                'text-anchor': 'middle', 'font-family': FONT_HEAD, 'font-weight': 600, 'font-size': 17, style: 'fill:var(--ev-text)'
            });
            fits.push({ t: lab, size: 17, max: BW - 16 });
            if (a.sub) {
                var sub = txt(g, 0, 36, a.sub, { 'text-anchor': 'middle', 'font-family': FONT_BODY, 'font-size': 13, style: 'fill:var(--ev-muted)' });
                fits.push({ t: sub, size: 13, max: BW - 12 });
            }
            actors[a.id] = { c: c, g: g, appear: Infinity, hides: [], badges: [], states: [] };
        });

        // Zones (need nesting to choose padding)
        var zones = (sc.zones || []).map(function (z) {
            var a = cell(z.from), b = cell(z.to);
            return { z: z, c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c), r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r) };
        });
        zones.forEach(function (Z) {
            var inner = zones.some(function (o) {
                return o !== Z && o.c1 <= Z.c1 && o.c2 >= Z.c2 && o.r1 <= Z.r1 && o.r2 >= Z.r2;
            });
            var side = inner ? 14 : 28, top = inner ? 32 : 40, bottom = inner ? 50 : 64;
            var x1 = COLS[Z.c1 - 1] - BW / 2 - side, x2 = COLS[Z.c2 - 1] + BW / 2 + side;
            var y1 = ROWS[Z.r1 - 1] - BH / 2 - top, y2 = ROWS[Z.r2 - 1] + BH / 2 + bottom;
            var tone = Z.z.tone, g = el('g', null, L.zones);
            var st = tone === 'tee' ? 'fill:rgba(241,70,17,.06);stroke:var(--ev-accent)'
                : 'fill:none;stroke:var(--ev-' + (tone === 'trusted' ? 'teal' : 'muted') + ')';
            el('rect', {
                x: x1, y: y1, width: x2 - x1, height: y2 - y1, rx: 14, 'stroke-width': tone === 'tee' ? 2 : 1.5,
                'stroke-dasharray': tone === 'tee' ? null : '7 6', style: st
            }, g);
            txt(g, x1 + 14, y1 + 19, Z.z.label.toUpperCase(), {
                'font-family': FONT_BODY, 'font-weight': 600, 'font-size': 13, 'letter-spacing': '0.12em',
                style: 'fill:var(--ev-' + (tone === 'tee' ? 'accent' : tone === 'trusted' ? 'teal' : 'muted') + ')'
            });
            Z.g = g; Z.at = Z.z.at || 0;
        });

        // Compile actions
        var links = {}, tokens = [], glows = [];
        sc.steps.forEach(function (step) {
            step.do.forEach(function (a) {
                var t0 = start(step, a), o = opt(a);
                actorIds(a).forEach(function (id) { if (a[0] !== 'hide' && actors[id]) actors[id].appear = Math.min(actors[id].appear, t0); });
                switch (a[0]) {
                    case 'hide': actorIds(a).forEach(function (id) { actors[id].hides.push(t0); }); break;
                    case 'link': {
                        var key = [a[1], a[2]].sort().join('|');
                        var lk = links[key] || (links[key] = { from: a[1], to: a[2], ev: [] });
                        lk.ev.push({ t: t0, style: o.style || 'plain', label: o.label });
                        break;
                    }
                    case 'send': case 'stream': {
                        var n = a[0] === 'stream' ? (o.count || 3) : 1;
                        for (var i = 0; i < n; i++) {
                            tokens.push({ from: a[1], to: a[2], t: t0 + i * (o.gap || 0.35), dur: o.dur || 1.4,
                                p: pill(L.tokens, o.label, o.tone || 'plain', o.icon, TOKEN) });
                        }
                        break;
                    }
                    case 'badge':
                        actors[a[1]].badges.push({ t: t0, p: pill(L.marks, a[2], a[3] || 'plain', null, BADGE) });
                        break;
                    case 'glow': {
                        var gr = el('rect', { rx: 16, fill: 'none', 'stroke-width': 3, style: 'stroke:var(--ev-accent)' }, L.marks);
                        glows.push({ id: a[1], t: t0, r: gr });
                        break;
                    }
                    case 'state': {
                        var sg = null, S = STATES[a[2]];
                        if (S) {
                            sg = el('g', null, L.marks);
                            el('circle', { r: 14, fill: S.fill, stroke: S.stroke, 'stroke-width': 1.5 }, sg);
                            icon(sg, S.icon, -8, -8, 16, S.color, 3);
                        }
                        actors[a[1]].states.push({ t: t0, g: sg });
                        break;
                    }
                }
            });
        });
        tokens.forEach(function (k) { pills.push(k.p); });
        Object.keys(actors).forEach(function (id) { actors[id].badges.forEach(function (b) { pills.push(b.p); }); });

        // Link geometry: one line (+ label or cross) per event, crossfaded.
        Object.keys(links).forEach(function (key) {
            var lk = links[key], A = actors[lk.from].c, B = actors[lk.to].c;
            var dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), d = { x: dx / len, y: dy / len };
            lk.p1 = edge(A, d, BW / 2 + 6, BH / 2 + 6);
            lk.p2 = edge(B, { x: -d.x, y: -d.y }, BW / 2 + 6, BH / 2 + 6);
            var mid = { x: (lk.p1.x + lk.p2.x) / 2, y: (lk.p1.y + lk.p2.y) / 2 }, label;
            lk.ev.forEach(function (ev) {
                if (ev.label != null) label = ev.label;
                var g = el('g', null, L.links);
                var stl = ev.style === 'secure' ? 'stroke:var(--ev-accent)' : ev.style === 'cut' ? 'stroke:#A8322B' : 'stroke:var(--ev-muted)';
                ev.line = el('line', {
                    x1: lk.p1.x, y1: lk.p1.y, x2: lk.p1.x, y2: lk.p1.y,
                    'stroke-width': ev.style === 'secure' ? 2.5 : ev.style === 'cut' ? 2 : 1.5,
                    'stroke-dasharray': ev.style === 'cut' ? '8 6' : null, style: stl
                }, g);
                ev.g = g;
                if (ev.style === 'cut') {
                    ev.mark = el('g', { transform: 'translate(' + mid.x + ',' + mid.y + ')' }, g);
                    el('circle', { r: 15, fill: '#A8322B' }, ev.mark);
                    icon(ev.mark, 'x', -9, -9, 18, '#FFFFFF', 3);
                } else if (label) {
                    var p = pill(g, label, 'plain', null, LABEL);
                    p.rect.setAttribute('style', 'fill:var(--ev-box);stroke:' + (ev.style === 'secure' ? 'var(--ev-accent)' : 'var(--ev-stroke)'));
                    p.text.setAttribute('style', 'fill:var(--ev-text)');
                    p.g.setAttribute('transform', 'translate(' + mid.x + ',' + mid.y + ')');
                    ev.mark = p.g; pills.push(p);
                }
            });
        });

        // Actors never referenced by a timed action stay hidden (validate reports them).
        var stepAt = sc.steps.map(function (s) { return s.at; });
        this.stepIndex = function (t) {
            var i = 0;
            while (i + 1 < stepAt.length && stepAt[i + 1] <= t + 1e-9) i++;
            return i;
        };

        // Text metrics depend on webfonts: re-run after EvidenAnim.ready.
        this.measure = function () {
            // Detached or hidden SVGs report 0: keep the estimate until a later measure().
            pills.forEach(function (p) { var w = p.text.getComputedTextLength(); if (w > 0) layoutPill(p, w); });
            fits.forEach(function (f) {
                f.t.setAttribute('font-size', f.size);
                var w = f.t.getComputedTextLength();
                if (w > f.max) f.t.setAttribute('font-size', (f.size * f.max / w).toFixed(2));
            });
            layoutLegend();
            self.measuredWithFonts = fontsDone && pills.every(function (p) { return p.text.getComputedTextLength() > 0; });
        };

        this.seek = function (t) {
            var si = this.stepIndex(t);
            zones.forEach(function (Z) { vis(Z.g, (t - Z.at) / 0.5); });
            // no caption fade: seeking to a step's start must show its caption
            caps.forEach(function (c, i) { vis(c.g, i === si ? 1 : 0); });
            dots.forEach(function (d, i) { d.setAttribute('style', i <= si ? 'fill:var(--ev-accent);stroke:var(--ev-accent)' : 'fill:none;stroke:var(--ev-muted)'); });

            Object.keys(actors).forEach(function (id) {
                var A = actors[id], k = clamp01((t - A.appear) / 0.5), op = k;
                A.hides.forEach(function (h) { op *= 1 - clamp01((t - h) / 0.4); });
                vis(A.g, op);
                A.g.setAttribute('transform', 'translate(' + A.c.x + ',' + A.c.y + ') scale(' + (0.9 + 0.1 * ease(k)) + ')');
                // badge: current one fades in, previous one fades out (0.3 s)
                var cur = -1;
                A.badges.forEach(function (b, i) { if (b.t <= t) cur = i; });
                A.badges.forEach(function (b, i) {
                    var o = 0;
                    if (i === cur) o = (t - b.t) / 0.3;
                    else if (i === cur - 1) o = 1 - (t - A.badges[cur].t) / 0.3;
                    vis(b.p.g, Math.min(o, op));
                    b.p.g.setAttribute('transform', 'translate(' + A.c.x + ',' + (A.c.y + BH / 2 + 14 + b.p.h / 2) + ')');
                });
                var cs = -1;
                A.states.forEach(function (s, i) { if (s.t <= t) cs = i; });
                A.states.forEach(function (s, i) {
                    if (!s.g) return;
                    var on = i === cs, sc2 = on ? easeOutBack((t - s.t) / 0.3) : 0;
                    vis(s.g, on ? Math.min(1, (t - s.t) / 0.15) * op : 0);
                    s.g.setAttribute('transform', 'translate(' + (A.c.x + BW / 2 - 4) + ',' + (A.c.y - BH / 2 + 4) + ') scale(' + Math.max(0.01, sc2) + ')');
                });
            });

            Object.keys(links).forEach(function (key) {
                var lk = links[key], ev = lk.ev;
                ev.forEach(function (e, i) {
                    var op;
                    if (t < e.t) op = 0;
                    else if (i === 0) op = 1;
                    else op = (t - e.t) / 0.4;
                    if (i + 1 < ev.length && t >= ev[i + 1].t) op = Math.min(op, 1 - (t - ev[i + 1].t) / 0.4);
                    vis(e.g, op);
                    var k = i === 0 ? ease((t - e.t) / 0.6) : 1;
                    e.line.setAttribute('x2', lk.p1.x + (lk.p2.x - lk.p1.x) * k);
                    e.line.setAttribute('y2', lk.p1.y + (lk.p2.y - lk.p1.y) * k);
                    if (e.mark) vis(e.mark, i === 0 ? (t - e.t - 0.4) / 0.2 : 1);
                });
            });

            glows.forEach(function (gw) {
                var p = (t - gw.t) / 1.2, A = actors[gw.id];
                if (p <= 0 || p >= 1) { vis(gw.r, 0); return; }
                var s = Math.sin(2 * Math.PI * p), grow = 4 + 10 * ((2 * p) % 1);
                vis(gw.r, s * s);
                gw.r.setAttribute('x', A.c.x - BW / 2 - grow); gw.r.setAttribute('y', A.c.y - BH / 2 - grow);
                gw.r.setAttribute('width', BW + 2 * grow); gw.r.setAttribute('height', BH + 2 * grow);
            });

            tokens.forEach(function (k) {
                var p = (t - k.t) / k.dur;
                if (p <= 0 || p >= 1) { vis(k.p.g, 0); return; }
                var A = actors[k.from].c, B = actors[k.to].c;
                var dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), d = { x: dx / len, y: dy / len }, nd = { x: -d.x, y: -d.y };
                var P0 = edge(A, d, BW / 2, BH / 2), P1 = edge(B, nd, BW / 2, BH / 2);
                var ew = BW / 2 + k.p.w / 2 + 4, eh = BH / 2 + k.p.h / 2 + 4;
                var E0 = edge(A, d, ew, eh), E1 = edge(B, nd, ew, eh);
                var tp = (P1.x - P0.x) * d.x + (P1.y - P0.y) * d.y, te = (E1.x - E0.x) * d.x + (E1.y - E0.y) * d.y;
                var al = te >= 80 ? 1 : tp <= 80 ? 0 : (tp - 80) / (tp - te);
                var S0 = { x: P0.x + (E0.x - P0.x) * al, y: P0.y + (E0.y - P0.y) * al };
                var S1 = { x: P1.x + (E1.x - P1.x) * al, y: P1.y + (E1.y - P1.y) * al };
                var e = ease(p), x = S0.x + (S1.x - S0.x) * e, y = S0.y + (S1.y - S0.y) * e;
                var el_ = t - k.t, left = k.t + k.dur - t;
                vis(k.p.g, Math.min(el_ / 0.15, left / 0.2));
                k.p.g.setAttribute('transform', 'translate(' + x.toFixed(2) + ',' + y.toFixed(2) + ')');
            });
            return si;
        };
        this.measure();
    }

    // ---- validation -------------------------------------------------------
    function validate(all) {
        var errs = [];
        Object.keys(all || {}).forEach(function (pid) {
            var P = all[pid], pre = pid + ': ';
            if (!P || !P.name) errs.push(pre + 'missing name');
            var scs = (P && P.scenarios) || [];
            if (scs.length < 3 || scs.length > 4) errs.push(pre + 'needs 3-4 scenarios, has ' + scs.length);
            var ids = {};
            scs.forEach(function (sc) {
                var sp = pre + sc.id + ': ';
                if (!/^[a-z0-9-]+$/.test(sc.id || '')) errs.push(sp + 'bad id');
                if (ids[sc.id]) errs.push(sp + 'duplicate id');
                ids[sc.id] = 1;
                if (!sc.title) errs.push(sp + 'missing title');
                if (!(sc.duration >= 12 && sc.duration <= 26)) errs.push(sp + 'duration must be 12-26 s');
                var steps = sc.steps || [];
                if (!steps.length) errs.push(sp + 'no steps');
                steps.forEach(function (st, i) {
                    if (i === 0 && st.at !== 0) errs.push(sp + 'first step must be at 0');
                    if (i > 0 && !(st.at > steps[i - 1].at)) errs.push(sp + 'step times must increase (' + st.at + ')');
                    if (!st.caption || st.caption.length > 95) errs.push(sp + 'caption missing or > 95 chars: ' + st.caption);
                });
                if (steps.length && steps[steps.length - 1].at > sc.duration - 3) errs.push(sp + 'last step must be <= duration - 3');
                var act = {}, pos = {}, used = {};
                (sc.actors || []).forEach(function (a) {
                    if (act[a.id]) errs.push(sp + 'duplicate actor ' + a.id);
                    act[a.id] = a;
                    if (!ICONS[a.icon]) errs.push(sp + a.id + ': unknown icon ' + a.icon);
                    if (!a.label || a.label.length > 24) errs.push(sp + a.id + ': label missing or > 24 chars');
                    if (a.sub && a.sub.length > 28) errs.push(sp + a.id + ': sub > 28 chars');
                    if (!/^c[1-5]r[1-3]$/.test(a.pos || '')) errs.push(sp + a.id + ': bad pos ' + a.pos);
                    else if (pos[a.pos]) errs.push(sp + a.id + ': pos ' + a.pos + ' already used');
                    pos[a.pos] = 1;
                });
                (sc.zones || []).forEach(function (z) {
                    if (ZONE_TONES.indexOf(z.tone) < 0) errs.push(sp + 'bad zone tone ' + z.tone);
                    if (!/^c[1-5]r[1-3]$/.test(z.from || '') || !/^c[1-5]r[1-3]$/.test(z.to || '')) errs.push(sp + 'bad zone range');
                });
                steps.forEach(function (st) {
                    (st.do || []).forEach(function (a) {
                        var o = opt(a), ap = sp + a[0] + ': ';
                        if (ACTIONS.indexOf(a[0]) < 0) { errs.push(ap + 'unknown action'); return; }
                        actorIds(a).forEach(function (id) {
                            if (!act[id]) errs.push(ap + 'unknown actor ' + id);
                            used[id] = 1;
                        });
                        if ((a[0] === 'send' || a[0] === 'stream')) {
                            if (a[1] === a[2]) errs.push(ap + 'from == to');
                            if (!o.label || o.label.length > 30) errs.push(ap + 'token label missing or > 30 chars');
                            if (o.tone && !TONES[o.tone]) errs.push(ap + 'bad tone ' + o.tone);
                            if (o.icon && !ICONS[o.icon]) errs.push(ap + 'bad icon ' + o.icon);
                        }
                        if (a[0] === 'link' && o.style && LINK_STYLES.indexOf(o.style) < 0) errs.push(ap + 'bad style ' + o.style);
                        if (a[0] === 'badge') {
                            if (!a[2] || a[2].length > 30) errs.push(ap + 'badge text missing or > 30 chars');
                            if (a[3] && !TONES[a[3]]) errs.push(ap + 'bad tone ' + a[3]);
                        }
                        if (a[0] === 'state' && a[2] !== null && !STATES[a[2]]) errs.push(ap + 'bad state ' + a[2]);
                    });
                });
                Object.keys(act).forEach(function (id) { if (!used[id]) errs.push(sp + 'actor ' + id + ' never used'); });
            });
        });
        return errs;
    }

    // ---- fonts ----------------------------------------------------------------
    var fontsDone = false;
    var ready = (document.fonts && document.fonts.load
        ? Promise.all(['600 17px Montserrat', '500 26px Inter', '600 16px Inter'].map(function (f) { return document.fonts.load(f); }))
        : Promise.resolve()
    ).catch(function () {}).finally(function () { fontsDone = true; });

    // ---- player -------------------------------------------------------------
    var uid = 0;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isPrint = /print\.html$/.test(location.pathname);
    var videoInst = null;

    function btn(cls, label, iconName, parent) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label);
        b.innerHTML = svgIcon(iconName);
        parent.appendChild(b);
        return b;
    }
    function svgIcon(name) {
        return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
    }

    function mount(root) {
        if (root.__evAnim) return root.__evAnim;
        var product = root.getAttribute('data-product'), data = (window.EVIDEN_ANIM || {})[product];
        if (!data) { console.warn('eviden-anim: unknown product', product); return null; }
        var one = {}; one[product] = data;
        validate(one).forEach(function (m) { console.error('eviden-anim: ' + m); });
        var video = root.getAttribute('data-mode') === 'video';
        var want = root.getAttribute('data-scenario');
        var idx = Math.max(0, data.scenarios.findIndex(function (s) { return s.id === want; }));
        var id = 'ev-anim-' + (++uid);
        var svg = el('svg', { viewBox: '0 0 1280 720', role: 'img', 'class': 'ev-anim__svg' });
        var inst = { root: root, data: data, product: product };
        root.__evAnim = inst;

        if (video) {
            root.appendChild(svg);
            svg.setAttribute('width', 1280); svg.setAttribute('height', 720);
            var scene = new Scene(svg, product, data, data.scenarios[idx]);
            var d = scene.duration, over = el('g', null, svg);
            var title = el('g', null, over);
            el('rect', { width: 1280, height: 720, style: 'fill:var(--ev-bg)' }, title);
            txt(title, 640, 290, data.name.toUpperCase(), { 'text-anchor': 'middle', 'font-family': FONT_BODY, 'font-weight': 600, 'font-size': 22, 'letter-spacing': '0.12em', style: 'fill:var(--ev-accent)' });
            txt(title, 640, 370, data.scenarios[idx].title, { 'text-anchor': 'middle', 'font-family': FONT_HEAD, 'font-weight': 600, 'font-size': 56, style: 'fill:var(--ev-text)' });
            txt(title, 640, 430, 'Eviden technical documentation', { 'text-anchor': 'middle', 'font-family': FONT_BODY, 'font-size': 20, style: 'fill:var(--ev-muted)' });
            var end = el('g', null, over);
            var dim = el('rect', { width: 1280, height: 720, style: 'fill:var(--ev-bg)' }, end);
            var endTxt = el('g', null, end);
            txt(endTxt, 640, 360, 'EVIDEN', { 'text-anchor': 'middle', 'font-family': FONT_HEAD, 'font-weight': 600, 'font-size': 64, 'letter-spacing': '0.25em', style: 'fill:var(--ev-text)' });
            txt(endTxt, 640, 420, data.name, { 'text-anchor': 'middle', 'font-family': FONT_BODY, 'font-weight': 600, 'font-size': 24, style: 'fill:var(--ev-accent)' });
            inst.scene = scene;
            inst.total = d + 4;
            inst.renderFrame = function (t) {
                if (!scene.measuredWithFonts) scene.measure();
                scene.seek(Math.min(Math.max(t - 2, 0), d));
                vis(title, t < 1.7 ? 1 : 1 - (t - 1.7) / 0.3);
                var e = (t - 2 - d) / 0.4;
                vis(end, e);
                dim.setAttribute('opacity', 0.65);
                vis(endTxt, (t - 2 - d - 0.2) / 0.4);
            };
            inst.renderFrame(0);
            videoInst = inst;
            return inst;
        }

        root.classList.add('ev-anim--player');
        var tabs = document.createElement('div');
        tabs.className = 'ev-anim__tabs'; tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', data.name + ' scenarios');
        var stage = document.createElement('div');
        stage.className = 'ev-anim__stage'; stage.id = id + '-stage';
        stage.setAttribute('role', 'tabpanel');
        stage.appendChild(svg);
        var big = btn('ev-anim__bigplay', 'Play', 'play', stage);
        var ctr = document.createElement('div'); ctr.className = 'ev-anim__controls';
        var playB = btn('ev-anim__play', 'Play', 'play', ctr);
        var replayB = btn('ev-anim__replay', 'Replay', 'replay', ctr);
        var range = document.createElement('input');
        range.type = 'range'; range.className = 'ev-anim__seek'; range.min = 0; range.step = 0.1;
        range.setAttribute('aria-label', 'Position');
        ctr.appendChild(range);
        var time = document.createElement('span'); time.className = 'ev-anim__time'; ctr.appendChild(time);
        var dl = document.createElement('a'); dl.className = 'ev-anim__dl'; dl.textContent = 'MP4';
        dl.setAttribute('download', ''); ctr.appendChild(dl);
        var live = document.createElement('div');
        live.className = 'visually-hidden'; live.setAttribute('aria-live', 'polite');
        root.appendChild(tabs); root.appendChild(stage); root.appendChild(ctr);

        var base = root.getAttribute('data-video-base');
        if (base == null) base = 'videos/';
        var tabBtns = [], lists = [];
        data.scenarios.forEach(function (sc, i) {
            var b = document.createElement('button');
            b.type = 'button'; b.setAttribute('role', 'tab'); b.id = id + '-tab-' + i;
            b.setAttribute('aria-controls', stage.id);
            b.appendChild(document.createTextNode(sc.title + ' '));
            var du = document.createElement('span'); du.className = 'ev-anim__dur'; du.textContent = fmt(sc.duration);
            b.appendChild(du);
            b.addEventListener('click', function () { select(i); play(0); });
            tabs.appendChild(b); tabBtns.push(b);
            var ol = document.createElement('ol');
            ol.className = 'ev-anim__steps'; ol.setAttribute('data-title', sc.title);
            sc.steps.forEach(function (st) {
                var li = document.createElement('li'), sb = document.createElement('button');
                sb.type = 'button'; sb.textContent = st.caption;
                sb.addEventListener('click', function () { if (idx !== i) select(i); pause(); seek(st.at); });
                li.appendChild(sb); ol.appendChild(li);
            });
            root.appendChild(ol); lists.push(ol);
        });
        root.appendChild(live);

        var scene2 = null, t = 0, playing = false, raf = 0, t0 = 0, n0 = 0, lastStep = -1, autoplayed = false;
        function select(i) {
            pause();
            idx = i;
            var sc = data.scenarios[i];
            scene2 = new Scene(svg, product, data, sc);
            if (fontsDone) scene2.measure();
            svg.setAttribute('aria-label', sc.title);
            stage.setAttribute('aria-labelledby', tabBtns[i].id);
            tabBtns.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
            lists.forEach(function (l, j) { l.classList.toggle('is-active', j === i); });
            range.max = sc.duration;
            dl.href = base + product + '-' + sc.id + '.mp4';
            lastStep = -1;
            seek(sc.duration, true);
            setBig('Play');
        }
        function seek(x, quiet) {
            var D = scene2.duration;
            t = Math.min(Math.max(x, 0), D);
            var si = scene2.seek(t);
            range.value = t;
            time.textContent = fmt(t) + ' / ' + fmt(D);
            lists[idx].querySelectorAll('li').forEach(function (li, j) {
                if (j === si) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
            });
            if (si !== lastStep) { lastStep = si; if (!quiet) live.textContent = scene2.sc.steps[si].caption; }
        }
        function setBig(label) {
            big.setAttribute('aria-label', label);
            big.innerHTML = svgIcon(label === 'Replay' ? 'replay' : 'play');
        }
        function frame(now) {
            var x = t0 + (now - n0) / 1000;
            if (x >= scene2.duration) { seek(scene2.duration); pause(); setBig('Replay'); return; }
            seek(x);
            raf = requestAnimationFrame(frame);
        }
        function play(from) {
            if (from != null) seek(from);
            if (t >= scene2.duration - 0.05) seek(0);
            playing = true; t0 = t; n0 = performance.now();
            root.classList.add('is-playing');
            playB.setAttribute('aria-label', 'Pause'); playB.innerHTML = svgIcon('pause');
            cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
        }
        function pause() {
            playing = false; cancelAnimationFrame(raf);
            root.classList.remove('is-playing');
            playB.setAttribute('aria-label', 'Play'); playB.innerHTML = svgIcon('play');
            setBig('Play');
        }
        function toggle() { if (playing) pause(); else play(); }
        playB.addEventListener('click', toggle);
        big.addEventListener('click', function () { play(); });
        replayB.addEventListener('click', function () { play(0); });
        range.addEventListener('input', function () { pause(); seek(+range.value); });
        tabs.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            var n = data.scenarios.length, j = (idx + (e.key === 'ArrowRight' ? 1 : n - 1)) % n;
            tabBtns[j].focus(); tabBtns[j].click();
        });
        // mdBook binds arrow keys to page navigation on document: keep them inside the player.
        root.addEventListener('keydown', function (e) {
            if (/^Arrow/.test(e.key)) e.stopPropagation();
            if (e.key === ' ' && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopPropagation(); toggle(); }
        });
        root.addEventListener('keyup', function (e) { if (e.key === ' ') e.preventDefault(); });

        select(idx);
        ready.then(function () { scene2.measure(); seek(t, true); });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (en.intersectionRatio >= 0.5 && !autoplayed && !reduceMotion && !isPrint) { autoplayed = true; play(0); }
                    else if (en.intersectionRatio < 0.2 && playing) pause();
                });
            }, { threshold: [0, 0.2, 0.5] }).observe(stage);
        }
        inst.select = select; inst.play = play; inst.pause = pause; inst.seek = seek;
        inst.time = function () { return t; };
        return inst;
    }

    function init() {
        document.querySelectorAll('span.ev-icon[data-icon]').forEach(function (s) {
            s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[s.getAttribute('data-icon')] || '') + '</svg>';
        });
        document.querySelectorAll('.ev-icon svg :is(path, circle, rect, line, polyline, ellipse)').forEach(function (el) {
            el.setAttribute('pathLength', '100');
        });
        document.querySelectorAll('.ev-anim').forEach(mount);
        landingEffects();
    }

    // Landing-page motion. Server-rendered text is the final state (print, no-JS, reduced motion).
    function landingEffects() {
        if (!window.matchMedia || reduceMotion || isPrint || matchMedia('print').matches ||
            document.querySelector('.ev-anim[data-mode="video"]')) return;

        if (matchMedia('(pointer: fine)').matches) {
            var pending = null;
            document.addEventListener('pointermove', function (e) {
                if (!pending) requestAnimationFrame(function () {
                    var c = pending.target.closest && pending.target.closest('.cards > a.card, .ev-feature, .ev-benefit, .ev-why > div, .ev-try > a');
                    if (c) {
                        var r = c.getBoundingClientRect();
                        c.style.setProperty('--ev-mx', (pending.clientX - r.left) + 'px');
                        c.style.setProperty('--ev-my', (pending.clientY - r.top) + 'px');
                    }
                    pending = null;
                });
                pending = e;
            }, { passive: true });
        }

        var counters = document.querySelectorAll('[data-ev-count]');
        function fmtCount(v) { return Math.round(v).toLocaleString('en-US'); }
        if (counters.length && 'IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (!en.isIntersecting) return;
                    io.unobserve(en.target);
                    var el = en.target, end = +el.dataset.evCount, t0 = performance.now();
                    (function step(now) {
                        var p = Math.min((now - t0) / 1400, 1);
                        el.textContent = fmtCount(end * (1 - Math.pow(1 - p, 3)));
                        if (p < 1) requestAnimationFrame(step);
                    })(t0);
                });
            }, { threshold: 0.5 });
            counters.forEach(function (el) { io.observe(el); });
            window.addEventListener('beforeprint', function () {
                counters.forEach(function (el) { el.textContent = fmtCount(+el.dataset.evCount); });
            });
        }
    }

    window.EvidenAnim = {
        icons: ICONS,
        ready: ready,
        mount: mount,
        validate: validate,
        videoDuration: function (product, id) {
            var P = (window.EVIDEN_ANIM || {})[product];
            var sc = P && P.scenarios.find(function (s) { return s.id === id; });
            return sc ? sc.duration + 4 : NaN;
        },
        renderVideoFrame: function (t) { if (videoInst) videoInst.renderFrame(t); }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
