const express = require('express');
const purchaseController = require('../controllers/purchaseController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/roles');

const router = express.Router();

router.use(authMiddleware);

router.post('/', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), purchaseController.createPurchase);
router.get('/', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), purchaseController.getPurchasesHistory);
router.get('/incoming', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), purchaseController.getIncomingItems);
router.get('/:id', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), purchaseController.getPurchaseDetails);

module.exports = router;
