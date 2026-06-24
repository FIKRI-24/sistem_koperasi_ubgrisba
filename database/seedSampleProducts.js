const pool = require('../config/database');

const categories = [
  {
    name: 'Sembako',
    description: 'Barang kebutuhan pokok koperasi',
  },
  {
    name: 'Minuman',
    description: 'Air mineral, teh, kopi, susu, dan minuman botol',
  },
  {
    name: 'Makanan Ringan',
    description: 'Snack, wafer, biskuit, dan jajanan ringan',
  },
  {
    name: 'Alat Tulis',
    description: 'Perlengkapan tulis mahasiswa',
  },
  {
    name: 'Kebersihan',
    description: 'Produk kebersihan dan kebutuhan harian',
  },
];

const products = [
  {
    category: 'Sembako',
    barcode: '899700000001',
    sku: 'SMB-BERAS-5KG',
    name: 'Beras Ramos 5kg',
    description: 'Beras kemasan 5 kilogram',
    purchasePrice: 68000,
    sellingPrice: 75000,
    stock: 20,
  },
  {
    category: 'Sembako',
    barcode: '899700000002',
    sku: 'SMB-GULA-1KG',
    name: 'Gula Pasir 1kg',
    description: 'Gula pasir kemasan 1 kilogram',
    purchasePrice: 13500,
    sellingPrice: 16000,
    stock: 30,
  },
  {
    category: 'Sembako',
    barcode: '899700000003',
    sku: 'SMB-MINYAK-1L',
    name: 'Minyak Goreng 1L',
    description: 'Minyak goreng kemasan 1 liter',
    purchasePrice: 15000,
    sellingPrice: 18500,
    stock: 28,
  },
  {
    category: 'Sembako',
    barcode: '899700000004',
    sku: 'SMB-TELUR-1KG',
    name: 'Telur Ayam 1kg',
    description: 'Telur ayam timbangan 1 kilogram',
    purchasePrice: 26000,
    sellingPrice: 30000,
    stock: 18,
  },
  {
    category: 'Sembako',
    barcode: '899700000005',
    sku: 'SMB-INDOMIE-G',
    name: 'Indomie Goreng',
    description: 'Mie instan goreng satu bungkus',
    purchasePrice: 2800,
    sellingPrice: 3500,
    stock: 100,
  },
  {
    category: 'Minuman',
    barcode: '899700000006',
    sku: 'MIN-AQUA-600',
    name: 'Aqua 600ml',
    description: 'Air mineral botol 600ml',
    purchasePrice: 3000,
    sellingPrice: 4000,
    stock: 80,
  },
  {
    category: 'Minuman',
    barcode: '899700000007',
    sku: 'MIN-LEMIN-600',
    name: 'Le Minerale 600ml',
    description: 'Air mineral botol 600ml',
    purchasePrice: 3000,
    sellingPrice: 4000,
    stock: 70,
  },
  {
    category: 'Minuman',
    barcode: '899700000008',
    sku: 'MIN-TEHPUCUK',
    name: 'Teh Pucuk Harum 350ml',
    description: 'Teh melati botol 350ml',
    purchasePrice: 3500,
    sellingPrice: 5000,
    stock: 65,
  },
  {
    category: 'Minuman',
    barcode: '899700000009',
    sku: 'MIN-GOODDAY',
    name: 'Good Day Botol 250ml',
    description: 'Kopi siap minum botol 250ml',
    purchasePrice: 5500,
    sellingPrice: 7000,
    stock: 40,
  },
  {
    category: 'Minuman',
    barcode: '899700000010',
    sku: 'MIN-ULTRA-250',
    name: 'Susu Ultra 250ml',
    description: 'Susu UHT kemasan 250ml',
    purchasePrice: 5500,
    sellingPrice: 7000,
    stock: 45,
  },
  {
    category: 'Makanan Ringan',
    barcode: '899700000011',
    sku: 'SNK-CHITATO',
    name: 'Chitato 68g',
    description: 'Keripik kentang kemasan 68g',
    purchasePrice: 9000,
    sellingPrice: 11000,
    stock: 35,
  },
  {
    category: 'Makanan Ringan',
    barcode: '899700000012',
    sku: 'SNK-BENGBENG',
    name: 'Beng-Beng 25g',
    description: 'Wafer cokelat satuan',
    purchasePrice: 1800,
    sellingPrice: 2500,
    stock: 90,
  },
  {
    category: 'Makanan Ringan',
    barcode: '899700000013',
    sku: 'SNK-ROMA-KELAPA',
    name: 'Roma Kelapa 300g',
    description: 'Biskuit kelapa kemasan 300g',
    purchasePrice: 9000,
    sellingPrice: 11000,
    stock: 30,
  },
  {
    category: 'Makanan Ringan',
    barcode: '899700000014',
    sku: 'SNK-NABATI-50',
    name: 'Nabati Wafer 50g',
    description: 'Wafer keju/cokelat kemasan 50g',
    purchasePrice: 1800,
    sellingPrice: 2500,
    stock: 85,
  },
  {
    category: 'Alat Tulis',
    barcode: '899700000015',
    sku: 'ATK-PULPEN-AE7',
    name: 'Pulpen Standard AE7',
    description: 'Pulpen hitam untuk kuliah dan administrasi',
    purchasePrice: 2000,
    sellingPrice: 3000,
    stock: 75,
  },
  {
    category: 'Alat Tulis',
    barcode: '899700000016',
    sku: 'ATK-BUKU-SIDU',
    name: 'Buku Tulis Sidu 38 Lembar',
    description: 'Buku tulis isi 38 lembar',
    purchasePrice: 3000,
    sellingPrice: 4500,
    stock: 60,
  },
  {
    category: 'Alat Tulis',
    barcode: '899700000017',
    sku: 'ATK-PENSIL-2B',
    name: 'Pensil 2B Faber-Castell',
    description: 'Pensil 2B untuk tulis dan ujian',
    purchasePrice: 3000,
    sellingPrice: 4500,
    stock: 55,
  },
  {
    category: 'Alat Tulis',
    barcode: '899700000018',
    sku: 'ATK-PENGHAPUS',
    name: 'Penghapus Staedtler',
    description: 'Penghapus pensil ukuran kecil',
    purchasePrice: 2500,
    sellingPrice: 3500,
    stock: 50,
  },
  {
    category: 'Kebersihan',
    barcode: '899700000019',
    sku: 'KBR-TISSUE-NICE',
    name: 'Tissue Nice 250 Sheet',
    description: 'Tissue wajah isi 250 sheet',
    purchasePrice: 9000,
    sellingPrice: 12000,
    stock: 25,
  },
  {
    category: 'Kebersihan',
    barcode: '899700000020',
    sku: 'KBR-MASKER-5',
    name: 'Masker Medis isi 5',
    description: 'Masker medis kemasan isi 5 lembar',
    purchasePrice: 5000,
    sellingPrice: 8000,
    stock: 40,
  },
];

const normalize = (value) => value.toLowerCase().trim();

const getOrCreateCategory = async (connection, category) => {
  const result = await connection.query(
    'SELECT * FROM categories WHERE LOWER(name) = $1 LIMIT 1',
    [normalize(category.name)],
  );
  const rows = result.rows;

  if (rows.length > 0) {
    await connection.query(
      'UPDATE categories SET name = $1, description = $2, status = $3 WHERE id = $4',
      [category.name, category.description, 'active', rows[0].id],
    );
    return rows[0].id;
  }

  const insertResult = await connection.query(
    'INSERT INTO categories (name, description, status) VALUES ($1, $2, $3) RETURNING id',
    [category.name, category.description, 'active'],
  );

  return insertResult.rows[0].id;
};

const upsertProduct = async (connection, categoryId, product) => {
  const existingResult = await connection.query(
    'SELECT id FROM products WHERE sku = $1 OR barcode = $2 LIMIT 1',
    [product.sku, product.barcode],
  );
  const existingRows = existingResult.rows;

  if (existingRows.length > 0) {
    await connection.query(
      `UPDATE products
       SET category_id = $1,
           barcode = $2,
           sku = $3,
           name = $4,
           description = $5,
           purchase_price = $6,
           selling_price = $7,
           status = 'active'
       WHERE id = $8`,
      [
        categoryId,
        product.barcode,
        product.sku,
        product.name,
        product.description,
        product.purchasePrice,
        product.sellingPrice,
        existingRows[0].id,
      ],
    );
    return { action: 'updated', sku: product.sku };
  }

  await connection.query(
    `INSERT INTO products
      (category_id, barcode, sku, name, description, purchase_price, selling_price, stock, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active')`,
    [
      categoryId,
      product.barcode,
      product.sku,
      product.name,
      product.description,
      product.purchasePrice,
      product.sellingPrice,
      product.stock,
    ],
  );

  return { action: 'inserted', sku: product.sku };
};

const run = async () => {
  const connection = await pool.connect();

  try {
    await connection.query('BEGIN');

    const categoryIds = {};
    for (const category of categories) {
      categoryIds[category.name] = await getOrCreateCategory(connection, category);
    }

    const summary = {
      inserted: 0,
      updated: 0,
    };

    for (const product of products) {
      const result = await upsertProduct(connection, categoryIds[product.category], product);
      summary[result.action] += 1;
    }

    await connection.query('COMMIT');

    console.log(`Seed produk selesai. Ditambahkan: ${summary.inserted}, diperbarui: ${summary.updated}.`);
  } catch (error) {
    await connection.query('ROLLBACK');
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
};

run().catch((error) => {
  console.error('Gagal seed produk sample:', error.message);
  process.exitCode = 1;
});
