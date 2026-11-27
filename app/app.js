const path = require('path');
const express = require('express');
const fishingsRouter = require('./routes/fishings');

const app = express();

// сайт: файлы из папки www (верстка FishLog)
app.use(express.static(path.join(__dirname, '..', 'www')));

// API
app.get('/api/health', (req, res) => {
    res.json({status: 'ok', time: new Date()});
});

app.get('/', (req, res) => {
    res.redirect('/templates/index.html');
})

app.use('/api/fishings', fishingsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Сайт и API: http://localhost:${PORT}`);
});