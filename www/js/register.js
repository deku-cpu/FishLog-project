const registerForm = document.querySelector('#register-form');
const registerInputs = registerForm.querySelectorAll('.field input');
const passwordInput = registerForm.querySelector('#password');
const passwordRepeat = registerForm.querySelector('#password-repeat');
const registerSuccess = document.querySelector('#register-success');
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateInput(input) {
    const value = input.value.trim();

    if (input.required && value === '') {
        return 'Заполните это поле.';
    }

    if (input.type === 'email' && !emailPattern.test(value)) {
        return 'Введите email в формате name@example.com.';
    }

    if (input.minLength > 0 && input.value.length < input.minLength) {
        return 'Введите не меньше ' + input.minLength + ' символов.';
    }

    if (input === passwordRepeat && input.value !== passwordInput.value) {
        return 'Пароли должны совпадать.';
    }

    return '';
}

function showFieldError(input, message) {
    const error = input.closest('.field').querySelector('.field__error');
    const isInvalid = message !== '';
    error.textContent = message;
    input.classList.toggle('field__input--invalid', isInvalid);
    input.setAttribute('aria-invalid', String(isInvalid));
}

registerForm.addEventListener('input', (event) => {
    const input = event.target;
    registerSuccess.textContent = '';
    showFieldError(input, validateInput(input));

    if (input === passwordInput && passwordRepeat.value !== '') {
        showFieldError(passwordRepeat, validateInput(passwordRepeat));
    }
});

registerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    registerSuccess.textContent = '';
    let firstInvalidInput = null;

    for (const input of registerInputs) {
        const message = validateInput(input);
        showFieldError(input, message);
        if (message && firstInvalidInput === null) {
            firstInvalidInput = input;
        }
    }

    if (firstInvalidInput) {
        firstInvalidInput.focus();
        return;
    }

    registerForm.reset();
    registerSuccess.textContent = 'Форма успешно проверена.';
});
