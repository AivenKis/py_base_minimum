
    'use strict';

    const CODE = window.LESSON.CODE;
    const GLOBALS = window.LESSON.GLOBALS;
    const OBJECTS = window.LESSON.OBJECTS;
    const OBJECT_IDS = window.LESSON.OBJECT_IDS;
    const steps = window.LESSON.steps;
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    const $ = id => document.getElementById(id);
    const appShell = document.querySelector('.app');
    const stepControlPanel = $('stepControlPanel');
    const stepControlPlaceholder = document.createElement('div');
    stepControlPlaceholder.id = 'stepControlPlaceholder';
    stepControlPlaceholder.className = 'step-control-placeholder';
    stepControlPanel.replaceWith(stepControlPlaceholder);
    const appScrollArea = document.createElement('div');
    appScrollArea.id = 'appScrollArea';
    appScrollArea.className = 'app-scroll-area';
    const playerDock = document.createElement('div');
    playerDock.id = 'playerDock';
    playerDock.className = 'player-dock';
    while (appShell.firstChild) appScrollArea.appendChild(appShell.firstChild);
    appShell.append(playerDock, appScrollArea);
    stepControlPlaceholder.appendChild(stepControlPanel);

    // Правая закреплённая колонка: редактор кода располагается над картой памяти.
    // Левая колонка предназначена для объяснений и наставника Джея Питерса.
    const lessonLayout = $('lessonLayout');
    const lessonMain = lessonLayout.querySelector('.lesson-main');
    const codePanel = lessonMain.querySelector('.code-panel');
    const memoryAside = lessonLayout.querySelector('.lesson-memory');
    const lessonVisuals = document.createElement('aside');
    lessonVisuals.className = 'lesson-visuals';
    lessonVisuals.setAttribute('aria-label', 'Закреплённые редактор кода и карта памяти');
    if (codePanel) lessonVisuals.appendChild(codePanel);
    if (memoryAside) lessonVisuals.appendChild(memoryAside);

    lessonLayout.appendChild(lessonVisuals);

    // Редактор кода и карта памяти всегда отображаются одновременно.
    const codeEl = $('code');
    const globalNodes = $('globalNodes');
    const heapNodes = $('heapNodes');
    const canvas = $('memoryCanvas');
    let current = 0;
    let timer = null;

    const MENTOR_MESSAGES = window.LESSON.MENTOR_MESSAGES;

    let mentorReactionTimer = null;

    function escapeHTML(value) {
      return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
    }
    function highlight(line) {
      let out = escapeHTML(line);
      out = out.replace(/("[^"]*")/g, '<span class="str">$1</span>');
      out = out.replace(/\b(def|return)\b/g, '<span class="kw">$1</span>');
      out = out.replace(/\b(append|print)\b/g, '<span class="fn">$1</span>');
      out = out.replace(new RegExp(`\\b(${window.LESSON.vars || 'first_list|second_list|result|items'})\\b`, 'g'), '<span class="var">$1</span>');
      return out || '&nbsp;';
    }
    codeEl.innerHTML = CODE.map((line, index) => `<div class="code-line" id="line-${index + 1}"><span class="line-no">${String(index + 1).padStart(2, '0')}</span><span>${highlight(line)}</span></div>`).join('');

    function buildNodes() {
      globalNodes.innerHTML = GLOBALS.map(name => `<div class="node-row"><div class="name-node ghost" id="global-${name}" data-global="${name}">${name}</div></div>`).join('');
      heapNodes.innerHTML = OBJECTS.map(id => `<div class="node-row"><div class="object-node ghost" id="heap-${id}"></div></div>`).join('');
    }
    buildNodes();

    function countRefs(snapshot, objectId) {
      let count = 0;
      for (const value of Object.values(snapshot.globals)) if (value === objectId) count++;
      if (snapshot.local && snapshot.local.target === objectId) count++;
      return count;
    }
    let lastMemoryFocus = null;

    function renderObjects(snapshot, previous, sourceLine = null) {
      const arrows = [];
      const changedGlobalNames = [];
      const changedObjectIds = [];
      const localChanged = Boolean(snapshot.local && (
        !previous.local ||
        previous.local.target !== snapshot.local.target ||
        previous.local.fn !== snapshot.local.fn
      ));
      const localEnded = Boolean(previous.local && !snapshot.local);

      GLOBALS.forEach(name => {
        const node = $(`global-${name}`);
        const objectId = snapshot.globals[name];
        const oldObjectId = previous.globals[name];
        const visible = Boolean(objectId);
        node.classList.toggle('ghost', !visible);
        node.classList.toggle('changed', visible && objectId !== oldObjectId);
        node.classList.remove('step-focus');
        if (visible && objectId !== oldObjectId) changedGlobalNames.push(name);
        if (visible) arrows.push({ from: node, to: objectId, kind: 'global', changed: objectId !== oldObjectId });
      });

      OBJECTS.forEach(id => {
        const node = $(`heap-${id}`);
        const value = snapshot.heap[id];
        const oldValue = previous.heap[id];
        node.classList.remove('changed', 'step-focus');
        if (!value) {
          node.className = 'object-node ghost';
          node.innerHTML = '<div class="empty-label">объект ещё не создан</div>';
          return;
        }
        const isChanged = JSON.stringify(value) !== JSON.stringify(oldValue);
        node.className = `object-node${isChanged ? ' changed' : ''}`;
        if (isChanged) changedObjectIds.push(id);
        const refs = countRefs(snapshot, id);
        if (Array.isArray(value)) {
          const oldLength = Array.isArray(oldValue) ? oldValue.length : 0;
          node.innerHTML = `<div class="object-top"><span>${OBJECT_IDS[id]}</span><span class="object-tag">list · mutable</span></div><div class="object-items">${value.map((item, index) => `<span class="item-chip${index >= oldLength && oldValue ? ' new' : ''}">'${escapeHTML(item)}'</span>`).join('')}</div><div class="ref-count">ссылок в схеме: ${refs}</div>`;
        } else if (value.type) {
          const shown = value.type === 'str' ? `'${value.value}'` : `(${value.value.join(', ')})`;
          node.innerHTML = `<div class="object-top"><span>${OBJECT_IDS[id]}</span><span class="object-tag">${value.type} · immutable</span></div><div class="object-items"><span class="item-chip">${escapeHTML(shown)}</span></div><div class="ref-count">ссылок в схеме: ${refs}</div>`;
        } else {
          node.innerHTML = `<div class="object-top"><span>${OBJECT_IDS[id]}</span><span class="object-tag">function</span></div><div class="object-items"><span class="item-chip">${escapeHTML(value.name)}()</span></div><div class="ref-count">ссылок в схеме: ${refs}</div>`;
        }
      });

      const frame = $('localFrame');
      const localNode = $('localItems');
      const active = Boolean(snapshot.local);
      frame.classList.toggle('ghost', !active);
      frame.classList.remove('step-focus');
      localNode.classList.toggle('ghost', !active);
      localNode.classList.remove('step-focus');
      $('frameTitle').textContent = active ? `Вызов ${snapshot.local.fn}()` : 'Вызова нет';
      $('frameStatus').textContent = active ? 'ACTIVE' : 'INACTIVE';
      $('frameCaption').textContent = active ? `items → ${OBJECT_IDS[snapshot.local.target]}` : 'локальная переменная функции';
      localNode.classList.toggle('changed', localChanged);
      if (active) arrows.push({ from: localNode, to: snapshot.local.target, kind: 'local', changed: localChanged });

      // Decide which memory entity explains the current Python instruction.
      // For print() steps, follow the printed global name explicitly.
      let focusObjectId = null;
      let focusGlobalName = null;
      let focusFrame = false;

      const name = (window.LESSON.lineFocus || { 15: 'first_list', 16: 'second_list', 17: 'result' })[sourceLine];
      if (name) { focusGlobalName = name; focusObjectId = snapshot.globals[name] || null; }
      else if (localChanged) {
        focusObjectId = snapshot.local.target;
        focusFrame = true;
      } else if (changedObjectIds.length) {
        focusObjectId = changedObjectIds[changedObjectIds.length - 1];
      } else if (localEnded) {
        focusObjectId = previous.local.target;
      } else if (changedGlobalNames.length) {
        focusGlobalName = changedGlobalNames[changedGlobalNames.length - 1];
        focusObjectId = snapshot.globals[focusGlobalName] || null;
      } else if (active) {
        focusObjectId = snapshot.local.target;
        focusFrame = true;
      } else if (lastMemoryFocus) {
        focusObjectId = lastMemoryFocus.objectId;
        focusGlobalName = lastMemoryFocus.globalName;
      }

      if (focusObjectId) {
        $(`heap-${focusObjectId}`)?.classList.add('step-focus');
        GLOBALS.forEach(name => {
          if (snapshot.globals[name] === focusObjectId) $(`global-${name}`)?.classList.add('step-focus');
        });
      }
      if (focusGlobalName) $(`global-${focusGlobalName}`)?.classList.add('step-focus');
      if (active) frame.classList.add('step-focus');

      let scrollTarget = null;
      if (focusFrame && active) scrollTarget = frame;
      else if (focusObjectId) scrollTarget = $(`heap-${focusObjectId}`);
      else if (focusGlobalName) scrollTarget = $(`global-${focusGlobalName}`);

      if (scrollTarget) {
        lastMemoryFocus = { objectId: focusObjectId, globalName: focusGlobalName };
      }
      drawArrows(arrows);
      return scrollTarget;
    }

    // Scroll only inside the memory map. Never use scrollIntoView(), because it
    // may move the entire lesson page and hide the code editor or Byte mentor.
    let memoryScrollFrame = null;
    function revealActiveMemoryNode(target, smooth = true) {
      const scroller = $('memoryScroll');
      if (!target || !scroller) return;
      scroller.dataset.activeTarget = target.id || '';
      if (memoryScrollFrame !== null) cancelAnimationFrame(memoryScrollFrame);
      memoryScrollFrame = requestAnimationFrame(() => {
        memoryScrollFrame = null;
        const box = scroller.getBoundingClientRect();
        const item = target.getBoundingClientRect();
        const pad = 14;
        let nextTop = scroller.scrollTop;
        let nextLeft = scroller.scrollLeft;
        if (item.top < box.top + pad) nextTop += item.top - (box.top + pad);
        else if (item.bottom > box.bottom - pad) nextTop += item.bottom - (box.bottom - pad);
        if (item.left < box.left + pad) nextLeft += item.left - (box.left + pad);
        else if (item.right > box.right - pad) nextLeft += item.right - (box.right - pad);
        const maxTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        const maxLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
        const top = Math.max(0, Math.min(maxTop, nextTop));
        const left = Math.max(0, Math.min(maxLeft, nextLeft));
        if (Math.abs(top - scroller.scrollTop) > 1 || Math.abs(left - scroller.scrollLeft) > 1) {
          scroller.scrollTo({
            top,
            left,
            behavior: 'auto'
          });
        }
      });
    }

    function drawArrows(arrows) {
      const svg = $('arrowLayer');
      const group = $('arrowPaths');
      group.innerHTML = '';
      const rect = canvas.getBoundingClientRect();
      const mobile = window.matchMedia('(max-width: 900px)').matches;
      svg.setAttribute('viewBox', `0 0 ${canvas.scrollWidth} ${canvas.scrollHeight}`);
      svg.setAttribute('width', canvas.scrollWidth);
      svg.setAttribute('height', canvas.scrollHeight);
      arrows.forEach((arrow, index) => {
        const from = arrow.from.getBoundingClientRect();
        const to = $(`heap-${arrow.to}`).getBoundingClientRect();
        const local = arrow.kind === 'local';
        let x1, y1, x2, y2, pathData;
        if (mobile) {
          // На мобильном экране колонки стоят вертикально: глобальные имена выше объектов,
          // а локальная область ниже. Стрелки идут вертикально, не уезжая за пределы схемы.
          x1 = from.left + from.width / 2 - rect.left;
          x2 = to.left + to.width / 2 - rect.left;
          if (local) {
            y1 = from.top - rect.top;
            y2 = to.bottom - rect.top;
            const dy = Math.max(24, Math.abs(y1 - y2) * .42);
            pathData = `M ${x1} ${y1} C ${x1} ${y1 - dy}, ${x2} ${y2 + dy}, ${x2} ${y2}`;
          } else {
            y1 = from.bottom - rect.top;
            y2 = to.top - rect.top;
            const dy = Math.max(24, Math.abs(y2 - y1) * .42);
            pathData = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
          }
        } else {
          x1 = (local ? from.left : from.right) - rect.left + canvas.scrollLeft;
          y1 = from.top + from.height / 2 - rect.top + canvas.scrollTop;
          x2 = (local ? to.right : to.left) - rect.left + canvas.scrollLeft;
          y2 = to.top + to.height / 2 - rect.top + canvas.scrollTop;
          const bend = local ? -1 : 1;
          const dx = Math.max(28, Math.abs(x2 - x1) * .46);
          pathData = `M ${x1} ${y1} C ${x1 + dx * bend} ${y1}, ${x2 - dx * bend} ${y2}, ${x2} ${y2}`;
        }
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathData);
        path.setAttribute('class', `${local ? 'local-arrow' : 'global-arrow'}${arrow.changed ? ' changed-arrow' : ''}`);
        path.setAttribute('marker-end', local || arrow.changed ? 'url(#arrowOrange)' : 'url(#arrowCyan)');
        path.style.animationDelay = `${index * .08}s`;
        group.appendChild(path);
      });
    }

    function reactMentor(message, mood = 'neutral', shouldSpeak = false) {
      $('mentorMessage').textContent = message;
      const panel = $('mentorPanel');
      panel.classList.remove('is-reacting', 'reaction-good', 'reaction-try');
      if (mood === 'good') panel.classList.add('reaction-good');
      if (mood === 'try') panel.classList.add('reaction-try');
      void panel.offsetWidth;
      panel.classList.add('is-reacting');
      if (mentorReactionTimer !== null) clearTimeout(mentorReactionTimer);
      mentorReactionTimer = setTimeout(() => {
        panel.classList.remove('is-reacting');
        mentorReactionTimer = null;
      }, 560);
      if (shouldSpeak && speechSupported && $('autoSpeakSteps').checked) {
        speakMentorComment(message);
      }
    }

    function updateMentor(index, announce = true) {
      const message = MENTOR_MESSAGES[index] || MENTOR_MESSAGES[MENTOR_MESSAGES.length - 1];
      $('mentorMessage').textContent = message;
      $('mentorStepTag').textContent = `Шаг ${index + 1} / ${steps.length}`;
      if (announce) {
        const panel = $('mentorPanel');
        panel.classList.remove('is-reacting');
        void panel.offsetWidth;
        panel.classList.add('is-reacting');
        if (mentorReactionTimer !== null) clearTimeout(mentorReactionTimer);
        mentorReactionTimer = setTimeout(() => {
          panel.classList.remove('is-reacting');
          mentorReactionTimer = null;
        }, 560);
      }

      // Перерисовка схемы не озвучивает шаг. Озвучка запускается только при реальном переходе.
      if (!announce) return;
      if ($('autoSpeakSteps') && $('autoSpeakSteps').checked && speechSupported) {
        speakCurrentStep(index);
      } else {
        stopSpeech(false);
        $('mentorAvatar').classList.remove('is-speaking');
        $('mentorPanel').classList.remove('is-speaking');
      }
    }

    // Scroll only the code editor, never the whole lesson/page, so the active
    // Python line is always brought into view when the step changes.
    function revealActiveCodeLine(lineNumber, smooth = true) {
      if (!lineNumber || !codeEl) return;
      const activeLine = $(`line-${lineNumber}`);
      if (!activeLine) return;
      requestAnimationFrame(() => {
        const boxRect = codeEl.getBoundingClientRect();
        const lineRect = activeLine.getBoundingClientRect();
        const topLimit = boxRect.top + 10;
        const bottomLimit = boxRect.bottom - 10;
        let delta = 0;
        if (lineRect.top < topLimit) delta = lineRect.top - topLimit;
        else if (lineRect.bottom > bottomLimit) delta = lineRect.bottom - bottomLimit;
        if (delta) {
          codeEl.scrollTo({
            top: Math.max(0, codeEl.scrollTop + delta),
            behavior: smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto'
          });
        }
      });
    }

    function render(index, options = {}) {
      current = Math.max(0, Math.min(steps.length - 1, index));
      const step = steps[current];
      const previous = current > 0 ? steps[current - 1].state : { globals: {}, local: null, heap: {}, output: [] };
      $('stepRange').value = String(current);
      $('stepLabel').textContent = `Шаг ${current + 1} из ${steps.length}`;
      $('stepPercent').textContent = `${Math.round((current / (steps.length - 1)) * 100)}%`;
      document.querySelectorAll('.code-line').forEach(line => line.classList.remove('active'));
      if (step.line) {
        $(`line-${step.line}`).classList.add('active');
        revealActiveCodeLine(step.line, true);
      }
      const activeMemoryNode = renderObjects(step.state, previous, step.line);
      $('stepKicker').textContent = `Этап ${String(current + 1).padStart(2, '0')} · ${current < 3 ? 'Подготовка' : current < 8 ? 'Мутация' : current < 13 ? 'Перепривязка' : 'Проверка результата'}`;
      $('stepTitle').textContent = step.title;
      $('stepDescription').textContent = step.description;
      $('stepTakeaway').textContent = step.takeaway;
      $('focusValue').textContent = step.focus;
      $('focusDetail').textContent = step.focusDetail;
      updateMentor(current, options.announce !== false);
      const output = step.state.output;
      $('consoleOutput').innerHTML = output.length ? output.map((line, i) => `<div class="console-line"><span>${String(i + 1).padStart(2, '0')}</span><code>${escapeHTML(line)}</code></div>`).join('') : '<div class="console-empty">Ожидает выполнения print()…</div>';
      $('prevBtn').disabled = current === 0;
      $('nextBtn').disabled = current === steps.length - 1;
      requestAnimationFrame(() => {
        drawArrows(getCurrentArrows(step.state, previous));
        revealActiveMemoryNode(activeMemoryNode, true);
      });
    }
    function getCurrentArrows(snapshot, previous) {
      const arrows = [];
      GLOBALS.forEach(name => {
        const objectId = snapshot.globals[name];
        if (objectId) arrows.push({ from: $(`global-${name}`), to: objectId, kind: 'global', changed: objectId !== previous.globals[name] });
      });
      if (snapshot.local) arrows.push({ from: $('localItems'), to: snapshot.local.target, kind: 'local', changed: !previous.local || previous.local.target !== snapshot.local.target });
      return arrows;
    }
    function go(index) { render(index); }

    let playbackMode = null; // 'narration' или 'steps'
    let playbackPaused = false;
    let silentTickStartedAt = 0;
    let silentTickRemaining = 0;
    let voiceAdvanceDueAt = 0;
    let voiceAdvanceRemaining = 0;
    let voiceAdvancePending = false;

    function updatePlayButton() {
      $('playBtn').textContent = playbackPaused ? '▶ Продолжить' : 'Ⅱ Пауза';
    }

    function clearVoiceAdvanceTimer(preserveRemaining = false) {
      if (voiceAdvanceTimer !== null) {
        clearTimeout(voiceAdvanceTimer);
        voiceAdvanceTimer = null;
        if (preserveRemaining) {
          voiceAdvanceRemaining = Math.max(0, voiceAdvanceDueAt - Date.now());
          voiceAdvancePending = true;
        }
      }
    }

    function scheduleNarrationAdvance(delay = 650) {
      voiceAdvancePending = true;
      voiceAdvanceRemaining = Math.max(0, delay);
      if (playbackPaused || !voicePlaybackActive) return;
      clearVoiceAdvanceTimer(false);
      voiceAdvanceRemaining = Math.max(0, delay);
      voiceAdvanceDueAt = Date.now() + voiceAdvanceRemaining;
      voiceAdvanceTimer = setTimeout(() => {
        voiceAdvanceTimer = null;
        voiceAdvancePending = false;
        voiceAdvanceRemaining = 0;
        if (!voicePlaybackActive) return;
        if (playbackPaused) {
          voiceAdvancePending = true;
          return;
        }
        if (current >= steps.length - 1) stopPlayback();
        else go(current + 1);
      }, voiceAdvanceRemaining);
    }

    function scheduleSilentTick(delay = Number($('speedSelect').value)) {
      if (playbackPaused || playbackMode !== 'steps') return;
      if (timer !== null) clearTimeout(timer);
      silentTickRemaining = Math.max(0, delay);
      silentTickStartedAt = Date.now();
      timer = setTimeout(() => {
        timer = null;
        silentTickRemaining = 0;
        if (playbackPaused || playbackMode !== 'steps') return;
        if (current >= steps.length - 1) {
          stopPlayback();
          return;
        }
        go(current + 1);
        scheduleSilentTick(Number($('speedSelect').value));
      }, silentTickRemaining);
    }

    function pausePlayback() {
      if (playbackMode === null || playbackPaused) return;
      playbackPaused = true;

      if (playbackMode === 'steps' && timer !== null) {
        clearTimeout(timer);
        timer = null;
        const elapsed = Date.now() - silentTickStartedAt;
        silentTickRemaining = Math.max(0, silentTickRemaining - elapsed);
      } else if (playbackMode === 'narration') {
        // Do not rely on browser-specific SpeechSynthesis.pause()/resume() state.
        // Save the current word boundary, invalidate the old utterance and cancel it.
        // On resume we continue from the saved offset in the same sentence chunk.
        const queue = activeStepSpeech;
        if (queue) {
          if (queue.gapTimer !== null) {
            clearTimeout(queue.gapTimer);
            queue.gapTimer = null;
          }
          if (queue.utterance) {
            queue.utteranceToken = (queue.utteranceToken || 0) + 1;
            queue.utterance = null;
            queue.queued = false;
          }
          queue.waiting = true;
          if (speechSupported) window.speechSynthesis.cancel();
        } else {
          if (speechSupported) window.speechSynthesis.cancel();
          clearVoiceAdvanceTimer(true);
        }
      }
      updatePlayButton();
      if (playbackMode === 'narration') setVoiceStatus('Пауза. Нажми «Продолжить», чтобы дослушать текущую фразу.', true);
    }

    function resumePlayback() {
      if (!playbackPaused || playbackMode === null) return;
      playbackPaused = false;
      updatePlayButton();

      if (playbackMode === 'steps') {
        scheduleSilentTick(silentTickRemaining || Number($('speedSelect').value));
        return;
      }


      if (voiceAdvancePending) {
        scheduleNarrationAdvance(voiceAdvanceRemaining);
        return;
      }

      if (activeStepSpeech && activeStepSpeech.waiting) {
        const queue = activeStepSpeech;
        // Starting is deferred to the next task so browser cancellation events
        // from the paused utterance cannot race with the resumed utterance.
        setTimeout(() => {
          if (queue === activeStepSpeech && !playbackPaused && queue.waiting) {
            startNextStepSpeechChunk(queue);
          }
        }, 90);
        return;
      }

      if (!activeStepSpeech && speechSupported) {
        speakCurrentStep(current);
      }
    }

    function stopPlayback() {
      if (timer !== null) { clearTimeout(timer); timer = null; }
      voicePlaybackActive = false;
      playbackPaused = false;
      playbackMode = null;
      silentTickRemaining = 0;
      voiceAdvancePending = false;
      voiceAdvanceRemaining = 0;
      clearVoiceAdvanceTimer(false);
      $('playBtn').textContent = '▶ Играть';
    }

    function startPlayback() {
      if (playbackPaused) {
        resumePlayback();
        return;
      }
      if (playbackMode !== null) {
        pausePlayback();
        return;
      }

      const useNarration = Boolean($('autoSpeakSteps') && $('autoSpeakSteps').checked && speechSupported);
      const restartFromBeginning = current >= steps.length - 1;
      playbackMode = useNarration ? 'narration' : 'steps';
      playbackPaused = false;
      if (useNarration) {
        voicePlaybackActive = true;
        updatePlayButton();
        if (restartFromBeginning) {
          // render() сам запускает озвучку через updateMentor — не вызываем её второй раз.
          go(0);
        } else {
          speakCurrentStep(current);
        }
        return;
      }

      voicePlaybackActive = false;
      if (restartFromBeginning) go(0);
      updatePlayButton();
      scheduleSilentTick(Number($('speedSelect').value));
    }

    $('stepRange').max = String(steps.length - 1);
    $('restartBtn').addEventListener('click', () => { stopPlayback(); go(0); });
    $('prevBtn').addEventListener('click', () => { stopPlayback(); go(current - 1); });
    $('nextBtn').addEventListener('click', () => { stopPlayback(); go(current + 1); });
    $('playBtn').addEventListener('click', startPlayback);
    $('stepRange').addEventListener('input', event => { stopPlayback(); go(Number(event.target.value)); });
    $('speedSelect').addEventListener('change', () => {
      if (playbackMode === 'steps') {
        const newDuration = Number($('speedSelect').value);
        if (playbackPaused) silentTickRemaining = newDuration;
        else scheduleSilentTick(newDuration);
      }
    });
    $('themeBtn').addEventListener('click', () => {
      document.body.classList.toggle('light');
      $('themeBtn').textContent = document.body.classList.contains('light') ? '☾' : '☼';
    });
    document.addEventListener('keydown', event => {
      if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement.tagName)) return;
      if (event.key === 'ArrowRight') { stopPlayback(); go(current + 1); }
      if (event.key === 'ArrowLeft') { stopPlayback(); go(current - 1); }
      if (event.code === 'Space') { event.preventDefault(); startPlayback(); }
    });
    window.addEventListener('resize', () => requestAnimationFrame(() => {
      syncVoiceDock();
      const previous = current > 0 ? steps[current - 1].state : { globals: {}, local: null, heap: {}, output: [] };
      drawArrows(getCurrentArrows(steps[current].state, previous));
    }));
    $('memoryScroll').addEventListener('scroll', () => requestAnimationFrame(() => drawArrows(getCurrentArrows(steps[current].state, current > 0 ? steps[current - 1].state : { globals: {}, local: null }))));

    // Консоль вынесена в отдельную карточку под объяснением.
    const consoleCard = document.createElement('section');
    consoleCard.className = 'console-card';
    consoleCard.style.cssText = 'margin-top:16px;padding:13px 17px;border:1px solid var(--line);border-radius:16px;background:rgba(8,13,24,.82);box-shadow:var(--shadow);';
    consoleCard.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:9px;color:#91a0bd;font-size:10px;font-weight:800;letter-spacing:.13em;text-transform:uppercase"><span>03 · Консоль вывода</span><span style="color:#64728e">Python output</span></div><div id="consoleOutput" style="font:12px/1.8 var(--mono);min-height:27px"></div>';
    document.querySelector('.explanation').after(consoleCard);
    const consoleStyle = document.createElement('style');
    consoleStyle.textContent = '.console-line{display:flex;gap:13px;padding:2px 0;color:#a8e8b5}.console-line span{color:#5d718d}.console-line code{color:#b9f1c0;font:12px var(--mono)}.console-empty{color:#667692;font:11px var(--mono)} body.light .console-card{background:#172238!important}';
    document.head.appendChild(consoleStyle);


    // ---------------------- Озвучка Джея Питерса ----------------------
    const speechSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    let speechVoices = [];
    let speechRunId = 0;
    let voicePlaybackActive = false;
    let voiceAdvanceTimer = null;
    let activeStepSpeech = null; // последовательность коротких фрагментов одного шага

    function setVoiceStatus(message, active = false) {
      const status = $('voiceStatus');
      if (!status) return;
      status.textContent = message;
      status.classList.toggle('active', active);
    }

    function refreshSpeechVoices() {
      if (!speechSupported) return;
      speechVoices = window.speechSynthesis.getVoices() || [];
      const select = $('voiceSelect');
      const previous = select.value;
      select.innerHTML = '<option value="">Автоматический русский голос</option>';
      const sorted = speechVoices.map((voice, index) => ({ voice, index }))
        .sort((a, b) => Number(b.voice.lang.toLowerCase().startsWith('ru')) - Number(a.voice.lang.toLowerCase().startsWith('ru')));
      sorted.forEach(({ voice, index }) => {
        const option = document.createElement('option');
        option.value = String(index);
        option.textContent = `${voice.name} · ${voice.lang || 'язык не указан'}`;
        select.appendChild(option);
      });
      if ([...select.options].some(option => option.value === previous)) select.value = previous;
      const russian = speechVoices.some(voice => voice.lang && voice.lang.toLowerCase().startsWith('ru'));
      if (speechVoices.length && russian) {
        setVoiceStatus('Голоса загружены. Можно включить автоматическую озвучку или слушать шаги по одному.');
      } else if (speechVoices.length) {
        setVoiceStatus('В системе не найден русский голос. Можно выбрать другой голос, но произношение русских слов может быть неестественным.');
      } else {
        setVoiceStatus('Браузер пока не сообщил список голосов. Попробуй нажать «Озвучить шаг» — будет использован голос по умолчанию, если он доступен.');
      }
    }

    function stopSpeech(updateStatus = true) {
      speechRunId++;
      if (activeStepSpeech && activeStepSpeech.gapTimer !== null) {
        clearTimeout(activeStepSpeech.gapTimer);
      }
      activeStepSpeech = null;
      if (speechSupported) window.speechSynthesis.cancel();
      $('mentorAvatar').classList.remove('is-speaking');
      $('mentorPanel').classList.remove('is-speaking');
      if (updateStatus) setVoiceStatus('Озвучка остановлена.');
    }

    function buildStepSpeech(index) {
      const step = steps[index];
      return `Шаг ${index + 1}. ${step.title}. ${step.description} Главное: ${step.takeaway}.`;
    }

    function speakMentorComment(text) {
      if (!speechSupported) return;
      const runId = ++speechRunId;
      if (activeStepSpeech && activeStepSpeech.gapTimer !== null) {
        clearTimeout(activeStepSpeech.gapTimer);
      }
      activeStepSpeech = null;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(window.mentorText(text));
      utterance.lang = 'ru-RU';
      utterance.rate = Number($('voiceRate').value) || 0.95;
      utterance.pitch = window.mentorId === 'helena' ? 1.2 : 1.03;
      const selectedIndex = $('voiceSelect').value;
      const selectedVoice = selectedIndex !== '' ? speechVoices[Number(selectedIndex)] : speechVoices.find(voice => voice.lang && voice.lang.toLowerCase().startsWith('ru'));
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang || 'ru-RU';
      }
      utterance.onstart = () => {
        if (runId !== speechRunId) return;
        $('mentorAvatar').classList.add('is-speaking');
        $('mentorPanel').classList.add('is-speaking');
        setVoiceStatus('Джей Питерс комментирует твой ответ…', true);
      };
      utterance.onend = () => {
        if (runId !== speechRunId) return;
        $('mentorAvatar').classList.remove('is-speaking');
        $('mentorPanel').classList.remove('is-speaking');
        setVoiceStatus('Комментарий Джея Питерса завершён.');
      };
      utterance.onerror = event => {
        if (runId !== speechRunId || event.error === 'canceled' || event.error === 'interrupted') return;
        $('mentorAvatar').classList.remove('is-speaking');
        $('mentorPanel').classList.remove('is-speaking');
        setVoiceStatus(`Не удалось озвучить комментарий (${event.error || 'ошибка синтеза речи'}).`);
      };
      window.speechSynthesis.speak(utterance);
    }

    function createSpeechChunks(text, maxLength = 175) {
      // Разбиваем длинное объяснение на короткие законченные фразы.
      // Chromium/Edge надёжнее воспроизводит цепочку коротких utterance,
      // чем одну длинную реплику на весь шаг.
      let sentences = [];
      if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const segmenter = new Intl.Segmenter('ru', { granularity: 'sentence' });
        sentences = Array.from(segmenter.segment(text), item => item.segment.trim()).filter(Boolean);
      } else {
        sentences = text.split(/(?<=[.!?…])\s+/u).map(part => part.trim()).filter(Boolean);
      }

      const chunks = [];
      let currentChunk = '';
      const pushWords = part => {
        const words = part.split(/\s+/);
        let local = '';
        words.forEach(word => {
          const candidate = local ? `${local} ${word}` : word;
          if (candidate.length > maxLength && local) {
            chunks.push(local);
            local = word;
          } else {
            local = candidate;
          }
        });
        if (local) chunks.push(local);
      };

      sentences.forEach(sentence => {
        if (sentence.length > maxLength) {
          if (currentChunk) {
            chunks.push(currentChunk);
            currentChunk = '';
          }
          pushWords(sentence);
          return;
        }
        const candidate = currentChunk ? `${currentChunk} ${sentence}` : sentence;
        if (candidate.length > maxLength && currentChunk) {
          chunks.push(currentChunk);
          currentChunk = sentence;
        } else {
          currentChunk = candidate;
        }
      });
      if (currentChunk) chunks.push(currentChunk);
      return chunks.length ? chunks : [text];
    }

    function configureUtterance(text) {
      const utterance = new SpeechSynthesisUtterance(window.mentorText(text));
      utterance.lang = 'ru-RU';
      utterance.rate = Number($('voiceRate').value) || 0.95;
      utterance.pitch = window.mentorId === 'helena' ? 1.2 : 1.03;
      const selectedIndex = $('voiceSelect').value;
      const selectedVoice = selectedIndex !== ''
        ? speechVoices[Number(selectedIndex)]
        : (window.mentorId === 'helena' && speechVoices.find(v => /^ru/i.test(v.lang) && /irina|milena|svetlana|katya|alena|female/i.test(v.name)))
          || speechVoices.find(voice => voice.lang && voice.lang.toLowerCase().startsWith('ru'));
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang || 'ru-RU';
      }
      return utterance;
    }

    function startNextStepSpeechChunk(queue) {
      if (!queue || queue !== activeStepSpeech || queue.runId !== speechRunId) return;
      if (playbackPaused) {
        queue.waiting = true;
        return;
      }
      if (queue.gapTimer !== null) {
        clearTimeout(queue.gapTimer);
        queue.gapTimer = null;
      }
      queue.waiting = false;
      queue.queued = true;

      const partNumber = queue.chunkIndex + 1;
      const fullText = queue.chunks[queue.chunkIndex];
      const offset = Math.max(0, Math.min(queue.offset || 0, fullText.length));
      const remainingText = fullText.slice(offset);
      const utterance = configureUtterance(remainingText || fullText);
      const token = (queue.utteranceToken || 0) + 1;
      queue.utteranceToken = token;
      queue.utterance = utterance;
      queue.queued = true;
      queue.startedAt = 0;

      utterance.onstart = () => {
        if (queue !== activeStepSpeech || queue.runId !== speechRunId || token !== queue.utteranceToken) return;
        queue.startedAt = Date.now();
        $('mentorAvatar').classList.add('is-speaking');
        $('mentorPanel').classList.add('is-speaking');
        setVoiceStatus(`Джей Питерс озвучивает шаг ${queue.stepIndex + 1} · фраза ${partNumber} из ${queue.chunks.length}`, true);
      };
      utterance.onboundary = event => {
        if (queue !== activeStepSpeech || queue.runId !== speechRunId || token !== queue.utteranceToken) return;
        if (typeof event.charIndex === 'number') {
          // charIndex is relative to the suffix passed into this utterance.
          // Keep the start of the current word so it is not cut in half on resume.
          queue.offset = Math.min(fullText.length, offset + event.charIndex);
        }
      };
      utterance.onend = () => {
        if (queue !== activeStepSpeech || queue.runId !== speechRunId || token !== queue.utteranceToken) return;
        queue.queued = false;
        queue.utterance = null;
        queue.offset = 0;

        if (queue.chunkIndex < queue.chunks.length - 1) {
          queue.chunkIndex++;
          queue.waiting = true;
          if (!playbackPaused) {
            queue.gapTimer = setTimeout(() => startNextStepSpeechChunk(queue), 140);
          }
          return;
        }

        activeStepSpeech = null;
        $('mentorAvatar').classList.remove('is-speaking');
        $('mentorPanel').classList.remove('is-speaking');
        setVoiceStatus(`Шаг ${queue.stepIndex + 1} полностью озвучен.`, false);
        if (!voicePlaybackActive) return;

        scheduleNarrationAdvance(650);
      };
      utterance.onerror = event => {
        // Events from an utterance invalidated during pause/resume are ignored.
        if (queue !== activeStepSpeech || queue.runId !== speechRunId || token !== queue.utteranceToken) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        activeStepSpeech = null;
        $('mentorAvatar').classList.remove('is-speaking');
        $('mentorPanel').classList.remove('is-speaking');
        setVoiceStatus(`Не удалось завершить озвучку шага (${event.error || 'ошибка синтеза речи'}). Автопереход остановлен.`);
        if (voicePlaybackActive) stopPlayback();
      };

      window.speechSynthesis.speak(utterance);
    }

    function speakCurrentStep(index = current) {
      if (!speechSupported) {
        setVoiceStatus('В этом браузере нет поддержки синтеза речи. Попробуй актуальную версию Chrome или Edge.');
        return;
      }
      const runId = ++speechRunId;
      if (activeStepSpeech && activeStepSpeech.gapTimer !== null) {
        clearTimeout(activeStepSpeech.gapTimer);
      }
      activeStepSpeech = null;
      window.speechSynthesis.cancel();
      const chunks = createSpeechChunks(buildStepSpeech(index));
      const queue = {
        runId,
        stepIndex: index,
        chunks,
        chunkIndex: 0,
        offset: 0,
        utterance: null,
        utteranceToken: 0,
        gapTimer: null,
        queued: false,
        waiting: false,
        startedAt: 0
      };
      activeStepSpeech = queue;
      setVoiceStatus(`Подготовка озвучки шага ${index + 1} · ${chunks.length} фраза(ы)…`);
      startNextStepSpeechChunk(queue);
    }

    if (!speechSupported) {
      $('autoSpeakSteps').disabled = true;
      $('voiceSelect').disabled = true;
      $('voiceRate').disabled = true;
      $('speakStepBtn').disabled = true;
      $('stopVoiceBtn').disabled = true;
      setVoiceStatus('Синтез речи не поддерживается этим браузером. Для озвучки используй Chrome или Edge.');
    } else {
      refreshSpeechVoices();
      window.speechSynthesis.addEventListener('voiceschanged', refreshSpeechVoices);
      // В некоторых браузерах voiceschanged приходит с небольшой задержкой.
      setTimeout(refreshSpeechVoices, 500);
    }

    function syncMobileMemoryPin() {
      // На всех размерах экрана закрепляется общая колонка с кодом и картой.
      // Снимаем устаревшие inline-стили предыдущей версии, чтобы карта не отделялась от редактора.
      const slot = document.querySelector('.lesson-memory');
      const panel = document.querySelector('.lesson-memory .memory-panel');
      if (!slot || !panel) return;
      panel.classList.remove('mobile-memory-fixed');
      panel.style.removeProperty('--mobile-memory-top');
      panel.style.removeProperty('--mobile-memory-left');
      panel.style.removeProperty('--mobile-memory-width');
      slot.style.height = '';
    }

    let mobileMemoryPinFrame = null;
    function scheduleMobileMemoryPin() {
      if (mobileMemoryPinFrame !== null) cancelAnimationFrame(mobileMemoryPinFrame);
      mobileMemoryPinFrame = requestAnimationFrame(() => {
        mobileMemoryPinFrame = null;
        syncMobileMemoryPin();
      });
    }

    function syncVoiceDock() {
      const panel = $('stepControlPanel');
      if (panel && panel.parentElement !== playerDock) playerDock.appendChild(panel);
      if (panel) panel.classList.add('voice-pinned');
      // The toolbar is always present; voice-specific quick actions remain available
      // but toggling narration no longer moves the controls around the page.
      document.body.classList.add('has-voice-dock');
      requestAnimationFrame(() => {
        const dockHeight = playerDock.getBoundingClientRect().height;
        document.body.style.setProperty('--voice-dock-height', `${dockHeight}px`);
        const previous = current > 0 ? steps[current - 1].state : { globals: {}, local: null, heap: {}, output: [] };
        drawArrows(getCurrentArrows(steps[current].state, previous));
      });
    }

    appScrollArea.addEventListener('scroll', scheduleMobileMemoryPin, { passive: true });
    $('autoSpeakSteps').addEventListener('change', event => {
      syncVoiceDock();
      if (event.target.checked) {
        if (timer !== null) stopPlayback();
        speakCurrentStep(current);
      } else {
        stopPlayback();
        stopSpeech();
      }
    });

    $('quickSpeakStepBtn').addEventListener('click', () => speakCurrentStep(current));
    $('quickStopVoiceBtn').addEventListener('click', () => {
      $('autoSpeakSteps').checked = false;
      stopPlayback();
      syncVoiceDock();
      stopSpeech();
    });
    $('speakStepBtn').addEventListener('click', () => speakCurrentStep(current));
    $('stopVoiceBtn').addEventListener('click', () => {
      $('autoSpeakSteps').checked = false;
      stopPlayback();
      syncVoiceDock();
      stopSpeech();
    });

    // ---------------------- Викторина по Python ----------------------
    const QUIZ_QUESTIONS = window.LESSON.QUIZ_QUESTIONS;

    let quizIndex = 0;
    let quizScore = 0;
    let quizAnswered = false;

    function openQuiz() {
      stopPlayback();
      stopSpeech(false);
      $('quizSection').hidden = false;
      resetQuiz();
      reactMentor('Переходим к проверке знаний. Выбирай ответ, а я объясню ход рассуждений — даже если ошибёшься.', 'neutral', false);
      $('quizSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function closeQuiz() {
      $('quizSection').hidden = true;
    }

    function resetQuiz() {
      quizIndex = 0;
      quizScore = 0;
      quizAnswered = false;
      $('quizProgressWrap').hidden = false;
      $('quizQuestionCard').hidden = false;
      $('quizResult').hidden = true;
      renderQuizQuestion();
    }

    function renderQuizQuestion() {
      const question = QUIZ_QUESTIONS[quizIndex];
      quizAnswered = false;
      $('quizProgressLabel').textContent = `Вопрос ${quizIndex + 1} / ${QUIZ_QUESTIONS.length}`;
      $('quizProgressPercent').textContent = `${Math.round((quizIndex / QUIZ_QUESTIONS.length) * 100)}%`;
      $('quizProgressFill').style.width = `${(quizIndex / QUIZ_QUESTIONS.length) * 100}%`;
      $('quizQuestionNumber').textContent = `ВОПРОС ${String(quizIndex + 1).padStart(2, '0')}`;
      $('quizQuestion').textContent = question.question;
      $('quizScoreHint').textContent = `Правильных ответов: ${quizScore}`;
      $('quizFeedback').hidden = true;
      $('quizFeedback').className = 'quiz-feedback';
      $('quizNextBtn').disabled = true;
      $('quizNextBtn').textContent = quizIndex === QUIZ_QUESTIONS.length - 1 ? 'Посмотреть результат →' : 'Следующий вопрос →';
      $('quizOptions').innerHTML = question.options.map((option, index) => `
        <button class="quiz-option" type="button" data-option-index="${index}">
          <span class="quiz-option-letter">${String.fromCharCode(65 + index)}</span><span>${escapeHTML(option)}</span>
        </button>`).join('');
      $('quizOptions').querySelectorAll('.quiz-option').forEach(button => {
        button.addEventListener('click', () => chooseQuizAnswer(Number(button.dataset.optionIndex)));
      });
    }

    function chooseQuizAnswer(answerIndex) {
      if (quizAnswered) return;
      quizAnswered = true;
      const question = QUIZ_QUESTIONS[quizIndex];
      const correct = answerIndex === question.answer;
      if (correct) quizScore++;
      $('quizOptions').querySelectorAll('.quiz-option').forEach((button, index) => {
        button.disabled = true;
        if (index === question.answer) button.classList.add('correct');
        else if (index === answerIndex) button.classList.add('incorrect');
      });
      const feedback = $('quizFeedback');
      feedback.hidden = false;
      feedback.classList.add(correct ? 'good' : 'bad');
      feedback.innerHTML = `<strong>${correct ? 'Верно! Отличная работа.' : 'Почти! Давай разберёмся.'}</strong><br>${escapeHTML(question.explanation)}`;
      $('quizScoreHint').textContent = `Правильных ответов: ${quizScore}`;
      $('quizNextBtn').disabled = false;
      const coachReply = correct
        ? `Отлично! Ты верно ответил. ${question.explanation}`
        : `Не страшно — на ошибках тоже учатся. ${question.explanation}`;
      reactMentor(coachReply, correct ? 'good' : 'try', false);
      if (speechSupported && $('autoSpeakSteps').checked) speakMentorComment(coachReply);
    }

    function showQuizResult() {
      $('quizProgressWrap').hidden = true;
      $('quizQuestionCard').hidden = true;
      const percent = Math.round((quizScore / QUIZ_QUESTIONS.length) * 100);
      let title, message, icon;
      if (quizScore === QUIZ_QUESTIONS.length) {
        title = 'Идеально!'; icon = '🏆';
        message = 'Ты уверенно различаешь мутацию, перепривязку и возврат объекта. Джей Питерс гордится тобой!';
      } else if (quizScore >= 6) {
        title = 'Очень хороший результат!'; icon = '✨';
        message = 'Основная логика уже понятна. Повтори вопросы с ошибками и попробуй закрепить результат.';
      } else if (quizScore >= 4) {
        title = 'Хорошее начало!'; icon = '🧠';
        message = 'Некоторые моменты стоит повторить. Вернись к шагам перепривязки и возврата — там скрыта главная идея.';
      } else {
        title = 'Продолжим тренировку!'; icon = '🚀';
        message = 'Это непростая тема с первого раза. Пройди визуализацию ещё раз и попробуй викторину повторно.';
      }
      $('quizResult').hidden = false;
      $('quizProgressFill').style.width = '100%';
      $('quizResult').innerHTML = `
        <div class="quiz-result-mark">${icon}</div>
        <h3>${title}</h3>
        <div class="quiz-result-score">${quizScore} / ${QUIZ_QUESTIONS.length}</div>
        <p>${message}<br>Результат: ${percent}% правильных ответов.</p>
        <div class="quiz-result-actions">
          <button class="quiz-next" id="retryQuizBtn" type="button">↻ Пройти ещё раз</button>
          <button class="voice-action" id="returnLessonBtn" type="button">Вернуться к уроку</button>
        </div>`;
      $('retryQuizBtn').addEventListener('click', resetQuiz);
      $('returnLessonBtn').addEventListener('click', closeQuiz);
      $('quizProgressPercent').textContent = '100%';
      const resultComment = `Викторина завершена. Твой результат: ${quizScore} из ${QUIZ_QUESTIONS.length}. ${message}`;
      reactMentor(resultComment, quizScore >= 6 ? 'good' : 'try', false);
      if (speechSupported && $('autoSpeakSteps').checked) speakMentorComment(resultComment);
    }

    $('openQuizBtn').addEventListener('click', openQuiz);
    $('closeQuizBtn').addEventListener('click', closeQuiz);
    $('quizNextBtn').addEventListener('click', () => {
      if (!quizAnswered) return;
      if (quizIndex >= QUIZ_QUESTIONS.length - 1) {
        showQuizResult();
      } else {
        quizIndex++;
        renderQuizQuestion();
      }
    });

    // При закрытии вкладки прекращаем воспроизведение речи.
    window.addEventListener('beforeunload', () => {
      if (speechSupported) window.speechSynthesis.cancel();
    });

    syncVoiceDock();
    render(0);
  