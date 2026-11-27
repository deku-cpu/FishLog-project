const counterEl = document.querySelector('#counter');


const viewToggle = document.querySelector('#view-toggle');
const journal = document.querySelector('.cards');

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

const fishings = [
    {
        id: 1,
        place: 'Озеро Вуокса',
        date: '2026-10-03',
        weather: 'cloud',
        weatherText: '+9° · ветер 3 м/с',
        notes: 'Воблер на рассвете',
        catch: 'Щука 2 шт · 3,4 кг',
    },
    {
        id: 2,
        place: 'Река Кымийоки',
        date: '2026-10-11',
        weather: 'clear',
        weatherText: '+12° · ясно',
        notes: 'Микроджиг у моста',
        catch: 'Окунь 7 шт · 1,2 кг',
    },
    {
        id: 3,
        place: 'Залив у Порвоо',
        date: '2026-09-27',
        weather: 'rain',
        weatherText: '+7° · дождь',
        notes: 'Резкий перепад давления',
        catch: 'Без улова',
    },
    {
        id: 4,
        place: 'Озеро Шарташ',
        date: '2026-09-12',
        weather: 'clear',
        weatherText: '+16° · ясно',
        notes: 'Ловил на поплавок у камышей',
        catch: 'Карась 3 шт · 0,9 кг',
    },
    {
        id: 5,
        place: 'Река Чусовая',
        date: '2026-09-19',
        weather: 'clear',
        weatherText: '+12° · облачно',
        notes: 'Голавль взял на воблер у переката',
        catch: 'Голавль 1 шт · 0,6 кг',
    },
    {
        id: 6,
        place: 'Река Исеть',
        date: '2026-10-04',
        weather: 'rain',
        weatherText: '+8° · мелкий дождь',
        notes: 'Клевало на опарыша у самого берега',
        catch: 'Плотва 5 шт · 0,7 кг',
    },
    {
        id: 7,
        place: 'Волга у Конаково',
        date: '2026-10-10',
        weather: 'cloud',
        weatherText: '+10° · ветер 4 м/с',
        notes: 'Судак клюнул на джиг ближе к вечеру',
        catch: 'Судак 1 шт · 1,4 кг',
    },
    {
        id: 8,
        place: 'Ладожское озеро, Приозерск',
        date: '2026-10-18',
        weather: 'clear',
        weatherText: '+7° · ясно',
        notes: 'Менял блёсны, за два часа ни одной поклёвки',
        catch: 'Без улова',
    },
];

const monthNames = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сент', 'окт', 'ноя', 'дек'];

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

    const cardTemplates = items.map((fishing) => {
        const monthIndex = Number(fishing.date.slice(5, 7)) - 1;
        let weatherMarkup = '';

        if (fishing.weatherText) {
            weatherMarkup = `
                <p class="card__weather">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        ${weatherIcons[fishing.weather] ?? ''}
                    </svg>
                    <span>${escapeHtml(fishing.weatherText)}</span>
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
                        <a href="fishing.html">${escapeHtml(fishing.place)}</a>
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

    journal.innerHTML = cardTemplates.join('');
}

function applyFilters(month) {
    const filteredFishings = fishings.filter((fishing) => {
        return month === 'all' || fishing.date.slice(5, 7) === month;
    });

    filteredFishings.sort((first, second) => first.date.localeCompare(second.date));
    renderList(filteredFishings);
}

applyFilters('all');

const monthLinks = document.querySelectorAll('.filters .chip');

for (const link of monthLinks) {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        const month = link.dataset.month;

        const previousLink = document.querySelector('.filters .chip--active');
        previousLink.classList.remove('chip--active');
        previousLink.removeAttribute('aria-current');
        link.classList.add('chip--active');
        link.setAttribute('aria-current', 'true');

        applyFilters(month);
    });
}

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
    deleteDialog.classList.add('delete-dialog--open');
    deleteDialog.showModal();
});

function closeDeleteDialog() {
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

confirmDelete.addEventListener('click', () => {
    const index = fishings.findIndex((fishing) => fishing.id === fishingIdToDelete);
    closeDeleteDialog();
    if (index === -1) return;

    fishings.splice(index, 1);
    const activeFilter = document.querySelector('.filters .chip--active');
    applyFilters(activeFilter.dataset.month);
    activeFilter.focus();
});
