// Переключение наставников. Выбор сохраняется между главной страницей и уроками.
(() => {
  'use strict';

  const pairs = [
    ['JAY PETERS', 'HELENA SKY'],
    ['ДЖЕЙ ПИТЕРС · НАСТАВНИК', 'ХЕЛЕНА СКАЙ · НАСТАВНИЦА'],
    ['Джея Питерса', 'Хелены Скай'],
    ['Джей Питерс', 'Хелена Скай']
  ];

  const validMentors = new Set(['jay', 'helena']);
  const safeStorage = {
    get() {
      try {
        const value = localStorage.getItem('mentor');
        return validMentors.has(value) ? value : 'jay';
      } catch (_) {
        return 'jay';
      }
    },
    set(value) {
      try { localStorage.setItem('mentor', value); } catch (_) { /* storage may be disabled */ }
    }
  };

  window.mentorId = safeStorage.get();
  window.mentorText = text => pairs.reduce((result, [jay, helena]) => {
    return window.mentorId === 'helena'
      ? result.split(jay).join(helena)
      : result.split(helena).join(jay);
  }, String(text));

  const replaceTextNodes = root => {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      const next = window.mentorText(root.nodeValue);
      if (next !== root.nodeValue) root.nodeValue = next;
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION)$/.test(root.tagName)) return;
    root.childNodes.forEach(replaceTextNodes);
  };

  const mentorMeta = {
    jay: {
      caption: 'ДЖЕЙ ПИТЕРС · НАСТАВНИК',
      alt: 'Джей Питерс — наставник по Python',
      aria: 'Советы Джея Питерса'
    },
    helena: {
      caption: 'ХЕЛЕНА СКАЙ · НАСТАВНИЦА',
      alt: 'Хелена Скай — наставница по Python',
      aria: 'Советы Хелены Скай'
    }
  };

  const applyMentor = () => {
    const meta = mentorMeta[window.mentorId] || mentorMeta.jay;
    replaceTextNodes(document.body);
    document.title = window.mentorText(document.title);
    document.querySelectorAll('[aria-label], [alt]').forEach(element => {
      ['aria-label', 'alt'].forEach(attribute => {
        if (element.hasAttribute(attribute)) {
          element.setAttribute(attribute, window.mentorText(element.getAttribute(attribute)));
        }
      });
    });

    const avatar = document.getElementById('mentorAvatar');
    const caption = document.getElementById('mentorCaption');
    const panel = document.getElementById('mentorPanel');
    if (avatar) {
      avatar.dataset.m = window.mentorId;
      avatar.alt = meta.alt;
    }
    if (caption) {
      caption.innerHTML = '<span class="mentor-online-dot"></span> ' + meta.caption;
    }
    if (panel) panel.setAttribute('aria-label', meta.aria);

    document.querySelectorAll('.m-pick button, .mentor-home-option').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.m === window.mentorId));
    });
    window.dispatchEvent(new CustomEvent('mentorchange', { detail: { mentorId: window.mentorId } }));
  };

  document.querySelectorAll('[data-m="jay"], [data-m="helena"]').forEach(button => {
    button.addEventListener('click', () => {
      if (!validMentors.has(button.dataset.m)) return;
      window.mentorId = button.dataset.m;
      safeStorage.set(window.mentorId);
      applyMentor();
      // Не трогаем проигрыватель: смена персонажа не должна ставить урок на паузу.
    });
  });

  const stepTag = document.getElementById('mentorStepTag');
  const panel = document.getElementById('mentorPanel');
  if (stepTag && panel) {
    let writingTimer = null;
    new MutationObserver(() => {
      panel.classList.add('is-writing');
      clearTimeout(writingTimer);
      const message = document.getElementById('mentorMessage');
      if (message) {
        message.classList.remove('m-reveal');
        void message.offsetWidth;
        message.classList.add('m-reveal');
      }
      writingTimer = setTimeout(() => panel.classList.remove('is-writing'), 2400);
    }).observe(stepTag, { childList: true, characterData: true, subtree: true });
  }

  // Новые динамические подписи (например, сообщения викторины) переводятся для выбранного наставника.
  const textObserver = new MutationObserver(records => {
    records.forEach(record => {
      if (record.type === 'characterData') replaceTextNodes(record.target);
      else record.addedNodes.forEach(replaceTextNodes);
    });
  });
  textObserver.observe(document.body, { childList: true, subtree: true, characterData: true });

  applyMentor();
})();
