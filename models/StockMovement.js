const StockMovement = {
  tableName: 'stock_movements',
  columns: {
    id: 'id',
    productId: 'product_id',
    userId: 'user_id',
    type: 'type', // 'in', 'out', 'adjustment'
    quantity: 'quantity',
    reference: 'reference',
    description: 'description',
    createdAt: 'created_at',
  },
  relations: {
    product: {
      table: 'products',
      foreignKey: 'product_id',
      localKey: 'id',
    },
    user: {
      table: 'users',
      foreignKey: 'user_id',
      localKey: 'id',
    }
  },
};

module.exports = StockMovement;
