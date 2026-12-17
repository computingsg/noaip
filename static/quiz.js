/* Shared quiz renderer. Each quiz page defines `const questions = [...]` first.
   A question may carry `level` (1 to 4); questions without one are Level 1. */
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

  function updateScores() {
    Object.keys(LEVELS).forEach(function (l) {
      var el = document.getElementById('lv-score-' + l);
      if (!el) return;
      var total = 0, right = 0;
      questions.forEach(function (q, i) {
        if (levelOf(q) == l) { total++; if (result[i] === true) right++; }
      });
      el.textContent = right + ' / ' + total;
    });
  }

  function render() {
    container.innerHTML = '';
    var present = [];
    questions.forEach(function (q) { if (present.indexOf(levelOf(q)) < 0) present.push(levelOf(q)); });
    present.sort();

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

    var last = 0;
    questions.forEach(function (q, index) {
      var l = levelOf(q);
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
          '<div class="question-number">Question ' + (index + 1) + '</div>' +
          '<button type="button" class="reset-btn" onclick="resetQuestion(' + index + ')" aria-label="Reset question ' + (index + 1) + '">Reset</button>' +
        '</div>' +
        '<div class="question-text" id="qtext-' + index + '">' + q.question + '</div>' +
        '<div class="options" role="group" aria-labelledby="qtext-' + index + '">' +
          q.options.map(function (opt, i) {
            // real buttons: reachable with Tab, answered with Enter or Space
            return '<button type="button" class="option" onclick="checkAnswer(' + index + ', ' + i + ', this)" data-index="' + i + '">' + opt + '</button>';
          }).join('') +
        '</div>' +
        '<div class="explanation" id="explanation-' + index + '"></div>';
      container.appendChild(qDiv);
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
    tmp.innerHTML = html;
    live.textContent = '';
    setTimeout(function () { live.textContent = tmp.textContent; }, 60);
  }

  function mark(option, text) {
    var note = document.createElement('span');
    note.className = 'sr-only opt-mark';
    note.textContent = ' (' + text + ')';
    option.appendChild(note);
  }

  window.checkAnswer = function (qIndex, optIndex, element) {
    if (element.classList.contains('selected')) return;
    var question = questions[qIndex];
    var options = element.parentElement.children;
    var right = optIndex === question.correct;
    for (var k = 0; k < options.length; k++) {
      options[k].classList.add('selected');
      options[k].setAttribute('aria-disabled', 'true');   // still focusable, so the answers can be read again
      if (options[k].dataset.index == question.correct) {
        options[k].classList.add('correct');
        mark(options[k], right ? 'your answer, correct' : 'correct answer');
      }
    }
    var box = document.getElementById('explanation-' + qIndex);
    if (right) {
      box.className = 'explanation correct';
      box.innerHTML = '<strong>✓ Correct!</strong><br>' + question.explanation;
      result[qIndex] = true;
    } else {
      element.classList.add('incorrect');
      mark(element, 'your answer, incorrect');
      box.className = 'explanation incorrect';
      box.innerHTML = '<strong>✗ Incorrect.</strong><br>' + question.explanation;
      result[qIndex] = false;
    }
    box.style.display = 'block';
    if (window.PyHighlight) window.PyHighlight.all(box);
    announce((right ? 'Correct. ' : 'Incorrect. ') + question.explanation);
    updateScores();
  };

  window.resetQuestion = function (index) {
    var q = document.getElementById('q-' + index);
    q.querySelectorAll('.option').forEach(function (opt) {
      opt.className = 'option';
      opt.removeAttribute('aria-disabled');
      opt.querySelectorAll('.opt-mark').forEach(function (m) { m.remove(); });
    });
    document.getElementById('explanation-' + index).style.display = 'none';
    delete result[index];
    announce('Question ' + (index + 1) + ' reset.');
    updateScores();
    var first = q.querySelector('.option');
    if (first) first.focus();
  };

  render();
})();
