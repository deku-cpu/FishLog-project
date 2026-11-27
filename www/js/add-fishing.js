const entryMount = document.querySelector('#entry-mount');
const entryStatus = document.querySelector('#entry-status');
const entryBack = document.querySelector('#entry-back');

async function loadFishingForm() {
    const isEditing = entryMount.dataset.mode === 'edit';
    const id = new URLSearchParams(location.search).get('id');
    let fishing = null;

    if (isEditing) {
        if (!id) {
            entryStatus.textContent = 'Рыбалка не найдена. Выбери запись в журнале.';
            entryBack.hidden = false;
            return;
        }

        entryStatus.textContent = 'Загрузка рыбалки…';
        try {
            fishing = await getFishing(id);
        } catch (error) {
            entryStatus.textContent = error.status === 404 ? 'Рыбалка не найдена' :
                error.status === 400 ? error.message : 'Не удалось загрузить рыбалку';
            entryBack.hidden = false;
            return;
        }
    }

    mountFishingForm(entryMount, {
        fishing,
        cancelHref: isEditing ? `fishing.html?id=${encodeURIComponent(id)}` : 'fishings.html',
        onSaved(saved) {
            const savedId = encodeURIComponent(saved.id);
            location.assign(isEditing ? `fishing.html?id=${savedId}` : `fishings.html?created=${savedId}`);
        },
    });
    entryStatus.textContent = '';
    entryMount.hidden = false;
}

loadFishingForm();
