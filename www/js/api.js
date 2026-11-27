async function getFishings() {
    const response = await fetch('/data/fishings.json');

    if (!response.ok) {
        throw new Error(`Не удалось загрузить рыбалки (HTTP ${response.status}).`);
    }

    return response.json();
}
