const express = require('express');
const cashierShiftController = require('../controllers/cashierShiftController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const { ROLES } = require('../utils/roles');

const router = express.Router();

router.use(authMiddleware);

router.get('/current', roleMiddleware(ROLES.KASIR), cashierShiftController.getCurrentShift);
router.post('/open', roleMiddleware(ROLES.KASIR), cashierShiftController.openShift);
router.get('/', roleMiddleware(ROLES.MANAGER), cashierShiftController.listShifts);
router.get('/:id', roleMiddleware(ROLES.MANAGER, ROLES.KASIR), cashierShiftController.getShiftDetails);
router.post('/:id/close', roleMiddleware(ROLES.KASIR), cashierShiftController.closeShift);

module.exports = router;
