// задания «что выведет код?»: данные из поля exercises урока
(() => {
  const list = window.LESSON.exercises || [];
  if (!list.length) return;
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  // пробелы и вид кавычек не важны
  const norm = s => s.replace(/["“”‘’«»]/g, "'").replace(/\s+/g, '');
  const box = el('section', '', 'exercises');
  box.append(el('h2', 'Что выведет код?'), el('p', 'Сначала реши в голове, затем напиши вывод и проверь себя.'));
  list.forEach((task, i) => {
    const card = el('div', '', 'exercise');
    const input = el('input'); input.placeholder = 'Твой ответ'; input.setAttribute('aria-label', `Ответ на задание ${i + 1}`);
    input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('autocapitalize', 'off');
    const button = el('button', 'Проверить'); button.type = 'button';
    const result = el('p'); result.setAttribute('role', 'status');
    const check = () => {
      if (!input.value.trim()) { result.textContent = 'Напиши свой вариант, даже если не уверен.'; return; }
      const ok = norm(input.value) === norm(task.output);
      card.dataset.result = ok ? 'ok' : 'no';
      result.textContent = `${ok ? '✓ Верно.' : '✗ Пока нет. Правильный вывод: ' + task.output + '.'} ${task.explanation}`;
    };
    button.onclick = check;
    input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') check(); };
    card.append(el('b', `Задание ${i + 1}`), el('pre', task.code), input, button, result);
    box.append(card);
  });
  document.querySelector('.lesson-main').append(box);
})();
