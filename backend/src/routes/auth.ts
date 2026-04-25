import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // IMPORTANT: Password hashing skipped for prototype brevity, use bcrypt in production
    const user = await prisma.user.create({ data: { name, email, password } });
    
    const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET || 'secr3t', { expiresIn: '7d' });
    res.status(201).json({ success: true, token, user: { id: user.id, name, email } });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user || user.password !== password) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    
    const token = jwt.sign({ id: user.id, email }, process.env.JWT_SECRET || 'secr3t', { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: user.id, name: user.name, email } });
  } catch (err) {
    next(err);
  }
});

export default router;
