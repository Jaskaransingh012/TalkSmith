const mongoose =require("mongoose");
const interviewSessionSchema= new mongoose.Schema(
    {
        userId:{
            type: mongoose.Schema.Types.ObjectId,
            ref:"User",
            required: true,
        },
        interviewType:{
            type: String,
            enum: ["dsa","hr","technical","mixed"],
            required: true,
        },
        status:{
            type:String,
            enum: ["ongoing","completed"],
            default:"ongoing",
        },
        currentQuestionIndex:{
            type:Number,
            default:0,
        },
        scoreSummary:{
            correctness:{type:Number,default:0},
            clarity:{type:Number,default:0},
            communication:{type:Number,default:0},
        },
        startedAt:{
            type:Date,
            default:Date.now,
        },
        endedAt:Date,
    },
    {timestamps:true}
);
module.exports=mongoose.model("InterviewSession",interviewSessionSchema);