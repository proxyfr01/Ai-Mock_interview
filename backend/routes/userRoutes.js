const express = require('express');
const router = express.Router();
const { getProfile, deleteAccount } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/profile', getProfile);
router.delete('/account', deleteAccount);

module.exports = router;
