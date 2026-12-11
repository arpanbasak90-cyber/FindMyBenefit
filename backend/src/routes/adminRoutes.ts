import { Router } from 'express';
import {
  createAdminOpportunity,
  deleteAdminOpportunity,
  getAdminOverview,
  listAdminOpportunities,
  listAdminUsers,
  listAuditLogs,
  updateAdminOpportunity,
} from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Strictly enforce authentication and ADMIN role across every admin route
router.use(requireAuth, requireRole('ADMIN'));

router.get('/overview', getAdminOverview);
router.get('/opportunities', listAdminOpportunities);
router.post('/opportunities', createAdminOpportunity);
router.put('/opportunities/:id', updateAdminOpportunity);
router.delete('/opportunities/:id', deleteAdminOpportunity);
router.get('/users', listAdminUsers);
router.get('/audit-logs', listAuditLogs);

export default router;
