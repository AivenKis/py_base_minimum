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
