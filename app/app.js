const path = require('path');
const express = require('express');
const fishingsRouter = require('./routes/fishings');
const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.use(logger);
app.use(express.json());

// сайт: файлы из папки www (верстка FishLog)
app.use(express.static(path.join(__dirname, '..', 'www')));

// API
app.get('/api/health', (req, res) => {
    res.json({status: 'ok', time: new Date()});
});

app.get('/', (req, res) => {
    res.redirect('/templates/index.html');
});

app.use('/api/fishings', fishingsRouter);
app.use('/api', notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, (error) => {
    if (error) {
        console.error(`Не удалось запустить сервер на порту ${PORT}: ${error.message}`);
        process.exitCode = 1;
        return;
    }

    console.log(`Сайт и API: http://localhost:${PORT}`);
});
