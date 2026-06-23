const pool = require('../config/database');

async function test() {
  try {
    const status = 'failed';
    const limitNum = 10;
    const offsetNum = 0;
    let sql = 'SELECT * FROM email_logs WHERE 1=1';
    const params = [];
    
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    sql += ' ORDER BY created_at DESC LIMIT ' + limitNum + ' OFFSET ' + offsetNum;
    
    console.log('SQL:', sql);
    console.log('Params:', params);
    
    const [rows] = await pool.query(sql, params);
    console.log('Query success! Rows count:', rows.length);
    process.exit(0);
  } catch (err) {
    console.error('Query failed with error:', err);
    process.exit(1);
  }
}

test();
