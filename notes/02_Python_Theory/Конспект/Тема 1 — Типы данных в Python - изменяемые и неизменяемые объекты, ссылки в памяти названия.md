Договорились, идём по твоему плану: теория, 5 вопросов, практика в PyCharm, разбор. Первые три пункта ниже, а для четвёртого пришли мне ответы и код.

## Часть 1. Теория

### 1. Имена и объекты

В Python переменная не «коробка со значением», а **имя, привязанное к объекту**. Сам объект живёт в памяти отдельно. Оператор `=` не копирует данные, а привязывает имя к объекту.

У каждого объекта есть три характеристики:
- **идентичность**: уникальный «адрес» (в CPython `id()` возвращает адрес в памяти);
- **тип**: `type()`;
- **значение**: содержимое.

Отсюда два разных сравнения: `==` проверяет, равны ли **значения**, а `is` проверяет, что это **один и тот же объект**.



<div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 24px; color: #1f2937; font-family: sans-serif; max-width: 720px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">

  <div style="font-size: 16px; font-weight: 700; color: #111827; margin-bottom: 14px;">
    Разница между <code>==</code> (равенство значений) и <code>is</code> (идентичность объектов)
  </div>

  <div style="background-color: #f8fafc; border-left: 3px solid #3b82f6; padding: 12px 16px; border-radius: 6px; font-family: monospace; font-size: 14px; line-height: 1.65; margin-bottom: 18px; color: #0f172a;">
    a = [1, 2, 3]<br/>
    b = a &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="color: #64748b;"># b: второе имя того же списка</span><br/>
    c = [1, 2, 3] &nbsp;&nbsp;&nbsp;<span style="color: #64748b;"># c: другой список с таким же содержимым</span>
  </div>

  <div style="display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap;">

    <div style="flex: 1; min-width: 240px; background-color: #e8effc; border-radius: 10px; padding: 16px; text-align: center;">
      <div style="margin-bottom: 8px;">
        <span style="display: inline-block; background-color: #ffffff; border: 1px solid #93c5fd; padding: 2px 10px; border-radius: 6px; font-family: monospace; font-weight: 700; color: #1d4ed8;">a</span>
        &nbsp;
        <span style="display: inline-block; background-color: #ffffff; border: 1px solid #93c5fd; padding: 2px 10px; border-radius: 6px; font-family: monospace; font-weight: 700; color: #1d4ed8;">b</span>
      </div>
      <div style="color: #2563eb; font-weight: 700; margin-bottom: 6px;">&darr; &nbsp; &darr;</div>
      <div style="background-color: #cde0fc; color: #1e3a8a; padding: 8px 12px; border-radius: 8px; font-family: monospace; font-size: 14px; font-weight: 700;">
        [1, 2, 3]
      </div>
      <div style="font-size: 12px; color: #475569; margin-top: 6px;">Один объект в памяти</div>
    </div>

    <div style="flex: 1; min-width: 240px; background-color: #e5f5f2; border-radius: 10px; padding: 16px; text-align: center;">
      <div style="margin-bottom: 8px;">
        <span style="display: inline-block; background-color: #ffffff; border: 1px solid #6ee7b7; padding: 2px 10px; border-radius: 6px; font-family: monospace; font-weight: 700; color: #047857;">c</span>
      </div>
      <div style="color: #059669; font-weight: 700; margin-bottom: 6px;">&darr;</div>
      <div style="background-color: #c2ebe1; color: #065f46; padding: 8px 12px; border-radius: 8px; font-family: monospace; font-size: 14px; font-weight: 700;">
        [1, 2, 3]
      </div>
      <div style="font-size: 12px; color: #475569; margin-top: 6px;">Отдельный объект в памяти</div>
    </div>

  </div>

  <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px;">
    <div><code>a == c</code> &rarr; <b style="color: #16a34a;">True</b> <span style="color: #4b5563;">(содержимое списков одинаковое)</span></div>
    <div><code>a is b</code> &rarr; <b style="color: #16a34a;">True</b> <span style="color: #4b5563;">(<code>id(a) == id(b)</code> — это один и тот же объект)</span></div>
    <div><code>a is c</code> &rarr; <b style="color: #dc2626;">False</b> <span style="color: #4b5563;">(<code>id(a) != id(c)</code> — это два разных объекта)</span></div>
  </div>

</div>

### 2. Изменяемые и неизменяемые типы

- **Неизменяемые (immutable)**: `int`, `float`, `bool`, `str`, `bytes`, `tuple`, `frozenset`, `None`. Объект после создания не меняется, любая «модификация» создаёт новый объект.
- **Изменяемые (mutable)**: `list`, `dict`, `set`, `bytearray` и объекты ваших классов. Их можно менять «на месте».

```python
n = 10
print(id(n))
n += 1              # число 10 не изменилось: имя n привязано к другому объекту (11)
print(id(n))        # id другой

name = "test"
print(name.upper()) # TEST: вернулась новая строка
print(name)         # test: исходная не изменилась
# name[0] = "T"     # TypeError: строки не поддерживают присваивание по индексу

nums = [1, 2]
print(id(nums))
nums.append(3)      # изменили сам объект
print(id(nums))     # id тот же
```

Тонкость: `+=` ведёт себя по-разному. Для списка это изменение на месте, для неизменяемых типов создаётся новый объект.

```python
a = [1]
b = a
a += [2]            # тот же список изменён: b тоже видит [1, 2]
a = a + [3]         # создан НОВЫЙ список: b по-прежнему [1, 2]
```

### 3. Аргументы функций

Функция получает **ссылку на тот же объект** (это называют передачей по ссылке на объект). Поэтому изменение изменяемого объекта внутри функции видно снаружи, а перепривязка имени внутри функции снаружи незаметна.

```python
def mutate(items):
    items.append("x")     # меняем сам объект: снаружи видно

def rebind(items):
    items = ["new"]       # локальное имя теперь указывает на другой список

data = ["a"]
mutate(data)
print(data)     # ['a', 'x']
rebind(data)
print(data)     # ['a', 'x']: не изменился
```

### 4. Копирование

- `b = a` не копия, а второе имя.
- **Поверхностная копия** (`a.copy()`, `list(a)`, `a[:]`, `dict(d)`, `copy.copy(a)`) создаёт новый внешний контейнер, но вложенные объекты остаются **общими**.
- **Глубокая копия** (`copy.deepcopy(a)`) рекурсивно копирует и вложенные объекты.

```python
import copy

user = {"name": "Anna", "roles": ["admin"]}
shallow = user.copy()
deep = copy.deepcopy(user)

shallow["roles"].append("editor")
print(user["roles"])    # ['admin', 'editor']: вложенный список общий!
print(deep["roles"])    # ['admin']: глубокая копия независима
```

Вот как это выглядит в памяти:

Главное с картинки: оболочки у `user` и `shallow` разные, а всё вложенное общее. Поэтому `deepcopy` копирует и внутренности.

### 5. Подводные камни

**1. Изменяемое значение по умолчанию.** Оно вычисляется один раз, при определении функции, а не при каждом вызове.

```python
def add_test(name, suite=[]):
    suite.append(name)
    return suite

print(add_test("login"))    # ['login']
print(add_test("logout"))   # ['login', 'logout']: сюрприз
```

Правильно: `None` по умолчанию и создание списка внутри функции.

```python
def add_test(name, suite=None):
    if suite is None:
        suite = []
    suite.append(name)
    return suite
```

**2. Умножение вложенных списков.**

```python
grid = [[0] * 3] * 3                  # три ссылки на ОДИН внутренний список
grid[0][0] = 1
print(grid)                           # [[1, 0, 0], [1, 0, 0], [1, 0, 0]]

grid = [[0] * 3 for _ in range(3)]    # три разных списка
```

**3. Кортеж неизменяем, но его содержимое не обязательно.** Кортеж фиксирует набор ссылок, а не состояние объектов, на которые они указывают.

```python
t = (1, [2, 3])
t[1].append(4)       # работает: t == (1, [2, 3, 4])
# t[0] = 5           # TypeError
```

**4. Ключи словаря и элементы множеств должны быть хешируемыми.** Встроенные изменяемые контейнеры (`list`, `dict`, `set`) не хешируются. Кортеж хешируем, только если всё его содержимое хешируемо.

```python
d = {(1, 2): "ok"}
# d = {[1, 2]: "no"}      # TypeError: unhashable type: 'list'
# d = {(1, [2]): "no"}    # TypeError: список внутри кортежа
```

**5. `is` вместо `==`.** Для чисел и строк `is` «иногда работает» из-за деталей CPython (кэш малых чисел, интернирование строк), и это ловушка.

```python
x = 1000
y = 1000
print(x is y)    # True или False, зависит от контекста: полагаться нельзя
```

Правило: значения сравниваем через `==`, а `is` используем для `None` (`if x is None`). Python 3.8+ ещё и выдаст `SyntaxWarning` на конструкции вроде `x is "abc"`.

### 6. Как это бьёт по автотестам

- **Общие тестовые данные.** Константа-словарь или список на уровне модуля, которую меняют разные тесты. Результат начинает зависеть от порядка запуска, тесты «флакают».
- **Изменяемые аргументы по умолчанию** в хелперах и клиентах (`headers={}`, `params=[]`): токен или поле «утекает» из одного вызова в другой.
- **Фикстуры с широким scope** (`session`, `module`), возвращающие изменяемый объект: один тест изменил, остальные получили испорченное.

```python
BASE_HEADERS = {"Content-Type": "application/json"}

# плохо: каждый вызов правит один и тот же общий словарь
def request(url, headers=BASE_HEADERS):
    headers["Authorization"] = "Bearer secret"
    ...

# хорошо: каждый вызов собирает свой новый словарь
def request(url, extra_headers=None):
    headers = {**BASE_HEADERS, **(extra_headers or {})}
    ...
```

Что помогает на практике: фабрики вместо констант (функция, возвращающая свежий объект), `copy.deepcopy` перед изменением общих данных, неизменяемые константы (`tuple`, `frozenset`), `None` по умолчанию. В `dataclass` пиши `field(default_factory=list)`, а запись `= []` Python запретит с `ValueError`.

### 7. Шпаргалка

- `=` привязывает имя, а не копирует.
- `==` сравнивает значения, `is` проверяет тот же объект (используй для `None`).
- Неизменяемое можно свободно разделять, изменяемое нужно копировать или не менять.
- Вложенные структуры копируй через `copy.deepcopy`.
- Никаких `[]` и `{}` в значениях по умолчанию.
- Ключами словаря бывают только хешируемые объекты.

## Часть 2. Пять проверочных вопросов

Для каждого фрагмента напиши, что он выведет (или какая возникнет ошибка), и в 1–2 предложениях объясни почему. Сначала ответь, не запуская код, так проверка честнее. Потом можешь проверить себя в PyCharm.

**Вопрос 1**

```python
x = "py"
y = x
y += "thon"
print(x, y)

p = [1]
q = p
q += [2]
print(p, q, p is q)
```

**Вопрос 2**

```python
def f(items, extra):
    items.append(extra)
    items = items + ["!"]
    return items

data = ["a"]
result = f(data, "b")
print(data, result)
```

**Вопрос 3**

```python
import copy

cfg = {"env": "test", "hosts": ["h1", "h2"]}
c1 = cfg.copy()
c2 = copy.deepcopy(cfg)

c1["hosts"].append("h3")
c1["env"] = "prod"

print(cfg)
print(c2)
```

**Вопрос 4.** Что выведут четыре `print`, почему, и как исправить функцию?

```python
def log_step(step, steps=[]):
    steps.append(step)
    return steps

print(log_step("open"))
print(log_step("click"))
print(log_step("check", []))
print(log_step("close"))
```

**Вопрос 5.** Что произойдёт на каждой строке и почему?

```python
t = (1, [2, 3])
t[1].append(4)
print(t)
d = {t: "value"}
```

## Часть 3. Практика в PyCharm: «Безопасные тестовые данные»

Подготовка:
1. File → New Project → Pure Python, окружение Virtualenv, проект назови `mutability_practice`.

2. В терминале PyCharm выполни `pip install pytest`.

3. В корне проекта создай файлы `data.py` и `test_data.py`.

Вставь в `data.py` как есть:

```python
DEFAULT_ROLES = ["viewer"]


def make_user(name, roles=DEFAULT_ROLES):
    return {"name": name, "roles": roles}


def clone_user(user):
    return user.copy()


def grant_role(user, role):
    user["roles"].append(role)
    return user
```

Задание:
1. Прочитай код и над каждой функцией напиши комментарий в 1–2 фразы: что, по-твоему, с ней не так.

2. В `test_data.py` напиши три pytest-теста, которые падают на этом коде и доказывают баги:
   - `test_make_user_roles_are_independent`: роли пользователей, созданных без явного списка ролей, не влияют друг на друга;
   - `test_clone_user_is_independent`: изменение клона не меняет оригинал (создай пользователя с явным списком ролей, чтобы не смешивать этот баг с первым);
   - `test_grant_role_does_not_mutate_input`: `grant_role` возвращает нового пользователя с добавленной ролью, а переданный остаётся прежним.

3. Запусти тесты: ПКМ по `test_data.py` → Run 'pytest in test_data.py'. Если PyCharm запускает через unittest, выбери раннер в Settings → Tools → Python Integrated Tools → Default test runner → pytest (или выполни `pytest -v` в терминале). Убедись, что все три теста красные, и сохрани вывод.

4. Исправь `data.py`, не меняя тесты, чтобы все три стали зелёными.

5. Добавь четвёртый тест: после создания пользователя без явных ролей и добавления ему роли в константе `DEFAULT_ROLES` по-прежнему только `viewer`.

6. В конце `data.py` оставь комментарий в 3–4 строки: как такие баги могли бы проявиться в реальном наборе автотестов (зависимость от порядка запуска, «плавающие» тесты).

Для разбора пришли одним сообщением:
- ответы на 5 вопросов;
- итоговые `data.py` и `test_data.py` текстом;
- вывод pytest до исправления и после (текстом или скриншотом).

Я буду смотреть, чтобы тесты падали по нужной причине (проверка независимости, а не опечатка), после исправления все были зелёными, в `data.py` не осталось изменяемых значений по умолчанию, а `grant_role` не меняла вход. Если застрянешь, спрашивай: подскажу без готового решения.