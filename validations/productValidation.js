const validateProduct = (data) => {
  const errors = {};

  if (!data.categoryId) {
    errors.categoryId = 'Kategori produk harus dipilih';
  } else if (isNaN(data.categoryId)) {
    errors.categoryId = 'Kategori produk tidak valid';
  }

  if (!data.sku || data.sku.trim() === '') {
    errors.sku = 'SKU tidak boleh kosong';
  } else if (data.sku.length > 50) {
    errors.sku = 'SKU maksimal 50 karakter';
  }

  if (!data.name || data.name.trim() === '') {
    errors.name = 'Nama produk tidak boleh kosong';
  } else if (data.name.length > 150) {
    errors.name = 'Nama produk maksimal 150 karakter';
  }

  if (data.purchasePrice === undefined || data.purchasePrice === null) {
    errors.purchasePrice = 'Harga beli harus diisi';
  } else if (isNaN(data.purchasePrice) || data.purchasePrice < 0) {
    errors.purchasePrice = 'Harga beli harus berupa angka positif';
  }

  if (data.sellingPrice === undefined || data.sellingPrice === null) {
    errors.sellingPrice = 'Harga jual harus diisi';
  } else if (isNaN(data.sellingPrice) || data.sellingPrice < 0) {
    errors.sellingPrice = 'Harga jual harus berupa angka positif';
  }

  if (data.stock === undefined || data.stock === null) {
    errors.stock = 'Stok awal harus diisi';
  } else if (isNaN(data.stock) || data.stock < 0) {
    errors.stock = 'Stok tidak boleh negatif';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      categoryId: parseInt(data.categoryId, 10),
      barcode: data.barcode?.trim() || null,
      sku: data.sku?.trim(),
      name: data.name?.trim(),
      description: data.description?.trim() || null,
      purchasePrice: parseFloat(data.purchasePrice || 0),
      sellingPrice: parseFloat(data.sellingPrice || 0),
      stock: parseInt(data.stock || 0, 10),
      status: data.status || 'active',
    },
  };
};

module.exports = {
  validateProduct,
};
