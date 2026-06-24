const express = require('express');
const saleController = require('../controllers/saleController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/roles');

const router = express.Router();

// Semua rute penjualan wajib login
router.use(authMiddleware);

router.post('/', authorizeRoles(ROLES.KASIR), saleController.createTransaction);
router.get('/', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), saleController.getSalesHistory);
router.get('/my-history', authorizeRoles(ROLES.KASIR), saleController.getMySalesHistory);
router.get('/:id/receipt', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA, ROLES.KASIR), saleController.getSaleReceipt);
router.get('/:id', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA, ROLES.KASIR), saleController.getSaleDetails);

module.exports = router;
