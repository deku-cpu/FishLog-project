const express = require('express');
const allFishings = require('../data/fishings.json');
const router = express.Router();

const weatherValues = ['clear', 'cloud', 'rain'];
const optionalTextLimits = { weatherText: 120, notes: 1000, catch: 200, lure: 120 };
const conditionRanges = { air: [-90, 60], water: [-5, 100], wind: [0, 150], pressure: [300, 900] };
const windDirections = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
let nextId = Math.max(0, ...allFishings.map((fishing) => fishing.id)) + 1;

router.param('id', (req, res, next, value) => {
    const id = Number(value);
    if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) {
        return res.status(400).json({ error: 'ID рыбалки должен быть положительным целым числом' });
    }
    req.fishingId = id;
    next();
});

function validateFishing(body, partial = false) {
    const values = {};
    const fields = {};

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        fields.body = 'Тело запроса должно быть JSON-объектом';
        return { values, fields };
    }

    if (!partial || Object.hasOwn(body, 'place')) {
        const place = typeof body.place === 'string' ? body.place.trim() : '';
        if (place.length === 0 || place.length > 120) {
            fields.place = 'Укажи место рыбалки длиной от 1 до 120 символов';
        } else {
            values.place = place;
        }
    }

    if (!partial || Object.hasOwn(body, 'date')) {
        if (typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
            const date = new Date(body.date);
            if (!body.date.startsWith('0000-') && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === body.date) {
                values.date = body.date;
            }
        }
        if (!values.date) {
            fields.date = 'Укажи существующую дату в формате ГГГГ-ММ-ДД';
        }
    }

    if (!partial || Object.hasOwn(body, 'weather')) {
        if (weatherValues.includes(body.weather)) {
            values.weather = body.weather;
        } else {
            fields.weather = 'Выбери clear, cloud или rain';
        }
    }

    for (const [field, limit] of Object.entries(optionalTextLimits)) {
        if (!Object.hasOwn(body, field)) {
            continue;
        }

        const value = body[field];
        if (typeof value !== 'string' || value.trim().length > limit) {
            fields[field] = `Введи текст длиной до ${limit} символов`;
        } else {
            values[field] = value.trim();
        }
    }

    for (const [field, [min, max]] of Object.entries(conditionRanges)) {
        if (!Object.hasOwn(body, field)) {
            continue;
        }
        const value = body[field];
        if (value === null || (Number.isFinite(value) && value >= min && value <= max)) {
            values[field] = value;
        } else {
            fields[field] = `Введи число от ${min} до ${max}`;
        }
    }

    if (Object.hasOwn(body, 'time')) {
        if (typeof body.time === 'string' && /^(?:|(?:[01]\d|2[0-3]):[0-5]\d)$/.test(body.time)) {
            values.time = body.time;
        } else {
            fields.time = 'Укажи время в формате ЧЧ:ММ';
        }
    }

    if (Object.hasOwn(body, 'windDirection')) {
        if (body.windDirection === '' || windDirections.includes(body.windDirection)) {
            values.windDirection = body.windDirection;
        } else {
            fields.windDirection = 'Выбери направление ветра из списка';
        }
    }

    if (partial && Object.keys(values).length === 0 && Object.keys(fields).length === 0) {
        fields.body = 'Укажи хотя бы одно поле рыбалки для изменения';
    }

    return { values, fields };
}

router.get('/', (req, res) => {
    const weather = req.query.weather;
    if (weather !== undefined && !weatherValues.includes(weather)) {
        return res.status(400).json({ error: 'Параметр weather принимает clear, cloud или rain' });
    }

    const items = weather === undefined ? allFishings : allFishings.filter((fishing) => fishing.weather === weather);
    res.json(items);
});

router.get('/:id', (req, res) => {
    const fishing = allFishings.find((item) => item.id === req.fishingId);

    if (!fishing) {
        return res.status(404).json({ error: 'Рыбалка не найдена' });
    }

    res.json(fishing);
});

router.post('/', (req, res) => {
    const { values, fields } = validateFishing(req.body ?? {});

    if (Object.keys(fields).length > 0) {
        return res.status(400).json({ error: 'Ошибка валидации', fields });
    }

    const fishing = {
        id: nextId++,
        weatherText: '',
        notes: '',
        catch: 'Без улова',
        ...values,
    };

    allFishings.push(fishing);
    res.status(201).json(fishing);
});

router.patch('/:id', (req, res) => {
    const fishing = allFishings.find((item) => item.id === req.fishingId);

    if (!fishing) {
        return res.status(404).json({ error: 'Рыбалка не найдена' });
    }

    const { values, fields } = validateFishing(req.body ?? {}, true);

    if (Object.keys(fields).length > 0) {
        return res.status(400).json({ error: 'Ошибка валидации', fields });
    }

    Object.assign(fishing, values);
    res.json(fishing);
});

router.delete('/:id', (req, res) => {
    const index = allFishings.findIndex((item) => item.id === req.fishingId);

    if (index === -1) {
        return res.status(404).json({ error: 'Рыбалка не найдена' });
    }

    allFishings.splice(index, 1);
    res.status(204).end();
});

module.exports = router;
