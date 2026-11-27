const conditionsToggle = document.querySelector('#conditions-toggle');
const extraConditions = document.querySelector('#extra-conditions');

conditionsToggle.addEventListener('click', () => {
    extraConditions.classList.toggle('is-open');

    const isOpen = extraConditions.classList.contains('is-open');
    conditionsToggle.setAttribute('aria-expanded', String(isOpen));
});