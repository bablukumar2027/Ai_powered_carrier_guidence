import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const ngoSchema = new mongoose.Schema({
  // A. PERSONAL DETAILS
  fullName: { type: String, required: true },
  gender: { type: String, required: true },
  dob: { type: String, required: true },

  mobile: {
    type: String,
    required: true,
    match: [/^\d{10}$/, "Mobile must be 10 digits"],
  },

  email: {
    type: String,
    required: true,
    unique: true,
  },

  workerRole: { type: String, required: true },
  experience: String,

  // B. NGO DETAILS
  ngoName: { type: String, required: true },

  ngoRegNumber: {
    type: String,
    required: true,
    match: [/^\d{5}$/, "NGO Registration Number must be 5 digits"],
  },

  ngoType: { type: String, required: true },
  ngoEmail: { type: String, required: true },
  ngoAddress: { type: String, required: true },
  ngoDistrict: { type: String, required: true },
  ngoState: { type: String, required: true },
  ngoWebsite: String,

  // C. MULTI-FIELDS
  areaOfWork: [String],
  languages: [String],
  skills: [String],
  maxStudents: String,
  preferredDistricts: [String],

  // DOCUMENTS
  regCertificate: String,
  authorizationLetter: String,
  profilePhoto: String,

  // SECURITY
  password: { type: String, required: true },

  createdAt: { type: Date, default: Date.now },
});

// Hash password before save
ngoSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
ngoSchema.methods.correctPassword = async function (givenPassword) {
  return bcrypt.compare(givenPassword, this.password);
};

export const NGO = mongoose.model("NGO", ngoSchema);
