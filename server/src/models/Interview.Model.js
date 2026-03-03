const { Mongoose } = require("mongoose");

const interviewSchema = new Mongoose.schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Medium',
        required: true
    },
    duration: {
        type: String,
        required: true
    },
    questions: [{
        type: Mongoose.Schema.Types.ObjectId,
        ref: 'Question'
    }],
    numQuestions: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ['coding', 'general'],
        required: true
    }
})


module.exports=mongoose.model("Interview",interviewSchema);