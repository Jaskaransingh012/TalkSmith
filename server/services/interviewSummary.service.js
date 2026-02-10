const InterviewSession = require("../src/models/InterviewSession");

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
            aiScore: a.aiScore ?? null,
            aiFeedback: a.aiFeedback ?? null
        })),
        note: "This is a basic summary. Future versions will include AI-generated feedback and scoring."
    };
};

module.exports = {
    generateInterviewSummary
};