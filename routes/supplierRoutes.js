const express = require('express');
const supplierController = require('../controllers/supplierController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/roles');

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA));

router.get('/', supplierController.getAllSuppliers);
router.get('/active', supplierController.getActiveSuppliers);
router.get('/:id', supplierController.getSupplierById);
router.post('/', supplierController.createSupplier);
router.put('/:id', supplierController.updateSupplier);

module.exports = router;
