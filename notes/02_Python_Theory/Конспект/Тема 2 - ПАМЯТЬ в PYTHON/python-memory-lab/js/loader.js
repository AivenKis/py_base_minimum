// загружает урок из lessons/<id>.json и только потом запускает движок
(async () => {
  const id = (new URLSearchParams(location.search).get('id') || 'memory').replace(/[^a-z0-9-]/gi, '');
  try {
    const res = await fetch(`lessons/${id}.json`);
    if (!res.ok) throw new Error(res.status);
    window.LESSON = await res.json();
    if (window.LANG === 'en') {
      const tr = await fetch(`lessons/en/${id}.json`).then(r => r.ok ? r.json() : null);
      if (tr) {
        const { steps, explanations, ...rest } = tr;
        Object.assign(window.LESSON, rest);
        steps.forEach((s, i) => Object.assign(window.LESSON.steps[i], s));
        explanations.forEach((e, i) => window.LESSON.exercises[i].explanation = e);
      } else window.LANG = 'ru';
    }
    const texts = Object.entries(window.LESSON.texts || {});
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const s = n.data.trim();
      const hit = texts.find(([k]) => s === k || (k.length > 20 && s.startsWith(k)));
      if (hit) n.data = hit[1];
    }
    document.querySelectorAll('.concept-card').forEach((card, i) => {
      const [title, html] = (window.LESSON.cards || [])[i] || [];
      if (title) { card.querySelector('h3').textContent = title; card.querySelector('p').innerHTML = html; }
    });
    document.getElementById('stepRange').max = window.LESSON.steps.length - 1;
    for (const src of [...(window.LANG === 'en' ? ['js/i18n.js'] : []), `js/views/${window.LESSON.type || 'memory'}.js`, 'js/script-1.js', 'js/script-2.js', 'js/poses.js', 'js/exercises.js', 'js/resume.js']) {
      const s = document.createElement('script'); s.src = src; s.async = false; document.body.append(s);
    }
  } catch (e) {
    const openedAsLocalFile = ['file:', 'content:', 'filesystem:'].includes(location.protocol);
    const message = openedAsLocalFile
      ? 'Урок открыт как локальный файл. Браузер блокирует загрузку JSON и запуск модулей. Открой проект через локальный HTTP-сервер или опубликованный HTTPS-адрес.'
      : 'Не удалось загрузить данные урока. Проверь подключение и доступность файла lessons/' + id + '.json.';
    const alert = document.createElement('div');
    alert.setAttribute('role', 'alert');
    alert.style.cssText = 'position:relative;z-index:5000;margin:12px;padding:14px 16px;border:1px solid #d69a48;border-radius:12px;background:#fff2d8;color:#57370a;font:600 14px/1.5 system-ui,sans-serif';
    alert.textContent = message;
    const link = document.createElement('a');
    link.href = 'index.html';
    link.textContent = 'К списку тем';
    link.style.cssText = 'display:inline-block;margin-left:10px;color:#175d9a';
    alert.appendChild(link);
    document.body.prepend(alert);
    console.error('Lesson loader failed:', e);
  }
})();
