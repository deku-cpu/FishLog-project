const fishingNumberFields = ['air', 'water', 'wind', 'pressure'];

function fishingField(name, label, input) {
    return `<div class="tile">
        <label for="entry-${name}">${label}</label>
        ${input}
        <p class="entry__error" id="entry-${name}-error"></p>
    </div>`;
}

function fishingInput(name, label, type = 'text', attributes = '') {
    return fishingField(name, label,
        `<input id="entry-${name}" name="${name}" type="${type}" aria-describedby="entry-${name}-error" ${attributes}>`);
}

function mountFishingForm(container, { fishing = null, onSaved, onCancel, cancelHref = 'fishings.html' }) {
    container.innerHTML = `<form class="entry" novalidate>
        <div class="form-grid form-grid--2">
            ${fishingInput('date', 'Дата', 'date', 'required')}
            ${fishingInput('time', 'Время', 'time')}
        </div>
        ${fishingInput('place', 'Место', 'text', 'placeholder="Озеро Вуокса, северный берег" required')}
        <fieldset class="weather">
            <legend>Погода</legend>
            <div class="weather__options">
                <input type="radio" id="entry-clear" name="weather" value="clear" aria-describedby="entry-weather-error">
                <label for="entry-clear">Ясно</label>
                <input type="radio" id="entry-cloud" name="weather" value="cloud" aria-describedby="entry-weather-error" checked>
                <label for="entry-cloud">Облачно</label>
                <input type="radio" id="entry-rain" name="weather" value="rain" aria-describedby="entry-weather-error">
                <label for="entry-rain">Дождь</label>
            </div>
            <p class="entry__error" id="entry-weather-error"></p>
        </fieldset>
        <details class="entry__conditions">
            <summary class="btn btn--ghost">Дополнительные условия</summary>
            <div class="form-grid form-grid--4">
                ${fishingInput('air', 'Воздух, °C', 'number', 'step="any"')}
                ${fishingInput('water', 'Вода, °C', 'number', 'step="any"')}
                ${fishingInput('wind', 'Ветер, м/с', 'number', 'step="any"')}
                ${fishingInput('pressure', 'Давление, мм рт. ст.', 'number', 'step="any"')}
            </div>
            <div class="form-grid form-grid--2">
                ${fishingField('windDirection', 'Направление ветра', `<select id="entry-windDirection"
                    name="windDirection" aria-describedby="entry-windDirection-error">
                    <option value="">Выбери направление</option>
                    <option value="north">Север</option><option value="northeast">Северо-восток</option>
                    <option value="east">Восток</option><option value="southeast">Юго-восток</option>
                    <option value="south">Юг</option><option value="southwest">Юго-запад</option>
                    <option value="west">Запад</option><option value="northwest">Северо-запад</option>
                </select>`)}
                ${fishingInput('weatherText', 'Описание погоды')}
            </div>
        </details>
        <div class="form-grid form-grid--2">
            ${fishingInput('lure', 'Приманка', 'text', 'placeholder="Воблер 90 мм"')}
            ${fishingInput('catch', 'Улов', 'text', 'placeholder="Щука · 2 шт · 3,4 кг"')}
        </div>
        ${fishingField('notes', 'Заметки', `<textarea id="entry-notes" name="notes" rows="3"
            aria-describedby="entry-notes-error"></textarea>`)}
        <p class="entry__error" role="alert" data-entry-error></p>
        <div class="entry__actions">
            <a class="btn btn--ghost" data-entry-cancel>Отмена</a>
            <button type="submit" class="btn">${fishing ? 'Сохранить изменения' : 'Сохранить запись'}</button>
        </div>
    </form>`;

    const form = container.querySelector('form');
    const formError = form.querySelector('[data-entry-error]');
    const inputFields = [...form.querySelectorAll('[aria-describedby]')];
    const submit = form.querySelector('button[type="submit"]');
    const cancel = form.querySelector('[data-entry-cancel]');
    cancel.href = cancelHref;

    if (fishing) {
        for (const name of new Set(inputFields.map((input) => input.name))) {
            form.elements.namedItem(name).value = fishing[name] ?? '';
        }
    }

    cancel.addEventListener('click', (event) => {
        if (submit.disabled || onCancel) {
            event.preventDefault();
        }
        if (!submit.disabled && onCancel) {
            onCancel();
        }
    });

    form.addEventListener('input', (event) => {
        formError.textContent = '';
        for (const input of inputFields.filter((input) => input.name === event.target.name)) {
            showFieldError(input, '');
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (submit.disabled) return;

        formError.textContent = '';
        for (const input of inputFields) showFieldError(input, '');

        const data = Object.fromEntries(new FormData(form));
        for (const name of fishingNumberFields) {
            const input = form.elements.namedItem(name);
            if (!input.validity.badInput) {
                data[name] = input.value === '' ? null : input.valueAsNumber;
            }
        }
        if (fishing) {
            for (const [name, value] of Object.entries(data)) {
                if (value === (fishing[name] ?? (fishingNumberFields.includes(name) ? null : ''))) delete data[name];
            }
            if (Object.keys(data).length === 0) {
                onSaved(fishing);
                return;
            }
        } else {
            for (const [name, value] of Object.entries(data)) {
                const optionalText = !['place', 'date', 'weather'].includes(name) && !fishingNumberFields.includes(name);
                if (value === null || (optionalText && value === '')) delete data[name];
            }
        }

        submit.disabled = true;
        form.setAttribute('aria-busy', 'true');
        try {
            const saved = fishing ? await updateFishing(fishing.id, data) : await createFishing(data);
            onSaved(saved);
        } catch (error) {
            formError.textContent = error.status ? error.message : 'Не удалось сохранить рыбалку. Проверь подключение и попробуй ещё раз.';
            let firstInvalid = null;
            for (const input of inputFields) {
                const message = error.fields?.[input.name];
                if (message) {
                    const details = input.closest('details');
                    if (details) details.open = true;
                    showFieldError(input, message);
                    firstInvalid ??= input;
                }
            }
            firstInvalid?.focus();
        } finally {
            submit.disabled = false;
            form.removeAttribute('aria-busy');
        }
    });

    return form;
}
