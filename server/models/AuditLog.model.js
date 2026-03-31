const mongoose = require('mongoose');

/**
 * AuditLog — append-only, capped collection.
 * Every FSM state transition emits one document here.
 * Retention: 365 days (Rule 7). Never deleted within window.
 *
 * Schema matches the audit event shape from auditEmitter.emitTransition().
 */
const auditLogSchema = new mongoose.Schema({
  timestamp:    { type: String, required: true },
  sessionId:    { type: String, required: true, index: true },
  userId:       { type: String, default: null },
  fromState:    { type: String },
  toState:      { type: String },
  latencyMs:    { type: Number, default: 0 },
  providerUsed: { type: String, default: null },
  metadata:     { type: mongoose.Schema.Types.Mixed, default: {} },
}, {
  // Capped collection: 100MB max — wraps oldest entries when full.
  // Increase size for production workloads.
  capped: { size: 100 * 1024 * 1024, max: 1_000_000 },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
