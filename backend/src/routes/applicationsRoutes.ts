import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  listApplications,
  updateApplication,
} from '../controllers/applicationsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', listApplications);
router.post('/', createApplication);
router.put('/:id', updateApplication);
router.delete('/:id', deleteApplication);

export default router;
