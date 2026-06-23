const pool = require('./config/database');
const bcrypt = require('bcrypt');

(async () => {
  try {
    const password_hash = await bcrypt.hash('admin123', 10);
    const username = 'vendor1';
    const email = 'vendor1@example.com';
    const vendorId = 1;
    const roleId = 2; // Vendor
    const fullName = 'Vendor One';
    const phone = '9000000002';

    const [existing] = await pool.execute('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing.length) {
      console.log('Vendor user already exists:', existing[0]);
    } else {
      const [result] = await pool.execute(
        'INSERT INTO users (role_id, vendor_id, username, email, password_hash, full_name, phone, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [roleId, vendorId, username, email, password_hash, fullName, phone, 1]
      );
      console.log('Inserted vendor login user with id:', result.insertId);
    }

    const [rows] = await pool.execute('SELECT id, username, email, role_id, is_active FROM users WHERE username = ? OR email = ?', [username, email]);
    console.log('Current vendor login row:', rows);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
