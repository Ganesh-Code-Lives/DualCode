import { Router } from 'express';
import { createRoom, joinRoom, getRoom } from '../controllers/roomController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/create', protect, createRoom);
router.post('/join/:roomCode', protect, joinRoom);
router.get('/:roomCode', protect, getRoom);

export default router;
