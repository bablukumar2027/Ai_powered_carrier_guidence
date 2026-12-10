import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const governmentSchema = new mongoose.Schema({
  // SECTION A: Personal Details
  fullName: { type: String, required: true },
  gender: { type: String, enum: ["Male", "Female", "Other"], required: true },

  mobile: {
    type: String,
    required: true,
    match: [/^\d{10}$/, "Mobile must be exactly 10 digits"],
  },
  email: { type: String, required: true, unique: true },
  
  employeeId: {
    type: String,
    required: true,
    unique: true,
    match: [/^\d{10}$/, "Employee ID must be exactly 10 digits"],
  },
  // SECTION B: Government Details
  governmentRole: { type: String, required: true },
  postingDistrict: { type: String, required: true },

  // SECTION C: Work Area
  regionCovered: [{ type: String }],
  experience: { type: Number },

  // SECTION D: Access Level
  accessLevel: { type: String, required: true },


  // SECTION E: File Uploads
  govtIdCard: { type: String },
  
  profilePhoto: { type: String },

  // SECTION F: Security
  password: { type: String, required: true },

  createdAt: { type: Date, default: Date.now },
});

// Password hashing
governmentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Password compare
governmentSchema.methods.correctPassword = async function (givenPass) {
  return await bcrypt.compare(givenPass, this.password);
};

export const Government = mongoose.model("Government", governmentSchema);
