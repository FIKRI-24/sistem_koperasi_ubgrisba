const reportService = require('../services/reportService');
const { successResponse, errorResponse } = require('../utils/response');

const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getSalesReport(startDate, endDate);
    return successResponse(res, 'Berhasil mengambil laporan penjualan', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getSalesByKasir = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getSalesByKasir(startDate, endDate);
    return successResponse(res, 'Berhasil mengambil laporan penjualan per kasir', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getStockReport = async (req, res) => {
  try {
    const report = await reportService.getStockReport();
    return successResponse(res, 'Berhasil mengambil laporan stok', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getDailyRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getRevenueReport('day', startDate, endDate);
    return successResponse(res, 'Berhasil mengambil laporan pendapatan harian', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getWeeklyRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getRevenueReport('week', startDate, endDate);
    return successResponse(res, 'Berhasil mengambil laporan pendapatan mingguan', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getMonthlyRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getRevenueReport('month', startDate, endDate);
    return successResponse(res, 'Berhasil mengambil laporan pendapatan bulanan', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getDashboardSummary = async (req, res) => {
  try {
    const summary = await reportService.getDashboardSummary();
    return successResponse(res, 'Berhasil mengambil ringkasan dashboard', summary);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getBestSellingProducts = async (req, res) => {
  try {
    const { startDate, endDate, limit } = req.query;
    const report = await reportService.getBestSellingProducts(startDate, endDate, limit);
    return successResponse(res, 'Berhasil mengambil laporan barang terlaris', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getProfitReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getProfitReport(startDate, endDate);
    return successResponse(res, 'Berhasil mengambil laporan laba', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getPurchaseReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportService.getPurchaseReport(startDate, endDate);
    return successResponse(res, 'Berhasil mengambil laporan pembelian', report);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  getSalesReport,
  getSalesByKasir,
  getDailyRevenueReport,
  getWeeklyRevenueReport,
  getMonthlyRevenueReport,
  getStockReport,
  getBestSellingProducts,
  getProfitReport,
  getPurchaseReport,
  getDashboardSummary
};
