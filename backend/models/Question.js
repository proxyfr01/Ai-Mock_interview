/**
 * Question Model Schema
 * Stores interview questions with metadata for reuse and analytics
 */

const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Question content is required'],
      trim: true,
    },
    domain: {
      type: String,
      enum: ['DSA', 'Full Stack', 'Compiler Design', 'Core CS', 'General'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    category: {
      type: String,
      // sub-category within domain e.g. "Binary Trees", "React Hooks", etc.
    },
    expectedKeywords: [String], // keywords expected in a good answer
    sampleAnswer: { type: String }, // reference answer for evaluation
    maxMarks: { type: Number, default: 10 },
    isAIGenerated: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    tags: [String],
    followUpQuestions: [String],
  },
  { timestamps: true }
);

questionSchema.index({ domain: 1, difficulty: 1 });

// Update usage statistics after evaluation
questionSchema.methods.recordUsage = async function (score) {
  const totalScore = this.averageScore * this.usageCount + score;
  this.usageCount += 1;
  this.averageScore = totalScore / this.usageCount;
  await this.save();
};

module.exports = mongoose.model('Question', questionSchema);
