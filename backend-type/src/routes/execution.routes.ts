import { Router } from 'express';
import { executionController } from '../controller/code/execution.controller';

const router = Router();

// Single execution
router.post('/', executionController.runCode);

// Test case execution
router.post('/testcases', executionController.runTestCases);

// Get languages
router.get('/languages', executionController.getLanguages);

export default router;