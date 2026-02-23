const WINDOW_MS=60*1000 //5 answers max in one minute
const MAX_REQUESTS=5;

const sessionRequestMap=new Map();

module.exports=function rateLimitMiddleware(req,res,next){
    const sessionId = req.params?.sessionId || req.body?.sessionId;
    const now = Date.now();

    if(!sessionId){
        return next();
    }
    const timestamps=sessionRequestMap.get(sessionId) || [];

    // Remove old timestamps outside window
    const validTimestamps = timestamps.filter(
        (ts) => now - ts < WINDOW_MS
    );

    validTimestamps.push(now);
    sessionRequestMap.set(sessionId, validTimestamps);

    if(validTimestamps.length>MAX_REQUESTS){
        return res.status(429).json({message:"Too many requests. Please wait before trying again."});
    }   
    next();
}