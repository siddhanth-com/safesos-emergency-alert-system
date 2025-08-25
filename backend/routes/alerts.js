const express = require('express');
const { triggerAlert, getAlertHistory } = require('../controllers/alertController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/trigger', triggerAlert);
router.get('/history', getAlertHistory);

module.exports = router;