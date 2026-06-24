const pool = require('../config/database');

const generateInvoiceNumber = async (connection) => {
  const dateStr = new Date().toISOString().replace(/\D/g, '').substring(0, 8);
  const prefix = `PO-${dateStr}-`; // PO = Purchase Order

  const result = await connection.query(
    `SELECT invoice_number FROM purchases WHERE invoice_number LIKE $1 ORDER BY id DESC LIMIT 1`,
    [`${prefix}%`]
  );
  const rows = result.rows;

  let nextNum = 1;
  if (rows.length > 0) {
    const lastNumStr = rows[0].invoice_number.split('-')[2];
    nextNum = parseInt(lastNumStr, 10) + 1;
  }

  return `${prefix}${nextNum.toString().padStart(4, '0')}`;
};

const createPurchase = async (userId, data) => {
  const { supplierId, cart } = data;

  if (!cart || cart.length === 0) {
    throw new Error('Daftar barang masuk tidak boleh kosong');
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const invoiceNumber = await generateInvoiceNumber(client);
    let totalAmount = 0;

    // Hitung total dulu
    const itemsToInsert = [];
    for (const item of cart) {
      if (item.qty <= 0) throw new Error('Kuantitas harus lebih dari 0');
      if (item.unitPrice < 0) throw new Error('Harga beli tidak valid');

      const subtotal = item.qty * item.unitPrice;
      totalAmount += subtotal;

      // Ambil produk memastikan produk valid
      const productResult = await client.query(
        `SELECT id FROM products WHERE id = $1`,
        [item.id]
      );
      const products = productResult.rows;

      if (products.length === 0) throw new Error(`Produk dengan ID ${item.id} tidak ditemukan`);

      itemsToInsert.push({ ...item, subtotal });
    }

    // Insert purchase record
    const purchaseResult = await client.query(
      `INSERT INTO purchases (invoice_number, supplier_id, user_id, total_amount)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [invoiceNumber, supplierId, userId, totalAmount]
    );

    const purchaseId = purchaseResult.rows[0].id;

    // Insert detail, tambah stok, & catat movement
    for (const item of itemsToInsert) {
      // 1. Insert item
      await client.query(
        `INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [purchaseId, item.id, item.qty, item.unitPrice, item.subtotal]
      );

      // 2. Tambah stok produk dan update harga modal terbaru (opsional, tapi disarankan)
      await client.query(
        `UPDATE products SET stock = stock + $1, purchase_price = $2 WHERE id = $3`,
        [item.qty, item.unitPrice, item.id]
      );

      // 3. Catat stock movement
      await client.query(
        `INSERT INTO stock_movements (product_id, user_id, type, quantity, reference, description)
         VALUES ($1, $2, 'in', $3, $4, $5)`,
        [item.id, userId, item.qty, invoiceNumber, 'Pembelian dari Supplier']
      );
    }

    await client.query('COMMIT');

    return {
      purchaseId,
      invoiceNumber,
      totalAmount
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const getPurchasesHistory = async () => {
  const query = `
    SELECT p.*, s.name as supplier_name, u.name as admin_name
    FROM purchases p
    JOIN suppliers s ON p.supplier_id = s.id
    JOIN users u ON p.user_id = u.id
    ORDER BY p.created_at DESC
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getPurchaseDetails = async (purchaseId) => {
  const purchaseResult = await pool.query(
    `SELECT p.*, s.name as supplier_name, u.name as admin_name
     FROM purchases p
     JOIN suppliers s ON p.supplier_id = s.id
     JOIN users u ON p.user_id = u.id
     WHERE p.id = $1`,
    [purchaseId]
  );
  const purchases = purchaseResult.rows;

  if (purchases.length === 0) return null;
  const purchase = purchases[0];

  const itemResult = await pool.query(
    `SELECT pi.*, pr.name as product_name, pr.sku
     FROM purchase_items pi
     JOIN products pr ON pi.product_id = pr.id
     WHERE pi.purchase_id = $1`,
    [purchaseId]
  );
  const items = itemResult.rows;

  return { ...purchase, items };
};

const getIncomingItems = async (filters = {}) => {
  const params = [];
  const conditions = [];

  if (filters.startDate) {
    conditions.push(`p.created_at >= $${params.length + 1}`);
    params.push(`${filters.startDate} 00:00:00`);
  }

  if (filters.endDate) {
    conditions.push(`p.created_at <= $${params.length + 1}`);
    params.push(`${filters.endDate} 23:59:59`);
  }

  if (filters.supplierId) {
    conditions.push(`p.supplier_id = $${params.length + 1}`);
    params.push(filters.supplierId);
  }

  if (filters.productId) {
    conditions.push(`pi.product_id = $${params.length + 1}`);
    params.push(filters.productId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    SELECT
      p.id AS purchase_id,
      p.invoice_number,
      p.total_amount,
      p.created_at,
      s.id AS supplier_id,
      s.name AS supplier_name,
      u.id AS user_id,
      u.name AS user_name,
      pi.id AS purchase_item_id,
      pi.product_id,
      pr.name AS product_name,
      pr.sku,
      pi.quantity,
      pi.unit_price,
      pi.subtotal
    FROM purchase_items pi
    JOIN purchases p ON p.id = pi.purchase_id
    JOIN suppliers s ON s.id = p.supplier_id
    JOIN users u ON u.id = p.user_id
    JOIN products pr ON pr.id = pi.product_id
    ${whereClause}
    ORDER BY p.created_at DESC, pi.id DESC
  `;

  const result = await pool.query(query, params);
  return result.rows;
};

module.exports = {
  createPurchase,
  getPurchasesHistory,
  getPurchaseDetails,
  getIncomingItems
};
