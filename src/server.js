import express from 'express';
import cors from 'cors';
import { router as itemsRouter } from './routes/items.js';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
app.use(cors());
app.use(express.json());

// Servir frontend estático
const __dirname = fileURLToPath(new URL('.', import.meta.url));
app.use(express.static(resolve(__dirname, '../public')));

// Rutas API
app.use('/api/items', itemsRouter);

// Healthcheck
app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
