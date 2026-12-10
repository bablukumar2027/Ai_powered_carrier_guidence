import mongoose from "mongoose";

const studentRequestSchema = new mongoose.Schema(
  {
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
      enum: ["user"],
      default: "user",
    },
    
    // Institution type selection
    institutionType: {
      type: String,
      enum: ["School", "College"],
      required: [true, "Institution type is required"],
    },
    
    // For School Students
    currentClass: {
      type: String,
      default: "",
    },
    
    // For College Students
    degree: {
      type: String,
      default: "",
    },
    year: {
      type: String,
      default: "",
    },
    
    // Common field for institution name (stored in lowercase for case-insensitive comparison)
    institutionName: {
      type: String,
      required: [true, "Institution name is required"],
      lowercase: true,
      trim: true,
    },
    
    // Legacy field for backward compatibility
    otherCourse: {
      type: String,
      default: "",
    },
    schoolCollege: {
      type: String,
      default: "",
    },
    mobile: {
      type: String,
      default: "",
    },
    parentName: {
      type: String,
      default: "",
    },
    parentMobile: {
      type: String,
      default: "",
    },
    aadharAbcId: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      default: "",
    },
    pincode: {
      type: String,
      default: "",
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
    },
    district: {
      type: String,
      default: "",
    },

    // Request specific fields
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    
    // Reference to the institution that processed this request
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      default: null,
    },
    
    // Processing timestamp
    processedAt: {
      type: Date,
      default: null,
    },
    
    // Rejection reason (if rejected)
    rejectionReason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Index for faster queries
studentRequestSchema.index({ institutionName: 1, status: 1 });
studentRequestSchema.index({ email: 1 });

const StudentRequest =
  mongoose.models.StudentRequest || mongoose.model("StudentRequest", studentRequestSchema);

export default StudentRequest;