const express = require('express');
const cors = require('cors');

const env = require('./config/env');
const pool = require('./config/database');
const { successResponse, errorResponse } = require('./utils/response');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const saleRoutes = require('./routes/saleRoutes');
const stockRoutes = require('./routes/stockRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const reportRoutes = require('./routes/reportRoutes');
const settingRoutes = require('./routes/settingRoutes');
const cashierShiftRoutes = require('./routes/cashierShiftRoutes');

const app = express();

app.use(cors({
  origin: env.frontendUrls,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/cashier-shifts', cashierShiftRoutes);

app.get('/', (req, res) => {
  return successResponse(res, 'Sistem Kasir Koperasi Kampus API berjalan');
});

app.get('/api/health', (req, res) => {
  return successResponse(res, 'Backend berjalan dengan baik', {
    service: 'sistem-koperasi-kampus-api',
    environment: env.nodeEnv,
  });
});

app.get('/api/db-check', async (req, res) => {
  const result = await pool.testConnection();

  if (!result.connected) {
    return errorResponse(res, 'Database belum terhubung', 500, {
      error: result.error,
    });
  }

  return successResponse(res, 'Database terhubung', {
    database: 'postgresql',
  });
});

app.use((req, res) => {
  return errorResponse(res, 'Endpoint tidak ditemukan', 404);
});

module.exports = app;
