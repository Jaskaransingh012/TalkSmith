const mongoose = require('mongoose');

const transcriptSchema = new mongoose.Schema({
  questionId: { type: String },
  text:       { type: String },
  recordedAt: { type: Date },
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  userId:          { type: String, required: true, index: true },
  role:            { type: String, required: true },
  state:           { type: String, required: true },
  startedAt:       { type: Date, default: Date.now },
  questions:       { type: [mongoose.Schema.Types.Mixed], default: [] },
  currentQuestion: { type: mongoose.Schema.Types.Mixed, default: null },
  evaluations:     { type: [mongoose.Schema.Types.Mixed], default: [] },
  transcripts:     { type: [transcriptSchema], default: [] },
  report:          { type: mongoose.Schema.Types.Mixed, default: null },
  costLedger:      { type: mongoose.Schema.Types.Mixed, default: null },
  createdAt:       { type: Date, default: Date.now },
  completedAt:     { type: Date },
  // Audio TTL: raw audio chunks expire after 24 hours (Rule 7)
  audioExpiresAt:  {
    type:    Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    index:   { expires: 0 }, // MongoDB TTL on this field if needed
  },
});

module.exports = mongoose.model('Session', sessionSchema);
