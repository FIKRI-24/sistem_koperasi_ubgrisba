require('dotenv').config();

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrls: (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
  database: {
    url: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/sistem_koperasi_kampus',
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
  seedManager: {
    name: process.env.MANAGER_NAME || process.env.ADMIN_NAME || 'Manager',
    username: process.env.MANAGER_USERNAME || process.env.ADMIN_USERNAME || 'manager',
    email: process.env.MANAGER_EMAIL || process.env.ADMIN_EMAIL || 'manager@koperasi.test',
    password: process.env.MANAGER_PASSWORD || process.env.ADMIN_PASSWORD || 'Manager@2026',
  },
  seedBendahara: {
    name: process.env.BENDAHARA_NAME || 'Bendahara',
    username: process.env.BENDAHARA_USERNAME || 'bendahara',
    email: process.env.BENDAHARA_EMAIL || 'bendahara@koperasi.test',
    password: process.env.BENDAHARA_PASSWORD || 'Bendahara@2026',
  },
  seedCashiers: [
    {
      name: process.env.CASHIER_1_NAME || 'Kasir 1',
      username: process.env.CASHIER_1_USERNAME || 'kasir1',
      email: process.env.CASHIER_1_EMAIL || 'kasir1@koperasi.test',
      password: process.env.CASHIER_1_PASSWORD || 'Kasir1@2026',
    },
    {
      name: process.env.CASHIER_2_NAME || 'Kasir 2',
      username: process.env.CASHIER_2_USERNAME || 'kasir2',
      email: process.env.CASHIER_2_EMAIL || 'kasir2@koperasi.test',
      password: process.env.CASHIER_2_PASSWORD || 'Kasir2@2026',
    },
  ],
  seedLogistik: {
    name: process.env.LOGISTIK_NAME || 'Logistik',
    username: process.env.LOGISTIK_USERNAME || 'logistik',
    email: process.env.LOGISTIK_EMAIL || 'logistik@koperasi.test',
    password: process.env.LOGISTIK_PASSWORD || 'Logistik@2026',
  },
};

module.exports = env;
