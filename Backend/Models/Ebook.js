// models/Ebook.js
import mongoose from 'mongoose';

const ebookSchema = new mongoose.Schema({
  className: {
    type: String,
    required: true
  },
  subjectName: {
    type: String,
    required: true
  },
  chapterName: {
    type: String,
    required: true
  },
  pdfUrl: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Government',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Ebook', ebookSchema);