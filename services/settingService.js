const pool = require('../config/database');

const defaultSettings = {
  cooperativeName: 'KOPERASI KAMPUS',
  cooperativeAddress: 'Jl. Kampus No. 1',
  cooperativePhone: '08xxxxxxxxxx',
  receiptFooter: 'Terima kasih',
};

const mapSetting = (row) => {
  if (!row) return null;

  return {
    id: row.id,
    cooperativeName: row.cooperative_name,
    cooperativeAddress: row.cooperative_address,
    cooperativePhone: row.cooperative_phone,
    receiptFooter: row.receipt_footer,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const ensureDefaultSettings = async () => {
  const result = await pool.query('SELECT id FROM settings WHERE id = 1 LIMIT 1');
  const rows = result.rows;

  if (rows.length > 0) {
    return;
  }

  await pool.query(
    `INSERT INTO settings
      (id, cooperative_name, cooperative_address, cooperative_phone, receipt_footer)
     VALUES (1, $1, $2, $3, $4)
     ON CONFLICT (id) DO NOTHING`,
    [
      defaultSettings.cooperativeName,
      defaultSettings.cooperativeAddress,
      defaultSettings.cooperativePhone,
      defaultSettings.receiptFooter,
    ],
  );
};

const getSettings = async () => {
  await ensureDefaultSettings();

  const result = await pool.query('SELECT * FROM settings WHERE id = 1 LIMIT 1');
  const rows = result.rows;
  return mapSetting(rows[0]);
};

const updateSettings = async (data) => {
  await ensureDefaultSettings();

  await pool.query(
    `UPDATE settings
     SET cooperative_name = $1, cooperative_address = $2, cooperative_phone = $3, receipt_footer = $4
     WHERE id = 1`,
    [
      data.cooperativeName,
      data.cooperativeAddress,
      data.cooperativePhone,
      data.receiptFooter,
    ],
  );

  return getSettings();
};

module.exports = {
  defaultSettings,
  getSettings,
  updateSettings,
};
