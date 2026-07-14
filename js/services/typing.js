/* ============================================
   Ethos Speedtyping v7 — typing.js
   Core typing engine: text generation, input
   handling, live metrics, completion detection.
   ============================================ */

const EthosTyping = (() => {
  let elements = {};
  let state = {};
  let timer = null;
  let phraseCache = {};

  const CATEGORIES = [
    'spanish', 'english', 'programming', 'gaming', 'science',
    'movies', 'motivation', 'history', 'sports', 'memes', 'quotes',
  ];

  function init(refs) {
    elements = refs;
    elements.hiddenInput.addEventListener('input', onInput);
    elements.hiddenInput.addEventListener('keydown', onKeyDown);
    elements.textDisplay.addEventListener('click', () => elements.hiddenInput.focus());
    resetState();
  }

  async function loadCategory(category) {
    if (phraseCache[category]) return phraseCache[category];
    try {
      const res = await fetch(`data/${category}.json`);
      const json = await res.json();
      phraseCache[category] = json.phrases || [];
    } catch (e) {
      console.warn('[EthosTyping] failed to load category', category, e);
      phraseCache[category] = ['No se pudieron cargar las frases. Verifica la conexión.'];
    }
    return phraseCache[category];
  }

  async function buildText(category, minChars = 220) {
    const phrases = await loadCategory(category);
    let text = '';
    while (text.length < minChars) {
      text += (text ? ' ' : '') + EthosUtils.randomChoice(phrases);
    }
    return text;
  }

  function resetState() {
    state = {
      text: '',
      chars: [],
      cursor: 0,
      correctCount: 0,
      incorrectCount: 0,
      totalKeystrokes: 0,
      started: false,
      finished: false,
      startTime: null,
    };
  }

  function renderText() {
    elements.textDisplay.innerHTML = state.chars
      .map((c, i) => {
        let cls = 'char';
        if (i < state.cursor) cls += c.status === 'incorrect' ? ' incorrect' : ' correct';
        if (i === state.cursor) cls += ' current';
        return `<span class="${cls}" data-idx="${i}">${EthosUtils.escapeHtml(c.value === ' ' ? '\u00A0' : c.value)}</span>`;
      })
      .join('');
  }

  async function startNewTest({ category, mode, duration, wordGoal, onTick, onEnd }) {
    resetState();
    const targetChars = mode === 'words' ? wordGoal * 6 : 260;
    const text = await buildText(category, targetChars);
    state.text = text;
    state.chars = text.split('').map(ch => ({ value: ch, status: null }));
    renderText();

    timer = new EthosTimer({
      mode,
      duration,
      onTick: (remainingOrElapsed, elapsed) => onTick(remainingOrElapsed, elapsed, computeLiveWpm(elapsed)),
      onEnd: (elapsed) => finish(elapsed, onEnd),
    });

    elements.hiddenInput.value = '';
    elements.hiddenInput.focus();
  }

  function computeLiveWpm(elapsedSeconds) {
    return EthosStats.calcWpm(state.correctCount, elapsedSeconds || 0.1);
  }

  function onKeyDown(e) {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (state.cursor > 0) {
        state.cursor -= 1;
        state.chars[state.cursor].status = null;
        renderText();
      }
    }
  }

  function onInput(e) {
    const inputChar = e.data;
    if (!inputChar) return;
    elements.hiddenInput.value = '';

    if (!state.started) {
      state.started = true;
      state.startTime = Date.now();
      timer.start();
    }
    if (state.finished || state.cursor >= state.chars.length) return;

    const expected = state.chars[state.cursor].value;
    const isCorrect = inputChar === expected;
    state.chars[state.cursor].status = isCorrect ? 'correct' : 'incorrect';
    state.totalKeystrokes += 1;
    if (isCorrect) state.correctCount += 1;
    else state.incorrectCount += 1;

    state.cursor += 1;

    const spanEl = elements.textDisplay.querySelector(`[data-idx="${state.cursor - 1}"]`);
    if (spanEl && !isCorrect) {
      spanEl.classList.add('flash');
      setTimeout(() => spanEl.classList.remove('flash'), 300);
    }

    renderText();

    if (state.cursor >= state.chars.length) {
      const elapsed = (Date.now() - state.startTime) / 1000;
      finish(elapsed);
    }
  }

  function finish(elapsedSeconds, externalOnEnd) {
    if (state.finished) return;
    state.finished = true;
    if (timer) timer.stop(false);

    const wpm = EthosStats.calcWpm(state.correctCount, elapsedSeconds);
    const accuracy = EthosStats.calcAccuracy(state.correctCount, state.totalKeystrokes);

    const result = {
      wpm,
      accuracy,
      correctChars: state.correctCount,
      incorrectChars: state.incorrectCount,
      totalChars: state.totalKeystrokes,
      elapsedSeconds,
    };

    if (externalOnEnd) externalOnEnd(result);
    else if (state.onEndCallback) state.onEndCallback(result);
  }

  function stop() {
    if (timer) timer.stop(false);
  }

  function getCategories() {
    return CATEGORIES;
  }

  return { init, startNewTest, stop, getCategories, buildText };
})();
