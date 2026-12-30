const express = require('express');
const router = express.Router();

const {
  getPublicCourses,
  getPublicCourseBySlug,
  getPublicPricing, submitContactMessage } = require('../controllers/publicController');

router.get('/courses', getPublicCourses);
router.get('/courses/:slug', getPublicCourseBySlug);
router.get('/pricing', getPublicPricing);
router.post('/contact', submitContactMessage);

module.exports = router;
