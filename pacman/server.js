const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3001;
const PUBLIC = path.join(__dirname, 'public');
const CHARACTERS_DIR = path.join(__dirname, 'Pacman_Imagenes');

app.use(express.static(PUBLIC));
app.use('/characters', express.static(CHARACTERS_DIR));

app.get('/', (_req, res) => {
  res.sendFile(path.join(PUBLIC, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`PAC-WORLD → http://localhost:${PORT}`);
});
