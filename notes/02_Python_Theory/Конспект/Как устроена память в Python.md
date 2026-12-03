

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

**3\. Важные термины**
----------------------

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






