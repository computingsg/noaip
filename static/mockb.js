/* Round B mock assessment (mockb.html): 20 multiple-choice questions and 3 Python tasks on one clock.
   Needs static/mockb-data.js (window.MOCKB) and static/pylab.js (window.PyLab, which runs Python in the browser).
   Three screens: set-up, the paper (no feedback until it is submitted) and the results.
   The tasks are marked after the paper is submitted, by running each part's checks against the learner's code.
   The paper in progress, the last result and a short history are kept on the device (localStorage). */
(function () {
    'use strict';
    var root = document.getElementById('mockb-app');
    var D = window.MOCKB;
    if (!root || !D) return;

    var PAPERS = D.papers, SECONDS = D.minutes * 60;
    var K_NOW = 'noaip:mockb:current', K_LAST = 'noaip:mockb:last', K_HIST = 'noaip:mockb:history', K_PICK = 'noaip:mockb:paper';
    // The paper on screen. usePaper() sets all of these together.
    var P, MCQ, TASKS, ITEMS, S1_MAX, S2_MAX, TOPIC_ORDER, TOPIC_NAME;
    function paperOf(n) {
        for (var i = 0; i < PAPERS.length; i++) if (PAPERS[i].paper === n) return PAPERS[i];
        return null;
    }
    function usePaper(n) {
        P = paperOf(n) || PAPERS[0];
        MCQ = P.mcq;
        TASKS = P.tasks;
        ITEMS = MCQ.map(function (q) { return { kind: 'q', ref: q }; }).concat(TASKS.map(function (t) { return { kind: 't', ref: t }; }));
        S1_MAX = MCQ.length * D.mcqMarks;
        S2_MAX = TASKS.reduce(function (a, t) { return a + t.marks; }, 0);
        TOPIC_ORDER = [];
        TOPIC_NAME = {};
        MCQ.forEach(function (q) {
            if (TOPIC_ORDER.indexOf(q.t) < 0) TOPIC_ORDER.push(q.t);
            TOPIC_NAME[q.t] = q.tn;
        });
    }
    var STAGES = {
        starting: 'Starting Python. The first run can take up to 20 seconds…',
        queued: 'Waiting…',
        packages: 'Loading NumPy…',
        running: 'Running…'
    };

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
        var h = Math.floor(seconds / 3600), m = Math.floor(seconds % 3600 / 60), s = seconds % 60;
        return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }
    function pct(right, total) { return total ? Math.round(100 * right / total) : 0; }
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function py(code) { return window.PyHighlight ? window.PyHighlight.html(code) : esc(code); }
    function paintCode(el) {
        el.querySelectorAll('pre.mb-py').forEach(function (pre) {
            if (pre.getAttribute('data-hl')) return;
            pre.innerHTML = py(pre.textContent);
            pre.setAttribute('data-hl', '1');
        });
    }
    function barOffset() {
        var bar = document.querySelector('.sitebar');
        return bar ? bar.offsetHeight : 0;
    }
    function toTop() {
        var y = root.getBoundingClientRect().top + window.scrollY - barOffset() - 12;
        window.scrollTo({ top: Math.max(0, y) });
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
    function attempted(task, code) {
        return typeof code === 'string' && code.trim() !== '' && code.trim() !== task.starter.trim();
    }
    function label(i) { return ITEMS[i].kind === 'q' ? String(i + 1) : 'T' + ITEMS[i].ref.n; }
    function itemName(i) { return ITEMS[i].kind === 'q' ? 'Question ' + (i + 1) : 'Task ' + ITEMS[i].ref.n; }

    /* ================= set-up ================= */
    var timer = null, saveTimer = null;
    function stopTimer() { clearInterval(timer); timer = null; }

    function current() {
        var s = read(K_NOW);
        if (!s || s.v !== 1 || !paperOf(s.paper) || !s.order) return null;
        return s;
    }

    function setup() {
        stopTimer();
        var now = current(), hist = read(K_HIST) || [], last = read(K_LAST);
        var html = '';
        root._result = null;
        if (now) {
            var shown = P.paper;
            usePaper(now.paper);
            var done = progress(now), items = ITEMS.length;
            usePaper(shown);
            var left = now.deadline ? (now.deadline - Date.now()) / 1000 : null;
            html += '<div class="mk-resume"><div><strong>You have Paper ' + now.paper + ' in progress.</strong> ' + done + ' of ' + items + ' done' +
                (left !== null ? (left > 0 ? ', ' + clock(left) + ' left. The clock is still running.' : '. The time has run out.') : ', untimed.') + '</div>' +
                '<div class="mk-resume-btns"><button type="button" class="mk-btn primary" data-act="resume">' + (left !== null && left <= 0 ? 'See my result' : 'Resume') + '</button>' +
                '<button type="button" class="mk-btn" data-act="discard">Discard it</button></div></div>';
        }
        html += '<div class="mk-card"><h2>Choose a paper</h2><div class="mb-papers" role="group" aria-label="Choose a paper">' +
            PAPERS.map(function (pp) {
                var on = pp.paper === P.paper;
                return '<button type="button" class="mb-paper' + (on ? ' on' : '') + '" data-act="paper" data-paper="' + pp.paper + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                    '<span class="mb-sec-tag">Paper ' + pp.paper + '</span>' +
                    '<span class="mb-paper-tasks">' + pp.tasks.map(function (t) { return '<span><em>' + t.kind + '</em>' + t.title + '</span>'; }).join('') + '</span>' +
                    '<span class="mb-paper-pick"><i class="' + (on ? 'fas fa-circle-check' : 'far fa-circle') + '" aria-hidden="true"></i> ' + (on ? 'Selected' : 'Choose Paper ' + pp.paper) + '</span></button>';
            }).join('') + '</div>' +
            '<p class="mb-fine mb-papers-note">The papers share no questions and no tasks, so you can sit them in either order.</p></div>';
        html += '<div class="mk-card"><h2>What is in Paper ' + P.paper + '</h2><div class="mb-sections">' +
            '<div class="mb-section"><span class="mb-sec-tag">Section 1</span><strong>' + MCQ.length + ' multiple-choice questions</strong>' +
            '<p>Concepts, algorithms and principles in classical machine learning, neural networks, computer vision, language and generative AI. Most take two or three steps of reasoning.</p>' +
            '<p class="mb-sec-foot"><span>' + S1_MAX + ' marks</span><span>about 40 minutes</span></p></div>' +
            '<div class="mb-section"><span class="mb-sec-tag">Section 2</span><strong>' + TASKS.length + ' Python programming tasks</strong>' +
            '<p>' + TASKS.map(function (t) { return t.kind + ' (' + t.marks + ' marks)'; }).join(', ') + '. Each task has parts that build on one another, and the tasks get harder as you go.</p>' +
            '<p class="mb-sec-foot"><span>' + S2_MAX + ' marks</span><span>about 80 minutes</span></p></div></div>' +
            '<label class="mk-timed"><input type="checkbox" id="mb-timed" checked><span>Run the 2-hour clock. Untick to practise without a time limit.</span></label></div>';
        var base = root.getAttribute('data-base') || '';
        if (P.colab) html += '<div class="mk-card"><h2>Two ways to do the programming tasks</h2><div class="mb-sections">' +
            '<div class="mb-section mb-way"><span class="mb-sec-tag">In this page</span><strong><i class="fas fa-globe" aria-hidden="true"></i> In your browser, with NumPy</strong>' +
            '<p>Nothing to install or sign in to. The tasks are timed with the questions, and your code is marked when you submit. Start the paper below.</p></div>' +
            '<div class="mb-section mb-way"><span class="mb-sec-tag alt">In a notebook</span><strong><i class="fas fa-fire" aria-hidden="true"></i> In Google Colab, with PyTorch</strong>' +
            '<p>The same three tasks, where you build and train a small CNN and an embedding model. You need a Google account, and the notebook marks each part as you go. It is not timed by this page.</p>' +
            '<p class="mb-way-links"><a class="mk-btn" href="' + P.colab + '" target="_blank" rel="noopener"><i class="fas fa-up-right-from-square" aria-hidden="true"></i> Open in Colab</a>' +
            '<a class="mk-btn" href="' + base + P.notebook + '" download><i class="fas fa-download" aria-hidden="true"></i> Download the notebook</a></p></div></div></div>';
        html += '<div class="mk-go"><p><strong>' + (S1_MAX + S2_MAX) + ' marks</strong> in <strong>2 hours</strong>. You write and run Python with NumPy in this page, so there is nothing to install.</p>' +
            '<button type="button" class="mk-btn primary big" data-act="start"><i class="fas fa-play" aria-hidden="true"></i> Start Paper ' + P.paper + '</button></div>';
        if (!P.colab) html += '<p class="mb-fine mb-about">Paper ' + P.paper + ' is done in this page with NumPy. The Google Colab notebook with PyTorch covers the Paper 1 tasks only.</p>';
        html += '<ul class="mk-rules"><li><i class="fas fa-eye-slash" aria-hidden="true"></i>No answers, marks or model solutions until you submit.</li>' +
            '<li><i class="fas fa-terminal" aria-hidden="true"></i>You can run your code as often as you like. It is marked after you submit.</li>' +
            '<li><i class="fas fa-floppy-disk" aria-hidden="true"></i>Your answers and code are saved on this device, so a refresh will not lose them.</li></ul>';
        html += '<p class="mb-fine mb-about">The official length and marks of the NOAI Final Assessment have not been published. The 2-hour limit and the split of marks here are our own choices for practice. The tasks use NumPy because it runs in a browser; the real assessment may ask for other libraries, such as PyTorch.</p>';
        if (last || hist.length) {
            html += '<div class="mk-card"><h2>Your past attempts</h2>' +
                (last ? '<p><button type="button" class="mk-btn" data-act="last"><i class="fas fa-list-check" aria-hidden="true"></i> Open my last result and review</button></p>' : '') +
                (hist.length ? '<div class="table-wrap"><table class="mk-hist"><thead><tr><th>Date</th><th>Paper</th><th>Total</th><th>Section 1</th><th>Section 2</th><th>Time used</th></tr></thead><tbody>' +
                    hist.slice(0, 8).map(function (h) {
                        return '<tr><td>' + new Date(h.at).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }) + '</td><td>Paper ' + (h.paper || 1) + '</td><td><strong>' + h.total + '</strong> of ' + (S1_MAX + S2_MAX) + '</td><td>' + h.s1 + ' of ' + S1_MAX + '</td><td>' + h.s2 + ' of ' + S2_MAX + '</td><td>' + clock(h.used) + (h.timed ? '' : ' (untimed)') + '</td></tr>';
                    }).join('') + '</tbody></table></div>' : '') + '</div>';
        }
        root.innerHTML = html;
    }

    /* ================= the paper ================= */
    var S = null;    // the paper being sat
    var runToken = 0;

    function progress(s) {
        var n = 0;
        ITEMS.forEach(function (it) {
            if (it.kind === 'q') { if (it.ref.id in s.answers) n++; }
            else if (attempted(it.ref, s.code[it.ref.id])) n++;
        });
        return n;
    }
    function save() { clearTimeout(saveTimer); if (S) write(K_NOW, S); }

    function start(timed) {
        var order = {};
        MCQ.forEach(function (q) { order[q.id] = shuffle([0, 1, 2, 3]); });
        S = { v: 1, paper: P.paper, started: Date.now(), timed: timed, seconds: SECONDS,
              deadline: timed ? Date.now() + SECONDS * 1000 : null,
              order: order, answers: {}, flags: {}, code: {}, at: 0 };
        write(K_NOW, S);
        paper();
    }

    function paper() {
        root.innerHTML =
            '<div class="mk-bar" id="mk-bar">' +
                '<div class="mk-clock" id="mk-clock" aria-hidden="true"></div>' +
                '<div class="mk-count" id="mk-count"></div>' +
                '<button type="button" class="mk-btn primary" data-act="submit"><i class="fas fa-paper-plane" aria-hidden="true"></i> Submit</button>' +
            '</div>' +
            '<div class="mk-paper"><div id="mk-q"></div>' +
            '<details class="mk-nav" id="mk-nav"' + (window.innerWidth > 700 ? ' open' : '') + '><summary>Paper overview <span id="mk-navsum"></span></summary>' +
            '<p class="mb-navlabel">Section 1: questions</p><div class="mk-grid" id="mk-grid1"></div>' +
            '<p class="mb-navlabel">Section 2: programming tasks</p><div class="mk-grid mb-taskgrid" id="mk-grid2"></div>' +
            '<p class="mk-key"><span class="k answered"></span>Done <span class="k flagged"></span>Flagged <span class="k"></span>Not done</p></details></div>';
        var bar = root.querySelector('#mk-bar');
        var place = function () { bar.style.top = barOffset() + 'px'; };
        place();
        window.addEventListener('resize', place);
        var g1 = '', g2 = '';
        ITEMS.forEach(function (it, i) {
            if (it.kind === 'q') g1 += '<button type="button" data-go="' + i + '">' + (i + 1) + '</button>';
            else g2 += '<button type="button" data-go="' + i + '">Task ' + it.ref.n + '<small>' + it.ref.marks + ' marks</small></button>';
        });
        root.querySelector('#mk-grid1').innerHTML = g1;
        root.querySelector('#mk-grid2').innerHTML = g2;
        stopTimer();
        var warned = {};
        var tick = function () {
            var el = root.querySelector('#mk-clock');
            if (!el || !S) { stopTimer(); return; }
            if (!S.deadline) { el.innerHTML = '<i class="fas fa-infinity" aria-hidden="true"></i> Untimed'; return; }
            var left = (S.deadline - Date.now()) / 1000;
            el.innerHTML = '<i class="fas fa-stopwatch" aria-hidden="true"></i> ' + clock(left);
            el.className = 'mk-clock' + (left <= 300 ? ' red' : left <= 900 ? ' amber' : '');
            [900, 300].forEach(function (mark) {
                if (left <= mark && left > mark - 2 && !warned[mark]) { warned[mark] = true; announce(mark === 900 ? '15 minutes left.' : '5 minutes left.'); }
            });
            if (left <= 0) finish(true);
        };
        tick();
        if (S) timer = setInterval(tick, 250);
        if (S) show(S.at || 0);
    }

    function show(i) {
        runToken++;
        S.at = Math.max(0, Math.min(ITEMS.length - 1, i));
        save();
        var it = ITEMS[S.at], box = root.querySelector('#mk-q');
        var flagBtn = '<button type="button" class="mk-flag' + (S.flags[S.at] ? ' on' : '') + '" data-act="flag" aria-pressed="' + (S.flags[S.at] ? 'true' : 'false') + '"><i class="fas fa-flag" aria-hidden="true"></i> ' + (S.flags[S.at] ? 'Flagged' : 'Flag') + '</button>';
        var steps = '<div class="mk-step-btns">' +
            '<button type="button" class="mk-btn" data-act="prev"' + (S.at === 0 ? ' disabled' : '') + '><i class="fas fa-arrow-left" aria-hidden="true"></i> Previous</button>' +
            (S.at === ITEMS.length - 1
                ? '<button type="button" class="mk-btn primary" data-act="submit">Submit <i class="fas fa-paper-plane" aria-hidden="true"></i></button>'
                : '<button type="button" class="mk-btn primary" data-act="next">Next <i class="fas fa-arrow-right" aria-hidden="true"></i></button>') +
            '</div>';
        if (it.kind === 'q') {
            var q = it.ref, chosen = S.answers[q.id];
            box.innerHTML =
                '<div class="question-container mk-question">' +
                    '<div class="question-header"><div class="question-number">Section 1 · Question ' + (S.at + 1) + ' of ' + MCQ.length + '</div>' + flagBtn + '</div>' +
                    '<div class="question-text" id="mk-qtext">' + q.q + '</div>' +
                    '<div class="options" role="group" aria-labelledby="mk-qtext">' +
                        S.order[q.id].map(function (o) {
                            return '<button type="button" class="option' + (chosen === o ? ' chosen' : '') + '" data-opt="' + o + '" aria-pressed="' + (chosen === o ? 'true' : 'false') + '">' + q.o[o] + '</button>';
                        }).join('') +
                    '</div>' +
                '</div>' + steps;
        } else {
            var t = it.ref;
            box.innerHTML =
                '<div class="question-container mk-question mb-task">' +
                    '<div class="question-header"><div class="question-number">Section 2 · Task ' + t.n + ' of ' + TASKS.length + ' · ' + t.marks + ' marks</div>' + flagBtn + '</div>' +
                    '<h2 class="mb-title" id="mk-qtext"><span>' + t.kind + '</span>' + t.title + '</h2>' +
                    statement(t) +
                '</div>' +
                '<div class="pylab mb-lab" id="mb-lab">' +
                    '<h3>Your code for Task ' + t.n + '</h3>' +
                    '<div class="pylab-editor"><pre class="pylab-hl" aria-hidden="true"></pre>' +
                    '<textarea class="pylab-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Your Python code for Task ' + t.n + '"></textarea></div>' +
                    '<div class="pylab-bar"><button type="button" class="primary" data-act="run"><i class="fas fa-play" aria-hidden="true"></i> Run</button>' +
                    '<button type="button" class="pylab-reset" data-act="resetcode">Reset to the starter code</button><span class="pylab-status" role="status"></span></div>' +
                    '<p class="mb-fine">Run shows what your code prints. It does not mark your code: that happens after you submit. Ctrl + Enter also runs it.</p>' +
                    '<div class="pylab-out" hidden></div>' +
                '</div>' + steps;
            paintCode(box);
            editor(box.querySelector('#mb-lab'), t);
        }
        status();
    }

    function statement(t) {
        return '<div class="mb-statement">' + t.intro + t.parts.map(function (p) {
            return '<div class="mb-part"><h3>Part (' + p.id + ') <span>' + p.marks + ' marks</span></h3>' + p.html.replace(/<pre>/g, '<pre class="mb-py">') + '</div>';
        }).join('') + '</div>';
    }

    function editor(lab, t) {
        var area = lab.querySelector('textarea'), hl = lab.querySelector('.pylab-hl'), wrap = lab.querySelector('.pylab-editor');
        var out = lab.querySelector('.pylab-out'), stat = lab.querySelector('.pylab-status');
        area.value = typeof S.code[t.id] === 'string' ? S.code[t.id] : t.starter;
        var sync = function () { hl.scrollTop = area.scrollTop; hl.scrollLeft = area.scrollLeft; };
        var paint = function () {
            area.rows = Math.max(6, area.value.split('\n').length + 1);
            if (!window.PyHighlight) return;
            hl.innerHTML = '<span class="pylab-hl-in">' + window.PyHighlight.html(area.value) + ' </span>';
            wrap.classList.add('on');
            sync();
        };
        var changed = function () {
            paint();
            S.code[t.id] = area.value;
            clearTimeout(saveTimer);
            saveTimer = setTimeout(save, 400);
            status();
        };
        paint();
        area.addEventListener('scroll', sync);
        area.addEventListener('input', changed);
        area.addEventListener('keydown', function (e) {
            if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
                e.preventDefault();
                area.setRangeText('    ', area.selectionStart, area.selectionEnd, 'end');
                changed();
            } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                run();
            }
        });
        function run() {
            if (!window.PyLab) { stat.textContent = 'Python could not be loaded on this page.'; return; }
            var mine = ++runToken, btn = lab.querySelector('[data-act="run"]');
            btn.disabled = true;
            window.PyLab.exec({
                code: area.value, check: '', params: { _setup: t.setup }, packages: ['numpy'],
                stale: function () { return mine !== runToken; },
                onStage: function (s) { if (mine === runToken) stat.textContent = STAGES[s] || ''; }
            }).then(function (res) {
                if (mine !== runToken || !res) return;
                btn.disabled = false;
                stat.textContent = '';
                var html = '';
                if (res.charts && res.charts.length) html += window.PyLab.charts(res);
                if (res.stdout) html += '<pre class="pylab-stdout">' + esc(res.stdout) + '</pre>';
                if (res.error) html += '<pre class="pylab-error">' + esc(res.error) + '</pre>';
                if (!html) html = '<p class="pylab-note">Your code ran and printed nothing. Use <code>print()</code> to see a value.</p>';
                out.innerHTML = html;
                out.hidden = false;
            });
        }
        lab._run = run;
        lab._reset = function () {
            if (area.value !== t.starter && !window.confirm('Replace your code for Task ' + t.n + ' with the starter code? Your code for this task will be lost.')) return;
            runToken++;
            area.value = t.starter;
            changed();
            out.hidden = true;
            out.innerHTML = '';
            stat.textContent = '';
            lab.querySelector('[data-act="run"]').disabled = false;
        };
    }

    function isDone(i) {
        var it = ITEMS[i];
        return it.kind === 'q' ? it.ref.id in S.answers : attempted(it.ref, S.code[it.ref.id]);
    }
    function status() {
        var n = ITEMS.length, done = progress(S), flagged = Object.keys(S.flags).length;
        root.querySelector('#mk-count').innerHTML = '<strong>' + done + '</strong> of ' + n + ' done';
        root.querySelector('#mk-navsum').textContent = '(' + (n - done) + ' left' + (flagged ? ', ' + flagged + ' flagged' : '') + ')';
        root.querySelectorAll('#mk-nav button[data-go]').forEach(function (b) {
            var i = Number(b.getAttribute('data-go')), d = isDone(i);
            b.className = (d ? 'answered' : '') + (S.flags[i] ? ' flagged' : '') + (i === S.at ? ' here' : '');
            b.setAttribute('aria-label', itemName(i) + (d ? ', done' : ', not done') + (S.flags[i] ? ', flagged' : ''));
            if (i === S.at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
    }

    function finish(timeUp) {
        if (!S) return;
        stopTimer();
        clearTimeout(saveTimer);
        runToken++;
        var end = S.deadline ? Math.min(Date.now(), S.deadline) : Date.now();
        var R = { v: 1, paper: P.paper, at: Date.now(), timed: S.timed, seconds: S.seconds, used: Math.round((end - S.started) / 1000),
                  timeUp: !!timeUp, order: S.order, answers: S.answers, flags: S.flags, code: S.code, marks: {}, logged: false };
        write(K_LAST, R);
        write(K_NOW, null);
        S = null;
        results(R);
        toTop();
        mark(R);
    }

    /* ================= marking the tasks ================= */
    var marking = false;
    function unmarked(R) { return (paperOf(R.paper) || P).tasks.filter(function (t) { return !R.marks[t.id]; }); }
    function infrastructure(res) {
        return !!res.error && /^Python (took too long to load|could not start)/.test(res.error);
    }

    function mark(R) {
        if (marking) return;
        var todo = unmarked(R);
        if (!todo.length) { log(R); return; }
        if (!window.PyLab) { note('Python could not be loaded, so your code has not been marked.', true); return; }
        marking = true;
        var jobs = [];
        todo.forEach(function (t) {
            if (!attempted(t, R.code[t.id])) {
                R.marks[t.id] = t.parts.map(function () { return { ok: false, msg: 'Not attempted.' }; });
                return;
            }
            t.parts.forEach(function (p, k) { jobs.push({ t: t, p: p, k: k }); });
        });
        var got = {}, failed = false, i = 0;
        var next = function () {
            if (failed || i >= jobs.length) {
                marking = false;
                if (!failed) todo.forEach(function (t) { if (got[t.id]) R.marks[t.id] = got[t.id]; });
                write(K_LAST, R);
                if (!failed) log(R);
                if (root._result === R) { results(R); if (failed) note('Python did not load, so your code has not been marked yet. Check your internet connection.', true); }
                return;
            }
            var job = jobs[i++];
            note('Marking your code: Task ' + job.t.n + ', part (' + job.p.id + ')…', false);
            window.PyLab.exec({
                code: R.code[job.t.id], check: job.t.check, params: { _setup: job.t.setup, _part: job.p.id }, packages: ['numpy'],
                onStage: function (s) { if (s === 'starting' || s === 'packages') note('Marking your code: ' + STAGES[s], false); }
            }).then(function (res) {
                if (!res || infrastructure(res)) { failed = true; next(); return; }
                var r;
                if (res.check === true) r = { ok: true, msg: 'Passed every check.' };
                else if (res.check === false) r = { ok: false, msg: res.hint || 'Did not pass the checks.' };
                else if (res.stopped) r = { ok: false, msg: 'Your code did not finish within 15 seconds, so this part could not be marked.' };
                else r = { ok: false, msg: 'Your code stopped with an error before it could be marked. ' + (res.error || '') };
                (got[job.t.id] = got[job.t.id] || [])[job.k] = r;
                next();
            });
        };
        next();
    }
    function note(text, withRetry) {
        var el = root.querySelector('#mb-marking');
        if (!el) return;
        el.hidden = false;
        el.className = 'mb-marking' + (withRetry ? ' stuck' : '');
        el.innerHTML = (withRetry ? '<i class="fas fa-triangle-exclamation" aria-hidden="true"></i> ' : '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> ') + esc(text) +
            (withRetry ? ' <button type="button" class="mk-btn" data-act="remark">Mark my code again</button>' : '');
    }
    function score(R) {
        var right = 0, blank = 0, pp = paperOf(R.paper) || P;
        pp.mcq.forEach(function (q) {
            if (!(q.id in R.answers)) blank++; else if (R.answers[q.id] === q.c) right++;
        });
        var s2 = 0, pending = false;
        pp.tasks.forEach(function (t) {
            var m = R.marks[t.id];
            if (!m) { pending = true; return; }
            t.parts.forEach(function (p, k) { if (m[k] && m[k].ok) s2 += p.marks; });
        });
        return { right: right, blank: blank, wrong: pp.mcq.length - right - blank, s1: right * D.mcqMarks, s2: s2, pending: pending };
    }
    function log(R) {
        if (R.logged || unmarked(R).length) return;
        var sc = score(R), hist = read(K_HIST) || [];
        hist.unshift({ at: R.at, paper: R.paper, total: sc.s1 + sc.s2, s1: sc.s1, s2: sc.s2, used: R.used, timed: R.timed });
        write(K_HIST, hist.slice(0, 10));
        R.logged = true;
        write(K_LAST, R);
    }

    /* ================= results ================= */
    function barRow(labelHtml, right, total, cls, unit) {
        var p = pct(right, total);
        return '<div class="mk-row ' + (cls || '') + '"><span class="mk-row-label">' + labelHtml + '</span>' +
            '<span class="mk-row-bar"><span style="width:' + p + '%"></span></span>' +
            '<span class="mk-row-num"><strong>' + p + '%</strong> ' + right + '/' + total + (unit || '') + '</span></div>';
    }

    function results(R) {
        stopTimer();
        usePaper(R.paper);
        var sc = score(R), total = sc.s1 + sc.s2, max = S1_MAX + S2_MAX, p = pct(total, max);
        var base = root.getAttribute('data-base') || '';
        var byTopic = {};
        MCQ.forEach(function (q) {
            var g = byTopic[q.t] || (byTopic[q.t] = { right: 0, total: 0 });
            g.total++;
            if (R.answers[q.id] === q.c) g.right++;
        });
        var flaggedQ = MCQ.filter(function (q, i) { return R.flags[i]; }).length;

        var html = '<div class="mk-score"><div class="mk-ring" style="--p:' + (sc.pending ? pct(sc.s1, max) : p) + '"><span><strong>' + (sc.pending ? sc.s1 : total) + '</strong><small>of ' + (sc.pending ? S1_MAX + ' so far' : max + ' marks') + '</small></span></div>' +
            '<div><h2>' + (R.timeUp ? 'Time is up. ' : '') + (sc.pending ? 'Section 1 is marked.' : p >= 80 ? 'Excellent work.' : p >= 60 ? 'A solid paper.' : p >= 40 ? 'A good start.' : 'Keep going.') + '</h2>' +
            '<p class="mk-facts"><span><i class="fas fa-list-check" aria-hidden="true"></i> Section 1: ' + sc.s1 + ' of ' + S1_MAX + '</span>' +
            '<span><i class="fas fa-laptop-code" aria-hidden="true"></i> Section 2: ' + (sc.pending ? 'being marked' : sc.s2 + ' of ' + S2_MAX) + '</span>' +
            '<span><i class="fas fa-stopwatch" aria-hidden="true"></i> ' + clock(R.used) + (R.timed ? ' of ' + clock(R.seconds) : ' (untimed)') + '</span></p>' +
            '<p class="mk-weak">This was Paper ' + P.paper + '. A new attempt at it has the same questions and tasks, with the options in a new order. ' +
                PAPERS.filter(function (pp) { return pp.paper !== P.paper; }).map(function (pp) { return 'Paper ' + pp.paper; }).join(' and ') + ' has a different set.</p>' +
            '<div class="mk-resume-btns"><button type="button" class="mk-btn primary" data-act="new"><i class="fas fa-rotate" aria-hidden="true"></i> New attempt</button>' +
            '<a class="mk-btn" href="' + base + 'mocka.html"><i class="fas fa-stopwatch" aria-hidden="true"></i> Round A timed mock</a></div></div></div>';

        html += '<div class="mb-marking" id="mb-marking" hidden></div>';

        html += '<div class="mk-card"><h2>Section 2: programming tasks</h2>' + TASKS.map(function (t) {
            var m = R.marks[t.id], gotMarks = 0;
            if (m) t.parts.forEach(function (pt, k) { if (m[k] && m[k].ok) gotMarks += pt.marks; });
            var code = typeof R.code[t.id] === 'string' ? R.code[t.id] : t.starter;
            return '<div class="mb-result"><div class="mb-result-head"><h3><span>Task ' + t.n + ' · ' + t.kind + '</span>' + t.title + '</h3>' +
                '<div class="mb-result-marks">' + (m ? '<strong>' + gotMarks + '</strong> of ' + t.marks : 'Marking…') + '</div></div>' +
                '<ul class="mb-parts">' + t.parts.map(function (pt, k) {
                    var r = m && m[k];
                    return '<li class="' + (!r ? 'wait' : r.ok ? 'ok' : 'no') + '"><span class="mb-tick" aria-hidden="true"><i class="fas ' + (!r ? 'fa-hourglass-half' : r.ok ? 'fa-check' : 'fa-xmark') + '"></i></span>' +
                        '<span class="mb-part-name">Part (' + pt.id + ')<small>' + (r && r.ok ? pt.marks : 0) + ' of ' + pt.marks + '</small></span>' +
                        '<span class="mb-part-msg">' + (r ? esc(r.msg) : 'Waiting to be marked.') + '</span></li>';
                }).join('') + '</ul>' +
                '<details class="mb-more"><summary>The task</summary>' + statement(t) + '</details>' +
                '<details class="mb-more"><summary>Your code</summary><pre class="mb-py mb-code">' + esc(code) + '</pre></details>' +
                '<details class="mb-more"><summary>Model solution</summary><pre class="mb-py mb-code">' + esc(t.solution) + '</pre></details></div>';
        }).join('') + '</div>';

        html += '<div class="mk-card"><h2>Section 1 by topic</h2>' + TOPIC_ORDER.map(function (k) {
            return barRow('<a href="' + base + 'ai-ml-dl/' + k + '.html">' + TOPIC_NAME[k] + '</a>', byTopic[k].right, byTopic[k].total, 'ai');
        }).join('') + '</div>';

        html += '<div class="mk-card"><h2>Review Section 1</h2><div class="mk-filter" role="group" aria-label="Show">' +
            [['all', 'All ' + MCQ.length], ['wrong', 'Incorrect ' + sc.wrong], ['blank', 'Unanswered ' + sc.blank], ['flag', 'Flagged ' + flaggedQ]].map(function (f, i) {
                return '<button type="button" class="mk-chip' + (i === 0 ? ' on' : '') + '" data-filter="' + f[0] + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + f[1] + '</button>';
            }).join('') + '</div><div id="mk-review">' +
            MCQ.map(function (q, i) {
                var mine = R.answers[q.id];
                var state = !(q.id in R.answers) ? 'blank' : mine === q.c ? 'right' : 'wrong';
                return '<div class="question-container mk-rev ' + state + '" data-state="' + state + '"' + (R.flags[i] ? ' data-flag="1"' : '') + '>' +
                    '<div class="question-header"><div class="question-number">Question ' + (i + 1) + '</div>' +
                    '<div class="mk-tags"><span class="mk-tag ai">' + q.tn + '</span>' +
                    '<span class="mk-tag res ' + state + '">' + (state === 'right' ? 'Correct' : state === 'wrong' ? 'Incorrect' : 'Unanswered') + '</span></div></div>' +
                    '<div class="question-text">' + q.q + '</div><div class="options">' +
                    (R.order[q.id] || [0, 1, 2, 3]).map(function (o) {
                        var cls = o === q.c ? ' selected correct' : o === mine ? ' selected incorrect' : ' selected';
                        var tag = o === q.c ? (o === mine ? 'your answer, correct' : 'correct answer') : o === mine ? 'your answer, incorrect' : '';
                        return '<div class="option' + cls + '">' + q.o[o] + (tag ? '<span class="mk-optnote">' + (o === mine ? 'Your answer' : 'Correct answer') + '</span><span class="sr-only"> (' + tag + ')</span>' : '') + '</div>';
                    }).join('') + '</div>' +
                    '<div class="explanation ' + (state === 'right' ? 'correct' : 'incorrect') + '" style="display:block">' + q.e + '</div></div>';
            }).join('') + '</div><p class="mk-empty" id="mk-empty" hidden>Nothing to show here.</p></div>';
        root.innerHTML = html;
        root._result = R;
        paintCode(root);
        if (sc.pending && marking) note('Marking your code…', false);
    }

    /* ================= one click handler for every screen ================= */
    root.addEventListener('click', function (e) {
        var opt = e.target.closest('button[data-opt]');
        if (opt && S) {
            var q = ITEMS[S.at].ref, o = Number(opt.getAttribute('data-opt'));
            if (S.answers[q.id] === o) delete S.answers[q.id]; else S.answers[q.id] = o;    // select again to clear
            save();
            root.querySelectorAll('#mk-q .option').forEach(function (b) {
                var on = S.answers[q.id] === Number(b.getAttribute('data-opt'));
                b.classList.toggle('chosen', on);
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            status();
            return;
        }
        var go = e.target.closest('button[data-go]');
        if (go && S) { show(Number(go.getAttribute('data-go'))); focusItem(); return; }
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
        var act = btn.getAttribute('data-act'), lab = root.querySelector('#mb-lab');
        if (act === 'paper') {
            usePaper(Number(btn.getAttribute('data-paper')));
            write(K_PICK, P.paper);
            setup();
            var picked = root.querySelector('.mb-paper.on');
            if (picked) picked.focus({ preventScroll: true });
        } else if (act === 'start') {
            if (current() && !window.confirm('Starting a new paper will discard the one in progress. Continue?')) return;
            start(root.querySelector('#mb-timed').checked);
            toTop();
            focusItem();
        } else if (act === 'resume') {
            S = current();
            if (!S) { setup(); return; }
            usePaper(S.paper);
            if (S.deadline && S.deadline <= Date.now()) finish(true); else { paper(); toTop(); }
        } else if (act === 'discard') {
            if (window.confirm('Discard the paper in progress? Your answers and code will be lost.')) { write(K_NOW, null); setup(); }
        } else if (act === 'last') {
            var last = read(K_LAST);
            if (last && paperOf(last.paper)) { results(last); toTop(); mark(last); }
        } else if (act === 'prev' && S) { show(S.at - 1); focusItem(); }
        else if (act === 'next' && S) { show(S.at + 1); focusItem(); }
        else if (act === 'flag' && S) {
            if (S.flags[S.at]) delete S.flags[S.at]; else S.flags[S.at] = true;
            save();
            var on = !!S.flags[S.at];
            btn.classList.toggle('on', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            btn.innerHTML = '<i class="fas fa-flag" aria-hidden="true"></i> ' + (on ? 'Flagged' : 'Flag');
            status();
        } else if (act === 'run' && lab && lab._run) { lab._run(); }
        else if (act === 'resetcode' && lab && lab._reset) { lab._reset(); }
        else if (act === 'submit' && S) {
            var open = ITEMS.length - progress(S);
            if (window.confirm(open ? 'You have ' + open + (open === 1 ? ' item' : ' items') + ' not done. Submit anyway?' : 'Submit your paper? You cannot change your answers or code afterwards.')) finish(false);
        } else if (act === 'new') { setup(); toTop(); }
        else if (act === 'remark' && root._result) { mark(root._result); }
    });
    function focusItem() {
        var q = root.querySelector('#mk-q');
        if (!q) return;
        var top = q.getBoundingClientRect().top, bar = root.querySelector('#mk-bar');
        var clear = barOffset() + (bar ? bar.offsetHeight : 0) + 10;
        if (top < clear || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - clear });
        var first = q.querySelector('.option');
        if (first) first.focus({ preventScroll: true });
    }
    // keep the latest keystrokes if the page is closed within the save delay
    window.addEventListener('pagehide', function () { if (S) write(K_NOW, S); });

    var saved = read(K_NOW), pick = read(K_PICK);
    usePaper(saved && paperOf(saved.paper) ? saved.paper : paperOf(pick) ? pick : PAPERS[0].paper);
    setup();
})();
