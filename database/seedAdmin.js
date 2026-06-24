const bcrypt = require('bcrypt');
const pool = require('../config/database');
const env = require('../config/env');
const roleService = require('../services/roleService');
const userService = require('../services/userService');
const { ROLES } = require('../utils/roles');

const initialRoles = [
  [ROLES.MANAGER, 'Mengelola master data dan melihat seluruh laporan tanpa transaksi kasir'],
  [ROLES.BENDAHARA, 'Melihat riwayat transaksi, barang keluar, barang masuk, dan pendapatan'],
  [ROLES.KASIR, 'Melakukan transaksi penjualan dan melihat stok'],
  [ROLES.LOGISTIK, 'Melihat stok barang tanpa CRUD'],
];

const ensureSeedUser = async ({ roleName, name, username, email, password }) => {
  const existingUser = await userService.findByUsernameOrEmail(username, email);
  const role = await roleService.findByName(roleName);
  const hashedPassword = await bcrypt.hash(password, 10);

  if (existingUser) {
    await pool.query(
      `UPDATE users
       SET role_id = $1,
           name = $2,
           username = $3,
           email = $4,
           password = $5,
           status = 'active',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6`,
      [role.id, name, username, email, hashedPassword, existingUser.id],
    );
    console.log(`User ${username} diperbarui sebagai ${roleName}.`);
    return;
  }

  await userService.create({
    roleId: role.id,
    name,
    username,
    email,
    password: hashedPassword,
    status: 'active',
  });

  console.log(`User ${username} berhasil dibuat sebagai ${roleName}.`);
};

const run = async () => {
  for (const [name, description] of initialRoles) {
    await roleService.createIfNotExists({ name, description });
  }

  await ensureSeedUser({
    roleName: ROLES.MANAGER,
    ...env.seedManager,
  });

  await ensureSeedUser({
    roleName: ROLES.BENDAHARA,
    ...env.seedBendahara,
  });

  for (const cashier of env.seedCashiers) {
    await ensureSeedUser({
      roleName: ROLES.KASIR,
      ...cashier,
    });
  }

  await ensureSeedUser({
    roleName: ROLES.LOGISTIK,
    ...env.seedLogistik,
  });
};

run()
  .catch((error) => {
    console.error('Gagal seed admin:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
