const pool = require('../config/database');

async function run() {
  try {
    console.log('Running ALTER TABLE to add attachment_path to security_logs...');
    await pool.query('ALTER TABLE security_logs ADD COLUMN attachment_path VARCHAR(255) DEFAULT NULL');
    console.log('Successfully added attachment_path to security_logs table.');
  } catch (err) {
    if (err.code === 'ER_DUP_COLUMN_NAME') {
      console.log('Column attachment_path already exists in security_logs table.');
    } else {
      console.error('Error adding column:', err);
    }
  }
  process.exit(0);
}

run();
