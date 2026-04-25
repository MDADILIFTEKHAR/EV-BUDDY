import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { authenticate } from '../middleware/auth';

const router = Router();
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY || 'test_api_key'
});

router.post('/assistant', authenticate, async (req, res, next) => {
  try {
    const { prompt } = req.body;
    
    const msg: any = await anthropic.messages.create({
      model: "claude-3-opus-20240229",
      max_tokens: 1000,
      messages: [{ role: "user", content: `You are an EV Smart Assistant providing insights for this prompt: ${prompt}` }]
    });

    res.json({ success: true, reply: msg.content[0].text });
  } catch (err) {
    next(err);
  }
});

export default router;
