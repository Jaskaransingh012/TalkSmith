const router = require('express').Router();
const { getReport } = require('../controllers/report.controller');

router.get('/:sessionId', getReport);

module.exports = router;
