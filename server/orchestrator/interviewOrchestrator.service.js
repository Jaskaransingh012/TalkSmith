/**
 * InterviewOrchestrator — THE BRAIN
 *
 * All interview business flow logic lives here.
 * Controllers and WebSocket handlers may ONLY:
 *   1. Authenticate
 *   2. Validate inputs
 *   3. Call one method here
 *   4. Return/emit the result
 *
 * Forbidden elsewhere: state changes, AI call sequencing, business decisions.
 */

const { STATES, transition } = require('./stateMachine');
const auditEmitter            = require('./auditEmitter');
const Session                 = require('../models/Session.model');
const questionEngine          = require('../services/questionEngine.service');
const evaluationEngine        = require('../services/evaluationEngine.service');
const followUpGenerator       = require('../services/followUpGenerator.service');
const reportGenerator         = require('../services/reportGenerator.service');
const costLedger              = require('../services/costLedger.service');
const ttsProvider             = require('../providers/tts/ttsProvider');
const logger                  = require('../utils/logger');

const MAX_QUESTIONS = 6; // configurable per session in future

// WebSocket gateway is injected to avoid circular dependency
let wsGateway = null;

class InterviewOrchestrator {
  /**
   * Inject the WebSocket gateway after both are instantiated.
   * Called from server/index.js after InterviewGateway is created.
   */
  setGateway(gateway) {
    wsGateway = gateway;
  }

  // ── Private Helpers ──────────────────────────────────────────────────────────

  /**
   * Validate and execute an FSM state transition, then persist + audit.
   * @param {Session} session   — Mongoose document (will be mutated + saved)
   * @param {string}  nextState — Target state from STATES enum
   * @param {object}  [meta]    — Optional { provider, ...extra } for audit
   */
  async _transition(session, nextState, meta = {}) {
    const tStart    = Date.now();
    const fromState = session.state;

    // Throws if transition is invalid — caught by callers
    session.state = transition(fromState, nextState);
    await session.save();

    auditEmitter.emitTransition({
      sessionId:    session._id.toString(),
      userId:       session.userId,
      fromState,
      toState:      nextState,
      latencyMs:    Date.now() - tStart,
      providerUsed: meta.provider || null,
      metadata:     meta,
    });

    wsGateway?.emitToSession(session._id.toString(), 'state_change', {
      from:      fromState,
      to:        nextState,
      timestamp: new Date().toISOString(),
    });

    logger.info(`[FSM] ${session._id} ${fromState} → ${nextState}`);
  }

  // ── Public API ───────────────────────────────────────────────────────────────

  /**
   * Create a new interview session and ask the first question.
   * @param {string} userId
   * @param {string} role
   * @returns {Promise<Session>} the created session document
   */
  async startSession(userId, role) {
    const session = await Session.create({
      userId,
      role,
      state:       STATES.SESSION_CREATED,
      questions:   [],
      evaluations: [],
      transcripts: [],
      createdAt:   new Date(),
    });
    logger.info(`[Orchestrator] Session created: ${session._id} | role: ${role}`);
    await this.askNextQuestion(session._id.toString());
    return session;
  }

  /**
   * Synthesize and deliver the next question (or finalise if none remain).
   * @param {string} sessionId
   * @param {object} [followUpQuestion]  — pre-generated follow-up; null for foundation
   */
  async askNextQuestion(sessionId, followUpQuestion = null) {
    const session = await Session.findById(sessionId);
    if (!session) throw new Error(`Session not found: ${sessionId}`);

    // First question starts from SESSION_CREATED.
    // Follow-up path enters here from GENERATING_FOLLOWUP and should move to
    // SYNTHESIZING_TTS directly per FSM.
    if (session.state === STATES.SESSION_CREATED) {
      await this._transition(session, STATES.ASKING_QUESTION);
    }

    // Follow-up takes priority; otherwise advance through foundation pool
    const question = followUpQuestion || questionEngine.getNextFoundationQuestion(session);

    if (!question) {
      logger.info(`[Orchestrator] No more questions for session ${sessionId} — finalising`);
      return this.finalizeReport(sessionId);
    }

    session.questions.push(question);
    session.currentQuestion = question;
    await session.save();

    // Synthesize TTS audio
    await this._transition(session, STATES.SYNTHESIZING_TTS, { provider: 'tts' });
    let audioBuffer;
    try {
      audioBuffer = await ttsProvider.generate(question.text);
      costLedger.recordTTS(sessionId, question.text);
    } catch (err) {
      logger.error(`[TTS] Failed to synthesize question audio: ${err.message}`);
      // Deliver question as text-only if TTS fails — do not abort
      audioBuffer = null;
    }

    await this._transition(session, STATES.ASKING_QUESTION, { provider: 'tts' });

    wsGateway?.emitToSession(sessionId, 'question_audio', {
      questionId: question.id,
      text:       question.text,
      audio:      audioBuffer ? audioBuffer.toString('base64') : null,
    });

    await this._transition(session, STATES.LISTENING);
  }

  /**
   * Handle a partial (streaming) transcript from STT.
   * Transitions to TRANSCRIBING_PARTIAL on first partial.
   */
  async handlePartialTranscript(sessionId, partialText) {
    const session = await Session.findById(sessionId);
    if (!session) return;

    // Only transition once per listen phase
    if (session.state === STATES.LISTENING) {
      await this._transition(session, STATES.TRANSCRIBING_PARTIAL);
    }

    wsGateway?.emitToSession(sessionId, 'partial_transcript', {
      text:       partialText,
      isFinal:    false,
      confidence: null,
    });
  }

  /**
   * Handle a completed answer (final transcript from STT).
   * Runs evaluation + follow-up generation IN PARALLEL (Rule 5).
   */
  async handleAnswer(sessionId, finalTranscript) {
    const answerStart = Date.now();
    const session = await Session.findById(sessionId);
    if (!session)                throw new Error(`Session not found: ${sessionId}`);
    if (!session.currentQuestion) throw new Error('No active question on session');

    // Persist transcript
    session.transcripts.push({
      questionId: session.currentQuestion.id,
      text:       finalTranscript,
      recordedAt: new Date(),
    });
    await session.save();

    // Confirm final transcript to client
    wsGateway?.emitToSession(sessionId, 'partial_transcript', {
      text:    finalTranscript,
      isFinal: true,
    });

    // Final transcript may arrive directly from LISTENING (REST fallback)
    // or after prior partial updates from streaming STT.
    if (session.state === STATES.LISTENING) {
      await this._transition(session, STATES.TRANSCRIBING_PARTIAL);
    }

    await this._transition(session, STATES.EVALUATING);
    const evaluationStart = Date.now();

    // ── PARALLEL PIPELINE (Rule 5) ────────────────────────────────────────────
    const [evaluation, followUp] = await Promise.all([
      evaluationEngine.evaluate(session.currentQuestion, finalTranscript)
        .catch((err) => {
          logger.error(`[Eval] Evaluation failed: ${err.message}`);
          return null;
        }),
      followUpGenerator.generate(session.currentQuestion, finalTranscript, {})
        .catch((err) => {
          logger.error(`[FollowUp] Generation failed: ${err.message}`);
          return null;
        }),
    ]);
    // ─────────────────────────────────────────────────────────────────────────

    if (evaluation) {
      session.evaluations.push(evaluation);
      await session.save();
      const evaluationLatencyMs = Date.now() - evaluationStart;
      const endToEndLatencyMs = Date.now() - answerStart;

      wsGateway?.emitToSession(sessionId, 'evaluation_result', {
        ...evaluation,
        latency: {
          evaluationMs: evaluationLatencyMs,
          endToEndMs: endToEndLatencyMs,
          targetMs: 3000,
          withinTarget: endToEndLatencyMs <= 3000,
        },
      });

      wsGateway?.emitToSession(sessionId, 'latency_metric', {
        stage: 'answer_to_evaluation',
        evaluationMs: evaluationLatencyMs,
        endToEndMs: endToEndLatencyMs,
        targetMs: 3000,
      });
    }

    const shouldFinalize =
      session.questions.length >= MAX_QUESTIONS ||
      !questionEngine.getNextFoundationQuestion(session) && !followUp;

    if (shouldFinalize) {
      await this._transition(session, STATES.FINALIZING_REPORT);
      return this.finalizeReport(sessionId);
    }

    await this._transition(session, STATES.GENERATING_FOLLOWUP);
    await this.askNextQuestion(sessionId, followUp);
  }

  /**
   * Generate and persist the final interview report, then complete the session.
   */
  async finalizeReport(sessionId) {
    const session = await Session.findById(sessionId);
    if (!session) throw new Error(`Session not found: ${sessionId}`);

    // Guard: only transition if not already in FINALIZING_REPORT
    if (session.state !== STATES.FINALIZING_REPORT) {
      await this._transition(session, STATES.FINALIZING_REPORT);
    }

    const report = await reportGenerator.generate(session);
    session.report       = report;
    session.completedAt  = new Date();
    session.costLedger   = costLedger.getSummary(sessionId);
    await session.save();

    await this._transition(session, STATES.COMPLETED);

    wsGateway?.emitToSession(sessionId, 'session_completed', {
      reportId:       sessionId,
      recommendation: report.recommendation,
    });

    logger.info(`[Orchestrator] Session ${sessionId} COMPLETED. Recommendation: ${report.recommendation}`);
    costLedger.clear(sessionId);
    return report;
  }

  /**
   * Abort a session immediately. Safe to call from any non-terminal state.
   */
  async abortSession(sessionId, reason = 'unknown') {
    const session = await Session.findById(sessionId);
    if (!session) return;

    // Only abort if not already in a terminal state
    if (session.state === STATES.COMPLETED || session.state === STATES.ABORTED) return;

    try {
      await this._transition(session, STATES.ABORTED, { reason });
      costLedger.clear(sessionId);
      wsGateway?.emitToSession(sessionId, 'error', {
        code:    'SESSION_ABORTED',
        message: reason,
      });
    } catch (err) {
      logger.error(`[Orchestrator] Abort failed for session ${sessionId}: ${err.message}`);
    }
  }
}

module.exports = new InterviewOrchestrator();
