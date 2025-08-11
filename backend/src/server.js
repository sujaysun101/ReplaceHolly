import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import moviesRouter from './routes/movies.js';
import { ensureStorage } from './utils/storage.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

// Ensure storage exists
await ensureStorage();

// Static assets (serves files under STORAGE_DIR as /assets)
import { STORAGE_DIR } from './utils/storage.js';
app.use('/assets', express.static(STORAGE_DIR));

// Routes
app.use('/api/movies', moviesRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
