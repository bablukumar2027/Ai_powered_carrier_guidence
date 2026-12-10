import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  category: {
    type: String,
    enum: {
      values: ['scholarship', 'tuition', 'books', 'health', 'general'],
      message: 'Category must be scholarship, tuition, books, health, or general'
    },
    required: [true, 'Category is required']
  },
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
   
  },
  ngoName: {
    type: String,
    
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  eligibility: {
    type: String,
    required: true,
    trim: true
  },
  contactInfo: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  venue: {
    type: String,
    trim: true
  },
  benefits: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

announcementSchema.index({ category: 1, status: 1 });

export default mongoose.model('Announcement', announcementSchema);
