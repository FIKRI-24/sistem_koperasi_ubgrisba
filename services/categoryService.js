const pool = require('../config/database');

const mapCategory = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const findAll = async (search = '') => {
  let query = 'SELECT * FROM categories';
  let params = [];

  if (search) {
    query += ' WHERE name ILIKE $1';
    params.push(`%${search}%`);
  }

  query += ' ORDER BY name ASC';

  const result = await pool.query(query, params);
  const rows = result.rows;
  return rows.map(mapCategory);
};

const findById = async (id) => {
  const result = await pool.query('SELECT * FROM categories WHERE id = $1 LIMIT 1', [id]);
  const rows = result.rows;
  return mapCategory(rows[0]);
};

const create = async ({ name, description, status }) => {
  const result = await pool.query(
    'INSERT INTO categories (name, description, status) VALUES ($1, $2, $3) RETURNING id',
    [name, description, status]
  );
  return findById(result.rows[0].id);
};

const update = async (id, { name, description, status }) => {
  await pool.query(
    'UPDATE categories SET name = $1, description = $2, status = $3 WHERE id = $4',
    [name, description, status, id]
  );
  return findById(id);
};

const remove = async (id) => {
  // Soft delete by setting status to inactive
  await pool.query('UPDATE categories SET status = $1 WHERE id = $2', ['inactive', id]);
  return true;
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
