import db from './db.js';
db.prepare('UPDATE user_settings SET start_date = ? WHERE id = 1').run('2026-05-30');
const s = db.prepare('SELECT start_date FROM user_settings WHERE id = 1').get() as any;
console.log('✅ start_date updated to:', s.start_date);
