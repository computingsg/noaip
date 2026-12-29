/* Timed mixed-topic mock assessment. Needs static/quiz-bank.js (window.QUIZ_BANK and window.QUIZ_TOPICS),
   a pool of Apply, Solve and Transfer questions only: recall (Learn) questions live in the topic quizzes.
   Three screens: set-up, the paper (no feedback until it is submitted) and the results.
   The paper in progress, the last result and a short history are kept on the device (localStorage). */
(function () {
    'use strict';
    var root = document.getElementById('mock-app');
    var BANK = window.QUIZ_BANK || [], TOPICS = window.QUIZ_TOPICS || [];
    if (!root || !BANK.length) return;

    var SECONDS_EACH = 36;    // the pace of 150 questions in 1.5 hours
    var PRESETS = [
        { n: 25, name: 'Sprint', icon: 'fa-bolt' },
        { n: 75, name: 'Half paper', icon: 'fa-hourglass-half' },
        { n: 150, name: 'Full paper', icon: 'fa-trophy' }
    ];
    var LEVELS = { 1: 'Learn', 2: 'Apply', 3: 'Solve', 4: 'Transfer' };
    var AREA_CLASS = { 'mathematics': 'math', 'programming': 'prog', 'ai-ml-dl': 'ai', 'problem-solving': 'ps' };
    var K_NOW = 'noaip:mock:current', K_LAST = 'noaip:mock:last', K_HIST = 'noaip:mock:history';

    var byId = {}, topicOf = {}, AREAS = [];
    BANK.forEach(function (q) { byId[q.id] = q; });
    TOPICS.forEach(function (t) {
        topicOf[t.t] = t;
        if (!AREAS.some(function (a) { return a.a === t.a; })) AREAS.push({ a: t.a, an: t.an });
    });

    /* ---------- small helpers ---------- */
    function read(key) {
        try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
    }
    function write(key, value) {
        try {
            if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) { return false; }
    }
    // Whether this browser lets the page store anything at all (private windows and strict settings may not).
    function canStore() {
        try {
            localStorage.setItem('noaip:test', '1');
            localStorage.removeItem('noaip:test');
            return true;
        } catch (e) { return false; }
    }
    function shuffle(list) {
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
        return a;
    }
    function clock(seconds) {
        seconds = Math.max(0, Math.ceil(seconds));
        var m = Math.floor(seconds / 60), s = seconds % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    function minutesText(seconds) {
        var m = Math.round(seconds / 60);
        return m + (m === 1 ? ' minute' : ' minutes');
    }
    function pct(right, total) { return total ? Math.round(100 * right / total) : 0; }
    function highlight(el) { if (window.PyHighlight) window.PyHighlight.all(el); }
    function toTop() {
        var y = root.getBoundingClientRect().top + window.scrollY - barOffset() - 12;
        window.scrollTo({ top: Math.max(0, y) });
    }
    function barOffset() {
        var bar = document.querySelector('.sitebar');
        return bar ? bar.offsetHeight : 0;
    }
    var live = document.createElement('div');
    live.className = 'sr-only';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    document.body.appendChild(live);
    function announce(text) {
        live.textContent = '';
        setTimeout(function () { live.textContent = text; }, 60);
    }

    /* ---------- choosing the questions ---------- */
    // Share `total` between the parts in proportion to their sizes (largest remainder), never above a part's size.
    function share(total, sizes, steady) {
        var sum = sizes.reduce(function (a, b) { return a + b; }, 0);
        total = Math.min(total, sum);
        var exact = sizes.map(function (s) { return total * s / sum; });
        var out = exact.map(Math.floor);
        var left = total - out.reduce(function (a, b) { return a + b; }, 0);
        var order = exact.map(function (e, i) { return i; });
        // ties are broken at random, or always the same way if steady
        order = (steady ? order : shuffle(order)).sort(function (x, y) {
            return (exact[y] - out[y]) - (exact[x] - out[x]);
        });
        for (var k = 0; left > 0 && k < order.length * 4; k++) {
            var i = order[k % order.length];
            if (out[i] < sizes[i]) { out[i]++; left--; }
        }
        return out;
    }
    // Share `total` as evenly as possible, never above a part's size. Which parts get the odd ones out is random.
    function evenly(total, sizes) {
        var out = sizes.map(function () { return 0; }), left = Math.min(total, sizes.reduce(function (a, b) { return a + b; }, 0));
        while (left > 0) {
            shuffle(sizes.map(function (s, i) { return i; })).forEach(function (i) {
                if (left > 0 && out[i] < sizes[i]) { out[i]++; left--; }
            });
        }
        return out;
    }
    // Mock-only questions are not in any topic quiz. Their IDs start with "m-".
    function usable(q, only) { return !only || q.id.indexOf('m-') === 0; }
    // How many questions of each level (1 to 4) a paper gets: in proportion to the questions available.
    function mix(n, areas, only) {
        return share(n, [1, 2, 3, 4].map(function (l) {
            return BANK.filter(function (q) { return q.l === l && areas.indexOf(topicOf[q.t].a) >= 0 && usable(q, only); }).length;
        }), true);
    }
    // Swap levels inside topics until the whole paper has the planned mix. Topic totals never change.
    function balance(table, sizes, target) {
        var total = function (j) { return table.reduce(function (a, row) { return a + row[j]; }, 0); };
        for (var guard = 0; guard < 400; guard++) {
            var over = [], under = [];
            target.forEach(function (want, j) {
                var d = total(j) - want;
                if (d > 0) over.push(j);
                if (d < 0) under.push(j);
            });
            if (!over.length) return;
            var from = over[0], to = under[0];
            var rows = shuffle(table.map(function (r, i) { return i; })).filter(function (i) { return table[i][from] > 0 && table[i][to] < sizes[i][to]; });
            if (!rows.length) return;
            // take from the topic that has the fewest of the level we need, so the levels stay spread out
            rows.sort(function (a, b) { return (table[a][to] - table[a][from]) - (table[b][to] - table[b][from]); });
            table[rows[0]][from]--;
            table[rows[0]][to]++;
        }
    }
    function pick(n, areas, fresh) {
        var topics = TOPICS.filter(function (t) { return areas.indexOf(t.a) >= 0; });
        var pools = topics.map(function (t) { return BANK.filter(function (q) { return q.t === t.t && usable(q, fresh); }); });
        var perTopic = evenly(n, pools.map(function (p) { return p.length; }));
        var chosen = [];
        var lists = pools.map(function (pool) {
            return [1, 2, 3, 4].map(function (l) { return shuffle(pool.filter(function (q) { return q.l === l; })); });
        });
        var sizes = lists.map(function (levels) { return levels.map(function (l) { return l.length; }); });
        var table = sizes.map(function (s, i) { return share(perTopic[i], s); });
        balance(table, sizes, mix(n, areas, fresh));
        lists.forEach(function (levels, i) {
            levels.forEach(function (list, j) { chosen = chosen.concat(list.slice(0, table[i][j])); });
        });
        return shuffle(chosen).map(function (q) { return { id: q.id, order: shuffle([0, 1, 2, 3].slice(0, q.o.length)) }; });
    }
    function available(areas, fresh) {
        return BANK.filter(function (q) { return areas.indexOf(topicOf[q.t].a) >= 0 && usable(q, fresh); }).length;
    }

    /* ================= set-up ================= */
    var timer = null;
    function stopTimer() { clearInterval(timer); timer = null; }

    function setup() {
        stopTimer();
        var now = current(), hist = read(K_HIST) || [], last = read(K_LAST);
        var html = '';
        if (now) {
            var done = Object.keys(now.answers).length;
            var left = now.deadline ? (now.deadline - Date.now()) / 1000 : null;
            html += '<div class="mk-resume"><div><strong>You have a mock in progress.</strong> ' + done + ' of ' + now.items.length + ' answered' +
                (left !== null ? (left > 0 ? ', ' + clock(left) + ' left. The clock is still running.' : '. The time has run out.') : ', untimed.') + '</div>' +
                '<div class="mk-resume-btns"><button type="button" class="mk-btn primary" data-act="resume">' + (left !== null && left <= 0 ? 'See my result' : 'Resume') + '</button>' +
                '<button type="button" class="mk-btn" data-act="discard">Discard it</button></div></div>';
        }
        html += '<div class="mk-card"><h2><span class="mk-step">1</span>Choose a length</h2><div class="mk-presets" role="radiogroup" aria-label="Length">' +
            PRESETS.map(function (p, i) {
                return '<label class="mk-preset"><input type="radio" name="mk-n" value="' + p.n + '"' + (i === 0 ? ' checked' : '') + '>' +
                    '<span><i class="fas ' + p.icon + '" aria-hidden="true"></i><strong>' + p.name + '</strong>' +
                    '<em>' + p.n + ' questions</em><small>' + minutesText(p.n * SECONDS_EACH) + '</small></span></label>';
            }).join('') + '</div>' +
            '<p class="mk-note">Every length runs at the same pace: 36 seconds a question, which is 150 questions in 1.5 hours.</p></div>';
        html += '<div class="mk-card"><h2><span class="mk-step">2</span>Choose the areas</h2><div class="mk-areas">' +
            AREAS.map(function (a) {
                return '<label class="mk-area ' + AREA_CLASS[a.a] + '"><input type="checkbox" name="mk-area" value="' + a.a + '" checked><span>' + a.an +
                    '<small data-count="' + a.a + '"></small></span></label>';
            }).join('') + '</div>' +
            '<p class="mk-note">Questions are split evenly between the topics in the areas you choose. NOAI has not published how many questions each topic gets, so the real paper may have a different mix.</p>' +
            '<label class="mk-timed"><input type="checkbox" id="mk-fresh"><span>Mock-only questions. These ' + available(AREAS.map(function (a) { return a.a; }), true) + ' are not in the topic quizzes. Mocks without this box ticked can use them too, so some may come up again if you take more than one mock.</span></label>' +
            '<label class="mk-timed"><input type="checkbox" id="mk-timed" checked><span>Run the clock. Untick to practise without a time limit.</span></label></div>';
        html += '<div class="mk-go"><p id="mk-summary" role="status"></p><button type="button" class="mk-btn primary big" data-act="start"><i class="fas fa-play" aria-hidden="true"></i> Start the mock</button></div>';
        html += '<ul class="mk-rules"><li><i class="fas fa-eye-slash" aria-hidden="true"></i>No answers or explanations until you submit.</li>' +
            '<li><i class="fas fa-flag" aria-hidden="true"></i>Flag a question to come back to it.</li>' +
            (canStore() ? '<li><i class="fas fa-floppy-disk" aria-hidden="true"></i>Your paper is saved on this device, so a refresh will not lose it.</li></ul>'
                : '<li class="mk-warn"><i class="fas fa-triangle-exclamation" aria-hidden="true"></i>This browser is not letting the page save. Keep the page open until you finish: a refresh will lose your paper.</li></ul>');
        if (last || hist.length) {
            html += '<div class="mk-card"><h2>Your past mocks</h2>' +
                (last ? '<p><button type="button" class="mk-btn" data-act="last"><i class="fas fa-list-check" aria-hidden="true"></i> Open my last result and review</button></p>' : '') +
                (hist.length ? '<div class="table-wrap"><table class="mk-hist"><thead><tr><th>Date</th><th>Score</th><th>Questions</th><th>Time used</th></tr></thead><tbody>' +
                    hist.slice(0, 8).map(function (h) {
                        return '<tr><td>' + new Date(h.at).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }) + '</td><td><strong>' + pct(h.right, h.n) + '%</strong> (' + h.right + ' of ' + h.n + ')</td><td>' + h.n + '</td><td>' + clock(h.used) + (h.timed ? '' : ' (untimed)') + '</td></tr>';
                    }).join('') + '</tbody></table></div>' : '') + '</div>';
        }
        root.innerHTML = html;

        var describe = function () {
            var n = Number(root.querySelector('input[name="mk-n"]:checked').value);
            var fresh = root.querySelector('#mk-fresh').checked;
            var areas = chosenAreas(), have = available(areas, fresh), msg = '';
            root.querySelectorAll('[data-count]').forEach(function (el) {
                el.textContent = available([el.getAttribute('data-count')], fresh) + (fresh ? ' mock-only' : '') + ' questions';
            });
            var go = root.querySelector('[data-act="start"]');
            go.disabled = !areas.length;
            if (!areas.length) msg = 'Choose at least one area.';
            else {
                var real = Math.min(n, have);
                msg = '<strong>' + real + (fresh ? ' mock-only' : '') + ' questions</strong> from ' + (areas.length === AREAS.length ? 'all 16 topics' : areas.length + (areas.length === 1 ? ' area' : ' areas')) +
                    (root.querySelector('#mk-timed').checked ? ' in <strong>' + minutesText(real * SECONDS_EACH) + '</strong>.' : ', untimed.') +
                    (real < n ? ' Only ' + have + (fresh ? ' mock-only' : '') + ' questions are available for ' + (areas.length === 1 ? 'this area' : 'these areas') + '.' : '') +
                    ' The mix is ' + mix(real, areas, fresh).map(function (c, j) { return c ? c + ' ' + ['Learn', 'Apply', 'Solve', 'Transfer'][j] : ''; }).filter(Boolean).join(', ') + '.';
            }
            root.querySelector('#mk-summary').innerHTML = msg;
        };
        root.querySelectorAll('input').forEach(function (el) { el.addEventListener('change', describe); });
        describe();
    }
    function chosenAreas() {
        return Array.prototype.map.call(root.querySelectorAll('input[name="mk-area"]:checked'), function (el) { return el.value; });
    }

    // the saved paper, if it is still usable
    function current() {
        var s = read(K_NOW);
        if (!s || s.v !== 1 || !s.items || !s.items.length) return null;
        if (!s.items.every(function (it) { return byId[it.id]; })) { write(K_NOW, null); return null; }
        return s;
    }

    /* ================= the paper ================= */
    var S = null;    // the paper being sat
    var saved = true;    // whether the last save of the paper worked
    var unsaved = null;    // a result that could not be saved

    function save() {
        var ok = write(K_NOW, S);
        if (!ok && saved) announce('Your paper is not being saved. Keep this page open.');
        saved = ok;
        var box = root.querySelector('#mk-nosave');
        if (box) box.hidden = ok;
    }
    // ask before leaving when leaving would lose work
    window.addEventListener('beforeunload', function (e) {
        if ((S && !saved) || (unsaved && root._result === unsaved)) { e.preventDefault(); e.returnValue = ''; }
    });

    function start(items, timed) {
        S = { v: 1, started: Date.now(), timed: timed, seconds: items.length * SECONDS_EACH,
              deadline: timed ? Date.now() + items.length * SECONDS_EACH * 1000 : null,
              items: items, answers: {}, flags: {}, at: 0 };
        write(K_NOW, null);    // so that an older paper cannot come back if this one cannot be saved
        saved = true;
        root._result = null;
        paper();
    }

    function paper() {
        root.innerHTML =
            '<div class="mk-bar" id="mk-bar">' +
                '<div class="mk-clock" id="mk-clock" aria-hidden="true"></div>' +
                '<div class="mk-count" id="mk-count"></div>' +
                '<button type="button" class="mk-btn primary" data-act="submit"><i class="fas fa-paper-plane" aria-hidden="true"></i> Submit</button>' +
            '</div>' +
            '<p class="mk-nosave" id="mk-nosave" hidden><i class="fas fa-triangle-exclamation" aria-hidden="true"></i> <span><strong>Your paper is not being saved.</strong> Keep this page open until you submit: a refresh will lose your answers.</span></p>' +
            '<div class="mk-paper"><div id="mk-q"></div>' +
            '<details class="mk-nav" id="mk-nav"' + (window.innerWidth > 700 ? ' open' : '') + '><summary>Question list <span id="mk-navsum"></span></summary>' +
            '<div class="mk-grid" id="mk-grid"></div>' +
            '<p class="mk-key"><span class="k answered"></span>Answered <span class="k flagged"></span>Flagged <span class="k"></span>Not answered</p></details></div>';
        var bar = root.querySelector('#mk-bar');
        var place = function () { bar.style.top = barOffset() + 'px'; };
        place();
        window.addEventListener('resize', place);
        var grid = root.querySelector('#mk-grid');
        grid.innerHTML = S.items.map(function (it, i) {
            return '<button type="button" data-go="' + i + '">' + (i + 1) + '</button>';
        }).join('');
        stopTimer();
        var warned = {};
        var tick = function () {
            var el = root.querySelector('#mk-clock');
            if (!el) { stopTimer(); return; }
            if (!S.deadline) { el.innerHTML = '<i class="fas fa-infinity" aria-hidden="true"></i> Untimed'; return; }
            var left = (S.deadline - Date.now()) / 1000;
            el.innerHTML = '<i class="fas fa-stopwatch" aria-hidden="true"></i> ' + clock(left);
            el.className = 'mk-clock' + (left <= 60 ? ' red' : left <= 300 ? ' amber' : '');
            [300, 60].forEach(function (mark) {
                if (left <= mark && left > mark - 2 && !warned[mark]) { warned[mark] = true; announce(mark === 300 ? '5 minutes left.' : '1 minute left.'); }
            });
            if (left <= 0) finish(true);
        };
        tick();
        if (S) timer = setInterval(tick, 250);
        if (S) show(S.at || 0);
    }

    function show(i) {
        S.at = Math.max(0, Math.min(S.items.length - 1, i));
        save();
        var it = S.items[S.at], q = byId[it.id], n = S.items.length, chosen = S.answers[S.at];
        var box = root.querySelector('#mk-q');
        box.innerHTML =
            '<div class="question-container mk-question">' +
                '<div class="question-header"><div class="question-number">Question ' + (S.at + 1) + ' of ' + n + '</div>' +
                '<button type="button" class="mk-flag' + (S.flags[S.at] ? ' on' : '') + '" data-act="flag" aria-pressed="' + (S.flags[S.at] ? 'true' : 'false') + '"><i class="fas fa-flag" aria-hidden="true"></i> ' + (S.flags[S.at] ? 'Flagged' : 'Flag') + '</button></div>' +
                '<div class="question-text" id="mk-qtext">' + q.q + '</div>' +
                '<div class="options" role="group" aria-labelledby="mk-qtext">' +
                    it.order.map(function (o) {
                        return '<button type="button" class="option' + (chosen === o ? ' chosen' : '') + '" data-opt="' + o + '" aria-pressed="' + (chosen === o ? 'true' : 'false') + '">' + q.o[o] + '</button>';
                    }).join('') +
                '</div>' +
            '</div>' +
            '<div class="mk-step-btns">' +
                '<button type="button" class="mk-btn" data-act="prev"' + (S.at === 0 ? ' disabled' : '') + '><i class="fas fa-arrow-left" aria-hidden="true"></i> Previous</button>' +
                (S.at === n - 1
                    ? '<button type="button" class="mk-btn primary" data-act="submit">Submit <i class="fas fa-paper-plane" aria-hidden="true"></i></button>'
                    : '<button type="button" class="mk-btn primary" data-act="next">Next <i class="fas fa-arrow-right" aria-hidden="true"></i></button>') +
            '</div>';
        highlight(box);
        status();
    }

    function status() {
        var n = S.items.length, done = Object.keys(S.answers).length, flagged = Object.keys(S.flags).length;
        root.querySelector('#mk-count').innerHTML = '<strong>' + done + '</strong> of ' + n + ' answered';
        root.querySelector('#mk-navsum').textContent = '(' + (n - done) + ' left' + (flagged ? ', ' + flagged + ' flagged' : '') + ')';
        root.querySelectorAll('#mk-grid button').forEach(function (b, i) {
            b.className = (i in S.answers ? 'answered' : '') + (S.flags[i] ? ' flagged' : '') + (i === S.at ? ' here' : '');
            b.setAttribute('aria-label', 'Question ' + (i + 1) + (i in S.answers ? ', answered' : ', not answered') + (S.flags[i] ? ', flagged' : ''));
            if (i === S.at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
    }

    function finish(timeUp) {
        if (!S) return;
        stopTimer();
        var end = S.deadline ? Math.min(Date.now(), S.deadline) : Date.now();
        var R = { v: 1, at: Date.now(), timed: S.timed, seconds: S.seconds, used: Math.round((end - S.started) / 1000),
                  timeUp: !!timeUp, items: S.items, answers: S.answers, flags: S.flags };
        var right = 0;
        R.items.forEach(function (it, i) { if (R.answers[i] === byId[it.id].c) right++; });
        var hist = read(K_HIST) || [];
        hist.unshift({ at: R.at, n: R.items.length, right: right, used: R.used, timed: R.timed });
        write(K_NOW, null);
        unsaved = write(K_LAST, R) ? null : R;
        write(K_HIST, hist.slice(0, 10));
        S = null;
        results(R);
        toTop();
    }

    /* ================= results ================= */
    function tally(R, keyOf) {
        var groups = {};
        R.items.forEach(function (it, i) {
            var q = byId[it.id], k = keyOf(q);
            var g = groups[k] || (groups[k] = { right: 0, total: 0 });
            g.total++;
            if (R.answers[i] === q.c) g.right++;
        });
        return groups;
    }
    function barRow(label, g, cls) {
        var p = pct(g.right, g.total);
        return '<div class="mk-row ' + (cls || '') + '"><span class="mk-row-label">' + label + '</span>' +
            '<span class="mk-row-bar"><span style="width:' + p + '%"></span></span>' +
            '<span class="mk-row-num"><strong>' + p + '%</strong> ' + g.right + '/' + g.total + '</span></div>';
    }

    function results(R) {
        stopTimer();
        if (!R.items.every(function (it) { return byId[it.id]; })) { write(K_LAST, null); setup(); return; }
        var n = R.items.length, right = 0, blank = 0;
        R.items.forEach(function (it, i) {
            if (!(i in R.answers)) blank++; else if (R.answers[i] === byId[it.id].c) right++;
        });
        var wrong = n - right - blank, p = pct(right, n);
        var byArea = tally(R, function (q) { return topicOf[q.t].a; });
        var byLevel = tally(R, function (q) { return q.l; });
        var byTopic = tally(R, function (q) { return q.t; });
        var base = root.getAttribute('data-base') || '';

        var topicRows = TOPICS.filter(function (t) { return byTopic[t.t]; }).map(function (t) {
            return { t: t, g: byTopic[t.t], p: pct(byTopic[t.t].right, byTopic[t.t].total) };
        });
        var weak = topicRows.filter(function (r) { return r.p < 100; }).sort(function (a, b) { return a.p - b.p || b.g.total - a.g.total; }).slice(0, 3);

        var few = weak.some(function (r) { return r.g.total < 4; });
        var html = (unsaved === R ? '<p class="mk-nosave"><i class="fas fa-triangle-exclamation" aria-hidden="true"></i> <span><strong>This result could not be saved.</strong> Review it before you leave this page.</span></p>' : '') +
            '<div class="mk-score"><div class="mk-ring" style="--p:' + p + '"><span><strong>' + p + '%</strong><small>' + right + ' of ' + n + '</small></span></div>' +
            '<div><h2>' + (R.timeUp ? 'Time is up. ' : '') + (p >= 80 ? 'Excellent work.' : p >= 60 ? 'A solid paper.' : p >= 40 ? 'A good start.' : 'Keep going.') + '</h2>' +
            '<p class="mk-facts"><span><i class="fas fa-check" aria-hidden="true"></i> ' + right + ' correct</span><span><i class="fas fa-xmark" aria-hidden="true"></i> ' + wrong + ' incorrect</span>' +
            '<span><i class="fas fa-minus" aria-hidden="true"></i> ' + blank + ' unanswered</span><span><i class="fas fa-stopwatch" aria-hidden="true"></i> ' + clock(R.used) + (R.timed ? ' of ' + clock(R.seconds) : ' (untimed)') + '</span></p>' +
            (weak.length ? '<p class="mk-weak">Revise next: ' + weak.map(function (r) {
                return '<a href="' + base + r.t.a + '/' + r.t.t + '.html">' + r.t.n + ' (' + r.g.right + ' of ' + r.g.total + ')</a>';
            }).join(' ') + '</p>' + (few ? '<p class="mk-few">A few questions a topic is only a hint. A longer mock gives a fairer picture.</p>' : '') : '<p class="mk-weak">Full marks on every topic in this paper.</p>') +
            '<div class="mk-resume-btns"><button type="button" class="mk-btn primary" data-act="new"><i class="fas fa-rotate" aria-hidden="true"></i> New mock</button>' +
            (wrong + blank ? '<button type="button" class="mk-btn" data-act="missed"><i class="fas fa-rotate-left" aria-hidden="true"></i> Retry the ' + (wrong + blank) + ' I missed</button>' : '') + '</div></div></div>';

        html += '<div class="mk-breakdown"><div class="mk-card"><h2>By area</h2>' +
            AREAS.filter(function (a) { return byArea[a.a]; }).map(function (a) { return barRow(a.an, byArea[a.a], AREA_CLASS[a.a]); }).join('') + '</div>' +
            '<div class="mk-card"><h2>By level</h2>' +
            [1, 2, 3, 4].filter(function (l) { return byLevel[l]; }).map(function (l) { return barRow('Level ' + l + ' · ' + LEVELS[l], byLevel[l], 'lv' + l); }).join('') + '</div></div>';
        html += '<div class="mk-card"><h2>By topic</h2><div class="mk-topics">' + topicRows.map(function (r) {
            return barRow('<a href="' + base + r.t.a + '/' + r.t.t + '.html">' + r.t.n + '</a>', r.g, AREA_CLASS[r.t.a]);
        }).join('') + '</div></div>';

        html += '<div class="mk-card"><h2>Review your answers</h2><div class="mk-filter" role="group" aria-label="Show">' +
            [['all', 'All ' + n], ['wrong', 'Incorrect ' + wrong], ['blank', 'Unanswered ' + blank], ['flag', 'Flagged ' + Object.keys(R.flags).length]].map(function (f, i) {
                return '<button type="button" class="mk-chip' + (i === 0 ? ' on' : '') + '" data-filter="' + f[0] + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + f[1] + '</button>';
            }).join('') + '</div><div id="mk-review">' +
            R.items.map(function (it, i) {
                var q = byId[it.id], t = topicOf[q.t], mine = R.answers[i];
                var state = !(i in R.answers) ? 'blank' : mine === q.c ? 'right' : 'wrong';
                return '<div class="question-container mk-rev ' + state + '" data-state="' + state + '"' + (R.flags[i] ? ' data-flag="1"' : '') + '>' +
                    '<div class="question-header"><div class="question-number">Question ' + (i + 1) + '</div>' +
                    '<div class="mk-tags"><span class="mk-tag ' + AREA_CLASS[t.a] + '">' + t.n + '</span><span class="mk-tag lv' + q.l + '">' + LEVELS[q.l] + '</span>' +
                    '<span class="mk-tag res ' + state + '">' + (state === 'right' ? 'Correct' : state === 'wrong' ? 'Incorrect' : 'Unanswered') + '</span></div></div>' +
                    '<div class="question-text">' + q.q + '</div><div class="options">' +
                    it.order.map(function (o) {
                        var cls = o === q.c ? ' selected correct' : o === mine ? ' selected incorrect' : ' selected';
                        var note = o === q.c ? (o === mine ? 'your answer, correct' : 'correct answer') : o === mine ? 'your answer, incorrect' : '';
                        return '<div class="option' + cls + '">' + q.o[o] + (note ? '<span class="mk-optnote">' + (o === mine ? 'Your answer' : 'Correct answer') + '</span><span class="sr-only"> (' + note + ')</span>' : '') + '</div>';
                    }).join('') + '</div>' +
                    '<div class="explanation ' + (state === 'right' ? 'correct' : 'incorrect') + '" style="display:block">' + q.e + '</div></div>';
            }).join('') + '</div><p class="mk-empty" id="mk-empty" hidden>Nothing to show here.</p></div>';
        root.innerHTML = html;
        root._result = R;
        highlight(root);
    }

    /* ================= one click handler for every screen ================= */
    root.addEventListener('click', function (e) {
        var opt = e.target.closest('button[data-opt]');
        if (opt && S) {
            var o = Number(opt.getAttribute('data-opt'));
            if (S.answers[S.at] === o) delete S.answers[S.at]; else S.answers[S.at] = o;    // select again to clear
            save();
            root.querySelectorAll('#mk-q .option').forEach(function (b) {
                var on = S.answers[S.at] === Number(b.getAttribute('data-opt'));
                b.classList.toggle('chosen', on);
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            status();
            return;
        }
        var go = e.target.closest('button[data-go]');
        if (go && S) { show(Number(go.getAttribute('data-go'))); focusQuestion(); return; }
        var chip = e.target.closest('button[data-filter]');
        if (chip) {
            var f = chip.getAttribute('data-filter'), shown = 0;
            root.querySelectorAll('.mk-chip').forEach(function (c) {
                c.classList.toggle('on', c === chip);
                c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
            });
            root.querySelectorAll('.mk-rev').forEach(function (r) {
                var ok = f === 'all' || (f === 'flag' ? r.hasAttribute('data-flag') : r.getAttribute('data-state') === f);
                r.hidden = !ok;
                if (ok) shown++;
            });
            root.querySelector('#mk-empty').hidden = shown > 0;
            return;
        }
        var btn = e.target.closest('button[data-act]');
        if (!btn) return;
        var act = btn.getAttribute('data-act');
        if (act === 'start') {
            var n = Number(root.querySelector('input[name="mk-n"]:checked').value), areas = chosenAreas();
            if (!areas.length) return;
            if (current() && !window.confirm('Starting a new mock will discard the one in progress. Continue?')) return;
            start(pick(n, areas, root.querySelector('#mk-fresh').checked), root.querySelector('#mk-timed').checked);
            toTop();
            focusFirst();
        } else if (act === 'resume') {
            S = current();
            if (!S) { setup(); return; }
            if (S.deadline && S.deadline <= Date.now()) finish(true); else { paper(); toTop(); focusFirst(); }
        } else if (act === 'discard') {
            if (window.confirm('Discard the mock in progress? Your answers will be lost.')) { write(K_NOW, null); setup(); }
        } else if (act === 'last') {
            var last = read(K_LAST);
            if (last) { results(last); toTop(); }
        } else if (act === 'prev' && S) { show(S.at - 1); focusQuestion(); }
        else if (act === 'next' && S) { show(S.at + 1); focusQuestion(); }
        else if (act === 'flag' && S) {
            if (S.flags[S.at]) delete S.flags[S.at]; else S.flags[S.at] = true;
            show(S.at);
            var flag = root.querySelector('[data-act="flag"]');
            if (flag) flag.focus();
        } else if (act === 'submit' && S) {
            var open = S.items.length - Object.keys(S.answers).length;
            if (window.confirm(open ? 'You have ' + open + (open === 1 ? ' unanswered question' : ' unanswered questions') + '. Submit anyway?' : 'Submit your paper? You cannot change your answers afterwards.')) finish(false);
        } else if (act === 'new') { setup(); toTop(); }
        else if (act === 'missed') {
            var R = root._result;
            if (!R) return;
            var items = [];
            R.items.forEach(function (it, i) {
                if (R.answers[i] !== byId[it.id].c) items.push({ id: it.id, order: shuffle(it.order) });
            });
            if (items.length) { start(shuffle(items), R.timed); toTop(); focusFirst(); }
        }
    });
    function focusFirst() {
        var first = root.querySelector('#mk-q .option');
        if (first) first.focus({ preventScroll: true });
    }
    function focusQuestion() {
        var q = root.querySelector('#mk-q');
        if (!q) return;
        var top = q.getBoundingClientRect().top, bar = root.querySelector('#mk-bar');
        var clear = barOffset() + (bar ? bar.offsetHeight : 0) + 10;
        if (top < clear || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - clear });
        var first = q.querySelector('.option');
        if (first) first.focus({ preventScroll: true });
    }

    setup();
})();
