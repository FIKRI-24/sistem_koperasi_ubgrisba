const pool = require('../config/database');

const mapProduct = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    categoryId: row.category_id,
    barcode: row.barcode,
    sku: row.sku,
    name: row.name,
    description: row.description,
    purchasePrice: parseFloat(row.purchase_price),
    sellingPrice: parseFloat(row.selling_price),
    stock: row.stock,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    category: row.category_name ? {
      id: row.category_id,
      name: row.category_name
    } : null
  };
};

const findAll = async (search = '', categoryId = null) => {
  let query = `
    SELECT p.*, c.name as category_name 
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  let params = [];

  if (search) {
    query += ` AND (p.name ILIKE $${params.length + 1} OR p.sku ILIKE $${params.length + 2} OR p.barcode ILIKE $${params.length + 3})`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (categoryId) {
    query += ` AND p.category_id = $${params.length + 1}`;
    params.push(categoryId);
  }

  query += ' ORDER BY p.name ASC';

  const result = await pool.query(query, params);
  const rows = result.rows;
  return rows.map(mapProduct);
};

const findById = async (id) => {
  const query = `
    SELECT p.*, c.name as category_name 
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.id = $1 LIMIT 1
  `;
  const result = await pool.query(query, [id]);
  const rows = result.rows;
  return mapProduct(rows[0]);
};

const findByBarcode = async (barcode) => {
  const query = `
    SELECT p.*, c.name as category_name 
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE (p.barcode = $1 OR p.sku = $2) AND p.status = 'active' LIMIT 1
  `;
  const result = await pool.query(query, [barcode, barcode]);
  const rows = result.rows;
  return mapProduct(rows[0]);
};

const checkDuplicate = async (sku, barcode, excludeId = null) => {
  let query = 'SELECT id, sku, barcode FROM products WHERE (sku = $1';
  let params = [sku];
  
  if (barcode) {
    query += ` OR barcode = $${params.length + 1}`;
    params.push(barcode);
  }
  
  query += ')';

  if (excludeId) {
    query += ` AND id != $${params.length + 1}`;
    params.push(excludeId);
  }

  const result = await pool.query(query, params);
  const rows = result.rows;
  
  if (rows.length > 0) {
    const duplicate = rows[0];
    if (duplicate.sku === sku) {
      throw new Error(`SKU ${sku} sudah digunakan oleh produk lain`);
    }
    if (barcode && duplicate.barcode === barcode) {
      throw new Error(`Barcode ${barcode} sudah digunakan oleh produk lain`);
    }
  }
};

const create = async (data) => {
  await checkDuplicate(data.sku, data.barcode);

  const result = await pool.query(
    `INSERT INTO products 
      (category_id, barcode, sku, name, description, purchase_price, selling_price, stock, status) 
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING id`,
    [
      data.categoryId, 
      data.barcode, 
      data.sku, 
      data.name, 
      data.description, 
      data.purchasePrice, 
      data.sellingPrice, 
      data.stock, 
      data.status
    ]
  );
  return findById(result.rows[0].id);
};

const update = async (id, data) => {
  await checkDuplicate(data.sku, data.barcode, id);

  await pool.query(
    `UPDATE products SET 
      category_id = $1, barcode = $2, sku = $3, name = $4, description = $5, 
      purchase_price = $6, selling_price = $7, stock = $8, status = $9 
    WHERE id = $10`,
    [
      data.categoryId, 
      data.barcode, 
      data.sku, 
      data.name, 
      data.description, 
      data.purchasePrice, 
      data.sellingPrice, 
      data.stock, 
      data.status,
      id
    ]
  );
  return findById(id);
};

const remove = async (id) => {
  // Soft delete
  await pool.query('UPDATE products SET status = $1 WHERE id = $2', ['inactive', id]);
  return true;
};

module.exports = {
  findAll,
  findById,
  findByBarcode,
  create,
  update,
  remove,
};
