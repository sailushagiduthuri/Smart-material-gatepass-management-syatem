const pool = require('./config/database');
const bcrypt = require('bcrypt');

(async () => {
  try {
    const hash = '$2b$10$KMXXz/USxLqiT19KfGH3YOqmrqbtA9voJU34QY1U2zITOC2XACD92';

    const [before] = await pool.execute(
      "SELECT id, username, email, password_hash, role_id FROM users WHERE username = 'admin' OR email = 'admin@bhel.com' OR email = 'admin@bhelhpvp.com' LIMIT 1"
    );
    console.log('BEFORE:', before);

    const [updateResult] = await pool.execute(
      "UPDATE users SET password_hash = ? WHERE username = 'admin' OR email = 'admin@bhel.com' OR email = 'admin@bhelhpvp.com'",
      [hash]
    );
    console.log('UPDATE RESULT:', updateResult);

    const [after] = await pool.execute(
      "SELECT id, username, email, password_hash, role_id FROM users WHERE username = 'admin' OR email = 'admin@bhel.com' OR email = 'admin@bhelhpvp.com' LIMIT 1"
    );
    console.log('AFTER:', after);

    const valid = await bcrypt.compare('admin123', after[0].password_hash);
    console.log('PASSWORD VALID:', valid);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
