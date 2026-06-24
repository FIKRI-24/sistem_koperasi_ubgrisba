const express = require('express');
const productController = require('../controllers/productController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/roles');

const router = express.Router();

// Hanya user yang login yang bisa akses produk
router.use(authMiddleware);

// Endpoint pencarian barcode untuk kasir, manager, dan bendahara
router.get('/barcode/:barcode', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA, ROLES.KASIR), productController.getProductByBarcode);

// Endpoint produk lainnya
router.get('/', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA, ROLES.KASIR, ROLES.LOGISTIK), productController.getAllProducts);
router.get('/:id', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA, ROLES.KASIR, ROLES.LOGISTIK), productController.getProductById);

// Hanya Manager yang bisa mengubah produk
router.post('/', authorizeRoles(ROLES.MANAGER), productController.createProduct);
router.put('/:id', authorizeRoles(ROLES.MANAGER), productController.updateProduct);
router.delete('/:id', authorizeRoles(ROLES.MANAGER), productController.deleteProduct);

module.exports = router;
