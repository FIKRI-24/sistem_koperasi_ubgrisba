const Sale = {
  tableName: 'sales',
  columns: {
    id: 'id',
    invoiceNumber: 'invoice_number',
    userId: 'user_id',
    shiftId: 'shift_id',
    totalAmount: 'total_amount',
    paymentAmount: 'payment_amount',
    paymentMethod: 'payment_method',
    changeAmount: 'change_amount',
    createdAt: 'created_at',
  },
  relations: {
    user: {
      table: 'users',
      foreignKey: 'user_id',
      localKey: 'id',
    },
    shift: {
      table: 'cashier_shifts',
      foreignKey: 'shift_id',
      localKey: 'id',
    },
    items: {
      table: 'sale_items',
      foreignKey: 'sale_id',
      localKey: 'id',
    }
  },
};

const SaleItem = {
  tableName: 'sale_items',
  columns: {
    id: 'id',
    saleId: 'sale_id',
    productId: 'product_id',
    quantity: 'quantity',
    purchasePrice: 'purchase_price',
    sellingPrice: 'selling_price',
    subtotal: 'subtotal',
    createdAt: 'created_at',
  },
  relations: {
    sale: {
      table: 'sales',
      foreignKey: 'sale_id',
      localKey: 'id',
    },
    product: {
      table: 'products',
      foreignKey: 'product_id',
      localKey: 'id',
    }
  },
};

module.exports = { Sale, SaleItem };
