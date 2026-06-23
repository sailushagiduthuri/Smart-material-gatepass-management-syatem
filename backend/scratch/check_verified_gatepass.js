const pool = require('../config/database');

async function run() {
  try {
    const [rows] = await pool.query(`
      SELECT sl.*, gp.gatepass_number 
      FROM security_logs sl 
      JOIN gatepasses gp ON sl.gatepass_id = gp.id 
      WHERE gp.gatepass_number = 'GP-OUT-20260620-00022'
    `);
    console.log('Security logs for GP-OUT-20260620-00022:', JSON.stringify(rows, null, 2));
  } catch (err) {
    console.error('Error:', err);
  }
  process.exit(0);
}

run();
