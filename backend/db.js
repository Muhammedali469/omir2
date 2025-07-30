const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'omirdb',
  password: '172839',
  port: 5432,
});

module.exports = pool;
