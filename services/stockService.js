const pool = require('../config/database');

// Mendapatkan ringkasan semua stok barang
const getStockSummary = async () => {
  const query = `
    SELECT p.id, p.sku, p.name, p.stock, c.name as category_name
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.status = 'active'
    ORDER BY p.stock ASC, p.name ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

// Mendapatkan barang yang stoknya hampir habis (kurang dari 5)
const getLowStock = async () => {
  const query = `
    SELECT p.id, p.sku, p.name, p.stock
    FROM products p
    WHERE p.status = 'active' AND p.stock < 5 AND p.stock > 0
    ORDER BY p.stock ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

// Mendapatkan barang yang stoknya benar-benar kosong
const getEmptyStock = async () => {
  const query = `
    SELECT p.id, p.sku, p.name, p.stock
    FROM products p
    WHERE p.status = 'active' AND p.stock <= 0
    ORDER BY p.name ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

// Mendapatkan riwayat pergerakan stok untuk sebuah barang
const getStockHistory = async (productId) => {
  const query = `
    SELECT sm.*, u.name as user_name
    FROM stock_movements sm
    JOIN users u ON sm.user_id = u.id
    WHERE sm.product_id = $1
    ORDER BY sm.created_at DESC
  `;
  const result = await pool.query(query, [productId]);
  return result.rows;
};

const getOutgoingStockHistory = async (filters = {}) => {
  const params = [];
  const conditions = ["sm.type = 'out'"];

  if (filters.startDate) {
    conditions.push(`sm.created_at >= $${params.length + 1}`);
    params.push(`${filters.startDate} 00:00:00`);
  }

  if (filters.endDate) {
    conditions.push(`sm.created_at <= $${params.length + 1}`);
    params.push(`${filters.endDate} 23:59:59`);
  }

  if (filters.productId) {
    conditions.push(`sm.product_id = $${params.length + 1}`);
    params.push(filters.productId);
  }

  if (filters.userId) {
    conditions.push(`sm.user_id = $${params.length + 1}`);
    params.push(filters.userId);
  }

  const query = `
    SELECT
      sm.id,
      sm.created_at,
      sm.type,
      sm.quantity,
      sm.reference,
      sm.description,
      p.id AS product_id,
      p.name AS product_name,
      p.sku,
      p.barcode,
      u.id AS user_id,
      u.name AS user_name,
      u.username
    FROM stock_movements sm
    JOIN products p ON p.id = sm.product_id
    JOIN users u ON u.id = sm.user_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY sm.created_at DESC, sm.id DESC
  `;

  const result = await pool.query(query, params);
  return result.rows;
};

// Melakukan koreksi stok
const adjustStock = async (userId, data) => {
  const { productId, type, quantity, description } = data;

  if (!['in', 'out', 'adjustment'].includes(type)) {
    throw new Error('Tipe pergerakan stok tidak valid');
  }

  if (quantity <= 0 && type !== 'adjustment') {
    throw new Error('Kuantitas harus lebih dari 0');
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Pastikan produk ada
    const productResult = await client.query(
      `SELECT id, name, stock FROM products WHERE id = $1 FOR UPDATE`,
      [productId]
    );
    const products = productResult.rows;

    if (products.length === 0) {
      throw new Error('Produk tidak ditemukan');
    }

    const currentStock = products[0].stock;
    let stockDelta = 0;

    if (type === 'in') {
      stockDelta = quantity;
    } else if (type === 'out') {
      stockDelta = -quantity;
      if (currentStock + stockDelta < 0) {
        throw new Error('Stok tidak cukup untuk dikeluarkan');
      }
    } else if (type === 'adjustment') {
      stockDelta = quantity; // quantity bisa positif atau negatif untuk koreksi
    }

    // Update produk
    await client.query(
      `UPDATE products SET stock = stock + $1 WHERE id = $2`,
      [stockDelta, productId]
    );

    // Hitung quantity riwayat (absolut untuk in/out, atau aktual untuk adj)
    const moveQty = type === 'adjustment' ? stockDelta : quantity;

    // Catat pergerakan
    const dateStr = new Date().toISOString().replace(/\D/g, '').substring(0, 14);
    const reference = `ADJ-${dateStr}`; // Nomor referensi manual

    await client.query(
      `INSERT INTO stock_movements (product_id, user_id, type, quantity, reference, description)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [productId, userId, type, moveQty, reference, description || 'Koreksi Manual']
    );

    await client.query('COMMIT');
    return { success: true, newStock: currentStock + stockDelta };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getStockSummary,
  getLowStock,
  getEmptyStock,
  getStockHistory,
  getOutgoingStockHistory,
  adjustStock
};
