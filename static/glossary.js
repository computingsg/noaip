/* SG NOAI Prep: interactive visual glossary (no libraries).
   Needs window.GLOSSARY from glossary-data.js and an element with id="glossary-app". */
(function () {
    'use strict';

    var root = document.getElementById('glossary-app');
    var DATA = (window.GLOSSARY || []).slice();
    if (!root || !DATA.length) return;

    var AREAS = [
        { key: 'all', name: 'All' },
        { key: 'math', name: 'Mathematics' },
        { key: 'prog', name: 'Computing' },
        { key: 'ai', name: 'AI-ML-DL' },
        { key: 'ps', name: 'Problem Solving' }
    ];
    var AREA_NAME = {};
    AREAS.forEach(function (a) { AREA_NAME[a.key] = a.name; });
    // cards shown before "Show all"; the glossary page shows every card (data-first="0")
    var FIRST = parseInt(root.getAttribute('data-first') || '0', 10) || DATA.length;
    var IMG = root.getAttribute('data-img') || 'static/glossary/';
    var BASE = root.getAttribute('data-base') || '';

    DATA.sort(function (a, b) { return a.t.toLowerCase() < b.t.toLowerCase() ? -1 : 1; });
    var byId = {};
    DATA.forEach(function (e) {
        byId[e.id] = e;
        e.text = (e.t + ' ' + strip(e.d) + ' ' + strip(e.m) + ' ' + strip((e.x || []).join(' ')) + ' ' + e.gn).toLowerCase();
    });

    var state = { q: '', area: 'all', all: false };
    var shown = [];                      // the terms that match the search and filter, in order
    var current = null;                  // the term open in the dialog
    var quiz = null;                     // { right, asked, answer, done }

    function strip(html) { return html.replace(/<[^>]+>/g, ''); }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function el(tag, cls, html) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (html != null) n.innerHTML = html;
        return n;
    }
    function pic(e, cls) {
        return '<img class="' + cls + '" src="' + IMG + e.id + '.webp" alt="" width="480" height="480" loading="lazy" decoding="async">';
    }

    /* ---------- page furniture ---------- */
    root.innerHTML =
        '<div class="gl-tools">' +
            '<label class="gl-search"><i class="fas fa-magnifying-glass" aria-hidden="true"></i>' +
                '<span class="gl-sr">Search the glossary</span>' +
                '<input type="search" id="gl-q" placeholder="Search ' + DATA.length + ' terms, for example gradient" autocomplete="off" spellcheck="false">' +
            '</label>' +
            '<button type="button" class="gl-quizbtn" id="gl-quiz"><i class="fas fa-bolt" aria-hidden="true"></i> Test yourself</button>' +
        '</div>' +
        '<div class="gl-chips" role="group" aria-label="Filter by area"></div>' +
        '<p class="gl-status" id="gl-status" aria-live="polite"></p>' +
        '<div class="gl-grid" id="gl-grid"></div>' +
        '<div class="gl-more"><button type="button" id="gl-more"></button></div>' +
        '<dialog class="gl-dialog" id="gl-dialog" aria-labelledby="gl-title"><div class="gl-dialog-in" id="gl-dialog-in"></div></dialog>';

    var input = root.querySelector('#gl-q');
    var chips = root.querySelector('.gl-chips');
    var status = root.querySelector('#gl-status');
    var grid = root.querySelector('#gl-grid');
    var more = root.querySelector('#gl-more');
    var dialog = root.querySelector('#gl-dialog');
    var body = root.querySelector('#gl-dialog-in');

    AREAS.forEach(function (a) {
        var n = a.key === 'all' ? DATA.length : DATA.filter(function (e) { return e.a === a.key; }).length;
        var b = el('button', 'gl-chip gl-' + a.key, esc(a.name) + ' <span>' + n + '</span>');
        b.type = 'button';
        b.setAttribute('data-area', a.key);
        b.setAttribute('aria-pressed', a.key === 'all' ? 'true' : 'false');
        chips.appendChild(b);
    });

    /* ---------- the card grid ---------- */
    function matches() {
        var q = state.q.trim().toLowerCase();
        var list = DATA.filter(function (e) {
            return (state.area === 'all' || e.a === state.area) && (!q || e.text.indexOf(q) >= 0);
        });
        if (q) {
            // best matches first: the term starts with the search, then the term contains it, then the rest
            var rank = function (e) {
                var t = e.t.toLowerCase();
                return t.indexOf(q) === 0 ? 0 : (t.indexOf(q) > 0 ? 1 : 2);
            };
            list.sort(function (a, b) { return rank(a) - rank(b) || (a.t.toLowerCase() < b.t.toLowerCase() ? -1 : 1); });
        }
        return list;
    }

    function render() {
        shown = matches();
        var limit = (state.all || state.q.trim()) ? shown.length : Math.min(FIRST, shown.length);
        grid.innerHTML = '';
        shown.slice(0, limit).forEach(function (e) {
            var b = el('button', 'gl-card gl-' + e.a,
                pic(e, 'gl-card-img') +
                '<span class="gl-card-body"><span class="gl-card-term">' + esc(e.t) + '</span>' +
                '<span class="gl-card-hint"><i class="fas fa-hand-pointer" aria-hidden="true"></i> Reveal</span></span>');
            b.type = 'button';
            b.setAttribute('data-id', e.id);
            grid.appendChild(b);
        });
        if (!shown.length) {
            status.textContent = 'No terms match "' + state.q.trim() + '". Try a shorter word, or choose All.';
        } else if (limit < shown.length) {
            status.textContent = 'Showing ' + limit + ' of ' + shown.length + ' terms, A to Z. Select a card to reveal its meaning.';
        } else {
            status.textContent = shown.length + (shown.length === 1 ? ' term' : ' terms') + (state.q.trim() ? '' : ', A to Z') + '. Select a card to reveal its meaning.';
        }
        var canToggle = !state.q.trim() && shown.length > FIRST;
        more.parentNode.hidden = !canToggle;
        more.innerHTML = state.all
            ? '<i class="fas fa-chevron-up" aria-hidden="true"></i> Show fewer'
            : '<i class="fas fa-chevron-down" aria-hidden="true"></i> Show all ' + shown.length + ' terms';
    }

    input.addEventListener('input', function () { state.q = input.value; render(); });
    chips.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-area]');
        if (!b) return;
        state.area = b.getAttribute('data-area');
        state.all = false;
        chips.querySelectorAll('[data-area]').forEach(function (c) {
            c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
        });
        render();
    });
    more.addEventListener('click', function () {
        state.all = !state.all;
        render();
        if (!state.all) root.scrollIntoView({ block: 'start' });
    });
    grid.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-id]');
        if (b) openTerm(byId[b.getAttribute('data-id')]);
    });

    /* ---------- the term dialog ---------- */
    function setHash(id) {
        try { history.replaceState(null, '', id ? '#term-' + id : location.pathname + location.search); } catch (e) {}
    }
    function show() {
        if (dialog.open) return;
        if (dialog.showModal) dialog.showModal();
        else dialog.setAttribute('open', '');
    }
    function closeBtn() {
        return '<button type="button" class="gl-close" data-act="close" aria-label="Close"><i class="fas fa-xmark" aria-hidden="true"></i></button>';
    }

    // one or two examples that show the term being applied
    function examples(e) {
        if (!e.x || !e.x.length) return '';
        return '<div class="gl-ex"><span class="gl-ex-h"><i class="fas fa-lightbulb" aria-hidden="true"></i> ' +
            (e.x.length > 1 ? 'Examples' : 'Example') + '</span><ul>' +
            e.x.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    }

    function openTerm(e) {
        if (!e) return;
        quiz = null;
        current = e;
        var list = shown.indexOf(e) >= 0 ? shown : DATA;
        var i = list.indexOf(e);
        var related = DATA.filter(function (o) { return o.g === e.g && o !== e; }).slice(0, 40);
        // up to six neighbours from the same guide, starting after this term so the picks vary
        var start = related.findIndex(function (o) { return o.t.toLowerCase() > e.t.toLowerCase(); });
        if (start < 0) start = 0;
        var picks = related.slice(start, start + 6);
        if (picks.length < 6) picks = picks.concat(related.slice(0, Math.min(6 - picks.length, start)));
        body.className = 'gl-dialog-in gl-' + e.a;
        body.innerHTML = closeBtn() + '<div class="gl-body">' +
            '<div class="gl-term">' +
                '<div class="gl-term-pic">' + pic(e, 'gl-term-img') + '</div>' +
                '<div class="gl-term-text">' +
                    '<span class="gl-tag">' + esc(AREA_NAME[e.a]) + ' &middot; ' + esc(e.gn) + '</span>' +
                    '<h3 id="gl-title">' + esc(e.t) + '</h3>' +
                    '<p class="gl-def">' + e.d + '</p>' +
                    '<p class="gl-expl">' + e.m + '</p>' +
                    examples(e) +
                    '<a class="gl-guide" href="' + BASE + e.g + '"><i class="fas fa-book-open" aria-hidden="true"></i> Study it in the ' + esc(e.gn) + ' guide</a>' +
                '</div>' +
            '</div>' +
            (picks.length ? '<div class="gl-related"><span>Also in this guide</span>' +
                picks.map(function (o) { return '<button type="button" data-goto="' + o.id + '">' + esc(o.t) + '</button>'; }).join('') +
            '</div>' : '') +
            '</div>' +
            '<div class="gl-nav">' +
                '<button type="button" data-act="prev"' + (i <= 0 ? ' disabled' : '') + '><i class="fas fa-arrow-left" aria-hidden="true"></i> Previous</button>' +
                '<span>' + (i + 1) + ' of ' + list.length + '</span>' +
                '<button type="button" data-act="next"' + (i >= list.length - 1 ? ' disabled' : '') + '>Next <i class="fas fa-arrow-right" aria-hidden="true"></i></button>' +
            '</div>';
        show();
        setHash(e.id);
    }

    function step(d) {
        if (!current || quiz) return;
        var list = shown.indexOf(current) >= 0 ? shown : DATA;
        var e = list[list.indexOf(current) + d];
        if (e) openTerm(e);
    }

    /* ---------- the quiz ---------- */
    function shuffle(a) {
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    }
    function startQuiz() {
        quiz = { right: 0, asked: 0, seen: {} };
        current = null;
        nextQuestion();
        show();
        setHash('');
    }
    function nextQuestion() {
        var pool = DATA.filter(function (e) { return (state.area === 'all' || e.a === state.area) && !e.nq; });
        var fresh = pool.filter(function (e) { return !quiz.seen[e.id]; });
        if (!fresh.length) { quiz.seen = {}; fresh = pool; }
        var e = fresh[Math.floor(Math.random() * fresh.length)];
        quiz.seen[e.id] = 1;
        quiz.answer = e;
        quiz.done = false;
        // wrong options come from the same study guide where possible, then the same area,
        // so that every option is a believable answer
        var same = shuffle(DATA.filter(function (o) { return o.g === e.g && o !== e; }));
        var near = shuffle(DATA.filter(function (o) { return o.a === e.a && o.g !== e.g; }));
        var others = same.concat(near).slice(0, 3);
        var options = shuffle([e].concat(others));
        body.className = 'gl-dialog-in gl-' + e.a + ' gl-quiz';
        body.innerHTML = closeBtn() + '<div class="gl-body">' +
            '<div class="gl-quiz-head"><span class="gl-tag"><i class="fas fa-bolt" aria-hidden="true"></i> Test yourself &middot; ' +
                esc(state.area === 'all' ? 'all areas' : AREA_NAME[state.area]) + '</span>' +
                '<span class="gl-score" id="gl-score">Score ' + quiz.right + ' of ' + quiz.asked + '</span></div>' +
            '<div class="gl-term">' +
                '<div class="gl-term-pic">' + pic(e, 'gl-term-img') + '</div>' +
                '<div class="gl-term-text">' +
                    '<h3 id="gl-title">Which term is this?</h3>' +
                    '<p class="gl-def">' + e.d + '</p>' +
                    '<div class="gl-options">' +
                        options.map(function (o) { return '<button type="button" data-pick="' + o.id + '">' + esc(o.t) + '</button>'; }).join('') +
                    '</div>' +
                    '<div class="gl-feedback" id="gl-feedback" aria-live="polite"></div>' +
                '</div>' +
            '</div>' +
            '</div>' +
            '<div class="gl-nav"><span></span><span></span>' +
                '<button type="button" data-act="quiz-next" id="gl-quiz-next" hidden>Next question <i class="fas fa-arrow-right" aria-hidden="true"></i></button>' +
            '</div>';
    }
    function pick(id) {
        if (!quiz || quiz.done) return;
        quiz.done = true;
        quiz.asked++;
        var ok = id === quiz.answer.id;
        if (ok) quiz.right++;
        body.querySelectorAll('[data-pick]').forEach(function (b) {
            b.disabled = true;
            if (b.getAttribute('data-pick') === quiz.answer.id) b.classList.add('right');
            else if (b.getAttribute('data-pick') === id) b.classList.add('wrong');
        });
        var f = body.querySelector('#gl-feedback');
        f.className = 'gl-feedback ' + (ok ? 'ok' : 'no');
        f.innerHTML = '<strong>' + (ok ? 'Correct.' : 'Not quite. It is ' + esc(quiz.answer.t) + '.') + '</strong> ' + quiz.answer.m;
        body.querySelector('#gl-score').textContent = 'Score ' + quiz.right + ' of ' + quiz.asked;
        var n = body.querySelector('#gl-quiz-next');
        n.hidden = false;
        n.focus();
        if (f.scrollIntoView) f.scrollIntoView({ block: 'nearest' });
    }

    root.querySelector('#gl-quiz').addEventListener('click', startQuiz);

    dialog.addEventListener('click', function (ev) {
        if (ev.target === dialog) { shut(); return; }              // a click on the backdrop
        var b = ev.target.closest('button');
        if (!b) return;
        var act = b.getAttribute('data-act');
        if (act === 'close') shut();
        else if (act === 'prev') step(-1);
        else if (act === 'next') step(1);
        else if (act === 'quiz-next') nextQuestion();
        else if (b.hasAttribute('data-goto')) openTerm(byId[b.getAttribute('data-goto')]);
        else if (b.hasAttribute('data-pick')) pick(b.getAttribute('data-pick'));
    });
    dialog.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowLeft') step(-1);
        else if (ev.key === 'ArrowRight') step(1);
    });
    // Tidy up after the pop-up closes. Called directly by the close button and the backdrop,
    // and by the close event when Esc is pressed, so it must be safe to run twice.
    function shut() {
        var id = current && current.id;
        current = null;
        quiz = null;
        if (dialog.open) dialog.close();
        if (/^#term-/.test(location.hash)) setHash('');
        var card = id && grid.querySelector('[data-id="' + id + '"]');
        if (card) card.focus();
    }
    dialog.addEventListener('close', function () {
        if (!dialog.open) shut();        // ignore a late event if the pop-up has been opened again
    });

    render();

    // a link such as index.html#term-gradient opens that term
    function fromHash() {
        var m = /^#term-([a-z0-9-]+)$/.exec(location.hash);
        if (m && byId[m[1]]) {
            root.scrollIntoView({ block: 'start' });
            openTerm(byId[m[1]]);
        }
    }
    window.addEventListener('hashchange', fromHash);
    fromHash();
})();
