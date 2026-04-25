import { Router, Response } from 'express';
import Razorpay from 'razorpay';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../utils/prisma';

const router = Router();
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'mock_key_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_secret'
});

router.post('/create-order', authenticate, async (req: AuthRequest, res: Response, next) => {
  try {
    const { amount, bookingId } = req.body;
    
    const options = {
      amount: amount * 100, // strictly in paise
      currency: "INR",
      receipt: `receipt_order_${bookingId}`
    };

    const order = await razorpay.orders.create(options);
    
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
});

router.post('/verify', authenticate, async (req: AuthRequest, res: Response, next) => {
  try {
    const { bookingId, paymentId } = req.body;
    
    // Updating booking status dynamically
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'Confirmed', paymentId }
    });

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
});

export default router;
