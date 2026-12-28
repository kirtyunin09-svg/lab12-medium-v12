# Лабораторная работа № 12. Валидация форм на JavaScript

## Вариант 12 (средний уровень): Настройка зоны земледелия

### Предметная область
Панель мониторинга агронома: настройка зоны земледелия с указанием имени,
площади, типа культуры, типа полива, нормы полива и email агронома.

### Поля формы (6 полей)
| Поле | Атрибут name | Ограничения |
|------|--------------|-------------|
| Имя зоны | `zoneName` | `required`, `minlength="3"`, `maxlength="40"` |
| Площадь, га | `area` | `required`, `min="0.1"`, `max="10000"`, `step="0.1"` |
| Тип культуры | `cropType` | `required`, select |
| Тип полива | `irrigation` | `required`, select |
| Норма полива | `irrigationRate` | `required`, `min="0"`, `max="50"`, `step="0.5"` |
| Email агронома | `email` | `required`, `type="email"` |

### Реализовано
- Доступ к элементам через `form.elements['name']` и `form.elements.namedItem('name')`.
- Валидация в реальном времени с задержкой (debounce 300 мс).
- `setCustomValidity` для кросс-полевых правил:
  - «без полива» → норма 0;
  - капельный полив → норма ≤ 15 л/м² в сутки;
  - площадь > 5000 га → только дождевальный или поверхностный полив.
- Сообщения об ошибках на русском языке.
- `checkValidity()` и `reportValidity()` при отправке.
- Счётчик символов для поля «Имя зоны» (`0 / 40`).
- Стилизация через `:valid` / `:invalid` и класс `form-field--invalid`.
- Отправка через Fetch с обработкой `response.ok`, `try/catch`, состоянием загрузки.
- Блокировка кнопки и текст «Отправка...» на время запроса.
- Логические комментарии к функциям валидации.

### Запуск
Откройте `index.html` в браузере. Для отправки нужен доступ в Интернет
(httpbin.org). При отключённой сети (DevTools → Network → Offline) выводится
сообщение об ошибке, кнопка снова активна.

### Проверка результата
1. Имя короче 3 символов — «Минимум 3 символов»; счётчик обновляется при вводе.
2. Площадь 0 или 20000 — ошибка диапазона; 1.25 — ошибка шага (0.1).
3. Полив «без полива» и норма 5 — «норма должна быть 0».
4. Капельный полив и норма 20 — «не должна превышать 15».
5. Площадь 6000 и капельный полив — ошибка комбинации.
6. Email `abc@` — ошибка формата.
7. Валидная форма: «Отправка...» → «Зона земледелия сохранена».
8. «Сбросить» очищает поля, ошибки, счётчик и customValidity.

### Git
```bash
git init
git add .
git commit -m "feat: structure, markup and styles for agri zone form"
git commit -m "feat: access to form elements, debounce and input handlers"
git commit -m "feat: agronomy cross-field validation with setCustomValidity"
git commit -m "feat: counter, error display and fetch submission"
git branch -M main
git remote add origin <URL_ВАШЕГО_РЕПОЗИТОРИЯ>
git push -u origin main
