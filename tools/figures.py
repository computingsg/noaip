"""Draws the lesson diagrams that have to be exact. Every curve and point is calculated from its formula.

    python3 tools/figures.py    writes the six SVG files in static/lessons
"""
import math
import pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / 'static' / 'lessons'
W, H = 1000, 560
NAVY, TEAL, CORAL, GREY, GRID = '#0b1f4b', '#0c8f83', '#d9432b', '#51607f', '#dfe5f0'
AMBER, VIOLET = '#a86400', '#5a50e0'


def text(x, y, s, size=26, fill=NAVY, anchor='middle', weight=400, extra=''):
    s = s.replace('&', '&amp;').replace('<', '&lt;')
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}" {extra}>{s}</text>'


def line(x1, y1, x2, y2, stroke=NAVY, width=3, extra=''):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{stroke}" stroke-width="{width}" {extra}/>'


def dot(x, y, fill, r=8):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill}" stroke="#fff" stroke-width="2"/>'


def box(x, y, w, h, fill, stroke, r=12, extra=''):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="2.5" {extra}/>'


def curve(f, a, b, X, Y, stroke, width=5, n=240):
    pts = ' '.join(f'{X(a + (b - a) * i / n):.2f},{Y(f(a + (b - a) * i / n)):.2f}' for i in range(n + 1))
    return f'<polyline points="{pts}" fill="none" stroke="{stroke}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>'


def arrow(colour):
    """An arrowhead marker, used as marker-end="url(#a-...)"."""
    name = 'a-' + colour[1:]
    return (f'<marker id="{name}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">'
            f'<path d="M0 0.6 L9.5 5 L0 9.4 z" fill="{colour}"/></marker>')


def head(colour, both=False):
    ref = f'url(#a-{colour[1:]})'
    return f'marker-end="{ref}"' + (f' marker-start="{ref}"' if both else '')


def save(name, title, parts):
    defs = '<defs>' + ''.join(arrow(c) for c in (NAVY, TEAL, CORAL, GREY)) + '</defs>'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W * 2}" height="{H * 2}" role="img" '
           f'font-family="\'Segoe UI\', Roboto, \'Helvetica Neue\', Arial, sans-serif">\n<title>{title}</title>\n{defs}\n'
           f'<rect width="{W}" height="{H}" fill="#fff"/>\n' + '\n'.join(parts) + '\n</svg>\n')
    (OUT / f'{name}.svg').write_text(svg, encoding='utf-8', newline='\n')


def probability():
    def pdf(z):
        return math.exp(-z * z / 2) / math.sqrt(2 * math.pi)

    def X(z):
        return 500 + z * 128

    def Y(p):
        return 350 - p / pdf(0) * 285
    out = []
    for k, fill in ((3, '#d9f1ee'), (2, '#93d5cd'), (1, '#2fa396')):
        pts = [f'{X(-k):.1f},{Y(0):.1f}'] + [f'{X(-k + 2 * k * i / 120):.2f},{Y(pdf(-k + 2 * k * i / 120)):.2f}' for i in range(121)] + [f'{X(k):.1f},{Y(0):.1f}']
        out.append(f'<polygon points="{" ".join(pts)}" fill="{fill}"/>')
    out.append(line(X(0), Y(pdf(0)), X(0), Y(0), '#fff', 3, 'stroke-dasharray="8 7"'))
    out.append(curve(pdf, -3.7, 3.7, X, Y, NAVY))
    out.append(line(20, Y(0), 980, Y(0)))
    out.append(text(500, 42, 'mean (μ)', 26, weight=600))
    for z in range(-3, 4):
        out.append(line(X(z), Y(0), X(z), Y(0) + 10))
        out.append(text(X(z), Y(0) + 38, 'μ' if z == 0 else f'{"+" if z > 0 else "−"}{abs(z)}σ', 25))
    for k, share, y in ((1, '68%', 424), (2, '95%', 474), (3, '99.7%', 524)):
        out.append(line(X(-k), y, X(k), y, GREY, 3, head(GREY, True)))
        out.append(f'<rect x="440" y="{y - 20}" width="120" height="40" fill="#fff"/>')
        out.append(text(500, y + 9, share, 27, NAVY, weight=700))
    save('probability', 'Normal distribution: 68% within 1 standard deviation, 95% within 2, 99.7% within 3', out)


def calculus():
    def X(x):
        return 420 + x * 150

    def Y(y):
        return 465 - y * 78

    def f(x):
        return x * x
    out = [line(X(x), 30, X(x), 520, GRID, 1.5) for x in (-2, -1, 1, 2, 3)]
    out += [line(60, Y(y), 940, Y(y), GRID, 1.5) for y in (1, 2, 3, 4, 5)]
    out.append(line(60, Y(0), 950, Y(0), NAVY, 3, head(NAVY)))
    out.append(line(X(0), 530, X(0), 22, NAVY, 3, head(NAVY)))
    out.append(text(972, Y(0) + 8, 'x', 28, extra='font-style="italic"'))
    out.append(text(X(0) + 24, 38, 'y', 28, extra='font-style="italic"'))
    # y = 2x - 1 touches y = x squared at (1, 1); the triangle goes 1 across and 2 up
    out.append(f'<polygon points="{X(1):.1f},{Y(1):.1f} {X(2):.1f},{Y(1):.1f} {X(2):.1f},{Y(3):.1f}" fill="#fde4df"/>')
    out.append(line(X(1), Y(1), X(2), Y(1), CORAL, 3, 'stroke-dasharray="8 6"'))
    out.append(line(X(2), Y(1), X(2), Y(3), CORAL, 3, 'stroke-dasharray="8 6"'))
    out.append(curve(f, -2.32, 2.32, X, Y, TEAL, 6))
    out.append(line(X(0.35), Y(2 * 0.35 - 1), X(2.75), Y(2 * 2.75 - 1), CORAL, 5))
    out.append(dot(X(1), Y(1), CORAL, 10))
    out.append(text(X(1.5), Y(1) + 32, 'run = 1', 25, CORAL, weight=600))
    out.append(text(X(2) + 14, Y(2) + 9, 'rise = 2', 25, CORAL, 'start', 600))
    out.append(text(X(2) + 100, Y(3.6), 'slope = 2', 30, CORAL, 'start', 700))
    out.append(text(X(-1.75), 105, 'y = x²', 32, TEAL, 'start', 700))
    # at the minimum the tangent is the x-axis itself
    out.append(line(X(-0.75), Y(0), X(0.75), Y(0), VIOLET, 7, 'stroke-linecap="round"'))
    out.append(dot(X(0), Y(0), VIOLET, 10))
    out.append(text(X(0) - 20, Y(0) + 40, 'minimum: slope = 0', 27, VIOLET, 'end', 700))
    save('calculus', 'The curve y = x squared with its tangent at x = 1, which has slope 2, and a flat tangent at the minimum', out)


def optimisation():
    out = []
    for left, rate, start, steps, colour, title, note in (
            (30, 0.2, -2.1, 7, TEAL, 'Learning rate 0.2: converges', 'each step lands closer to the minimum'),
            (520, 1.1, 0.85, 5, CORAL, 'Learning rate 1.1: diverges', 'each step jumps across and lands higher')):
        def X(w, left=left):
            return left + 230 + w * 84

        def Y(loss):
            return 440 - loss * 58
        out.append(text(left + 230, 44, title, 28, colour, weight=700))
        out.append(line(left + 20, 470, left + 440, 470, NAVY, 3, head(NAVY)))
        out.append(line(left + 20, 470, left + 20, 84, NAVY, 3, head(NAVY)))
        out.append(text(left + 230, 504, 'weight w', 24))
        out.append(text(left + 34, 106, 'loss = w²', 24, anchor='start'))
        out.append(curve(lambda w: w * w, -2.35, 2.35, X, Y, NAVY, 4))
        w = start
        points = [w]
        for _ in range(steps):
            w = w - rate * 2 * w    # the gradient of w squared is 2w
            points.append(w)
        for a, b in zip(points, points[1:]):
            out.append(line(X(a), Y(a * a), X(b), Y(b * b), colour, 3, 'stroke-dasharray="7 5"' if rate < 1 else head(colour)))
        for i, w in enumerate(points):
            out.append(dot(X(w), Y(w * w), colour, 9 if i else 11))
        s = points[0]
        out.append(text(X(s) + (34 if rate < 1 else 26), Y(s * s) + (0 if rate < 1 else 26), 'start', 24, colour, 'start', 600))
        out.append(text(left + 230, 542, note, 24, GREY))
    save('optimisation', 'Gradient descent on loss = w squared with learning rates 0.2 and 1.1', out)


def python():
    out = [line(500, 40, 500, 520, GRID, 3, 'stroke-dasharray="8 8"')]
    out.append(text(245, 70, 'List', 38, TEAL, weight=700))
    out.append(text(245, 108, 'find a value by its position', 25, GREY))
    for i, v in enumerate(("'apple'", '42', '3.14', 'True')):
        x = 28 + i * 110
        out.append(text(x + 52, 210, str(i), 28, TEAL, weight=700))
        out.append(box(x, 230, 104, 90, '#e3f6f3', TEAL))
        out.append(text(x + 52, 284, v, 24, extra='font-family="Consolas, Menlo, monospace"'))
    out.append(text(245, 395, 'items[1]  →  42', 28, extra='font-family="Consolas, Menlo, monospace"', weight=600))
    out.append(text(750, 70, 'Dictionary', 38, CORAL, weight=700))
    out.append(text(750, 108, 'find a value by its key', 25, GREY))
    for i, (k, v) in enumerate((("'name'", "'Mei'"), ("'age'", '16'), ("'city'", "'Singapore'"))):
        y = 150 + i * 72
        out.append(box(540, y, 150, 58, '#fde4df', CORAL))
        out.append(text(615, y + 38, k, 25, extra='font-family="Consolas, Menlo, monospace"'))
        out.append(line(698, y + 29, 756, y + 29, NAVY, 3, head(NAVY)))
        out.append(box(764, y, 200, 58, '#fff', CORAL))
        out.append(text(864, y + 38, v, 25, extra='font-family="Consolas, Menlo, monospace"'))
    out.append(text(750, 420, "person['age']  →  16", 28, extra='font-family="Consolas, Menlo, monospace"', weight=600))
    out.append(text(245, 490, 'Keeps its order. Positions start at 0.', 25))
    out.append(text(750, 490, 'Keys are unique, and are kept', 25))
    out.append(text(750, 522, 'in the order you add them.', 25))
    save('python', 'A list is looked up by position and a dictionary by key', out)


def algorithm_design():
    def X(n):
        return 95 + (n - 1) * 42

    def Y(s):
        return 480 - s * 6.4
    out = []
    for s in (16, 32, 48, 64):
        out.append(line(X(1), Y(s), X(16), Y(s), GRID, 1.5))
        out.append(text(82, Y(s) + 8, str(s), 23, GREY, 'end'))
    out.append(text(82, Y(0) + 8, '0', 23, GREY, 'end'))
    for n in (1, 4, 8, 12, 16):
        out.append(line(X(n), Y(0), X(n), Y(0) + 8))
        out.append(text(X(n), Y(0) + 34, str(n), 23, GREY))
    out.append(line(X(1), Y(0), X(16), Y(0), NAVY, 3))
    out.append(line(X(1), Y(0), X(1), Y(64) - 14, NAVY, 3))
    out.append(text(X(8.5), 548, 'input size n', 26))
    out.append(text(X(1), 38, 'steps', 26, anchor='start'))
    for f, last, colour, label, dy in (
            (lambda n: 1, 16, NAVY, 'O(1) constant', 14),
            (lambda n: math.log2(n), 16, VIOLET, 'O(log n) logarithmic', 2),
            (lambda n: n, 16, TEAL, 'O(n) linear', 8),
            (lambda n: n * math.log2(n), 16, AMBER, 'O(n log n)', 8),
            (lambda n: n * n, 8, CORAL, 'O(n²) quadratic', 8)):
        out.append(curve(f, 1, last, X, Y, colour, 5))
        if last < 16:    # this label sits on a grid line
            out.append(f'<rect x="{X(last) + 8:.1f}" y="{Y(f(last)) - 18:.1f}" width="200" height="36" fill="#fff"/>')
        out.append(text(X(last) + 14, Y(f(last)) + dy, label, 25, colour, 'start', 700))
    save('algorithm-design', 'Steps against input size for five growth rates, drawn from their formulas with log to base 2', out)


def generative_ai():
    out = [text(30, 46, '1. The text so far, as tokens', 26, GREY, 'start', 600)]
    x = 30
    for word, w in (('The', 88), ('cat', 86), ('sat', 86), ('on', 76), ('the', 86)):
        out.append(box(x, 66, w, 58, '#e3f6f3', TEAL, 29))
        out.append(text(x + w / 2, 104, word, 28, weight=600))
        x += w + 12
    out.append(box(x, 66, 104, 58, '#fff', CORAL, 29, 'stroke-dasharray="7 6"'))
    out.append(text(x + 52, 104, 'mat', 28, CORAL, weight=700))
    new = x + 52
    out.append(line(248, 134, 248, 226, NAVY, 4, head(NAVY)))
    out.append(box(60, 238, 376, 150, NAVY, NAVY, 18))
    out.append(text(248, 304, 'Transformer model', 32, '#fff', weight=700))
    out.append(text(248, 344, 'gives every token a probability', 23, '#d5def2'))
    out.append(line(444, 313, 532, 313, NAVY, 4, head(NAVY)))
    out.append(text(548, 214, '2. How likely is each next token?', 26, GREY, 'start', 600))
    for i, (word, p) in enumerate((('mat', 60), ('rug', 15), ('sofa', 10), ('floor', 5), ('all others', 10))):
        y = 238 + i * 48
        c = CORAL if i == 0 else '#6f93ad'
        out.append(text(664, y + 25, word, 26, CORAL if i == 0 else NAVY, 'end', 700 if i == 0 else 400))
        out.append(f'<rect x="678" y="{y}" width="{p * 3.8:.1f}" height="32" rx="4" fill="{c}"/>')
        out.append(text(678 + p * 3.8 + 10, y + 25, f'{p}%', 25, anchor='start'))
    out.append(f'<path d="M 944 228 L 944 95 L {new + 66:.1f} 95" fill="none" stroke="{CORAL}" stroke-width="4" stroke-dasharray="4 7" stroke-linecap="round" {head(CORAL)}/>')
    out.append(text(790, 78, '3. Pick one and add it', 26, CORAL, weight=700))
    out.append(text(500, 526, '4. Repeat with the longer text to get the next token.', 27, weight=600))
    save('generative-ai', 'A language model scores every possible next token, picks one, adds it to the text and repeats', out)


if __name__ == '__main__':
    for draw in (probability, calculus, optimisation, python, algorithm_design, generative_ai):
        draw()
    print('Drew 6 diagrams.')
