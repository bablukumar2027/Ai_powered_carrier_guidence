import mongoose from "mongoose";

const eventRegistrationSchema = new mongoose.Schema({
  studentName: {
    type: String,
    required: [true, "Student name is required"],
    trim: true
  },
  studentEmail: {
    type: String,
    required: [true, "Student email is required"],
    trim: true,
    lowercase: true
  },
  studentId: {
    type: String,
    required: [true, "Student ID is required"],
    trim: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: [true, "Event ID is required"]
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  assignedRole: {
    type: String,
    trim: true
  },
  acceptedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate registrations
eventRegistrationSchema.index({ 
  studentEmail: 1, 
  eventId: 1 
}, { 
  unique: true 
});

eventRegistrationSchema.index({ 
  studentId: 1, 
  eventId: 1 
}, { 
  unique: true 
});

export default mongoose.model("EventRegistration", eventRegistrationSchema);