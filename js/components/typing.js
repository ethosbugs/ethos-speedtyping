/**
 * Ethos Speedtyping v7.3 - Motor de Escritura y Teclado
 * Ubicación sugerida: js/components/typing.js
 */

// 4. BANCO DE TEXTOS AMPLIADO (Cortos, Medianos, Largos / Multicategoría)
window.EthosTextBank = {
  spanish: {
    short: [
      "El único límite real es tu mente.",
      "La constancia siempre vence al talento.",
      "Cada pulsación cuenta en tu progreso diario.",
      "Escribir rápido libera tu flujo creativo."
    ],
    medium: [
      "El éxito en la mecanografía no proviene de la velocidad inicial, sino de la memoria muscular desarrollada con paciencia.",
      "Cuando dejes de mirar las manos al escribir, descubrirás que tus pensamientos se trasladan directamente a la pantalla.",
      "La perseverancia silenciosa forja a los mejores profesionales en cualquier disciplina técnica o literaria existente."
    ],
    long: [
      "No busques escribir a cien palabras por minuto desde el primer día. Concéntrate obsesivamente en no cometer errores de precisión; la velocidad óptima e intuitiva llegará de forma orgánica como una consecuencia natural de tu regularidad y esfuerzo cotidiano.",
      "El diseño de interfaces modernas basadas en el estilo 'liquid glass' busca difuminar las barreras visuales entre el usuario y el hardware, generando entornos de trabajo altamente inmersivos que potencian el enfoque sostenido durante largas sesiones de desarrollo."
    ]
  },
  english: {
    short: [
      "Consistency is the absolute key to success.",
      "Type text cleanly and avoid rapid mistakes.",
      "Practice makes permanent muscle memory.",
      "Focus your eyes strictly on the screen."
    ],
    medium: [
      "Building a powerful daily typing habit will significantly improve your programming speed and technical document writing.",
      "The layout of physical key switches determines how comfortable your fingers feel after eight full hours of heavy software design.",
      "Never accelerate your typing rhythm if your overall accuracy falls underneath the threshold of ninety-five percent."
    ],
    long: [
      "Mnemonic typing skills are often overlooked in traditional modern education, yet they constitute one of the most foundational pillars for anyone striving to excel in computer science, remote technical support, or professional content creation in this digital era."
    ]
  },
  code: {
    short: [
      "const active = document.querySelector('.key');",
      "localStorage.setItem('ethos_theme', themeName);",
      "return history.reduce((a, b) => a + b, 0);",
      "document.addEventListener('keydown', handleKey);"
    ],
    medium: [
      "function calculateWpm(chars, seconds) { return Math.round((chars / 5) / (seconds / 60)); }",
      "export const themes = ['midnight', 'aurora', 'ember', 'mono'].map(t => t.toLowerCase());",
      "if (e.code === 'KeyF' || e.code === 'KeyJ') { button.classList.add('key-guide'); }"
    ],
    long: [
      "const updateLeaderboard = (userCount) => { const bots = [{name: 'MecaBot', sessions: 50}]; bots.push({name: 'You', sessions: userCount}); return bots.sort((x, y) => y.sessions - x.sessions); };"
    ]
  },
  gaming: {
    short: [
      "GLHF! Sincroniza tus macros ahora.",
      "Error 404: Motivation level not found.",
      "GG WP, excelente sesión de entrenamiento.",
      "Mantén el control del mapa de teclas."
    ],
    medium: [
      "Los teclados mecánicos con interruptores lineales ofrecen una tasa de sondeo óptima para reducir las décimas de latencia crítica.",
      "El posicionamiento correcto de la mano izquierda en el bloque clásico evita la fatiga acumulada tras partidas competitivas."
    ],
    long: [
      "La evolución de los deportes electrónicos ha transformado accesorios cotidianos en herramientas de precisión milimétrica, donde la consistencia táctil y los reflejos se miden en hercios y transiciones suaves de milisegundos."
    ]
  },
  science: {
    short: [
      "El universo se expande aceleradamente.",
      "Los átomos son en su mayoría espacio vacío.",
      "El ADN almacena información orgánica densa.",
      "La entropía mide el desorden de un sistema."
    ],
    medium: [
      "Cada elemento químico pesado en nuestro planeta fue sintetizado en el núcleo ardiente de una antigua estrella supergigante.",
      "La teoría de la relatividad general demostró que el espacio y el tiempo se curvan ante la presencia de grandes masas."
    ],
    long: [
      "La observación detallada a través de telescopios orbitales modernos revela estructuras galácticas colosales que desafían nuestras hipótesis iniciales, obligando a los astrofísicos a refinar las constantes matemáticas del modelo cosmológico estándar."
    ]
  }
};

// Obtener un texto adaptado
window.getEthosText = function(category = 'spanish', lengthPreference = 'medium') {
  const catBank = window.EthosTextBank[category] || window.EthosTextBank['spanish'];
  const arrayFrases = catBank[lengthPreference] || catBank['medium'];
  const randIdx = Math.floor(Math.random() * arrayFrases.length);
  return arrayFrases[randIdx];
};

// 1 Y 5. CORRECCIÓN DEL TECLADO VIRTUAL Y TECLAS GUÍA PERMANENTES
document.addEventListener('DOMContentLoaded', () => {
  applyPermanentGuideKeys();
  setupKeyboardListeners();
});

function applyPermanentGuideKeys() {
  // Resalta F y J permanentemente en el teclado virtual
  const keyF = document.getElementById('key-F');
  const keyJ = document.getElementById('key-J');
  
  if (keyF) keyF.classList.add('key-guide');
  if (keyJ) keyJ.classList.add('key-guide');
}

function setupKeyboardListeners() {
  // Mapeo exhaustivo de mapeo físico -> elemento visual
  const keyMapping = {
    'Space': 'key-SPACE',
    'Enter': 'key-ENTER',
    'Comma': 'key-COMMA',
    'Period': 'key-PERIOD',
    'Minus': 'key-MINUS',
    'Slash': 'key-MINUS'
  };

  document.addEventListener('keydown', (e) => {
    let targetId = '';
    const uppercaseKey = e.key.toUpperCase();

    // 1. Verificar caracteres directos
    if (uppercaseKey === 'Ñ') {
      targetId = 'key-Ñ';
    } else if (uppercaseKey === ',' || e.code === 'Comma') {
      targetId = 'key-COMMA';
    } else if (uppercaseKey === '.' || e.code === 'Period') {
      targetId = 'key-PERIOD';
    } else if (uppercaseKey === '-' || e.code === 'Minus') {
      targetId = 'key-MINUS';
    } else if (keyMapping[e.code]) {
      targetId = keyMapping[e.code];
    } else if (e.code.startsWith('Key')) {
      const letter = e.code.replace('Key', '');
      targetId = `key-${letter}`;
    }

    if (targetId) {
      const visualKey = document.getElementById(targetId);
      if (visualKey) {
        visualKey.classList.add('active-press');
      }
    }
  });

  document.addEventListener('keyup', (e) => {
    let targetId = '';
    const uppercaseKey = e.key.toUpperCase();

    if (uppercaseKey === 'Ñ') {
      targetId = 'key-Ñ';
    } else if (uppercaseKey === ',' || e.code === 'Comma') {
      targetId = 'key-COMMA';
    } else if (uppercaseKey === '.' || e.code === 'Period') {
      targetId = 'key-PERIOD';
    } else if (uppercaseKey === '-' || e.code === 'Minus') {
      targetId = 'key-MINUS';
    } else if (keyMapping[e.code]) {
      targetId = keyMapping[e.code];
    } else if (e.code.startsWith('Key')) {
      const letter = e.code.replace('Key', '');
      targetId = `key-${letter}`;
    }

    if (targetId) {
      const visualKey = document.getElementById(targetId);
      if (visualKey) {
        visualKey.classList.remove('active-press');
      }
    }
  });
}