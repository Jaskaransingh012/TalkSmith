/**
 * TalkSmith Backend - Quick Verification Test
 * Tests core functionality
 */

const http = require('http');

const tests = [];

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 4000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            body: JSON.parse(data),
            headers: res.headers,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            body: data,
            headers: res.headers,
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('\n🧪 TalkSmith Backend - Core Functionality Tests\n');
  console.log('═'.repeat(60));

  // Test 1: Health Check
  try {
    console.log('\n[1/5] Health Check...');
    const health = await makeRequest('GET', '/health');
    if (health.status === 200 && health.body.status === 'ok') {
      console.log('✅ PASSED - Backend is running');
      tests.push(true);
    } else {
      console.log('❌ FAILED - Unexpected response');
      tests.push(false);
    }
  } catch (e) {
    console.log('❌ FAILED -', e.message);
    tests.push(false);
  }

  // Test 2: Register User
  try {
    console.log('\n[2/5] Register User...');
    const timestamp = Date.now();
    const registerRes = await makeRequest('POST', '/api/auth/register', {
      name: `Test User ${timestamp}`,
      email: `test_${timestamp}@interview.com`,
      password: 'TestPass123!',
      role: 'junior'
    });
    
    if (registerRes.status === 201 && registerRes.body.user && registerRes.body.user.id) {
      console.log('✅ PASSED - User registered');
      console.log(`   User ID: ${registerRes.body.user.id}`);
      console.log(`   Email: ${registerRes.body.user.email}`);
      tests.push(true);
      global.testUserId = registerRes.body.user.id;
      global.testEmail = registerRes.body.user.email;
    } else {
      console.log('❌ FAILED - Invalid response:', registerRes.body);
      tests.push(false);
    }
  } catch (e) {
    console.log('❌ FAILED -', e.message);
    tests.push(false);
  }

  // Test 3: Login
  try {
    console.log('\n[3/5] Login User...');
    const loginRes = await makeRequest('POST', '/api/auth/login', {
      email: global.testEmail,
      password: 'TestPass123!'
    });
    
    if (loginRes.status === 200 && loginRes.body.user && loginRes.body.user.id) {
      console.log('✅ PASSED - User logged in');
      console.log(`   Returned user: ${loginRes.body.user.name}`);
      const cookieHeader = Array.isArray(loginRes.headers['set-cookie']) ? loginRes.headers['set-cookie'][0] : '';
      const cookieMatch = cookieHeader.match(/ai_interview_token=([^;]+)/);
      global.testToken = cookieMatch ? cookieMatch[1] : null;
      if (!global.testToken) {
        console.log('❌ FAILED - Could not extract auth token from login response');
        tests.push(false);
      } else {
        console.log('   Auth token: extracted');
        tests.push(true);
      }
    } else {
      console.log('❌ FAILED - Invalid response:', loginRes.body);
      tests.push(false);
    }
  } catch (e) {
    console.log('❌ FAILED -', e.message);
    tests.push(false);
  }

  // Test 4: Create Session
  try {
    console.log('\n[4/5] Create Interview Session...');
    const sessionRes = await makeRequest('POST', '/api/sessions', {
      userId: global.testUserId,
      role: 'junior'
    }, {
      Authorization: `Bearer ${global.testToken}`,
    });
    
    if (sessionRes.status === 201 && sessionRes.body.sessionId) {
      console.log('✅ PASSED - Session created');
      console.log(`   Session ID: ${sessionRes.body.sessionId}`);
      console.log(`   Initial state: ${sessionRes.body.state}`);
      tests.push(true);
      global.testSessionId = sessionRes.body.sessionId;
    } else {
      console.log('❌ FAILED - Invalid response:', sessionRes.body);
      tests.push(false);
    }
  } catch (e) {
    console.log('❌ FAILED -', e.message);
    tests.push(false);
  }

  // Test 5: Get Session Data
  try {
    console.log('\n[5/5] Retrieve Session Data...');
    const getSessionRes = await makeRequest('GET', `/api/sessions/${global.testSessionId}`, null, {
      Authorization: `Bearer ${global.testToken}`,
    });
    
    if (getSessionRes.status === 200 && getSessionRes.body._id) {
      console.log('✅ PASSED - Session data retrieved');
      console.log(`   Session state: ${getSessionRes.body.state}`);
      console.log(`   User ID: ${getSessionRes.body.userId}`);
      const startedAt = getSessionRes.body.startedAt || getSessionRes.body.createdAt;
      console.log(`   Started at: ${startedAt ? new Date(startedAt).toLocaleString() : 'N/A'}`);
      tests.push(true);
    } else {
      console.log('❌ FAILED - Invalid response:', getSessionRes.body);
      tests.push(false);
    }
  } catch (e) {
    console.log('❌ FAILED -', e.message);
    tests.push(false);
  }

  // Summary
  console.log('\n' + '═'.repeat(60));
  const passed = tests.filter(t => t).length;
  const total = tests.length;
  console.log(`\n📊 RESULTS: ${passed}/${total} tests passed\n`);

  if (passed === total) {
    console.log('🎉 ALL TESTS PASSED - Backend is fully functional!\n');
    process.exit(0);
  } else {
    console.log('⚠️  Some tests failed - Check output above\n');
    process.exit(1);
  }
}

// Run tests
runTests().catch(e => {
  console.error('Test runner error:', e);
  process.exit(1);
});
