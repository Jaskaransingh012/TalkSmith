import { Request, Response } from 'express';
import {
  executeCode,
  executeTestCases,
  LANGUAGE_IDS,
  TestCase,
} from '../../config/judge0Service.ts';

interface RunCodeBody {
  source_code: string;
  language_id: number;
  stdin?: string;
}

interface RunTestCasesBody {
  source_code: string;
  language_id: number;
  testcases: TestCase[];
}

export const executionController = {
  async runCode(req: Request, res: Response) {
    console.log('in run code');
    try {
      const { source_code, language_id, stdin } = req.body as RunCodeBody;

      if (!source_code || !language_id) {
        return res.status(400).json({
          success: false,
          message: 'source_code and language_id are required',
        });
      }

      const result = await executeCode({
        source_code,
        language_id,
        stdin,
      });
      console.log('result', result);

      res.json({
        success: true,
        data: {
          stdout: result.stdout,
          stderr: result.stderr,
          compile_output: result.compile_output,
          status: result.status,
          time: result.time,
          memory: result.memory,
        },
      });
    } catch (error) {
      console.error('Code execution error:', error);
      res.status(500).json({
        success: false,
        message: 'Code execution failed',
      });
    }
  },

  async runTestCases(req: Request, res: Response) {
    try {
      const { source_code, language_id, testcases } = req.body as RunTestCasesBody;

      if (!source_code || !language_id || !testcases || !Array.isArray(testcases)) {
        return res.status(400).json({
          success: false,
          message: 'source_code, language_id, and testcases array are required',
        });
      }

      const results = await executeTestCases(source_code, language_id, testcases);
      const allPassed = results.every((r) => r.status === 'Accepted');

      res.json({
        success: true,
        data: {
          results,
          finalVerdict: allPassed ? 'Accepted' : 'Wrong Answer',
          passedCount: results.filter((r) => r.status === 'Accepted').length,
          totalCount: results.length,
        },
      });
    } catch (error) {
      console.error('Test case execution error:', error);
      res.status(500).json({
        success: false,
        message: 'Test execution failed',
      });
    }
  },

  getLanguages(req: Request, res: Response) {
    res.json({
      success: true,
      data: {
        python: LANGUAGE_IDS.PYTHON,
        javascript: LANGUAGE_IDS.JAVASCRIPT,
        cpp: LANGUAGE_IDS.CPP,
        java: LANGUAGE_IDS.JAVA,
        typescript: LANGUAGE_IDS.TYPESCRIPT,
        go: LANGUAGE_IDS.GO,
        rust: LANGUAGE_IDS.RUST,
      },
    });
  },
};
