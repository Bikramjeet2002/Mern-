import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { uploadFile } from '../controllers/uploadController.js';
import { requireAuth } from '../middleware/auth.js';

export const uploadRouter = Router();

uploadRouter.post('/', requireAuth, upload.single('file'), uploadFile);
