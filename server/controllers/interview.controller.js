const fs = require("fs");
const { transcribeAudio } = require("../services/speechToText.service");
const { analyzeInterviewSpeech } = require("../services/interviewAnalysis.service");
const { answerQualityAnalysis } = require("../services/answerQuality.service");
const { generateAnswerFeedback } = require("../services/answerFeedback.service");
const { computeFinalInterviewScore } = require("../services/finalInterviewScore.service");

const MAX_TRANSCRIPT_CHARS = 4000;

const transcribeInterview = async (req, res) => {
  try {
    /* 1️⃣ Validate input */
    if (!req.file) {
      return res.status(400).json({ message: "Audio file required" });
    }

    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ message: "Interview question required" });
    }

    /* 2️⃣ Audio → Text */
    const transcriptData = await transcribeAudio(req.file.path);
    // Standard contract: { transcript, words }. Keep fallback for compatibility.
    const transcript = transcriptData?.transcript || transcriptData?.text;

    if (!transcript || !Array.isArray(transcriptData?.words)) {
      throw new Error("Invalid transcription output");
    }

    if (transcript.length > MAX_TRANSCRIPT_CHARS) {
      return res.status(413).json({
        message: "Transcript exceeds maximum allowed length"
      });
    }

    /* 3️⃣ Delivery / speech analysis */
    const deliveryAnalysis = analyzeInterviewSpeech({
      transcript,
      words: transcriptData.words
    });

    /* 4️⃣ Answer quality analysis (content-level, async-ready) */
    const answerQuality = await answerQualityAnalysis({
      transcript,
      question
      // llmClient can be injected later
    });

    /* 5️⃣ Human-readable content feedback */
    const answerFeedback = generateAnswerFeedback(answerQuality);

    /* 6️⃣ Final Interview Score (0–100) */
    const finalScore = computeFinalInterviewScore({
      delivery: deliveryAnalysis,
      answerQuality,
      star: deliveryAnalysis.star
    });

    /* 7️⃣ Final response (single response, clean contract) */
    return res.status(200).json({
      transcript,
      analysis: {
        delivery: deliveryAnalysis,
        answerQuality,
        answerFeedback,
        finalScore
      }
    });

  } catch (err) {
    console.error("❌ Interview transcription error:", err);
    return res.status(500).json({
      message: "Interview processing failed",
      error: err.message
    });

  } finally {
    /* 8️⃣ Always clean up uploaded file */
    if (req.file?.path) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("File cleanup error:", err);
      });
    }
  }
};

module.exports = { transcribeInterview };
