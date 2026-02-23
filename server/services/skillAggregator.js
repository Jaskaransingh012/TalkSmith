function aggregateSkills(answers = [], questions = []) {
  const skillMap = {};
  const questionMap = {};

  questions.forEach((question, index) => {
    if (!question) return;

    if (question._id && typeof question._id.toString === "function") {
      questionMap[question._id.toString()] = question;
    }

    if (question.id !== undefined && question.id !== null) {
      questionMap[String(question.id)] = question;
    }

    questionMap[`idx:${index}`] = question;
  });

  answers.forEach(answer => {
    let question = null;

    if (answer?.questionId !== undefined && answer?.questionId !== null) {
      const questionIdKey = String(answer.questionId);
      question = questionMap[questionIdKey] || null;
    }

    if (!question && typeof answer?.questionIndex === "number") {
      question = questionMap[`idx:${answer.questionIndex}`] || null;
    }

    if (!question || !Array.isArray(question.skills)) return;

    question.skills.forEach(skill => {
      if (!skillMap[skill]) {
        skillMap[skill] = { total: 0, count: 0 };
      }

      skillMap[skill].total += Number(answer.finalScore ?? answer.score ?? 0);
      skillMap[skill].count += 1;
    });
  });

  const result = {};

  Object.keys(skillMap).forEach(skill => {
    const avg = skillMap[skill].total / Math.max(skillMap[skill].count, 1);

    if (skillMap[skill].count < 2) {
      result[skill] = {
        average: Number(avg.toFixed(2)),
        level: "INSUFFICIENT_DATA"
      };
      return;
    }

    let level = "STRONG";
    if (avg < 2.5) level = "WEAK";
    else if (avg < 3.5) level = "MODERATE";

    result[skill] = {
      average: Number(avg.toFixed(2)),
      level
    };
  });

  return result;
}

module.exports = { aggregateSkills };
