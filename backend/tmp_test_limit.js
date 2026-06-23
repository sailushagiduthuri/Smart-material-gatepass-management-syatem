const pool = require('./config/database');

(async () => {
  try {
    console.log('TEST EXECUTE');
    try {
      const [rows] = await pool.execute('SELECT 1 AS x LIMIT ? OFFSET ?', [1, 0]);
      console.log('EXECUTE OK', rows);
    } catch (err) {
      console.error('EXECUTE ERR', err.stack || err);
    }
    console.log('TEST QUERY');
    try {
      const [rows] = await pool.query('SELECT 1 AS x LIMIT ? OFFSET ?', [1, 0]);
      console.log('QUERY OK', rows);
    } catch (err) {
      console.error('QUERY ERR', err.stack || err);
    }
  } finally {
    await pool.end();
  }
})();
