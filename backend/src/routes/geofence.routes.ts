import { Router } from 'express';
import {
  createGeofence,
  getGeofences,
  updateGeofence,
  deleteGeofence,
} from '../controllers/geofence.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize(['ADMIN']));

router.post('/', createGeofence);
router.get('/', getGeofences);
router.put('/:id', updateGeofence);
router.delete('/:id', deleteGeofence);

export default router;
