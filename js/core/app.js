/* ============================================
   Ethos Speedtyping v7 — app.js
   Bootstraps the app: navigation, config bar,
   test lifecycle, and view rendering.
   ============================================ */

(() => {
  const els = {};
  let currentSettings = EthosSettings.get();

  function cacheDom() {
    els.hiddenInput = document.getElementById('hiddenInput');
    els.textDisplay = document.getElementById('textDisplay');
    els.wpmValue = document.getElementById('wpmValue');
    els.accValue = document.getElementById('accValue');
    els.timeValue = document.getElementById('timeValue');
    els.startHint = document.getElementById('startHint');
    els.categorySelect = document.getElementById('categorySelect');
    els.modeChips = document.querySelectorAll('[data-mode]');
    els.durationChips = document.querySelectorAll('[data-duration]');
    els.restartBtn = document.getElementById('restartBtn');
    els.typingPanel = document.getElementById('typingPanel');
    els.resultsPanel = document.getElementById('resultsPanel');
    els.navTabs = document.querySelectorAll('.nav-tab');
    els.views = document.querySelectorAll('.view');
    els.themeGrid = document.getElementById('themeGrid');
    els.soundToggle = document.getElementById('soundToggle');
    els.blurToggle = document.getElementById('blurToggle');
    els.timerPosToggle = document.getElementById('timerPosToggle');
    els.resetStatsBtn = document.getElementById('resetStatsBtn');
  }

  function populateCategorySelect() {
    const categories = EthosTyping.getCategories();
    const labels = {
      spanish: 'Español', english: 'English', programming: 'Código',
      gaming: 'Gaming', science: 'Ciencia', movies: 'Cine',
      motivation: 'Motivación', history: 'Historia', sports: 'Deportes',
      memes: 'Memes', quotes: 'Citas',
    };
    els.categorySelect.innerHTML = categories
      .map(c => `<option value="${c}" ${c === currentSettings.category ? 'selected' : ''}>${labels[c] || c}</option>`)
      .join('');
  }

  function setupConfigBar() {
    els.categorySelect.addEventListener('change', (e) => {
      EthosSettings.set('category', e.target.value);
      currentSettings = EthosSettings.get();
      launchTest();
    });

    els.modeChips.forEach(chip => {
      chip.addEventListener('click', () => {
        els.modeChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        EthosSettings.set('mode', chip.dataset.mode);
        currentSettings = EthosSettings.get();
        launchTest();
      });
      if (chip.dataset.mode === currentSettings.mode) chip.classList.add('active');
    });

    els.durationChips.forEach(chip => {
      chip.addEventListener('click', () => {
        els.durationChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        EthosSettings.set('duration', parseInt(chip.dataset.duration, 10));
        currentSettings = EthosSettings.get();
        launchTest();
      });
      if (parseInt(chip.dataset.duration, 10) === currentSettings.duration) chip.classList.add('active');
    });

    els.restartBtn.addEventListener('click', launchTest);
  }

  function setupNav() {
    els.navTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        els.navTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        showView(tab.dataset.view);
      });
    });
  }

  function showView(viewId) {
    els.views.forEach(v => v.classList.toggle('active', v.id === viewId));
    if (viewId === 'dashboardView') renderDashboard();
    if (viewId === 'profileView') EthosProfile.render(document.getElementById('profileView'));
  }

  function updateLiveMetrics(remainingOrElapsed, elapsed, wpm) {
    const mode = currentSettings.mode;
    els.timeValue.textContent = mode === 'time'
      ? Math.ceil(remainingOrElapsed)
      : EthosUtils.formatTime(elapsed);
    els.wpmValue.textContent = wpm;
  }

  async function launchTest() {
    els.resultsPanel.style.display = 'none';
    els.typingPanel.style.display = '';
    els.wpmValue.textContent = '0';
    els.accValue.textContent = '100%';
    els.timeValue.textContent = currentSettings.mode === 'time' ? currentSettings.duration : '0:00';
    els.startHint.textContent = 'Empieza a escribir para iniciar el test…';
    els.textDisplay.classList.toggle('blurred', currentSettings.blurUntypedText);

    await EthosTyping.startNewTest({
      category: currentSettings.category,
      mode: currentSettings.mode,
      duration: currentSettings.duration,
      wordGoal: currentSettings.wordGoal,
      onTick: updateLiveMetrics,
      onEnd: onTestComplete,
    });
  }

  function onTestComplete(result) {
    const agg = EthosStats.recordSession({
      ...result,
      category: currentSettings.category,
      mode: currentSettings.mode,
      timestamp: Date.now(),
    });

    EthosHistory.add({
      wpm: result.wpm,
      accuracy: result.accuracy,
      category: currentSettings.category,
      mode: currentSettings.mode,
      timestamp: Date.now(),
    });

    const isPersonalBest = result.wpm >= agg.bestWpm && result.wpm > 0;

    els.resultsPanel.innerHTML = `
      ${isPersonalBest ? '<div class="pb-banner">🏆 ¡Nuevo récord personal!</div>' : ''}
      <div class="results-grid">
        <div class="result-stat highlight">
          <div class="metric-value">${result.wpm}</div>
          <div class="metric-label">WPM</div>
        </div>
        <div class="result-stat">
          <div class="metric-value">${result.accuracy}%</div>
          <div class="metric-label">Precisión</div>
        </div>
        <div class="result-stat">
          <div class="metric-value">${result.correctChars}</div>
          <div class="metric-label">Correctos</div>
        </div>
        <div class="result-stat">
          <div class="metric-value">${result.incorrectChars}</div>
          <div class="metric-label">Errores</div>
        </div>
        <div class="result-stat">
          <div class="metric-value">${Math.round(result.elapsedSeconds)}s</div>
          <div class="metric-label">Duración</div>
        </div>
      </div>
      <div class="results-actions">
        <button class="btn primary" id="tryAgainBtn">Intentar de nuevo</button>
      </div>
    `;
    els.typingPanel.style.display = 'none';
    els.resultsPanel.style.display = '';
    document.getElementById('tryAgainBtn').addEventListener('click', launchTest);
  }

  function renderDashboard() {
    const agg = EthosStats.getAggregate();
    const recent = EthosHistory.getRecent(40);

    document.getElementById('dashTestsCompleted').textContent = agg.testsCompleted;
    document.getElementById('dashBestWpm').textContent = agg.bestWpm;
    document.getElementById('dashAvgWpm').textContent = EthosStats.getAverageWpm();
    document.getElementById('dashAvgAcc').textContent = EthosStats.getAverageAccuracy() + '%';

    EthosHistory.renderChart(document.getElementById('wpmChart'), recent);
    EthosHistory.renderList(document.getElementById('historyList'), recent.slice(0, 15));
  }

  function setupSettingsView() {
    EthosThemes.renderPicker(els.themeGrid);

    els.soundToggle.classList.toggle('on', currentSettings.soundEnabled);
    els.soundToggle.addEventListener('click', () => {
      const next = !EthosSettings.get('soundEnabled');
      EthosSettings.set('soundEnabled', next);
      els.soundToggle.classList.toggle('on', next);
    });

    els.blurToggle.classList.toggle('on', currentSettings.blurUntypedText);
    els.blurToggle.addEventListener('click', () => {
      const next = !EthosSettings.get('blurUntypedText');
      EthosSettings.set('blurUntypedText', next);
      els.blurToggle.classList.toggle('on', next);
      currentSettings = EthosSettings.get();
    });

    els.timerPosToggle.classList.toggle('on', currentSettings.timerPosition === 'top');
    els.timerPosToggle.addEventListener('click', () => {
      const next = EthosSettings.get('timerPosition') === 'top' ? 'inline' : 'top';
      EthosSettings.set('timerPosition', next);
      els.timerPosToggle.classList.toggle('on', next === 'top');
    });

    els.resetStatsBtn.addEventListener('click', () => {
      if (confirm('¿Seguro que quieres borrar todas tus estadísticas y tu historial? Esta acción no se puede deshacer.')) {
        EthosStats.reset();
        EthosHistory.clear();
        EthosUtils.showToast('Estadísticas reiniciadas');
      }
    });
  }

  function init() {
    EthosThemes.init();
    cacheDom();
    EthosTyping.init({ hiddenInput: els.hiddenInput, textDisplay: els.textDisplay });
    populateCategorySelect();
    setupConfigBar();
    setupNav();
    setupSettingsView();
    launchTest();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
