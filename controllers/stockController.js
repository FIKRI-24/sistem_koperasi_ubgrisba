const stockService = require('../services/stockService');
const { successResponse, errorResponse } = require('../utils/response');

const getStockSummary = async (req, res) => {
  try {
    const stocks = await stockService.getStockSummary();
    const lowStock = await stockService.getLowStock();
    const emptyStock = await stockService.getEmptyStock();

    return successResponse(res, 'Berhasil mengambil ringkasan stok', {
      stocks,
      lowStock,
      emptyStock
    });
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getStockHistory = async (req, res) => {
  try {
    const { productId } = req.params;
    const history = await stockService.getStockHistory(productId);
    return successResponse(res, 'Berhasil mengambil riwayat stok', history);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getOutgoingStockHistory = async (req, res) => {
  try {
    const history = await stockService.getOutgoingStockHistory(req.query);
    return successResponse(res, 'Berhasil mengambil riwayat barang keluar', history);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const adjustStock = async (req, res) => {
  try {
    const userId = req.user.id;
    const data = req.body; // productId, type, quantity, description

    const result = await stockService.adjustStock(userId, data);
    return successResponse(res, 'Stok berhasil disesuaikan', result);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

module.exports = {
  getStockSummary,
  getStockHistory,
  getOutgoingStockHistory,
  adjustStock
};
