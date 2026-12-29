/* Shared quiz renderer. Each quiz page defines `const questions = [...]` first.
   A question may carry `level` (1 to 4); questions without one are Level 1.

   Progress is saved on the device (localStorage). Questions are shuffled inside each level and the
   options of every question are shuffled too; the saved "seed" keeps that order the same after a refresh. */
(function () {
  var LEVELS = {
    1: { name: 'Learn', blurb: 'Recall and understand the key ideas. Make these secure before you climb.' },
    2: { name: 'Apply', blurb: 'Use the ideas on real numbers and code. Work each one out on paper before you pick.' },
    3: { name: 'Solve', blurb: 'Reason from first principles: diagnose, compare options and justify your choice.' },
    4: { name: 'Transfer', blurb: 'Carry the ideas into unfamiliar situations and connect them with other topics.' }
  };
  var container = document.getElementById('questions-container');
  var result = {}; // question index -> true (right) or false (wrong)

  function levelOf(q) { return q.level || 1; }

  /* ---------- stable question IDs, so saved answers survive new or reordered questions ---------- */
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h;
  }
  var ids = [], used = {};
  questions.forEach(function (q, i) {
    var id = hash(q.question).toString(36);
    if (used[id]) id += '-' + i;
    used[id] = true;
    ids.push(id);
  });

  /* ---------- saved state ---------- */
  var KEY = 'noaip:quiz:' + location.pathname.split('/').pop().replace(/-mcq\.html$/, '');
  var state = { v: 1, seed: newSeed(), answers: {}, retries: {} };
  var canSave = true, warning = '';
  function newSeed() { return Math.floor(Math.random() * 2147483646) + 1; }
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && raw.v === 1 && raw.seed) {
        state.seed = raw.seed;
        state.answers = raw.answers || {};
        state.retries = raw.retries || {};
      }
      // some browsers let a page read saved data but not write it
      localStorage.setItem('noaip:test', '1');
      localStorage.removeItem('noaip:test');
    } catch (e) { canSave = false; }
  }
  // Every change tries again, so the notice always says what happened to the latest answer.
  function save() {
    var could = canSave;
    try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; } catch (e) { canSave = false; }
    if (could === canSave) return;
    showSaved();
    warning = canSave ? 'Your answers are being saved again.' : 'Your answers are no longer being saved. Keep this page open until you finish.';
  }
  function showSaved() {
    var el = document.getElementById('quiz-saved');
    if (!el) return;
    el.classList.toggle('off', !canSave);
    el.innerHTML = canSave
      ? '<i class="fas fa-floppy-disk" aria-hidden="true"></i> Your answers are saved on this device. Reset all clears them and shuffles the questions and options.'
      : '<i class="fas fa-triangle-exclamation" aria-hidden="true"></i> <strong>Your answers are not being saved.</strong> Your browser is blocking it or its storage is full. Keep this page open until you finish.';
  }

  /* A saved answer is the option's own text, shortened to a code. If the options of a question are moved, the
     answer still points at the same words. If those words are changed, the question becomes unanswered. */
  function optionId(q, i) { return 'o' + hash(q.options[i]).toString(36); }
  function savedOption(i) {
    var q = questions[i], was = state.answers[ids[i]];
    if (typeof was === 'number') return was >= 0 && was < q.options.length ? was : -1;    // saved before December 2026
    for (var k = 0; k < q.options.length; k++) if (optionId(q, k) === was) return k;
    return -1;
  }

  /* ---------- repeatable shuffling ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(list, random) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function optionOrder(index) {
    var n = questions[index].options.length, order = [];
    for (var i = 0; i < n; i++) order.push(i);
    return shuffled(order, rng(state.seed + hash(ids[index]) + 7919 * (state.retries[ids[index]] || 0)));
  }

  /* ---------- scores and the tool bar ---------- */
  function updateScores() {
    var answered = 0, right = 0;
    Object.keys(LEVELS).forEach(function (l) {
      var el = document.getElementById('lv-score-' + l);
      var total = 0, ok = 0;
      questions.forEach(function (q, i) {
        if (levelOf(q) == l) { total++; if (result[i] === true) ok++; }
      });
      if (el) el.textContent = ok + ' / ' + total;
    });
    questions.forEach(function (q, i) {
      if (i in result) { answered++; if (result[i]) right++; }
    });
    var wrong = answered - right, n = questions.length;
    var progress = document.getElementById('quiz-progress');
    if (progress) {
      progress.innerHTML = answered === n
        ? '<strong>Finished: ' + right + ' of ' + n + ' correct (' + Math.round(100 * right / n) + '%).</strong>'
        : '<strong>' + answered + ' of ' + n + ' answered</strong>' + (answered ? ', ' + right + ' correct' : '');
      var bar = document.getElementById('quiz-bar');
      bar.style.width = (100 * answered / n) + '%';
    }
    var retry = document.getElementById('retry-wrong');
    if (retry) {
      retry.disabled = wrong === 0;
      retry.innerHTML = '<i class="fas fa-rotate-left" aria-hidden="true"></i> Retry incorrect' + (wrong ? ' (' + wrong + ')' : '');
    }
    var next = document.getElementById('next-open');
    if (next) next.disabled = answered === n;
    if (answered === n) removeNextLinks();
    var all = document.getElementById('reset-all');
    if (all) all.disabled = answered === 0;
  }

  function optionsHtml(index) {
    var q = questions[index];
    return optionOrder(index).map(function (i) {
      // real buttons: reachable with Tab, answered with Enter or Space
      return '<button type="button" class="option" data-index="' + i + '">' + q.options[i] + '</button>';
    }).join('');
  }

  function render() {
    container.innerHTML = '';
    result = {};
    var present = [];
    questions.forEach(function (q) { if (present.indexOf(levelOf(q)) < 0) present.push(levelOf(q)); });
    present.sort();

    var tools = document.createElement('div');
    tools.className = 'quiz-tools';
    tools.innerHTML =
      '<div class="quiz-tools-row">' +
        '<p class="quiz-progress" id="quiz-progress" role="status"></p>' +
        '<div class="quiz-actions">' +
          '<button type="button" id="next-open" class="quiz-tool"><i class="fas fa-arrow-down" aria-hidden="true"></i> Next unanswered</button>' +
          '<button type="button" id="retry-wrong" class="quiz-tool"></button>' +
          '<button type="button" id="reset-all" class="quiz-tool"><i class="fas fa-shuffle" aria-hidden="true"></i> Reset all</button>' +
        '</div>' +
      '</div>' +
      '<div class="quiz-meter" aria-hidden="true"><span id="quiz-bar"></span></div>' +
      '<p class="quiz-saved" id="quiz-saved"></p>';
    container.appendChild(tools);
    showSaved();
    document.getElementById('next-open').addEventListener('click', function () { goToUnanswered(-1); });
    document.getElementById('retry-wrong').addEventListener('click', retryIncorrect);
    document.getElementById('reset-all').addEventListener('click', resetAll);

    if (present.length > 1) {
      var ladder = document.createElement('nav');
      ladder.className = 'level-ladder';
      ladder.setAttribute('aria-label', 'Question levels');
      ladder.innerHTML = present.map(function (l) {
        return '<a href="#level-' + l + '" class="lv lv' + l + '"><span class="lv-tag">Level ' + l + '</span>' +
          '<span class="lv-name">' + LEVELS[l].name + '</span><span class="lv-score" id="lv-score-' + l + '"></span></a>';
      }).join('');
      container.appendChild(ladder);
    }

    // questions keep their level, and are shuffled inside it
    var random = rng(state.seed), order = [];
    present.forEach(function (l) {
      var inLevel = [];
      questions.forEach(function (q, i) { if (levelOf(q) === l) inLevel.push(i); });
      order = order.concat(shuffled(inLevel, random));
    });

    var last = 0;
    order.forEach(function (index, position) {
      var q = questions[index], l = levelOf(q);
      if (l !== last && present.length > 1) {
        var head = document.createElement('div');
        head.className = 'level-head lv' + l;
        head.id = 'level-' + l;
        head.innerHTML = '<h2><span class="lv-tag">Level ' + l + '</span>' + LEVELS[l].name + '</h2><p>' + LEVELS[l].blurb + '</p>';
        container.appendChild(head);
        last = l;
      }
      var qDiv = document.createElement('div');
      qDiv.className = 'question-container lv' + l;
      qDiv.id = 'q-' + index;
      qDiv.innerHTML =
        '<div class="question-header">' +
          '<div class="question-number">Question ' + (position + 1) + '</div>' +
          '<button type="button" class="reset-btn" data-reset="' + index + '" aria-label="Reset question ' + (position + 1) + '">Reset</button>' +
        '</div>' +
        '<div class="question-text" id="qtext-' + index + '">' + q.question + '</div>' +
        '<div class="options" role="group" aria-labelledby="qtext-' + index + '">' + optionsHtml(index) + '</div>' +
        '<div class="explanation" id="explanation-' + index + '"></div>';
      container.appendChild(qDiv);
    });

    // put back the answers saved earlier
    questions.forEach(function (q, i) {
      if (!(ids[i] in state.answers)) return;
      var chosen = savedOption(i);
      if (chosen < 0) { delete state.answers[ids[i]]; return; }
      state.answers[ids[i]] = optionId(q, chosen);
      answer(i, chosen, true);
    });
    updateScores();
    if (window.PyHighlight) window.PyHighlight.all(container);
  }

  // One always-present live region, so that screen readers announce the result of each answer.
  var live = document.createElement('div');
  live.className = 'sr-only';
  live.setAttribute('role', 'status');
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  function announce(html) {
    var tmp = document.createElement('div');
    tmp.innerHTML = html + (warning ? ' ' + warning : '');
    warning = '';
    live.textContent = '';
    setTimeout(function () { live.textContent = tmp.textContent; }, 60);
  }

  function mark(option, text) {
    var note = document.createElement('span');
    note.className = 'sr-only opt-mark';
    note.textContent = ' (' + text + ')';
    option.appendChild(note);
  }

  /* Show the outcome of choosing option `optIndex` (its place in the question's own list). */
  function answer(qIndex, optIndex, quiet) {
    var question = questions[qIndex];
    var options = document.querySelectorAll('#q-' + qIndex + ' .option');
    var right = optIndex === question.correct;
    for (var k = 0; k < options.length; k++) {
      var own = Number(options[k].dataset.index);
      options[k].classList.add('selected');
      options[k].setAttribute('aria-disabled', 'true');   // still focusable, so the answers can be read again
      if (own === question.correct) {
        options[k].classList.add('correct');
        mark(options[k], right ? 'your answer, correct' : 'correct answer');
      } else if (own === optIndex) {
        options[k].classList.add('incorrect');
        mark(options[k], 'your answer, incorrect');
      }
    }
    var box = document.getElementById('explanation-' + qIndex);
    box.className = 'explanation ' + (right ? 'correct' : 'incorrect');
    box.innerHTML = '<strong>' + (right ? '✓ Correct!' : '✗ Incorrect.') + '</strong><br>' + question.explanation;
    box.style.display = 'block';
    result[qIndex] = right;
    if (window.PyHighlight) window.PyHighlight.all(box);
    if (!quiet) {
      announce((right ? 'Correct. ' : 'Incorrect. ') + question.explanation);
      // one button at a time, under the answer just given
      removeNextLinks();
      box.insertAdjacentHTML('beforeend', '<div class="quiz-next"><button type="button" class="quiz-tool" data-next="' + qIndex + '">Next unanswered <i class="fas fa-arrow-down" aria-hidden="true"></i></button></div>');
    }
  }

  function checkAnswer(qIndex, optIndex, element) {
    if (element.classList.contains('selected')) return;
    state.answers[ids[qIndex]] = optionId(questions[qIndex], optIndex);
    save();    // first, so that a failure is announced with the result
    answer(qIndex, optIndex, false);
    updateScores();
  }

  function removeNextLinks() {
    container.querySelectorAll('.quiz-next').forEach(function (el) { el.remove(); });
  }

  /* Go to the first unanswered question after question `from` on the page, starting again from the top if need be.
     from = -1 looks from the top. */
  function goToUnanswered(from) {
    var cards = Array.prototype.slice.call(container.querySelectorAll('.question-container'));
    var start = 0;
    cards.forEach(function (el, i) { if (el.id === 'q-' + from) start = i + 1; });
    var open = cards.slice(start).concat(cards.slice(0, start)).filter(function (el) { return !(Number(el.id.slice(2)) in result); });
    if (!open.length) return;
    open[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
    open[0].querySelector('.option').focus({ preventScroll: true });
  }

  /* Clear one question and give its options a new order. */
  function clearQuestion(index) {
    var q = document.getElementById('q-' + index);
    delete result[index];
    delete state.answers[ids[index]];
    state.retries[ids[index]] = (state.retries[ids[index]] || 0) + 1;
    q.querySelector('.options').innerHTML = optionsHtml(index);
    var box = document.getElementById('explanation-' + index);
    box.style.display = 'none';
    box.className = 'explanation';
    box.innerHTML = '';
    if (window.PyHighlight) window.PyHighlight.all(q.querySelector('.options'));
    return q;
  }

  function resetQuestion(index) {
    var q = clearQuestion(index);
    save();
    announce('Question reset. Its options are in a new order.');
    updateScores();
    var first = q.querySelector('.option');
    if (first) first.focus();
  }

  function retryIncorrect() {
    var wrong = [];
    // in the order shown on the page
    container.querySelectorAll('.question-container').forEach(function (el) {
      var i = Number(el.id.slice(2));
      if (result[i] === false) wrong.push(i);
    });
    if (!wrong.length) return;
    wrong.forEach(clearQuestion);
    save();
    updateScores();
    announce(wrong.length + (wrong.length === 1 ? ' question is' : ' questions are') + ' ready to try again.');
    var first = document.getElementById('q-' + wrong[0]);
    first.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var option = first.querySelector('.option');
    if (option) option.focus({ preventScroll: true });
  }

  function resetAll() {
    if (!window.confirm('Clear all your answers for this quiz and shuffle the questions?')) return;
    state = { v: 1, seed: newSeed(), answers: {}, retries: {} };
    save();
    render();
    announce('Quiz reset. The questions and options are in a new order.');
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // One listener for every option and Reset button, because the page's security policy refuses onclick="".
  container.addEventListener('click', function (e) {
    var option = e.target.closest('.option');
    var reset = e.target.closest('[data-reset]');
    var next = e.target.closest('[data-next]');
    if (option) checkAnswer(Number(option.closest('.question-container').id.slice(2)), Number(option.dataset.index), option);
    else if (reset) resetQuestion(Number(reset.dataset.reset));
    else if (next) goToUnanswered(Number(next.dataset.next));
  });

  load();
  render();
})();
