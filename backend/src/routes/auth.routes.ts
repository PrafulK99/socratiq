import express from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { googleAuthHandler } from '../controllers/user.controller';

const router = express.Router();

router.post('/google', requireAuth, googleAuthHandler);

export default router;
