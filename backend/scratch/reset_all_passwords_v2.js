const pool = require('../config/database');
const bcrypt = require('bcrypt');

async function run() {
  console.log('🔄 Setting all passwords to standard hashes...');
  try {
    const adminHash = await bcrypt.hash('admin123', 10);
    const vendorHash = await bcrypt.hash('vendor123', 10);
    const securityHash = await bcrypt.hash('Security123', 10);

    const resets = [
      { username: 'admin', hash: adminHash },
      { username: 'osexec', hash: adminHash },
      { username: 'sectionhead', hash: adminHash },
      { username: 'security', hash: adminHash },
      { username: 'vendor1', hash: vendorHash },
      { username: 'osexec1', hash: adminHash },
      { username: 'sectionhead1', hash: adminHash },
      { username: 'security1', hash: securityHash }
    ];

    for (const item of resets) {
      const [res] = await pool.query(
        'UPDATE users SET password_hash = ?, is_active = 1 WHERE username = ?',
        [item.hash, item.username]
      );
      console.log(`   Updated ${item.username}: ${res.affectedRows} row(s) updated.`);
    }

    console.log('🎉 Reset passwords successfully.');
  } catch (err) {
    console.error('Error resetting passwords:', err);
  }
  process.exit(0);
}

run();
