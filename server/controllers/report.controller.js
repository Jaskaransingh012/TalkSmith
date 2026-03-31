const Session = require('../models/Session.model');

/**
 * GET /api/reports/:sessionId
 * Retrieve the final interview report for a completed session.
 */
exports.getReport = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (!session.report) {
      return res.status(404).json({ error: 'Report not yet available. Session may still be in progress.' });
    }
    res.json(session.report);
  } catch (err) {
    next(err);
  }
};
