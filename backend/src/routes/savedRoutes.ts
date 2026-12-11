import { Router } from 'express';
import {
  listSavedOpportunities,
  removeSavedOpportunity,
  saveOpportunity,
} from '../controllers/savedController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', listSavedOpportunities);
router.post('/:opportunityId', saveOpportunity);
router.delete('/:opportunityId', removeSavedOpportunity);

export default router;
