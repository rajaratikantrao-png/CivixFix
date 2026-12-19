import { Router } from 'express';
import {
  createComplaint,
  deleteComplaint,
  getAllComplaints,
  getComplaintById,
  getComplaintByTrackingId,
  getMyComplaints,
  getPublicComplaintByTrackingId,
  getPublicComplaints,
  getPublicOverview,
  updateComplaintStatus,
} from '../controllers/complaintController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { requireDatabase } from '../middleware/dbMiddleware.js';
import { uploadComplaintImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(requireDatabase);

router.get('/public/overview', getPublicOverview);
router.get('/public/recent', getPublicComplaints);
router.get('/public/track/:trackingId', getPublicComplaintByTrackingId);

router
  .route('/')
  .get(protect, authorizeRoles('admin'), getAllComplaints)
  .post(protect, uploadComplaintImage, createComplaint);

router.get('/my', protect, getMyComplaints);
router.get('/track/:trackingId', protect, getComplaintByTrackingId);

router
  .route('/:id')
  .get(protect, getComplaintById)
  .delete(protect, deleteComplaint);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('admin'),
  updateComplaintStatus
);

export default router;
