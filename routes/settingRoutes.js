const express = require('express');
const settingController = require('../controllers/settingController');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
const { ROLES } = require('../utils/roles');

const router = express.Router();

router.use(authMiddleware);

router.get('/', authorizeRoles(ROLES.MANAGER, ROLES.BENDAHARA), settingController.getSettings);
router.put('/', authorizeRoles(ROLES.MANAGER), settingController.updateSettings);

module.exports = router;
