const pool = require('../config/database');

async function runAlterations() {
  console.log('⚡ Running database schema alterations...');
  try {
    // 1. Check/Add columns to users table
    const [columns] = await pool.query('SHOW COLUMNS FROM users');
    const columnNames = columns.map(col => col.Field);

    if (!columnNames.includes('department')) {
      console.log('   Adding "department" column to users table...');
      await pool.query('ALTER TABLE users ADD COLUMN department VARCHAR(100) DEFAULT NULL');
    } else {
      console.log('   "department" column already exists.');
    }

    if (!columnNames.includes('two_factor_enabled')) {
      console.log('   Adding "two_factor_enabled" column to users table...');
      await pool.query('ALTER TABLE users ADD COLUMN two_factor_enabled TINYINT(1) DEFAULT 0');
    } else {
      console.log('   "two_factor_enabled" column already exists.');
    }

    // 2. Create user_settings table
    console.log('   Creating "user_settings" table if it doesn\'t exist...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_settings (
        user_id INT UNSIGNED PRIMARY KEY,
        start_page VARCHAR(50) DEFAULT 'dashboard',
        notification_preference VARCHAR(50) DEFAULT 'all',
        auto_refresh TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    console.log('🎉 Database alterations completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Database alterations failed:', err);
    process.exit(1);
  }
}

runAlterations();
