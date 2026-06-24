const CashierShift = {
  tableName: 'cashier_shifts',
  columns: {
    id: 'id',
    cashierId: 'cashier_id',
    openedAt: 'opened_at',
    closedAt: 'closed_at',
    openingCash: 'opening_cash',
    closingCash: 'closing_cash',
    expectedCash: 'expected_cash',
    cashDifference: 'cash_difference',
    status: 'status',
    openingNote: 'opening_note',
    closingNote: 'closing_note',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  relations: {
    cashier: {
      table: 'users',
      foreignKey: 'cashier_id',
      localKey: 'id',
    },
    sales: {
      table: 'sales',
      foreignKey: 'shift_id',
      localKey: 'id',
    },
  },
};

module.exports = CashierShift;
