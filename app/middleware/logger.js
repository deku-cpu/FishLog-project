module.exports = function logger(req, res, next) {
    const start = performance.now();

    res.once('finish', () => {
        const ms = Math.round(performance.now() - start);
        console.log(`Пришёл запрос ${req.method} ${req.originalUrl} ${ms} мс`);

    })

    next();
};
