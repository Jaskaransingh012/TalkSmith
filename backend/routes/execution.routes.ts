import { Router } from 'express';
import { executionController } from '../controllers/code/execution.controller.js';

const router = Router();

// Single execution
router.post('/', executionController.runCode);

// Test case execution
router.post('/testcases', executionController.runTestCases);

// Get languages
router.get('/languages', executionController.getLanguages);

export default router;