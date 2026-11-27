const express = require('express');
const allFishings = require('../data/fishings.json');
const router = express.Router();

router.get('/', (req, res) => {
    const weather = req.query.weather;
    let items = allFishings;

    if (weather) {
        items = allFishings.filter((fishing) => fishing.weather === weather);
    }

    res.json(items);
});

router.get('/:id', (req, res) => {
    const id = Number(req.params.id);
    const fishing = allFishings.find((item) => item.id === id);

    if (!fishing) {
        return res.status(404).json({ error: 'Рыбалка не найдена' });
    }

    res.json(fishing);
});

module.exports = router;
