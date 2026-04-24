const express = require('express');
const router = express.Router();
const { getUserResults, getResult, getResultByInterview, getDashboardAnalytics } = require('../controllers/resultController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getUserResults);
router.get('/analytics/dashboard', getDashboardAnalytics);
router.get('/interview/:interviewId', getResultByInterview);
router.get('/:id', getResult);

module.exports = router;
