const mongoose = require("mongoose");
const InterviewSession = require("../src/models/InterviewSession");
const QUESTIONS = require("../utils/interviewQuestions");
const { scoreAnswerWithAI } = require("../services/aiScoring.service");
const { checkRelevance } = require("../services/hfRelevance.service");
const { scoreAnswer } = require("../services/hfScoring.service");
const { validateSkills } = require("../src/utils/skillValidator");

const {
  generateInterviewSummary
} = require("../services/interviewSummary.service");

const ALLOWED_ROLES = ["intern", "junior", "mid"];
const MAX_ANSWER_CHARS = 4000;

const getInterviewSummary = async (req, res) => {
  try {
    const { sessionId } = req.params;
    let role = req.user?.role || "junior";
    if (!ALLOWED_ROLES.includes(role)) {
      role = "junior";
    }

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const summary = await generateInterviewSummary(req.session || sessionId, { role });

    return res.status(200).json(summary);
  } catch (err) {
    return res.status(400).json({
      message: err.message
    });
  }
};

const submitAnswer = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { answer } = req.body;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    if (!answer) {
      return res.status(400).json({ message: "Answer is required" });
    }

    if (answer.length > MAX_ANSWER_CHARS) {
      return res.status(413).json({
        message: "Answer exceeds maximum allowed length"
      });
    }

    if (answer.trim().length < 5) {
      return res.status(400).json({ message: "Answer too short to evaluate" });
    }

    const session = req.session;

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.isFlaggedForAbuse) {
      return res.status(403).json({
        message: "Session flagged for repeated irrelevant submissions.",
      });
    }

    if (session.status !== "ASKING") {
      return res.status(400).json({ message: "Interview not active" });
    }

    const index = session.currentQuestionIndex;
    const questionItem = session.questions[index];
    const question =
      typeof questionItem === "string"
        ? questionItem
        : questionItem?.text || "";
    const questionSkills =
      typeof questionItem === "string"
        ? []
        : Array.isArray(questionItem?.skills)
          ? questionItem.skills
          : [];

    // 🚫 Prevent skipping or double answering
    if (session.answers.length !== index) {
      return res.status(400).json({ message: "Answer already submitted" });
    }

    const minRelevanceConfidence = 0.6;
    let relevanceResult = null;
    try {
      relevanceResult = await checkRelevance({
        question,
        answer
      });
    } catch (err) {
      console.warn("Relevance check failed:", err.message);
    }

    const relevanceLabel = relevanceResult?.label || "UNKNOWN";
    const relevanceConfidence = relevanceResult?.confidence ?? 0;
    let aiResult = null;
    let semanticScore = null;
    let similarity = 0;

    if (relevanceLabel !== "CONTRADICTION") {
      try {
        semanticScore = await scoreAnswer({
          question,
          answer
        });
        similarity = semanticScore?.similarity ?? 0;
      } catch (err) {
        console.warn("Semantic scoring failed:", err.message);
      }
    }

    let gradeType = "NO_GRADE";
    let gradeReason = null;
    let finalScore = 0;

    const baseSemanticScore = Math.max(semanticScore?.score ?? 0, 0);

    if (relevanceLabel === "CONTRADICTION") {
      gradeType = "NO_GRADE";
      gradeReason = "CONTRADICTION";
      finalScore = 0;
    } else if (similarity < 0.35) {
      // Sanity override: extremely low semantic similarity is always rejected.
      gradeType = "NO_GRADE";
      gradeReason = "LOW_SIMILARITY_SANITY";
      finalScore = 0;
    } else if (similarity < 0.55) {
      gradeType = "PARTIAL";
      gradeReason = "PARTIAL_SIMILARITY";
      finalScore = baseSemanticScore * 0.4;
    } else if (similarity < 0.75) {
      gradeType = "LOW_CONFIDENCE";
      gradeReason = "BORDERLINE_SIMILARITY";
      finalScore = baseSemanticScore * 0.7;
    } else {
      gradeType = "FULL";
      gradeReason = "STRONG_SIMILARITY";
      finalScore = baseSemanticScore;
    }

    // Relevance uncertainty cannot be treated as full confidence.
    if (
      gradeType === "FULL" &&
      (
        relevanceLabel === "NEUTRAL" ||
        relevanceLabel === "UNKNOWN" ||
        relevanceConfidence < minRelevanceConfidence
      )
    ) {
      gradeType = "LOW_CONFIDENCE";
      gradeReason =
        relevanceConfidence < minRelevanceConfidence
          ? "LOW_RELEVANCE_CONFIDENCE"
          : "NEUTRAL_RELEVANCE";
      finalScore = baseSemanticScore * 0.7;
    }

    finalScore = Number(Math.max(0, finalScore).toFixed(2));

    const shouldScore = gradeType === "FULL";

    // Abuse detection logic (must run after gradeType is computed)
    if (gradeType === "NO_GRADE") {
      session.consecutiveNoGradeCount += 1;
    } else {
      session.consecutiveNoGradeCount = 0;
    }

    if (session.consecutiveNoGradeCount >= 3) {
      session.isFlaggedForAbuse = true;
    }

    if (shouldScore) {
      try {
        aiResult = await scoreAnswerWithAI({
          question,
          answer
        });
      } catch (err) {
        console.warn("AI scoring failed:", err.message);
      }
    }

    session.answers.push({
      questionIndex: index,
      question,
      questionSkills,
      answer,
      relevance: relevanceLabel,
      relevanceConfidence,
      semanticSimilarity: similarity || 0,
      semanticScore: semanticScore?.score ?? null,
      semanticLabel: semanticScore?.label ?? null,
      aiScore: shouldScore ? aiResult?.scores || null : null,
      aiFeedback: shouldScore ? aiResult?.feedback || null : null,
      gradeType,
      gradeReason,
      finalScore
    });

    session.currentQuestionIndex++;
    session.lastQuestionAt = new Date();

    // ✅ Completion
    if (session.currentQuestionIndex >= session.questions.length) {
      session.status = "COMPLETED";
      session.endedAt = new Date();
    }

    await session.save();

    return res.json({
      message:
        session.status === "COMPLETED"
          ? "Interview completed"
          : "Answer saved",
      relevance: relevanceLabel,
      relevanceConfidence,
      similarity,
      score: finalScore,
      gradeType,
      gradeReason,
      scored: shouldScore
    });

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const startInterview = async (req, res) => {
  try {
    const {
      primarySkill,
      supportingSkills = [],
      experienceLevel,
      focus
    } = req.body || {};

    if (!primarySkill || !experienceLevel || !focus) {
      return res.status(400).json({
        message: "Invalid interview configuration",
        required: ["primarySkill", "experienceLevel", "focus"]
      });
    }

    const questionSet = QUESTIONS[focus];
    if (!questionSet) {
      return res.status(400).json({ message: "Invalid interview focus" });
    }

    const normalizedQuestions = questionSet.map((item) => {
      if (typeof item === "string") {
        return {
          text: item,
          skills: ["communication"]
        };
      }

      const skills = Array.isArray(item?.skills) ? item.skills : [];
      if (!validateSkills(skills)) {
        throw new Error(`Invalid skill tags in question seed for focus: ${focus}`);
      }

      return {
        text: item.text,
        skills
      };
    });

    const userId = req.user?.id;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const session = await InterviewSession.create({
      userId,
      interviewType: focus,
      questions: normalizedQuestions,
      status: "ASKING"
    });

    return res.status(201).json({
      message: "Interview session started",
      sessionId: session._id
    });

  } catch (err) {
    console.error("❌ Interview session error:", err);
    return res.status(500).json({
      message: "Failed to start interview",
      error: err.message
    });
  }
};

const fetchCurrentQuestion = async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ message: "Invalid sessionId" });
    }

    const session = req.session;
    const question = session?.questions?.[session.currentQuestionIndex] || null;

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    if (session.status !== "ASKING") {
      return res.status(400).json({ message: "Interview not active" });
    }

    if (!question) {
      return res.status(404).json({ message: "No more questions" });
    }

    session.lastQuestionAt = new Date();
    await session.save();

    const questionText =
      typeof question === "string"
        ? question
        : question?.text || null;

    const questionSkills =
      typeof question === "string"
        ? []
        : Array.isArray(question?.skills)
          ? question.skills
          : [];

    return res.status(200).json({
      question: questionText,
      questionSkills
    });

  } catch (err) {
    console.error("❌ Fetch question error:", err);
    return res.status(500).json({
      message: "Failed to fetch question",
      error: err.message
    });
  }
};

module.exports = {
  startInterview,
  fetchCurrentQuestion,
  submitAnswer,
  getInterviewSummary
};
