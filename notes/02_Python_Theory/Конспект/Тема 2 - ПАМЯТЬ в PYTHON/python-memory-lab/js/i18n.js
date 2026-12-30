// перевод интерфейса: строки движка заменяются на лету
(() => {
  if (window.LANG !== 'en') return;
  const D = `Играть|Play\nПродолжить|Resume\nПауза|Pause\n▶ Играть|▶ Play
Скорость|Speed
0.75× · медленно|0.75× · slow
1× · обычно|1× · normal
1.5× · быстро|1.5× · fast
2× · очень быстро|2× · very fast
🔊 Шаг|🔊 Step
■ Стоп|■ Stop
Каталог тем|All topics
Учебная симуляция памяти|Memory simulation
Что происходит|What happens
в|in
памяти Python?|Python memory?
● Мутация|● Mutation
● Объекты и ссылки|● Objects and references
● Область видимости|● Scope
✧ Проверить знания · Викторина|✧ Test yourself · Quiz
На что смотреть|What to watch
03 · Консоль вывода|03 · Output console
Ожидает выполнения print()…|Waiting for print()…
Джей|Jay
Хелена|Helena
Подсказки меняются вместе с выполнением кода|Tips follow the code
Голос синтезируется браузером — аудиофайлы и регистрация не нужны.|The browser synthesizes the voice.
Автоматический русский голос|Automatic English voice
Медленно|Slow
Обычно|Normal
Быстрее|Faster
🔊 Озвучить шаг|🔊 Read step
один правильный ответ|one correct answer
Следующий вопрос →|Next question →
Важно:|Note:
Вернуться к заданиям|Back to tasks
Показать код|Show code
Что выведет код?|What will the code print?
Сначала реши в голове, затем напиши вывод и проверь себя.|Solve it in your head, then type the output.
Проверить|Check
Твой ответ|Your answer
Выполнение кода|Code execution
Карта памяти|Memory map
схема объектов и ссылок|objects and references
Имена|Names
Объекты|Objects
Локальная область|Local scope
Имена программы|Global names
Куча · heap|Heap
объект ещё не создан|not created yet
Стек · frame|Stack frame
Вызова нет|No active call
локальная переменная функции|local variable
Подпись|The label
ссылок в схеме|references
показывает, сколько имён сейчас ведут к объекту.|shows how many names point to the object.
ID объектов условные, не реальные адреса памяти.|Object IDs are illustrative, not real addresses.
Управление шагами|Step controls
Сначала|Restart
Назад|Back
Вперёд|Next
Переключить тему|Toggle theme
Закрыть викторину|Close quiz
Шпаргалки по Python|Python cheat sheets
☼ Светлая тема|☼ Light theme
☾ Тёмная тема|☾ Dark theme
Загружаю темы…|Loading topics…
Выбор наставника|Choose a mentor
Выбрать шаг выполнения|Choose a step
Быстрое управление озвучкой|Voice controls
Озвучить текущий шаг|Read the current step
Остановить озвучку|Stop reading
Голос озвучки|Voice
Скорость речи|Speech rate
Викторина по Python|Python quiz
Ключевые понятия|Key concepts
Закреплённые редактор кода и карта памяти|Code and memory map
Исходный код Python|Python source code
Закреплённая схема памяти|Memory diagram`;
  const exact = new Map(D.split('\n').map(l => l.split('|')));
  const J = '(?:Джей Питерс|Jay Peters)', H = '(?:Хелена Скай|Helena Sky)';
  const rules = [
    [/^Советы .*/, 'Mentor tips'], [new RegExp(`^${J} — наставник по Python$`), 'Jay Peters — Python mentor'], [new RegExp(`^${H} — наставни\S+ по Python$`), 'Helena Sky — Python mentor'], [/^Озвучка .*/, 'Voice'], [/^Как изменится first_list.*/, ''],
    [/^Шаг (\d+) из (\d+)$/, 'Step $1 of $2'], [/^Шаг (\d+) \/ (\d+)$/, 'Step $1 / $2'], [/^Этап (\d+) · /, 'Stage $1 · '],
    [/^Текущая строка подсвечивается.*/, 'The current line is highlighted. Step through to see its effect on memory.'],
    [/^это учебная модель.*/, 'this is a teaching model. CPython internals are more complex.'],
    [/ссылок в схеме:/, 'references:'], [/^Вызов (\S+\(\))$/, 'Call $1'], [/^Задание (\d+)$/, 'Task $1'],
    [/^Совет от Джея Питерса$/, 'Tip from Jay Peters'], [/^Совет от Хелены Скай$/, 'Tip from Helena Sky'],
    [/^ДЖЕЙ ПИТЕРС · НАСТАВНИК$/, 'JAY PETERS · MENTOR'], [/^ХЕЛЕНА СКАЙ · НАСТАВНИЦА$/, 'HELENA SKY · MENTOR'],
    [/ · ПРОВЕРКА ЗНАНИЙ$/, ' · QUIZ'], [/^Проверим, как ты понял.*/, "Let's check what you learned"],
    [/^(\d+) вопросов по этому примеру.*/, '$1 questions about this example.'],
    [/^Вопрос (\d+) \/ (\d+)$/, 'Question $1 / $2'], [/^ВОПРОС (\d+)$/, 'QUESTION $1'], [/^Правильных ответов: (\d+)$/, 'Correct answers: $1'],
    [new RegExp(`^${J} может озвучивать урок$`), 'Jay Peters can read the lesson'], [new RegExp(`^${H} может озвучивать урок$`), 'Helena Sky can read the lesson'],
    [/^Озвучивать шаги и комментарии.*/, 'Read steps and mentor comments aloud'],
    [/^Браузер пока не сообщил.*/, 'No voice list yet. The default voice will be used.'],
    [/^Ответ на задание (\d+)$/, 'Answer to task $1'],
    [/^✓ Верно\./, '✓ Correct.'], [/^✗ Пока нет\. Правильный вывод:/, '✗ Not yet. Correct output:'],
    [/^Напиши свой вариант.*/, 'Type your guess first.'], [/^✓ Верно!?/, '✓ Correct!'],
  ];
  const tr = s => {
    const key = s.trim().replace(/\s+/g, ' ');
    if (!/[а-яё]/i.test(key)) return s;
    let out = exact.get(key) ?? rules.reduce((v, [a, b]) => v.replace(a, b), key);
    return out === key ? s : s.replace(s.trim(), () => out);
  };
  const fix = n => {
    if (n.nodeType === 3) { const t = tr(n.data); if (t !== n.data) n.data = t; return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|PRE|CODE)$/.test(n.nodeName)) return;
    for (const a of ['aria-label', 'title', 'placeholder', 'alt']) if (n.hasAttribute(a)) { const t = tr(n.getAttribute(a)); if (t !== n.getAttribute(a)) n.setAttribute(a, t); }
    n.childNodes.forEach(fix);
  };
  fix(document.body);
  new MutationObserver(list => list.forEach(m => m.type === 'childList' ? m.addedNodes.forEach(fix) : fix(m.target)))
    .observe(document.body, { childList: true, subtree: true, characterData: true });
})();
