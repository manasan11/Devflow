import { Router } from 'express';
import { uploadFile, getFiles, deleteFile } from '../controllers/fileController.js';
import { protect } from '../middlewares/auth.js';
import { uploadSingle } from '../middlewares/upload.js';

const router = Router();

router.get('/:projectId', protect, getFiles);
router.post('/:projectId', protect, uploadSingle('file'), uploadFile);
router.delete('/:id', protect, deleteFile);

export default router;
