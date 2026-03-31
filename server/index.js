/**
 * TalkSmith — Real-Time AI Interview Platform
 * Backend Bootstrap: Express + Socket.IO + MongoDB
 * Version: 2.0 (Post-Architecture Consolidation)
 *
 * This file is the ONLY entry point for the application.
 * Features:
 *   - Real-time audio streaming (WebSocket)
 *   - AI voice questions (TTS)
 *   - Live transcription (STT)
 *   - Adaptive interview difficulty
 *   - Deterministic grading & evaluation
 *   - Comprehensive reporting
 *
 * Start with: npm start  OR  npm run dev
 */

require('dotenv').config();

const express         = require('express');
const http            = require('http');
const { Server }      = require('socket.io');
const mongoose        = require('mongoose');
const cors            = require('cors');
const helmet          = require('helmet');
const cookieParser    = require('cookie-parser');

const env             = require('./config/env');                     // Zod-validated
const InterviewGateway = require('./websocket/interview.gateway');
const authRoutes      = require('./routes/auth.routes');
const sessionRoutes   = require('./routes/session.routes');
const reportRoutes    = require('./routes/report.routes');
const errorHandler    = require('./middlewares/errorHandler.middleware');
const logger          = require('./utils/logger');

// ── Express app ──────────────────────────────────────────────────────────────
const app    = express();
const server = http.createServer(app);

// ── Socket.IO ────────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin:  process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
  },
  maxHttpBufferSize: 1e7, // 10 MB — accommodate audio chunk payloads
});

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(helmet());
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

// ── REST Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reports',  reportRoutes);

app.get('/health', (_req, res) =>
  res.json({ status: 'ok', ts: new Date().toISOString() })
);

// ── Error Handler (must be last) ─────────────────────────────────────────────
app.use(errorHandler);

// ── WebSocket Gateway ────────────────────────────────────────────────────────
// Gateway registers itself with the orchestrator via setGateway()
new InterviewGateway(io);

// ── MongoDB + Server Start ───────────────────────────────────────────────────
mongoose
  .connect(env.MONGO_URI)
  .then(() => {
    logger.info('✅ MongoDB connected');
    server.listen(env.PORT, () => {
      logger.info(`🚀 TalkSmith backend running on port ${env.PORT}`);
    });
  })
  .catch((err) => {
    logger.error('❌ MongoDB connection failed:', { message: err.message });
    process.exit(1);
  });
