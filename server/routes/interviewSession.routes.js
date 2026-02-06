const express=require("express");
const routes=express.Router();

const{
    startInterview,
    fetchCurrentQuestion
}=require("../controllers/interviewSession.controller");

router.post("/start",startInterview);
router.get("/:sessoinId/question",fetchCurrentQuestion);

module.exports=router;