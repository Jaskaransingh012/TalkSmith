/* 
Responsibilities:

manage interview state

trigger scoring

generate follow-ups

control flow
*/
console.log("Interview Orchestrator service initialized");
class InterviewOrchestrator {
    async startSession(userId,role){
        const session=await Session.create({
            userId,
            role,
            state:"SESSION_CREATED",
            history:[]
        })
        await this.askNextQuestion(session.id);
    }
    async askNextQuestion(sessionId){
        const session = await Session.findById(sessionId);
        session.state="ASKING_QUESTION";
        const question = await QuestionBank.getNextQuestion(session.history);
        const audio=await ttsProvider.generate(question.text);
        websocketGateway.emit(sessionId,"question_audio",{
            question,
            audio
        });
        session.state="LISTENING_ANSWER";
    }
    async handleAnswer(sessionId,transcript){
        const session=await Session.findById(sessionId);
        session.state="EVALUATING_ANSWER";
        const evaluation=await evalutaionEngine.evaluate(
            session.currentQuestion,
            transcript
        );
        const followup=await followupGenerator.generate(
            session.currentQuestion,
            transcript,
            evaluation
        );
        session.state="GENERATING_FOLLOWUP";

        await this.askNextQuestion(sessionId,followupGenerator);
    }
}
module.exports=new InterviewOrchestrator();