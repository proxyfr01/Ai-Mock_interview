/**
 * Result Model Schema
 * Stores evaluation results, scores, and AI feedback for each interview
 */

const mongoose = require('mongoose');

const questionResultSchema = new mongoose.Schema({
  questionIndex: { type: Number, required: true },
  question: { type: String, required: true },
  userAnswer: { type: String, required: true },
  domain: {
    type: String,
    enum: ['DSA', 'Full Stack', 'Compiler Design', 'Core CS', 'General'],
    required: true,
  },
  scores: {
    correctness: { type: Number, min: 0, max: 10, default: 0 },
    clarity: { type: Number, min: 0, max: 10, default: 0 },
    depth: { type: Number, min: 0, max: 10, default: 0 },
    total: { type: Number, min: 0, max: 10, default: 0 },
  },
  feedback: { type: String },
  idealAnswer: { type: String },
  keywordsMissed: [String],
  keywordsHit: [String],
  skipped: { type: Boolean, default: false },
});

const sectionScoreSchema = new mongoose.Schema({
  domain: { type: String, required: true },
  questionsAttempted: { type: Number, default: 0 },
  totalScore: { type: Number, default: 0 },
  maxPossible: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  grade: { type: String }, // A, B, C, D, F
});

const resultSchema = new mongoose.Schema(
  {
    interview: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionResults: [questionResultSchema],
    sectionScores: [sectionScoreSchema],
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    overallGrade: { type: String }, // A+, A, B+, B, C+, C, D, F
    percentile: { type: Number }, // estimated percentile
    totalQuestions: { type: Number, default: 0 },
    attemptedQuestions: { type: Number, default: 0 },
    correctAnswers: { type: Number, default: 0 },
    totalTimeTaken: { type: Number }, // seconds
    aiFeedback: {
      summary: { type: String },
      strengths: [String],
      weaknesses: [String],
      improvementSuggestions: [String],
      recommendedTopics: [String],
      interviewReadiness: {
        type: String,
        enum: ['Not Ready', 'Needs Work', 'Almost Ready', 'Ready', 'Excellent'],
      },
      detailedAnalysis: { type: String },
    },
    isPublic: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

resultSchema.index({ user: 1, createdAt: -1 });

// Calculate grade from score
resultSchema.statics.getGrade = function (score) {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B+';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C+';
  if (score >= 40) return 'C';
  if (score >= 30) return 'D';
  return 'F';
};

// Calculate readiness from score
resultSchema.statics.getReadiness = function (score) {
  if (score >= 80) return 'Excellent';
  if (score >= 65) return 'Ready';
  if (score >= 50) return 'Almost Ready';
  if (score >= 35) return 'Needs Work';
  return 'Not Ready';
};

module.exports = mongoose.model('Result', resultSchema);
