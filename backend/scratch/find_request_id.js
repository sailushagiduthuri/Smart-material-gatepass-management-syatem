const pool = require('../config/database');

async function run() {
  try {
    const [rows] = await pool.query('SELECT * FROM gatepasses WHERE id = 17');
    console.log('Gatepass details:', JSON.stringify(rows[0], null, 2));
  } catch (err) {
    console.error('Error:', err);
  }
  process.exit(0);
}

run();
