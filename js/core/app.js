/**
 * Ethos Speedtyping v7.3 - Controlador Core y Persistencia
 * Ubicación sugerida: js/core/app.js
 */

document.addEventListener('DOMContentLoaded', () => {
  // 2. PERSISTENCIA DEL TEMA (LocalStorage)
  initThemeLocalStorage();

  // Inicializar Enrutamiento de Pestañas (Vistas)
  initTabsRouter();

  // Configurar Simulación de Sesión inicial
  initSampleTypingEngine();

  // Renderizar Clasificatoria inicial
  renderPracticeLeaderboard();
});

function initThemeLocalStorage() {
  const LOCAL_THEME_KEY = 'ethos_persistent_theme';
  const savedTheme = localStorage.getItem(LOCAL_THEME_KEY) || 'midnight';
  
  // Aplicar tema guardado al body
  document.body.setAttribute('data-theme', savedTheme);
  
  // Sincronizar el estado de la UI en los Ajustes
  document.querySelectorAll('.theme-option').forEach(option => {
    if (option.getAttribute('data-theme') === savedTheme) {
      option.classList.add('active');
    } else {
      option.classList.remove('active');
    }
    
    // Asignar el evento click interactivo para cambiar de tema
    option.addEventListener('click', () => {
      const chosenTheme = option.getAttribute('data-theme');
      document.body.setAttribute('data-theme', chosenTheme);
      localStorage.setItem(LOCAL_THEME_KEY, chosenTheme);
      
      document.querySelectorAll('.theme-option').forEach(o => o.classList.remove('active'));
      option.classList.add('active');
    });
  });
}

function initTabsRouter() {
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      // Remover activas
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      
      // Activar actual
      tab.classList.add('active');
      const targetViewId = tab.getAttribute('data-view');
      const targetViewEl = document.getElementById(targetViewId);
      
      if (targetViewEl) {
        targetViewEl.classList.add('active');
      }

      // Si entra a la pestaña de Perfil, refrescar la lista de Clasificatorias por esfuerzo
      if (targetViewId === 'profileView') {
        renderPracticeLeaderboard();
      }
    });
  });
}

// 3. REFACTORIZACIÓN DEL SISTEMA DE RANKING (Clasificatorias basadas en Cantidad de Práctica)
function renderPracticeLeaderboard() {
  const tbody = document.getElementById('rankingLeaderboardBody');
  if (!tbody) return;

  // Cargar estadísticas reales del usuario desde LocalStorage
  const userPracticeSessions = parseInt(localStorage.getItem('ethos_total_practices') || '0');
  const userMaxWpm = parseInt(localStorage.getItem('ethos_best_wpm') || '0');
  const currentUsername = document.getElementById('usernameInput')?.value || 'EthosTypist';

  // Pool de competidores virtuales (Bots) ordenados por esfuerzo
  const leaderboardData = [
    { name: 'MecaMaster_99', sessions: 64, maxWpm: 88, isBot: true },
    { name: 'AlphaKeys_Pro', sessions: 38, maxWpm: 105, isBot: true },
    { name: 'TypingWarrior', sessions: 22, maxWpm: 61, isBot: true },
    { name: 'KeyCat', sessions: 12, maxWpm: 70, isBot: true },
    { name: 'ScribeBot', sessions: 5, maxWpm: 52, isBot: true }
  ];

  // Agregar al usuario real al conjunto de datos
  leaderboardData.push({
    name: `${currentUsername} (Tú)`,
    sessions: userPracticeSessions,
    maxWpm: userMaxWpm,
    isBot: false
  });

  // ORDENAR EXCLUSIVAMENTE POR CANTIDAD DE PRÁCTICA (De mayor a menor)
  leaderboardData.sort((a, b) => b.sessions - a.sessions);

  // Actualizar la interfaz de Rangos del Perfil para reflejar la Constancia
  const userRankLabel = document.getElementById('userRank');
  const xpCurrentLabel = document.getElementById('xpCurrent');
  const xpGoalLabel = document.getElementById('xpGoal');
  const xpBarFill = document.getElementById('xpBarFill');

  if (userRankLabel) {
    if (userPracticeSessions >= 50) {
      userRankLabel.textContent = 'Leyenda Constante (Diamante)';
      userRankLabel.className = 'rank-badge rank-diamond';
      if (xpBarFill) xpBarFill.style.width = '100%';
    } else if (userPracticeSessions >= 25) {
      userRankLabel.textContent = 'Veterano (Oro)';
      userRankLabel.className = 'rank-badge rank-gold';
      if (xpBarFill) xpBarFill.style.width = '75%';
    } else if (userPracticeSessions >= 10) {
      userRankLabel.textContent = 'Iniciado Avanzado (Plata)';
      userRankLabel.className = 'rank-badge rank-silver';
      if (xpBarFill) xpBarFill.style.width = '45%';
    } else {
      userRankLabel.textContent = 'Recluta (Bronce)';
      userRankLabel.className = 'rank-badge rank-bronze';
      if (xpBarFill) xpBarFill.style.width = '15%';
    }
    
    if (xpCurrentLabel) xpCurrentLabel.textContent = `${userPracticeSessions} Sesiones`;
    if (xpGoalLabel) xpGoalLabel.textContent = userPracticeSessions >= 50 ? 'Rango Máximo Alcanzado' : `Siguiente Rango: ${userPracticeSessions < 10 ? 10 : userPracticeSessions < 25 ? 25 : 50} Sesiones`;
  }

  // Generar filas HTML limpias
  tbody.innerHTML = '';
  leaderboardData.forEach((player, index) => {
    const row = document.createElement('tr');
    row.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
    
    if (!player.isBot) {
      row.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
      row.style.fontWeight = 'bold';
    }

    let medalColor = 'inherit';
    if (index === 0) medalColor = '#ffd700'; // Oro
    if (index === 1) medalColor = '#c0c0c0'; // Plata
    if (index === 2) medalColor = '#cd7f32'; // Bronce

    row.innerHTML = `
      <td style="padding: 12px 10px; color: ${medalColor}">${index + 1}º</td>
      <td style="padding: 12px 10px;">${player.name}</td>
      <td style="padding: 12px 10px; text-align: center; color: var(--accent-color, #3b82f6)">
        <strong>${player.sessions}</strong> completados
      </td>
      <td style="padding: 12px 10px; text-align: right; opacity: 0.6; font-size:0.9rem;">${player.maxWpm} WPM</td>
    `;
    tbody.appendChild(row);
  });
}

// Inicialización de simulación de test interactivo para pruebas de guardado
function initSampleTypingEngine() {
  const textDisplay = document.getElementById('textDisplay');
  const practiceDisplay = document.getElementById('practiceTextDisplay');
  
  if (textDisplay && window.getEthosText) {
    textDisplay.textContent = window.getEthosText('spanish', 'medium');
  }
  if (practiceDisplay && window.getEthosText) {
    practiceDisplay.textContent = window.getEthosText('code', 'short');
  }

  // Escuchar el botón de reiniciar para simular la subida del contador de prácticas
  const restartBtn = document.getElementById('restartBtn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      // Simula la finalización exitosa de una sesión para probar la persistencia del ranking
      let currentPractices = parseInt(localStorage.getItem('ethos_total_practices') || '0');
      currentPractices++;
      localStorage.setItem('ethos_total_practices', currentPractices);
      
      // Simular estadística informativa secundaria de WPM aleatoria entre 50 y 90
      let currentBest = parseInt(localStorage.getItem('ethos_best_wpm') || '0');
      let simulatedWpm = Math.floor(Math.random() * (90 - 50 + 1)) + 50;
      if (simulatedWpm > currentBest) {
        localStorage.setItem('ethos_best_wpm', simulatedWpm);
      }

      alert(`¡Sesión simulada guardada! Total acumulado: ${currentPractices} textos completados.`);
      
      // Refrescar paneles informativos
      const category = document.getElementById('categorySelect')?.value || 'spanish';
      if (textDisplay) textDisplay.textContent = window.getEthosText(category, 'medium');
      renderPracticeLeaderboard();
    });
  }

  // Guardar perfil manualmente desde la UI
  const saveProfileBtn = document.getElementById('saveProfileBtn');
  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
      const inputVal = document.getElementById('usernameInput').value.trim();
      if (inputVal) {
        localStorage.setItem('ethos_username', inputVal);
        alert('¡Identidad actualizada en la base de datos local!');
        renderPracticeLeaderboard();
      }
    });
  }

  // Restablecer aplicación
  const resetBtn = document.getElementById('resetStatsBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('¿Estás seguro de que deseas reiniciar todos tus datos de localStorage?')) {
        localStorage.clear();
        location.reload();
      }
    });
  }
}