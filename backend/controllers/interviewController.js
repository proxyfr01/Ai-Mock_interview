/**
 * Interview Controller
 * Manages the full interview lifecycle:
 * - Creating sessions
 * - Generating questions
 * - Processing answers
 * - Completing and evaluating interviews
 */

const Interview = require('../models/Interview');
const Question = require('../models/Question');
const Result = require('../models/Result');
const User = require('../models/User');
const { generateQuestion, evaluateAnswer, generateOverallFeedback } = require('../utils/aiService');
const crypto = require('crypto');

// Domain rotation for mixed interviews
const DOMAINS = ['DSA', 'Full Stack', 'Compiler Design', 'Core CS'];

/**
 * Get domain for next question in mixed interview
 */
const getNextDomain = (currentIndex, interviewType, totalQuestions) => {
  if (interviewType !== 'mixed') return interviewType;
  return DOMAINS[currentIndex % DOMAINS.length];
};

/**
 * @route   POST /api/interviews/start
 * @desc    Start a new interview session
 * @access  Private
 */
const startInterview = async (req, res, next) => {
  try {
    const {
      type = 'mixed',
      difficulty = 'medium',
      totalQuestions = 10,
      resumeContext = null,
      timerLimit = 3600,
    } = req.body;

    // Create interview session
    const interview = await Interview.create({
      user: req.user._id,
      type,
      difficulty,
      totalQuestions: Math.min(Math.max(totalQuestions, 3), 20),
      resumeContext,
      timerLimit,
      timeRemaining: timerLimit,
      sessionToken: crypto.randomBytes(16).toString('hex'),
      status: 'active',
    });

    // Generate first question
    const domain = getNextDomain(0, type, totalQuestions);
    const questionData = await generateQuestion(
      domain,
      difficulty,
      [],
      resumeContext
    );

    // Save question to DB
    const question = await Question.create({
      content: questionData.content,
      domain: questionData.domain,
      difficulty: questionData.difficulty,
      category: questionData.category,
      isAIGenerated: true,
    });

    // Add question to interview conversation
    interview.addMessage('assistant', questionData.content, {
      questionIndex: 0,
      domain: questionData.domain,
      isQuestion: true,
    });
    interview.currentQuestionIndex = 1;
    interview.questionsAsked.push(question._id);
    await interview.save();

    res.status(201).json({
      success: true,
      message: 'Interview started successfully',
      interview: {
        _id: interview._id,
        type: interview.type,
        difficulty: interview.difficulty,
        totalQuestions: interview.totalQuestions,
        currentQuestionIndex: interview.currentQuestionIndex,
        timerLimit: interview.timerLimit,
        sessionToken: interview.sessionToken,
        status: interview.status,
      },
      question: {
        content: questionData.content,
        domain: questionData.domain,
        questionNumber: 1,
        totalQuestions: interview.totalQuestions,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/interviews/:id/answer
 * @desc    Submit an answer and get the next question (or finish)
 * @access  Private
 */
const submitAnswer = async (req, res, next) => {
  try {
    const { answer, timeRemaining } = req.body;
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
      status: 'active',
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found or already completed',
      });
    }

    // Find the last question message
    const lastQuestionMsg = [...interview.messages]
      .reverse()
      .find((m) => m.isQuestion);

    if (!lastQuestionMsg) {
      return res.status(400).json({
        success: false,
        message: 'No active question found',
      });
    }

    // Update time remaining
    if (timeRemaining !== undefined) {
      interview.timeRemaining = timeRemaining;
    }

    // Add user answer to conversation
    const answerText = answer?.trim() || 'No answer provided';
    interview.addMessage('user', answerText, {
      questionIndex: lastQuestionMsg.questionIndex,
      domain: lastQuestionMsg.domain,
      isAnswer: true,
    });

    const isLastQuestion = interview.currentQuestionIndex >= interview.totalQuestions;

    if (!isLastQuestion) {
      // Generate next question
      const domain = getNextDomain(interview.currentQuestionIndex, interview.type, interview.totalQuestions);
      const previousQuestions = interview.messages
        .filter((m) => m.isQuestion)
        .map((m) => m.content);

      const questionData = await generateQuestion(
        domain,
        interview.difficulty,
        previousQuestions,
        interview.resumeContext
      );

      // Save question
      const question = await Question.create({
        content: questionData.content,
        domain: questionData.domain,
        difficulty: questionData.difficulty,
        category: questionData.category,
        isAIGenerated: true,
      });

      interview.addMessage('assistant', questionData.content, {
        questionIndex: interview.currentQuestionIndex,
        domain: questionData.domain,
        isQuestion: true,
      });

      interview.currentQuestionIndex += 1;
      interview.questionsAsked.push(question._id);
      await interview.save();

      return res.json({
        success: true,
        message: 'Answer submitted',
        isComplete: false,
        question: {
          content: questionData.content,
          domain: questionData.domain,
          questionNumber: interview.currentQuestionIndex,
          totalQuestions: interview.totalQuestions,
        },
      });
    } else {
      // Last answer submitted — complete the interview
      interview.complete();
      await interview.save();

      return res.json({
        success: true,
        message: 'Interview completed! Processing your results...',
        isComplete: true,
        interviewId: interview._id,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/interviews/:id/complete
 * @desc    Manually complete and evaluate the interview
 * @access  Private
 */
const completeInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.status === 'completed' && interview.result) {
      // Already evaluated — return existing result
      const result = await Result.findById(interview.result);
      return res.json({ success: true, result });
    }

    // Mark as completed
    if (interview.status === 'active') {
      interview.complete();
      await interview.save();
    }

    // Extract Q&A pairs from messages
    const questions = interview.messages.filter((m) => m.isQuestion);
    const answers = interview.messages.filter((m) => m.isAnswer);

    // Evaluate each answer
    const questionResults = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const a = answers.find((ans) => ans.questionIndex === q.questionIndex);

      let evaluation;
      try {
        evaluation = await evaluateAnswer(
          q.content,
          a ? a.content : '',
          q.domain,
          interview.difficulty
        );
      } catch (evalError) {
        console.error(`Evaluation error for Q${i + 1}:`, evalError.message);
        // Fallback evaluation
        evaluation = {
          scores: { correctness: 0, clarity: 0, depth: 0, total: 0 },
          feedback: 'Unable to evaluate this answer automatically.',
          keywordsHit: [],
          keywordsMissed: [],
          idealAnswer: 'N/A',
        };
      }

      questionResults.push({
        questionIndex: i,
        question: q.content,
        userAnswer: a ? a.content : 'Not answered',
        domain: q.domain,
        scores: evaluation.scores,
        feedback: evaluation.feedback,
        idealAnswer: evaluation.idealAnswer,
        keywordsMissed: evaluation.keywordsMissed,
        keywordsHit: evaluation.keywordsHit,
        skipped: !a,
      });
    }

    // Calculate section scores
    const domainGroups = {};
    questionResults.forEach((qr) => {
      if (!domainGroups[qr.domain]) domainGroups[qr.domain] = [];
      domainGroups[qr.domain].push(qr.scores.total);
    });

    const sectionScores = Object.entries(domainGroups).map(([domain, scores]) => {
      const totalScore = scores.reduce((sum, s) => sum + s, 0);
      const maxPossible = scores.length * 10;
      const percentage = Math.round((totalScore / maxPossible) * 100);
      return {
        domain,
        questionsAttempted: scores.length,
        totalScore,
        maxPossible,
        percentage,
        grade: Result.getGrade(percentage),
      };
    });

    // Overall score (0-100)
    const totalEarned = questionResults.reduce((sum, qr) => sum + qr.scores.total, 0);
    const totalPossible = questionResults.length * 10;
    const overallScore = Math.round((totalEarned / totalPossible) * 100);

    // Generate AI overall feedback
    let aiFeedback;
    try {
      const rawFeedback = await generateOverallFeedback(questionResults, {
        type: interview.type,
        difficulty: interview.difficulty,
        duration: interview.duration,
      });
      aiFeedback = {
        ...rawFeedback,
        interviewReadiness: Result.getReadiness(overallScore),
      };
    } catch (feedbackError) {
      console.error('Feedback generation error:', feedbackError.message);
      aiFeedback = {
        summary: 'Interview completed. Manual review recommended.',
        strengths: ['Completed the interview'],
        weaknesses: ['Some answers need improvement'],
        improvementSuggestions: ['Practice regularly', 'Review core concepts'],
        recommendedTopics: ['Data Structures', 'System Design'],
        detailedAnalysis: 'Unable to generate detailed analysis at this time.',
        interviewReadiness: Result.getReadiness(overallScore),
      };
    }

    // Save result
    const result = await Result.create({
      interview: interview._id,
      user: req.user._id,
      questionResults,
      sectionScores,
      overallScore,
      overallGrade: Result.getGrade(overallScore),
      totalQuestions: questions.length,
      attemptedQuestions: answers.length,
      correctAnswers: questionResults.filter((qr) => qr.scores.total >= 7).length,
      totalTimeTaken: interview.duration,
      aiFeedback,
    });

    // Link result to interview
    interview.result = result._id;
    await interview.save();

    // Update user stats
    await User.findById(req.user._id).then((user) => user.updateStats(overallScore));

    res.json({
      success: true,
      message: 'Interview evaluated successfully',
      result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/interviews
 * @desc    Get all interviews for current user
 * @access  Private
 */
const getUserInterviews = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [interviews, total] = await Promise.all([
      Interview.find({ user: req.user._id })
        .populate('result', 'overallScore overallGrade aiFeedback.summary')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-messages -resumeContext'),
      Interview.countDocuments({ user: req.user._id }),
    ]);

    res.json({
      success: true,
      interviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/interviews/:id
 * @desc    Get single interview with conversation history
 * @access  Private
 */
const getInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('result');

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    res.json({ success: true, interview });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/interviews/:id/pause
 * @desc    Pause an active interview (save & resume)
 * @access  Private
 */
const pauseInterview = async (req, res, next) => {
  try {
    const { timeRemaining } = req.body;
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
      status: 'active',
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Active interview not found' });
    }

    interview.status = 'paused';
    if (timeRemaining !== undefined) interview.timeRemaining = timeRemaining;
    await interview.save();

    res.json({ success: true, message: 'Interview paused. You can resume later.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/interviews/:id/resume
 * @desc    Resume a paused interview
 * @access  Private
 */
const resumeInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
      status: 'paused',
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Paused interview not found' });
    }

    interview.status = 'active';
    await interview.save();

    // Get the last question
    const lastQuestion = [...interview.messages].reverse().find((m) => m.isQuestion);

    res.json({
      success: true,
      message: 'Interview resumed',
      interview: {
        _id: interview._id,
        currentQuestionIndex: interview.currentQuestionIndex,
        totalQuestions: interview.totalQuestions,
        timeRemaining: interview.timeRemaining,
      },
      lastQuestion: lastQuestion
        ? {
            content: lastQuestion.content,
            domain: lastQuestion.domain,
            questionNumber: lastQuestion.questionIndex + 1,
            totalQuestions: interview.totalQuestions,
          }
        : null,
      messages: interview.messages,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/interviews/:id
 * @desc    Delete an interview (and its result if any)
 * @access  Private
 */
const deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found' });
    }

    if (interview.result) {
      await Result.findByIdAndDelete(interview.result);
    }

    await interview.deleteOne();

    res.json({ success: true, message: 'Interview deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startInterview,
  submitAnswer,
  completeInterview,
  getUserInterviews,
  getInterview,
  pauseInterview,
  resumeInterview,
  deleteInterview,
};
