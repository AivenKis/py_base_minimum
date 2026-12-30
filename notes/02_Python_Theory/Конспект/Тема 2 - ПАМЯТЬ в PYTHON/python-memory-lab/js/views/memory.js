// визуализация типа memory: имена, объекты, стрелки
    function buildNodes() {
      globalNodes.innerHTML = GLOBALS.map(name => `<div class="node-row"><div class="name-node ghost" id="global-${name}" data-global="${name}">${name}</div></div>`).join('');
      heapNodes.innerHTML = OBJECTS.map(id => `<div class="node-row"><div class="object-node ghost" id="heap-${id}"></div></div>`).join('');
    }
    function countRefs(snapshot, objectId) {
      let count = 0;
      for (const value of Object.values(snapshot.globals)) if (value === objectId) count++;
      if (snapshot.local && snapshot.local.target === objectId) count++;
      for (const v of Object.values(snapshot.heap)) if (Array.isArray(v)) count += v.filter(i => i && i.ref === objectId).length;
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
          node.innerHTML = `<div class="object-top"><span>${OBJECT_IDS[id]}</span><span class="object-tag">list · mutable</span></div><div class="object-items">${value.map((item, index) => `<span class="item-chip${index >= oldLength && oldValue ? ' new' : ''}"${item && item.ref ? ` data-ref="${item.ref}">→ ${OBJECT_IDS[item.ref]}` : `>'${escapeHTML(item)}'`}</span>`).join('')}</div><div class="ref-count">ссылок в схеме: ${refs}</div>`;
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
      // ссылки из элементов списка на вложенные объекты
      requestAnimationFrame(() => {
        const base = canvas.getBoundingClientRect();
        group.querySelectorAll('.nested-arrow').forEach(e => e.remove());
        canvas.querySelectorAll('[data-ref]').forEach(chip => {
          const to = $(`heap-${chip.dataset.ref}`); if (!to) return;
          const a = chip.getBoundingClientRect(), b = to.getBoundingClientRect();
          const x1 = a.left + a.width / 2 - base.left + canvas.scrollLeft, y1 = a.bottom - base.top + canvas.scrollTop;
          const x2 = b.left + b.width * .75 - base.left + canvas.scrollLeft, y2 = (b.top > a.bottom ? b.top : b.bottom) - base.top + canvas.scrollTop;
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('class', 'nested-arrow');
          path.setAttribute('d', `M ${x1} ${y1} Q ${(x1 + x2) / 2 + 40} ${(y1 + y2) / 2} ${x2} ${y2}`);
          path.setAttribute('style', 'fill:none;stroke:#7c4dbe;stroke-width:2.5');
          path.setAttribute('marker-end', 'url(#arrowCyan)');
          group.append(path);
        });
      });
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
      if (window.SUPPRESS_MENTOR_TRANSITION) {
        const panel = $('mentorPanel');
        panel.classList.remove('is-reacting', 'is-writing', 'is-speaking', 'reaction-good', 'reaction-try');
        $('mentorAvatar').dataset.pose = 'idle';
        return;
      }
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
      // A language reload restores the saved step, but must not look like the
      // learner executed that step again. Keep the mentor in the idle pose.
      if (window.SUPPRESS_MENTOR_TRANSITION) announce = false;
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

