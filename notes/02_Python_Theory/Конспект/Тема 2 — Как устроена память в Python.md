

**Конспект: Как устроена память в Python**
==========================================

Источник: Игорь Росляков, журнал «Код». Обновлено 14.05.2025.

[Оригинальная статья — Как устроена память в Python](https://thecode.media/kak-ustroena-pamyat-v-python/?utm_source=chatgpt.com)

**1\. Главная мысль**
---------------------

Python автоматически управляет оперативной памятью, необходимой для хранения объектов. Для этого он использует три основных механизма: 

- подсчёт ссылок (Reference Counting), 
- сборщик мусора (Garbage Collector)  
- менеджер памяти (Memory Manager)

**2\. Семь ключевых тезисов**
-----------------------------

### **1\. Программа, процессы и потоки**

При запуске программы операционная система создаёт процесс.

Внутри процесса могут работать несколько потоков.

*   **Процесс (Process)** — запущенный экземпляр программы со своими ресурсами.
*   **Поток (Thread)** — отдельная последовательность выполнения инструкций внутри процесса.
*   Потоки одного процесса используют общую память процесса.

Схематически:

```mermaid
flowchart TD
    Prog["<b>Программа</b>"]
    Proc["<b>Процесс</b><br/><small>Выделенная память и ресурсы</small>"]
    T1["<b>Поток 1</b>"]
    T2["<b>Поток 2</b>"]
    T3["<b>Поток 3</b>"]

    Prog --> Proc
    Proc --> T1
    Proc --> T2
    Proc --> T3

    style Prog fill:#e3ecfa,stroke:#b8cef2,stroke-width:1px,color:#1a1a1a
    style Proc fill:#e1f3ee,stroke:#b3dfd3,stroke-width:1px,color:#1a1a1a
    style T1 fill:#eef8f7,stroke:#cce7e4,stroke-width:1px,color:#1a1a1a
    style T2 fill:#eef8f7,stroke:#cce7e4,stroke-width:1px,color:#1a1a1a
    style T3 fill:#eef8f7,stroke:#cce7e4,stroke-width:1px,color:#1a1a1a
```
*Потоки работают в рамках одного процесса и используют его память.*



### **2\. Переменная — это ссылка на объект**

Это один из самых важных моментов статьи.

Посмотрим на код:

    first_var = 10
    second_var = first_var

Может показаться, что Python создал два отдельных объекта со значением `10`.

Но в данном случае создаётся один объект, на который ссылаются два имени.

```mermaid
flowchart TD
    Obj["<b>Объект в памяти: 10</b>"]
    V1["first_var"]
    V2["second_var"]

    Obj --> V1
    Obj --> V2

    style Obj fill:#e3ecfa,stroke:#b8cef2,stroke-width:1px,color:#1a1a1a
    style V1 fill:transparent,stroke:none
    style V2 fill:transparent,stroke:none
    linkStyle 0,1 stroke:#249e77,stroke-width:2px
```
*Два имени указывают на один объект.*



Проверим:
```python
    first_var = 10
    second_var = first_var
    
    print(id(first_var))
    print(id(second_var))
```
Функция `id()` возвращает идентификатор объекта. Пока объект существует, его идентификатор уникален.

В CPython он обычно соответствует адресу объекта в памяти, но полагаться на это свойство во всех реализациях Python не следует.

### **3\. Подсчёт ссылок (Reference Counting)**

Python отслеживает, сколько ссылок указывает на объект.

Например:
```python
    first_var = [1, 2, 3]
    second_var = first_var
    third_var = first_var
```

Теперь на один объект указывают три имени.

Когда ссылка удаляется или переназначается, количество ссылок уменьшается.
```python
    del second_var
    del third_var
```

Теперь осталась одна ссылка — `first_var`.

**Что происходит, когда количество ссылок становится равным нулю?**

В CPython объект может быть освобождён от использования и его память может быть повторно использована.

Узнать количество ссылок можно следующим образом:
``` python
    import sys
    
    my_list = [1, 2, 3]
    print(sys.getrefcount(my_list))
    
```

Важный нюанс: `getrefcount()` временно создаёт дополнительную ссылку во время вызова, поэтому возвращаемое значение включает её.

### **4\. Сборщик мусора (Garbage Collector)**

У подсчёта ссылок есть недостаток.

Представим ситуацию, когда два объекта ссылаются друг на друга, но больше никому не нужны.

Это называется **циклической ссылкой (Circular Reference)**.

Пример:
``` python
    class A:
        pass
    
    
    class B:
        pass
    
    
    obj_a = A()
    obj_b = B()
    
    obj_a.other = obj_b
    obj_b.other = obj_a
    
    del obj_a
    del obj_b
    
```

Объекты больше не используются программой, но ссылаются друг на друга.
Обычный подсчёт ссылок не может самостоятельно освободить такую пару объектов.

Для этого Python использует сборщик мусора — Garbage Collector.
Он умеет обнаруживать недоступные циклические ссылки и освобождать память.

В Python для управления им существует встроенный модуль `gc`:
```python
    import gc
    
    gc.collect()
    
    
```
Этот вызов инициирует сборку мусора.

### **5\. Утечка памяти (Memory Leak)**

Утечка памяти — ситуация, когда программа продолжает занимать память объектами, которые больше не нужны.

Например:

*   создаются ненужные объекты;
*   ссылки на них продолжают храниться;
*   память не освобождается;
*   потребление памяти программой постепенно растёт.

Для тестировщика это важная тема: длительная работа приложения может выявить проблемы с потреблением памяти, которые не проявляются при коротком тестировании.

### **6\. Менеджер памяти (Memory Manager)**

Python не просто выделяет память для каждого объекта, но и старается делать это эффективно.

В статье описываются два уровня:

*   `malloc` — системный механизм выделения памяти.
*   `pymalloc` — специальный аллокатор Python, оптимизированный для небольших объектов (до 512 байт включительно).

Внутри `pymalloc` выделяют три уровня:

**Структура pymalloc**
----------------------
```mermaid
flowchart TD
    subgraph Title ["<b>Структура pymalloc</b>"]
        direction TB
        Arena["<b>Арена (Arena)</b><br/><small>Крупный участок памяти</small>"]
        Pool["<b>Пул (Pool)</b><br/><small>Группа блоков одинакового размера</small>"]
        Block["<b>Блок (Block)</b><br/><small>Непосредственная единица выделения памяти</small>"]

        Arena --> Pool --> Block
    end

    style Title fill:transparent,stroke:none,color:#666666
    style Arena fill:#e3ecfa,stroke:#b8cef2,stroke-width:1px,color:#1a1a1a
    style Pool fill:#e1f3ee,stroke:#b3dfd3,stroke-width:1px,color:#1a1a1a
    style Block fill:#fbf3df,stroke:#ebd9ab,stroke-width:1px,color:#1a1a1a
```



Запоминать внутреннюю архитектуру полезно, но для начинающего тестировщика гораздо важнее понимать назначение `pymalloc`.

### **7\. GIL — Global Interpreter Lock**

GIL — глобальная блокировка интерпретатора.

В обычной сборке CPython она ограничивает выполнение Python-кода: одновременно исполнять Python bytecode может только один поток, удерживающий GIL.

Для чего это нужно?

Один из важных аспектов — защита внутренних механизмов интерпретатора, включая подсчёт ссылок на объекты.

Статья рассматривает GIL как механизм, ограничивающий параллельную работу с памятью.

Важное современное уточнение

GIL **не запрещает многопоточность**. Потоки могут работать одновременно в смысле чередования выполнения, а для операций ввода-вывода многопоточность особенно полезна.

Начиная с Python 3.13 появились сборки CPython с отключаемым GIL, а в Python 3.14 поддержка free-threaded Python получила официальный статус, хотя такие сборки не являются вариантом по умолчанию.

Python 3.13.18 documentation+2

# Важные термины

<table style="width: 100%; border-collapse: collapse; font-family: sans-serif;">
  <thead>
    <tr style="background-color: #1e3a8a; color: #facc15; text-align: left;">
      <th style="padding: 10px 14px; border: 1px solid #1d4ed8;">Термин</th>
      <th style="padding: 10px 14px; border: 1px solid #1d4ed8;">Простое объяснение</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;">Object</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Объект, хранящий данные</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;">Reference</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Ссылка на объект</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;">Reference Counting</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Подсчёт ссылок на объект</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;">Garbage Collector (GC)</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Механизм поиска и удаления мусора</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;">Circular Reference</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Циклическая ссылка между объектами</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;">Memory Leak</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Утечка памяти</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;">Memory Manager</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Менеджер управления памятью</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;">Allocation</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Выделение памяти</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;"><code>malloc</code></td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Системный аллокатор памяти</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;"><code>pymalloc</code></td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Аллокатор Python для небольших объектов</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;">Arena</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Крупная область памяти</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;">Pool</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Группа блоков памяти</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;">Block</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Блок выделенной памяти</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;">GIL</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Глобальная блокировка интерпретатора</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #dbeafe; color: #1e3a8a; font-weight: bold;">Process</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fef9c3; color: #1e293b;">Процесс программы</td>
    </tr>
    <tr>
      <td style="padding: 8px 14px; border: 1px solid #bfdbfe; background-color: #eff6ff; color: #1e3a8a; font-weight: bold;">Thread</td>
      <td style="padding: 8px 14px; border: 1px solid #fde68a; background-color: #fefce8; color: #1e293b;">Поток выполнения</td>
    </tr>
  </tbody>
</table>









<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
    <span style="background-color: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Уровень: начальный → средний
    </span>
    <span style="color: #6b7280; font-size: 14px;">
      Python QA
    </span>
  </div>

  <div style="font-size: 20px; font-weight: 700; margin-bottom: 16px; color: #111827;">
    Программа контрольной
  </div>

  <table style="width: 100%; border-collapse: collapse; font-size: 15px; margin-bottom: 18px;">
    <thead>
      <tr style="border-bottom: 1px solid #e5e7eb; color: #111827;">
        <th style="text-align: left; padding: 10px 4px; font-weight: 600;">Часть</th>
        <th style="text-align: right; padding: 10px 4px; font-weight: 600;">Задания</th>
        <th style="text-align: right; padding: 10px 4px; font-weight: 600; width: 90px;">Баллы</th>
      </tr>
    </thead>
    <tbody>
      <tr style="border-bottom: 1px solid #f3f4f6;">
        <td style="text-align: left; padding: 10px 4px;">Теория</td>
        <td style="text-align: right; padding: 10px 4px;">10 вопросов</td>
        <td style="text-align: right; padding: 10px 4px;">10</td>
      </tr>
      <tr style="border-bottom: 1px solid #f3f4f6;">
        <td style="text-align: left; padding: 10px 4px;">Практика № 1</td>
        <td style="text-align: right; padding: 10px 4px;">Ссылки и копирование</td>
        <td style="text-align: right; padding: 10px 4px;">3</td>
      </tr>
      <tr style="border-bottom: 1px solid #f3f4f6;">
        <td style="text-align: left; padding: 10px 4px;">Практика № 2</td>
        <td style="text-align: right; padding: 10px 4px;">Циклические ссылки и GC</td>
        <td style="text-align: right; padding: 10px 4px;">3</td>
      </tr>
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="text-align: left; padding: 10px 4px;">Практика № 3</td>
        <td style="text-align: right; padding: 10px 4px;">Подсчёт ссылок</td>
        <td style="text-align: right; padding: 10px 4px;">3</td>
      </tr>
      <tr style="font-weight: 700; color: #111827;">
        <td style="text-align: left; padding: 12px 4px;">Всего</td>
        <td style="text-align: right; padding: 12px 4px;">13 заданий</td>
        <td style="text-align: right; padding: 12px 4px;">19</td>
      </tr>
    </tbody>
  </table>

  <div style="font-size: 15px; margin-bottom: 12px; color: #1f2937;">
    Рекомендуемое время: 35–45 минут.
  </div>

  <div style="font-size: 15px; line-height: 1.5; color: #1f2937;">
    <b>Правила:</b> сначала самостоятельно отвечаешь, затем мы разбираем ошибки. Готовые решения практических заданий заранее не показываю.
  </div>

</div>

______________________________________________________________________
## Вопрос 1
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827;">Рассмотрим код:</span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px;">1 из 10</span>
  </div>

  <div style="background-color: #f8fafc; border-left: 3px solid #3b82f6; padding: 12px 16px; border-radius: 6px; font-family: monospace; font-size: 15px; line-height: 1.7; margin-bottom: 20px; color: #0f172a;">
    first = [1, 2, 3]<br/>
    second = first<br/>
    second.append(4)
  </div>

  <div style="font-size: 16px; font-weight: 500; margin-bottom: 16px; color: #111827;">
    Что будет содержать переменная <code>first</code> после выполнения кода?
  </div>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span><code>[1, 2, 3]</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span><code>[4]</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span><code>[1, 2, 3, 4]</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Ошибка TypeError</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: C — <code>[1, 2, 3, 4]</code></b><br/>
      Присваивание <code>second = first</code> не копирует список, а создаёт вторую ссылку на тот же самый объект в памяти.
    </div>
  </details>

</div>

# Вопрос 2
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827;">
      Что необходимо учитывать при использовании <code>sys.getrefcount(obj)</code> в CPython?
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">2 из 10</span>
  </div>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>Функция считает только ссылки из глобальных переменных</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>Функция автоматически запускает сборщик мусора</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Функция возвращает количество объектов такого же типа</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Вызов временно добавляет ещё одну ссылку на объект</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: D — Вызов временно добавляет ещё одну ссылку на объект</b><br/>
      При передаче объекта аргументом в <code>sys.getrefcount(obj)</code> внутри функции создаётся временная ссылка, поэтому счётчик всегда возвращает значение на <code>1</code> больше реального количества ссылок в коде.
    </div>
  </details>

</div>

## Вопрос 3
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827;">Выполни мысленно код:</span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px;">3 из 10</span>
  </div>

  <div style="background-color: #f8fafc; border-left: 3px solid #3b82f6; padding: 12px 16px; border-radius: 6px; font-family: monospace; font-size: 15px; line-height: 1.7; margin-bottom: 20px; color: #0f172a;">
    data = [10, 20]<br/>
    alias = data<br/>
    del data<br/>
    print(alias)
  </div>

  <div style="font-size: 16px; font-weight: 500; margin-bottom: 12px; color: #111827;">
    Что произойдёт?
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Различай удаление имени переменной и уничтожение объекта, на который ссылается другое имя.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>Будет выведен пустой список</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>Объект гарантированно уничтожится</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Будет выведен список <code>[10, 20]</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Возникнет NameError</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: C — Будет выведен список <code>[10, 20]</code></b><br/>
      Оператор <code>del data</code> удаляет только имя <code>data</code> и уменьшает счётчик ссылок на список с <code>2</code> до <code>1</code>. Сам объект остаётся в памяти, потому что на него продолжает ссылаться переменная <code>alias</code>.
    </div>
  </details>

</div>

## Вопрос 4
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Для чего в первую очередь нужен Garbage Collector в CPython?
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">4 из 10</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Вспомни пример, в котором два объекта удерживали ссылки друг на друга.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>Для автоматического изменения типов данных</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>Для удаления всех строковых переменных после завершения функции</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Для обнаружения и очистки недоступных циклических ссылок</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Для ускорения выполнения арифметических операций</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: C — Для обнаружения и очистки недоступных циклических ссылок</b><br/>
      Обычный подсчёт ссылок (Reference Counting) не может удалить объекты, которые ссылаются друг на друга (их счётчик никогда не падает до <code>0</code>, даже если внешние переменные уже удалены). Сборщик мусора (GC) периодически находит такие изолированные циклы и освобождает память.
    </div>
  </details>

</div>

## Вопрос 5
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Согласно описанию аллокаторов в статье, какой механизм используется для запроса памяти под объекты размером более 512 байт, а какой — для небольших объектов до 512 байт включительно?
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">5 из 10</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Один механизм универсальный системный, а другой оптимизирован для многочисленных небольших объектов.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>Более 512 — <code>malloc</code>; до 512 — <code>pymalloc</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>Более 512 — <code>pymalloc</code>; до 512 — <code>malloc</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Оба размера обслуживает только <code>pymalloc</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Оба размера обслуживает только <code>malloc</code></span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: A — Более 512 — <code>malloc</code>; до 512 — <code>pymalloc</code></b><br/>
      Для крупных объектов (больше 512 байт) Python обращается напрямую к стандартному системному аллокатору <code>malloc</code>, а для мелких объектов (до 512 байт включительно) использует быстрый внутренний аллокатор <code>pymalloc</code>, работающий через арены, пулы и блоки.
    </div>
  </details>

</div>

# Вопрос 6
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Что означает термин Stop the world в описанном в статье процессе сборки циклического мусора?
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">6 из 10</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Подумай, почему одновременное изменение проверяемых объектов могло бы мешать сборщику.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>Python временно приостанавливает работающие потоки на время проверки объектов</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>Python удаляет все объекты из оперативной памяти</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Операционная система закрывает все процессы пользователя</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Python полностью завершает выполнение программы</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: A — Python временно приостанавливает работающие потоки на время проверки объектов</b><br/>
      Чтобы граф ссылок не менялся прямо во время обхода и поиска циклов, интерпретатор на мгновение ставит на паузу выполнение пользовательского кода («останавливает мир»), безопасно проверяет объекты и затем возобновляет работу.
    </div>
  </details>

</div>

# Вопрос 7
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Какую особенность имеет стандартная GIL-сборка CPython при выполнении Python bytecode?
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">7 из 10</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Разделяй возможность существования нескольких потоков и возможность одновременного исполнения Python bytecode.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>GIL отвечает исключительно за удаление циклических ссылок</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>Все потоки обязательно выполняют код одновременно</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Одновременно Python bytecode исполняет один поток, удерживающий GIL</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>В программе разрешено создать только один поток</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: C — Одновременно Python bytecode исполняет один поток, удерживающий GIL</b><br/>
      В программе может быть создано сколько угодно потоков, но Global Interpreter Lock (GIL) защищает счётчики ссылок от гонки данных, позволяя в каждый момент времени выполнять байт-код только тому потоку, который захватил блокировку.
    </div>
  </details>

</div>

# Вопрос 8
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Выбери ВСЕ верные утверждения о внутренней организации <code>pymalloc</code>, описанной в статье.
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">8 из 10</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Вспомни иерархию из трёх уровней и пример округления размера блока.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 14px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span><code>Pymalloc</code> обслуживает запросы до 512 байт включительно</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Арена состоит из пулов</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>В одном пуле находятся блоки одного размера</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Каждый выделенный блок всегда точно равен запрошенному размеру</span>
    </div>
  </div>

  <div style="font-size: 13px; color: #6b7280; margin-bottom: 18px;">
    Выберите все подходящие варианты.
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.6;">
      <b>Верные утверждения (первые 3 варианта):</b><br/>
      ✅ <code>Pymalloc</code> обслуживает запросы до 512 байт включительно<br/>
      ✅ Арена состоит из пулов<br/>
      ✅ В одном пуле находятся блоки одного размера<br/><br/>
      <i>Четвёртый вариант неверен:</i> <code>pymalloc</code> округляет запрошенный размер вверх до ближайшего стандартного размера блока (кратного 8 или 16 байтам), поэтому блок может быть чуть больше запрошенного.
    </div>
  </details>

</div>

# Вопрос 9
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Потоки, принадлежащие одному процессу, используют общие ресурсы, выделенные этому процессу.
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">9 из 10</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Сравни изоляцию разных процессов с устройством потоков внутри одного процесса.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Верно</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Неверно</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: Верно</b><br/>
      В отличие от отдельных процессов, у каждого из которых своя изолированная область памяти, все потоки внутри одного процесса разделяют общее адресное пространство, память и открытые ресурсы этого процесса.
    </div>
  </details>

</div>

# Вопрос 10
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      В Python функция <code>id()</code> гарантированно возвращает физический адрес объекта в оперативной памяти во всех реализациях Python.
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">10 из 10</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Различай гарантии языка Python и особенности конкретного интерпретатора, например CPython.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Верно</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Неверно</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: Неверно</b><br/>
      Стандарт языка Python гарантирует лишь то, что <code>id()</code> возвращает <b>уникальный идентификатор</b> объекта на время его жизни. Возврат адреса в памяти — это особенность реализации конкретно <b>CPython</b>, а в других реализациях (например, PyPy или Jython) <code>id()</code> может работать иначе (например, как порядковый счётчик или хэш).
    </div>
  </details>

</div>

### Проверка понимания практического применения механизмов управления памятью.

# Вопрос 1
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Представим, что нужно параллельно обрабатывать несколько ресурсоёмких задач, активно выполняющих Python bytecode, в стандартной GIL-сборке CPython. Какой подход обычно позволяет задействовать несколько ядер процессора для такого вычисления?
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">1 из 5</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Подумай, что происходит с GIL, когда у каждой выполняемой задачи есть собственный процесс.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>Использовать несколько потоков <code>threading</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>Использовать модуль <code>gc</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Использовать только асинхронный <code>asyncio</code></span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Использовать несколько процессов <code>multiprocessing</code></span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: D — Использовать несколько процессов <code>multiprocessing</code></b><br/>
      Каждый процесс запускает собственный экземпляр интерпретатора Python со своей памятью и собственным GIL. Благодаря этому процессы не блокируют друг друга и могут по-настоящему параллельно нагружать разные ядра процессора (в отличие от <code>threading</code> и <code>asyncio</code>, которые подходят только для задач ожидания ввода-вывода — I/O-bound).
    </div>
  </details>

</div>

# Вопрос 2
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      В программе Python удалили очень большой список, но показатель занятой процессом оперативной памяти в диспетчере задач Windows практически не изменился. Какое объяснение наиболее корректно для CPython?
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">2 из 5</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Подумай, что выгоднее менеджеру памяти Python: каждый раз запрашивать память у ОС заново или придержать уже выделенные участки для будущих объектов.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">A</span>
      <span>Garbage Collector всегда запрещает освобождение больших списков</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">B</span>
      <span>После удаления списка его содержимое обязательно переносится в постоянную память</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">C</span>
      <span>Операция <code>del</code> не освобождает ссылки на объекты</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; border: 1px solid #d1d5db; border-radius: 50%; font-size: 13px; font-weight: 600; color: #374151;">D</span>
      <span>Python может сохранить освобождённую память для повторного использования вместо немедленного возврата операционной системе</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: D — Python может сохранить освобождённую память для повторного использования вместо немедленного возврата операционной системе</b><br/>
      Менеджер памяти CPython (и системный аллокатор) удерживает освобождённые блоки/арены в своём внутреннем пуле, чтобы при создании новых объектов не тратить время на дорогие системные вызовы выделения памяти у ОС. Поэтому в диспетчере задач объём памяти процесса часто не падает сразу.
    </div>
  </details>

</div>

# Вопрос 3
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Выбери ВСЕ верные утверждения о слабых ссылках (weak references) в Python.
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">3 из 5</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Вспомни, увеличивает ли <code>weakref.ref()</code> счётчик ссылок объекта и все ли встроенные типы данных (например, <code>int</code> или <code>list</code>) поддерживают слабые ссылки.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 14px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Слабая ссылка всегда ведёт себя как обычная переменная со сильной ссылкой</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Любой объект Python обязательно поддерживает создание слабых ссылок</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Слабая ссылка сама по себе не удерживает объект от удаления</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Когда объект уничтожен, вызов слабой ссылки может вернуть <code>None</code></span>
    </div>
  </div>

  <div style="font-size: 13px; color: #6b7280; margin-bottom: 18px;">
    Выберите все подходящие варианты.
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.6;">
      <b>Верные утверждения (3-й и 4-й варианты):</b><br/>
      ✅ Слабая ссылка сама по себе не удерживает объект от удаления<br/>
      ✅ Когда объект уничтожен, вызов слабой ссылки может вернуть <code>None</code><br/><br/>
      <i>Почему первые два неверны:</i> слабая ссылка не увеличивает счётчик ссылок (для получения объекта её нужно вызывать как функцию <code>ref()</code>), а встроенные типы вроде <code>int</code>, <code>str</code>, <code>list</code> или <code>dict</code> не поддерживают слабые ссылки без наследования.
    </div>
  </details>

</div>

# Вопрос 4
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      В CPython сборщик циклического мусора может запускаться автоматически, поэтому программисту необязательно вызывать <code>gc.collect()</code> после каждого создания циклической ссылки.
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">4 из 5</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Вспомни про пороговые значения (thresholds) поколений объектов: как CPython решает, что пора запустить сборку мусора без ручного вмешательства.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Верно</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Неверно</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: Верно</b><br/>
      Циклический сборщик мусора (GC) в CPython работает в фоновом режиме по системе поколений (0, 1 и 2). Как только разница между количеством созданных и удалённых объектов превышает заданный порог (<code>gc.get_threshold()</code>), GC запускается автоматически. Ручной вызов <code>gc.collect()</code> требуется только в редких специфических случаях.
    </div>
  </details>

</div>


# Вопрос 5
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
    <span style="font-size: 16px; font-weight: 500; color: #111827; line-height: 1.4;">
      Когда Python освобождает объект, занятая им память всегда немедленно возвращается операционной системе.
    </span>
    <span style="font-size: 13px; color: #6b7280; background-color: #f3f4f6; padding: 3px 10px; border-radius: 999px; white-space: nowrap; margin-left: 12px;">5 из 5</span>
  </div>

  <details style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 14px; margin-bottom: 18px; cursor: pointer;">
    <summary style="font-weight: 500; color: #92400e; font-size: 14px;">💡 Подсказка</summary>
    <div style="margin-top: 6px; font-size: 14px; color: #4b5563; line-height: 1.5;">
      Вспомни вопрос № 2 про удаление большого списка и диспетчер задач Windows: что делает <code>pymalloc</code> с освобождёнными блоками и аренами.
    </div>
  </details>

  <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; font-size: 15px;">
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Верно</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span style="display: inline-block; min-width: 22px; height: 22px; border: 1.5px solid #d1d5db; border-radius: 50%;"></span>
      <span>Неверно</span>
    </div>
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 10px 14px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать правильный ответ</summary>
    <div style="margin-top: 8px; font-size: 14px; color: #1e293b; line-height: 1.5;">
      <b>Правильный ответ: Неверно</b><br/>
      При удалении объекта его блок памяти возвращается во внутренний пул менеджера памяти Python (<code>pymalloc</code>) для быстрого переиспользования под будущие объекты. Операционной системе память возвращается далеко не всегда (например, только если полностью освободилась вся арена размером 256 КБ и системный аллокатор решил отдать её ОС).
    </div>
  </details>

</div>


## **Часть 2. Практические задания**

<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <span style="font-size: 18px; font-weight: 700; color: #111827;">
      Практика № 1. Ссылки и копирование объектов
    </span>
    <span style="background-color: #dcfce7; color: #15803d; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500; white-space: nowrap; margin-left: 12px;">
      Сложность: начальная
    </span>
  </div>

  <div style="font-size: 15px; margin-bottom: 12px; color: #374151;">
    Посмотри на код:
  </div>

  <div style="background-color: #f8fafc; border-left: 3px solid #10b981; padding: 14px 16px; border-radius: 6px; font-family: monospace; font-size: 14px; line-height: 1.65; margin-bottom: 18px; color: #0f172a;">
    original = ["QA", "Python"]<br/><br/>
    alias = original<br/>
    copy_list = original.copy()<br/><br/>
    alias.append("Selenium")<br/>
    copy_list.append("Pytest")<br/><br/>
    print(original)<br/>
    print(alias)<br/>
    print(copy_list)
  </div>

  <div style="font-size: 15px; font-weight: 600; margin-bottom: 10px; color: #111827;">
    Твои задания:
  </div>

  <ol style="margin: 0 0 20px 0; padding-left: 20px; font-size: 15px; line-height: 1.6; color: #1f2937;">
    <li style="margin-bottom: 6px;">Напиши, что выведет каждая команда <code>print()</code>.</li>
    <li style="margin-bottom: 6px;">Объясни, почему изменение <code>alias</code> влияет или не влияет на <code>original</code>.</li>
    <li style="margin-bottom: 6px;">Почему изменение <code>copy_list</code> не изменяет <code>original</code>?</li>
    <li>Какой механизм работы с объектами здесь демонстрируется?</li>
  </ol>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать эталонный разбор и ответы</summary>
    <div style="margin-top: 10px; font-size: 14px; color: #1e293b; line-height: 1.6;">
      <p style="margin: 0 0 8px 0;"><b>1. Вывод команд <code>print()</code>:</b></p>
      <div style="background-color: #ffffff; border: 1px solid #dcfce7; padding: 8px 12px; border-radius: 6px; font-family: monospace; font-size: 13px; margin-bottom: 12px;">
        ['QA', 'Python', 'Selenium']<br/>
        ['QA', 'Python', 'Selenium']<br/>
        ['QA', 'Python', 'Pytest']
      </div>

      <p style="margin: 0 0 8px 0;"><b>2. Влияние <code>alias</code> на <code>original</code>:</b><br/>
      Присваивание <code>alias = original</code> не создаёт новый список — обе переменные ссылаются на <b>один и тот же объект</b> в памяти (у них одинаковый <code>id()</code>). Так как список — изменяемый (mutable) тип данных, добавление элемента через <code>alias.append()</code> меняет сам объект, поэтому изменения видны и через <code>original</code>.</p>

      <p style="margin: 0 0 8px 0;"><b>3. Независимость <code>copy_list</code>:</b><br/>
      Метод <code>.copy()</code> создаёт в памяти <b>новый независимый объект</b> списка (поверхностную копию) со своим собственным адресом. Изменение этого нового списка никак не затрагивает исходный объект <code>original</code>.</p>

      <p style="margin: 0 0 8px 0;"><b>4. Демонстрируемый механизм:</b><br/>
      Основная концепция задания — <b>ссылочная модель объектов (Object References / Aliasing)</b> и <b>поверхностное копирование (Shallow Copy)</b>. Подсчёт ссылок (<code>Reference Counting</code>) здесь фоново работает при управлении временем жизни объектов, но непосредственно в этом коде мы его не измеряем и не наблюдаем.</p>

      <table style="width: 100%; border-collapse: collapse; font-size: 13px; background-color: #ffffff; border: 1px solid #dcfce7; margin-top: 8px;">
        <thead>
          <tr style="background-color: #dcfce7; color: #166534; text-align: left;">
            <th style="padding: 8px 10px; border-bottom: 1px solid #bbf7d0;">Механизм</th>
            <th style="padding: 8px 10px; border-bottom: 1px solid #bbf7d0;">Что демонстрирует</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 8px 10px; border-bottom: 1px solid #f0fdf4; font-weight: 600;">Reference Counting</td>
            <td style="padding: 8px 10px; border-bottom: 1px solid #f0fdf4;">Подсчёт ссылок на объект</td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; border-bottom: 1px solid #f0fdf4; font-weight: 600;">Aliasing</td>
            <td style="padding: 8px 10px; border-bottom: 1px solid #f0fdf4;">Несколько имён ссылаются на один объект</td>
          </tr>
          <tr>
            <td style="padding: 8px 10px; font-weight: 600;">Shallow Copy</td>
            <td style="padding: 8px 10px;">Создание нового внешнего контейнера с сохранением ссылок на вложенные элементы</td>
          </tr>
        </tbody>
      </table>
    </div>
  </details>

</div>



<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <span style="font-size: 18px; font-weight: 700; color: #111827;">
      Практика № 2. Циклические ссылки и Garbage Collector
    </span>
    <span style="background-color: #ffedd5; color: #c2410c; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500; white-space: nowrap; margin-left: 12px;">
      Сложность: средняя
    </span>
  </div>

  <div style="font-size: 15px; margin-bottom: 10px; color: #374151;">
    Тебе необходимо самостоятельно написать программу, в которой:
  </div>

  <ol style="margin: 0 0 18px 0; padding-left: 20px; font-size: 15px; line-height: 1.65; color: #1f2937;">
    <li style="margin-bottom: 4px;">Создаются два объекта.</li>
    <li style="margin-bottom: 4px;">Первый объект хранит ссылку на второй.</li>
    <li style="margin-bottom: 4px;">Второй объект хранит ссылку на первый.</li>
    <li style="margin-bottom: 4px;">Удаляются внешние ссылки на оба объекта.</li>
    <li style="margin-bottom: 4px;">С помощью модуля <code>gc</code> запускается сборщик мусора.</li>
    <li>С помощью <code>weakref</code> проверяется, остались ли объекты доступны.</li>
  </ol>

  <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #4b5563;">
    Подсказки по инструментам:
  </div>

  <div style="background-color: #f8fafc; border-left: 3px solid #f59e0b; padding: 12px 16px; border-radius: 6px; font-family: monospace; font-size: 14px; line-height: 1.65; margin-bottom: 16px; color: #0f172a;">
    import gc<br/>
    import weakref
  </div>

  <div style="font-size: 14px; font-weight: 600; margin-bottom: 6px; color: #374151;">
    Полезные инструменты:
  </div>

  <ul style="margin: 0 0 16px 0; padding-left: 20px; font-size: 14px; line-height: 1.6; color: #374151;">
    <li style="margin-bottom: 4px;"><code>gc.collect()</code> — инициирует сборку мусора.</li>
    <li style="margin-bottom: 4px;"><code>weakref.ref()</code> — создаёт слабую ссылку на объект, которая сама по себе не удерживает его от удаления.</li>
    <li><code>del</code> — удаляет имя или другую указанную ссылку.</li>
  </ul>

  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; font-size: 14px; line-height: 1.5; margin-bottom: 20px; color: #1e293b;">
    <b>Вопрос на понимание:</b> почему объекты могут продолжать ссылаться друг на друга после того, как мы удалили внешние переменные?
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать эталонное решение и разбор</summary>
    <div style="margin-top: 10px; font-size: 14px; color: #1e293b; line-height: 1.6;">
      <div style="background-color: #ffffff; border: 1px solid #dcfce7; padding: 12px 14px; border-radius: 6px; font-family: monospace; font-size: 13px; line-height: 1.6; margin-bottom: 12px; color: #0f172a;">
        import gc<br/>
        import weakref<br/><br/>
        class Node:<br/>
        &nbsp;&nbsp;&nbsp;&nbsp;def __init__(self, name):<br/>
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.name = name<br/>
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.partner = None<br/><br/>
        # 1. Создаём два объекта (пользовательский класс поддерживает weakref)<br/>
        obj_a = Node("A")<br/>
        obj_b = Node("B")<br/><br/>
        # Создаём слабые ссылки для наблюдения за объектами<br/>
        weak_a = weakref.ref(obj_a)<br/>
        weak_b = weakref.ref(obj_b)<br/><br/>
        # 2–3. Создаём циклическую ссылку друг на друга<br/>
        obj_a.partner = obj_b<br/>
        obj_b.partner = obj_a<br/><br/>
        # 4. Удаляем внешние сильные ссылки<br/>
        del obj_a<br/>
        del obj_b<br/><br/>
        print("До gc.collect():", weak_a(), weak_b())  # Объекты ещё живы из-за цикла!<br/><br/>
        # 5. Запускаем сборщик циклического мусора<br/>
        collected = gc.collect()<br/>
        print(f"Собрано объектов: {collected}")<br/><br/>
        # 6. Проверяем доступность через слабые ссылки<br/>
        print("После gc.collect():", weak_a(), weak_b())  # Выведет: None None
      </div>
      <p style="margin: 0 0 8px 0;"><b>Ответ на вопрос на понимание:</b><br/>
      Оператор <code>del</code> удаляет только внешние имена (<code>obj_a</code> и <code>obj_b</code>) из области видимости, уменьшая счётчик ссылок каждого объекта с <code>2</code> до <code>1</code>. Однако сами объекты в куче (heap) хранят ссылки друг на друга внутри своих атрибутов (<code>self.partner</code>). Из-за этого их счётчик ссылок не падает до <code>0</code>, и обычный механизм подсчёта ссылок не может их удалить без помощи циклического сборщика мусора (<code>gc</code>).</p>
    </div>
  </details>

</div>

```python
# Вот пример кода программы:  
import gc  
import weakref  
  
  
class Node:  
    pass  
  
# Создаём два экземпляра класса Node  
first = Node()  
second = Node()  
  
# Создаём циклические ссылки  
first.other = second  
second.other = first  
  
# Создаём слабые ссылки на объекты  
first_ref = weakref.ref(first)  
second_ref = weakref.ref(second)  
  
# Удаляем внешние переменные  
del first  
del second  
  
# Запускаем сборщик мусора (GC)  
gc.collect()  
  
# Выводим результат обращения к слабым ссылкам  
print(first_ref())  # None  
print(second_ref()) # None
```




<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
    <span style="font-size: 18px; font-weight: 700; color: #111827;">
      Практика № 3. Исследуем Reference Counting
    </span>
    <span style="background-color: #ffedd5; color: #c2410c; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500; white-space: nowrap; margin-left: 12px;">
      Сложность: средняя
    </span>
  </div>

  <div style="font-size: 15px; margin-bottom: 10px; color: #374151;">
    Напиши программу самостоятельно, используя <code>sys.getrefcount()</code>.<br/>
    <b>Необходимо:</b>
  </div>

  <ol style="margin: 0 0 18px 0; padding-left: 20px; font-size: 15px; line-height: 1.65; color: #1f2937;">
    <li style="margin-bottom: 4px;">Создать список <code>my_list</code>.</li>
    <li style="margin-bottom: 4px;">Вывести количество ссылок на него.</li>
    <li style="margin-bottom: 4px;">Создать вторую переменную <code>second_list</code>, которая будет ссылаться на <code>my_list</code>.</li>
    <li style="margin-bottom: 4px;">Снова вывести количество ссылок.</li>
    <li style="margin-bottom: 4px;">Удалить <code>second_list</code>.</li>
    <li>Ещё раз вывести количество ссылок.</li>
  </ol>

  <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #4b5563;">
    Начало программы:
  </div>

  <div style="background-color: #f8fafc; border-left: 3px solid #f59e0b; padding: 12px 16px; border-radius: 6px; font-family: monospace; font-size: 14px; line-height: 1.65; margin-bottom: 16px; color: #0f172a;">
    import sys<br/><br/>
    my_list = [10, 20, 30]<br/><br/>
    # Продолжи самостоятельно...
  </div>

  <div style="font-size: 14px; font-weight: 600; margin-bottom: 6px; color: #374151;">
    Ответь на вопросы:
  </div>

  <ul style="margin: 0 0 14px 0; padding-left: 20px; font-size: 14px; line-height: 1.6; color: #374151;">
    <li style="margin-bottom: 4px;">Как изменилось количество ссылок?</li>
    <li style="margin-bottom: 4px;">Почему оно изменилось?</li>
    <li>Почему результат <code>sys.getrefcount()</code> может оказаться больше ожидаемого на единицу?</li>
  </ul>

  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 14px; font-size: 13px; line-height: 1.5; margin-bottom: 20px; color: #475569;">
    <b>Внимание:</b> не пытайся угадать конкретное абсолютное значение счётчика. Нас интересует изменение количества ссылок и причина этого изменения.
  </div>

  <details style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; cursor: pointer;">
    <summary style="font-weight: 600; color: #166534; font-size: 14px;">Показать эталонное решение и разбор</summary>
    <div style="margin-top: 10px; font-size: 14px; color: #1e293b; line-height: 1.6;">
      <div style="background-color: #ffffff; border: 1px solid #dcfce7; padding: 12px 14px; border-radius: 6px; font-family: monospace; font-size: 13px; line-height: 1.6; margin-bottom: 12px; color: #0f172a;">
        import sys<br/><br/>
        # 1. Создаём список<br/>
        my_list = [10, 20, 30]<br/><br/>
        # 2. Выводим начальное количество ссылок (например, 2)<br/>
        print("Шаг 1 (создан my_list):", sys.getrefcount(my_list))<br/><br/>
        # 3. Создаём вторую ссылку на тот же объект<br/>
        second_list = my_list<br/><br/>
        # 4. Счётчик увеличился на 1 (например, 3)<br/>
        print("Шаг 2 (создан second_list):", sys.getrefcount(my_list))<br/><br/>
        # 5. Удаляем вторую переменную<br/>
        del second_list<br/><br/>
        # 6. Счётчик уменьшился на 1 и вернулся к исходному (например, 2)<br/>
        print("Шаг 3 (удалён second_list):", sys.getrefcount(my_list))
      </div>
      <p style="margin: 0 0 8px 0;"><b>1. Как изменилось количество ссылок:</b><br/>
      После создания <code>second_list</code> счётчик <b>увеличился на 1</b>, а после выполнения <code>del second_list</code> — <b>уменьшился на 1</b> и вернулся к первоначальному значению.</p>
      <p style="margin: 0 0 8px 0;"><b>2. Почему оно изменилось:</b><br/>
      Операция <code>second_list = my_list</code> не копирует список, а привязывает ещё одно имя к тому же самому объекту в памяти (+1 ссылка). Оператор <code>del second_list</code> удаляет только это имя и отвязывает его от объекта (−1 ссылка), сам список при этом остаётся в памяти.</p>
      <p style="margin: 0;"><b>3. Почему результат <code>sys.getrefcount()</code> больше ожидаемого на единицу:</b><br/>
      При передаче объекта в функцию <code>sys.getrefcount(my_list)</code> внутри неё создаётся <b>временная локальная ссылка</b> (параметр функции), которая существует на время выполнения вызова и учитывается при подсчёте.</p>
    </div>
  </details>

</div>



# **Практическое задание № 2 (объяснения). 
Шаг 2 — создаём ссылки между объектами

Помнишь, мы создали два самостоятельных объекта?

```python
class Node:  
    pass  
  
  
first = Node()  
second = Node()
```

Теперь попробуем заставить эти объекты ссылаться друг на друга.

## **1. Знакомимся с атрибутами объектов**

Посмотри на эту строку:

```python
first.other = second
```

Что здесь происходит?

- `first` — обращаемся к первому объекту.
- `.other` — создаём у него атрибут с именем `other`.
- `= second` — записываем в этот атрибут ссылку на второй объект.

То есть первый объект теперь хранит ссылку на второй.

А теперь делаем обратное:

```pyhon
second.other = first
```

Второй объект получает атрибут `other`, который ссылается на первый.

## **2. Посмотрим на весь код**

```python
class Node:
    pass


# Создаём два самостоятельных объекта
first = Node()
second = Node()


# Создаём ссылки между объектами
first.other = second
second.other = first


# Проверяем ссылки
print(first.other is second)
print(second.other is first)
``````



Результат:

```pyhon
True
True
```

Почему оба результата `True`?

Потому что мы действительно записали ссылки на соответствующие объекты.

## **3. Визуализируем результат**

<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 16px;">
    Связь между двумя объектами
  </div>

  <div style="display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap;">

    <div style="flex: 1; min-width: 240px; background-color: #e8effc; border-radius: 10px; padding: 20px 16px; text-align: center;">
      <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 4px;">Объект № 1</div>
      <div style="font-size: 14px; color: #64748b; margin-bottom: 10px;">Node</div>
      <span style="display: inline-block; background-color: #cde0fc; color: #1d4ed8; padding: 3px 12px; border-radius: 999px; font-family: monospace; font-size: 13px; font-weight: 500;">
        other &rarr; second
      </span>
    </div>

    <div style="flex: 1; min-width: 240px; background-color: #e5f5f2; border-radius: 10px; padding: 20px 16px; text-align: center;">
      <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 4px;">Объект № 2</div>
      <div style="font-size: 14px; color: #64748b; margin-bottom: 10px;">Node</div>
      <span style="display: inline-block; background-color: #c2ebe1; color: #047857; padding: 3px 12px; border-radius: 999px; font-family: monospace; font-size: 13px; font-weight: 500;">
        other &rarr; first
      </span>
    </div>

  </div>

  <div style="text-align: center; font-size: 15px; font-weight: 500; color: #1f2937; display: flex; align-items: center; justify-content: center; gap: 8px;">
    <span style="color: #16a34a; font-size: 18px; font-weight: bold;">⇄</span>
    <span>Объекты ссылаются друг на друга</span>
  </div>

</div>

Вот мы и создали циклическую ссылку!
Но пока не будем торопиться с Garbage Collector.

## **4. Твоё небольшое упражнение**

Дополни следующий код самостоятельно:

```python
class Node:  
    pass  
  
  
first = Node()  
second = Node()  
  
# Создай ссылки между объектами  
# Твой код здесь  
  
  
# Проверь три условия  
print(first.other is second)  
print(second.other is first)  
print(first is second)
```

**Вопросы:**

1. Какие две строки необходимо добавить вместо комментария?
2. Почему первые два результата должны быть `True`?
3. Почему третий результат должен быть `False`?

**Ответы:**

1. Какие две строки необходимо добавить вместо комментария?
```python
first.other = second  
second.other = first
```

2. Почему первые два результата должны быть `True`?
Потому что первый объект — хранит ссылку на второй объект, а второй объект хранит ссылку на первый объект

3. Почему третий результат должен быть `False`?
Потому что first и second ссылаются на разные объекты в памяти.
Кстати ранее ты писал:
> `False` означает, что `first` и `second` — два разных объекта.

хотя first и second не объекты, а ссылки на объекты если я правильно понял


Вот это очень хорошее замечание! И ты совершенно правильно заметил неточность в моём объяснении. 

Спасибо, что обратил на неё внимание. Давай наведём порядок в терминологии.

**Ты прав:** `first` **и** `second` **— это не сами объекты, а имена переменных, которые ссылаются на объекты.**

### **1\. Разделим три понятия**

|   Понятие   |   Что означает   |
| --- | --- |
|   Объект (Object)   |   Сущность, созданная в памяти Python   |
|   Переменная / имя (Name)   |   Имя, с помощью которого мы обращаемся к объекту   |
|   Ссылка (Reference)   |   Связь между именем или атрибутом и объектом   |

Рассмотрим:
```python
class Node:  
    pass  
  
first = Node()  
second = Node()
```

Здесь:

*   `Node()` — создаёт первый объект.
    
*   `first` — имя, связанное с первым объектом.
    
*   Второй вызов `Node()` создаёт второй объект.
    
*   `second` — имя, связанное со вторым объектом.
    

Схематически:

<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 16px;">
    Имена и объекты
  </div>

  <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px 16px; text-align: center;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 4px;">Имя first</div>
    <div style="font-size: 13px; color: #64748b;">Связано с первым объектом</div>
  </div>

  <div style="padding: 6px 0 6px 4px; color: #475569; font-size: 15px; font-weight: 600;">
    &darr;
  </div>

  <div style="background-color: #e8effc; border-radius: 10px; padding: 14px 16px; text-align: center; margin-bottom: 18px;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 4px;">Объект № 1</div>
    <div style="font-size: 13px; color: #64748b;">Экземпляр класса Node</div>
  </div>

  <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px 16px; text-align: center;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 4px;">Имя second</div>
    <div style="font-size: 13px; color: #64748b;">Связано со вторым объектом</div>
  </div>

  <div style="padding: 6px 0 6px 4px; color: #475569; font-size: 15px; font-weight: 600;">
    &darr;
  </div>

  <div style="background-color: #e5f5f2; border-radius: 10px; padding: 14px 16px; text-align: center;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 4px;">Объект № 2</div>
    <div style="font-size: 13px; color: #64748b;">Другой экземпляр класса Node</div>
  </div>

</div>


### **2\. Теперь вернёмся к твоему заданию**

Ты правильно написал:

    first.other = second
    second.other = first

Здесь происходит следующее:

*   У первого объекта создаётся атрибут `other`, который ссылается на второй объект.
    
*   У второго объекта создаётся атрибут `other`, который ссылается на первый объект.
    

Именно поэтому:

    print(first.other is second)  # True
    print(second.other is first)  # True
    print(first is second)        # False

### **3\. Почему я говорил, что first и second — два разных объекта?**

Это было упрощённое объяснение. Точнее следовало сказать:

**Имена** `first` **и** `second` **связаны с двумя разными объектами в памяти.**

Оператор `is` проверяет не равенство имён и не равенство значений, а идентичность объектов, на которые указывают эти имена.

Проверка пройдена

И хочу отметить одну вещь: ты начал замечать неточности в технических объяснениях. Это очень полезный навык для программиста и тестировщика.

**Небольшое закрепление перед следующим шагом:**

Представим:
```python
first = Node()
second = first
third = second
```

Сколько здесь:

1.  Создано объектов?
2.  Имен переменных?
3.  Имен, ссылающихся на один и тот же объект?

Попробуй ответить. Это поможет окончательно закрепить одну из фундаментальных концепций Python.

**Ответы:**
1. Один: Node
2. Три: first, second, third
3. Два: second и third ссылаются на объект Node. возможно и first туда же относится, не уверен