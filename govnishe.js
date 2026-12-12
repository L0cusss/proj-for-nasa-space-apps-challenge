// ============================================================
// ===== ПЛАВНА ПОЯВА КАРТОК =====
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.card');
  cards.forEach((card, index) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    setTimeout(() => {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 100 * index);
  });
});

// ============================================================
// ===== ВИПАДКОВА МІСЯЧНА МІСІЯ =====
// ============================================================
const randomMoonBtn = document.getElementById('randomMoon');
if (randomMoonBtn) {
  const moonMissions = [
    'apollo1.html',
    'apollo2.html',
    'apollo3.html',
    'apollo4.html'
  ];
  randomMoonBtn.addEventListener('click', () => {
    const random = moonMissions[Math.floor(Math.random() * moonMissions.length)];
    window.location.href = random;
  });
}

// ============================================================
// ===== ВИПАДКОВА МАРСІАНСЬКА МІСІЯ =====
// ============================================================
const randomMarsBtn = document.getElementById('randomMars');
if (randomMarsBtn) {
  const marsMissions = [
    'mars1.html',
    'mars2.html',
    'mars3.html',
    'mars4.html',
    'mars5.html',
    'mars6.html',
    'mars7.html',
    'mars8.html'
  ];
  randomMarsBtn.addEventListener('click', () => {
    const random = marsMissions[Math.floor(Math.random() * marsMissions.length)];
    window.location.href = random;
  });
}

// ============================================================
// ===== ВИПАДКОВА ДАЛЕКА МІСІЯ =====
// ============================================================
const randomDeepBtn = document.getElementById('randomDeep');
if (randomDeepBtn) {
  const deepMissions = [
    'voyager1.html',
    'voyager2.html',
    'parker.html',
    'newhorizons.html'
  ];
  randomDeepBtn.addEventListener('click', () => {
    const random = deepMissions[Math.floor(Math.random() * deepMissions.length)];
    window.location.href = random;
  });
}

// ============================================================
// ===== ПЕРЕМИКАЧ МОВИ (РЕАЛЬНИЙ ПЕРЕКЛАД) =====
// ============================================================
function setLanguage(lang) {
  document.querySelectorAll('[data-ua]').forEach(el => {
    const text = el.dataset[lang];
    if (text) el.textContent = text;
  });

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  localStorage.setItem('site_lang', lang);
  document.documentElement.lang = lang;
}

document.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('site_lang') || 'ua';
  setLanguage(savedLang);

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });
});

// ============================================================
// ===== КНОПКА «ЗАПУСТИТИ РАКЕТУ» (space.html) =====
// ============================================================
const launchBtn = document.getElementById('launchBtn');
const launchStatus = document.getElementById('launchStatus');

if (launchBtn) {
  launchBtn.addEventListener('click', () => {
    document.body.classList.add('launching');
    launchBtn.disabled = true;

    const messages = [
      '🔥 Запалювання...',
      '🚀 Ракета злітає...',
      '🌍 Земля віддаляється...',
      '✨ Ви в космосі!'
    ];

    let i = 0;
    const interval = setInterval(() => {
      launchStatus.textContent = messages[i] || '';
      i++;
      if (i >= messages.length) clearInterval(interval);
    }, 500);

    setTimeout(() => {
      window.location.href = 'index.html';
    }, 2400);
  });
}