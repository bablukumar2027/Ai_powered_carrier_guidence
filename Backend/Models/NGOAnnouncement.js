import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema({
  ngoId: { type: mongoose.Schema.Types.ObjectId, ref: "NGO", required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  category: { type: String, default: "General" }, // e.g. Event, Scholarship, Workshop, Urgent
  attachments: [String], // paths (uploads/...)
  visibility: { 
    // optional filters; empty = everyone
    districts: [String],
    genders: [String], // ["Male","Female","Other"]
    minClass: String,
    maxClass: String,
    onlyGirls: { type: Boolean, default: false },
    customStudentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }]
  },
  scheduledAt: Date, // if set and > now, not published until scheduledAt
  published: { type: Boolean, default: false },
  pinned: { type: Boolean, default: false },
  isReadCount: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  publishedAt: Date
});

export default mongoose.model("NGOAnnouncement", announcementSchema);
