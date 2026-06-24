const purchaseService = require('../services/purchaseService');
const { successResponse, errorResponse } = require('../utils/response');

const createPurchase = async (req, res) => {
  try {
    const userId = req.user.id;
    const { supplierId, cart } = req.body;

    if (!supplierId) return errorResponse(res, 'Supplier harus dipilih', 400);
    if (!cart || cart.length === 0) return errorResponse(res, 'Keranjang belanja kosong', 400);

    const result = await purchaseService.createPurchase(userId, { supplierId, cart });
    return successResponse(res, 'Pembelian berhasil diproses', result, 201);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

const getPurchasesHistory = async (req, res) => {
  try {
    const history = await purchaseService.getPurchasesHistory();
    return successResponse(res, 'Berhasil mengambil riwayat pembelian', history);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getPurchaseDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const details = await purchaseService.getPurchaseDetails(id);
    if (!details) return errorResponse(res, 'Data pembelian tidak ditemukan', 404);
    
    return successResponse(res, 'Berhasil mengambil detail pembelian', details);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getIncomingItems = async (req, res) => {
  try {
    const items = await purchaseService.getIncomingItems(req.query);
    return successResponse(res, 'Berhasil mengambil riwayat barang masuk', items);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  createPurchase,
  getPurchasesHistory,
  getPurchaseDetails,
  getIncomingItems
};
