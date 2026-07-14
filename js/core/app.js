/**
 * ETHOS SPEEDTYPING v7.3 - ENGINE CORE NATIVO
 */

// --- SEMILLAS DE BASE DE DATOS LOCALES ---
const CATEGORIES_DATA = {
  spanish: [
    "el veloz murcielago hindu comia feliz cardillo y cafe",
    "programar con javascript en un entorno nativo es sumamente divertido",
    "disfruta el proceso de aprendizaje un paso a la vez",
    "la constancia supera al talento cuando el talento no se esfuerza",
    "mecanografia moderna en un mundo digital y optimizado"
  ],
  english: [
    "the quick brown fox jumps over the lazy dog",
    "coding websites with vanilla html css and javascript feels fast",
    "consistency is key to master any digital discipline",
    "never stop learning because life never stops teaching",
    "beautiful web applications deserve fast typing metrics"
  ],
  code: [
    "const app = document.getElementById('app');",
    "let isActive = true; function init() { console.log('Ready'); }",
    "document.addEventListener('keydown', (event) => { return; });",
    "const result = array.map(item => item.value);",
    "export default class Database { constructor() {} }"
  ],
  gaming: [
    "necesito curacion en el punto de control capturen la zona",
    "el heroe legendario derroto al jefe final con un golpe critico",
    "manten el mapa de juego vigilado para evitar emboscadas rapidas",
    "la estrategia en equipo es la clave del exito competitivo"
  ],
  science: [
    "la velocidad de la luz en el vacio es una constante fisica universal",
    "el adn contiene la informacion genetica de los seres vivos",
    "la teoria de la relatividad general de einstein cambio el espacio tiempo"
  ]
};

// --- ESTADO GENERAL DE LA APLICACIÓN ---
let appState = {
  selectedCategory: 'spanish',
  gameMode: 'time', 
  duration: 30,
  timeLeft: 30,
  words: [],
  activeWordIndex: 0,
  testStarted: false,
  timerInterval: null,
  stats: {
    correctChars: 0,
    incorrectChars: 0,
    totalTyped: 0
  },
  
  // Historial para gráficas
  historyWpm: [10, 25, 30, 42], // Valores por defecto ilustrativos iniciales
  
  // Preferencias
  soundEnabled: true,
  ignoreCase: false,
  ignorePunctuation: false,
  
  // Perfil
  username: "EthosTypist",
  avatarSeed: "Ethos1",
  bestWpm: 0,
  testsCompleted: 0,

  // Estado especial para modo Práctica Interactiva
  practice: {
    words: [],
    activeWordIndex: 0,
    typedValue: '',
    hasFinished: false
  }
};

let progressChartInstance = null; // Instancia global de Chart.js

// --- SÍNTESIS DE AUDIO REALISTA ---
function playKeyboardClick() {
  if (!appState.soundEnabled) return;
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(140 + Math.random() * 60, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
  } catch (err) {
    console.warn("No se pudo iniciar el sintetizador de audio:", err);
  }
}

// --- CONSTRUCTOR DE TEXTO Y EFECTO CARRUSEL ---
function sanitizeText(text) {
  let result = text;
  if (appState.ignoreCase) result = result.toLowerCase();
  if (appState.ignorePunctuation) {
    result = result.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'¿]/g, "");
  }
  return result;
}

function generateText() {
  const list = CATEGORIES_DATA[appState.selectedCategory] || CATEGORIES_DATA['spanish'];
  let rawText = "";
  for (let i = 0; i < 5; i++) {
    rawText += list[Math.floor(Math.random() * list.length)] + " ";
  }
  rawText = rawText.trim();
  rawText = sanitizeText(rawText);

  appState.words = rawText.split(/\s+/);
  
  if (appState.gameMode === 'words') {
    appState.words = appState.words.slice(0, appState.duration);
  }

  const textDisplay = document.getElementById('textDisplay');
  textDisplay.innerHTML = '';
  
  appState.words.forEach((word, index) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = index === 0 ? 'word active' : 'word';
    wordSpan.id = `word-${index}`;
    
    word.split('').forEach(char => {
      const charSpan = document.createElement('span');
      charSpan.className = 'letter pending';
      charSpan.textContent = char;
      wordSpan.appendChild(charSpan);
    });
    
    textDisplay.appendChild(wordSpan);
  });
  
  appState.activeWordIndex = 0;
  alignCarousel('textDisplay', appState.activeWordIndex, '.carousel-container');
}

function alignCarousel(displayId, activeIndex, containerSelector) {
  const container = document.querySelector(containerSelector);
  const textDisplay = document.getElementById(displayId);
  const activeWord = textDisplay.querySelector(`.word:nth-child(${activeIndex + 1})`);
  
  if (!activeWord || !container) return;
  
  const containerWidth = container.offsetWidth;
  const activeOffsetLeft = activeWord.offsetLeft;
  const activeWidth = activeWord.offsetWidth;
  
  const shiftX = (containerWidth / 2) - activeOffsetLeft - (activeWidth / 2);
  textDisplay.style.transform = `translateX(${shiftX}px)`;
}

// --- MOTOR DE ESCRITURA PRINCIPAL ---
const hiddenInput = document.getElementById('hiddenInput');

hiddenInput.addEventListener('input', (e) => {
  if (!appState.testStarted) {
    appState.testStarted = true;
    document.getElementById('startHint').style.display = 'none';
    startTimer();
  }

  const typedVal = hiddenInput.value;
  const activeWord = appState.words[appState.activeWordIndex];
  const activeWordSpan = document.getElementById(`word-${appState.activeWordIndex}`);
  
  if (!activeWordSpan) return;
  const letterSpans = activeWordSpan.querySelectorAll('.letter');
  
  playKeyboardClick();
  
  if (typedVal.endsWith(' ')) {
    const cleanVal = typedVal.trim();
    if (cleanVal === activeWord) {
      activeWordSpan.className = 'word completed';
      appState.stats.correctChars += activeWord.length + 1;
    } else {
      activeWordSpan.className = 'word completed incorrect-word';
    }
    
    appState.activeWordIndex++;
    hiddenInput.value = '';
    
    if (appState.activeWordIndex >= appState.words.length) {
      endGame();
    } else {
      const nextWordSpan = document.getElementById(`word-${appState.activeWordIndex}`);
      if (nextWordSpan) nextWordSpan.className = 'word active';
      alignCarousel('textDisplay', appState.activeWordIndex, '.carousel-container');
    }
    return;
  }
  
  for (let i = 0; i < letterSpans.length; i++) {
    const targetChar = activeWord[i];
    const typedChar = typedVal[i];
    
    if (typedChar === undefined) {
      letterSpans[i].className = 'letter pending';
    } else if (typedChar === targetChar) {
      letterSpans[i].className = 'letter correct';
    } else {
      letterSpans[i].className = 'letter incorrect';
      appState.stats.incorrectChars++;
    }
  }
  
  calculateLiveMetrics();
});

function startTimer() {
  if (appState.timerInterval) clearInterval(appState.timerInterval);
  appState.timeLeft = appState.gameMode === 'time' ? appState.duration : 0;
  document.getElementById('timeValue').textContent = appState.timeLeft;
  
  appState.timerInterval = setInterval(() => {
    if (appState.gameMode === 'time') {
      appState.timeLeft--;
      document.getElementById('timeValue').textContent = appState.timeLeft;
      if (appState.timeLeft <= 0) endGame();
    } else {
      appState.timeLeft++;
      document.getElementById('timeValue').textContent = appState.timeLeft;
    }
  }, 1000);
}

function calculateLiveMetrics() {
  const totalCorrect = appState.stats.correctChars;
  const elapsed = appState.gameMode === 'time' ? (appState.duration - appState.timeLeft) : appState.timeLeft;
  if (elapsed <= 0) return;
  
  const wpm = Math.round((totalCorrect / 5) / (elapsed / 60));
  document.getElementById('wpmValue').textContent = isNaN(wpm) || wpm === Infinity ? 0 : wpm;
  
  const totalTyped = appState.stats.correctChars + appState.stats.incorrectChars;
  const acc = totalTyped > 0 ? Math.round((appState.stats.correctChars / totalTyped) * 100) : 100;
  document.getElementById('accValue').textContent = `${acc}%`;
}

function endGame() {
  clearInterval(appState.timerInterval);
  appState.testStarted = false;
  
  const elapsed = appState.gameMode === 'time' ? appState.duration : appState.timeLeft;
  const wpm = Math.round((appState.stats.correctChars / 5) / (elapsed / 60));
  const totalTyped = appState.stats.correctChars + appState.stats.incorrectChars;
  const acc = totalTyped > 0 ? Math.round((appState.stats.correctChars / totalTyped) * 100) : 100;

  appState.testsCompleted++;
  if (wpm > appState.bestWpm) appState.bestWpm = wpm;
  
  // Guardar WPM en histórico (máx 10 registros)
  appState.historyWpm.push(wpm);
  if (appState.historyWpm.length > 10) appState.historyWpm.shift();

  saveData();
  updateDashboard();

  document.getElementById('typingPanel').style.display = 'none';
  const resultsPanel = document.getElementById('resultsPanel');
  resultsPanel.style.display = 'block';
  
  document.getElementById('resWpm').textContent = isNaN(wpm) ? 0 : wpm;
  document.getElementById('resAcc').textContent = `${acc}%`;
  document.getElementById('resKeys').textContent = `${appState.stats.correctChars} / ${appState.stats.incorrectChars}`;
}

function resetGame() {
  if (appState.timerInterval) {
    clearInterval(appState.timerInterval);
    appState.timerInterval = null;
  }
  appState.testStarted = false;
  appState.stats.correctChars = 0;
  appState.stats.incorrectChars = 0;
  
  document.getElementById('wpmValue').textContent = '0';
  document.getElementById('accValue').textContent = '100%';
  
  if (appState.gameMode === 'time') {
    appState.timeLeft = appState.duration;
    document.getElementById('timerLabel').textContent = 'Tiempo';
  } else {
    appState.timeLeft = 0;
    document.getElementById('timerLabel').textContent = 'Cronómetro';
  }
  document.getElementById('timeValue').textContent = appState.timeLeft;
  
  hiddenInput.value = '';
  document.getElementById('startHint').style.display = 'block';
  document.getElementById('typingPanel').style.display = 'block';
  document.getElementById('resultsPanel').style.display = 'none';
  
  generateText();
  setTimeout(() => { hiddenInput.focus(); }, 50);
}

// --- MODO DE PRÁCTICA CON TECLADO VIRTUAL ---
const practiceHiddenInput = document.getElementById('practiceHiddenInput');

function loadPracticeSentence() {
  const list = CATEGORIES_DATA[appState.selectedCategory] || CATEGORIES_DATA['spanish'];
  let phrase = list[Math.floor(Math.random() * list.length)];
  phrase = sanitizeText(phrase);
  
  appState.practice.words = phrase.split(/\s+/);
  appState.practice.activeWordIndex = 0;
  appState.practice.hasFinished = false;
  
  const practiceTextDisplay = document.getElementById('practiceTextDisplay');
  practiceTextDisplay.innerHTML = '';
  
  appState.practice.words.forEach((word, index) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = index === 0 ? 'word active' : 'word';
    wordSpan.id = `pword-${index}`;
    
    word.split('').forEach(char => {
      const charSpan = document.createElement('span');
      charSpan.className = 'letter pending';
      charSpan.textContent = char;
      wordSpan.appendChild(charSpan);
    });
    
    practiceTextDisplay.appendChild(wordSpan);
  });
  
  practiceHiddenInput.value = '';
  alignCarousel('practiceTextDisplay', 0, '.practice-carousel');
  highlightNextKey();
}

function highlightNextKey() {
  document.querySelectorAll('.key').forEach(key => key.classList.remove('next-key-hint'));
  
  if (appState.practice.hasFinished) {
    document.getElementById('key-ENTER').classList.add('next-key-hint');
    return;
  }
  
  const activeWord = appState.practice.words[appState.practice.activeWordIndex];
  const typedVal = practiceHiddenInput.value;
  let nextChar = '';
  
  if (typedVal.length === activeWord.length) {
    nextChar = ' ';
  } else {
    nextChar = activeWord[typedVal.length];
  }
  
  if (!nextChar) return;
  
  let keyId = '';
  if (nextChar === ' ') {
    keyId = 'key-SPACE';
  } else if (nextChar === ',') {
    keyId = 'key-COMMA';
  } else if (nextChar === '.') {
    keyId = 'key-PERIOD';
  } else if (nextChar === '-') {
    keyId = 'key-MINUS';
  } else {
    keyId = `key-${nextChar.toUpperCase()}`;
  }
  
  const targetKeyElement = document.getElementById(keyId);
  if (targetKeyElement) {
    targetKeyElement.classList.add('next-key-hint');
  }
}

practiceHiddenInput.addEventListener('input', () => {
  const typedVal = practiceHiddenInput.value;
  const activeWord = appState.practice.words[appState.practice.activeWordIndex];
  const activeWordSpan = document.getElementById(`pword-${appState.practice.activeWordIndex}`);
  
  if (!activeWordSpan) return;
  const letterSpans = activeWordSpan.querySelectorAll('.letter');
  playKeyboardClick();
  
  if (typedVal.endsWith(' ')) {
    const cleanVal = typedVal.trim();
    activeWordSpan.className = cleanVal === activeWord ? 'word completed' : 'word completed incorrect-word';
    
    appState.practice.activeWordIndex++;
    practiceHiddenInput.value = '';
    
    if (appState.practice.activeWordIndex >= appState.practice.words.length) {
      appState.practice.hasFinished = true;
    } else {
      const nextWordSpan = document.getElementById(`pword-${appState.practice.activeWordIndex}`);
      if (nextWordSpan) nextWordSpan.className = 'word active';
      alignCarousel('practiceTextDisplay', appState.practice.activeWordIndex, '.practice-carousel');
    }
    highlightNextKey();
    return;
  }
  
  for (let i = 0; i < letterSpans.length; i++) {
    const targetChar = activeWord[i];
    const typedChar = typedVal[i];
    if (typedChar === undefined) {
      letterSpans[i].className = 'letter pending';
    } else if (typedChar === targetChar) {
      letterSpans[i].className = 'letter correct';
    } else {
      letterSpans[i].className = 'letter incorrect';
    }
  }
  highlightNextKey();
});

practiceHiddenInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    if (appState.practice.hasFinished) {
      loadPracticeSentence();
      practiceHiddenInput.focus();
    }
  }
});

document.querySelector('.practice-carousel').addEventListener('click', () => { practiceHiddenInput.focus(); });
document.getElementById('digitalKeyboard').addEventListener('click', () => { practiceHiddenInput.focus(); });
document.getElementById('nextPracticeBtn').addEventListener('click', () => {
  loadPracticeSentence();
  practiceHiddenInput.focus();
});

// --- SISTEMA DE GRÁFICAS DE CHART.JS ---
function initOrUpdateChart() {
  const ctx = document.getElementById('progressChart').getContext('2d');
  const labels = appState.historyWpm.map((_, i) => `Test ${i + 1}`);
  
  // Obtener color del tema actual para la línea
  const theme = document.body.getAttribute('data-theme') || 'midnight';
  let accentColor = '#5865f2';
  if (theme === 'aurora') accentColor = '#10b981';
  if (theme === 'ember') accentColor = '#f97316';
  if (theme === 'mono') accentColor = '#ffffff';

  if (progressChartInstance) {
    progressChartInstance.data.labels = labels;
    progressChartInstance.data.datasets[0].data = appState.historyWpm;
    progressChartInstance.data.datasets[0].borderColor = accentColor;
    progressChartInstance.data.datasets[0].backgroundColor = accentColor + '22';
    progressChartInstance.update();
  } else {
    progressChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Velocidad (WPM)',
          data: appState.historyWpm,
          borderColor: accentColor,
          backgroundColor: accentColor + '22',
          borderWidth: 3,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: accentColor,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#6b7280', font: { family: 'Inter' } }
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#6b7280', font: { family: 'Inter' } },
            suggestedMin: 0
          }
        }
      }
    });
  }
}

// --- SISTEMA DE PROGRESO DE RANGOS ---
function updateRankAndXP() {
  const wpm = appState.bestWpm;
  let rank = "Recluta (Bronce)";
  let min = 0;
  let max = 40;
  let frameClass = "frame-bronze";

  if (wpm >= 40 && wpm < 70) {
    rank = "Veterano (Plata)";
    min = 40;
    max = 70;
    frameClass = "frame-silver";
  } else if (wpm >= 70 && wpm < 100) {
    rank = "Maestro (Oro)";
    min = 70;
    max = 100;
    frameClass = "frame-gold";
  } else if (wpm >= 100) {
    rank = "Cósmico (Diamante)";
    min = 100;
    max = 150;
    frameClass = "frame-diamond";
  }

  // Actualizar marco visual del avatar
  const frame = document.getElementById('profileFrame');
  frame.className = `profile-avatar-wrapper ${frameClass}`;

  // Actualizar barra e indicadores
  document.getElementById('userRank').textContent = rank;
  const progressPercent = Math.min(100, Math.max(0, ((wpm - min) / (max - min)) * 100));
  document.getElementById('xpBarFill').style.width = `${progressPercent}%`;
  document.getElementById('xpCurrent').textContent = `${wpm} WPM`;
  document.getElementById('xpGoal').textContent = wpm >= 100 ? "¡Nivel Máximo!" : `Siguiente Rango: ${max} WPM`;
}

// --- NAVEGACIÓN SPA ---
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    tab.classList.add('active');
    const viewId = tab.getAttribute('data-view');
    document.getElementById(viewId).classList.add('active');
    
    if (viewId === 'typingView') {
      resetGame();
    } else if (viewId === 'practiceView') {
      loadPracticeSentence();
      setTimeout(() => { practiceHiddenInput.focus(); }, 150);
    } else if (viewId === 'dashboardView') {
      setTimeout(initOrUpdateChart, 50); // Generar gráfico al renderizar
    }
  });
});

// Atajo de Teclado global
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'Enter') {
    e.preventDefault();
    resetGame();
  }
});

// Selector de Modos de Juego
document.querySelectorAll('[data-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mode]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    appState.gameMode = btn.getAttribute('data-mode');
    
    if (appState.gameMode === 'time') {
      document.getElementById('durationChips').style.display = 'flex';
      document.getElementById('wordChips').style.display = 'none';
      appState.duration = parseInt(document.querySelector('#durationChips .active').getAttribute('data-value'));
    } else {
      document.getElementById('durationChips').style.display = 'none';
      document.getElementById('wordChips').style.display = 'flex';
      appState.duration = parseInt(document.querySelector('#wordChips .active').getAttribute('data-value'));
    }
    resetGame();
  });
});

document.querySelectorAll('#durationChips .chip, #wordChips .chip').forEach(btn => {
  btn.addEventListener('click', () => {
    const parent = btn.parentElement;
    parent.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    appState.duration = parseInt(btn.getAttribute('data-value'));
    resetGame();
  });
});

document.getElementById('categorySelect').addEventListener('change', (e) => {
  appState.selectedCategory = e.target.value;
  resetGame();
});

// --- PERSISTENCIA & STORAGE ---
function loadData() {
  const data = localStorage.getItem('ethos_speedtyping_profile');
  if (data) {
    const parsed = JSON.parse(data);
    appState.username = parsed.username || "EthosTypist";
    appState.avatarSeed = parsed.avatarSeed || "Ethos1";
    appState.bestWpm = parsed.bestWpm || 0;
    appState.testsCompleted = parsed.testsCompleted || 0;
    appState.historyWpm = parsed.historyWpm || [10, 25, 30, 42];
    appState.soundEnabled = parsed.soundEnabled !== undefined ? parsed.soundEnabled : true;
    appState.ignoreCase = parsed.ignoreCase !== undefined ? parsed.ignoreCase : false;
    appState.ignorePunctuation = parsed.ignorePunctuation !== undefined ? parsed.ignorePunctuation : false;
    
    document.getElementById('usernameInput').value = appState.username;
    document.getElementById('soundToggle').checked = appState.soundEnabled;
    document.getElementById('ignoreCaseToggle').checked = appState.ignoreCase;
    document.getElementById('ignorePunctuationToggle').checked = appState.ignorePunctuation;
  }
  
  // Sincronizar Avatar visualmente
  const avatarUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${appState.avatarSeed}`;
  document.getElementById('currentAvatarImg').src = avatarUrl;
}

function saveData() {
  const data = {
    username: appState.username,
    avatarSeed: appState.avatarSeed,
    bestWpm: appState.bestWpm,
    testsCompleted: appState.testsCompleted,
    historyWpm: appState.historyWpm,
    soundEnabled: appState.soundEnabled,
    ignoreCase: appState.ignoreCase,
    ignorePunctuation: appState.ignorePunctuation
  };
  localStorage.setItem('ethos_speedtyping_profile', JSON.stringify(data));
}

function updateDashboard() {
  document.getElementById('dashTestsCompleted').textContent = appState.testsCompleted;
  document.getElementById('dashBestWpm').textContent = appState.bestWpm;
  
  const sum = appState.historyWpm.reduce((a, b) => a + b, 0);
  const avg = appState.historyWpm.length > 0 ? Math.round(sum / appState.historyWpm.length) : 0;
  document.getElementById('dashAvgWpm').textContent = avg;

  updateRankAndXP();
}

// --- EVENTOS DEL PERFIL ---
document.querySelectorAll('.avatar-option').forEach(img => {
  img.addEventListener('click', () => {
    const seed = img.getAttribute('data-avatar');
    appState.avatarSeed = seed;
    document.getElementById('currentAvatarImg').src = `https://api.dicebear.com/7.x/bottts/svg?seed=${seed}`;
  });
});

document.getElementById('saveProfileBtn').addEventListener('click', () => {
  appState.username = document.getElementById('usernameInput').value;
  saveData();
  updateRankAndXP();
  alert("¡Perfil de Mecanógrafo actualizado con éxito!");
});

// --- AJUSTES Y EVENTOS ---
document.getElementById('soundToggle').addEventListener('change', (e) => {
  appState.soundEnabled = e.target.checked;
  saveData();
});

document.getElementById('ignoreCaseToggle').addEventListener('change', (e) => {
  appState.ignoreCase = e.target.checked;
  saveData();
  resetGame();
});

document.getElementById('ignorePunctuationToggle').addEventListener('change', (e) => {
  appState.ignorePunctuation = e.target.checked;
  saveData();
  resetGame();
});

document.getElementById('resetStatsBtn').addEventListener('click', () => {
  if (confirm("¿Estás seguro de que deseas restablecer por completo la aplicación?")) {
    localStorage.clear();
    location.reload();
  }
});

document.getElementById('closeResultsBtn').addEventListener('click', () => {
  resetGame();
});

// Configuración de temas
document.querySelectorAll('.theme-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.theme-option').forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
    const theme = opt.getAttribute('data-theme');
    document.body.setAttribute('data-theme', theme);
    if (progressChartInstance) initOrUpdateChart(); // Actualizar colores en caliente
  });
});

// Inicialización del tutorial (onboarding)
function initOnboarding() {
  const modal = document.getElementById('onboardingModal');
  const hasCompleted = localStorage.getItem('ethos_onboarding_done');
  if (!hasCompleted) modal.style.display = 'flex';
  
  document.getElementById('closeOnboardingBtn').addEventListener('click', () => {
    localStorage.setItem('ethos_onboarding_done', 'true');
    modal.style.display = 'none';
    hiddenInput.focus();
  });
}

// --- BOOTSTRAP INITIALIZATION ---
window.addEventListener('resize', () => {
  alignCarousel('textDisplay', appState.activeWordIndex, '.carousel-container');
  alignCarousel('practiceTextDisplay', appState.practice.activeWordIndex, '.practice-carousel');
});

window.onload = () => {
  loadData();
  updateDashboard();
  initOnboarding();
  resetGame();
};