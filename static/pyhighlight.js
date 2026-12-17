/* SG NOAI Prep: a small Python syntax highlighter (no libraries).
   PyHighlight.html(code) returns highlighted HTML; PyHighlight.all(root) colours the code blocks in a page. */
(function () {
    'use strict';

    var KEYWORDS = ('and as assert async await break class continue def del elif else except finally for from global ' +
        'if import in is lambda nonlocal not or pass raise return try while with yield').split(' ');
    var CONSTANTS = ['True', 'False', 'None'];
    var BUILTINS = ('abs all any bool dict enumerate filter float int input isinstance len list map max min open ' +
        'print range reversed round set sorted str sum tuple type zip super ' +
        'Exception AssertionError ValueError TypeError KeyError IndexError NameError ZeroDivisionError RuntimeError').split(' ');

    var kind = {};
    KEYWORDS.forEach(function (w) { kind[w] = 'k'; });
    CONSTANTS.forEach(function (w) { kind[w] = 'n'; });
    BUILTINS.forEach(function (w) { kind[w] = 'b'; });

    // comment | string (with optional prefix; triple-quoted first) | number | decorator | name | anything else
    var TOKEN = new RegExp([
        '(#[^\\n]*)',
        '((?:[rRbBfFuU]{1,2})?(?:\'\'\'[\\s\\S]*?(?:\'\'\'|$)|"""[\\s\\S]*?(?:"""|$)|\'(?:\\\\.|[^\'\\\\\\n])*\'?|"(?:\\\\.|[^"\\\\\\n])*"?))',
        '((?:0[xXbBoO][\\da-fA-F_]+|(?:\\d[\\d_]*\\.?[\\d_]*|\\.\\d[\\d_]*)(?:[eE][+-]?\\d+)?)(?![A-Za-z_]))',
        '(@[A-Za-z_][\\w.]*)',
        '([A-Za-z_]\\w*)',
        '([\\s\\S])'
    ].join('|'), 'g');

    function esc(s) {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function span(cls, text) { return '<span class="tok-' + cls + '">' + esc(text) + '</span>'; }

    function html(code) {
        var out = '', m, prev = '';      // prev: the last keyword seen, to colour the name after def or class
        TOKEN.lastIndex = 0;
        while ((m = TOKEN.exec(code)) !== null) {
            if (m[0] === '') { TOKEN.lastIndex++; continue; }
            if (m[1] !== undefined) out += span('c', m[1]);
            else if (m[2] !== undefined) out += span('s', m[2]);
            else if (m[3] !== undefined) out += span('n', m[3]);
            else if (m[4] !== undefined) out += span('d', m[4]);
            else if (m[5] !== undefined) {
                var w = m[5], k = kind.hasOwnProperty(w) ? kind[w] : '';
                if (prev === 'def' || prev === 'class') out += span('f', w);
                else if (k && !(k === 'b' && out.slice(-1) === '.')) out += span(k, w);   // x.format is not the builtin
                else if (code.charAt(TOKEN.lastIndex) === '(') out += span('call', w);
                else out += esc(w);
                prev = w;
                continue;
            } else out += esc(m[6]);
            if (m[6] === undefined || /\S/.test(m[6])) prev = '';
        }
        return out;
    }

    var SELECTOR = '.example pre, .challenge pre, pre.pylab-solution, .question-text pre, .explanation pre';

    function all(root) {
        (root || document).querySelectorAll(SELECTOR).forEach(function (pre) {
            if (pre.getAttribute('data-hl') === '1' || pre.classList.contains('nohl')) return;
            pre.innerHTML = html(pre.textContent);
            pre.setAttribute('data-hl', '1');
            pre.classList.add('py');
        });
    }

    window.PyHighlight = { html: html, all: all };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { all(document); });
    else all(document);
})();
