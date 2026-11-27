function showFieldError(input, message) {
    const error = document.getElementById(input.getAttribute('aria-describedby'));
    if (error) {
        error.textContent = message;
    }
    input.classList.toggle('field__input--invalid', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
}
