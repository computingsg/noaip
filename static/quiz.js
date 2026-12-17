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
          '<button class="reset-btn" onclick="resetQuestion(' + index + ')">Reset</button>' +
        '</div>' +
        '<div class="question-text">' + q.question + '</div>' +
        '<div class="options">' +
          q.options.map(function (opt, i) {
            return '<div class="option" onclick="checkAnswer(' + index + ', ' + i + ', this)" data-index="' + i + '">' + opt + '</div>';
          }).join('') +
        '</div>' +
        '<div class="explanation" id="explanation-' + index + '"></div>';
      container.appendChild(qDiv);
    });
    updateScores();
    if (window.PyHighlight) window.PyHighlight.all(container);
  }

  window.checkAnswer = function (qIndex, optIndex, element) {
    if (element.classList.contains('selected')) return;
    var question = questions[qIndex];
    var options = element.parentElement.children;
    for (var k = 0; k < options.length; k++) {
      options[k].classList.add('selected');
      if (options[k].dataset.index == question.correct) options[k].classList.add('correct');
    }
    var box = document.getElementById('explanation-' + qIndex);
    if (optIndex === question.correct) {
      element.classList.add('correct');
      box.className = 'explanation correct';
      box.innerHTML = '<strong>✓ Correct!</strong><br>' + question.explanation;
      result[qIndex] = true;
    } else {
      element.classList.add('incorrect');
      box.className = 'explanation incorrect';
      box.innerHTML = '<strong>✗ Incorrect.</strong><br>' + question.explanation;
      result[qIndex] = false;
    }
    box.style.display = 'block';
    if (window.PyHighlight) window.PyHighlight.all(box);
    updateScores();
  };

  window.resetQuestion = function (index) {
    var q = document.getElementById('q-' + index);
    q.querySelectorAll('.option').forEach(function (opt) { opt.className = 'option'; });
    document.getElementById('explanation-' + index).style.display = 'none';
    delete result[index];
    updateScores();
  };

  render();
})();
