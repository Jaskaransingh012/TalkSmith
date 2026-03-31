const orchestrator = require('../orchestrator/interviewOrchestrator.service');
const Session      = require('../models/Session.model');

/**
 * POST /api/sessions
 * Create a new interview session and ask the first question.
 * Body: { userId: string, role: string }
 */
exports.createSession = async (req, res, next) => {
  try {
    const { userId, role } = req.body;
    if (!userId || !role) {
      return res.status(400).json({ error: 'userId and role are required' });
    }
    const session = await orchestrator.startSession(userId, role);
    res.status(201).json({
      sessionId: session._id,
      state:     session.state,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/sessions/:sessionId
 * Retrieve a session document.
 */
exports.getSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json(session);
  } catch (err) {
    next(err);
  }
};
