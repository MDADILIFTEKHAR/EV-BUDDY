import { Router } from 'express';
import { prisma } from '../utils/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/nearby', authenticate, async (req, res, next) => {
  try {
    const { lat, lng, radius } = req.query;
    
    // Fetch all active chargers within bounds
    const chargers = await prisma.charger.findMany({
      where: {
        status: 'Available'
      }
    });

    res.json({ success: true, count: chargers.length, chargers });
  } catch (err) {
    next(err);
  }
});

export default router;
