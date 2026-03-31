const orchestrator = require('../orchestrator/interviewOrchestrator.service');
const Session      = require('../models/Session.model');

/**
 * POST /api/sessions
 * Create a new interview session and ask the first question.
 * Body: { userId: string, role: string }
 */
exports.createSession = async (req, res, next) => {
  try {
    const { userId: requestedUserId, role } = req.body;
    const userId = req.user?.id || requestedUserId;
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

/**
 * POST /api/sessions/:sessionId/answer
 * Submit a text transcript as final answer (backend-only testing and fallback mode).
 * Body: { transcript: string }
 */
exports.submitAnswer = async (req, res, next) => {
  try {
    const { transcript } = req.body || {};
    if (!transcript || !String(transcript).trim()) {
      return res.status(400).json({ error: 'transcript is required' });
    }

    await orchestrator.handleAnswer(req.params.sessionId, String(transcript).trim());
    const session = await Session.findById(req.params.sessionId);

    return res.status(202).json({
      sessionId: req.params.sessionId,
      state: session?.state || 'UNKNOWN',
      accepted: true,
    });
  } catch (err) {
    next(err);
  }
};
