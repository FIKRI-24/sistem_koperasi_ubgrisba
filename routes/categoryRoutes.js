const express = require('express');
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const { ROLES } = require('../utils/roles');

const router = express.Router();

// Hanya user yang login yang bisa akses kategori
router.use(authMiddleware);
router.use(roleMiddleware(ROLES.MANAGER));

// Endpoint kategori
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);

// Hanya Manager yang bisa mengubah kategori
router.post('/', categoryController.createCategory);
router.put('/:id', categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;
