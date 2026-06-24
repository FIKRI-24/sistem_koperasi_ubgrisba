const Purchase = {
  tableName: 'purchases',
  columns: {
    id: 'id',
    invoiceNumber: 'invoice_number',
    supplierId: 'supplier_id',
    userId: 'user_id',
    totalAmount: 'total_amount',
    createdAt: 'created_at',
  },
  relations: {
    supplier: {
      table: 'suppliers',
      foreignKey: 'supplier_id',
      localKey: 'id',
    },
    user: {
      table: 'users',
      foreignKey: 'user_id',
      localKey: 'id',
    }
  }
};

const PurchaseItem = {
  tableName: 'purchase_items',
  columns: {
    id: 'id',
    purchaseId: 'purchase_id',
    productId: 'product_id',
    quantity: 'quantity',
    unitPrice: 'unit_price',
    subtotal: 'subtotal',
    createdAt: 'created_at',
  },
  relations: {
    purchase: {
      table: 'purchases',
      foreignKey: 'purchase_id',
      localKey: 'id',
    },
    product: {
      table: 'products',
      foreignKey: 'product_id',
      localKey: 'id',
    }
  }
};

module.exports = { Purchase, PurchaseItem };
