const pool = require('../config/database');

const bcryptHash = '$2b$10$KMXXz/USxLqiT19KfGH3YOqmrqbtA9voJU34QY1U2zITOC2XACD92';

(async () => {
  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE username = ? OR email = ?', ['admin', 'admin@bhelhpvp.com']);
    if (rows.length) {
      console.log('Admin user already exists with id:', rows[0].id);
      process.exit(0);
    }

    const [result] = await pool.query(
      'INSERT INTO users (role_id, vendor_id, username, email, password_hash, full_name, phone, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [1, null, 'admin', 'admin@bhelhpvp.com', bcryptHash, 'Default Admin', '011-00000000', 1]
    );

    console.log('Inserted admin user with id:', result.insertId);
    process.exit(0);
  } catch (err) {
    console.error('Error seeding admin:', err.message || err);
    process.exit(1);
  }
})();
