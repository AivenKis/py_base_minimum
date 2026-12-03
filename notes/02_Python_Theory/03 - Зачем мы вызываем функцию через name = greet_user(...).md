


**Зачем мы вызываем функцию через name = greet_user(...), а не просто greet_user(...)?
 
 Программа просто потеряет результат, который вернула функция. То есть функция отработает, вернёт имя, но мы его никуда не сохраним.

**Правильно**:

**`name = greet_user(...)`** — мы сохраняем результат в переменную.
**`greet_user(...)`** — функция отработает, но результат будет потерян

```python
def greet_user(prompt: str) -> str:
    """Запрашивает имя пользователя и возвращает его."""
    while True:
        name = input(prompt).strip()

        if not name:
            print("ERROR: Имя не может быть пустым.\n")
            continue

        if len(name) < 2:
            print("ERROR: Имя должно содержать не менее двух символов.\n")
            continue

        return name


# Вызов функции:
name = greet_user("Введите ваше имя: ")
print(f"Привет, {name}! Рад тебя видеть!")
```


```mermaid
flowchart TD
    Call["<b>Вызов функции:</b><br/><code>name = greet_user(#quot;Введите ваше имя: #quot;)</code>"]
    
    subgraph Func ["<b>Внутри greet_user(prompt)</b>"]
        direction TB
        Loop(["<b>Цикл while True</b>"])
        Input["<code>name = input(prompt).strip()</code><br/><small>Запрос и очистка пробелов</small>"]
        
        Cond1{"<code>not name</code>?<br/><small>Пустая строка?</small>"}
        Err1["<code>print(#quot;ERROR: Имя не может быть пустым.#quot;)</code><br/><b><code>continue</code></b>"]
        
        Cond2{"<code>len(name) &lt; 2</code>?<br/><small>Меньше 2 символов?</small>"}
        Err2["<code>print(#quot;ERROR: Имя должно содержать &ge; 2 символов.#quot;)</code><br/><b><code>continue</code></b>"]
        
        Ret["<b><code>return name</code></b><br/><small>Выход из цикла и функции</small>"]

        Loop --> Input
        Input --> Cond1
        Cond1 -->|Да| Err1
        Err1 -.->|На новую итерацию| Loop
        
        Cond1 -->|Нет| Cond2
        Cond2 -->|Да| Err2
        Err2 -.->|На новую итерацию| Loop
        
        Cond2 -->|Нет| Ret
    end

    PrintRes["<b>Результат в основном коде:</b><br/><code>print(f#quot;Привет, {name}! Рад тебя видеть!#quot;)</code>"]

    Call -->|Передаём prompt| Loop
    Ret -->|Возвращаем значение в name| PrintRes

    style Func fill:transparent,stroke:#b8cef2,stroke-dasharray: 5 5,color:#666666
    style Call fill:#e3ecfa,stroke:#e03131,stroke-width:2px,color:#1a1a1a
    style Loop fill:#e3ecfa,stroke:#b8cef2,stroke-width:1px,color:#1a1a1a
    style Input fill:#e1f3ee,stroke:#b3dfd3,stroke-width:1px,color:#1a1a1a
    style Cond1 fill:#fbf3df,stroke:#ebd9ab,stroke-width:1px,color:#1a1a1a
    style Cond2 fill:#fbf3df,stroke:#ebd9ab,stroke-width:1px,color:#1a1a1a
    style Err1 fill:#fde8e8,stroke:#f5b7b1,stroke-width:1px,color:#1a1a1a
    style Err2 fill:#fde8e8,stroke:#f5b7b1,stroke-width:1px,color:#1a1a1a
    style Ret fill:#d4edda,stroke:#a3cfbb,stroke-width:2px,color:#1a1a1a
    style PrintRes fill:#e3ecfa,stroke:#b8cef2,stroke-width:1px,color:#1a1a1a
```



