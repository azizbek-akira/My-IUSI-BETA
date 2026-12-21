require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({ ok: true, app: 'My • IUSI Mini App' });
});

app.listen(PORT, () => {
  console.log(`My • IUSI Mini App server running on http://localhost:${PORT}`);
});
