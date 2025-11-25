import express from 'express';
import multer from 'multer';
import { Request, Response } from 'express';
import { protect } from '../middleware/auth';
import { uploadFile } from '../utils/cloudinary';

const router = express.Router();

// Configure multer for file upload
const upload = multer({
    storage: multer.diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, file.fieldname + '-' + uniqueSuffix + '.pdf');
        }
    }),
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(null, false);
            return cb(new Error('Only PDF files are allowed!'));
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// @route   POST /api/upload
// @desc    Upload a file
router.post('/', protect, upload.single('file'), async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const fileUrl = await uploadFile(req.file);
        res.json({ url: fileUrl });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

export default router;