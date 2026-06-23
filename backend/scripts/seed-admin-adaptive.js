const pool = require('../config/database');

const bcryptHash = '$2b$10$KMXXz/USxLqiT19KfGH3YOqmrqbtA9voJU34QY1U2zITOC2XACD92';
const email = 'admin@bhelhpvp.com';

(async () => {
  try {
    // Check columns
    const [cols] = await pool.query("DESCRIBE users");
    const columnNames = cols.map((c) => c.Field);

    // Check existing by email
    const [existing] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) {
      console.log('Admin user already exists with email:', email);
      process.exit(0);
    }

    // Build insert based on available columns
    const insertCols = [];
    const insertVals = [];

    if (columnNames.includes('role_id')) {
      insertCols.push('role_id');
      insertVals.push(1);
    }
    if (columnNames.includes('vendor_id')) {
      insertCols.push('vendor_id');
      insertVals.push(null);
    }
    if (columnNames.includes('username')) {
      insertCols.push('username');
      insertVals.push('admin');
    }
    if (columnNames.includes('full_name')) {
      insertCols.push('full_name');
      insertVals.push('Default Admin');
    }
    if (columnNames.includes('email')) {
      insertCols.push('email');
      insertVals.push(email);
    }
    // password column might be named 'password' or 'password_hash'
    if (columnNames.includes('password')) {
      insertCols.push('password');
      insertVals.push(bcryptHash);
    } else if (columnNames.includes('password_hash')) {
      insertCols.push('password_hash');
      insertVals.push(bcryptHash);
    }
    if (columnNames.includes('phone')) {
      insertCols.push('phone');
      insertVals.push('011-00000000');
    }
    if (columnNames.includes('is_active')) {
      insertCols.push('is_active');
      insertVals.push(1);
    }

    if (!insertCols.length) {
      throw new Error('No suitable columns found to insert admin user');
    }

    const placeholders = insertCols.map(() => '?').join(', ');
    const sql = `INSERT INTO users (${insertCols.join(', ')}) VALUES (${placeholders})`;
    const [result] = await pool.query(sql, insertVals);

    console.log('Inserted admin user, result:', result.insertId || result.affectedRows || result);
    process.exit(0);
  } catch (err) {
    console.error('Error seeding admin adaptive:', err.message || err);
    process.exit(1);
  }
})();
