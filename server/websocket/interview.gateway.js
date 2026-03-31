/**
 * InterviewGateway — WebSocket event handler
 *
 * Responsibilities (ONLY these — per Rule 2):
 *   1. Authenticate the connection
 *   2. Validate incoming events
 *   3. Call a single orchestrator method
 *   4. Emit the result back to the client
 *
 * Forbidden here: state changes, AI calls, business logic.
 */

const orchestrator = require('../orchestrator/interviewOrchestrator.service');
const sttProvider  = require('../providers/stt/sttProvider');
const logger       = require('../utils/logger');

class InterviewGateway {
  /**
   * @param {import('socket.io').Server} io
   */
  constructor(io) {
    this.io             = io;
    this.activeSessions = new Map(); // sessionId → { socket, sttStream }
    orchestrator.setGateway(this);
    this._registerEvents();
  }

  // ── Event Registration ───────────────────────────────────────────────────────

  _registerEvents() {
    this.io.on('connection', (socket) => {
      logger.info(`[WS] Client connected: ${socket.id}`);

      socket.on('join_session', (payload) => this._onJoin(socket, payload));
      socket.on('audio_chunk',  (payload) => this._onAudioChunk(socket, payload));
      socket.on('answer_complete', (payload) => this._onAnswerComplete(socket, payload));
      socket.on('abort_session',   (payload) => this._onAbort(socket, payload));

      socket.on('disconnect', () => {
        logger.info(`[WS] Client disconnected: ${socket.id}`);
        // Clean up any open STT stream associated with this socket
        for (const [sessionId, entry] of this.activeSessions.entries()) {
          if (entry.socket.id === socket.id) {
            this._closeSTTStream(sessionId);
          }
        }
      });
    });
  }

  // ── Event Handlers ───────────────────────────────────────────────────────────

  async _onJoin(socket, { sessionId, token } = {}) {
    try {
      if (!sessionId) throw new Error('sessionId is required');
      // TODO: validate JWT token before joining
      socket.join(sessionId);
      this.activeSessions.set(sessionId, { socket, sttStream: null });
      socket.emit('session_joined', { sessionId, state: 'LISTENING' });
      logger.info(`[WS] Socket ${socket.id} joined session ${sessionId}`);
    } catch (err) {
      socket.emit('error', { code: 'JOIN_FAILED', message: err.message });
    }
  }

  async _onAudioChunk(socket, { sessionId, chunk } = {}) {
    try {
      if (!sessionId || !chunk) return;
      const entry = this.activeSessions.get(sessionId);
      if (!entry) return;

      // Lazily initialize the STT streaming connection per-session
      if (!entry.sttStream) {
        entry.sttStream = sttProvider.transcribeStream();

        entry.sttStream.on('data', async (data) => {
          const result = data.results?.[0];
          if (!result) return;
          const transcript = result.alternatives?.[0]?.transcript;
          if (!transcript) return;

          if (result.isFinal) {
            await orchestrator.handleAnswer(sessionId, transcript).catch((err) => {
              logger.error(`[WS] handleAnswer error: ${err.message}`);
              orchestrator.abortSession(sessionId, err.message);
            });
          } else {
            await orchestrator.handlePartialTranscript(sessionId, transcript).catch((err) => {
              logger.warn(`[WS] handlePartialTranscript error: ${err.message}`);
            });
          }
        });

        entry.sttStream.on('error', (err) => {
          logger.error(`[STT] Stream error on session ${sessionId}: ${err.message}`);
          orchestrator.abortSession(sessionId, `STT stream error: ${err.message}`);
        });
      }

      entry.sttStream.write(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    } catch (err) {
      logger.error(`[WS] audio_chunk error: ${err.message}`);
    }
  }

  async _onAnswerComplete(socket, { sessionId } = {}) {
    try {
      if (!sessionId) return;
      this._closeSTTStream(sessionId);
    } catch (err) {
      logger.error(`[WS] answer_complete error: ${err.message}`);
    }
  }

  async _onAbort(socket, { sessionId, reason } = {}) {
    try {
      if (!sessionId) return;
      await orchestrator.abortSession(sessionId, reason || 'client_abort');
      this._closeSTTStream(sessionId);
      this.activeSessions.delete(sessionId);
    } catch (err) {
      logger.error(`[WS] abort_session error: ${err.message}`);
    }
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

  _closeSTTStream(sessionId) {
    const entry = this.activeSessions.get(sessionId);
    if (entry?.sttStream) {
      try { entry.sttStream.end(); } catch (_) { /* ignore */ }
      entry.sttStream = null;
    }
  }

  /**
   * Emit an event to all sockets in a session room.
   * Called exclusively by InterviewOrchestrator — not by external code.
   *
   * @param {string} sessionId
   * @param {string} event
   * @param {object} data
   */
  emitToSession(sessionId, event, data) {
    this.io.to(sessionId).emit(event, data);
  }
}

module.exports = InterviewGateway;
