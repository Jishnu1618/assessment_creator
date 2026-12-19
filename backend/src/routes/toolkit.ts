import { Router, Request, Response } from 'express';
import { generateToolkitContent } from '../services/gemini.js';

const router = Router();

const VALID_TOOLS = new Set(['lesson-plan', 'rubric', 'quiz', 'feedback', 'summary']);

router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { toolId, prompt } = req.body as { toolId?: string; prompt?: string };

    if (!toolId || !VALID_TOOLS.has(toolId)) {
      return res.status(400).json({ message: 'Invalid or missing toolId.' });
    }
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ message: 'Prompt is required.' });
    }

    const result = await generateToolkitContent(toolId, prompt.trim());
    res.json({ toolId, result });
  } catch (error: any) {
    console.error('Error generating toolkit output:', error);
    res.status(500).json({
      message: 'Failed to generate toolkit content',
      error: error?.message || 'Unknown error',
    });
  }
});

export default router;
