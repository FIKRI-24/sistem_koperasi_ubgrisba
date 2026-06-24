const saleService = require('../services/saleService');
const { successResponse, errorResponse } = require('../utils/response');
const { ROLES, hasRole } = require('../utils/roles');

const canViewSale = (user, sale) => (
  hasRole(user, [ROLES.MANAGER, ROLES.BENDAHARA]) || sale.user_id === user.id || sale.userId === user.id
);

const sanitizeSaleDetails = (sale, user) => {
  if (!sale || hasRole(user, [ROLES.MANAGER, ROLES.BENDAHARA])) {
    return sale;
  }

  return {
    ...sale,
    items: sale.items.map(({ purchase_price, ...item }) => item),
  };
};

const createTransaction = async (req, res) => {
  try {
    if (req.body.user_id || req.body.userId || req.body.cashierId) {
      return errorResponse(res, 'ID kasir tidak boleh dikirim dari request body', 400);
    }

    // req.user diset oleh authMiddleware
    const userId = req.user.id; 
    const transactionData = req.body;
    
    const result = await saleService.createSale(userId, transactionData);
    
    return successResponse(res, 'Transaksi berhasil disimpan', result, 201);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

const getSalesHistory = async (req, res) => {
  try {
    const sales = await saleService.getAllSales(req.query);
    return successResponse(res, 'Berhasil mengambil riwayat transaksi', sales);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getMySalesHistory = async (req, res) => {
  try {
    const sales = await saleService.getMySales(req.user.id);
    return successResponse(res, 'Berhasil mengambil riwayat transaksi kasir', sales);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getSaleDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const sale = await saleService.getSaleDetails(id);
    
    if (!sale) {
      return errorResponse(res, 'Transaksi tidak ditemukan', 404);
    }

    if (!canViewSale(req.user, sale)) {
      return errorResponse(res, 'Akses transaksi tidak diizinkan', 403);
    }
    
    return successResponse(res, 'Berhasil mengambil detail transaksi', sanitizeSaleDetails(sale, req.user));
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getSaleReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    const receipt = await saleService.getReceiptData(id);

    if (!receipt) {
      return errorResponse(res, 'Transaksi tidak ditemukan', 404);
    }

    if (!canViewSale(req.user, receipt.sale)) {
      return errorResponse(res, 'Akses struk tidak diizinkan', 403);
    }

    return successResponse(res, 'Berhasil mengambil data struk', receipt);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  createTransaction,
  getSalesHistory,
  getMySalesHistory,
  getSaleDetails,
  getSaleReceipt
};
