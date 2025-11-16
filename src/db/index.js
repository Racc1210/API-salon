const sql = require('mssql');
const config = require('../config');
const logger = require('../config/logger');

let pool = null;

const getPool = async () => {
  if (!pool) {
    try {
      pool = await sql.connect(config.database);
      logger.info('Database connection established successfully');
      
      pool.on('error', err => {
        logger.error('Database pool error:', err);
        pool = null;
      });
    } catch (err) {
      logger.error('Database connection failed:', err);
      throw err;
    }
  }
  return pool;
};

const query = async (queryText, params = {}) => {
  try {
    const pool = await getPool();
    const request = pool.request();
    
    // Add parameters to request
    Object.keys(params).forEach(key => {
      request.input(key, params[key]);
    });
    
    const result = await request.query(queryText);
    return result;
  } catch (err) {
    logger.error('Database query error:', err);
    throw err;
  }
};

const closePool = async () => {
  if (pool) {
    await pool.close();
    pool = null;
    logger.info('Database connection closed');
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await closePool();
  process.exit(0);
});

module.exports = {
  getPool,
  query,
  closePool,
  sql
};
