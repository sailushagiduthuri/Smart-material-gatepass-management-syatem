const pool = require('./config/database');
const bcrypt = require('bcrypt');

(async () => {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    const users = ['osexec', 'sectionhead', 'security'];
    for (const username of users) {
      const [result] = await pool.execute('UPDATE users SET password_hash = ? WHERE username = ?', [hash, username]);
      console.log('Updated', username, 'affectedRows=', result.affectedRows);
    }
    const [rows] = await pool.execute('SELECT id, username, password_hash FROM users WHERE username IN (?, ?, ?)', users);
    console.log(JSON.stringify(rows, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
