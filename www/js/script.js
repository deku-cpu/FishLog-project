const counterEl = document.querySelector('#counter');


const viewToggle = document.querySelector('#view-toggle');
const journal = document.querySelector('.cards');

const searchInput = document.querySelector('#fishing-search');
const searchWeather = document.querySelector('#fishing-weather');
const sortSelect = document.querySelector('#fishing-sort');

const statusEl = document.querySelector('#status');
const retryButton = document.querySelector('#retry-load');
const journalNotice = document.querySelector('#journal-notice');
const monthFilters = document.querySelector('.filters ul');

if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
}

searchWeather.addEventListener('change', applyFilters);
sortSelect.addEventListener('change', applyFilters);

if (viewToggle && journal) {
    viewToggle.addEventListener('click', () => {
        journal.classList.toggle('cards--compact');

        if (journal.classList.contains('cards--compact')) {
            viewToggle.textContent = 'Обычный вид';
        } else {
            viewToggle.textContent = 'Компактный вид';
        }
    });
}

let fishings = [];
let loadStatus = 'loading';

const monthNames = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сент', 'окт', 'ноя', 'дек'];
const monthLabels = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const weatherLabels = { clear: 'Ясно', cloud: 'Облачно', rain: 'Дождь' };

const weatherIcons = {
    cloud: '<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 10 1 3.5 3.5 0 0 1 0 7z" />',
    clear: `<circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />`,
    rain: '<path d="M7 14a4 4 0 0 1 0-8 5 5 0 0 1 10 1 3.5 3.5 0 0 1 0 7zM8 18l-1 3M13 18l-1 3M18 18l-1 3" />',
};

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function renderList(items) {
    counterEl.textContent = items.length;

    if (items.length === 0) {
        journal.innerHTML = '<li class="cards__empty">Ничего не найдено</li>';
        return;
    }

    const cardsTemplates = items.map((fishing) => {
        const monthIndex = Number(fishing.date.slice(5, 7)) - 1;
        let weatherMarkup = '';

        const weatherText = fishing.weatherText || weatherLabels[fishing.weather];
        if (weatherText) {
            weatherMarkup = `
                <p class="card__weather">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        ${weatherIcons[fishing.weather] ?? ''}
                    </svg>
                    <span>${escapeHtml(weatherText)}</span>
                </p>
            `;
        }

        return `
            <li class="card" data-id="${escapeHtml(fishing.id)}">
                <time class="card__date" datetime="${escapeHtml(fishing.date)}">
                    <span class="card__day">${Number(fishing.date.slice(-2))}</span>
                    <span class="card__month">${monthNames[monthIndex]}</span>
                </time>
                <div class="card__body">
                    <h2 class="card__title">
                        <a href="fishing.html?id=${encodeURIComponent(fishing.id)}">${escapeHtml(fishing.place)}</a>
                    </h2>
                    ${weatherMarkup}
                    <p class="card__note">${escapeHtml(fishing.notes)}</p>
                    <p class="card__catch">${escapeHtml(fishing.catch)}</p>
                    <button type="button" class="btn btn--ghost btn--small card__delete" aria-haspopup="dialog"
                        aria-label="Удалить рыбалку «${escapeHtml(fishing.place)}»">Удалить</button>
                </div>
            </li>
        `;
    });

    journal.innerHTML = cardsTemplates.join('');
}

function applyFilters() {
    if (loadStatus !== 'ok') {
        return;
    }

    const activeFilter = document.querySelector('.filters .chip--active');
    const month = activeFilter.dataset.month;
    const query = searchInput.value.trim().toLowerCase();
    const selectedWeather = searchWeather.value;
    const sortOrder = sortSelect.value;

    const filteredFishings = fishings.filter((fishing) => {
        const matchesMonth = (month === 'all' || fishing.date.slice(5, 7) === month);
        const matchesPlace = (fishing.place.trim().toLowerCase().includes(query));
        const matchesWeather = (selectedWeather === 'all' || fishing.weather === selectedWeather);

        return matchesMonth && matchesPlace && matchesWeather;
    });

    filteredFishings.sort((first, second) => {
        if (sortOrder === 'date-desc') {
            return second.date.localeCompare(first.date);
        }
        return first.date.localeCompare(second.date);
    });
    renderList(filteredFishings);
}

function setStatus(type, message) {
    statusEl.classList.remove(`status--${loadStatus}`);
    statusEl.classList.add(`status--${type}`);
    loadStatus = type;
    statusEl.textContent = message;
    retryButton.hidden = type !== 'error';
}

retryButton.addEventListener('click', init);

async function init() {
    try {
        setStatus('loading', 'Загрузка…');
        fishings = await getFishings();
        setStatus('ok', '');
        renderMonthFilters();
        applyFilters();
        const created = new URLSearchParams(location.search).get('created');
        const newFishing = fishings.find((fishing) => String(fishing.id) === created);
        if (newFishing) showCreatedFishing(newFishing);
    } catch (err) {
        console.error(err);
        setStatus('error', 'Не удалось загрузить данные о рыбалках');
    }
}

function selectMonth(link) {
    const previousLink = document.querySelector('.filters .chip--active');
    if (previousLink) {
        previousLink.classList.remove('chip--active');
        previousLink.removeAttribute('aria-current');
    }
    link.classList.add('chip--active');
    link.setAttribute('aria-current', 'true');

    const url = new URL(location.href);
    if (link.dataset.month === 'all') url.searchParams.delete('month');
    else url.searchParams.set('month', link.dataset.month);
    history.replaceState(null, '', url);
}

function renderMonthFilters() {
    const selectedMonth = new URLSearchParams(location.search).get('month') || 'all';
    const months = [...new Set(fishings.map((fishing) => fishing.date.slice(5, 7)))].sort();
    monthFilters.replaceChildren();

    for (const month of ['all', ...months]) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const url = new URL(location.href);
        if (month === 'all') url.searchParams.delete('month');
        else url.searchParams.set('month', month);

        link.href = url.href;
        link.className = 'chip';
        link.dataset.month = month;
        link.textContent = month === 'all' ? 'Все' : monthLabels[Number(month) - 1];
        item.append(link);
        monthFilters.append(item);
    }

    const links = [...monthFilters.querySelectorAll('.chip')];
    const selectedLink = links.find((link) => link.dataset.month === selectedMonth);
    selectMonth(selectedLink || links[0]);
}

init();

monthFilters.addEventListener('click', (event) => {
    const link = event.target.closest('.chip');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectMonth(link);
    applyFilters();
});

const menuToggle = document.querySelector('#menu-toggle');
const mainNav = document.querySelector('#main-nav');

menuToggle.addEventListener('click', () => {
    mainNav.classList.toggle('topnav--open');

    const isOpen = mainNav.classList.contains('topnav--open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
});

const deleteDialog = document.querySelector('#delete-dialog');
const deleteDialogRecord = document.querySelector('#delete-dialog-record');
const confirmDelete = document.querySelector('#confirm-delete');
const deleteError = document.querySelector('#delete-error');
let fishingIdToDelete = null;

journal.addEventListener('click', (event) => {
    const deleteButton = event.target.closest('.card__delete');
    if (!deleteButton) return;

    const card = deleteButton.closest('.card');
    const id = Number(card.dataset.id);
    const fishing = fishings.find((item) => item.id === id);
    if (!fishing) return;

    fishingIdToDelete = id;
    const date = fishing.date.split('-').reverse().join('.');
    deleteDialogRecord.textContent = `${fishing.place} · ${date}`;
    deleteError.textContent = '';
    deleteDialog.classList.add('delete-dialog--open');
    deleteDialog.showModal();
});

function closeDeleteDialog() {
    if (confirmDelete.disabled) return;
    deleteDialog.close();
    deleteDialog.classList.remove('delete-dialog--open');
    fishingIdToDelete = null;
}

deleteDialog.addEventListener('click', (event) => {
    if (event.target === deleteDialog || event.target.closest('[data-close-delete-dialog]')) {
        closeDeleteDialog();
    }
});

deleteDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDeleteDialog();
});

confirmDelete.addEventListener('click', async () => {
    const id = fishingIdToDelete;
    if (id === null || confirmDelete.disabled) return;

    deleteError.textContent = '';
    confirmDelete.disabled = true;
    try {
        await deleteFishing(id);
    } catch (error) {
        deleteError.textContent = error.status ? error.message : 'Не удалось удалить рыбалку. Попробуй ещё раз.';
        return;
    } finally {
        confirmDelete.disabled = false;
    }

    closeDeleteDialog();
    fishings = fishings.filter((fishing) => fishing.id !== id);
    journalNotice.textContent = 'Рыбалка удалена';
    renderMonthFilters();
    const activeFilter = document.querySelector('.filters .chip--active');
    applyFilters();
    activeFilter.focus();
});

function showCreatedFishing(fishing) {
    const link = document.createElement('a');
    link.href = `fishing.html?id=${encodeURIComponent(fishing.id)}`;
    link.textContent = 'Открыть запись';
    journalNotice.replaceChildren('Рыбалка добавлена. ', link);
}

const entryDialog = document.querySelector('#entry-dialog');
const createLink = document.querySelector('#create-fishing');
const journalEntry = document.querySelector('#journal-entry');

createLink.addEventListener('click', (event) => {
    if (loadStatus !== 'ok' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const form = mountFishingForm(journalEntry, {
        onCancel: () => entryDialog.close(),
        onSaved(fishing) {
            fishings.push(fishing);
            renderMonthFilters();
            applyFilters();
            showCreatedFishing(fishing);
            entryDialog.close();
        },
    });
    entryDialog.showModal();
    form.elements.namedItem('place').focus();
});

entryDialog.addEventListener('cancel', (event) => {
    if (journalEntry.querySelector('button[type="submit"]:disabled')) event.preventDefault();
});
