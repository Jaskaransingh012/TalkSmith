const router = require('express').Router();
const { getReport } = require('../controllers/report.controller');
const { protect } = require('../middlewares/auth.middleware');
const { enforceSessionOwnership } = require('../middlewares/sessionOwnership.middleware');

router.get('/:sessionId', protect, enforceSessionOwnership, getReport);

module.exports = router;
