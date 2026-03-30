import mongoose from "mongoose";
import questionModel from "./question.model.js";

const interviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title:{
        type: String,
        default: 'Untitled Interview',
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium',
    },
    status: {
        type: String,
        enum: ['scheduled', 'in-progress', 'completed'],
        default: 'scheduled',
    },
    questions: [questionModel.schema],
    currentQuestionIndex:{
        type: Number,
        default: -1, // -1 means not started yet
    },
    overallFeedback: {
        type: String,
        default: '',
    },
    overallScore: {
        type: Number,
        min: 0,
        max: 100,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    scheduledAt: Date,
    completedAt: Date,
})


export default mongoose.model("Interview", interviewSchema);