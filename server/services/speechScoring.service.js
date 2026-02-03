function scoreSpeech(metrics){
    let confidence=10;
    let clarity=10;

    if(metrics.speakingRateWPM<90) confidence-=2;
    if(metrics.speakingRateWPM>180) confidence-=2;

    if(metrics.fillerCount>5) confidence-=2;
    if(metrics.fillerCount>10) confidence-=2;

    if(metrics.longPause>3) confidence-=2;
    if(metrics.totalPauseTime >5) confidence-=2;

    return {
        confidenceScore: Math.max(confidence,1),
        clarityScore: Math.max(clarity,1)
    };
}
module.export={scoreSpeech};
