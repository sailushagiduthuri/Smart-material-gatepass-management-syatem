const pool = require('./config/database');

(async () => {
  try {
    const [rows] = await pool.execute('SELECT 1 AS x LIMIT ? OFFSET ?', [1, 0]);
    console.log('ROWS', rows);
  } catch (err) {
    console.error('ERROR', err.stack || err);
  } finally {
    await pool.end();
  }
})();
