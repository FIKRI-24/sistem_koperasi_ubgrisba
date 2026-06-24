const Product = {
  tableName: 'products',
  columns: {
    id: 'id',
    categoryId: 'category_id',
    barcode: 'barcode',
    sku: 'sku',
    name: 'name',
    description: 'description',
    purchasePrice: 'purchase_price',
    sellingPrice: 'selling_price',
    stock: 'stock',
    status: 'status',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  relations: {
    category: {
      table: 'categories',
      foreignKey: 'category_id',
      localKey: 'id',
    },
  },
};

module.exports = Product;
