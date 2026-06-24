const pool = require('../config/database');

const getAllSuppliers = async () => {
  const result = await pool.query('SELECT * FROM suppliers ORDER BY name ASC');
  return result.rows;
};

const getActiveSuppliers = async () => {
  const result = await pool.query("SELECT * FROM suppliers WHERE status = 'active' ORDER BY name ASC");
  return result.rows;
};

const getSupplierById = async (id) => {
  const result = await pool.query('SELECT * FROM suppliers WHERE id = $1', [id]);
  const rows = result.rows;
  return rows[0];
};

const createSupplier = async (data) => {
  const { name, contactPerson, phone, address, status = 'active' } = data;
  const result = await pool.query(
    'INSERT INTO suppliers (name, contact_person, phone, address, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [name, contactPerson || null, phone || null, address || null, status]
  );
  return result.rows[0].id;
};

const updateSupplier = async (id, data) => {
  const { name, contactPerson, phone, address, status } = data;
  const result = await pool.query(
    'UPDATE suppliers SET name = $1, contact_person = $2, phone = $3, address = $4, status = $5 WHERE id = $6',
    [name, contactPerson || null, phone || null, address || null, status, id]
  );
  return result.rowCount;
};

module.exports = {
  getAllSuppliers,
  getActiveSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier
};
