// выбор языка RU/EN: кнопка на главной и в уроке
(() => {
  try { window.LANG = localStorage.getItem('lang') === 'en' ? 'en' : 'ru'; } catch (e) { window.LANG = 'ru'; }
  document.documentElement.lang = window.LANG;
  const b = document.createElement('button');
  b.type = 'button'; b.id = 'langBtn';
  b.textContent = window.LANG === 'en' ? 'RU' : 'EN';
  b.setAttribute('aria-label', window.LANG === 'en' ? 'Переключить на русский' : 'Switch to English');
  b.style.cssText = 'font:700 13px system-ui;padding:8px 14px;border-radius:99px;border:2px solid #3776ab;background:transparent;color:inherit;cursor:pointer';
  b.onclick = () => { try { localStorage.setItem('lang', window.LANG === 'en' ? 'ru' : 'en'); } catch (e) {} window.saveProgress?.(); location.reload(); };
  const place = document.querySelector('#theme, #themeBtn');
  place.before(b);
})();
