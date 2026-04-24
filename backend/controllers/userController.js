/**
 * User Controller
 * Handles user profile and stats endpoints
 */

const User = require('../models/User');
const Interview = require('../models/Interview');
const Result = require('../models/Result');

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile with stats
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    // Recent interviews count
    const recentInterviews = await Interview.countDocuments({
      user: req.user._id,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    });

    res.json({
      success: true,
      user,
      stats: {
        totalInterviews: user.totalInterviews,
        averageScore: user.averageScore,
        recentInterviewsThisMonth: recentInterviews,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/users/account
 * @desc    Delete user account and all data
 * @access  Private
 */
const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Delete all user data
    await Promise.all([
      Result.deleteMany({ user: userId }),
      Interview.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
    ]);

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, deleteAccount };
