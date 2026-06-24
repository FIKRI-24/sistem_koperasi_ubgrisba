const pool = require('../config/database');

const roleSelect = `
  SELECT id, name, description, created_at, updated_at
  FROM roles
`;

const createIfNotExists = async ({ name, description }) => {
  await pool.query(
    `
      INSERT INTO roles (name, description)
      VALUES ($1, $2)
      ON CONFLICT (name) DO UPDATE SET
        description = EXCLUDED.description,
        updated_at = CURRENT_TIMESTAMP
    `,
    [name, description],
  );

  return findByName(name);
};

const findByName = async (name) => {
  const result = await pool.query(`${roleSelect} WHERE name = $1 LIMIT 1`, [name]);
  const rows = result.rows;
  return rows[0] || null;
};

module.exports = {
  createIfNotExists,
  findByName,
};
