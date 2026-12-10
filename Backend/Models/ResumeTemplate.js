import mongoose from 'mongoose';

const resumeTemplateSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['General', 'Technical', 'Fresher', 'Experienced', 'Management', 'Custom'],
    default: 'General'
  },
  fileName: {
    type: String,
    required: true
  },
  originalFileName: {
    type: String,
    required: true
  },
  filePath: {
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
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Government',
    required: true
  },
  downloads: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  ratingCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Index for faster queries
resumeTemplateSchema.index({ category: 1, isActive: 1 });
resumeTemplateSchema.index({ uploadedBy: 1 });
resumeTemplateSchema.index({ downloads: -1 });
resumeTemplateSchema.index({ rating: -1 });

const ResumeTemplate = mongoose.model('ResumeTemplate', resumeTemplateSchema);

export default ResumeTemplate;