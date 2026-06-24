const express = require('express');
const stockController = require('../controllers/stockController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/roles');

const router = express.Router();

router.use(authMiddleware);

router.get('/', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA, ROLES.KASIR, ROLES.LOGISTIK), stockController.getStockSummary);
router.get('/outgoing', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), stockController.getOutgoingStockHistory);
router.post('/adjust', authorizeRoles(ROLES.MANAGER), stockController.adjustStock);
router.get('/:productId/history', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), stockController.getStockHistory);

module.exports = router;
