'use strict';

/* ====================
    Лабораторная работа № 12. Валидация форм.
    Вариант 12 (средний): настройка зоны земледелия.
    Реализовано: debounce, setCustomValidity, счётчик символов,
    checkValidity/reportValidity, состояния загрузки.
    =================== */

const form = document.getElementById('zone-form');
const statusEl = document.getElementById('form-status');
const submitBtn = form.querySelector('[type="submit"]');
const nameCounterEl = document.getElementById('zoneName-counter');

// Доступ к элементам через form.elements
const nameInput = form.elements['zoneName'];
const areaInput = form.elements['area'];
const cropSelect = form.elements['cropType'];
const irrigationSelect = form.elements.namedItem('irrigation');
const rateInput = form.elements['irrigationRate'];
const emailInput = form.elements['email'];

const inputs = [nameInput, areaInput, cropSelect, irrigationSelect, rateInput, emailInput];

/* --- Задержка выполнения (debounce) --- */
function debounce(fn, delay) {
    let timerId = null;

    return function (...args) {
        if (timerId) {
            clearTimeout(timerId);
        }
        timerId = setTimeout(() => {
            fn.apply(this, args);
        }, delay);
    };
}

/* --- Валидация сложных правил агрономии --- */
function validateAgronomy() {
    const area = Number(areaInput.value);
    const rate = Number(rateInput.value);
    const irrigation = irrigationSelect.value;
    let message = '';

    // Если полив выбран "без полива", норма должна быть 0
    if (irrigation === 'none' && rate > 0) {
        message = 'Для полива «без полива» норма должна быть 0';
    }

    // Для капельного полива норма не может быть слишком большой
    if (irrigation === 'drip' && rate > 15) {
        message = 'Для капельного полива норма не должна превышать 15 л/м² в сутки';
    }

    // Крупные площади требуют дождевального или поверхностного полива
    if (area > 5000 && (irrigation === 'drip' || irrigation === 'none')) {
        message = 'Для площади более 5000 га выберите дождевальный или поверхностный полив';
    }

    return message;
}

/* --- Формирование текста ошибки для поля --- */
function getFieldError(input) {
    // Сначала кастомные (кросс-полевые) проверки
    if (input === rateInput || input === irrigationSelect || input === areaInput) {
        const agronomyError = validateAgronomy();
        if (agronomyError) {
            return agronomyError;
        }
    }

    // Затем встроенные ограничения HTML5 через ValidityState
    if (input.validity.valueMissing) {
        return 'Поле обязательно для заполнения';
    }
    if (input.validity.typeMismatch) {
        return 'Неверный формат (например, email)';
    }
    if (input.validity.patternMismatch) {
        return input.title || 'Неверный формат';
    }
    if (input.validity.tooShort) {
        return `Минимум ${input.minLength} символов`;
    }
    if (input.validity.tooLong) {
        return `Максимум ${input.maxLength} символов`;
    }
    if (input.validity.rangeUnderflow) {
        return `Значение не меньше ${input.min}`;
    }
    if (input.validity.rangeOverflow) {
        return `Значение не больше ${input.max}`;
    }
    if (input.validity.stepMismatch) {
        return `Шаг значения — ${input.step}`;
    }

    return '';
}

/* --- Показ и снятие ошибки --- */
function showError(input, message) {
    const field = input.closest('.form-field');
    const errorEl = field.querySelector('.form-field__error');

    if (message) {
        field.classList.add('form-field--invalid');
        errorEl.textContent = message;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', errorEl.id);
    } else {
        field.classList.remove('form-field--invalid');
        errorEl.textContent = '';
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
    }
}

/* --- Проверка одного поля --- */
function validateField(input) {
    const message = getFieldError(input);
    showError(input, message);

    return message === '';
}

/* --- Проверка всей формы --- */
function validateForm() {
    return inputs.map(validateField).every(Boolean);
}

/* --- Счётчик символов для названия --- */
function updateNameCounter() {
    const max = nameInput.maxLength;
    const current = nameInput.value.length;
    nameCounterEl.textContent = `${current} / ${max}`;
}

/* --- Передача кастомных правил в Constraint Validation API --- */
function syncCustomValidity() {
    const agronomyError = validateAgronomy();
    rateInput.setCustomValidity(agronomyError);
}

/* --- Обработчики событий --- */
const debouncedValidate = debounce((input) => {
    validateField(input);
}, 300);

inputs.forEach((input) => {
    // input - мгновенная реакция: счётчик и снятие ошибки при пустом поле
    input.addEventListener('input', () => {
        if (input === nameInput) {
            updateNameCounter();
        }
        if (input.value === '') {
            showError(input, '');
            return;
        }
        // Валидация с задержкой (debounce)
        debouncedValidate(input);
        syncCustomValidity();
    });

    // change - после завершения ввода; для select срабатывает сразу
    input.addEventListener('change', () => {
        validateField(input);
        syncCustomValidity();
    });

    // blur - проверка при уходе с поля
    input.addEventListener('blur', () => {
        validateField(input);
    });
});

/* --- Отправка формы --- */
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!validateForm() || !form.checkValidity()) {
        form.reportValidity();
        statusEl.textContent = 'Исправьте ошибки в форме';
        statusEl.className = 'form-status form-status--error';
        return;
    }

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    submitBtn.disabled = true;
    statusEl.textContent = 'Отправка...';
    statusEl.className = 'form-status';

    try {
        const response = await fetch('https://httpbin.org/post', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        console.log('Ответ сервера:', result);

        statusEl.textContent = 'Зона земледелия сохранена';
        statusEl.className = 'form-status form-status--success';
    } catch (error) {
        console.error('Ошибка отправки:', error);
        statusEl.textContent = `Ошибка отправки: ${error.message}`;
        statusEl.className = 'form-status form-status--error';
    } finally {
        submitBtn.disabled = false;
    }
});

/* --- Сброс формы --- */
form.addEventListener('reset', () => {
    inputs.forEach((input) => showError(input, ''));
    nameCounterEl.textContent = `0 / ${nameInput.maxLength}`;
    rateInput.setCustomValidity('');
    statusEl.textContent = '';
    statusEl.className = 'form-status';
});

/* --- Начальная инициализация --- */
updateNameCounter();
