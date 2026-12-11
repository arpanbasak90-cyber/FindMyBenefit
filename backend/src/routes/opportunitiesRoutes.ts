import { Router } from 'express';
import { getOpportunityById, listOpportunities } from '../controllers/opportunitiesController.js';

const router = Router();

router.get('/', listOpportunities);
router.get('/:id', getOpportunityById);

export default router;
