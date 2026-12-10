import mongoose from "mongoose";

const SchoolSchema = new mongoose.Schema({
  state: { type: String, required: true },
  district: { type: String, required: true },
  category: { type: String, required: true }, // Primary, Secondary, Higher Secondary
  minClass: { type: Number, required: true },
  maxClass: { type: Number, required: true },
  name: { type: String, required: true },
  location: { type: String },
  website: { type: String },
  notes: { type: String }
});

export default mongoose.model("School", SchoolSchema);
