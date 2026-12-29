# Практическое задание № 2. Мутация и перепривязка

# Перед тобой программа:

def add_element(items):

# изменяем существующий объект (мутация) внутри функции
    items.append("Python")


def replace_element(items):

# создаётся новый объект, теперь локальное имя items связано с ним (перепривязка)
    items = ["Selenium", "Pytest", "QA"]

# снова изменяем объект внутри памяти

# вернули результат ИЗ функции и теперь объект  в памяти: ["Selenium", "Pytest", "QA"]
    return items


first_list = ["Java"]
second_list = ["JavaScript"]

# вызов функции и передача в нее параметра first_list, который ссылается на объект "Java"
add_element(first_list)

# вызов функции и передача в нее параметра second_list, который ссылается на объект...хм, хороший вопрос.
# сохраняем в переменную result, т.е. теперь объект связан с result, а не с локальной переменной items
result = replace_element(second_list)


# выводим содержимое объекта на который ссылается first_list ['Java', 'Python']
print(first_list)                       #  ['Java', 'Python']

# выводим содержимое объекта на который ссылается second_list ['JavaScript']
print(second_list)                      # ['JavaScript']

# выводим содержимое объекта на который ссылается result
print(result)                           # ['Selenium', 'Pytest', 'QA']


def process_data(items):
    items.append(100)

    items = [500, 600]

    items.append(700)

    return items


my_numbers = [10, 20, 30]

result = process_data(my_numbers)

print(my_numbers)
print(result)


