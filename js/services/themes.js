/* ============================================
   Ethos Speedtyping v7 — themes.js
   ============================================ */

const EthosThemes = (() => {
  const THEMES = [
    { id: 'midnight', name: 'Midnight', dots: ['#7c5cff', '#5eead4', '#0a0c12'] },
    { id: 'aurora', name: 'Aurora', dots: ['#34e2c4', '#7ee787', '#050e13'] },
    { id: 'ember', name: 'Ember', dots: ['#ff7a45', '#ffd166', '#120a0a'] },
    { id: 'orchid', name: 'Orchid', dots: ['#d68eff', '#8ee3c4', '#100a14'] },
    { id: 'glacier', name: 'Glacier', dots: ['#5ec9ff', '#a7f0ba', '#08111a'] },
    { id: 'mono', name: 'Mono', dots: ['#e7e9f5', '#9ba0b8', '#0b0b0b'] },
  ];

  function getThemes() {
    return THEMES;
  }

  function apply(themeId) {
    const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
    document.body.setAttribute('data-theme', theme.id);
    EthosUtils.storageSet('theme', theme.id);
    return theme;
  }

  function getSaved() {
    return EthosUtils.storageGet('theme', 'midnight');
  }

  function renderPicker(container, onSelect) {
    container.innerHTML = '';
    const current = getSaved();
    THEMES.forEach(theme => {
      const el = document.createElement('div');
      el.className = 'theme-swatch' + (theme.id === current ? ' active' : '');
      el.dataset.theme = theme.id;
      el.innerHTML = `
        <div class="theme-swatch-dots">
          ${theme.dots.map(c => `<span class="theme-dot" style="background:${c}"></span>`).join('')}
        </div>
        <div class="theme-swatch-name">${theme.name}</div>
      `;
      el.addEventListener('click', () => {
        apply(theme.id);
        container.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
        el.classList.add('active');
        if (onSelect) onSelect(theme.id);
      });
      container.appendChild(el);
    });
  }

  function init() {
    apply(getSaved());
  }

  return { getThemes, apply, getSaved, renderPicker, init };
})();
