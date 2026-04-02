import e from "express";
import { evaluateCodeByAi } from "../../helper/EvalutaeCodeByAi.js";
import { prompt } from "../../utils/prompt.js";



export const evaluateCode = async (req, res) => {
    try {

        const { question, code } = req.body;


        const promptEnter = prompt.evaluateCode(question, code);

        console.log("prompt", promptEnter);

        const response = await evaluateCodeByAi(promptEnter);
        response.replace(/\n/g, ""); // Remove newlines if any
        response.replace("```json", "");
        response.replace("```", "");


        const evalutaion = JSON.parse(response);

        res.json({
            success: true,
            evaluation: evalutaion
        });



    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to evaluate code",
            error: error.message,
        });
    }

 
}