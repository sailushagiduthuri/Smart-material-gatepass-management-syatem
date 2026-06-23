const pool = require('../config/database');

async function seed() {
  console.log('Seeding dashboard data...');
  try {
    const statuses = ['pending', 'recommended', 'approved', 'rejected', 'security_verified', 'completed'];
    const now = new Date();
    
    // Using Vendor ID = 1, Created By = 1 (Admin)
    const vendorId = 1;
    const createdBy = 1;

    for (let i = 0; i < 60; i++) {
      const daysAgo = Math.floor(Math.random() * 180); // within last 6 months
      const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      // Outward
      await pool.query(`
        INSERT INTO outward_requests 
        (vendor_id, created_by, material_name, material_code, quantity, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [vendorId, createdBy, `Outward Material ${i}`, `OUT-M-${i}`, Math.floor(Math.random() * 100) + 1, status, date]);

      // Inward
      await pool.query(`
        INSERT INTO inward_requests 
        (vendor_id, created_by, material_name, quantity, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [vendorId, createdBy, `Inward Material ${i}`, Math.floor(Math.random() * 100) + 1, status, date]);
    }

    console.log('Successfully seeded 60 outward and 60 inward requests across the last 6 months.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
