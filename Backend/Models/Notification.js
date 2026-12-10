// Backend/Models/Notification.js
import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["ebook", "pdf", "scholarship", "exam", "ngo", "roadmap", "college"],
      required: true,
    },
    link: { type: String, required: true }, // frontend route or file URL
    message: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now, index: true },
    meta: {
      resourceId: { type: String }, // optional: original resource id for dedupe
      uploaderId: { type: String },
    },
  },
  { versionKey: false }
);

NotificationSchema.index({ createdAt: -1 });

export default mongoose.model("Notification", NotificationSchema);
