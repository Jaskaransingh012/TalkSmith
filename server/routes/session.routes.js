const router = require('express').Router();
const { createSession, getSession } = require('../controllers/session.controller');

router.post('/',                createSession);
router.get('/:sessionId',       getSession);

module.exports = router;
