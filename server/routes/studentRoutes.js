const express = require('express');
const router = express.Router();

const {
  getDashboard,
  getMyCourses,
  getCourseContent,
  markLessonComplete,
  getProgress,
  getLiveClasses,
  getAnnouncements,
  getProfile,
  updateProfile
} = require('../controllers/studentController');

const { protect } = require('../middleware/authMiddleware');
const certCtrl = require('../controllers/studentCertificateController');
const { profileUpdateValidators } = require('../middleware/studentValidators');
const validate = require('../middleware/validate');

// All student routes require a valid JWT
router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/courses', getMyCourses);
router.get('/courses/:courseId', getCourseContent);
router.post('/lessons/:lessonId/complete', markLessonComplete);
router.get('/progress', getProgress);
router.get('/live-classes', getLiveClasses);
router.get('/announcements', getAnnouncements);
router.get('/profile', getProfile);
router.put('/profile', profileUpdateValidators, validate, updateProfile);

// Certificates
router.get('/certificates', certCtrl.listMyCertificates);
router.get('/certificates/:id', certCtrl.getMyCertificate);

module.exports = router;
