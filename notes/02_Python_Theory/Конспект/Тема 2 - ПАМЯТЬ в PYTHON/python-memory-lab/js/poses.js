// Анимация наставников: при выполнении шага они делают заметки, при озвучке объясняют.
(() => {
  'use strict';

  const panel = document.getElementById('mentorPanel');
  const avatar = document.getElementById('mentorAvatar');
  if (!panel || !avatar) return;

  const POSES = ['idle', 'write_a', 'write_b', 'explain', 'note', 'think'];
  const STEP_SEQUENCE = ['think', 'write_a', 'write_b', 'write_a', 'write_b', 'note', 'explain'];
  const SPEECH_SEQUENCE = ['explain', 'note', 'explain', 'write_a', 'write_b'];
  const FRAME_MS = 720;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const imageCache = new Map();
  ['jay', 'helena'].forEach(mentor => {
    POSES.forEach(pose => {
      const path = `assets/mentors/${mentor}_${pose}.webp`;
      const image = new Image();
      image.src = path;
      imageCache.set(path, image);
    });
  });

  let timer = null;
  let frame = 0;
  let activeMode = 'idle';
  let currentPose = 'idle';
  let swapToken = 0;

  const sourceFor = pose => `assets/mentors/${avatar.dataset.m || 'jay'}_${pose}.webp`;

  function show(pose) {
    if (!POSES.includes(pose)) pose = 'idle';
    avatar.dataset.pose = pose;
    if (pose === currentPose && avatar.getAttribute('src') === sourceFor(pose)) return;

    currentPose = pose;
    const token = ++swapToken;
    const nextSrc = sourceFor(pose);
    const cached = imageCache.get(nextSrc);
    const changeImage = () => {
      if (token !== swapToken) return;
      avatar.classList.add('pose-changing');
      window.setTimeout(() => {
        if (token !== swapToken) return;
        avatar.src = nextSrc;
        requestAnimationFrame(() => avatar.classList.remove('pose-changing'));
      }, 100);
    };

    if (cached && cached.complete) changeImage();
    else {
      const image = new Image();
      image.onload = changeImage;
      image.src = nextSrc;
    }
  }

  function getMode() {
    if (panel.classList.contains('is-speaking')) return 'speaking';
    if (panel.classList.contains('is-writing')) return 'writing';
    return 'idle';
  }

  function stop() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function tick() {
    const sequence = activeMode === 'speaking' ? SPEECH_SEQUENCE : STEP_SEQUENCE;
    show(sequence[frame % sequence.length]);
    frame += 1;
  }

  function sync(force = false) {
    const nextMode = getMode();
    if (!force && nextMode === activeMode && (timer !== null || nextMode === 'idle')) return;

    stop();
    activeMode = nextMode;
    frame = 0;

    if (nextMode === 'idle') {
      show('idle');
      return;
    }

    if (reducedMotion) {
      show(nextMode === 'speaking' ? 'explain' : 'write_a');
      return;
    }

    tick();
    timer = setInterval(() => {
      // Если состояние изменилось между кадрами, синхронизируемся без ожидания мутации.
      if (getMode() !== activeMode) {
        sync(true);
        return;
      }
      tick();
    }, FRAME_MS);
  }

  new MutationObserver(() => sync()).observe(panel, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('mentorchange', () => {
    currentPose = '';
    sync(true);
  });
  window.addEventListener('pagehide', stop, { once: true });
  sync(true);
})();
