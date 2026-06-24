const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/roles');

// Terapkan middleware auth untuk semua route laporan
router.use(authMiddleware);

router.get('/sales', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getSalesReport);
router.get('/sales-by-kasir', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getSalesByKasir);
router.get('/dashboard', authorizeRoles(ROLES.MANAGER), reportController.getDashboardSummary);
router.get('/revenue/daily', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getDailyRevenueReport);
router.get('/revenue/weekly', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getWeeklyRevenueReport);
router.get('/revenue/monthly', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getMonthlyRevenueReport);
router.get('/stocks', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getStockReport);
router.get('/best-selling', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getBestSellingProducts);
router.get('/profits', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getProfitReport);
router.get('/purchases', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), reportController.getPurchaseReport);

module.exports = router;
