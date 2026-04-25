import { Router, Response } from 'express';
import { prisma } from '../utils/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/book', authenticate, async (req: AuthRequest, res: Response, next) => {
  try {
    const { chargerId, timeSlot, amount } = req.body;
    
    if (!req.user) return next(new Error('User unauthorized'));

    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        chargerId,
        timeSlot,
        amount,
        status: 'Pending'
      }
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

router.get('/history', authenticate, async (req: AuthRequest, res: Response, next) => {
  try {
    if (!req.user) return next(new Error('User unauthorized'));

    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: { charger: true }
    });
    
    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
});

export default router;
