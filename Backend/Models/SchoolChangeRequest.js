import mongoose from "mongoose";

const schoolChangeRequestSchema = new mongoose.Schema(
  {
    uniqueId: {
      type: String,
      required: [true, "Unique ID is required"],
      trim: true,
      uppercase: true,
      index: true,
    },
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    oldSchool: {
      type: String,
      required: [true, "Current school name is required"],
      trim: true,
    },
    newSchool: {
      type: String,
      required: [true, "New school name is required"],
      trim: true,
    },
    reason: {
      type: String,
      required: [true, "Reason for change is required"],
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, "Academic year is required"],
      trim: true,
      match: /^\d{4}-\d{4}$/,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "current_approved",
        "new_approved",
        "approved",
        "rejected",
        "withdrawn",
        "cancelled",
        "completed",
      ],
      default: "pending",
    },
    currentSchoolApproval: {
      type: Boolean,
      default: false,
    },
    newSchoolApproval: {
      type: Boolean,
      default: false,
    },
    currentSchoolApprovedAt: {
      type: Date,
      default: null,
    },
    newSchoolApprovedAt: {
      type: Date,
      default: null,
    },
    approvedAt: {
      type: Date,
    },
    rejectedAt: {
      type: Date,
    },
    withdrawnAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    withdrawalReason: {
      type: String,
    },
    processedBy: {
      type: String,
      default: null,
    },
    processedByInstitution: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      default: null,
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Indexes for faster queries
schoolChangeRequestSchema.index({ uniqueId: 1, status: 1 });
schoolChangeRequestSchema.index({ oldSchool: 1, status: 1 });
schoolChangeRequestSchema.index({ newSchool: 1, status: 1 });
schoolChangeRequestSchema.index({ requestedAt: -1 });

// Virtual for checking if request is fully approved
schoolChangeRequestSchema.virtual("isFullyApproved").get(function () {
  return this.currentSchoolApproval && this.newSchoolApproval;
});

// Methods
schoolChangeRequestSchema.methods.approveCurrentSchool = function (approvedBy) {
  this.currentSchoolApproval = true;
  this.currentSchoolApprovedAt = new Date();
  if (this.newSchoolApproval) {
    this.status = "approved";
    this.approvedAt = new Date();
  } else {
    this.status = "current_approved";
  }
  this.processedBy = approvedBy;
  return this.save();
};

schoolChangeRequestSchema.methods.approveNewSchool = function (approvedBy) {
  this.newSchoolApproval = true;
  this.newSchoolApprovedAt = new Date();
  if (this.currentSchoolApproval) {
    this.status = "approved";
    this.approvedAt = new Date();
  } else {
    this.status = "new_approved";
  }
  this.processedBy = approvedBy;
  return this.save();
};

schoolChangeRequestSchema.methods.reject = function (reason, rejectedBy) {
  this.status = "rejected";
  this.rejectedAt = new Date();
  this.rejectionReason = reason;
  this.processedBy = rejectedBy;
  return this.save();
};

schoolChangeRequestSchema.methods.withdraw = function (reason) {
  this.status = "withdrawn";
  this.withdrawnAt = new Date();
  this.withdrawalReason = reason;
  return this.save();
};

// Statics
schoolChangeRequestSchema.statics.findPendingForSchool = function (schoolName) {
  return this.find({
    $or: [
      { oldSchool: schoolName, status: "pending" },
      { newSchool: schoolName, status: "pending" },
    ],
  }).sort({ requestedAt: -1 });
};

schoolChangeRequestSchema.statics.findByStudent = function (uniqueId) {
  return this.find({ uniqueId: uniqueId.toUpperCase() }).sort({ requestedAt: -1 });
};

const SchoolChangeRequest =
  mongoose.models.SchoolChangeRequest ||
  mongoose.model("SchoolChangeRequest", schoolChangeRequestSchema);

export default SchoolChangeRequest;
