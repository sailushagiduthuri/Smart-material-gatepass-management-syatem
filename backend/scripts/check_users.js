const pool = require('../config/database');

async function checkUsers() {
  try {
    const [rows] = await pool.query('SELECT id, username, email, full_name, is_active FROM users');
    console.log('Current users in DB:', JSON.stringify(rows, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Failed to fetch users:', err);
    process.exit(1);
  }
}

checkUsers();
