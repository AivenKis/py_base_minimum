Прекрасно, с таким настроем продолжаем! 💪

---

## Часть 1: Теория — Fixtures (фикстуры) в pytest

Ничего дополнительно устанавливать не нужно — fixtures это встроенная часть pytest, который у тебя уже стоит.

### 1. Какую проблему решают fixtures

Представь, что у тебя не калькулятор, а, например, телефонная книга (помнишь эту задачу?). Чтобы протестировать `add_contact`, `update_contact`, `delete_contact` — тебе в **каждом** тесте нужен свежий словарь `phone_book`.

Без fixtures ты писал бы так:
```python
def test_add_contact():
    phone_book = {"Мама": "+7916..."}   # повторяем в каждом тесте
    add_contact(phone_book, "Айвэн", "+7999...")
    assert "Айвэн" in phone_book

def test_delete_contact():
    phone_book = {"Мама": "+7916..."}   # опять то же самое
    delete_contact(phone_book, "Мама")
    assert "Мама" not in phone_book
```

Копипаста одной и той же подготовки в каждом тесте — плохая практика (мы это уже обсуждали в контексте твоих функций `get_income`/`get_expense`).

### 2. Что такое fixture простыми словами

**Fixture — это функция, которая готовит данные (или окружение) для теста и отдаёт их тесту.** pytest сам вызывает эту функцию и подставляет результат в тест как аргумент.

### 3. Как объявить fixture — декоратор `@pytest.fixture`

```python
import pytest

@pytest.fixture
def phone_book():
    return {"Мама": "+79161234567", "Папа": "+79167654321"}
```

`@pytest.fixture` — это **декоратор**. Если ты ещё не встречал этот термин — коротко: это специальная "обёртка" над функцией, которая меняет её поведение. Декораторы — отдельная большая тема, но пока достаточно знать: `@pytest.fixture` говорит pytest "эта функция не тест, а поставщик данных для тестов".

### 4. Как использовать fixture в тесте

Самое неочевидное место для новичков — **как фикстура попадает в тест**. Смотри внимательно:

```python
def test_add_contact(phone_book):      # ← имя параметра СОВПАДАЕТ с именем фикстуры!
    add_contact(phone_book, "Айвэн", "+79998887766")
    assert "Айвэн" in phone_book
```

pytest видит параметр `phone_book` у функции `test_add_contact`, ищет fixture с **точно таким же именем**, вызывает её и подставляет результат вместо параметра. Магии тут нет — это просто сопоставление по имени.

### 5. Главное преимущество — каждый тест получает "свежую" копию

```python
def test_delete_contact(phone_book):
    delete_contact(phone_book, "Мама")
    assert "Мама" not in phone_book

def test_add_contact(phone_book):
    add_contact(phone_book, "Айвэн", "+7999...")
    assert "Айвэн" in phone_book
```

Важно: каждый тест вызывает fixture **заново**, поэтому удаление в одном тесте никак не повлияет на другой — они не делят между собой один и тот же словарь, у каждого свой, свежесозданный.

### 6. Полный рабочий пример

```python
import pytest

def add_contact(phone_book, name, phone):
    phone_book[name] = phone
    return phone_book

def delete_contact(phone_book, name):
    if name in phone_book:
        del phone_book[name]
    return phone_book


@pytest.fixture
def phone_book():
    return {"Мама": "+79161234567", "Папа": "+79167654321"}


def test_add_contact(phone_book):
    add_contact(phone_book, "Айвэн", "+79998887766")
    assert "Айвэн" in phone_book
    assert phone_book["Айвэн"] == "+79998887766"


def test_delete_contact(phone_book):
    delete_contact(phone_book, "Мама")
    assert "Мама" not in phone_book


def test_phone_book_has_initial_size(phone_book):
    assert len(phone_book) == 2
```

### 7. Как увидеть, что fixture действительно вызывается для каждого теста

Можно добавить `print()` внутрь fixture и запустить pytest с флагом `-s` (он разрешает показывать print в выводе, по умолчанию pytest его прячет):

```python
@pytest.fixture
def phone_book():
    print("\n--- Создаю новую телефонную книгу ---")
    return {"Мама": "+79161234567", "Папа": "+79167654321"}
```

```bash
pytest test_phone_book.py -v -s
```

Ты увидишь, что сообщение "Создаю новую телефонную книгу" выводится **трижды** — по разу перед каждым тестом.

---

## Задание на практику

1. Создай новый файл `test_phone_book.py` в своей папке с тестами.
2. Перенеси код из пункта 6 (функции + fixture + тесты).
3. Добавь `print()` внутрь fixture, как в пункте 7.
4. Запусти с флагом `-v -s` и пришли результат — хочу, чтобы ты увидел своими глазами, как fixture вызывается для каждого теста отдельно.
5. Попробуй **намеренно** изменить порядок — например, в `test_delete_contact` удали не "Мама", а несуществующее имя "Вася" — и посмотри, что будет (тест должен остаться зелёным, потому что наша `delete_contact` просто ничего не сделает, если имени нет).

Жду результат! 😊