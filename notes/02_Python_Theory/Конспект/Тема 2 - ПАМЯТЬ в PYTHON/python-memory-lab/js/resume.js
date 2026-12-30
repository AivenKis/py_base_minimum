// сохраняет прогресс урока при смене языка и восстанавливает после перезагрузки
(() => {
  const $ = id => document.getElementById(id);
  const key = 'resume:' + (new URLSearchParams(location.search).get('id') || 'memory');
  const clicks = []; // действия в викторине, чтобы повторить их на другом языке
  const quizId = b => b.classList.contains('quiz-option') ? 'o' + [...$('quizOptions').children].indexOf(b) : b.id;
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const id = quizId(b);
    if (id === 'retryQuizBtn') clicks.length = 0;
    else if (/^(o\d+|quizNextBtn|openQuizBtn|closeQuizBtn)$/.test(id)) clicks.push(id);
  }, true);
  const inputs = () => [...document.querySelectorAll('.exercise input')];
  window.saveProgress = () => {
    const data = {
      step: $('stepRange').value, clicks,
      answers: inputs().map(i => [i.value, !!i.closest('.exercise').dataset.result]),
      scroll: [...document.querySelectorAll('.app-scroll-area, .lesson-main')].map(e => e.scrollTop).concat(scrollY)
    };
    try { sessionStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
  };
  let data;
  try { data = JSON.parse(sessionStorage.getItem(key)); sessionStorage.removeItem(key); } catch (e) {}
  if (!data) {
    window.SUPPRESS_MENTOR_TRANSITION = false;
    return;
  }
  const range = $('stepRange');
  range.value = data.step;
  range.dispatchEvent(new Event('input', { bubbles: true }));
  range.dispatchEvent(new Event('change', { bubbles: true }));
  data.clicks.forEach(id => {
    const b = id[0] === 'o' && id.length < 4 ? $('quizOptions').children[+id.slice(1)] : $(id);
    if (b) b.click();
  });
  data.answers.forEach(([value, checked], i) => {
    const input = inputs()[i]; if (!input) return;
    input.value = value;
    if (checked) input.parentElement.querySelector('button').click();
  });
  setTimeout(() => {
    const areas = [...document.querySelectorAll('.app-scroll-area, .lesson-main')];
    areas.forEach((e, i) => e.scrollTop = data.scroll[i]);
    scrollTo(0, data.scroll[areas.length]);
    // From this point onward normal step animations are enabled again.
    window.SUPPRESS_MENTOR_TRANSITION = false;
  }, 700);
})();
