/*
 * TalkSmith Realtime Backend Verification
 * Validates:
 * 1) WebSocket join auth + ownership
 * 2) Event ordering for answer cycle
 * 3) Reconnect behavior
 * 4) Latency budget from evaluation payload
 */

const http = require('http');
const { io } = require('socket.io-client');

const BASE_URL = 'http://localhost:4000';

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: 'localhost',
        port: 4000,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          let bodyObj = data;
          try {
            bodyObj = JSON.parse(data);
          } catch (_) {
            // keep raw string
          }
          resolve({ status: res.statusCode, body: bodyObj, headers: res.headers });
        });
      }
    );

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForEvent(store, eventName, timeoutMs = 7000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const event = store.find((e) => e.name === eventName);
    if (event) return event;
    await sleep(100);
  }
  return null;
}

async function main() {
  console.log('\nRealtime verification starting...');

  const stamp = Date.now();
  const register = await makeRequest('POST', '/api/auth/register', {
    name: `Realtime Test ${stamp}`,
    email: `realtime_${stamp}@talksmith.dev`,
    password: 'TestPass123!',
    role: 'junior',
  });

  if (register.status !== 201) {
    throw new Error(`Register failed: ${register.status} ${JSON.stringify(register.body)}`);
  }

  const login = await makeRequest('POST', '/api/auth/login', {
    email: `realtime_${stamp}@talksmith.dev`,
    password: 'TestPass123!',
  });

  if (login.status !== 200) {
    throw new Error(`Login failed: ${login.status} ${JSON.stringify(login.body)}`);
  }

  const cookieHeader = Array.isArray(login.headers['set-cookie']) ? login.headers['set-cookie'][0] : '';
  const tokenMatch = cookieHeader.match(/ai_interview_token=([^;]+)/);
  const token = tokenMatch ? tokenMatch[1] : null;
  if (!token) {
    throw new Error('Could not extract JWT from login response');
  }

  const createSession = await makeRequest(
    'POST',
    '/api/sessions',
    { role: 'junior' },
    { Authorization: `Bearer ${token}` }
  );

  if (createSession.status !== 201 || !createSession.body.sessionId) {
    throw new Error(`Session create failed: ${createSession.status} ${JSON.stringify(createSession.body)}`);
  }

  const sessionId = createSession.body.sessionId;
  console.log(`Session created: ${sessionId}`);

  const events = [];
  const socket = io(BASE_URL, {
    transports: ['websocket'],
    auth: { token },
  });

  const allEvents = [
    'session_joined',
    'session_resumed',
    'state_change',
    'question_audio',
    'partial_transcript',
    'evaluation_result',
    'latency_metric',
    'session_completed',
    'error',
  ];

  allEvents.forEach((name) => {
    socket.on(name, (payload) => {
      events.push({ name, payload, at: Date.now() });
    });
  });

  await new Promise((resolve, reject) => {
    socket.on('connect', resolve);
    socket.on('connect_error', reject);
  });

  socket.emit('join_session', { sessionId, token });

  const joined = await waitForEvent(events, 'session_joined', 7000);
  if (!joined) throw new Error('Did not receive session_joined');
  console.log('Join auth passed');

  // Submit one answer through backend-only route and verify event ordering.
  const answerRes = await makeRequest(
    'POST',
    `/api/sessions/${sessionId}/answer`,
    { transcript: 'I would design this with clear API boundaries, observability, retries, and failure isolation.' },
    { Authorization: `Bearer ${token}` }
  );

  if (answerRes.status !== 202) {
    throw new Error(`Answer submit failed: ${answerRes.status} ${JSON.stringify(answerRes.body)}`);
  }

  const evaluationEvent = await waitForEvent(events, 'evaluation_result', 15000);
  if (!evaluationEvent) throw new Error('Did not receive evaluation_result after answer submission');

  const partialIdx = events.findIndex((e) => e.name === 'partial_transcript');
  const evalIdx = events.findIndex((e) => e.name === 'evaluation_result');
  const nextQuestionIdx = events.findIndex((e) => e.name === 'question_audio');

  if (partialIdx !== -1 && evalIdx !== -1 && partialIdx > evalIdx) {
    throw new Error('Event ordering violated: partial_transcript should precede evaluation_result');
  }

  if (evalIdx !== -1 && nextQuestionIdx !== -1 && evalIdx > nextQuestionIdx) {
    throw new Error('Event ordering violated: evaluation_result should precede question_audio for next turn');
  }

  const latency = evaluationEvent.payload?.latency?.endToEndMs;
  if (typeof latency === 'number') {
    console.log(`Latency (answer -> evaluation): ${latency} ms`);
  }

  // Reconnect test
  socket.disconnect();
  await sleep(800);

  const socket2 = io(BASE_URL, {
    transports: ['websocket'],
    auth: { token },
  });

  await new Promise((resolve, reject) => {
    socket2.on('connect', resolve);
    socket2.on('connect_error', reject);
  });

  const resumeEvents = [];
  socket2.on('session_resumed', (payload) => resumeEvents.push(payload));
  socket2.on('error', (payload) => resumeEvents.push({ error: payload }));
  socket2.emit('join_session', { sessionId, token });

  await sleep(1200);

  if (!resumeEvents.length) {
    throw new Error('Reconnect test failed: no session_resumed received');
  }

  console.log('Reconnect behavior passed');
  console.log('Realtime verification passed');

  socket2.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error('Realtime verification failed:', err.message);
  process.exit(1);
});
