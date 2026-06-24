const pool = require('../config/database');

const publicUserSelect = `
  SELECT
    users.id,
    users.name,
    users.username,
    users.email,
    users.status,
    users.created_at,
    users.updated_at,
    roles.id AS role_id,
    roles.name AS role_name,
    roles.description AS role_description
  FROM users
  INNER JOIN roles ON roles.id = users.role_id
`;

const userWithPasswordSelect = `
  SELECT
    users.id,
    users.name,
    users.username,
    users.email,
    users.password,
    users.status,
    roles.id AS role_id,
    roles.name AS role_name,
    roles.description AS role_description
  FROM users
  INNER JOIN roles ON roles.id = users.role_id
`;

const mapUser = (row) => {
  if (!row) {
    return null;
  }

  const user = {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    status: row.status,
    role: {
      id: row.role_id,
      name: row.role_name,
      description: row.role_description,
    },
  };

  if (row.password) {
    user.password = row.password;
  }

  return user;
};

const create = async ({ roleId, name, username, email, password, status = 'active' }) => {
  const result = await pool.query(
    `
      INSERT INTO users (role_id, name, username, email, password, status)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `,
    [roleId, name, username, email, password, status],
  );

  return findById(result.rows[0].id);
};

const findById = async (id) => {
  const result = await pool.query(`${publicUserSelect} WHERE users.id = $1 LIMIT 1`, [id]);
  const rows = result.rows;
  return mapUser(rows[0]);
};

const findByUsernameOrEmail = async (username, email = username) => {
  const result = await pool.query(
    `${publicUserSelect} WHERE users.username = $1 OR users.email = $2 LIMIT 1`,
    [username, email],
  );

  const rows = result.rows;
  return mapUser(rows[0]);
};

const findForLogin = async (identifier) => {
  const result = await pool.query(
    `${userWithPasswordSelect} WHERE users.username = $1 OR users.email = $2 LIMIT 1`,
    [identifier, identifier],
  );

  const rows = result.rows;
  return mapUser(rows[0]);
};

module.exports = {
  create,
  findById,
  findByUsernameOrEmail,
  findForLogin,
};
