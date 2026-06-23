const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const db = require('./config/database');

let server;

async function start() {
  try {
    // Print DB connection debug data before attempting to connect.
    const dbDebug = {
      host: config.db.host,
      user: config.db.user,
      database: config.db.database,
      passwordLoaded: Boolean(config.db.password),
      dbPort: config.db.port,
    };
    logger.info('DB config debug: %o', dbDebug);
    console.log('DB config debug:', dbDebug);

    // Verify DB connection before starting the HTTP server
    await db.testConnection();
    logger.info('✅ MySQL Connected Successfully');
    console.log('✅ MySQL Connected Successfully');

    const PORT = config.app.port;
    server = app.listen(PORT, () => {
      logger.info(`Server started in ${config.app.env} mode on port ${PORT}`);
    });

    server.on('error', (listenErr) => {
      logger.error('Server failed to start: %o', listenErr);
      console.error('Server failed to start:', {
        code: listenErr.code,
        errno: listenErr.errno,
        syscall: listenErr.syscall,
        address: listenErr.address,
        port: listenErr.port,
        message: listenErr.message,
      });
      process.exit(1);
    });
  } catch (err) {
    // Log exact error and exit with failure
    const errDetails = {
      code: err.code,
      errno: err.errno,
      sqlState: err.sqlState,
      message: err.message,
    };
    logger.error('MySQL connection failed: %o', errDetails);
    console.error('MySQL connection failed:', errDetails);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at: %o reason: %o', promise, reason);
  if (server && server.close) server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception: %o', err);
  process.exit(1);
});

start();
