import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetRole: {
    type: String,
    default: 'General'
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  analysisStatus: {
    type: String,
    enum: ['processing', 'completed', 'failed', 'empty_file'],
    default: 'processing'
  },
  overallScore: {
    type: Number,
    min: 0,
    max: 100
  },
  resumeQuality: {
    type: String,
    enum: ['excellent', 'good', 'average', 'poor', 'empty'],
    default: 'average'
  },
  contentAnalysis: {
    hasContactInfo: { type: Boolean, default: false },
    hasEducation: { type: Boolean, default: false },
    hasExperience: { type: Boolean, default: false },
    hasSkills: { type: Boolean, default: false },
    hasProjects: { type: Boolean, default: false },
    wordCount: { type: Number, default: 0 },
    pageCount: { type: Number, default: 0 }
  },
  strengths: [{
    type: String
  }],
  improvements: [{
    type: String
  }],
  suggestions: [{
    type: String
  }],
  careerPath: {
    currentLevel: String,
    nextLevel: String,
    timeline: String,
    requiredSkills: [String]
  },
  salaryExpectation: {
    current: String,
    potential: String,
    timeline: String
  },
  missingSections: [{
    type: String
  }],
  formattingIssues: [{
    type: String
  }],
  skillGaps: [{
    skill: String,
    importance: String
  }],
  errorMessage: {
    type: String
  },
  analyzedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
resumeAnalysisSchema.index({ userId: 1, createdAt: -1 });
resumeAnalysisSchema.index({ analysisStatus: 1 });

const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);

export default ResumeAnalysis;