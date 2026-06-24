const pool = require('../config/database');
const settingService = require('./settingService');

// Generate nomor invoice
const generateInvoiceNumber = async (connection) => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const datePrefix = `INV-${year}${month}${day}-`;

  // Cari invoice terakhir pada hari ini
  const result = await connection.query(
    `SELECT invoice_number FROM sales WHERE invoice_number LIKE $1 ORDER BY id DESC LIMIT 1`,
    [`${datePrefix}%`]
  );
  const rows = result.rows;

  let sequence = 1;
  if (rows.length > 0) {
    const lastInvoice = rows[0].invoice_number;
    const lastSequenceStr = lastInvoice.split('-')[2];
    sequence = parseInt(lastSequenceStr, 10) + 1;
  }

  const sequenceStr = String(sequence).padStart(4, '0');
  return `${datePrefix}${sequenceStr}`;
};

const createSale = async (userId, data) => {
  const { cart, paymentAmount, paymentMethod } = data;

  if (!cart || cart.length === 0) {
    throw new Error('Keranjang belanja kosong');
  }

  const client = await pool.connect();
  
  try {
    // Mulai transaksi database
    await client.query('BEGIN');

    const shiftResult = await client.query(
      `SELECT id FROM cashier_shifts
       WHERE cashier_id = $1 AND status = 'open'
       ORDER BY opened_at DESC
       LIMIT 1
       FOR UPDATE`,
      [userId],
    );
    const shiftRows = shiftResult.rows;

    if (shiftRows.length === 0) {
      throw new Error('Kasir belum membuka shift. Buka shift kasir terlebih dahulu.');
    }

    const shiftId = shiftRows[0].id;
    let totalAmount = 0;

    // 1. Verifikasi stok dan hitung total
    for (const item of cart) {
      // Ambil stok terbaru (FOR UPDATE mencegah race condition)
      const productResult = await client.query(
        `SELECT id, name, stock, purchase_price, selling_price, status FROM products WHERE id = $1 FOR UPDATE`,
        [item.id]
      );
      const productRows = productResult.rows;

      if (productRows.length === 0) {
        throw new Error(`Produk dengan ID ${item.id} tidak ditemukan`);
      }

      const product = productRows[0];

      if (product.status !== 'active') {
        throw new Error(`Produk '${product.name}' sedang tidak aktif`);
      }

      if (product.stock < item.qty) {
        throw new Error(`Stok produk '${product.name}' tidak mencukupi. Tersedia: ${product.stock}`);
      }

      // Hitung subtotal berdasarkan harga aktual di database untuk keamanan
      const subtotal = parseFloat(product.selling_price) * item.qty;
      totalAmount += subtotal;

      // Sisipkan data aktual ke dalam item untuk digunakan saat insert
      item.actualPurchasePrice = product.purchase_price;
      item.actualSellingPrice = product.selling_price;
      item.actualSubtotal = subtotal;
    }

    // 2. Validasi pembayaran
    if (paymentMethod === 'cash' && paymentAmount < totalAmount) {
      throw new Error('Uang bayar kurang dari total belanja');
    }

    const changeAmount = paymentMethod === 'cash' ? paymentAmount - totalAmount : 0;
    const actualPaymentAmount = paymentMethod === 'cash' ? paymentAmount : totalAmount;

    // 3. Generate Invoice Number
    const invoiceNumber = await generateInvoiceNumber(client);

    // 4. Insert ke tabel sales
    const saleResult = await client.query(
      `INSERT INTO sales (invoice_number, user_id, shift_id, total_amount, payment_amount, payment_method, change_amount)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [invoiceNumber, userId, shiftId, totalAmount, actualPaymentAmount, paymentMethod, changeAmount]
    );

    const saleId = saleResult.rows[0].id;

    // 5. Insert ke tabel sale_items dan kurangi stok
    for (const item of cart) {
      // Insert item
      await client.query(
        `INSERT INTO sale_items (sale_id, product_id, quantity, purchase_price, selling_price, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [saleId, item.id, item.qty, item.actualPurchasePrice, item.actualSellingPrice, item.actualSubtotal]
      );

      // Kurangi stok
      await client.query(
        `UPDATE products SET stock = stock - $1 WHERE id = $2`,
        [item.qty, item.id]
      );

      // Catat ke stock_movements
      await client.query(
        `INSERT INTO stock_movements (product_id, user_id, type, quantity, reference, description)
         VALUES ($1, $2, 'out', $3, $4, $5)`,
        [item.id, userId, item.qty, invoiceNumber, 'Penjualan Kasir']
      );
    }

    // Commit transaksi jika semuanya sukses
    await client.query('COMMIT');
    
    return {
      saleId,
      shiftId,
      invoiceNumber,
      totalAmount,
      changeAmount
    };

  } catch (error) {
    // Rollback jika terjadi kesalahan
    await client.query('ROLLBACK');
    throw error;
  } finally {
    // Selalu release koneksi kembali ke pool
    client.release();
  }
};

const applySaleFilters = (query, params, filters = {}) => {
  const conditions = [];

  if (filters.cashierId) {
    conditions.push(`s.user_id = $${params.length + 1}`);
    params.push(filters.cashierId);
  }

  if (filters.cashierName) {
    conditions.push(`u.name ILIKE $${params.length + 1}`);
    params.push(`%${filters.cashierName}%`);
  }

  if (filters.startDate) {
    conditions.push(`s.created_at >= $${params.length + 1}`);
    params.push(`${filters.startDate} 00:00:00`);
  }

  if (filters.endDate) {
    conditions.push(`s.created_at <= $${params.length + 1}`);
    params.push(`${filters.endDate} 23:59:59`);
  }

  if (conditions.length > 0) {
    return `${query} WHERE ${conditions.join(' AND ')}`;
  }

  return query;
};

const getAllSales = async (filters = {}) => {
  const params = [];
  let query = `
    SELECT s.*, u.name as cashier_name, cs.opened_at as shift_opened_at, cs.closed_at as shift_closed_at
    FROM sales s
    JOIN users u ON s.user_id = u.id
    LEFT JOIN cashier_shifts cs ON cs.id = s.shift_id
  `;

  query = applySaleFilters(query, params, filters);
  query += ' ORDER BY s.created_at DESC';

  const result = await pool.query(query, params);
  return result.rows;
};

const getMySales = async (cashierId) => {
  const query = `
    SELECT s.*, u.name as cashier_name, cs.opened_at as shift_opened_at, cs.closed_at as shift_closed_at
    FROM sales s
    JOIN users u ON s.user_id = u.id
    LEFT JOIN cashier_shifts cs ON cs.id = s.shift_id
    WHERE s.user_id = $1
    ORDER BY s.created_at DESC
  `;

  const result = await pool.query(query, [cashierId]);
  return result.rows;
};

const getSaleDetails = async (saleId) => {
  // Ambil data sale
  const salesResult = await pool.query(
    `SELECT s.*, u.name as cashier_name, cs.opened_at as shift_opened_at, cs.closed_at as shift_closed_at
     FROM sales s
     JOIN users u ON s.user_id = u.id
     LEFT JOIN cashier_shifts cs ON cs.id = s.shift_id
     WHERE s.id = $1`,
    [saleId]
  );
  const sales = salesResult.rows;

  if (sales.length === 0) return null;

  const sale = sales[0];

  // Ambil data item
  const itemsResult = await pool.query(
    `SELECT si.*, p.name as product_name, p.sku
     FROM sale_items si
     JOIN products p ON si.product_id = p.id
     WHERE si.sale_id = $1`,
    [saleId]
  );
  const items = itemsResult.rows;

  return {
    ...sale,
    items
  };
};

const getPaymentMethodLabel = (method) => {
  const labels = {
    cash: 'Tunai',
    transfer: 'Transfer/QRIS',
  };

  return labels[method] || method;
};

const getReceiptData = async (saleId) => {
  const settings = await settingService.getSettings();

  const salesResult = await pool.query(
    `SELECT s.*, u.name as cashier_name, cs.opened_at as shift_opened_at, cs.closed_at as shift_closed_at
     FROM sales s
     JOIN users u ON s.user_id = u.id
     LEFT JOIN cashier_shifts cs ON cs.id = s.shift_id
     WHERE s.id = $1`,
    [saleId],
  );
  const sales = salesResult.rows;

  if (sales.length === 0) {
    return null;
  }

  const sale = sales[0];

  const itemsResult = await pool.query(
    `SELECT
       si.id,
       si.quantity,
       si.selling_price as unit_price,
       si.subtotal,
       p.name as product_name,
       p.sku,
       p.barcode
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      WHERE si.sale_id = $1
      ORDER BY si.id ASC`,
    [saleId],
  );
  const items = itemsResult.rows;

  return {
    settings,
    sale: {
      id: sale.id,
      userId: sale.user_id,
      invoiceNumber: sale.invoice_number,
      shiftId: sale.shift_id,
      shiftOpenedAt: sale.shift_opened_at,
      shiftClosedAt: sale.shift_closed_at,
      cashierName: sale.cashier_name,
      totalAmount: parseFloat(sale.total_amount),
      paymentAmount: parseFloat(sale.payment_amount),
      changeAmount: parseFloat(sale.change_amount),
      paymentMethod: sale.payment_method,
      paymentMethodLabel: getPaymentMethodLabel(sale.payment_method),
      createdAt: sale.created_at,
    },
    items: items.map((item) => ({
      id: item.id,
      productName: item.product_name,
      sku: item.sku,
      barcode: item.barcode,
      quantity: item.quantity,
      unitPrice: parseFloat(item.unit_price),
      subtotal: parseFloat(item.subtotal),
    })),
  };
};

module.exports = {
  createSale,
  getAllSales,
  getMySales,
  getSaleDetails,
  getReceiptData
};
