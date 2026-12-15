// Gamification simulator. These are example rules, not GenWiz's actual systems.
(function () {
  'use strict';

  var RULES = {
    xpCorrect: 25,
    xpIncorrect: 5,
    coinsCorrect: 10,
    xpPerLevel: 100,
    levelUpCoins: 20 // bonus when leveling up
  };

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
      options: ['A random pop-up', 'Hiding the score', 'Immediate feedback that explains the answer', 'A long, unskippable animation'],
      answer: 2,
      explain: 'Explaining the answer right away turns each question into a small lesson.'
    },
    {
      prompt: 'What is the best way to find problems in your design?',
      options: ['Ask friends if they like it', 'Watch real users try tasks and note where they struggle', 'Wait until launch', 'Add more features'],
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

  function freshState() {
    return { xp: 0, coins: 0, completed: 0, streak: 0, bestStreak: 0, unlocked: [], qIndex: 0, log: [] };
  }

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.xp === 'number') return Object.assign(freshState(), saved);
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
    el.next.hidden = true;
    el.options.innerHTML = '';
    q.options.forEach(function (text, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sim-option';
      btn.textContent = text;
      btn.addEventListener('click', function () { handleAnswer(i); });
      el.options.appendChild(btn);
    });
  }

  function renderStats(changed) {
    var level = levelFor(state.xp);
    var intoLevel = state.xp % RULES.xpPerLevel;
    var pct = Math.round((intoLevel / RULES.xpPerLevel) * 100);

    el.level.textContent = level;
    el.xp.textContent = state.xp;
    el.coins.textContent = state.coins;
    el.barFill.style.width = pct + '%';
    el.bar.setAttribute('aria-valuenow', pct);
    el.bar.setAttribute('aria-valuetext', intoLevel + ' of ' + RULES.xpPerLevel + ' XP toward level ' + (level + 1));
    el.progressLabel.textContent = intoLevel + ' / ' + RULES.xpPerLevel + ' XP to Level ' + (level + 1);

    (changed || []).forEach(function (node) {
      node.classList.remove('bump');
      void node.offsetWidth; // restarts the animation
      node.classList.add('bump');
    });

    el.log.innerHTML = '';
    state.log.forEach(function (entry) {
      var li = document.createElement('li');
      li.textContent = entry;
      el.log.appendChild(li);
    });
  }

  function renderAchievements(newlyUnlocked) {
    el.achievements.innerHTML = '';
    ACHIEVEMENTS.forEach(function (a) {
      var done = state.unlocked.indexOf(a.id) !== -1;
      var li = document.createElement('li');
      li.className = 'achievement' + (done ? ' unlocked' : '') +
        (newlyUnlocked && newlyUnlocked.indexOf(a.id) !== -1 ? ' just-unlocked' : '');
      li.innerHTML =
        '<svg class="icon" aria-hidden="true"><use href="#' + (done ? 'i-trophy' : 'i-lock') + '"></use></svg>' +
        '<span><strong></strong><small></small></span>' +
        '<span class="visually-hidden">' + (done ? 'Unlocked' : 'Locked') + '</span>';
      li.querySelector('strong').textContent = a.title;
      li.querySelector('small').textContent = a.desc;
      el.achievements.appendChild(li);
    });
  }

  function addLog(message) {
    state.log.unshift(message);
    state.log = state.log.slice(0, 4);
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
    addLog((correct ? 'Correct: ' : 'Attempted: ') + rewardText);

    var levelAfter = levelFor(state.xp);
    var levelMsg = '';
    if (levelAfter > levelBefore) {
      state.coins += RULES.levelUpCoins;
      levelMsg = 'Level up! You reached Level ' + levelAfter + ' and earned ' + RULES.levelUpCoins + ' bonus coins.';
      addLog('Level ' + levelAfter + ' reached: +' + RULES.levelUpCoins + ' coins');
    }

    var newly = [];
    ACHIEVEMENTS.forEach(function (a) {
      if (state.unlocked.indexOf(a.id) === -1 && a.test(state)) {
        state.unlocked.push(a.id);
        newly.push(a.id);
        addLog('Achievement unlocked: ' + a.title);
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

    var html =
      '<p class="fb-title ' + (correct ? 'fb-correct">Correct!' : 'fb-wrong">Not quite.') + '</p>' +
      '<p class="mb-1"></p>' +
      '<p class="fb-reward mb-0">You earned ' + rewardText + '.</p>';
    if (levelMsg) html += '<p class="fb-reward mb-0 mt-1">' + levelMsg + '</p>';
    newly.forEach(function (id) {
      var a = ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0];
      html += '<p class="fb-reward mb-0 mt-1">Achievement unlocked: ' + a.title + '</p>';
    });
    el.feedback.innerHTML = html;
    el.feedback.querySelector('p.mb-1').textContent = q.explain;

    state.qIndex += 1;
    saveState();
    var changed = [el.xp];
    if (coinGain || levelMsg) changed.push(el.coins);
    if (levelMsg) changed.push(el.level);
    renderStats(changed);
    renderAchievements(newly);
    el.next.hidden = false;
  }

  function reset() {
    state = freshState();
    saveState();
    renderQuestion();
    renderStats();
    renderAchievements();
    el.feedback.textContent = 'Simulation reset. Your progress is back to zero.';
  }

  document.addEventListener('DOMContentLoaded', function () {
    el = {
      count: $('simQuestionCount'), question: $('simQuestion'), options: $('simOptions'),
      feedback: $('simFeedback'), next: $('simNext'), level: $('simLevel'), xp: $('simXP'),
      coins: $('simCoins'), bar: $('simBar'), barFill: $('simBarFill'), progressLabel: $('simProgressLabel'),
      achievements: $('simAchievements'), log: $('simLog'), reset: $('simReset')
    };
    if (!el.question) return;

    // Rules table on the page reads from RULES
    document.querySelectorAll('[data-rule]').forEach(function (node) {
      node.textContent = RULES[node.getAttribute('data-rule')];
    });

    el.next.addEventListener('click', function () {
      renderQuestion();
      var first = el.options.querySelector('button');
      if (first) first.focus();
    });
    el.reset.addEventListener('click', reset);

    renderQuestion();
    renderStats();
    renderAchievements();
  });
})();
