/**
 * Interview Model Schema
 * Tracks each mock interview session with full conversation history
 */

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['assistant', 'user'],
    required: true,
  },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  questionIndex: { type: Number }, // which question this belongs to
  domain: {
    type: String,
    enum: ['DSA', 'Full Stack', 'Compiler Design', 'Core CS', 'General'],
  },
  isQuestion: { type: Boolean, default: false },
  isAnswer: { type: Boolean, default: false },
});

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      default: function () {
        return `Interview - ${new Date().toLocaleDateString()}`;
      },
    },
    type: {
      type: String,
      enum: ['mixed', 'DSA', 'Full Stack', 'Compiler Design', 'Core CS'],
      default: 'mixed',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed', 'abandoned'],
      default: 'active',
    },
    messages: [messageSchema],
    totalQuestions: { type: Number, default: 10 },
    currentQuestionIndex: { type: Number, default: 0 },
    questionsAsked: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date },
    duration: { type: Number }, // in seconds
    timerLimit: { type: Number, default: 3600 }, // in seconds, default 1 hour
    timeRemaining: { type: Number }, // in seconds
    result: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Result',
    },
    resumeContext: {
      type: String, // optional resume text for personalized questions
    },
    sessionToken: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for fast user-interview lookups
interviewSchema.index({ user: 1, createdAt: -1 });
interviewSchema.index({ status: 1 });

// Virtual: duration in minutes
interviewSchema.virtual('durationMinutes').get(function () {
  if (this.duration) return Math.round(this.duration / 60);
  if (this.startTime) {
    const end = this.endTime || new Date();
    return Math.round((end - this.startTime) / 60000);
  }
  return 0;
});

// Method: add message
interviewSchema.methods.addMessage = function (role, content, extras = {}) {
  this.messages.push({ role, content, timestamp: new Date(), ...extras });
  return this;
};

// Method: complete interview
interviewSchema.methods.complete = function () {
  this.status = 'completed';
  this.endTime = new Date();
  this.duration = Math.round((this.endTime - this.startTime) / 1000);
  return this;
};

module.exports = mongoose.model('Interview', interviewSchema);
