/* ============================================
   Ethos Speedtyping v7 — settings.js
   ============================================ */

const EthosSettings = (() => {
  const DEFAULTS = {
    soundEnabled: false,
    timerPosition: 'inline', // 'inline' | 'top'
    blurUntypedText: false,
    duration: 30, // default timed mode length (seconds)
    mode: 'time', // 'time' | 'words'
    wordGoal: 25,
    category: 'spanish',
  };

  let current = { ...DEFAULTS, ...EthosUtils.storageGet('settings', {}) };

  function get(key) {
    return key ? current[key] : { ...current };
  }

  function set(key, value) {
    current[key] = value;
    EthosUtils.storageSet('settings', current);
  }

  function update(patch) {
    current = { ...current, ...patch };
    EthosUtils.storageSet('settings', current);
  }

  return { get, set, update, DEFAULTS };
})();
