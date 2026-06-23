const pool = require('../config/database');
const bcrypt = require('bcrypt');

async function resetPasswords() {
  console.log('🔄 Resetting password hashes in the database...');
  try {
    const adminHash = await bcrypt.hash('admin123', 10);
    const vendorHash = await bcrypt.hash('vendor123', 10);

    const userPasswords = [
      { username: 'admin', hash: adminHash },
      { username: 'vendor', hash: vendorHash },
      { username: 'os.executive', hash: adminHash },
      { username: 'section.head', hash: adminHash },
      { username: 'security.officer', hash: adminHash }
    ];

    for (const item of userPasswords) {
      const [result] = await pool.execute(
        'UPDATE users SET password_hash = ? WHERE username = ?',
        [item.hash, item.username]
      );
      console.log(`   Updated user "${item.username}": ${result.affectedRows} row(s) updated.`);
    }

    console.log('🎉 Password hashes updated successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to update password hashes:', err);
    process.exit(1);
  }
}

resetPasswords();
