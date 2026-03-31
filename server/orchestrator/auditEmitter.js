const { EventEmitter } = require('events');
const logger = require('../utils/logger');

class AuditEmitter extends EventEmitter {
  constructor() {
    super();
    // Lazy-load AuditLog to avoid circular dependency at require time
    this.on('state_transition', async (event) => {
      try {
        // Lazily require so model is available after mongoose connects
        const AuditLog = require('../models/AuditLog.model');
        await AuditLog.create(event);
        logger.info('[AUDIT]', event);
      } catch (err) {
        logger.error('[AUDIT] Failed to persist audit event:', { message: err.message });
      }
    });
  }

  /**
   * Emit a validated, structured audit event for every FSM state transition.
   *
   * @param {object} params
   * @param {string} params.sessionId
   * @param {string} params.userId
   * @param {string} params.fromState
   * @param {string} params.toState
   * @param {number} [params.latencyMs]
   * @param {string} [params.providerUsed]
   * @param {object} [params.metadata]
   */
  emitTransition({ sessionId, userId, fromState, toState, latencyMs, providerUsed, metadata = {} }) {
    const event = {
      timestamp: new Date().toISOString(),
      sessionId,
      userId: userId ?? null,
      fromState,
      toState,
      latencyMs: latencyMs ?? 0,
      providerUsed: providerUsed ?? null,
      metadata,
    };
    this.emit('state_transition', event);
  }
}

module.exports = new AuditEmitter();
