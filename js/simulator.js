// Gamification simulator. These are example rules, not GenWiz's actual systems.
(function () {
  'use strict';

  var RULES = {
    xpCorrect: 25,
    xpIncorrect: 5,
    coinsCorrect: 10,
    xpPerLevel: 100,
    levelUpCoins: 20, // bonus when leveling up
    hintCost: 15 // a hint removes two wrong answers
  };
  // shown in the rules note under the simulator
  RULES.answersPerLevel = Math.ceil(RULES.xpPerLevel / RULES.xpCorrect);

  var QUESTIONS = [
    {
      prompt: 'What is a core engagement loop?',
      options: ['The color palette of an app', 'A repeated cycle of action, feedback, and reward', 'A loading animation', 'A list of every feature in the app'],
      answer: 1,
      explain: 'The core loop is the small cycle users repeat each session: act, get feedback, earn a reward, see progress.'
    },
    {
      prompt: 'Why should you define your target audience before designing screens?',
      options: ['App stores require it', 'It decides the price of the app', 'So design decisions fit real users’ needs and abilities', 'It is not necessary'],
      answer: 2,
      explain: 'Knowing who you design for guides every choice, from text size to how difficult challenges should be.'
    },
    {
      prompt: 'What does an XP progress bar mainly communicate?',
      options: ['How close the user is to the next milestone', 'The device’s battery level', 'Download progress', 'How many people are online'],
      answer: 0,
      explain: 'A progress bar makes the next goal visible, which motivates users to keep going.'
    },
    {
      prompt: 'What is the minimum touch target size Apple recommends for iOS controls?',
      options: ['10 × 10 points', '20 × 20 points', '100 × 100 points', '44 × 44 points'],
      answer: 3,
      explain: 'Apple’s Human Interface Guidelines recommend touch targets of at least 44 × 44 points.'
    },
    {
      prompt: 'Which of these is a sign of excessive gamification?',
      options: ['A clear progress bar', 'Rewards that distract from the app’s real purpose', 'Helpful feedback after an answer', 'One optional achievement'],
      answer: 1,
      explain: 'Mechanics should support the purpose. When rewards become the point, they distract and can feel manipulative.'
    },
    {
      prompt: 'What minimum contrast ratio does WCAG AA require for normal body text?',
      options: ['4.5:1', '1.5:1', '2:1', '10:1'],
      answer: 0,
      explain: 'WCAG 2 Level AA requires at least 4.5:1 for normal-size text (3:1 for large text).'
    },
    {
      prompt: 'Which reward best supports learning in a quiz app?',
      options: ['A random popup', 'Hiding the score', 'Immediate feedback that explains the answer', 'A long, unskippable animation'],
      answer: 2,
      explain: 'Explaining the answer right away turns each question into a small lesson.'
    },
    {
      prompt: 'What is the best way to find problems in your design?',
      options: ['Only ask people whether they like it', 'Watch real users try tasks and note where they struggle', 'Wait until launch', 'Add more features'],
      answer: 1,
      explain: 'Observing real people reveals problems that designers are too familiar with their work to notice.'
    }
  ];

  var ACHIEVEMENTS = [
    { id: 'first-step', title: 'First Step', desc: 'Complete your first activity.',
      test: function (s) { return s.completed >= 1; } },
    { id: 'on-a-roll', title: 'On a Roll', desc: 'Answer 3 questions correctly in a row.',
      test: function (s) { return s.bestStreak >= 3; } },
    { id: 'level-up', title: 'Level Up', desc: 'Reach Level 2.',
      test: function (s) { return levelFor(s.xp) >= 2; } }
  ];

  var STORAGE_KEY = 'pbd-simulator-v1';

  // stats for the current round of questions, shown on the results screen
  function freshRound() {
    return { correct: 0, xp: 0, coins: 0, run: 0, best: 0, hints: 0 };
  }

  function freshState() {
    // removed = wrong answers taken away by a hint on the current question
    // showResults = the round is over and the results screen is (or is about to be) up
    return { xp: 0, coins: 0, completed: 0, streak: 0, bestStreak: 0, unlocked: [], qIndex: 0, removed: [],
      round: freshRound(), showResults: false };
  }

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.xp === 'number') {
        var st = Object.assign(freshState(), saved);
        st.round = Object.assign(freshRound(), saved.round);
        return st;
      }
    } catch (e) {}
    return freshState();
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function levelFor(xp) { return Math.floor(xp / RULES.xpPerLevel) + 1; }

  var state = loadState();
  var answered = false;

  var el = {};
  function $(id) { return document.getElementById(id); }

  function renderQuestion() {
    var q = QUESTIONS[state.qIndex % QUESTIONS.length];
    answered = false;
    el.count.textContent = 'Question ' + (state.qIndex % QUESTIONS.length + 1) + ' of ' + QUESTIONS.length;
    el.question.textContent = q.prompt;
    el.feedback.innerHTML = '';
    el.next.disabled = true;
    el.nextLabel.textContent = 'Next question';
    el.options.innerHTML = '';
    q.options.forEach(function (text, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sim-option';
      btn.textContent = text;
      btn.addEventListener('click', function () { handleAnswer(i); });
      if (state.removed.indexOf(i) !== -1) markRemoved(btn);
      el.options.appendChild(btn);
    });
    updateHint();
  }

  function markRemoved(btn) {
    btn.disabled = true;
    btn.classList.add('is-removed');
    btn.setAttribute('aria-label', btn.textContent + ' (removed by hint)');
  }

  function updateHint() {
    el.hint.disabled = answered || state.showResults || state.removed.length > 0 || state.coins < RULES.hintCost;
    el.hint.title = state.coins < RULES.hintCost && !answered
      ? 'Earn ' + RULES.hintCost + ' coins to use a hint'
      : 'Remove two wrong answers for ' + RULES.hintCost + ' coins';
  }

  function useHint() {
    if (answered || state.removed.length || state.coins < RULES.hintCost) return;
    var q = QUESTIONS[state.qIndex % QUESTIONS.length];
    var wrong = [];
    q.options.forEach(function (_, i) { if (i !== q.answer) wrong.push(i); });
    // drop one wrong answer at random so two are removed
    wrong.splice(Math.floor(Math.random() * wrong.length), 1);
    state.removed = wrong.slice(0, 2);
    state.coins -= RULES.hintCost;
    state.round.hints += 1;
    state.removed.forEach(function (i) { markRemoved(el.options.children[i]); });
    el.feedback.innerHTML = '<p class="mb-0">Hint used: two wrong answers removed for ' + RULES.hintCost + ' coins.</p>';
    saveState();
    renderStats([el.coins]);
    var left = el.options.querySelector('button:not(:disabled)');
    if (left) left.focus();
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var levelTimer;

  function setBar(intoLevel, level) {
    var pct = Math.round((intoLevel / RULES.xpPerLevel) * 100);
    el.barFill.style.width = pct + '%';
    el.bar.setAttribute('aria-valuenow', pct);
    el.bar.setAttribute('aria-valuetext', intoLevel + ' of ' + RULES.xpPerLevel + ' XP toward level ' + (level + 1));
    el.progressLabel.textContent = intoLevel + ' / ' + RULES.xpPerLevel + ' XP';
  }

  function bump(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth; // restarts the animation
    node.classList.add(cls);
  }

  // leveledUp: fill the old bar to the end, pop the new level, then start the bar over from empty
  function renderStats(changed, leveledUp) {
    var level = levelFor(state.xp);
    var intoLevel = state.xp % RULES.xpPerLevel;
    clearTimeout(levelTimer);

    el.xp.textContent = state.xp;
    el.coins.textContent = state.coins;
    el.streak.textContent = state.streak;
    (changed || []).forEach(function (node) { bump(node, 'bump'); });
    updateHint();

    if (!leveledUp || reduceMotion) {
      el.level.textContent = level;
      el.bar.classList.remove('is-full');
      setBar(intoLevel, level);
      if (leveledUp) showLevelBadge(level);
      return;
    }

    // 1. the old level's bar fills all the way
    el.level.textContent = level - 1;
    el.bar.classList.add('is-full');
    setBar(RULES.xpPerLevel, level - 1);

    levelTimer = setTimeout(function () {
      // 2. the new level pops in
      el.level.textContent = level;
      bump(el.levelName, 'pop');
      showLevelBadge(level);

      // 3. the bar empties without animating, then fills to the leftover XP
      el.bar.classList.remove('is-full');
      el.barFill.classList.add('no-anim');
      setBar(0, level);
      void el.barFill.offsetWidth;
      el.barFill.classList.remove('no-anim');
      levelTimer = setTimeout(function () { setBar(intoLevel, level); }, 250);
    }, 600);
  }

  function showLevelBadge(level) {
    el.levelBadge.textContent = 'Level ' + level + '!';
    bump(el.levelBadge, 'show');
  }

  function renderAchievements(newlyUnlocked) {
    el.achievements.innerHTML = '';
    ACHIEVEMENTS.forEach(function (a) {
      var done = state.unlocked.indexOf(a.id) !== -1;
      var li = document.createElement('li');
      li.className = 'sim-medal' + (done ? ' unlocked' : '') +
        (newlyUnlocked && newlyUnlocked.indexOf(a.id) !== -1 ? ' just-unlocked' : '');
      li.title = a.title + ': ' + a.desc;
      li.innerHTML =
        '<img src="assets/images/sim/medal.png" alt="" width="32" height="32">' +
        '<span class="sim-medal-name"></span><span class="visually-hidden"></span>';
      li.querySelector('.sim-medal-name').textContent = a.title;
      li.querySelector('.visually-hidden').textContent = ': ' + a.desc + (done ? ' Unlocked.' : ' Locked.');
      el.achievements.appendChild(li);
    });
  }

  function handleAnswer(choice) {
    if (answered) return;
    answered = true;

    var q = QUESTIONS[state.qIndex % QUESTIONS.length];
    var correct = choice === q.answer;
    var levelBefore = levelFor(state.xp);
    var xpGain = correct ? RULES.xpCorrect : RULES.xpIncorrect;
    var coinGain = correct ? RULES.coinsCorrect : 0;

    state.xp += xpGain;
    state.coins += coinGain;
    state.completed += 1;
    state.streak = correct ? state.streak + 1 : 0;
    state.bestStreak = Math.max(state.bestStreak, state.streak);

    var rewardText = '+' + xpGain + ' XP' + (coinGain ? ', +' + coinGain + ' coins' : '');

    var r = state.round;
    r.xp += xpGain;
    r.coins += coinGain;
    if (correct) { r.correct += 1; r.run += 1; } else { r.run = 0; }
    r.best = Math.max(r.best, r.run);

    var levelAfter = levelFor(state.xp);
    var levelMsg = '';
    if (levelAfter > levelBefore) {
      state.coins += RULES.levelUpCoins;
      r.coins += RULES.levelUpCoins;
      levelMsg = 'Level up! You reached Level ' + levelAfter + ' and earned ' + RULES.levelUpCoins + ' bonus coins.';
    }

    var newly = [];
    ACHIEVEMENTS.forEach(function (a) {
      if (state.unlocked.indexOf(a.id) === -1 && a.test(state)) {
        state.unlocked.push(a.id);
        newly.push(a.id);
      }
    });

    Array.prototype.forEach.call(el.options.children, function (btn, i) {
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('is-correct');
      if (i === choice && !correct) btn.classList.add('is-wrong');
      if (i === q.answer || i === choice) {
        var mark = document.createElement('span');
        mark.className = 'opt-mark';
        mark.textContent = i === q.answer ? 'Correct' : 'Your answer';
        btn.appendChild(mark);
      }
    });

    var extras = ['You earned ' + rewardText + '.'];
    if (levelMsg) extras.push(levelMsg);
    newly.forEach(function (id) {
      var a = ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0];
      extras.push('Achievement unlocked: ' + a.title + '!');
    });
    var html =
      '<p class="fb-title mb-1 ' + (correct ? 'fb-correct">Correct!' : 'fb-wrong">Not quite.') + '</p>' +
      '<p class="fb-explain mb-1"></p>' +
      '<p class="fb-reward mb-0">' + extras.join(' ') + '</p>';
    el.feedback.innerHTML = html;
    el.feedback.querySelector('.fb-explain').textContent = q.explain;

    state.qIndex += 1;
    state.removed = [];
    // that was the last question of the round
    if (state.qIndex % QUESTIONS.length === 0) {
      state.showResults = true;
      el.nextLabel.textContent = 'See results';
    }
    saveState();
    var changed = [el.xp, el.streak];
    if (coinGain || levelMsg) changed.push(el.coins);
    renderStats(changed, !!levelMsg);
    renderAchievements(newly);
    el.next.disabled = false;
  }

  // Reserve room for the tallest question, answer set, and feedback at the current width,
  // so the card never changes size while you play.
  function reserveSpace() {
    var box = document.createElement('div');
    box.className = 'sim-measure';
    box.style.width = el.question.offsetWidth + 'px';
    box.innerHTML = '<p class="sim-question"></p><div class="sim-options"></div><div class="sim-feedback"></div>';
    el.question.parentNode.appendChild(box);
    var mq = box.children[0], mo = box.children[1], mf = box.children[2];

    // the longest reward line a single answer can produce
    var longestTitle = ACHIEVEMENTS.reduce(function (a, b) { return a.title.length > b.title.length ? a : b; }).title;
    var worstReward = 'You earned +' + RULES.xpCorrect + ' XP, +' + RULES.coinsCorrect + ' coins. Level up! You reached Level 99 and earned ' +
      RULES.levelUpCoins + ' bonus coins. Achievement unlocked: ' + longestTitle + '! Achievement unlocked: ' + longestTitle + '!';

    var maxQ = 0, maxO = 0, maxF = 0;
    QUESTIONS.forEach(function (q) {
      mq.textContent = q.prompt;
      mo.innerHTML = '';
      q.options.forEach(function (text) {
        var b = document.createElement('button');
        b.className = 'sim-option';
        b.textContent = text;
        mo.appendChild(b);
      });
      mf.innerHTML = '<p class="fb-title mb-1">Not quite.</p><p class="fb-explain mb-1"></p><p class="fb-reward mb-0"></p>';
      mf.children[1].textContent = q.explain;
      mf.children[2].textContent = worstReward;
      maxQ = Math.max(maxQ, mq.getBoundingClientRect().height);
      maxO = Math.max(maxO, mo.getBoundingClientRect().height);
      maxF = Math.max(maxF, mf.getBoundingClientRect().height);
    });
    box.remove();
    el.question.style.minHeight = Math.ceil(maxQ) + 'px';
    el.options.style.minHeight = Math.ceil(maxO) + 'px';
    el.feedback.style.minHeight = Math.ceil(maxF) + 'px';
  }

  // swap between the questions and the results screen (they share one spot)
  function showView(results) {
    el.play.classList.toggle('is-hidden', results);
    el.results.classList.toggle('is-hidden', !results);
    el.play.inert = results;
    el.results.inert = !results;
  }

  function showResults(onLoad) {
    var r = state.round, total = QUESTIONS.length;
    var pct = Math.round((r.correct / total) * 100);
    el.resultsTitle.textContent =
      r.correct === total ? 'Perfect round!' :
      pct >= 75 ? 'Great job!' :
      pct >= 50 ? 'Nice work!' : 'Keep practicing!';
    $('simResultsCorrect').textContent = r.correct;
    $('simResultsTotal').textContent = total;
    $('simResultsAccuracy').textContent = pct + '%';
    $('simResultsStreak').textContent = r.best;
    $('simResultsHints').textContent = r.hints;
    $('simResultsXP').textContent = r.xp;
    $('simResultsCoins').textContent = r.coins;
    el.count.textContent = 'Round complete';
    el.nextLabel.textContent = 'Play again';
    el.next.disabled = false;
    showView(true);
    updateHint();
    // don't jump the page down to the simulator when it first loads
    if (!onLoad) el.resultsTitle.focus();
  }

  function startRound() {
    state.round = freshRound();
    state.showResults = false;
    saveState();
    showView(false);
    renderQuestion();
  }

  function reset() {
    state = freshState();
    saveState();
    showView(false);
    renderQuestion();
    renderStats();
    renderAchievements();
    el.feedback.innerHTML = '<p class="mb-0">Simulation reset. Your progress is back to zero.</p>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    el = {
      count: $('simQuestionCount'), question: $('simQuestion'), options: $('simOptions'),
      feedback: $('simFeedback'), next: $('simNext'), level: $('simLevel'), xp: $('simXP'),
      coins: $('simCoins'), bar: $('simBar'), barFill: $('simBarFill'), progressLabel: $('simProgressLabel'),
      achievements: $('simAchievements'), reset: $('simReset'), streak: $('simStreak'), hint: $('simHint'),
      levelName: $('simLevelName'), levelBadge: $('simLevelBadge'), nextLabel: $('simNextLabel'),
      play: $('simPlay'), results: $('simResults'), resultsTitle: $('simResultsTitle')
    };
    if (!el.question) return;

    // Rules table on the page reads from RULES
    document.querySelectorAll('[data-rule]').forEach(function (node) {
      node.textContent = RULES[node.getAttribute('data-rule')];
    });

    el.next.addEventListener('click', function () {
      // results screen up: start a new round
      if (!el.results.classList.contains('is-hidden')) {
        startRound();
      } else if (state.showResults) {
        showResults();
        return;
      } else {
        renderQuestion();
      }
      var first = el.options.querySelector('button');
      if (first) first.focus();
    });
    el.reset.addEventListener('click', reset);
    el.hint.addEventListener('click', useHint);

    renderQuestion();
    renderStats();
    renderAchievements();
    reserveSpace();
    // came back after finishing a round: go straight to its results
    if (state.showResults) showResults(true);

    // widths change the wrapping, so measure again after a resize
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(reserveSpace, 150);
    });
  });
})();
