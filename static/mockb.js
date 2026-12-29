/* Round B mock assessment (mockb.html): 20 multiple-choice questions and 3 Python tasks.
   A paper can be sat in full on one clock, or one section at a time (questions only, or tasks only).
   Needs static/mockb-data.js (window.MOCKB) and static/pylab.js (window.PyLab, which runs Python in the browser).
   Three screens: set-up, the paper (no feedback until it is submitted) and the results.
   The tasks are marked after the paper is submitted, by running each part's checks against the learner's code.
   The paper in progress, the latest result of each paper and part, and a short history are kept on the device (localStorage). */
(function () {
    'use strict';
    var root = document.getElementById('mockb-app');
    var D = window.MOCKB;
    if (!root || !D) return;

    var PAPERS = D.papers;
    var K_NOW = 'noaip:mockb:current', K_HIST = 'noaip:mockb:history', K_PICK = 'noaip:mockb:paper', K_PART = 'noaip:mockb:part';
    var K_RESULT = 'noaip:mockb:result:';      // + paper + ':' + part
    var K_LAST = 'noaip:mockb:last';           // before the parts existed: the one saved result, always a full paper
    var PARTS = {
        full: { name: 'Full paper', suffix: ', full paper', tag: 'Sections 1 and 2', minutes: D.minutes, mcq: true, tasks: true },
        mcq: { name: 'Questions only', suffix: ', questions only', tag: 'Section 1', minutes: D.sectionMinutes[0], mcq: true, tasks: false },
        tasks: { name: 'Programming tasks only', suffix: ', programming tasks only', tag: 'Section 2', minutes: D.sectionMinutes[1], mcq: false, tasks: true }
    };
    var PART_ORDER = ['full', 'mcq', 'tasks'];
    function partOf(x) { return Object.prototype.hasOwnProperty.call(PARTS, x) ? x : 'full'; }
    // The paper and part on screen. usePaper() sets all of these together; a section that is not being sat is empty.
    var P, PART, MCQ, TASKS, ITEMS, S1_MAX, S2_MAX, TOPIC_ORDER, TOPIC_NAME;
    function paperOf(n) {
        for (var i = 0; i < PAPERS.length; i++) if (PAPERS[i].paper === n) return PAPERS[i];
        return null;
    }
    function usePaper(n, part) {
        P = paperOf(n) || PAPERS[0];
        PART = partOf(part);
        MCQ = PARTS[PART].mcq ? P.mcq : [];
        TASKS = PARTS[PART].tasks ? P.tasks : [];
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
    function maxOf(paper, part) {
        var pp = paperOf(paper) || PAPERS[0], what = PARTS[partOf(part)];
        var s1 = what.mcq ? pp.mcq.length * D.mcqMarks : 0;
        var s2 = what.tasks ? pp.tasks.reduce(function (a, t) { return a + t.marks; }, 0) : 0;
        return { s1: s1, s2: s2, total: s1 + s2 };
    }
    function titleOf(paper, part) { return 'Paper ' + paper + PARTS[partOf(part)].suffix; }
    function duration(minutes, adjective) {
        var n = minutes % 60 === 0 ? minutes / 60 : minutes, unit = minutes % 60 === 0 ? 'hour' : 'minute';
        return adjective ? n + '-' + unit : n + ' ' + unit + (n === 1 ? '' : 's');
    }
    var STAGES = {
        starting: 'Starting Python. The first run can take up to 20 seconds…',
        queued: 'Waiting…',
        packages: 'Loading NumPy…',
        running: 'Running…',
        checking: 'Checking…'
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

    /* ---------- the latest result of each paper and part ---------- */
    var unsaved = null;    // a result that could not be saved
    function sameAttempt(a, b) { return !!a && !!b && a.at === b.at && a.paper === b.paper && partOf(a.part) === partOf(b.part); }
    function resultKey(paper, part) { return K_RESULT + paper + ':' + partOf(part); }
    function stored(paper, part) {
        var r = read(resultKey(paper, part));
        return r && r.v === 1 && r.answers && r.marks && r.code ? r : null;
    }
    function keep(R) {
        var there = stored(R.paper, R.part);
        if (there && there.at > R.at) return;    // a newer attempt has been handed in since
        unsaved = write(resultKey(R.paper, R.part), R) ? null : R;
    }
    function pastAttempts() {
        var list = (read(K_HIST) || []).map(function (h) {
            return { at: h.at, paper: h.paper || 1, part: partOf(h.part), total: h.total, s1: h.s1, s2: h.s2, used: h.used, timed: h.timed };
        });
        PAPERS.forEach(function (pp) {
            PART_ORDER.forEach(function (part) {
                var r = stored(pp.paper, part);
                if (!r) return;
                var row = list.filter(function (h) { return sameAttempt(h, r); })[0];
                if (row) row.review = true;
                else list.push({ at: r.at, paper: r.paper, part: partOf(r.part), used: r.used, timed: r.timed, review: true, waiting: !r.logged });
            });
        });
        return list.filter(function (h) { return h.waiting || typeof h.total === 'number'; }).sort(function (a, b) { return b.at - a.at; });
    }

    /* ================= set-up ================= */
    var timer = null, saveTimer = null;
    function stopTimer() { clearInterval(timer); timer = null; }

    function current() {
        var s = read(K_NOW);
        if (!s || s.v !== 1 || !paperOf(s.paper) || !s.order) return null;
        return s;
    }

    var wantTimed = true;    // the clock tick box, kept while the choices above it change
    function goText() {
        var max = maxOf(P.paper, PART).total;
        return '<strong>' + titleOf(P.paper, PART) + ':</strong> ' + max + ' marks' + (wantTimed ? ' in ' + duration(PARTS[PART].minutes) : ', with no time limit') + '.' +
            (PARTS[PART].tasks ? ' You write and run Python with NumPy in this page, so there is nothing to install.' : ' No coding, so any device will do.');
    }
    function historyCard() {
        var list = pastAttempts();
        if (!list.length) return '<div id="mb-past"></div>';
        var cell = function (h, sec) {
            var max = maxOf(h.paper, h.part)[sec];
            return max ? (h.waiting ? 'Not marked yet' : h[sec] + ' of ' + max) : '<span class="mb-none" aria-label="Not part of this attempt">–</span>';
        };
        return '<div class="mk-card" id="mb-past"><h2>Your past attempts</h2><div class="table-wrap"><table class="mk-hist"><thead><tr>' +
            '<th>Date</th><th>Attempt</th><th>Total</th><th class="mb-wide">Section 1</th><th class="mb-wide">Section 2</th><th class="mb-wide">Time used</th><th><span class="sr-only">Review</span></th></tr></thead><tbody>' +
            list.slice(0, 10).map(function (h) {
                var max = maxOf(h.paper, h.part);
                return '<tr><td>' + new Date(h.at).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' }) + '<span class="mb-year"> ' + new Date(h.at).getFullYear() + '</span></td>' +
                    '<td>Paper ' + h.paper + '<small class="mb-histpart">' + PARTS[h.part].name + '</small></td>' +
                    '<td>' + (h.waiting ? 'Not marked yet' : '<strong>' + h.total + '</strong> of ' + max.total) + '</td>' +
                    '<td class="mb-wide">' + cell(h, 's1') + '</td><td class="mb-wide">' + cell(h, 's2') + '</td>' +
                    '<td class="mb-wide">' + clock(h.used) + (h.timed ? '' : ' (untimed)') + '</td>' +
                    '<td>' + (h.review ? '<button type="button" class="mk-btn mb-review" data-act="review" data-paper="' + h.paper + '" data-part="' + h.part + '" aria-label="' + (h.waiting ? 'Finish marking ' : 'Review ') + titleOf(h.paper, h.part) + '">' + (h.waiting ? 'Finish marking' : 'Review') + '</button>' : '') + '</td></tr>';
            }).join('') + '</tbody></table></div><p class="mb-fine">You can review your latest attempt at each paper and part.</p></div>';
    }

    function setup() {
        stopTimer();
        var now = current(), past = pastAttempts(), what = PARTS[PART];
        var html = '';
        root._result = null;
        if (now) {
            var shown = P.paper, shownPart = PART;
            usePaper(now.paper, now.part);
            var done = progress(now), items = ITEMS.length;
            usePaper(shown, shownPart);
            var left = now.deadline ? (now.deadline - Date.now()) / 1000 : null;
            html += '<div class="mk-resume"><div><strong>In progress: ' + titleOf(now.paper, now.part) + '.</strong> ' + done + ' of ' + items + ' done' +
                (left !== null ? (left > 0 ? ', ' + clock(left) + ' left. The clock is still running.' : '. The time has run out.') : ', untimed.') + '</div>' +
                '<div class="mk-resume-btns"><button type="button" class="mk-btn primary" data-act="resume">' + (left !== null && left <= 0 ? 'See my result' : 'Resume') + '</button>' +
                '<button type="button" class="mk-btn" data-act="discard">Discard it</button></div></div>';
        }
        var pickLine = function (on, text) {
            return '<span class="mb-paper-pick"><i class="' + (on ? 'fas fa-circle-check' : 'far fa-circle') + '" aria-hidden="true"></i> ' + (on ? 'Selected' : text) + '</span>';
        };
        html += '<div class="mk-card"><h2>Choose a paper</h2><div class="mb-papers" role="group" aria-label="Choose a paper">' +
            PAPERS.map(function (pp) {
                var on = pp.paper === P.paper;
                return '<button type="button" class="mb-paper' + (on ? ' on' : '') + '" data-act="paper" data-paper="' + pp.paper + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                    '<span class="mb-sec-tag">Paper ' + pp.paper + '</span>' +
                    '<span class="mb-paper-tasks">' + pp.tasks.map(function (t) { return '<span><em>' + t.kind + ' · ' + t.marks + ' marks</em>' + t.title + '</span>'; }).join('') + '</span>' +
                    pickLine(on, 'Choose Paper ' + pp.paper) + '</button>';
            }).join('') + '</div>' +
            '<p class="mb-fine mb-papers-note">Each paper also has its own ' + P.mcq.length + ' multiple-choice questions. The papers share no questions and no tasks, so you can sit them in either order.</p></div>';

        var about = {
            full: 'All ' + P.mcq.length + ' questions, then the ' + P.tasks.length + ' tasks, on one clock. The same format as the Final Assessment.',
            mcq: P.mcq.length + ' multiple-choice questions on AI concepts. Most take two or three steps of reasoning.',
            tasks: P.tasks.length + ' Python tasks that get harder as you go. Each has parts that build on one another.'
        };
        html += '<div class="mk-card"><h2>Choose how much to do</h2><div class="mb-papers mb-parts-pick" role="group" aria-label="Choose how much to do">' +
            PART_ORDER.map(function (part) {
                var on = part === PART, max = maxOf(P.paper, part).total;
                var last = past.filter(function (h) { return h.paper === P.paper && h.part === part && !h.waiting; })[0];
                return '<button type="button" class="mb-paper' + (on ? ' on' : '') + '" data-act="part" data-part="' + part + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                    '<span class="mb-sec-tag">' + PARTS[part].tag + '</span>' +
                    '<span class="mb-part-title">' + PARTS[part].name + '</span>' +
                    '<span class="mb-part-about">' + about[part] + '</span>' +
                    '<span class="mb-chips"><span>' + max + ' marks</span><span>' + duration(PARTS[part].minutes) + '</span>' +
                    (last ? '<span class="mb-lastscore">Last score ' + last.total + '</span>' : '') + '</span>' +
                    pickLine(on, 'Choose this') + '</button>';
            }).join('') + '</div>' +
            '<label class="mk-timed"><input type="checkbox" id="mb-timed"' + (wantTimed ? ' checked' : '') + '><span>Run the ' + duration(what.minutes, true) + ' clock. Untick to practise without a time limit.</span></label></div>';

        var base = root.getAttribute('data-base') || '';
        if (P.colab && what.tasks) html += '<div class="mk-card"><h2>Two ways to practise programming</h2><div class="mb-sections">' +
            '<div class="mb-section mb-way"><span class="mb-sec-tag">In this page</span><strong><i class="fas fa-globe" aria-hidden="true"></i> In your browser, with NumPy</strong>' +
            '<p>Nothing to install or sign in to. The tasks run on the clock you choose here, and your code is marked when you submit. Start below.</p></div>' +
            '<div class="mb-section mb-way"><span class="mb-sec-tag alt">In a notebook</span><strong><i class="fas fa-fire" aria-hidden="true"></i> In Google Colab, with PyTorch</strong>' +
            '<p>A PyTorch extension that uses the same three scenarios. The work is different: you build and train a small CNN and an embedding model, so its score is separate from this page. First know how to use tensors, <code>nn.Module</code> and a training loop. You need a Google account. The notebook marks each part as you go and is not timed.</p>' +
            '<p class="mb-way-links"><a class="mk-btn" href="' + P.colab + '" target="_blank" rel="noopener"><i class="fas fa-up-right-from-square" aria-hidden="true"></i> Open in Colab</a>' +
            '<a class="mk-btn" href="' + base + P.notebook + '" download><i class="fas fa-download" aria-hidden="true"></i> Download the notebook</a></p></div></div></div>';
        if (what.tasks) html += '<div class="mk-card"><h2>Warm up first (optional)</h2>' +
            '<p class="mb-fine mb-warm-lead">One short pen-and-paper exercise for each task in Paper ' + P.paper + '. They use small numbers and different examples from the tasks, are not timed and are not marked.</p>' +
            P.tasks.map(function (t) {
                return '<details class="mb-more mb-warm"><summary>Before Task ' + t.n + ': ' + t.warm.title + '</summary>' + t.warm.html +
                    '<details class="mb-warm-answer"><summary>Show the answers</summary>' + t.warm.answer + '</details>' +
                    '<p class="mb-fine">Not sure about any of this? Read the <a href="' + base + 'ai-ml-dl/' + t.topic + '.html">' + t.kind + ' guide</a> before you start the clock.</p></details>';
            }).join('') + '</div>';
        html += '<div class="mk-go"><p id="mb-gotext">' + goText() + '</p>' +
            '<button type="button" class="mk-btn primary big" data-act="start"><i class="fas fa-play" aria-hidden="true"></i> ' + { full: 'Start the full paper', mcq: 'Start the questions', tasks: 'Start the tasks' }[PART] + '</button></div>';
        if (!P.colab && what.tasks) html += '<p class="mb-fine mb-about">Paper ' + P.paper + ' is done in this page with NumPy. The PyTorch extension in Google Colab uses the Paper 1 scenarios only.</p>';
        html += '<ul class="mk-rules' + (what.tasks ? '' : ' mb-two') + '"><li><i class="fas fa-eye-slash" aria-hidden="true"></i>No ' + (what.tasks ? (what.mcq ? 'answers, marks' : 'marks') + ' or model solutions' : 'answers or marks') + ' until you submit.</li>' +
            (what.tasks ? '<li><i class="fas fa-terminal" aria-hidden="true"></i>You can run your code as often as you like. It is marked after you submit.</li>' : '') +
            (!canStore() ? '<li class="mk-warn"><i class="fas fa-triangle-exclamation" aria-hidden="true"></i>This browser is not letting the page save. Keep the page open until you finish: a refresh will lose your work.</li></ul>' :
            '<li><i class="fas fa-floppy-disk" aria-hidden="true"></i>Your ' + (what.tasks ? (what.mcq ? 'answers and code are' : 'code is') : 'answers are') + ' saved on this device, so a refresh will not lose ' + (what.mcq ? 'them' : 'it') + '.</li></ul>');
        html += '<p class="mb-fine mb-about">The official length and marks of the NOAI Final Assessment have not been published. The time limits and the split of marks here are our own choices for practice.' +
            (what.tasks ? ' The tasks use NumPy because it runs in a browser; the real assessment may ask for other libraries, such as PyTorch.' : '') + '</p>';
        root.innerHTML = html + historyCard();
    }

    /* ================= the paper ================= */
    var S = null;    // the paper being sat
    var runToken = 0;
    var saved = true;    // whether the last save of the paper worked
    var ran = {};    // the outcome of the last run of each task: { code, res }

    function progress(s) {
        var n = 0;
        ITEMS.forEach(function (it) {
            if (it.kind === 'q') { if (it.ref.id in s.answers) n++; }
            else if (attempted(it.ref, s.code[it.ref.id])) n++;
        });
        return n;
    }
    function save() {
        clearTimeout(saveTimer);
        if (!S) return;
        var ok = write(K_NOW, S);
        if (!ok && saved) announce('Your work is not being saved. Keep this page open.');
        saved = ok;
        var box = root.querySelector('#mk-nosave');
        if (box) box.hidden = ok;
    }
    // ask before leaving when leaving would lose work
    window.addEventListener('beforeunload', function (e) {
        if ((S && !saved) || (unsaved && root._result === unsaved)) { e.preventDefault(); e.returnValue = ''; }
    });

    function start(timed) {
        var order = {};
        MCQ.forEach(function (q) { order[q.id] = shuffle([0, 1, 2, 3]); });
        var seconds = PARTS[PART].minutes * 60;
        S = { v: 1, paper: P.paper, part: PART, started: Date.now(), timed: timed, seconds: seconds,
              deadline: timed ? Date.now() + seconds * 1000 : null,
              order: order, answers: {}, flags: {}, code: {}, at: 0 };
        write(K_NOW, null);    // so that an older attempt cannot come back if this one cannot be saved
        saved = true;
        ran = {};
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
            '<p class="mk-nosave" id="mk-nosave" hidden><i class="fas fa-triangle-exclamation" aria-hidden="true"></i> <span><strong>Your work is not being saved.</strong> Keep this page open until you submit: a refresh will lose it.' + (TASKS.length ? ' Copy any code you want to keep.' : '') + '</span></p>' +
            '<div class="mk-paper"><div id="mk-q"></div>' +
            '<details class="mk-nav" id="mk-nav"' + (window.innerWidth > 700 ? ' open' : '') + '><summary>Paper overview <span id="mk-navsum"></span></summary>' +
            (MCQ.length ? '<p class="mb-navlabel">Section 1: questions</p><div class="mk-grid" id="mk-grid1"></div>' : '') +
            (TASKS.length ? '<p class="mb-navlabel">Section 2: programming tasks</p><div class="mk-grid mb-taskgrid" id="mk-grid2"></div>' : '') +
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
        if (g1) root.querySelector('#mk-grid1').innerHTML = g1;
        if (g2) root.querySelector('#mk-grid2').innerHTML = g2;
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
                    '<p class="mb-fine">Run shows what your code prints. It does not mark your code: that happens after you submit. Fix any error it shows. If a line outside your functions fails, your functions are still marked, but code that Python cannot read (a SyntaxError) gets no marks. Ctrl + Enter also runs it. The Tab key moves on to the buttons; use Indent to add four spaces.</p>' +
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
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                run();
            }
        });
        if (window.PyLab) window.PyLab.indenting(area, lab.querySelector('.pylab-reset'));
        function run() {
            if (!window.PyLab) { stat.textContent = 'Python could not be loaded on this page.'; return; }
            var mine = ++runToken, btn = lab.querySelector('[data-act="run"]');
            var code = area.value;
            btn.disabled = true;
            window.PyLab.exec({
                code: code, check: '', params: { _setup: t.setup }, packages: ['numpy'],
                stale: function () { return mine !== runToken; },
                onStage: function (s) { if (mine === runToken) stat.textContent = STAGES[s] || ''; }
            }).then(function (res) {
                if (mine !== runToken || !res) return;
                ran[t.id] = { code: code, res: res };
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

    /* ---------- handing in: first check that the code of each task runs at all ---------- */
    // Marking skips a line outside the functions that fails, so only code that Python cannot read costs every part.
    function outcome(res) {
        if (infrastructure(res)) return { state: 'unknown', html: 'Python did not load, so this could not be checked.' };
        if (res.syntax) return { state: 'bad', html: 'Python cannot read your code. <code>' + esc(res.error) + '</code>' };
        if (res.stopped) return { state: 'warn', html: 'Your code does not finish within 15 seconds. If you submit it like this, only your functions are marked.' };
        if (res.error) return { state: 'warn', html: 'Your code stops with an error. <code>' + esc(res.error) + '</code> If the error is in a line outside your functions, they can still get their marks. If it is inside a function, that part may get 0.' };
        return { state: 'ok', html: 'Your code runs. Whether it is right is marked after you submit.' };
    }
    function askSubmit() {
        var open = ITEMS.length - progress(S);
        var lose = 'You cannot change your ' + (!TASKS.length ? 'answers' : !MCQ.length ? 'code' : 'answers or code') + ' afterwards.';
        var left = open ? 'You have ' + open + (open === 1 ? ' item' : ' items') + ' not done. ' : '';
        var box = document.createElement('dialog');
        if (!box.showModal) { if (window.confirm(left + 'Submit now? ' + lose)) finish(false); return; }
        var todo = window.PyLab ? TASKS.filter(function (t) { return attempted(t, S.code[t.id]); }) : [];
        var from = document.activeElement, mine = ++runToken, waiting = todo.length, bad = 0, warned = 0;
        // a run that was still going belongs to the page behind this box
        var runBtn = root.querySelector('#mb-lab [data-act="run"]'), runStat = root.querySelector('#mb-lab .pylab-status');
        if (runBtn) { runBtn.disabled = false; runStat.textContent = ''; }
        box.className = 'mb-submit';
        box.setAttribute('aria-labelledby', 'mb-submit-h');
        box.innerHTML = '<h2 id="mb-submit-h">Submit now?</h2><p>' + (left ? '<strong>' + left.trim() + '</strong> ' : '') + lose + '</p>' +
            (todo.length ? '<ul class="mb-runs">' + todo.map(function (t) {
                return '<li data-task="' + t.id + '"><strong>Task ' + t.n + '</strong><span>Checking that your code runs…</span></li>';
            }).join('') + '</ul>' : '') +
            '<p class="sr-only" role="status"></p>' +    // the page's own live region is out of reach while this box is open
            '<div class="mb-submit-btns"><button type="button" class="mk-btn" data-act="keepgoing" autofocus>Go back</button>' +
            '<button type="button" class="mk-btn primary" data-act="handin"></button></div>';
        var hand = box.querySelector('[data-act="handin"]');
        var label = function () { hand.textContent = waiting ? 'Submit without waiting' : bad + warned ? 'Submit anyway' : 'Submit'; };
        var tell = function (t, res) {
            var o = outcome(res), li = box.querySelector('[data-task="' + t.id + '"]');
            waiting--;
            if (o.state === 'bad') bad++;
            if (o.state === 'warn') warned++;
            li.className = o.state;
            li.querySelector('span').innerHTML = o.html + (o.state === 'bad' ? ' If you submit it like this, <strong>every part of Task ' + t.n + ' gets 0 marks</strong>.' : '');
            if (o.state === 'bad' || o.state === 'warn') li.insertAdjacentHTML('beforeend', '<button type="button" class="mk-btn" data-act="fixtask" data-task-n="' + t.n + '">Go to Task ' + t.n + '</button>');
            label();
            if (!waiting) box.querySelector('[role="status"]').textContent = 'Check finished.' + (bad + warned ? ' ' + (bad + warned) + (bad + warned === 1 ? ' task has a problem.' : ' tasks have problems.') : '');
        };
        box._close = function (stay) {
            if (!box.isConnected) return;
            if (mine === runToken) runToken++;    // drop checks that have not started
            box.close();
            box.remove();
            if (stay && from && root.contains(from)) from.focus({ preventScroll: true });
        };
        box.addEventListener('cancel', function (e) { e.preventDefault(); box._close(true); });    // the Esc key
        box.addEventListener('close', function () { box._close(!!S); });
        root.appendChild(box);
        label();
        box.showModal();
        todo.forEach(function (t) {
            var code = S.code[t.id];
            if (ran[t.id] && ran[t.id].code === code && !infrastructure(ran[t.id].res)) { tell(t, ran[t.id].res); return; }
            window.PyLab.exec({
                code: code, check: '', params: { _setup: t.setup }, packages: ['numpy'],
                stale: function () { return mine !== runToken; }
            }).then(function (res) {
                if (!res) return;
                ran[t.id] = { code: code, res: res };
                if (mine === runToken) tell(t, res);
            });
        });
    }

    function finish(timeUp) {
        if (!S) return;
        stopTimer();
        clearTimeout(saveTimer);
        runToken++;
        var end = S.deadline ? Math.min(Date.now(), S.deadline) : Date.now();
        var R = { v: 1, paper: P.paper, part: PART, at: Date.now(), timed: S.timed, seconds: S.seconds, used: Math.round((end - S.started) / 1000),
                  timeUp: !!timeUp, order: S.order, answers: S.answers, flags: S.flags, code: S.code, marks: {}, notes: {}, logged: false };
        write(K_NOW, null);
        keep(R);
        S = null;
        results(R);
        toTop();
        mark(R);
    }

    /* ================= marking the tasks ================= */
    var marking = false;
    function tasksOf(R) { return PARTS[partOf(R.part)].tasks ? (paperOf(R.paper) || P).tasks : []; }
    function mcqOf(R) { return PARTS[partOf(R.part)].mcq ? (paperOf(R.paper) || P).mcq : []; }
    function unmarked(R) { return tasksOf(R).filter(function (t) { return !R.marks[t.id]; }); }
    function infrastructure(res) {
        return !!res.error && /^Python (took too long to load|could not start)/.test(res.error);
    }

    function mark(R) {
        var todo = unmarked(R);
        if (!todo.length) { log(R); return; }
        if (marking) return;    // the attempt on screen is picked up when the one being marked is finished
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
        var define = {};    // tasks whose code does not finish by itself: only their functions are run
        if (!R.notes) R.notes = {};
        var next = function () {
            if (failed || i >= jobs.length) {
                marking = false;
                if (!failed) todo.forEach(function (t) { if (got[t.id]) R.marks[t.id] = got[t.id]; });
                keep(R);
                if (!failed) log(R);
                var open = root._result;
                if (sameAttempt(open, R)) {
                    results(R);
                    if (failed) note('Python did not load, so your code has not been marked yet. Check your internet connection.', true);
                } else if (open && unmarked(open).length) {
                    if (failed) note('Python did not load, so your code has not been marked yet. Check your internet connection.', true); else mark(open);
                } else {
                    var past = root.querySelector('#mb-past');
                    if (past && !past.contains(document.activeElement)) past.outerHTML = historyCard();
                }
                return;
            }
            var job = jobs[i++];
            note('Marking your code: Task ' + job.t.n + ', part (' + job.p.id + ')…', false);
            window.PyLab.exec({
                code: R.code[job.t.id], check: job.t.check, params: { _setup: job.t.setup, _part: job.p.id }, packages: ['numpy'],
                mode: define[job.t.id] ? 'define' : 'mark',
                onStage: function (s) { if (s === 'starting' || s === 'packages') note('Marking your code: ' + STAGES[s], false); }
            }).then(function (res) {
                if (!res || infrastructure(res)) { failed = true; next(); return; }
                if (res.stopped && res.during === 'code' && !define[job.t.id]) {
                    define[job.t.id] = true;
                    R.notes[job.t.id] = { text: 'Your code did not finish within 15 seconds, so only your functions were run and marked.' };
                    i--;    // the same part again
                    next();
                    return;
                }
                if (res.warning && !R.notes[job.t.id]) {
                    R.notes[job.t.id] = { text: 'Code outside your functions stopped with an error. That line was skipped, and the rest of your code was still marked.', error: res.warning };
                }
                var r;
                if (res.check === true) r = { ok: true, msg: 'Passed every check.' };
                else if (res.check === false) r = { ok: false, msg: res.hint || 'Did not pass the checks.' };
                else if (res.syntax) r = { ok: false, msg: 'Python could not read your code, so this part could not be marked. ' + res.error };
                else if (res.stopped) r = { ok: false, msg: 'Your code did not finish within 15 seconds when this part was tested.' };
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
        var right = 0, blank = 0, qs = mcqOf(R);
        qs.forEach(function (q) {
            if (!(q.id in R.answers)) blank++; else if (R.answers[q.id] === q.c) right++;
        });
        var s2 = 0, pending = false;
        tasksOf(R).forEach(function (t) {
            var m = R.marks[t.id];
            if (!m) { pending = true; return; }
            t.parts.forEach(function (p, k) { if (m[k] && m[k].ok) s2 += p.marks; });
        });
        return { right: right, blank: blank, wrong: qs.length - right - blank, s1: right * D.mcqMarks, s2: s2, pending: pending };
    }
    function log(R) {
        if (R.logged || unmarked(R).length) return;
        var sc = score(R), hist = read(K_HIST) || [];
        hist.unshift({ at: R.at, paper: R.paper, part: partOf(R.part), total: sc.s1 + sc.s2, s1: sc.s1, s2: sc.s2, used: R.used, timed: R.timed });
        write(K_HIST, hist.slice(0, 20));
        R.logged = true;
        keep(R);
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
        usePaper(R.paper, R.part);
        var sc = score(R), total = sc.s1 + sc.s2, max = S1_MAX + S2_MAX, p = pct(total, max);
        var base = root.getAttribute('data-base') || '';
        var byTopic = {};
        MCQ.forEach(function (q) {
            var g = byTopic[q.t] || (byTopic[q.t] = { right: 0, total: 0 });
            g.total++;
            if (R.answers[q.id] === q.c) g.right++;
        });
        var flaggedQ = MCQ.filter(function (q, i) { return R.flags[i]; }).length;

        var other = { mcq: 'tasks', tasks: 'mcq' }[PART];
        var ring = !sc.pending ? { p: p, big: total, small: 'of ' + max + ' marks' }
            : MCQ.length ? { p: pct(sc.s1, max), big: sc.s1, small: 'of ' + S1_MAX + ' so far' } : { p: 0, big: '…', small: 'being marked' };
        var head = sc.pending ? (MCQ.length ? 'Section 1 is marked.' : 'Your code is being marked.')
            : p >= 80 ? 'Excellent work.' : p >= 60 ? (other ? 'Solid work.' : 'A solid paper.') : p >= 40 ? 'A good start.' : 'Keep going.';
        var others = PAPERS.filter(function (pp) { return pp.paper !== P.paper; }).map(function (pp) { return 'Paper ' + pp.paper; }).join(' and ');
        var html = '<div class="mk-score"><div class="mk-ring" style="--p:' + ring.p + '"><span><strong>' + ring.big + '</strong><small>' + ring.small + '</small></span></div>' +
            '<div><p class="mb-which">' + titleOf(P.paper, PART) + '</p><h2>' + (R.timeUp ? 'Time is up. ' : '') + head + '</h2>' +
            '<p class="mk-facts">' + (MCQ.length ? '<span><i class="fas fa-list-check" aria-hidden="true"></i> Section 1: ' + sc.s1 + ' of ' + S1_MAX + '</span>' : '') +
            (TASKS.length ? '<span><i class="fas fa-laptop-code" aria-hidden="true"></i> Section 2: ' + (sc.pending ? 'being marked' : sc.s2 + ' of ' + S2_MAX) + '</span>' : '') +
            '<span><i class="fas fa-stopwatch" aria-hidden="true"></i> ' + clock(R.used) + (R.timed ? ' of ' + clock(R.seconds) : ' (untimed)') + '</span></p>' +
            '<p class="mk-weak">' + (other === 'tasks' ? 'You can do the programming tasks of this paper next, or try ' + others + '.' : other === 'mcq' ? 'You can do the multiple-choice questions of this paper next, or try ' + others + '.'
                : 'A new attempt has the same questions and tasks, with the options in a new order. ' + others + ' has a different set.') + '</p>' +
            '<div class="mk-resume-btns">' + (other ? '<button type="button" class="mk-btn primary" data-act="other" data-part="' + other + '">' +
                (other === 'tasks' ? '<i class="fas fa-laptop-code" aria-hidden="true"></i> Go to the programming tasks' : '<i class="fas fa-list-check" aria-hidden="true"></i> Go to the questions') + '</button>' : '') +
            '<button type="button" class="mk-btn' + (other ? '' : ' primary') + '" data-act="new"><i class="fas fa-rotate" aria-hidden="true"></i> New attempt</button>' +
            (other ? '' : '<a class="mk-btn" href="' + base + 'mocka.html"><i class="fas fa-stopwatch" aria-hidden="true"></i> Round A timed mock</a>') + '</div></div></div>';

        if (unsaved === R) html = '<p class="mk-nosave"><i class="fas fa-triangle-exclamation" aria-hidden="true"></i> <span><strong>This result could not be saved.</strong> Review it' + (TASKS.length ? ', and copy any code you want to keep,' : '') + ' before you leave this page.</span></p>' + html;
        html += '<div class="mb-marking" id="mb-marking" hidden></div>';

        if (TASKS.length) html += '<div class="mk-card"><h2>Section 2: programming tasks</h2>' + TASKS.map(function (t) {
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
                (R.notes && R.notes[t.id] ? '<p class="mb-skipped"><i class="fas fa-circle-info" aria-hidden="true"></i> ' + esc(R.notes[t.id].text) + (R.notes[t.id].error ? '<code>' + esc(R.notes[t.id].error) + '</code>' : '') + '</p>' : '') +
                '<details class="mb-more"><summary>The task</summary>' + statement(t) + '</details>' +
                '<details class="mb-more"><summary>Your code</summary><pre class="mb-py mb-code">' + esc(code) + '</pre></details>' +
                '<details class="mb-more"><summary>Model solution</summary><pre class="mb-py mb-code">' + esc(t.solution) + '</pre></details></div>';
        }).join('') + (P.solutions ? '<div class="mb-solutions"><h3>Trying the PyTorch extension?</h3>' +
            '<p>The solutions notebook has a worked PyTorch answer for every part. Try the tasks notebook first.</p>' +
            '<p class="mb-way-links"><a class="mk-btn" href="' + P.colabSolutions + '" target="_blank" rel="noopener"><i class="fas fa-up-right-from-square" aria-hidden="true"></i> Open the solutions in Colab</a>' +
            '<a class="mk-btn" href="' + base + P.solutions + '" download><i class="fas fa-download" aria-hidden="true"></i> Download the solutions</a></p></div>' : '') + '</div>';

        if (MCQ.length) html += '<div class="mk-card"><h2>Section 1 by topic</h2>' + TOPIC_ORDER.map(function (k) {
            return barRow('<a href="' + base + 'ai-ml-dl/' + k + '.html">' + TOPIC_NAME[k] + '</a>', byTopic[k].right, byTopic[k].total, 'ai');
        }).join('') + '</div>';

        if (MCQ.length) html += '<div class="mk-card"><h2>Review Section 1</h2><div class="mk-filter" role="group" aria-label="Show">' +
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
        if (act === 'paper' || act === 'part') {
            if (act === 'paper') usePaper(Number(btn.getAttribute('data-paper')), PART); else usePaper(P.paper, btn.getAttribute('data-part'));
            write(K_PICK, P.paper);
            write(K_PART, PART);
            setup();
            var picked = root.querySelector('.mb-paper.on[data-act="' + act + '"]');
            if (picked) picked.focus({ preventScroll: true });
        } else if (act === 'start') {
            var busy = current();
            if (busy && !window.confirm('This will discard your attempt in progress (' + titleOf(busy.paper, busy.part) + '). Continue?')) return;
            start(root.querySelector('#mb-timed').checked);
            toTop();
            focusItem();
        } else if (act === 'resume') {
            S = current();
            if (!S) { setup(); return; }
            usePaper(S.paper, S.part);
            if (S.deadline && S.deadline <= Date.now()) finish(true); else { paper(); toTop(); focusItem(); }
        } else if (act === 'discard') {
            if (window.confirm('Discard the attempt in progress? Your work on it will be lost.')) { write(K_NOW, null); setup(); }
        } else if (act === 'review') {
            var old = stored(Number(btn.getAttribute('data-paper')), btn.getAttribute('data-part'));
            if (old) { results(old); toTop(); mark(old); }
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
            if (!root.querySelector('dialog')) askSubmit();
        } else if (act === 'keepgoing' || act === 'handin' || act === 'fixtask') {
            var ask = btn.closest('dialog'), n = Number(btn.getAttribute('data-task-n'));
            ask._close(act === 'keepgoing');
            if (!S) return;
            if (act === 'handin') finish(false);
            else if (act === 'fixtask') {
                ITEMS.forEach(function (it, i) { if (it.kind === 't' && it.ref.n === n) show(i); });
                var lab2 = root.querySelector('#mb-lab');
                lab2.scrollIntoView({ block: 'start' });
                window.scrollBy(0, -(barOffset() + root.querySelector('#mk-bar').offsetHeight + 12));
                lab2.querySelector('textarea').focus({ preventScroll: true });
            }
        } else if (act === 'new' || act === 'other') {
            if (act === 'other') usePaper(P.paper, btn.getAttribute('data-part'));
            write(K_PICK, P.paper);
            write(K_PART, PART);
            setup();
            toTop();
            var go2 = root.querySelector('[data-act="start"]');
            var gap = go2.getBoundingClientRect().bottom - window.innerHeight + 24;
            if (gap > 0) window.scrollBy(0, gap);    // the choice is already made, so bring Start into view
            go2.focus({ preventScroll: true });
        }
        else if (act === 'remark' && root._result) { mark(root._result); }
    });
    root.addEventListener('change', function (e) {
        if (e.target.id !== 'mb-timed') return;
        wantTimed = e.target.checked;
        root.querySelector('#mb-gotext').innerHTML = goText();
    });
    function focusItem() {
        var q = root.querySelector('#mk-q');
        if (!q) return;
        var top = q.getBoundingClientRect().top, bar = root.querySelector('#mk-bar');
        var clear = barOffset() + (bar ? bar.offsetHeight : 0) + 10;
        if (top < clear || top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + top - clear });
        var first = q.querySelector('.option');
        if (!first) { q.setAttribute('tabindex', '-1'); first = q; }    // a task: start from its heading
        first.focus({ preventScroll: true });
    }
    // keep the latest keystrokes if the page is closed within the save delay
    window.addEventListener('pagehide', function () { if (S) save(); });

    // the single saved result from before the parts existed becomes the latest full-paper result
    var before = read(K_LAST);
    if (before && before.v === 1 && paperOf(before.paper)) { before.part = 'full'; keep(before); }
    write(K_LAST, null);

    var open = current(), pick = read(K_PICK);
    if (open) usePaper(open.paper, open.part); else usePaper(paperOf(pick) ? pick : PAPERS[0].paper, read(K_PART));
    setup();
})();
