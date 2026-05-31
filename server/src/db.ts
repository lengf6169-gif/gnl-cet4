import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Use DATA_DIR env var in production (Render), fallback to local
const dataDir = process.env.DATA_DIR || path.join(__dirname, '..');
const DB_PATH = path.join(dataDir, 'data.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export default db;

