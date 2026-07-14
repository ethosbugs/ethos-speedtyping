/**
 * ETHOS SPEEDTYPING v7.1 NATIVE CORE ENGINE
 */

// --- SEMILLAS DE BASE DE DATOS LOCALES (Fallback local instantáneo) ---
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

// --- CONFIGURACIÓN DE ESTADO ---
let appState = {
  selectedCategory: 'spanish',
  gameMode: 'time', // 'time' o 'words'
  duration: 30, // segundos en modo tiempo / palabras máximas en modo palabras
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
  soundEnabled: true,
  username: "EthosTypist",
  bestWpm: 0,
  testsCompleted: 0
};

// --- SÍNTESIS DE AUDIO REALISTA (Web Audio API) ---
function playKeyboardClick() {
  if (!appState.soundEnabled) return;
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    // Simula el tono de un switch mecánico (azul/marrón)
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(140 + Math.random() * 60, audioCtx.currentTime);
    
    // Curva de decaimiento del clic
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
  } catch (err) {
    console.warn("No se pudo sintetizar el audio:", err);
  }
}

// --- RENDERS DE INTERFAZ & NAVEGACIÓN ---
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    tab.classList.add('active');
    const viewId = tab.getAttribute('data-view');
    document.getElementById(viewId).classList.add('active');
    
    if (viewId === 'typingView') {
      resetGame();
    }
  });
});

// --- TUTORIAL ONBOARDING ---
function initOnboarding() {
  const modal = document.getElementById('onboardingModal');
  const hasCompleted = localStorage.getItem('ethos_onboarding_done');
  
  if (!hasCompleted) {
    modal.style.display = 'flex';
  } else {
    modal.style.display = 'none';
  }
  
  document.getElementById('closeOnboardingBtn').addEventListener('click', () => {
    localStorage.setItem('ethos_onboarding_done', 'true');
    modal.style.display = 'none';
    document.getElementById('hiddenInput').focus();
  });
}

// --- CONSTRUCTOR DE TEXTO Y EFECTO CARRUSEL ---
function generateText() {
  const list = CATEGORIES_DATA[appState.selectedCategory] || CATEGORIES_DATA['spanish'];
  // Duplicar y mezclar oraciones para obtener suficientes palabras
  let rawText = "";
  for (let i = 0; i < 5; i++) {
    rawText += list[Math.floor(Math.random() * list.length)] + " ";
  }
  rawText = rawText.trim();
  appState.words = rawText.split(/\s+/);
  
  // Limitar palabras en base al modo seleccionado si aplica
  if (appState.gameMode === 'words') {
    appState.words = appState.words.slice(0, appState.duration);
  }

  const textDisplay = document.getElementById('textDisplay');
  textDisplay.innerHTML = '';
  
  appState.words.forEach((word, index) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = index === 0 ? 'word active' : 'word';
    wordSpan.id = `word-${index}`;
    
    // Convertir palabra a letras individuales
    word.split('').forEach(char => {
      const charSpan = document.createElement('span');
      charSpan.className = 'letter pending';
      charSpan.textContent = char;
      wordSpan.appendChild(charSpan);
    });
    
    textDisplay.appendChild(wordSpan);
  });
  
  appState.activeWordIndex = 0;
  alignCarousel();
}

// --- CÁLCULO FÍSICO DE ALINEACIÓN (CARRUSEL CENTRADO) ---
function alignCarousel() {
  const container = document.querySelector('.carousel-container');
  const textDisplay = document.getElementById('textDisplay');
  const activeWord = document.getElementById(`word-${appState.activeWordIndex}`);
  
  if (!activeWord) return;
  
  const containerWidth = container.offsetWidth;
  const activeOffsetLeft = activeWord.offsetLeft;
  const activeWidth = activeWord.offsetWidth;
  
  // Centrar palabra activa restando su ancho geométrico
  const shiftX = (containerWidth / 2) - activeOffsetLeft - (activeWidth / 2);
  textDisplay.style.transform = `translateX(${shiftX}px)`;
}

// --- MANEJO DEL BUCLE DE TIEMPO (TIMER STRICT RESET FIX) ---
function startTimer() {
  if (appState.timerInterval) {
    clearInterval(appState.timerInterval);
  }
  
  appState.timeLeft = appState.duration;
  document.getElementById('timeValue').textContent = appState.timeLeft;
  
  appState.timerInterval = setInterval(() => {
    if (appState.gameMode === 'time') {
      appState.timeLeft--;
      document.getElementById('timeValue').textContent = appState.timeLeft;
      
      if (appState.timeLeft <= 0) {
        endGame();
      }
    } else {
      // En modo palabras contamos de forma ascendente como cronómetro
      appState.timeLeft++;
      document.getElementById('timeValue').textContent = appState.timeLeft;
    }
  }, 1000);
}

// --- ANALIZADOR DE ESCRITURA EN VIVO (Feedback Letra por Letra) ---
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
  
  // Si presiona espacio para cambiar de palabra
  if (typedVal.endsWith(' ')) {
    const cleanVal = typedVal.trim();
    if (cleanVal === activeWord) {
      activeWordSpan.className = 'word completed';
      appState.stats.correctChars += activeWord.length + 1; // +1 espacio
    } else {
      activeWordSpan.className = 'word completed incorrect-word';
    }
    
    appState.activeWordIndex++;
    hiddenInput.value = '';
    
    // Verificar final del juego
    if (appState.activeWordIndex >= appState.words.length) {
      endGame();
    } else {
      const nextWordSpan = document.getElementById(`word-${appState.activeWordIndex}`);
      if (nextWordSpan) nextWordSpan.className = 'word active';
      alignCarousel();
    }
    return;
  }
  
  // Validación letra por letra
  let hasErrors = false;
  for (let i = 0; i < letterSpans.length; i++) {
    const targetChar = activeWord[i];
    const typedChar = typedVal[i];
    
    if (typedChar === undefined) {
      letterSpans[i].className = 'letter pending';
    } else if (typedChar === targetChar) {
      letterSpans[i].className = 'letter correct';
    } else {
      letterSpans[i].className = 'letter incorrect';
      hasErrors = true;
      appState.stats.incorrectChars++;
    }
  }
  
  // Live Metrics
  calculateLiveMetrics();
});

function calculateLiveMetrics() {
  const totalCorrect = appState.stats.correctChars;
  const elapsed = appState.gameMode === 'time' 
    ? (appState.duration - appState.timeLeft) 
    : appState.timeLeft;
    
  if (elapsed <= 0) return;
  
  const wpm = Math.round((totalCorrect / 5) / (elapsed / 60));
  document.getElementById('wpmValue').textContent = isNaN(wpm) || wpm === Infinity ? 0 : wpm;
  
  const totalTyped = appState.stats.correctChars + appState.stats.incorrectChars;
  const acc = totalTyped > 0 ? Math.round((appState.stats.correctChars / totalTyped) * 100) : 100;
  document.getElementById('accValue').textContent = `${acc}%`;
}

// --- TERMINACIÓN DE PARTIDA Y RESULTADOS ---
function endGame() {
  clearInterval(appState.timerInterval);
  appState.testStarted = false;
  
  const elapsed = appState.gameMode === 'time' ? appState.duration : appState.timeLeft;
  const wpm = Math.round((appState.stats.correctChars / 5) / (elapsed / 60));
  const totalTyped = appState.stats.correctChars + appState.stats.incorrectChars;
  const acc = totalTyped > 0 ? Math.round((appState.stats.correctChars / totalTyped) * 100) : 100;

  // Persistir Datos
  appState.testsCompleted++;
  if (wpm > appState.bestWpm) appState.bestWpm = wpm;
  saveData();
  updateDashboard();

  // Mostrar Panel de Resultados
  document.getElementById('typingPanel').style.display = 'none';
  const resultsPanel = document.getElementById('resultsPanel');
  resultsPanel.style.display = 'block';
  
  document.getElementById('resWpm').textContent = isNaN(wpm) ? 0 : wpm;
  document.getElementById('resAcc').textContent = `${acc}%`;
  document.getElementById('resKeys').textContent = `${appState.stats.correctChars} / ${appState.stats.incorrectChars}`;
}

// --- REINICIAR (Hotfix de Temporizador estricto) ---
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
  setTimeout(() => {
    hiddenInput.focus();
  }, 50);
}

// --- ATAJO DE TECLADO: Ctrl + Enter ---
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key === 'Enter') {
    e.preventDefault();
    resetGame();
  }
});

// Enforzar foco en input oculto al hacer clic en el contenedor de texto
document.querySelector('.carousel-container').addEventListener('click', () => {
  hiddenInput.focus();
});

// --- SELECCIONADORES DE MODOS Y CHIPS ---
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

// --- PERSISTENCIA (LOCAL STORAGE) ---
function loadData() {
  const data = localStorage.getItem('ethos_speedtyping_profile');
  if (data) {
    const parsed = JSON.parse(data);
    appState.username = parsed.username || "EthosTypist";
    appState.bestWpm = parsed.bestWpm || 0;
    appState.testsCompleted = parsed.testsCompleted || 0;
    appState.soundEnabled = parsed.soundEnabled !== undefined ? parsed.soundEnabled : true;
    
    document.getElementById('usernameInput').value = appState.username;
    document.getElementById('soundToggle').checked = appState.soundEnabled;
  }
}

function saveData() {
  const data = {
    username: appState.username,
    bestWpm: appState.bestWpm,
    testsCompleted: appState.testsCompleted,
    soundEnabled: appState.soundEnabled
  };
  localStorage.setItem('ethos_speedtyping_profile', JSON.stringify(data));
}

function updateDashboard() {
  document.getElementById('dashTestsCompleted').textContent = appState.testsCompleted;
  document.getElementById('dashBestWpm').textContent = appState.bestWpm;
  
  // Generar un rango visual basado en sus WPM récord
  let rank = "Principiante (Bronce)";
  if (appState.bestWpm > 40) rank = "Intermedio (Plata)";
  if (appState.bestWpm > 70) rank = "Experto (Oro)";
  if (appState.bestWpm > 100) rank = "Mecanógrafo Cósmico (Diamante)";
  
  const userRankDiv = document.getElementById('userRank');
  if (userRankDiv) userRankDiv.textContent = rank;
}

// --- AJUSTES Y EVENTOS DE AJUSTES ---
document.getElementById('soundToggle').addEventListener('change', (e) => {
  appState.soundEnabled = e.target.checked;
  saveData();
});

document.getElementById('saveProfileBtn').addEventListener('click', () => {
  appState.username = document.getElementById('usernameInput').value;
  saveData();
  alert("¡Perfil guardado correctamente!");
});

document.getElementById('resetStatsBtn').addEventListener('click', () => {
  if (confirm("¿Estás seguro de que quieres restablecer todos los datos del juego?")) {
    localStorage.clear();
    location.reload();
  }
});

document.getElementById('closeResultsBtn').addEventListener('click', () => {
  resetGame();
});

// --- CONFIGURACIÓN DE TEMA ---
document.querySelectorAll('.theme-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.theme-option').forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
    const theme = opt.getAttribute('data-theme');
    document.body.setAttribute('data-theme', theme);
  });
});

// --- BOOTSTRAP INITIALIZATION ---
window.addEventListener('resize', alignCarousel);
window.onload = () => {
  loadData();
  updateDashboard();
  initOnboarding();
  resetGame();
};