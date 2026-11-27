const fishingStatus = document.querySelector('#fishing-status');
const fishingDetail = document.querySelector('#fishing-detail');
const fishingDelete = document.querySelector('#fishing-delete');
const fishingDeleteError = document.querySelector('#fishing-delete-error');
const fishingDetailId = new URLSearchParams(location.search).get('id');
const fishingWeather = { clear: 'Ясно', cloud: 'Облачно', rain: 'Дождь' };
const fishingWindDirections = {
    north: 'Север', northeast: 'Северо-восток', east: 'Восток', southeast: 'Юго-восток',
    south: 'Юг', southwest: 'Юго-запад', west: 'Запад', northwest: 'Северо-запад',
};

function showFishing(fishing) {
    document.title = `${fishing.place} — FishLog`;
    document.querySelector('#fishing-place').textContent = fishing.place;
    document.querySelector('#fishing-weather-summary').textContent = fishing.weatherText || fishingWeather[fishing.weather];

    const date = document.querySelector('#fishing-date');
    const [year, , day] = fishing.date.split('-');
    const month = new Intl.DateTimeFormat('ru', { month: 'short', timeZone: 'UTC' })
        .format(new Date(fishing.date)).replace('.', '');
    date.dateTime = fishing.date;
    date.querySelector('.fishing-hero__day').textContent = Number(day);
    date.querySelector('.fishing-hero__month').textContent = month.toUpperCase();
    date.querySelector('.fishing-hero__year').textContent = year;

    const conditions = [
        ['Время', fishing.time, '🕒'],
        ['Воздух', fishing.air == null ? '' : `${fishing.air} °C`, '🌡️'],
        ['Вода', fishing.water == null ? '' : `${fishing.water} °C`, '🌊'],
        ['Ветер', fishing.wind == null ? '' : `${fishing.wind} м/с`, '💨'],
        ['Давление', fishing.pressure == null ? '' : `${fishing.pressure} мм рт. ст.`, '⏲️'],
        ['Направление ветра', fishingWindDirections[fishing.windDirection], '🧭'],
        ['Приманка', fishing.lure, '🎣'],
    ];
    const conditionList = document.querySelector('#fishing-condition-list');
    for (const [label, value, icon] of conditions) {
        if (!value) continue;
        const card = document.createElement('article');
        const labelEl = document.createElement('span');
        const valueEl = document.createElement('span');
        const iconEl = document.createElement('span');
        card.className = 'condition';
        labelEl.className = 'condition__label';
        valueEl.className = 'condition__value';
        iconEl.className = 'condition__icon';
        iconEl.setAttribute('aria-hidden', 'true');
        labelEl.textContent = label;
        valueEl.textContent = value;
        iconEl.textContent = icon;
        card.append(labelEl, valueEl, iconEl);
        conditionList.append(card);
    }
    document.querySelector('#fishing-conditions').hidden = !conditionList.childElementCount;
    document.querySelector('#fishing-catch').textContent = fishing.catch || 'Без улова';
    document.querySelector('#fishing-notes').textContent = fishing.notes;
    document.querySelector('#fishing-notes-section').hidden = !fishing.notes;
    document.querySelector('#fishing-edit').href = `edit-fishing.html?id=${encodeURIComponent(fishing.id)}`;
    fishingStatus.hidden = true;
    fishingDetail.hidden = false;
}

async function loadFishingDetail() {
    if (!fishingDetailId) {
        fishingStatus.textContent = 'Рыбалка не найдена. Выбери запись в журнале.';
        return;
    }
    try {
        showFishing(await getFishing(fishingDetailId));
    } catch (error) {
        fishingStatus.textContent = error.status === 404 ? 'Рыбалка не найдена' :
            error.status === 400 ? error.message : 'Не удалось загрузить рыбалку';
    }
}

fishingDelete.addEventListener('click', async () => {
    if (fishingDelete.disabled || !window.confirm('Удалить эту запись о рыбалке?')) return;

    fishingDeleteError.textContent = '';
    fishingDelete.disabled = true;
    try {
        await deleteFishing(fishingDetailId);
        location.assign('fishings.html');
    } catch (error) {
        fishingDeleteError.textContent = error.status ? error.message : 'Не удалось удалить рыбалку. Попробуй ещё раз.';
        fishingDelete.disabled = false;
    }
});

loadFishingDetail();
