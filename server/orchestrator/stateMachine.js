const STATES = {
  SESSION_CREATED:      'SESSION_CREATED',
  ASKING_QUESTION:      'ASKING_QUESTION',
  LISTENING:            'LISTENING',
  TRANSCRIBING_PARTIAL: 'TRANSCRIBING_PARTIAL',
  EVALUATING:           'EVALUATING',
  GENERATING_FOLLOWUP:  'GENERATING_FOLLOWUP',
  SYNTHESIZING_TTS:     'SYNTHESIZING_TTS',
  WAITING_NEXT_ANSWER:  'WAITING_NEXT_ANSWER',
  FINALIZING_REPORT:    'FINALIZING_REPORT',
  COMPLETED:            'COMPLETED',
  ABORTED:              'ABORTED',
};

// Valid transitions: from state → allowed next states
const TRANSITIONS = {
  SESSION_CREATED:      ['ASKING_QUESTION', 'ABORTED'],
  ASKING_QUESTION:      ['SYNTHESIZING_TTS', 'LISTENING', 'ABORTED'],
  SYNTHESIZING_TTS:     ['ASKING_QUESTION', 'ABORTED'],
  LISTENING:            ['TRANSCRIBING_PARTIAL', 'ABORTED'],
  TRANSCRIBING_PARTIAL: ['EVALUATING', 'ABORTED'],
  EVALUATING:           ['GENERATING_FOLLOWUP', 'FINALIZING_REPORT', 'ABORTED'],
  GENERATING_FOLLOWUP:  ['SYNTHESIZING_TTS', 'ABORTED'],
  WAITING_NEXT_ANSWER:  ['TRANSCRIBING_PARTIAL', 'ABORTED'],
  FINALIZING_REPORT:    ['COMPLETED', 'ABORTED'],
  COMPLETED:            [],
  ABORTED:              [],
};

/**
 * Validate and return nextState. Throws if the transition is invalid.
 * @param {string} currentState
 * @param {string} nextState
 * @returns {string} nextState
 */
function transition(currentState, nextState) {
  const allowed = TRANSITIONS[currentState];
  if (!allowed) {
    throw new Error(`FSM: Unknown state "${currentState}"`);
  }
  if (!allowed.includes(nextState)) {
    throw new Error(
      `FSM: Invalid transition "${currentState}" → "${nextState}". Allowed: [${allowed.join(', ')}]`
    );
  }
  return nextState;
}

module.exports = { STATES, TRANSITIONS, transition };
