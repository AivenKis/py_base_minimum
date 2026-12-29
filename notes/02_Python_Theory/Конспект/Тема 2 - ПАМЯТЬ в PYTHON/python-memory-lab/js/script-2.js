(() => {
  'use strict';

  const mentors = {
    jay: {
      name: 'Джей Питерс',
      genitive: 'Джея Питерса',
      caption: 'ДЖЕЙ ПИТЕРС · НАСТАВНИК',
      title: 'Совет от Джея Питерса',
      role: 'наставник по Python',
      voiceTitle: 'Джей Питерс может озвучивать урок'
    },
    helena: {
      name: 'Хелена Скай',
      genitive: 'Хелены Скай',
      caption: 'ХЕЛЕНА СКАЙ · НАСТАВНИЦА',
      title: 'Совет от Хелены Скай',
      role: 'наставница по Python',
      voiceTitle: 'Хелена Скай может озвучивать урок'
    }
  };

  const validMentor = value => value === 'helena' ? 'helena' : 'jay';
  let mentorId = 'jay';
  try { mentorId = validMentor(localStorage.getItem('mentor') || 'jay'); } catch (_) {}
  window.mentorId = mentorId;

  window.mentorText = text => {
    let value = String(text ?? '');
    if (window.mentorId === 'helena') {
      return value
        .replaceAll('ДЖЕЙ ПИТЕРС', 'ХЕЛЕНА СКАЙ')
        .replaceAll('Джея Питерса', 'Хелены Скай')
        .replaceAll('Джею Питерсу', 'Хелене Скай')
        .replaceAll('Джеем Питерсом', 'Хеленой Скай')
        .replaceAll('Джей Питерс', 'Хелена Скай')
        .replaceAll('Джей', 'Хелена')
        .replaceAll('твой помощник', 'твоя наставница')
        .replaceAll('помощник по Python', 'наставница по Python');
    }
    return value
      .replaceAll('ХЕЛЕНА СКАЙ', 'ДЖЕЙ ПИТЕРС')
      .replaceAll('Хелены Скай', 'Джея Питерса')
      .replaceAll('Хелене Скай', 'Джею Питерсу')
      .replaceAll('Хеленой Скай', 'Джеем Питерсом')
      .replaceAll('Хелена Скай', 'Джей Питерс')
      .replaceAll('Хелена', 'Джей')
      .replaceAll('твоя наставница', 'твой помощник')
      .replaceAll('наставница по Python', 'помощник по Python');
  };

  const avatar = document.getElementById('mentorAvatar');
  const portrait = document.getElementById('mentorPortrait');
  const panel = document.getElementById('mentorPanel');
  const stepTag = document.getElementById('mentorStepTag');
  const assetBase = 'assets/mentors/';
  const poses = ['idle', 'write_a', 'write_b', 'explain', 'note', 'think'];
  const sequences = {
    writing: ['write_a', 'write_b', 'note', 'write_a', 'write_b'],
    speaking: ['explain', 'think', 'explain', 'write_a'],
    idle: ['idle']
  };
  let animationTimer = null;
  let stepTimer = null;
  let animationMode = 'idle';
  let poseIndex = 0;

  // Preload all frames so swapping poses does not flash a blank image.
  Object.keys(mentors).forEach(id => poses.forEach(pose => {
    const img = new Image();
    img.src = `${assetBase}${id}_${pose}.webp`;
  }));

  function setPose(pose) {
    if (!avatar || !portrait) return;
    const safePose = poses.includes(pose) ? pose : 'idle';
    const path = `${assetBase}${window.mentorId}_${safePose}.webp`;
    if (portrait.getAttribute('src') !== path) {
      avatar.classList.add('is-changing');
      portrait.setAttribute('src', path);
      portrait.onload = () => avatar.classList.remove('is-changing');
    }
    avatar.dataset.pose = safePose;
  }

  function stopPoseAnimation() {
    if (animationTimer !== null) clearInterval(animationTimer);
    animationTimer = null;
    animationMode = 'idle';
    poseIndex = 0;
    setPose('idle');
  }

  function startPoseAnimation(mode) {
    if (!avatar || !sequences[mode]) return;
    if (animationMode === mode && animationTimer !== null) return;
    if (animationTimer !== null) clearInterval(animationTimer);
    animationMode = mode;
    poseIndex = 0;
    const sequence = sequences[mode];
    setPose(sequence[0]);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    animationTimer = setInterval(() => {
      if (mode !== animationMode) return;
      poseIndex = (poseIndex + 1) % sequence.length;
      setPose(sequence[poseIndex]);
    }, mode === 'speaking' ? 850 : 720);
  }

  window.setMentorPose = setPose;

  function syncPoseToState() {
    const speaking = Boolean(avatar?.classList.contains('is-speaking') || panel?.classList.contains('is-speaking'));
    const writing = Boolean(panel?.classList.contains('is-writing'));
    if (speaking) startPoseAnimation('speaking');
    else if (writing) startPoseAnimation('writing');
    else stopPoseAnimation();
  }

  function applyMentor(id, updateMessage = true) {
    window.mentorId = validMentor(id);
    try { localStorage.setItem('mentor', window.mentorId); } catch (_) {}
    const mentor = mentors[window.mentorId];
    if (avatar) {
      avatar.dataset.m = window.mentorId;
      avatar.setAttribute('aria-label', `${mentor.name} — ${mentor.role}`);
    }
    const caption = document.getElementById('mentorCaptionText');
    if (caption) caption.textContent = mentor.caption;
    const title = document.getElementById('mentorReactionTitle');
    if (title) title.textContent = mentor.title;
    const voiceTitle = document.getElementById('voiceTitle');
    if (voiceTitle) voiceTitle.innerHTML = `<span class="voice-title-icon">♫</span> ${mentor.voiceTitle}`;
    const mentorPanel = document.getElementById('mentorPanel');
    if (mentorPanel) mentorPanel.setAttribute('aria-label', `Советы: ${mentor.name}`);
    const voicePanel = document.querySelector('.voice-panel');
    if (voicePanel) voicePanel.setAttribute('aria-label', `Озвучка: ${mentor.name}`);
    document.querySelectorAll('.mentor-choice').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.m === window.mentorId));
    });
    if (updateMessage) {
      const message = document.getElementById('mentorMessage');
      if (message) message.textContent = window.mentorText(message.textContent);
    }
    document.title = `Python Memory Lab — ${mentor.name}`;
    syncPoseToState();
    window.dispatchEvent(new CustomEvent('mentor:changed', { detail: { mentorId: window.mentorId } }));
  }

  document.querySelectorAll('.mentor-choice').forEach(button => {
    button.addEventListener('click', () => applyMentor(button.dataset.m));
  });

  if (stepTag && panel) {
    const stepObserver = new MutationObserver(() => {
      panel.classList.add('is-writing');
      syncPoseToState();
      if (stepTimer !== null) clearTimeout(stepTimer);
      stepTimer = setTimeout(() => {
        panel.classList.remove('is-writing');
        stepTimer = null;
        syncPoseToState();
      }, 3200);
    });
    stepObserver.observe(stepTag, { childList: true, characterData: true, subtree: true });
  }

  if (avatar && panel) {
    const classObserver = new MutationObserver(syncPoseToState);
    classObserver.observe(avatar, { attributes: true, attributeFilter: ['class'] });
    classObserver.observe(panel, { attributes: true, attributeFilter: ['class'] });
  }

  applyMentor(mentorId, false);
  // The main lesson script renders the initial mentor message before this file loads.
  const firstMessage = document.getElementById('mentorMessage');
  if (firstMessage) firstMessage.textContent = window.mentorText(firstMessage.textContent);
})();
