const express = require('express');
const router = express.Router();
const multer = require('multer');
const authMiddleware = require('../middleware/auth');
const resumeController = require('../controllers/resumeController');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

router.post('/upload', authMiddleware, upload.single('resume'), resumeController.uploadResume);
router.get('/', authMiddleware, resumeController.getResumes);
router.get('/:id', authMiddleware, resumeController.getResumeById);
router.delete('/:id', authMiddleware, resumeController.deleteResume);

module.exports = router;