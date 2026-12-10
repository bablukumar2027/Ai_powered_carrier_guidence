import mongoose from "mongoose";

const CollegeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    state: { type: String, required: true },
    district: { type: String, required: true },
    address: String,
    website: String, // New field for college website

    // existing
    programs: [String],
    cutoffs: Object, // e.g. { BSc: 85, BA: 70 }
    medium: String, // 'English', 'Hindi'
    facilities: [String],

    // geolocation
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },

    // NEW FIELDS
    category: String, // Engineering, Arts, Medical
    institutionType: String, // Government, Private, Semi-Govt
    locationType: String, // City/Town/Village
    coursesOffered: [String], // UG, PG, Diploma
    primaryAdmissionExam: String, // NEET, JEE, CUET, Merit

    // optional ratings
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CollegeSchema.index({ location: "2dsphere" });

export default mongoose.model("College", CollegeSchema);
