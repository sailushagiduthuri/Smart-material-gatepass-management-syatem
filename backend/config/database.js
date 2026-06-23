const mysql = require('mysql2/promise');
const config = require('./index');

const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Attach a small helper to verify the connection on startup.
pool.testConnection = async function testConnection() {
  // Run a simple query to verify connectivity and credentials.
  const [rows] = await pool.query('SELECT 1 AS status');
  return rows;
};

module.exports = pool;
