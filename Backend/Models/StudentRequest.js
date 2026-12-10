import mongoose from "mongoose";

const studentRequestSchema = new mongoose.Schema(
  {
    uniqueId: {
      type: String,
      required: [true, "Unique ID is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    institutionType: {
      type: String,
      enum: ["School", "College"],
      required: [true, "Institution type is required"],
    },
    currentClass: {
      type: String,
      default: "",
      trim: true,
    },
    degree: {
      type: String,
      default: "",
      trim: true,
    },
    year: {
      type: String,
      default: "",
      trim: true,
    },
    otherCourse: {
      type: String,
      default: "",
      trim: true,
    },
    schoolCollege: {
      type: String,
      default: "",
      trim: true,
    },
    mobile: {
      type: String,
      default: "",
      trim: true,
    },
    parentName: {
      type: String,
      default: "",
      trim: true,
    },
    motherName: {
      type: String,
      default: "",
      trim: true,
    },
    parentMobile: {
      type: String,
      default: "",
      trim: true,
    },
    aadharAbcId: {
      type: String,
      default: "",
      uppercase: true,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Other",
    },
    interests: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },
    pincode: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator: function (v) {
          return !v || /^\d{6}$/.test(v);
        },
        message: "Pincode must be exactly 6 digits",
      },
    },
    state: {
      type: String,
      default: "",
      trim: true,
    },
    district: {
      type: String,
      default: "",
      trim: true,
    },
    institutionName: {
      type: String,
      required: [true, "Institution name is required"],
      lowercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      default: null,
    },
    processedAt: {
      type: Date,
      default: null,
    },
    canReRegister: {
      type: Boolean,
      default: true,
    },
    reRegistrationAttempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Index for faster queries
studentRequestSchema.index({ institutionName: 1, status: 1 });
studentRequestSchema.index({ uniqueId: 1, email: 1 });

const StudentRequest =
  mongoose.models.StudentRequest ||
  mongoose.model("StudentRequest", studentRequestSchema);

export default StudentRequest;
