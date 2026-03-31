const router = require('express').Router();
const { createSession, getSession, submitAnswer } = require('../controllers/session.controller');
const { protect } = require('../middlewares/auth.middleware');
const { enforceSessionOwnership } = require('../middlewares/sessionOwnership.middleware');

router.post('/', protect, createSession);
router.get('/:sessionId', protect, enforceSessionOwnership, getSession);
router.post('/:sessionId/answer', protect, enforceSessionOwnership, submitAnswer);

module.exports = router;
