const pool = require('../config/database');
const bcrypt = require('bcrypt');

async function reactivateAndReset() {
  console.log('🔄 Reactivating users and resetting password hashes...');
  try {
    const adminHash = await bcrypt.hash('admin123', 10);
    const vendorHash = await bcrypt.hash('vendor123', 10);

    const usersToReset = [
      { username: 'admin', hash: adminHash, isActive: 1 },
      { username: 'osexec', hash: adminHash, isActive: 1 },
      { username: 'sectionhead', hash: adminHash, isActive: 1 },
      { username: 'security', hash: adminHash, isActive: 1 },
      { username: 'vendor1', hash: vendorHash, isActive: 1 }
    ];

    for (const item of usersToReset) {
      const [result] = await pool.execute(
        'UPDATE users SET password_hash = ?, is_active = ? WHERE username = ?',
        [item.hash, item.isActive, item.username]
      );
      console.log(`   Updated user "${item.username}": ${result.affectedRows} row(s) updated.`);
    }

    console.log('🎉 Reactivation and password resets completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Reactivation and password resets failed:', err);
    process.exit(1);
  }
}

reactivateAndReset();
