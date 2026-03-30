import interviewModel from "../../models/interview.model.js";
import userModel from "../../models/user.model.js";
import { getQuestionsForInterview } from "./questions.controller.js";
import clerkClient from "@clerk/clerk-sdk-node";

export const createInterview = async (req, res) => {



    try {
        const clerkId = req.auth.sub;
        if (!clerkId) {
            throw new Error("Unauthorized");
        }

        const user = await userModel.findOne({
            clerkId
        })

        if (!user) {
            throw new Error("User not found");
        }

        const { skills, difficulity, title } = req.body;




        const questions = await getQuestionsForInterview(skills, difficulity);
        questions.replace(/\n/g, ""); // Remove newlines if any
        questions.replace("```json", "");
        questions.replace("```", "");


        const questionArray = JSON.parse(questions);

       const interview = await interviewModel.create({
        user: user._id,
        title,
        difficulty: difficulity,
        questions: questionArray,
       })


        res.json({
            success: true,
            interview: interview
        });





    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            success: false,
            message: "Interview creation failed",
            error: error.message,
        });
    }

}


export const getInterviews = async (req, res) => { 
try {
    const clerkId = req.auth.sub;
    if(!clerkId){
        throw new Error("Unauthorized");
    }
    const user = await userModel.findOne({
        clerkId
    })
    if(!user) {
        throw new Error("User not found");
    }

    const interviews = await interviewModel.find({
        user: user._id
    }).sort({createdAt: -1});

    res.json({
        success: true,
        interviews
    })
} catch (error) {
    console.log(error.message);
    res.status(500).json({
        success: false,
        message: "Failed to fetch interviews",
        error: error.message,
    });
}


}


export const getInterviewById = async (req, res) => {
    try {
        const clerkId = req.auth.sub;
         if (!clerkId) {
            throw new Error("Unauthorized");
        }

        const user = await userModel.findOne({
            clerkId
        })

        if (!user) {
            throw new Error("User not found");
        }
        const {id} = req.params;
        if(!id) {
            return res.status(404).json({
                success: false,
                message: "Interview Not found"
            })
        }

        const interview = await interviewModel.findById(id);

        if(!interview || interview.user.toString() !== user._id.toString()) {
            return res.status(404).json({
                success: false,
                message: "Interview Not found"
            })
        }

        res.json({
            success: true,
            interview: interview
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch interview",
            error: error.message,
        });
    }

 }


