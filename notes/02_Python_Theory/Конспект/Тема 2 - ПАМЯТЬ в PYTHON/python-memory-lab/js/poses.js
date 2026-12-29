// смена поз наставника: письмо на шаге, объяснение во время озвучки
(() => {
  const panel = document.getElementById('mentorPanel');
  const avatar = document.getElementById('mentorAvatar');
  const POSES = ['idle', 'write_a', 'write_b', 'explain', 'note', 'think'];
  const STEP = ['think', 'write_a', 'write_b', 'write_a', 'write_b', 'explain'];
  const SPEAK = ['explain', 'explain', 'note', 'write_a', 'write_b', 'write_a'];
  const url = pose => `assets/mentors/${avatar.dataset.m || 'jay'}_${pose}${document.body.classList.contains('light') ? '_light' : ''}.webp`;
  ['jay', 'helena'].forEach(m => POSES.forEach(p => { new Image().src = `assets/mentors/${m}_${p}.webp`; }));
  let timer = null, frame = 0;
  const show = pose => { avatar.dataset.pose = pose; if (avatar.getAttribute('src') !== url(pose)) avatar.src = url(pose); };
  const sync = () => {
    const speaking = panel.classList.contains('is-speaking');
    const active = speaking || panel.classList.contains('is-writing');
    if (active && !timer) {
      frame = 0;
      const tick = () => { const seq = panel.classList.contains('is-speaking') ? SPEAK : STEP; show(seq[frame++ % seq.length]); };
      tick(); timer = setInterval(tick, 450);
    } else if (!active) { clearInterval(timer); timer = null; show('idle'); }
  };
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => show(avatar.dataset.pose || 'idle')).observe(avatar, { attributes: true, attributeFilter: ['data-m'] });
  new MutationObserver(() => show(avatar.dataset.pose || 'idle')).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  show('idle');
  sync();
})();
