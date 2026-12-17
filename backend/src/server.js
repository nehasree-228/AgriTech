import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { connectDB } from '../../database/config/db.js';
import { seedIfEmpty } from '../../database/seed/seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    if (process.env.NODE_ENV !== 'production' || process.env.SEED_ON_EMPTY === 'true') {
      await seedIfEmpty();
    }
    app.listen(PORT, () => {
      console.log(`AgriTech API server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
