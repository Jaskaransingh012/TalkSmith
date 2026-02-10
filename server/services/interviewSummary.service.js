const InterviewSession = require("../src/models/InterviewSession");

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

    return {
        summary: "Answer is relevant and mostly correct.",
        importantPoints: [
            "Add concrete examples.",
            "Improve technical precision."
        ]
    };
};

const generateInterviewSummary = async (sessionId) => {
    const session = await InterviewSession.findById(sessionId);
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

    const gradedAnswers = session.answers.filter(
        (a) => a.gradeType && a.gradeType !== "NO_GRADE"
    );

    const averageScore =
        gradedAnswers.reduce((sum, a) => sum + (a.finalScore ?? 0), 0) /
        Math.max(gradedAnswers.length, 1);

    let readiness = "NOT_READY";
    if (averageScore >= 3.5) {
        readiness = "READY";
    } else if (averageScore >= 2) {
        readiness = "NEEDS_WORK";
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
        overall: {
            averageScore: Number(averageScore.toFixed(2)),
            readiness
        }
    };
};

module.exports = {
    generateInterviewSummary
};