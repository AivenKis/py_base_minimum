

## **1. Для начала вспомним то, что мы уже знаем**

Представим, что у нас есть список:

```python
my_list = ["QA", "Python"]
```

В памяти Python существует объект — список.

Имя `my_list` позволяет нам обращаться к нему.

Теперь создадим вторую переменную:

```python
second_list = my_list
```

Что произойдёт?

Новый список не создастся. Оба имени будут ссылаться на один объект.
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 14px;">
    Один объект — две ссылки
  </div>

  <div style="background-color: #e8effc; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 12px;">
    <div style="font-size: 14px; color: #1e293b; font-weight: 500; margin-bottom: 6px;">Объект № 1</div>
    <div style="font-size: 16px; font-weight: 600; color: #111827; font-family: monospace;">["QA", "Python"]</div>
  </div>

  <div style="display: flex; gap: 12px; margin-bottom: 14px; flex-wrap: wrap;">
    <div style="flex: 1; min-width: 200px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px 16px; text-align: center; font-family: monospace; font-size: 15px; color: #111827;">
      my_list
    </div>
    <div style="flex: 1; min-width: 200px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px 16px; text-align: center; font-family: monospace; font-size: 15px; color: #111827;">
      second_list
    </div>
  </div>

  <div>
    <span style="display: inline-block; background-color: #fde8dc; color: #c2410c; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Это не копирование!
    </span>
  </div>

</div>


Теперь изменим список:

```python
second_list.append("Selenium")

print(my_list)
```

Результат:

```python
['QA', 'Python', 'Selenium']
```

Почему? Потому что мы изменили один общий объект.

**Вот это наша отправная точка.**

## **2. Что такое Shallow Copy (поверхностное копирование)?**

Теперь представь немного другую ситуацию.

У нас есть не просто список со строками, а список, внутри которого находятся другие списки.

Например:

```python
original = [
    ["QA", "DevOps"],
    ["Python", "Selenium"]
]
```
Посмотри внимательно.

У нас есть один внешний список, внутри которого находятся два других списка.

Получается своеобразная матрёшка.
<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 14px;">
    Внешний список &mdash; original
  </div>

  <div style="border: 1px solid #60a5fa; border-radius: 12px; padding: 14px 16px;">

    <div style="font-size: 12px; font-weight: 500; color: #475569; letter-spacing: 0.03em; margin-bottom: 8px;">
      ВЛОЖЕННЫЙ СПИСОК № 1
    </div>
    <div style="background-color: #e8effc; border-radius: 10px; padding: 12px 14px; margin-bottom: 14px;">
      <span style="display: inline-block; background-color: rgba(255,255,255,0.55); color: #1e293b; padding: 3px 8px; border-radius: 5px; font-family: monospace; font-size: 14px;">
        ["QA", "DevOps"]
      </span>
    </div>

    <div style="font-size: 12px; font-weight: 500; color: #475569; letter-spacing: 0.03em; margin-bottom: 8px;">
      ВЛОЖЕННЫЙ СПИСОК № 2
    </div>
    <div style="background-color: #e5f5f2; border-radius: 10px; padding: 12px 14px;">
      <span style="display: inline-block; background-color: rgba(255,255,255,0.55); color: #1e293b; padding: 3px 8px; border-radius: 5px; font-family: monospace; font-size: 14px;">
        ["Python", "Selenium"]
      </span>
    </div>

  </div>

</div>

Теперь наша задача — скопировать `original`.

Делаем это с помощью метода `.copy()`:

```python
shallow_copy = original.copy()
```

Что произошло?

Python создал **новый внешний список**, но вложенные списки остались теми же самыми объектами.

Вот здесь и находится вся суть Shallow Copy!

<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 12px;">
    Shallow Copy &mdash; поверхностная копия
  </div>

  <div style="margin-bottom: 8px;">
    <span style="display: inline-block; background-color: #dbeafe; color: #1d4ed8; padding: 3px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Исходный список
    </span>
  </div>

  <div style="border: 1px solid #60a5fa; border-radius: 12px; padding: 14px 16px; margin-bottom: 16px;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
      <span style="font-family: monospace; font-size: 15px; font-weight: 600; color: #111827;">original</span>
      <span style="font-size: 13px; color: #475569;">Внешний объект № 1</span>
    </div>
    <div style="background-color: #e8effc; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b; margin-bottom: 8px;">
      Вложенный объект № 1
    </div>
    <div style="background-color: #e5f5f2; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b;">
      Вложенный объект № 2
    </div>
  </div>

  <div style="margin-bottom: 8px;">
    <span style="display: inline-block; background-color: #dcfce7; color: #15803d; padding: 3px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Поверхностная копия
    </span>
  </div>

  <div style="border: 1px solid #34d399; border-radius: 12px; padding: 14px 16px; margin-bottom: 14px;">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
      <span style="font-family: monospace; font-size: 15px; font-weight: 600; color: #111827;">shallow_copy</span>
      <span style="font-size: 13px; color: #475569;">Новый внешний объект № 2</span>
    </div>
    <div style="background-color: #e8effc; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b; margin-bottom: 8px;">
      Тот же вложенный объект № 1
    </div>
    <div style="background-color: #e5f5f2; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b;">
      Тот же вложенный объект № 2
    </div>
  </div>

  <div>
    <span style="display: inline-block; background-color: #fde8dc; color: #c2410c; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Внешние списки разные, вложенные объекты общие
    </span>
  </div>

</div>

### **Проверим это кодом**

```python
original = [
    ["QA", "DevOps"],
    ["Python", "Selenium"]
]

shallow_copy = original.copy()

print(original is shallow_copy)
print(original[0] is shallow_copy[0])
```

Результат:

```python
False
True
```

Почему?

- `False` — внешние списки разные.
    
- `True` — первый вложенный список общий.
    

Вот это нужно хорошо запомнить!

## **3. Почему Shallow Copy может быть опасным?**

Сейчас покажу самое интересное.

Представим, что мы изменяем вложенный список через копию:

```python
original = [
    ["QA", "DevOps"],
    ["Python", "Selenium"]
]

shallow_copy = original.copy()

shallow_copy[0].append("Pytest")

print(original)
print(shallow_copy)
```

Что мы сделали?

```python
shallow_copy[0].append("Pytest")
```

Мы обратились к первому вложенному списку и добавили в него `"Pytest"`.

Но помнишь нашу схему? Вложенный список общий!

Поэтому результат:

```python
[['QA', 'DevOps', 'Pytest'], ['Python', 'Selenium']]

[['QA', 'DevOps', 'Pytest'], ['Python', 'Selenium']]
```

**Изменение через shallow****_****copy затронуло original!**

Именно поэтому поверхностное копирование иногда становится причиной ошибок в программах.

# **4. Что такое Deep Copy (глубокое копирование)?**

Теперь представим, что мы хотим получить действительно независимую копию всей структуры данных.

То есть:

- создать новый внешний список;
- создать новые вложенные списки;
- не использовать общие вложенные изменяемые объекты.

Для этого Python предоставляет модуль `copy` и функцию `deepcopy()`.

Сначала импортируем модуль:

```python
import copy
```

Теперь создадим глубокую копию:

```python
deep_copy = copy.deepcopy(original)
```

Что произойдёт?

Python создаст независимую копию структуры объектов, включая вложенные списки.

<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="font-size: 16px; font-weight: 600; color: #111827; margin-bottom: 12px;">
    Deep Copy &mdash; глубокая копия
  </div>

  <div style="margin-bottom: 8px;">
    <span style="display: inline-block; background-color: #dbeafe; color: #1d4ed8; padding: 3px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Original
    </span>
  </div>

  <div style="border: 1px solid #60a5fa; border-radius: 12px; padding: 14px 16px;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 12px;">
      Внешний список № 1
    </div>
    <div style="background-color: #e8effc; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b; margin-bottom: 8px;">
      Вложенный список № 1
    </div>
    <div style="background-color: #e5f5f2; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b;">
      Вложенный список № 2
    </div>
  </div>

  <div style="text-align: center; padding: 12px 0 4px 0;">
    <div style="color: #047857; font-size: 16px; font-weight: 700; margin-bottom: 6px;">&darr;</div>
    <span style="display: inline-block; background-color: #dcfce7; color: #047857; padding: 3px 12px; border-radius: 999px; font-family: monospace; font-size: 13px; font-weight: 500;">
      deepcopy()
    </span>
  </div>

  <div style="margin-bottom: 8px;">
    <span style="display: inline-block; background-color: #dcfce7; color: #15803d; padding: 3px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Deep Copy
    </span>
  </div>

  <div style="border: 1px solid #34d399; border-radius: 12px; padding: 14px 16px; margin-bottom: 14px;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 12px;">
      Новый внешний список № 2
    </div>
    <div style="background-color: #e8effc; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b; margin-bottom: 8px;">
      Новый вложенный список № 1
    </div>
    <div style="background-color: #e5f5f2; border-radius: 8px; padding: 11px 14px; font-size: 14px; color: #1e293b;">
      Новый вложенный список № 2
    </div>
  </div>

  <div>
    <span style="display: inline-block; background-color: #dcfce7; color: #15803d; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 500;">
      Вложенные изменяемые объекты независимы
    </span>
  </div>

</div>


Теперь попробуем изменить копию:

```python
import copy

original = [
    ["QA", "DevOps"],
    ["Python", "Selenium"]
]

deep_copy = copy.deepcopy(original)

deep_copy[0].append("Pytest")

print(original)
print(deep_copy)
```

Результат:

```python
[['QA', 'DevOps'], ['Python', 'Selenium']]

[['QA', 'DevOps', 'Pytest'], ['Python', 'Selenium']]
```

Вот теперь всё работает так, как мы хотели!

Мы изменили вложенный список в `deep_copy`, но первоначальный объект `original` остался нетронутым.

# **5. Сравним все три способа**

Теперь соберём знания в одну таблицу.

|Операция|Новый внешний список|Новые вложенные списки|
|---|---|---|
|`second = first`|Нет|Нет|
|`first.copy()`|Да|Нет|
|`copy.deepcopy(first)`|Да|Да, для копируемых вложенных объектов|

Три способа — три разных результата.

Запомни:

- `second = first` — второе имя указывает на тот же объект.
- `first.copy()` — новый внешний список, но вложенные объекты общие.
- `copy.deepcopy(first)` — глубокое копирование вложенной структуры.

Есть ещё одна тонкость: `deepcopy()` не обязан создавать новые копии абсолютно всех объектов без исключения. Например, неизменяемые объекты могут безопасно использоваться совместно.

# **6. Зачем это нужно в автоматизации тестирования?**

Представь, что у тебя есть тестовые данные для REST API.

Например:

```python
base_payload = {
    "user": {
        "name": "Ivan",
        "role": "QA"
    },
    "permissions": ["read", "write"]
}
```

Допустим, для разных тестов необходимо немного менять исходные данные.

Ты создаёшь копию:

```python
test_payload = base_payload.copy()
```

Затем меняешь роль пользователя:

```python
test_payload["user"]["role"] = "Admin"
```

Что произойдёт?

Изменится и `base_payload`, поскольку вложенный словарь `"user"` остался общим!

Для независимого тестового набора лучше использовать:

```python
import copy

test_payload = copy.deepcopy(base_payload)
```

Теперь можно изменять тестовые данные, не затрагивая исходный шаблон.
Это особенно полезно при подготовке данных для параметризованных тестов Pytest.

# **7. Проверим понимание. Первый небольшой эксперимент**

Ваня, не будем сразу нагружать тебя сложными заданиями. Сначала проверим, как ты усвоил самое главное.

Посмотри на код:

```python
import copy

original = [
    ["QA", "DevOps"],
    ["Python", "Selenium"]
]

shallow_copy = original.copy()
deep_copy = copy.deepcopy(original)

shallow_copy[0].append("Pytest")
deep_copy[1].append("Postman")

print(original)
print(shallow_copy)
print(deep_copy)
```

<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="padding-bottom: 18px; border-bottom: 1px solid #f1f5f9; margin-bottom: 18px;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 12px;">
      Вопрос 1. Что выведет <code style="background-color: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-weight: 400;">print(original)</code> ?
    </div>
    <div style="display: flex; flex-direction: column; gap: 10px; font-size: 15px; color: #1e293b;">
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q1" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps'], ['Python', 'Selenium']]</span>
      </label>
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q1" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps', 'Pytest'], ['Python', 'Selenium']]</span>
      </label>
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q1" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps'], ['Python', 'Selenium', 'Postman']]</span>
      </label>
    </div>
  </div>

  <div style="padding-bottom: 18px; border-bottom: 1px solid #f1f5f9; margin-bottom: 18px;">
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 12px;">
      Вопрос 2. Что выведет <code style="background-color: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-weight: 400;">print(shallow_copy)</code> ?
    </div>
    <div style="display: flex; flex-direction: column; gap: 10px; font-size: 15px; color: #1e293b;">
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q2" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps'], ['Python', 'Selenium']]</span>
      </label>
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q2" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps', 'Pytest'], ['Python', 'Selenium']]</span>
      </label>
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q2" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps'], ['Python', 'Selenium', 'Postman']]</span>
      </label>
    </div>
  </div>

  <div>
    <div style="font-size: 15px; font-weight: 600; color: #111827; margin-bottom: 12px;">
      Вопрос 3. Что выведет <code style="background-color: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-weight: 400;">print(deep_copy)</code> ?
    </div>
    <div style="display: flex; flex-direction: column; gap: 10px; font-size: 15px; color: #1e293b;">
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q3" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps'], ['Python', 'Selenium']]</span>
      </label>
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q3" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps', 'Pytest'], ['Python', 'Selenium']]</span>
      </label>
      <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
        <input type="radio" name="copy_q3" style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer; margin: 0;">
        <span>[['QA', 'DevOps'], ['Python', 'Selenium', 'Postman']]</span>
      </label>
    </div>
  </div>

</div>

**Вопрос 4. Объясни своими словами, почему получились именно такие результаты.**

Отправить ответы

**Моя просьба:** не запускай программу сразу. Попробуй сначала представить объекты в памяти и проследить, какие списки являются общими, а какие независимыми.

Ваня, не переживай, что тема кажется сложной. Ты уже разобрался с передачей объектов в функции, мутацией и перепривязкой. Это именно тот фундамент, который поможет тебе понять копирование.

Мы обязательно доведём эту тему до полного понимания. Не торопимся! 🤝