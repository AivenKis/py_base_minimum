// выбор языка RU/EN: кнопка на главной и в уроке
(() => {
  // When the page is reloaded to change locale, restore the lesson silently:
  // changing language is a UI update, not a new lesson step.
  window.SUPPRESS_MENTOR_TRANSITION = false;
  try {
    window.SUPPRESS_MENTOR_TRANSITION = sessionStorage.getItem('suppressMentorTransition') === '1';
    sessionStorage.removeItem('suppressMentorTransition');
  } catch (e) {}
  try { window.LANG = localStorage.getItem('lang') === 'en' ? 'en' : 'ru'; } catch (e) { window.LANG = 'ru'; }
  document.documentElement.lang = window.LANG;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'langBtn';
  b.className = 'lang-switch-btn';
  const targetLang = window.LANG === 'en' ? 'ru' : 'en';
  const targetLabel = targetLang.toUpperCase();
  b.innerHTML = `
    <svg class="lang-python-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path class="python-blue" d="M15.8 2.2c-7.2 0-7 3.1-7 3.1v4.2h7.2v1.4H6.1S2.7 10.5 2.7 17s3.4 6.5 3.4 6.5h3.1v-3.2s-.2-3.9 3.8-3.9h6.4s3.8.1 3.8-3.7V5.9s.6-3.7-7.4-3.7Z"/>
      <circle cx="13.2" cy="6.4" r="1.15" class="python-dot"/>
      <path class="python-yellow" d="M16.2 29.8c7.2 0 7-3.1 7-3.1v-4.2H16v-1.4h9.9s3.4.4 3.4-6.1-3.4-6.5-3.4-6.5h-3.1v3.2s.2 3.9-3.8 3.9h-6.4s-3.8-.1-3.8 3.7v6.8s-.6 3.7 7.4 3.7Z"/>
      <circle cx="18.8" cy="25.6" r="1.15" class="python-dot"/>
    </svg>
    <span class="lang-switch-code">${targetLabel}</span>`;
  b.setAttribute('aria-label', targetLang === 'ru' ? 'Переключить на русский' : 'Switch to English');
  b.title = targetLang === 'ru' ? 'Русский язык' : 'English';
  b.onclick = () => {
    try { localStorage.setItem('lang', targetLang); } catch (e) {}
    // Save the current step first, then suppress mentor reactions during the
    // reload and silent state restoration on the other language.
    window.saveProgress?.();
    try { sessionStorage.setItem('suppressMentorTransition', '1'); } catch (e) {}
    location.reload();
  };
  const place = document.querySelector('#theme, #themeBtn');
  place.before(b);
})();
