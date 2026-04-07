import axios from 'axios';

/**
 * 🔧 CONFIG
 * Replace with your Judge0 instance
 * - Local: http://localhost:2358
 * - Or your deployed server (GCP etc.)
 */

const JUDGE0_URL = process.env.JUDGE0_URL || 'http://localhost:2358';

/**
 * 📦 Language IDs (Judge0 CE standard)
 */
export const LANGUAGE_IDS = {
  PYTHON: 71,
  JAVASCRIPT: 63,
  CPP: 54,
  JAVA: 62,
  TYPESCRIPT: 74,
  GO: 60,
  RUST: 73,
};

/**
 * 📘 Types
 */
export interface ExecuteCodeParams {
  source_code: string;
  language_id: number;
  stdin?: string;
}

export interface TestCase {
  input: string;
  expected_output: string;
}

interface Judge0Response {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  status: {
    id: number;
    description: string;
  };
  time: string | null;
  memory: number | null;
}

/**
 * 🚀 Execute Single Code
 */
export const executeCode = async ({
  source_code,
  language_id,
  stdin = '',
}: ExecuteCodeParams): Promise<Judge0Response> => {
  try {
    // Step 1: Submit code
    const submission = await axios.post(
      `${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`,
      {
        source_code,
        language_id,
        stdin,
      }
    );

    const token = submission.data.token;

    // Step 2: Poll for result
    let result: Judge0Response | null = null;

    while (true) {
      const res = await axios.get(
        `${JUDGE0_URL}/submissions/${token}?base64_encoded=false`
      );

      if (res.data.status.id <= 2) {
        // In Queue / Processing
        await new Promise((resolve) => setTimeout(resolve, 1000));
        continue;
      }

      result = res.data;
      break;
    }

    return result!;
  } catch (error) {
    console.error('Judge0 executeCode error:', error);
    throw error;
  }
};

/**
 * 🧪 Execute Multiple Test Cases
 */
export const executeTestCases = async (
  source_code: string,
  language_id: number,
  testcases: TestCase[]
) => {
  const results = [];

  for (const tc of testcases) {
    const result = await executeCode({
      source_code,
      language_id,
      stdin: tc.input,
    });

    const actualOutput = (result.stdout || '').trim();
    const expectedOutput = tc.expected_output.trim();

    const status =
      actualOutput === expectedOutput ? 'Accepted' : 'Wrong Answer';

    results.push({
      input: tc.input,
      expected_output: expectedOutput,
      actual_output: actualOutput,
      status,
      time: result.time,
      memory: result.memory,
      stderr: result.stderr,
      compile_output: result.compile_output,
    });
  }

  return results;
};