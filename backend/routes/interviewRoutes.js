const express = require('express');
const router = express.Router();
const {
  startInterview,
  submitAnswer,
  completeInterview,
  getUserInterviews,
  getInterview,
  pauseInterview,
  resumeInterview,
  deleteInterview,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');
const { validateCreateInterview, validateSubmitAnswer } = require('../middleware/validationMiddleware');

// All routes require authentication
router.use(protect);

router.post('/start', validateCreateInterview, startInterview);
router.get('/', getUserInterviews);
router.get('/:id', getInterview);
router.post('/:id/answer', validateSubmitAnswer, submitAnswer);
router.post('/:id/complete', completeInterview);
router.patch('/:id/pause', pauseInterview);
router.patch('/:id/resume', resumeInterview);
router.delete('/:id', deleteInterview);

module.exports = router;
