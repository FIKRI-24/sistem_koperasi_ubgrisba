const { Pool } = require('pg');
const env = require('./env');

const pool = new Pool({
  connectionString: env.database.url,
});

const testConnection = async () => {
  try {
    await pool.query('SELECT 1');

    return { connected: true };
  } catch (error) {
    return {
      connected: false,
      error: error.message,
    };
  }
};

pool.testConnection = testConnection;

module.exports = pool;
