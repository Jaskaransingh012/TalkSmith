const InterviewSession = require("../models/InterviewSession.model.js");
const User = require("../models/User.model.js");
const { aggregateSkills } = require("./skillAggregator");
const { calculateReadiness } = require("./readinessEngine");
const { analyzeTrend } = require("./trendAnalyzer");

const clamp = (value, min = 0, max = 1) => {
    return Math.max(min, Math.min(max, value));
};

const toQuestionScore = (answer) => {
    const semanticScore = Math.max(answer?.semanticScore ?? 0, 0);

    if (typeof answer?.finalScore === "number") {
        return Number(Math.max(answer.finalScore, 0));
    }

    if (answer?.gradeType === "FULL") return semanticScore;
    if (answer?.gradeType === "LOW_CONFIDENCE") return semanticScore * 0.7;
    if (answer?.gradeType === "PARTIAL") return semanticScore * 0.4;
    return 0;
};

const mapLegacyReadiness = (readiness) => {
    if (readiness === "READY") return "READY";
    if (readiness === "ALMOST_READY") return "NEEDS_WORK";
    if (readiness === "NEEDS_IMPROVEMENT") return "NEEDS_WORK";
    return "NOT_READY";
};

const buildFeedback = (answer) => {
    if (answer.gradeType === "NO_GRADE") {
        return {
            summary: "Answer does not address the question.",
            importantPoints: [
                "The response is irrelevant or nonsensical.",
                "Focus on answering the actual concept being asked."
            ]
        };
    }

    if (answer.gradeType === "LOW_CONFIDENCE") {
        return {
            summary: "Answer touches the topic but shows misunderstanding.",
            importantPoints: [
                "Clarify core definitions.",
                "Avoid vague or generic explanations."
            ]
        };
    }

    if (answer.gradeType === "PARTIAL") {
        return {
            summary: "Answer is partially relevant but lacks complete coverage.",
            importantPoints: [
                "Cover key concepts more completely.",
                "Strengthen explanation with clearer technical depth."
            ]
        };
    }

    return {
        summary: "Answer is relevant and mostly correct.",
        importantPoints: [
            "Add concrete examples.",
            "Improve technical precision."
        ]
    };
};

const generateInterviewSummary = async (sessionInput, options = {}) => {
    const role = options.role || "junior";
        const session =
            sessionInput && typeof sessionInput === "object" && sessionInput._id
                ? sessionInput
                : await InterviewSession.findById(sessionInput);
    if (!session) {
        throw new Error("Session not found");
    }
    if (session.status !== "COMPLETED") {
        throw new Error("Interview not completed yet");
    }

    const totalQuestions = session.questions.length;
    const answeredQuestions = session.answers.length;
    const startedAt = session.startedAt;
    const endedAt = session.endedAt || session.completedAt;

    const durationInMinutes = endedAt && startedAt
        ? Math.ceil((endedAt.getTime() - startedAt.getTime()) / 60000)
        : null;

    const totalQuestionsSafe = Math.max(totalQuestions, 1);
    const normalizedScores = session.answers.map((answer) => {
        const score = Number(toQuestionScore(answer).toFixed(2));
        return { answer, score };
    });

    const totalScore = normalizedScores.reduce((sum, item) => sum + item.score, 0);
    const averageScore = totalScore / totalQuestionsSafe;

    const noGradeCount = session.answers.filter((a) => a.gradeType === "NO_GRADE").length;
    const gradedAnswers = session.answers.filter((a) =>
        a.gradeType === "FULL" || a.gradeType === "LOW_CONFIDENCE" || a.gradeType === "PARTIAL"
    );

    const gradedCoverage = gradedAnswers.length / totalQuestionsSafe;
    const noGradeRatio = noGradeCount / totalQuestionsSafe;

    let maxConsecutiveNoGrade = 0;
    let runningNoGrade = 0;
    for (const answer of session.answers) {
        if (answer.gradeType === "NO_GRADE") {
            runningNoGrade += 1;
            maxConsecutiveNoGrade = Math.max(maxConsecutiveNoGrade, runningNoGrade);
        } else {
            runningNoGrade = 0;
        }
    }

    const valuesForVariance = normalizedScores.map((item) => item.score);
    const variance = valuesForVariance.length
        ? valuesForVariance.reduce((sum, value) => {
            const delta = value - averageScore;
            return sum + delta * delta;
        }, 0) / valuesForVariance.length
        : 0;

    const stdDev = Math.sqrt(variance);
    const consistencyScore = clamp(1 - (stdDev / 2.5));

    const fullCount = session.answers.filter((a) => a.gradeType === "FULL").length;
    const partialCount = session.answers.filter((a) => a.gradeType === "PARTIAL").length;
    const lowConfidenceCount = session.answers.filter((a) => a.gradeType === "LOW_CONFIDENCE").length;

    const fullRatio = fullCount / totalQuestionsSafe;
    const partialRatio = partialCount / totalQuestionsSafe;
    const lowConfidenceRatio = lowConfidenceCount / totalQuestionsSafe;

    const similaritySamples = session.answers
        .map((a) => Number(a.semanticSimilarity ?? 0))
        .filter((value) => Number.isFinite(value));
    const avgSimilarity = similaritySamples.length
        ? similaritySamples.reduce((sum, value) => sum + value, 0) / similaritySamples.length
        : 0;

    const skillBreakdown = aggregateSkills(session.answers, session.questions);

    const readinessResult = calculateReadiness({
        averageScore,
        noGradeRatio,
        gradedCoverage,
        maxConsecutiveNoGrade,
        consistencyScore,
        skillBreakdown
    }, role);

    const confidenceComposite = clamp(
        avgSimilarity * 0.45 +
        consistencyScore * 0.3 +
        fullRatio * 0.2 +
        partialRatio * 0.08 +
        lowConfidenceRatio * 0.04 -
        noGradeRatio * 0.25
    );

    let confidenceLevel = "LOW";
    if (confidenceComposite >= 0.7) {
        confidenceLevel = "HIGH";
    } else if (confidenceComposite >= 0.45) {
        confidenceLevel = "MEDIUM";
    }

    // Deterministic confidence calibration refinement.
    if (
        readinessResult.readiness !== "NOT_READY" &&
        gradedCoverage > 0.9 &&
        noGradeRatio < 0.1 &&
        variance < 0.5
    ) {
        confidenceLevel = "HIGH";
    }

    let trend = { trend: "INSUFFICIENT_DATA" };
    let performanceHistorySize = 0;

    const user = await User.findById(session.userId);
    if (user) {
        const baseHistory = Array.isArray(user.performanceHistory)
            ? user.performanceHistory
            : [];

        const syntheticHistory = [
            ...baseHistory,
            {
                averageScore: Number(averageScore.toFixed(2)),
                readiness: readinessResult.readiness
            }
        ];

        trend = analyzeTrend(syntheticHistory);
        performanceHistorySize = syntheticHistory.length;
    }

    return {
        sessionId: session._id,
        interviewType: session.interviewType,
        startedAt,
        completedAt: endedAt || null,
        durationInMinutes,
        stats: {
            totalQuestions,
            answeredQuestions
        },
        answers: session.answers.map((a) => ({
            questionIndex: a.questionIndex,
            question: a.question,
            questionSkills: a.questionSkills ?? [],
            answer: a.answer,
            relevance: a.relevance ?? null,
            relevanceConfidence: a.relevanceConfidence ?? null,
            semanticSimilarity: a.semanticSimilarity ?? null,
            semanticScore: a.semanticScore ?? null,
            semanticLabel: a.semanticLabel ?? null,
            finalScore: a.finalScore ?? null,
            gradeType: a.gradeType ?? "NO_GRADE",
            gradeReason: a.gradeReason ?? null,
            aiScore: a.aiScore ?? null,
            aiFeedback: buildFeedback(a)
        })),
        skillBreakdown,
        trend,
        overall: {
            averageScore: Number(averageScore.toFixed(2)),
            readiness: readinessResult.readiness,
            legacyReadiness: mapLegacyReadiness(readinessResult.readiness),
            totalScore: Number(totalScore.toFixed(2)),
            coveragePercentage: Number((gradedCoverage * 100).toFixed(1)),
            noGradeRatio: Number(noGradeRatio.toFixed(3)),
            consistencyScore: Number(consistencyScore.toFixed(3)),
            confidenceLevel,
            verdictReasons: readinessResult.verdictReasons,
            role,
            readinessThreshold: readinessResult.readyThreshold,
            performanceHistorySize
        }
    };
};

module.exports = {
    generateInterviewSummary
};