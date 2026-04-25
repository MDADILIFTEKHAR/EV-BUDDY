import { Router, Request, Response } from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth';

const router = Router();
const GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'AIzaSyD9_uASQt-mRZ26eYNAkd1Dt23soB_nL5g';

// GET /api/location/search?query=Dehradun
router.get('/search', authenticate, async (req: Request, res: Response, next) => {
  try {
    const { query } = req.query;
    if (!query) {
      res.status(400).json({ error: 'Query parameter is required' });
      return;
    }

    // Google Maps Places Autocomplete
    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query as string)}&key=${GOOGLE_API_KEY}`;
    const response = await axios.get(url);

    if (response.data.status !== 'OK') {
      res.status(400).json({ error: 'Failed to fetch location data', details: response.data });
      return;
    }

    res.json({ success: true, predictions: response.data.predictions });
  } catch (err) {
    next(err);
  }
});

// GET /api/location/geocode?address=Delhi
router.get('/geocode', authenticate, async (req: Request, res: Response, next) => {
  try {
    const { address } = req.query;
    if (!address) {
      res.status(400).json({ error: 'Address parameter is required' });
      return;
    }

    // Google Maps Geocoding API
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address as string)}&key=${GOOGLE_API_KEY}`;
    const response = await axios.get(url);

    if (response.data.status !== 'OK') {
      res.status(400).json({ error: 'Failed to geocode address', details: response.data });
      return;
    }

    const { lat, lng } = response.data.results[0].geometry.location;
    res.json({ success: true, location: { lat, lng }, formatted_address: response.data.results[0].formatted_address });
  } catch (err) {
    next(err);
  }
});

export default router;
