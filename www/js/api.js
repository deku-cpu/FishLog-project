const API_BASE = '/api';

async function request(path, { method = 'GET', data } = {}) {
    const options = { method };
    if (data !== undefined) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE}/${path}`, options);
    if (response.status === 204) {
        return null;
    }

    if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const error = new Error(payload?.error || `Ошибка HTTP ${response.status}`);
        error.status = response.status;
        error.fields = payload?.fields;
        throw error;
    }

    return response.json();
}

const getFishings = () => request('fishings');
const getFishing = (id) => request(`fishings/${encodeURIComponent(id)}`);
const createFishing = (data) => request('fishings', { method: 'POST', data });
const updateFishing = (id, data) => request(`fishings/${encodeURIComponent(id)}`, { method: 'PATCH', data });
const deleteFishing = (id) => request(`fishings/${encodeURIComponent(id)}`, { method: 'DELETE' });
