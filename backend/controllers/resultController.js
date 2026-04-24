/**
 * Result Controller
 * Handles fetching and analyzing interview results
 */

const Result = require('../models/Result');
const Interview = require('../models/Interview');

/**
 * @route   GET /api/results
 * @desc    Get all results for current user
 * @access  Private
 */
const getUserResults = async (req, res, next) => {
  try {
    const results = await Result.find({ user: req.user._id })
      .populate('interview', 'type difficulty totalQuestions startTime endTime title')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, results });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/results/:id
 * @desc    Get a single result by ID
 * @access  Private
 */
const getResult = async (req, res, next) => {
  try {
    const result = await Result.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('interview', 'type difficulty totalQuestions startTime endTime duration title');

    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    res.json({ success: true, result });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/results/interview/:interviewId
 * @desc    Get result by interview ID
 * @access  Private
 */
const getResultByInterview = async (req, res, next) => {
  try {
    const result = await Result.findOne({
      interview: req.params.interviewId,
      user: req.user._id,
    }).populate('interview', 'type difficulty totalQuestions startTime endTime duration title');

    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found for this interview' });
    }

    res.json({ success: true, result });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/results/analytics/dashboard
 * @desc    Get analytics data for user dashboard
 * @access  Private
 */
const getDashboardAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const results = await Result.find({ user: userId })
      .populate('interview', 'type difficulty startTime title')
      .sort({ createdAt: -1 });

    if (results.length === 0) {
      return res.json({
        success: true,
        analytics: {
          totalInterviews: 0,
          averageScore: 0,
          bestScore: 0,
          recentTrend: [],
          domainPerformance: {},
          gradeDistribution: {},
          completionRate: 0,
          streakDays: 0,
        },
      });
    }

    // Overall stats
    const totalInterviews = results.length;
    const scores = results.map((r) => r.overallScore);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const bestScore = Math.max(...scores);

    // Recent trend (last 10 interviews)
    const recentTrend = results.slice(0, 10).reverse().map((r, i) => ({
      index: i + 1,
      score: r.overallScore,
      grade: r.overallGrade,
      date: r.createdAt,
      type: r.interview?.type || 'mixed',
      title: r.interview?.title || `Interview ${i + 1}`,
    }));

    // Domain performance aggregation
    const domainPerformance = {};
    results.forEach((r) => {
      r.sectionScores.forEach((section) => {
        if (!domainPerformance[section.domain]) {
          domainPerformance[section.domain] = { totalScore: 0, count: 0 };
        }
        domainPerformance[section.domain].totalScore += section.percentage;
        domainPerformance[section.domain].count += 1;
      });
    });

    Object.keys(domainPerformance).forEach((domain) => {
      const { totalScore, count } = domainPerformance[domain];
      domainPerformance[domain] = Math.round(totalScore / count);
    });

    // Grade distribution
    const gradeDistribution = {};
    results.forEach((r) => {
      gradeDistribution[r.overallGrade] = (gradeDistribution[r.overallGrade] || 0) + 1;
    });

    // Completion rate
    const totalAttempts = await Interview.countDocuments({ user: userId });
    const completionRate = totalAttempts > 0
      ? Math.round((results.length / totalAttempts) * 100)
      : 0;

    // Interview streak (consecutive days)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let streakDays = 0;
    const sortedDates = results
      .map((r) => {
        const d = new Date(r.createdAt);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
      .filter((v, i, a) => a.indexOf(v) === i)
      .sort((a, b) => b - a);

    for (let i = 0; i < sortedDates.length; i++) {
      const expected = today.getTime() - i * 86400000;
      if (sortedDates[i] === expected) streakDays++;
      else break;
    }

    // Score improvement over last 5 vs previous 5 interviews
    const recent5 = scores.slice(0, 5);
    const prev5 = scores.slice(5, 10);
    const scoreImprovement =
      prev5.length > 0
        ? Math.round(
            (recent5.reduce((a, b) => a + b, 0) / recent5.length) -
              (prev5.reduce((a, b) => a + b, 0) / prev5.length)
          )
        : 0;

    res.json({
      success: true,
      analytics: {
        totalInterviews,
        averageScore,
        bestScore,
        recentTrend,
        domainPerformance,
        gradeDistribution,
        completionRate,
        streakDays,
        scoreImprovement,
        latestResult: results[0] || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserResults,
  getResult,
  getResultByInterview,
  getDashboardAnalytics,
};
