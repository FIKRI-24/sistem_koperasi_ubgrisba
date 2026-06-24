const pool = require('../config/database');

const getSalesReport = async (startDate, endDate) => {
  let query = `
    SELECT 
      s.id, s.invoice_number, s.total_amount, s.payment_method, s.created_at,
      u.name as cashier_name
    FROM sales s
    JOIN users u ON s.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (startDate) {
    query += ` AND s.created_at >= $${params.length + 1}`;
    params.push(`${startDate} 00:00:00`);
  }
  if (endDate) {
    query += ` AND s.created_at <= $${params.length + 1}`;
    params.push(`${endDate} 23:59:59`);
  }

  query += ` ORDER BY s.created_at DESC`;

  const result = await pool.query(query, params);
  const rows = result.rows;
  
  // Calculate summary
  let totalSales = 0;
  rows.forEach(row => {
    totalSales += parseFloat(row.total_amount);
  });

  return {
    transactions: rows,
    summary: {
      totalSales,
      transactionCount: rows.length
    }
  };
};

const getSalesByKasir = async (startDate, endDate) => {
  let query = `
    SELECT 
      u.id as cashier_id,
      u.name as cashier_name,
      u.username as cashier_username,
      COUNT(s.id) as total_transactions,
      SUM(s.total_amount) as total_sales
    FROM sales s
    JOIN users u ON s.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (startDate) {
    query += ` AND s.created_at >= $${params.length + 1}`;
    params.push(`${startDate} 00:00:00`);
  }
  if (endDate) {
    query += ` AND s.created_at <= $${params.length + 1}`;
    params.push(`${endDate} 23:59:59`);
  }

  query += ` GROUP BY u.id, u.name, u.username ORDER BY total_sales DESC`;

  const result = await pool.query(query, params);
  return result.rows;
};

const getRevenueReport = async (period = 'day', startDate, endDate) => {
  const allowedPeriods = {
    day: 'day',
    week: 'week',
    month: 'month',
  };
  const datePart = allowedPeriods[period] || 'day';
  const params = [];
  const conditions = [];

  if (startDate) {
    conditions.push(`s.created_at >= $${params.length + 1}`);
    params.push(`${startDate} 00:00:00`);
  }

  if (endDate) {
    conditions.push(`s.created_at <= $${params.length + 1}`);
    params.push(`${endDate} 23:59:59`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    WITH sale_summary AS (
      SELECT
        s.id,
        DATE_TRUNC('${datePart}', s.created_at) AS period_start,
        s.total_amount,
        COALESCE(SUM(si.purchase_price * si.quantity), 0) AS total_cost,
        COALESCE(SUM((si.selling_price - si.purchase_price) * si.quantity), 0) AS total_profit
      FROM sales s
      LEFT JOIN sale_items si ON si.sale_id = s.id
      ${whereClause}
      GROUP BY s.id, s.created_at, s.total_amount
    )
    SELECT
      period_start,
      COUNT(id) AS total_transactions,
      COALESCE(SUM(total_amount), 0) AS total_revenue,
      COALESCE(SUM(total_cost), 0) AS total_cost,
      COALESCE(SUM(total_profit), 0) AS total_profit
    FROM sale_summary
    GROUP BY period_start
    ORDER BY period_start DESC
  `;

  const result = await pool.query(query, params);
  return result.rows.map((row) => ({
    periodStart: row.period_start,
    totalTransactions: Number(row.total_transactions || 0),
    totalRevenue: parseFloat(row.total_revenue || 0),
    totalCost: parseFloat(row.total_cost || 0),
    totalProfit: parseFloat(row.total_profit || 0),
  }));
};

const getStockReport = async () => {
  const query = `
    SELECT 
      p.id, p.sku, p.name, p.stock, 5 as min_stock, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.status = 'active'
    ORDER BY p.stock ASC
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getBestSellingProducts = async (startDate, endDate, limit = 10) => {
  let query = `
    SELECT 
      p.id, p.sku, p.name, 
      SUM(si.quantity) as total_sold
    FROM sale_items si
    JOIN sales s ON si.sale_id = s.id
    JOIN products p ON si.product_id = p.id
    WHERE 1=1
  `;
  const params = [];

  if (startDate) {
    query += ` AND s.created_at >= $${params.length + 1}`;
    params.push(`${startDate} 00:00:00`);
  }
  if (endDate) {
    query += ` AND s.created_at <= $${params.length + 1}`;
    params.push(`${endDate} 23:59:59`);
  }

  query += ` GROUP BY p.id, p.sku, p.name ORDER BY total_sold DESC LIMIT $${params.length + 1}`;
  params.push(Number(limit));

  const result = await pool.query(query, params);
  return result.rows;
};

const getProfitReport = async (startDate, endDate) => {
  let query = `
    SELECT 
      SUM(si.selling_price * si.quantity) as total_sales,
      SUM(si.purchase_price * si.quantity) as total_cost,
      SUM((si.selling_price - si.purchase_price) * si.quantity) as total_profit,
      COUNT(DISTINCT s.id) as total_transactions
    FROM sale_items si
    JOIN sales s ON si.sale_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (startDate) {
    query += ` AND s.created_at >= $${params.length + 1}`;
    params.push(`${startDate} 00:00:00`);
  }
  if (endDate) {
    query += ` AND s.created_at <= $${params.length + 1}`;
    params.push(`${endDate} 23:59:59`);
  }

  const result = await pool.query(query, params);
  const rows = result.rows;
  
  if (rows.length > 0 && rows[0].total_transactions > 0) {
    return {
      totalSales: parseFloat(rows[0].total_sales || 0),
      totalCost: parseFloat(rows[0].total_cost || 0),
      totalProfit: parseFloat(rows[0].total_profit || 0),
      totalTransactions: parseInt(rows[0].total_transactions || 0)
    };
  }

  return {
    totalSales: 0,
    totalCost: 0,
    totalProfit: 0,
    totalTransactions: 0
  };
};

const getPurchaseReport = async (startDate, endDate) => {
  let query = `
    SELECT 
      p.id, p.invoice_number, p.total_amount, p.created_at,
      s.name as supplier_name,
      u.name as admin_name
    FROM purchases p
    JOIN suppliers s ON p.supplier_id = s.id
    JOIN users u ON p.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (startDate) {
    query += ` AND p.created_at >= $${params.length + 1}`;
    params.push(`${startDate} 00:00:00`);
  }
  if (endDate) {
    query += ` AND p.created_at <= $${params.length + 1}`;
    params.push(`${endDate} 23:59:59`);
  }

  query += ` ORDER BY p.created_at DESC`;

  const result = await pool.query(query, params);
  const rows = result.rows;
  
  let totalPurchases = 0;
  rows.forEach(row => {
    totalPurchases += parseFloat(row.total_amount);
  });

  return {
    purchases: rows,
    summary: {
      totalPurchases,
      transactionCount: rows.length
    }
  };
};

const getDashboardSummary = async () => {
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM products WHERE status = 'active') AS active_products,
      (SELECT COUNT(*)::int FROM products WHERE status = 'active' AND stock <= 0) AS empty_stock_products,
      (SELECT COUNT(*)::int FROM products WHERE status = 'active' AND stock > 0 AND stock < 5) AS low_stock_products,
      (SELECT COUNT(*)::int FROM sales WHERE created_at::date = CURRENT_DATE) AS today_transactions,
      (SELECT COALESCE(SUM(total_amount), 0) FROM sales WHERE created_at::date = CURRENT_DATE) AS today_revenue,
      (SELECT COUNT(*)::int FROM cashier_shifts WHERE status = 'open') AS open_shifts
  `);

  const row = result.rows[0];
  return {
    activeProducts: row.active_products,
    emptyStockProducts: row.empty_stock_products,
    lowStockProducts: row.low_stock_products,
    todayTransactions: row.today_transactions,
    todayRevenue: parseFloat(row.today_revenue || 0),
    openShifts: row.open_shifts,
  };
};

module.exports = {
  getSalesReport,
  getSalesByKasir,
  getRevenueReport,
  getStockReport,
  getBestSellingProducts,
  getProfitReport,
  getPurchaseReport,
  getDashboardSummary
};
