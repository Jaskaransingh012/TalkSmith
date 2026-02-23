const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true
    },
    interviewType: {
      type: String,
      enum: ["dsa", "hr", "technical", "mixed"],
      required: true
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium"
    },
    skills: {
      type: [String],
      required: true,
      default: []
    }
  },
  { timestamps: true }
);

questionSchema.pre("save", function (next) {
  const { validateSkills } = require("../utils/skillValidator");
  if (!this.skills || this.skills.length === 0) {
    return next(new Error("Question must have at least one skill."));
  }
  if (!validateSkills(this.skills)) {
    return next(new Error("Invalid skill tag detected."));
  }
  next();
});

module.exports = mongoose.model("Question", questionSchema);
