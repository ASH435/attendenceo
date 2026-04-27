import { Router } from 'express';
import {
  logAttendance,
  getMyAttendance,
  getTeamAttendance,
} from '../controllers/attendance.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post('/log', authenticate, logAttendance);
router.get('/my', authenticate, getMyAttendance);
router.get(
  '/team',
  authenticate,
  authorize(['TEAM_LEADER', 'ADMIN']),
  getTeamAttendance
);

export default router;
