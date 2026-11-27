function notFound(req, res) {
    res.status(404).json({ error: 'Маршрут не найден' });
}

function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Некорректный JSON' });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Слишком большое тело запроса' });
    }

    console.error(error.stack ?? error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}

module.exports = { notFound, errorHandler };
