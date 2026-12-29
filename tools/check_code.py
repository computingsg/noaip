"""Runs the Python of the site the way the browser does, and checks that it is marked correctly.

    python3 tools/check_code.py      needs NumPy and pandas (tools/requirements.txt)

- Every exercise in the study guides: the solution passes and the starter code does not.
- Every simulation runs at the lowest, starting and highest value of each control.
- Every part of the Round B tasks: the model solution passes and the starter code does not.
- Wrong answers that an earlier version accepted by mistake (WRONG and WRONG_TASKS) are still refused.
- A mistake outside the functions does not cost marks in Round B.
It changes nothing. GitHub runs it on every push (.github/workflows/checks.yml).
"""
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
faults = []
count = {'exercises': 0, 'simulations': 0, 'task parts': 0, 'wrong answers': 0}


def read(name):
    return (ROOT / name).read_text(encoding='utf-8')


# The same Python that static/pylab.js sends to the browser.
engine = {}
exec(compile(re.search(r'String\.raw`\n(.*?)`;', read('static/pylab.js'), re.S)[1], 'pylab.js', 'exec'), engine)


def run(code, check='', params=None, mode=''):
    return json.loads(engine['_lab_run'](code, check, json.dumps(params or {}), mode))


def expect(name, result, passes):
    if (result['check'] is True) != passes:
        faults.append(f'{name}: ' + ('should pass, but: ' + str(result['error'] or result['hint']) if passes else 'should not pass, but it does'))


# (page, exercise): changes to the solution, each as (text to find, text to put there). '' to find means add at the end.
WRONG = {
    ('mathematics/calculus.html', 'lab-ex-2'): [('return w - rate * gradient(w)', 'return 3'), ('return w - rate', 'return w + rate')],
    ('mathematics/linear-algebra.html', 'lab-ex-3'): [('', 'best = names[int((ratings @ you).argmax())]')],
    ('mathematics/probability.html', 'lab-ex-1'): [('', 'estimate = 1 / 6\ncount_sevens = lambda rolls: len(rolls) / 6')],
    ('programming/numpy.html', 'lab-ex-1'): [('', 'X_std = np.repeat(X_std[:, :1], 3, axis=1)')],
    ('programming/numpy.html', 'lab-ex-2'): [('', 'best_student = scores[:, 0].argmax()'), ('', 'best_student = scores.max(axis=1).argmax()')],
    ('programming/pandas.html', 'lab-ex-1'): [('> 70', '>= 70')],
    ('programming/pytorch.html', 'lab-ex-2'): [('', 'w = 3\nloss = -5'), ('', 'w = 3\nloss = 0\nhistory = [3]')],
    ('ai-ml-dl/neural-networks.html', 'lab-ex-3'): [('', 'W1 = np.zeros((2, 2))\nW2 = np.zeros(2)\ndef network(x):\n    return float(x[0] != x[1])')],
}
# (paper, task, part, function, what it returns instead; r is the right answer)
WRONG_TASKS = [
    (1, 1, 'b', 'knn_predict', 'r + 0.4'),
    (1, 1, 'c', 'choose_k', '(r[0] + 0.9, r[1])'),
    (1, 2, 'c', 'classify', 'np.asarray(r) + 0.4'),
    (1, 3, 'c', 'predict', 'np.asarray(r) + 0.4'),
    (1, 3, 'd', 'sentiment', 'np.asarray(r) + 0.4'),
    (2, 1, 'a', 'assign', 'r + 0.4'),
    (2, 1, 'c', 'kmeans', '(r[0], r[1] + 0.4, r[2])'),
    (2, 2, 'b', 'nms', '[i + 0.4 for i in r]'),
    (1, 1, 'b', 'knn_predict', 'r * np.nan'),
]


def labs():
    for path in sorted(ROOT.glob('*/*.html')):
        page = path.relative_to(ROOT).as_posix()
        text = path.read_text(encoding='utf-8')
        for block in re.split(r'(?=<div class="pylab )', text)[1:]:
            yield page, re.search(r'id="([^"]+)"', block)[1], block


def check_guides():
    seen = set()
    for page, lab, block in labs():
        name = f'{page} {lab}'
        starter = html.unescape(re.search(r'<textarea[^>]*>(.*?)</textarea>', block, re.S)[1])
        solution = re.search(r'<pre class="pylab-solution">(.*?)</pre>', block, re.S)
        check = re.search(r'<script type="text/x-python" class="pylab-check">(.*?)</script>', block, re.S)
        if check:
            count['exercises'] += 1
            solution = html.unescape(re.sub(r'<[^>]+>', '', solution[1]))    # without the tags that colour comments
            expect(f'{name}, solution', run(solution, check[1]), True)
            expect(f'{name}, starter code', run(starter, check[1]), False)
            for find, put in WRONG.get((page, lab), []):
                seen.add((page, lab))
                count['wrong answers'] += 1
                wrong = solution.replace(find, put) if find else solution + '\n' + put
                if wrong == solution:
                    faults.append(f'{name}: the solution has changed, so update WRONG in tools/check_code.py')
                expect(f'{name}, wrong answer {put!r}', run(wrong, check[1]), False)
        else:
            count['simulations'] += 1
            controls = {}
            for tag in re.findall(r'<(?:input|select)\b[^>]*data-name=[^>]*>', block):
                at = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
                if tag.startswith('<select'):
                    options = re.search(re.escape(tag) + r'(.*?)</select>', block, re.S)[1]
                    controls[at['data-name']] = [at['data-default'], *re.findall(r'<option[^>]*value="([^"]*)"', options)]
                else:
                    controls[at['data-name']] = [float(at[k]) if '.' in at[k] else int(at[k]) for k in ('data-default', 'min', 'max')]
            start = {k: v[0] for k, v in controls.items()}
            for change in [{}] + [{k: x} for k, v in controls.items() for x in v[1:]]:
                result = run(starter, params={**start, **change})
                if result['error']:
                    faults.append(f'{name} with {change or "its starting values"}: {result["error"]}')
    for key in WRONG.keys() - seen:
        faults.append(f'{key[0]} {key[1]}: listed in WRONG but not found')


def check_tasks():
    text = read('static/mockb-data.js')
    papers = {p['paper']: p['tasks'] for p in json.loads(text[text.index('window.MOCKB = ') + 15:].rstrip().rstrip(';'))['papers']}
    for paper, tasks in papers.items():
        for n, task in enumerate(tasks, 1):
            mark = lambda code, part, mode='mark': run(code, task['check'], {'_setup': task['setup'], '_part': part}, mode)
            name = f'Round B paper {paper} task {n}'
            for part in task['parts']:
                count['task parts'] += 1
                expect(f'{name}({part["id"]}), solution', mark(task['solution'], part['id']), True)
                expect(f'{name}({part["id"]}), starter code', mark(task['starter'], part['id']), False)
            first = task['parts'][0]['id']
            broken = mark(task['solution'] + '\nprint(not_yet_defined)\n', first)
            expect(f'{name}, right answer with a broken last line', broken, True)
            if not broken['warning']:
                faults.append(f'{name}: a broken last line gives no warning')
            expect(f'{name}, functions only', mark(task['solution'], first, 'define'), True)
            if not mark(task['solution'] + '\nprint(\n', first)['syntax']:
                faults.append(f'{name}: a syntax error is not reported as one')
    for paper, n, part, function, instead in WRONG_TASKS:
        count['wrong answers'] += 1
        task = papers[paper][n - 1]
        wrong = task['solution'] + f'\n_right = {function}\ndef {function}(*a):\n    r = _right(*a)\n    return {instead}\n'
        expect(f'Round B paper {paper} task {n}({part}), {function} returning {instead}',
               run(wrong, task['check'], {'_setup': task['setup'], '_part': part}, 'mark'), False)


def check_limits():
    long = run('for i in range(200000):\n    print(i)')
    if len(long['stdout']) > 9000:
        faults.append('a long printing loop is not cut short')
    busy = run('for i in range(200):\n    plot(range(20000))')
    if sum(len(c['x']) for c in busy['charts']) > 200000:
        faults.append('a long drawing loop is not cut short')


check_guides()
check_tasks()
check_limits()
if min(count.values()) == 0:
    faults.append(f'nothing was found to check: {count}')
if faults:
    sys.exit('\n'.join(['Code check failed:', *faults]))
print('Code check passed: ' + ', '.join(f'{n} {what}' for what, n in count.items()) + '.')
