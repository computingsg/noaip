/* SG NOAI Prep: Python labs that run in the browser with Pyodide.
   Python runs in a web worker, so a loop that never ends can be stopped. */
(function () {
    'use strict';

    var PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
    var RUN_LIMIT_MS = 15000;      // time allowed for the learner's code itself
    var LOAD_LIMIT_MS = 120000;    // time allowed for Python and packages to download
    var COLOURS = ['#0f766e', '#ea580c', '#4f46e5', '#be123c', '#0369a1', '#65a30d'];

    var PRELUDE = String.raw`
import ast, sys, io, json, math, traceback

_charts = []
_axes = {}

# Limits that apply while the code runs, so that a loop which prints or draws without end cannot fill the memory.
_OUT_KEEP = 50000      # characters of printed text kept for the checks
_OUT_SHOW = 8000       # characters of it shown on the page
_CHARTS_MAX = 40       # lines, sets of points, bar charts and grids in one run
_POINTS_MAX = 5000     # points in one line or set of points
_BARS_MAX = 100
_GRID_MAX = 128        # rows or columns of one grid
_CELLS_MAX = 40000     # squares in all the grids of one run
_notes = []

class _Out(io.TextIOBase):
    """Keeps the first part of what is printed and only counts the rest."""
    def __init__(self):
        self.parts = []
        self.size = 0

    def writable(self):
        return True

    def write(self, s):
        if not isinstance(s, str):
            raise TypeError('write() needs a string, not ' + type(s).__name__)
        room = _OUT_KEEP - self.size
        if room > 0:
            self.parts.append(s[:room])
        self.size += len(s)
        return len(s)

    def text(self):
        return ''.join(self.parts)

def _note(text):
    if text not in _notes:
        _notes.append(text)

def _full():
    if len(_charts) < _CHARTS_MAX:
        return False
    _note('Only the first %d lines, bar charts and grids are shown.' % _CHARTS_MAX)
    return True

def _num(v):
    try:
        f = float(v)
    except Exception:
        return None
    return f if math.isfinite(f) else None

def _seq(a):
    return [_num(v) for v in a]

def plot(x, y=None, label=None, kind='line'):
    """Draw a line through the points. plot(y) uses 0, 1, 2, ... for x."""
    if _full():
        return
    if y is None:
        y = x
        x = range(len(y))
    x = _seq(x)
    y = _seq(y)
    if len(x) != len(y):
        raise ValueError('plot needs the same number of x and y values, but got %d and %d' % (len(x), len(y)))
    if len(x) > _POINTS_MAX:
        gap = math.ceil(len(x) / _POINTS_MAX)
        _note('A chart with %d points is drawn with one point in every %d, so that the page stays quick.' % (len(x), gap))
        x = x[::gap]
        y = y[::gap]
    _charts.append({'type': 'xy', 'kind': kind, 'label': label, 'x': x, 'y': y})

def scatter(x, y, label=None):
    """Draw separate points."""
    plot(x, y, label, 'scatter')

def axes(xlabel='', ylabel='', title='', equal=False):
    """Label the chart. equal=True gives both axes the same scale."""
    _axes.update({'xlabel': str(xlabel), 'ylabel': str(ylabel), 'title': str(title), 'equal': bool(equal)})

def bars(labels, values, title=''):
    """Draw a bar chart."""
    if _full():
        return
    labels = [str(l) for l in labels]
    values = _seq(values)
    if len(labels) > _BARS_MAX:
        _note('Only the first %d of %d bars are shown.' % (_BARS_MAX, len(labels)))
    _charts.append({'type': 'bars', 'title': str(title), 'labels': labels[:_BARS_MAX], 'values': values[:_BARS_MAX]})

def show_grid(rows, title='', low=None, high=None):
    """Show a 2-D list or array as a grid of grey squares, like a tiny image.
    low and high fix the values shown as black and white."""
    if _full():
        return
    rows = [_seq(r) for r in rows]
    wide = max([len(r) for r in rows], default=0)
    if len(rows) > _GRID_MAX or wide > _GRID_MAX:
        raise ValueError('show_grid can draw up to %d rows and %d columns, but got %d and %d' % (_GRID_MAX, _GRID_MAX, len(rows), wide))
    if sum(len(r) for c in _charts if c['type'] == 'grid' for r in c['rows']) + len(rows) * wide > _CELLS_MAX:
        _note('Only the first grids are shown, because there are too many squares to draw.')
        return
    _charts.append({'type': 'grid', 'title': str(title), 'rows': rows, 'low': _num(low), 'high': _num(high)})

def _short(s):
    return s if len(s) <= 1000 else s[:1000] + '...'

def _describe(e):
    line = None
    if isinstance(e, SyntaxError):
        if e.filename == '<your code>':
            line = e.lineno
        msg = 'SyntaxError: ' + str(e.msg)
    else:
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == '<your code>':
                line = fr.lineno
        msg = type(e).__name__ + (': ' + _short(str(e)) if str(e) else '')
    return ('Line %d: ' % line if line else '') + msg

def _is_definition(node, own):
    """True for an import, a function, a class, or a value worked out without calling the learner's own functions."""
    if isinstance(node, (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
        return True
    return isinstance(node, (ast.Assign, ast.AnnAssign)) and not any(
        isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in own for n in ast.walk(node))

def _run_code(code, ns, mode, out):
    """mode '' runs the code as Python does and stops at the first error.
    mode 'mark' is for marking a mock. A statement that fails, such as an example line under the functions, is
    skipped and reported in out['warning'], and the rest still runs.
    mode 'define' is for code that does not finish. It runs only the imports, functions, classes and plain values."""
    try:
        tree = ast.parse(code, '<your code>')
    except Exception as e:
        out['error'] = _describe(e)
        out['syntax'] = isinstance(e, SyntaxError)
        return
    if not mode:
        try:
            exec(compile(code, '<your code>', 'exec'), ns)
        except (Exception, SystemExit) as e:
            out['error'] = _describe(e)
        return
    own = {n.name for n in tree.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))}
    for node in tree.body:
        if mode == 'define' and not _is_definition(node, own):
            continue
        try:
            exec(compile(ast.Module([node], []), '<your code>', 'exec'), ns)
        except (Exception, SystemExit) as e:
            if out['warning'] is None:
                out['warning'] = _describe(e)

_stage = None    # the page's worker puts a function here that says how far the run has got

def _lab_run(code, check, params, mode=''):
    _charts.clear()
    _axes.clear()
    _notes.clear()
    ns = {'__name__': '__main__', 'plot': plot, 'scatter': scatter, 'axes': axes, 'bars': bars, 'show_grid': show_grid}
    ns.update(json.loads(params))
    given = ns.pop('_setup', None)    # code that prepares data for a task, run before the learner's code
    out = {'error': None, 'syntax': False, 'warning': None, 'check': None, 'hint': None}
    buf = _Out()
    old = sys.stdout
    sys.stdout = buf
    try:
        try:
            if given:
                exec(compile(given, '<given>', 'exec'), ns)
        except Exception as e:
            out['error'] = _describe(e)
        if out['error'] is None:
            _run_code(code, ns, mode, out)
        text = buf.text()
        size = buf.size
        if check and out['error'] is None:
            if _stage:
                _stage('checking')
            ns['_stdout'] = text
            try:
                exec(compile(check, '<check>', 'exec'), ns)
                out['check'] = True
            except AssertionError as e:
                out['check'] = False
                out['hint'] = _short(str(e)) or 'Not quite. Read the task again and compare it with your output.'
            except (Exception, SystemExit) as e:
                out['check'] = False
                out['hint'] = 'When your code was tested, it raised an error. ' + _describe(e)
    finally:
        sys.stdout = old
    if size > _OUT_SHOW:
        text = text[:_OUT_SHOW] + '\n... (output cut short: your code printed %d characters)' % size
    for n in _notes:
        text += ('' if not text or text.endswith('\n') else '\n') + '(' + n + ')'
    out['stdout'] = text
    out['charts'] = list(_charts)
    out['axes'] = dict(_axes)
    return json.dumps(out)
`;

    /* ---------- the worker (this function's source is run inside a Worker) ---------- */
    function workerMain() {
        var pyodide = null, ready = null, runner = null, job = null;
        self.onmessage = async function (e) {
            var m = e.data, running = false;
            job = m.id;
            try {
                if (!ready) {
                    ready = (async function () {
                        importScripts(m.base + 'pyodide.js');
                        pyodide = await loadPyodide({ indexURL: m.base });
                        pyodide.runPython(m.prelude);
                        pyodide.globals.set('_stage', function (s) { self.postMessage({ id: job, stage: s }); });
                        runner = pyodide.globals.get('_lab_run');
                    })();
                }
                await ready;
                if (m.packages && m.packages.length) {
                    self.postMessage({ id: m.id, stage: 'packages' });
                    await pyodide.loadPackage(m.packages, { messageCallback: function () {}, errorCallback: function () {} });
                    // Import now, so that a slow first import is not counted against the learner's time limit.
                    m.packages.forEach(function (name) { pyodide.runPython('import ' + name); });
                }
                self.postMessage({ id: m.id, stage: 'running' });
                running = true;
                var res = runner(m.code, m.check || '', JSON.stringify(m.params || {}), m.mode || '');
                self.postMessage({ id: m.id, done: true, result: res });
            } catch (err) {
                // Python reports the learner's own errors itself, so anything caught here means this copy of Python cannot go on.
                // Before the code has started, it is a download that failed.
                self.postMessage({ id: m.id, done: true, fatal: true, result: JSON.stringify({
                    error: running ? 'Python stopped working while it ran your code, perhaps because the code needed too much memory. Python starts again on the next run.'
                        : 'Python could not start. Check your internet connection and try again.',
                    stdout: '', charts: [], axes: {}, check: null, hint: null
                }) });
            }
        };
    }

    var worker = null, pythonReady = false, seq = 0, current = null, chain = Promise.resolve();

    function killWorker() {
        if (worker) { worker.terminate(); worker = null; }
        pythonReady = false;
    }

    function getWorker() {
        if (!worker) {
            var blob = new Blob(['(' + workerMain.toString() + ')()'], { type: 'text/javascript' });
            worker = new Worker(URL.createObjectURL(blob));
            worker.onmessage = function (e) {
                var m = e.data;
                if (!current || m.id !== current.id) return;
                if (m.stage) { current.stage(m.stage); return; }
                if (m.done) {
                    if (m.fatal) killWorker(); else pythonReady = true;
                    current.finish(JSON.parse(m.result));
                }
            };
            worker.onerror = function (e) {
                killWorker();
                if (current) current.finish({ error: 'Python could not start. Check your internet connection and try again.', stdout: '', charts: [], axes: {}, check: null });
            };
        }
        return worker;
    }

    /* Run one job. Jobs are queued so that only one runs at a time. */
    function exec(job) {
        var run = function () {
            return new Promise(function (resolve) {
                if (job.stale && job.stale()) { resolve(null); return; }
                var id = ++seq, timer = null, t0 = 0;
                var finish = function (res) {
                    clearTimeout(timer);
                    current = null;
                    res.seconds = t0 ? (performance.now() - t0) / 1000 : 0;
                    resolve(res);
                };
                var arm = function (ms, message, during) {
                    clearTimeout(timer);
                    timer = setTimeout(function () {
                        killWorker();
                        finish({ error: message, stdout: '', charts: [], axes: {}, check: null, stopped: true, during: during });
                    }, ms);
                };
                current = {
                    id: id,
                    finish: finish,
                    stage: function (s) {
                        if (job.onStage) job.onStage(s);
                        if (s === 'running') {
                            t0 = performance.now();
                            arm(RUN_LIMIT_MS, 'Stopped: your code ran for more than ' + (RUN_LIMIT_MS / 1000) + ' seconds. Look for a loop that never ends.', 'code');
                        } else if (s === 'checking') {
                            arm(RUN_LIMIT_MS, 'Stopped: your code was still running ' + (RUN_LIMIT_MS / 1000) + ' seconds after the check began. Look for a loop that never ends when your code is given other values.', 'check');
                        }
                    }
                };
                if (job.onStage) job.onStage(pythonReady ? 'queued' : 'starting');
                arm(LOAD_LIMIT_MS, 'Python took too long to load. Check your internet connection and try again.');
                try {
                    getWorker().postMessage({
                        id: id, base: PYODIDE_BASE, prelude: PRELUDE,
                        code: job.code, check: job.check || '', params: job.params || {}, packages: job.packages || [], mode: job.mode || ''
                    });
                } catch (err) {
                    killWorker();
                    finish({ error: 'Python could not start in this browser. Try opening the page from the website instead of a saved file.', stdout: '', charts: [], axes: {}, check: null });
                }
            });
        };
        chain = chain.then(run, run);
        return chain;
    }

    /* ---------- charts ---------- */
    function escapeHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function fmt(v) {
        var a = Math.abs(v);
        if (a !== 0 && (a >= 1e6 || a < 1e-3)) return v.toExponential(1);
        return String(+v.toFixed(a < 1 ? 3 : a < 100 ? 2 : 0));
    }
    function ticks(min, max, n) {
        var span = (max - min) || 1, raw = span / n, step = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / step;
        step *= r >= 7.5 ? 10 : r >= 3.5 ? 5 : r >= 1.5 ? 2 : 1;
        var out = [], v = Math.ceil(min / step - 1e-9) * step;
        for (; v <= max + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
        return out;
    }
    function range(values, pad) {
        var lo = Infinity, hi = -Infinity;
        values.forEach(function (v) { if (v !== null) { if (v < lo) lo = v; if (v > hi) hi = v; } });
        if (lo === Infinity) return null;
        if (lo === hi) { lo -= 1; hi += 1; }
        var p = (hi - lo) * pad;
        return [lo - p, hi + p];
    }

    function xyChart(series, ax) {
        var xs = [], ys = [];
        series.forEach(function (s) { xs = xs.concat(s.x); ys = ys.concat(s.y); });
        var xr = range(xs, 0.04), yr = range(ys, 0.08);
        if (!xr || !yr) return '<p class="pylab-note">Nothing to draw: the values were not ordinary numbers.</p>';
        var W = 560, H = ax.equal ? 420 : 300;
        var m = { l: 58, r: 14, t: ax.title ? 30 : 12, b: ax.xlabel ? 48 : 30 };
        var pw = W - m.l - m.r, ph = H - m.t - m.b;
        if (ax.equal) {
            var unit = Math.max((xr[1] - xr[0]) / pw, (yr[1] - yr[0]) / ph);
            var cx = (xr[0] + xr[1]) / 2, cy = (yr[0] + yr[1]) / 2;
            xr = [cx - unit * pw / 2, cx + unit * pw / 2];
            yr = [cy - unit * ph / 2, cy + unit * ph / 2];
        }
        var X = function (v) { return m.l + (v - xr[0]) / (xr[1] - xr[0]) * pw; };
        var Y = function (v) { return m.t + ph - (v - yr[0]) / (yr[1] - yr[0]) * ph; };
        var g = '';
        ticks(yr[0], yr[1], 5).forEach(function (t) {
            g += '<line class="grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(t).toFixed(1) + '" y2="' + Y(t).toFixed(1) + '"/>' +
                 '<text class="tick" x="' + (m.l - 6) + '" y="' + (Y(t) + 4).toFixed(1) + '" text-anchor="end">' + fmt(t) + '</text>';
        });
        ticks(xr[0], xr[1], 6).forEach(function (t) {
            g += '<line class="grid" y1="' + m.t + '" y2="' + (m.t + ph) + '" x1="' + X(t).toFixed(1) + '" x2="' + X(t).toFixed(1) + '"/>' +
                 '<text class="tick" y="' + (m.t + ph + 16) + '" x="' + X(t).toFixed(1) + '" text-anchor="middle">' + fmt(t) + '</text>';
        });
        g += '<rect class="frame" x="' + m.l + '" y="' + m.t + '" width="' + pw + '" height="' + ph + '"/>';
        var legend = '';
        series.forEach(function (s, i) {
            var c = COLOURS[i % COLOURS.length];
            if (s.kind === 'scatter') {
                for (var k = 0; k < s.x.length; k++) {
                    if (s.x[k] !== null && s.y[k] !== null) g += '<circle cx="' + X(s.x[k]).toFixed(1) + '" cy="' + Y(s.y[k]).toFixed(1) + '" r="3.6" fill="' + c + '" fill-opacity="0.8"/>';
                }
            } else {
                var d = '', pen = false;
                for (var j = 0; j < s.x.length; j++) {
                    if (s.x[j] === null || s.y[j] === null) { pen = false; continue; }
                    d += (pen ? 'L' : 'M') + X(s.x[j]).toFixed(1) + ' ' + Y(s.y[j]).toFixed(1);
                    pen = true;
                }
                g += '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"/>';
            }
            if (s.label) legend += '<span><i style="background:' + c + '"></i>' + escapeHtml(s.label) + '</span>';
        });
        if (ax.title) g += '<text class="title" x="' + (m.l + pw / 2) + '" y="18" text-anchor="middle">' + escapeHtml(ax.title) + '</text>';
        if (ax.xlabel) g += '<text class="label" x="' + (m.l + pw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + escapeHtml(ax.xlabel) + '</text>';
        if (ax.ylabel) g += '<text class="label" transform="translate(14 ' + (m.t + ph / 2) + ') rotate(-90)" text-anchor="middle">' + escapeHtml(ax.ylabel) + '</text>';
        return '<div class="pylab-chart' + (ax.equal ? ' square' : '') + '"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + escapeHtml(ax.title || 'Chart drawn by your code') + '. Described in words below.">' + g + '</svg>' +
               (legend ? '<div class="pylab-legend">' + legend + '</div>' : '') + '</div>';
    }

    function barChart(c) {
        var vals = c.values.map(function (v) { return v === null ? 0 : v; });
        var lo = Math.min.apply(null, vals.concat([0])), hi = Math.max.apply(null, vals.concat([0]));
        if (lo === hi) hi = lo + 1;
        hi += (hi - lo) * 0.12;
        var W = 560, H = 250, m = { l: 50, r: 10, t: c.title ? 30 : 12, b: 34 };
        var pw = W - m.l - m.r, ph = H - m.t - m.b, n = vals.length || 1, band = pw / n, bw = Math.min(band * 0.7, 70);
        var Y = function (v) { return m.t + ph - (v - lo) / (hi - lo) * ph; };
        var g = '';
        ticks(lo, hi, 4).forEach(function (t) {
            g += '<line class="grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(t).toFixed(1) + '" y2="' + Y(t).toFixed(1) + '"/>' +
                 '<text class="tick" x="' + (m.l - 6) + '" y="' + (Y(t) + 4).toFixed(1) + '" text-anchor="end">' + fmt(t) + '</text>';
        });
        vals.forEach(function (v, i) {
            var x = m.l + band * i + (band - bw) / 2, y0 = Y(0), y1 = Y(v);
            g += '<rect x="' + x.toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.abs(y0 - y1).toFixed(1) + '" rx="3" fill="' + COLOURS[i % COLOURS.length] + '"/>' +
                 '<text class="value" x="' + (x + bw / 2).toFixed(1) + '" y="' + (Math.min(y0, y1) - 5).toFixed(1) + '" text-anchor="middle">' + fmt(v) + '</text>' +
                 '<text class="tick" x="' + (x + bw / 2).toFixed(1) + '" y="' + (m.t + ph + 16) + '" text-anchor="middle">' + escapeHtml(c.labels[i].length > 12 && n > 5 ? c.labels[i].slice(0, 11) + '…' : c.labels[i]) + '</text>';
        });
        if (c.title) g += '<text class="title" x="' + (m.l + pw / 2) + '" y="18" text-anchor="middle">' + escapeHtml(c.title) + '</text>';
        return '<div class="pylab-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + escapeHtml(c.title || 'Bar chart drawn by your code') + '. Described in words below.">' + g + '</svg></div>';
    }

    function gridChart(c) {
        var rows = c.rows, nr = rows.length, nc = nr ? rows[0].length : 0;
        if (!nr || !nc) return '';
        var flat = [];
        rows.forEach(function (r) { flat = flat.concat(r); });
        var rg = range(flat, 0) || [0, 1], cell = 30, g = '';
        if (typeof c.low === 'number' && typeof c.high === 'number' && c.high > c.low) rg = [c.low, c.high];
        var whole = flat.every(function (v) { return v === null || Math.abs(v - Math.round(v)) < 1e-9; });
        var numbers = nc <= 12 && nr <= 12;
        rows.forEach(function (r, i) {
            r.forEach(function (v, j) {
                var t = v === null ? 0 : Math.max(0, Math.min(1, (v - rg[0]) / (rg[1] - rg[0]))), shade = Math.round(24 + 216 * t);
                g += '<rect x="' + j * cell + '" y="' + i * cell + '" width="' + cell + '" height="' + cell + '" fill="rgb(' + shade + ',' + shade + ',' + shade + ')"/>';
                if (numbers && v !== null) g += '<text x="' + (j * cell + cell / 2) + '" y="' + (i * cell + cell / 2 + 3.5) + '" text-anchor="middle" fill="' + (t < 0.55 ? '#fff' : '#111') + '">' + (whole ? Math.round(v) : (Math.abs(v) < 10 ? v.toFixed(1) : Math.round(v))) + '</text>';
            });
        });
        return '<figure class="pylab-grid" style="max-width:' + Math.min(nc * 34, 340) + 'px"><svg viewBox="0 0 ' + nc * cell + ' ' + nr * cell + '" role="img" aria-label="' + escapeHtml(c.title || 'Grid drawn by your code') + '. Described in words below.">' + g + '</svg>' +
               (c.title ? '<figcaption>' + escapeHtml(c.title) + '</figcaption>' : '') + '</figure>';
    }

    /* ---------- the same charts in words, made from the same numbers ---------- */
    var LIST_UP_TO = 12;    // small charts give every value
    function seriesWords(s, i, count) {
        var pts = [];
        s.x.forEach(function (x, k) { if (x !== null && s.y[k] !== null) pts.push([x, s.y[k]]); });
        var dots = s.kind === 'scatter';
        var name = s.label || (dots ? 'Points' : 'Line') + (count > 1 ? ' ' + (i + 1) : '');
        var text = '<strong>' + escapeHtml(name) + '</strong>: ';
        if (!pts.length) return text + 'no ordinary numbers to draw.';
        text += pts.length + (pts.length === 1 ? ' point' : ' points') + '. ';
        if (pts.length <= LIST_UP_TO) return text + 'As (x, y): ' + pts.map(function (p) { return '(' + fmt(p[0]) + ', ' + fmt(p[1]) + ')'; }).join(', ') + '.';
        var lo = pts[0], hi = pts[0], left = pts[0][0], right = pts[0][0];
        pts.forEach(function (p) {
            if (p[1] < lo[1]) lo = p;
            if (p[1] > hi[1]) hi = p;
            left = Math.min(left, p[0]);
            right = Math.max(right, p[0]);
        });
        if (dots) return text + 'x runs from ' + fmt(left) + ' to ' + fmt(right) + ' and y from ' + fmt(lo[1]) + ' to ' + fmt(hi[1]) + '.';
        if (lo[1] === hi[1]) return text + 'y stays at ' + fmt(lo[1]) + ' from x = ' + fmt(left) + ' to x = ' + fmt(right) + '.';
        var end = pts[pts.length - 1];
        return text + 'It starts at y = ' + fmt(pts[0][1]) + ' (x = ' + fmt(pts[0][0]) + ') and ends at y = ' + fmt(end[1]) + ' (x = ' + fmt(end[0]) + '). ' +
            'The highest y is ' + fmt(hi[1]) + ', first reached at x = ' + fmt(hi[0]) + '. The lowest y is ' + fmt(lo[1]) + ', first reached at x = ' + fmt(lo[0]) + '.';
    }
    function gridWords(c) {
        var nr = c.rows.length, nc = nr ? c.rows[0].length : 0, flat = [];
        if (!nr || !nc) return '';
        c.rows.forEach(function (r) { flat = flat.concat(r); });
        flat = flat.filter(function (v) { return v !== null; });
        var html = '<p><strong>' + escapeHtml(c.title || 'Grid') + '</strong>: ' + nr + (nr === 1 ? ' row' : ' rows') + ' and ' + nc + (nc === 1 ? ' column' : ' columns') +
            (flat.length ? ', with values from ' + fmt(Math.min.apply(null, flat)) + ' to ' + fmt(Math.max.apply(null, flat)) + '. Higher values are lighter.' : '.') + '</p>';
        if (nr <= LIST_UP_TO && nc <= LIST_UP_TO) {
            html += '<div class="pylab-table" tabindex="0" role="group" aria-label="Values of ' + escapeHtml(c.title || 'the grid') + '"><table>' + c.rows.map(function (r, i) {
                return '<tr><th scope="row">Row ' + i + '</th>' + r.map(function (v) { return '<td>' + (v === null ? 'none' : fmt(v)) + '</td>'; }).join('') + '</tr>';
            }).join('') + '</table></div>';
        }
        return html;
    }
    function chartWords(res) {
        var ax = res.axes || {}, html = '';
        var xy = res.charts.filter(function (c) { return c.type === 'xy'; });
        if (xy.length) {
            if (ax.xlabel || ax.ylabel) html += '<p>' + (ax.xlabel ? 'Across (x): ' + escapeHtml(ax.xlabel) + '. ' : '') + (ax.ylabel ? 'Up (y): ' + escapeHtml(ax.ylabel) + '.' : '') + '</p>';
            html += '<ul>' + xy.map(function (s, i) { return '<li>' + seriesWords(s, i, xy.length) + '</li>'; }).join('') + '</ul>';
        }
        res.charts.forEach(function (c) {
            if (c.type === 'bars') {
                html += '<p><strong>' + escapeHtml(c.title || 'Bars') + '</strong>: ' + c.labels.map(function (l, i) {
                    return escapeHtml(l) + ' ' + (c.values[i] === null || c.values[i] === undefined ? 'none' : fmt(c.values[i]));
                }).join(', ') + '.</p>';
            } else if (c.type === 'grid') html += gridWords(c);
        });
        return html ? '<details class="pylab-words"><summary>' + (res.charts.length > xy.length + (xy.length ? 0 : 1) ? 'These charts' : 'This chart') + ' in words</summary>' + html + '</details>' : '';
    }

    function renderCharts(res) {
        var xy = res.charts.filter(function (c) { return c.type === 'xy'; });
        var html = xy.length ? xyChart(xy, res.axes || {}) : '';
        res.charts.forEach(function (c) { if (c.type === 'bars') html += barChart(c); });
        var grids = res.charts.filter(function (c) { return c.type === 'grid'; }).map(gridChart).join('');
        if (grids) html += '<div class="pylab-grids">' + grids + '</div>';
        return html + chartWords(res);
    }

    /* ---------- wiring up each lab cell ---------- */
    var STAGES = {
        starting: 'Starting Python. The first run can take up to 20 seconds…',
        queued: 'Waiting…',
        packages: 'Loading the libraries this lab needs…',
        running: 'Running…',
        checking: 'Checking…'
    };

    // Tab moves to the next control, as on any page, so nobody using a keyboard gets stuck in the code.
    // Indenting has its own button, Enter keeps the indentation, and Backspace removes four spaces at a time.
    function indenting(area, before) {
        var put = function (from, to, text) {
            area.focus();
            area.setSelectionRange(from, to);
            // execCommand keeps the browser's undo working and fires an input event
            if (!document.execCommand(text ? 'insertText' : 'delete', false, text)) {
                area.setRangeText(text, from, to, 'end');
                area.dispatchEvent(new Event('input'));
            }
        };
        var lineStart = function (at) { return area.value.lastIndexOf('\n', at - 1) + 1; };
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pylab-indent';
        btn.textContent = 'Indent';
        btn.title = 'Add four spaces to the start of the line, or of every selected line';
        btn.addEventListener('click', function () {
            var s = area.selectionStart, end = area.selectionEnd, from = lineStart(s);
            if (s === end) { put(from, from, '    '); area.setSelectionRange(s + 4, s + 4); return; }
            var lines = area.value.slice(from, end).replace(/^/gm, '    ');
            put(from, end, lines);
            area.setSelectionRange(s + 4, from + lines.length);
        });
        before.parentNode.insertBefore(btn, before);
        area.addEventListener('keydown', function (e) {
            if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing) return;
            var s = area.selectionStart, end = area.selectionEnd, line = area.value.slice(lineStart(s), s);
            if (e.key === 'Enter') {
                var pad = /^ */.exec(line)[0] + (/:\s*$/.test(line.replace(/#.*$/, '')) ? '    ' : '');
                if (!pad) return;
                e.preventDefault();
                put(s, end, '\n' + pad);
            } else if (e.key === 'Backspace' && s === end && line && line.length % 4 === 0 && !line.trim()) {
                e.preventDefault();
                put(s - 4, s, '');
            }
        });
    }

    function setup(lab) {
        var area = lab.querySelector('textarea.pylab-code');
        var original = area.value;
        var checkEl = lab.querySelector('script.pylab-check');
        var check = checkEl ? checkEl.textContent : '';
        var packages = (lab.getAttribute('data-packages') || '').split(/\s+/).filter(Boolean);
        var status = lab.querySelector('.pylab-status');
        var out = lab.querySelector('.pylab-out');
        var buttons = lab.querySelectorAll('button');
        var token = 0, debounce = null;

        // Syntax colours: a <pre> with the coloured code sits exactly behind a see-through textarea.
        var wrap = document.createElement('div'), hl = document.createElement('pre');
        wrap.className = 'pylab-editor';
        hl.className = 'pylab-hl';
        hl.setAttribute('aria-hidden', 'true');
        area.parentNode.insertBefore(wrap, area);
        wrap.appendChild(hl);
        wrap.appendChild(area);
        var sync = function () { hl.scrollTop = area.scrollTop; hl.scrollLeft = area.scrollLeft; };
        var paint = function () {
            if (!window.PyHighlight) return;
            // The inner span's padding lets the copy scroll as far as the textarea does when it shows scrollbars.
            hl.innerHTML = '<span class="pylab-hl-in">' + window.PyHighlight.html(area.value) + ' </span>';
            wrap.classList.add('on');
            sync();
        };
        area.addEventListener('scroll', sync);

        var fit = function () { area.rows = Math.max(4, area.value.split('\n').length + 1); paint(); };
        fit();
        // A verdict belongs to the code that was checked. Once the code changes, say so.
        var outdated = function () {
            var v = out.querySelector('.pylab-verdict');
            if (!v || v.classList.contains('stale')) return;
            v.className = 'pylab-verdict stale';
            v.innerHTML = '<strong>Code changed.</strong> This result was for your earlier code. Select Check answer to test it again.';
        };
        var edited = function () { fit(); outdated(); };
        area.addEventListener('input', edited);
        area.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                go(false);
            }
        });

        indenting(area, lab.querySelector('.pylab-reset'));

        var params = function () {
            var p = {};
            lab.querySelectorAll('.pylab-params [data-name]').forEach(function (el) {
                p[el.getAttribute('data-name')] = el.tagName === 'SELECT' ? el.value : Number(el.value);
            });
            return p;
        };

        var show = function (res, checked) {
            var html = '';
            if (res.charts && res.charts.length) html += renderCharts(res);
            if (res.stdout) html += '<pre class="pylab-stdout">' + escapeHtml(res.stdout) + '</pre>';
            if (res.error) html += '<pre class="pylab-error">' + escapeHtml(res.error) + '</pre>';
            if (!res.stdout && !res.error && !(res.charts && res.charts.length)) html += '<p class="pylab-note">Your code ran and printed nothing. Use <code>print()</code> to see a value.</p>';
            if (checked && res.check === true) html += '<div class="pylab-verdict ok"><strong>Correct.</strong> Your code passed every check.</div>';
            else if (checked && res.check === false) html += '<div class="pylab-verdict no"><strong>Not yet.</strong> ' + escapeHtml(res.hint || '') + '</div>';
            else if (checked && res.error) html += '<div class="pylab-verdict no"><strong>Not yet.</strong> Fix the error above, then check again.</div>';
            var wordsOpen = !!out.querySelector('.pylab-words[open]');    // moving a slider must not close them
            out.innerHTML = html;
            if (wordsOpen && out.querySelector('.pylab-words')) out.querySelector('.pylab-words').open = true;
            out.hidden = false;
        };

        function go(withCheck, quiet) {
            var mine = ++token, sent = area.value;
            clearTimeout(debounce);
            if (!quiet) buttons.forEach(function (b) { b.disabled = true; });
            exec({
                code: area.value, check: withCheck ? check : '', params: params(), packages: packages,
                stale: function () { return mine !== token; },
                onStage: function (s) { if (mine === token) status.textContent = STAGES[s] || ''; }
            }).then(function (res) {
                if (mine !== token) return;
                buttons.forEach(function (b) { b.disabled = false; });
                status.textContent = '';
                if (res) show(res, withCheck);
                if (res && withCheck && area.value !== sent) outdated();
            });
        }

        var runBtn = lab.querySelector('.pylab-run'), checkBtn = lab.querySelector('.pylab-checkbtn'), resetBtn = lab.querySelector('.pylab-reset');
        if (runBtn) runBtn.addEventListener('click', function () { go(false); });
        if (checkBtn) checkBtn.addEventListener('click', function () { go(true); });
        if (resetBtn) resetBtn.addEventListener('click', function () {
            token++;
            clearTimeout(debounce);    // a slider moved just before Reset must not run afterwards
            area.value = original;
            fit();
            out.hidden = true;
            out.innerHTML = '';
            status.textContent = '';
            buttons.forEach(function (b) { b.disabled = false; });
            lab.querySelectorAll('.pylab-params [data-name]').forEach(function (el) {
                el.value = el.getAttribute('data-default');
                el.dispatchEvent(new Event('input'));
            });
        });

        lab.querySelectorAll('.pylab-params [data-name]').forEach(function (el) {
            var readout = el.parentNode.querySelector('output');
            var update = function () { if (readout) readout.textContent = el.value; };
            update();
            el.addEventListener('input', function () {
                update();
                // Once Python is loaded, moving a control re-runs the simulation.
                if (pythonReady && !out.hidden) {
                    clearTimeout(debounce);
                    debounce = setTimeout(function () { go(false, true); }, 200);
                }
            });
        });
    }

    function init() { document.querySelectorAll('.pylab').forEach(setup); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

    window.PyLab = { exec: exec, indenting: indenting, charts: renderCharts, repaint: function () { document.querySelectorAll('textarea.pylab-code').forEach(function (a) { a.dispatchEvent(new Event('input')); }); } };
})();
