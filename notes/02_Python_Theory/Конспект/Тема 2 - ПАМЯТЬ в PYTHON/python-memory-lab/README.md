# Python Memory Lab

## Запуск на компьютере
    python -m http.server 8000
Откройте http://localhost:8000. При открытии index.html двойным щелчком офлайн-режим не работает.

## Публикация (GitHub Pages)
1. Загрузите содержимое папки в репозиторий.
2. Settings → Pages → Deploy from a branch → main / root.

## Установка на Android
Откройте адрес сайта в Chrome, меню → «Установить приложение» или «Добавить на главный экран».

## Что проверить
- все шаги, переключение наставников, озвучку
- режим «в самолёте» после первого открытия
- экран шириной 360 px

## Обновление управления шагами

Кнопки «Назад» и «Вперёд» оформлены в стеклянной стилистике основной кнопки Play/Pause. Для светлой и тёмной темы используются отдельные цветовые настройки CSS; обработчики переключения шагов и состояния disabled не менялись. В Service Worker обновлён идентификатор кеша, чтобы браузер получил новые стили и разметку.

### Glass transport controls
- Play/Pause/Resume is an icon-only glass button, equal in size to the Back/Next arrows.
- Restart uses a matching glass circular control.
- The RU/EN language switch includes a blue/yellow Python mark and adapts to both themes.


## Последнее обновление: круглая кнопка Play/Pause

- Удалён дополнительный фон и рамка у кнопки Play/Pause.
- Оставлена только круглая стеклянная иконка с прозрачными углами.
- Диаметр кнопки совпадает с Restart и стрелками: 48 px на desktop, 44 px на компактных экранах, 40 px на узких экранах; на сенсорных устройствах все четыре кнопки выравниваются до 48 px.
- Подготовлены отдельные ассеты для светлой/тёмной темы и состояний Play/Pause.
- Service Worker обновлён до `memory-lab-playglass4`.


### Play button visual fix (build 2026-12-30)
The Play/Pause circle artwork is tightly cropped to transparent bounds and fills the same control box as Restart and the step arrows. The service-worker cache namespace was bumped to `memory-lab-playglass5`; after replacing the project, reload the page once.


### Language-switch mentor transition fix (build 2026-12-30)
Changing RU/EN saves the current lesson state and restores it without triggering the mentor's writing/reaction pose or starting narration. Normal mentor animations remain enabled for genuine step changes after restoration. Service-worker cache namespace: `memory-lab-playglass6`.

### Language switch: silent mentor transition (build 2026-12-30)
When switching RU/EN, the current step and quiz progress are saved and restored. The restored step updates lesson text and visualization, but does not trigger the mentor writing/reaction animation or automatic speech. Normal mentor animations remain enabled for genuine step changes after restoration. The one-time suppression flag is cleared after the restore completes. Service-worker cache namespace: `memory-lab-playglass6`.


### Desktop toolbar spacing (build 2026-12-30)
- Desktop transport controls use a fixed four-column grid: Restart, Previous, Play/Pause, Next.
- Every control is 48×48 px with a uniform 4 px gap and centered contents.
- Mobile/tablet rules are unchanged.
- CSS cache key and Service Worker namespace updated to `playglass7` / `memory-lab-playglass7`.


## Исправление адаптации Android-планшетов (Lenovo Xiaoxin Pad)
- Для альбомного планшетного viewport 901–1200 CSS px используется компактная двухколоночная рабочая область: наставник и объяснение слева, код и карта памяти справа.
- Для портретной ориентации сохраняется прокрутка страницы; код и карта памяти остаются вместе в верхней рабочей зоне.
- Для сенсорного Play добавлена обработка Pointer Events с защитой от повторного синтетического click.
- Если Android сообщает о поддержке Speech Synthesis, но фактически не может воспроизвести голос, урок продолжает шаги без озвучки вместо остановки.
- При открытии HTML напрямую из файлового менеджера показывается понятное сообщение о необходимости HTTP/HTTPS, поскольку загрузка JSON через file/content URI блокируется браузером.
- Service Worker cache namespace: memory-lab-tablet-fix1.


### Планшеты Android: Lenovo Xiaoxin Pad (landscape)
- Планшетный двухколоночный режим применяется к сенсорным landscape-экранам шириной 650–1200 CSS px и высотой 440–850 CSS px. Это учитывает масштабирование Android (например, физические 1920×1200 могут отображаться браузеру примерно как 960×600 CSS px).
- Портретные телефоны и планшеты сохраняют вертикальную прокрутку; альбомные телефоны с коротким viewport не попадают в планшетный режим.
- Play обрабатывает `pointerup` для touch/pen и подавляет только дублирующий синтетический `click`. Проверка выполнена через touch-эмуляцию Chromium на нескольких планшетных и телефонных viewport.
- Если Web Speech API объявлен доступным, но Android не запускает ни `onstart`, ни `onerror`, watchdog переключает урок на бесшумное пошаговое воспроизведение.
- Service Worker cache namespace: `memory-lab-tablet-fix2`; CSS cache key: `padfix2`.


## Исправление прокрутки на POCO M5s (Poco Scroll Fix 1)

- На телефонах прокручивается внутренняя область урока `.app-scroll-area`; документ и приложение не блокируют жесты прокрутки.
- В альбомной ориентации сохраняется верхняя строка с переключателем RU/EN и кнопкой темы.
- Короткий альбомный экран телефона (высота CSS viewport до 520 px) больше не попадает в планшетный фиксированный режим.
- Планшетный двухколоночный режим применяется только при альбомной ориентации и высоте CSS viewport от 520 px.
- Код, карта памяти и пояснения доступны через прокручиваемую область.


## POCO scroll order and desktop toolbar fix

- On phones, the lesson reading order is restored: mentor/explanation first, then code and memory visualization.
- The existing `.app-scroll-area` remains the vertical scroll container; no global page-scroll lock was added.
- On desktop, Restart / Previous / Play / Next use a fixed flex row with 48px non-overlapping hit areas and a 4px gap.
- The old voice-pinned `min-width:124px` Play rule is explicitly overridden.
- Service Worker cache namespace is `memory-lab-poco-scrollfix2`.
