const pool = require('../config/database');
const { ROLES, hasRole } = require('../utils/roles');

const parseMoney = (value) => parseFloat(value || 0);

const canAuditShift = (user) => hasRole(user, [ROLES.MANAGER]);

const mapShift = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    cashierId: row.cashier_id,
    cashierName: row.cashier_name,
    cashierUsername: row.cashier_username,
    openedAt: row.opened_at,
    closedAt: row.closed_at,
    openingCash: parseMoney(row.opening_cash),
    closingCash: row.closing_cash === null ? null : parseMoney(row.closing_cash),
    expectedCash: row.expected_cash === null ? null : parseMoney(row.expected_cash),
    cashDifference: row.cash_difference === null ? null : parseMoney(row.cash_difference),
    status: row.status,
    openingNote: row.opening_note,
    closingNote: row.closing_note,
    totalTransactions: Number(row.total_transactions || 0),
    totalSales: parseMoney(row.total_sales),
    cashSales: parseMoney(row.cash_sales),
    transferSales: parseMoney(row.transfer_sales),
    totalItems: Number(row.total_items || 0),
  };
};

const buildShiftSelect = () => `
  SELECT
    cs.*,
    u.name as cashier_name,
    u.username as cashier_username,
    COALESCE(t.total_transactions, 0) as total_transactions,
    COALESCE(t.total_sales, 0) as total_sales,
    COALESCE(t.cash_sales, 0) as cash_sales,
    COALESCE(t.transfer_sales, 0) as transfer_sales,
    COALESCE(t.total_items, 0) as total_items
  FROM cashier_shifts cs
  JOIN users u ON u.id = cs.cashier_id
  LEFT JOIN (
    SELECT
      s.shift_id,
      COUNT(DISTINCT s.id) as total_transactions,
      SUM(s.total_amount) as total_sales,
      SUM(CASE WHEN s.payment_method = 'cash' THEN s.total_amount ELSE 0 END) as cash_sales,
      SUM(CASE WHEN s.payment_method <> 'cash' THEN s.total_amount ELSE 0 END) as transfer_sales,
      SUM(si.quantity) as total_items
    FROM sales s
    LEFT JOIN sale_items si ON si.sale_id = s.id
    WHERE s.shift_id IS NOT NULL
    GROUP BY s.shift_id
  ) t ON t.shift_id = cs.id
`;

const getActiveShift = async (cashierId) => {
  const query = `
    ${buildShiftSelect()}
    WHERE cs.cashier_id = $1 AND cs.status = 'open'
    ORDER BY cs.opened_at DESC
    LIMIT 1
  `;

  const result = await pool.query(query, [cashierId]);
  const rows = result.rows;
  const shift = mapShift(rows[0]);

  if (!shift) {
    return null;
  }

  return {
    ...shift,
    expectedCashNow: shift.openingCash + shift.cashSales,
  };
};

const openShift = async (cashierId, data) => {
  const openingCash = parseMoney(data.openingCash);
  const openingNote = data.openingNote?.trim() || null;

  if (openingCash < 0) {
    throw new Error('Modal awal tidak boleh negatif');
  }

  const activeShift = await getActiveShift(cashierId);

  if (activeShift) {
    throw new Error('Kasir masih memiliki shift aktif');
  }

  const result = await pool.query(
    `INSERT INTO cashier_shifts (cashier_id, opening_cash, opening_note)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [cashierId, openingCash, openingNote],
  );

  return getShiftById(result.rows[0].id);
};

const getShiftById = async (shiftId) => {
  const query = `
    ${buildShiftSelect()}
    WHERE cs.id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [shiftId]);
  const rows = result.rows;
  const shift = mapShift(rows[0]);

  if (!shift) {
    return null;
  }

  return {
    ...shift,
    expectedCashNow: shift.openingCash + shift.cashSales,
  };
};

const closeShift = async (shiftId, user, data) => {
  const closingCash = parseMoney(data.closingCash);
  const closingNote = data.closingNote?.trim() || null;

  if (closingCash < 0) {
    throw new Error('Uang fisik akhir tidak boleh negatif');
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const shiftResult = await client.query(
      `SELECT * FROM cashier_shifts WHERE id = $1 FOR UPDATE`,
      [shiftId],
    );
    const shiftRows = shiftResult.rows;

    if (shiftRows.length === 0) {
      throw new Error('Shift tidak ditemukan');
    }

    const shift = shiftRows[0];

    if (shift.status !== 'open') {
      throw new Error('Shift sudah ditutup');
    }

    if (shift.cashier_id !== user.id && !canAuditShift(user)) {
      throw new Error('Shift hanya bisa ditutup oleh kasir pemilik atau manager');
    }

    const summaryResult = await client.query(
      `SELECT
         COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN total_amount ELSE 0 END), 0) as cash_sales
        FROM sales
        WHERE shift_id = $1`,
      [shiftId],
    );
    const summaryRows = summaryResult.rows;

    const cashSales = parseMoney(summaryRows[0]?.cash_sales);
    const expectedCash = parseMoney(shift.opening_cash) + cashSales;
    const cashDifference = closingCash - expectedCash;

    await client.query(
      `UPDATE cashier_shifts
       SET status = 'closed',
           closed_at = CURRENT_TIMESTAMP,
           closing_cash = $1,
           expected_cash = $2,
           cash_difference = $3,
           closing_note = $4
       WHERE id = $5`,
      [closingCash, expectedCash, cashDifference, closingNote, shiftId],
    );

    await client.query('COMMIT');
    return getShiftById(shiftId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const listShifts = async (filters = {}) => {
  const conditions = [];
  const params = [];

  if (filters.status) {
    conditions.push(`cs.status = $${params.length + 1}`);
    params.push(filters.status);
  }

  if (filters.cashierId) {
    conditions.push(`cs.cashier_id = $${params.length + 1}`);
    params.push(filters.cashierId);
  }

  if (filters.startDate) {
    conditions.push(`cs.opened_at >= $${params.length + 1}`);
    params.push(`${filters.startDate} 00:00:00`);
  }

  if (filters.endDate) {
    conditions.push(`cs.opened_at <= $${params.length + 1}`);
    params.push(`${filters.endDate} 23:59:59`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await pool.query(
    `
      ${buildShiftSelect()}
      ${whereClause}
      ORDER BY cs.opened_at DESC
      LIMIT 200
    `,
    params,
  );

  return result.rows.map(mapShift);
};

const getShiftDetails = async (shiftId) => {
  const shift = await getShiftById(shiftId);

  if (!shift) {
    return null;
  }

  const saleResult = await pool.query(
    `SELECT
       s.*,
       u.name as cashier_name
      FROM sales s
      JOIN users u ON u.id = s.user_id
      WHERE s.shift_id = $1
      ORDER BY s.created_at ASC`,
    [shiftId],
  );
  const saleRows = saleResult.rows;

  const saleIds = saleRows.map((sale) => sale.id);
  let items = [];

  if (saleIds.length > 0) {
    const itemResult = await pool.query(
      `SELECT
         si.*,
         p.name as product_name,
         p.sku,
         p.barcode
        FROM sale_items si
        JOIN products p ON p.id = si.product_id
        WHERE si.sale_id = ANY($1::int[])
        ORDER BY si.sale_id ASC, si.id ASC`,
      [saleIds],
    );

    items = itemResult.rows;
  }

  const sales = saleRows.map((sale) => ({
    id: sale.id,
    invoiceNumber: sale.invoice_number,
    cashierName: sale.cashier_name,
    totalAmount: parseMoney(sale.total_amount),
    paymentAmount: parseMoney(sale.payment_amount),
    paymentMethod: sale.payment_method,
    changeAmount: parseMoney(sale.change_amount),
    createdAt: sale.created_at,
    items: items
      .filter((item) => item.sale_id === sale.id)
      .map((item) => ({
        id: item.id,
        productId: item.product_id,
        productName: item.product_name,
        sku: item.sku,
        barcode: item.barcode,
        quantity: item.quantity,
        purchasePrice: parseMoney(item.purchase_price),
        sellingPrice: parseMoney(item.selling_price),
        subtotal: parseMoney(item.subtotal),
      })),
  }));

  const itemSummaryResult = await pool.query(
    `SELECT
       p.id as product_id,
       p.name as product_name,
       p.sku,
       SUM(si.quantity) as total_quantity,
       SUM(si.subtotal) as total_sales
      FROM sale_items si
      JOIN sales s ON s.id = si.sale_id
      JOIN products p ON p.id = si.product_id
      WHERE s.shift_id = $1
      GROUP BY p.id, p.name, p.sku
      ORDER BY total_quantity DESC, total_sales DESC`,
    [shiftId],
  );
  const itemSummaryRows = itemSummaryResult.rows;

  return {
    shift,
    sales,
    itemSummary: itemSummaryRows.map((item) => ({
      productId: item.product_id,
      productName: item.product_name,
      sku: item.sku,
      totalQuantity: Number(item.total_quantity || 0),
      totalSales: parseMoney(item.total_sales),
    })),
  };
};

module.exports = {
  getActiveShift,
  openShift,
  closeShift,
  listShifts,
  getShiftById,
  getShiftDetails,
  canAuditShift,
};
