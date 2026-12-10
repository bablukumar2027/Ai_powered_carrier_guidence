import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["Workshop", "Seminar", "Skill Session"],
      required: [true, "Event type is required"],
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
    },
    skills: [String],
    date: {
      type: String,
      required: [true, "Event date is required"],
    },
    time: {
      type: String,
      required: [true, "Event time is required"],
    },
    mode: {
      type: String,
      enum: ["Online", "Offline"],
      required: [true, "Event mode is required"],
    },
venue: {
      type: String,
      required: function () {
        return this.mode === "Offline";
      },
    },
    government: {
      type: String,
      required: false,
    },
    ngo: {
      type: String,
      required: false,
    },
    targetAudience: {
      type: String,
      enum: ["All", "Girls Only"],
      default: "All",
    },
  },
  { timestamps: true }
);

// ✔ FIX → Use EventSchema (capital E)
const Event =
  mongoose.models.Event || mongoose.model("Event", EventSchema);

export default Event;
