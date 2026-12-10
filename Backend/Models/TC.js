import mongoose from "mongoose";

const tcSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  uniqueId: {
    type: String,
    required: true,
    trim: true,
  },
  studentName: {
    type: String,
    required: true,
    trim: true,
  },
  fromSchoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institution",
    required: true,
  },
  fromSchoolName: {
    type: String,
    required: true,
    trim: true,
  },
  toSchoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institution",
    default: null,
  },
  toSchoolName: {
    type: String,
    default: "",
    trim: true,
  },
  currentClass: {
    type: String,
    required: true,
  },
  lastAcademicYear: {
    type: String,
    required: true,
    match: /^\d{4}-\d{4}$/,
  },
  reasonForLeaving: {
    type: String,
    default: "",
    trim: true,
  },
  tcStatus: {
    type: String,
    enum: ["pending", "approved", "rejected", "issued"],
    default: "pending",
  },
  tcNumber: {
    type: String,
    default: "",
    trim: true,
  },
  issuedDate: {
    type: Date,
    default: null,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institution",
    default: null,
  },
  approvedDate: {
    type: Date,
    default: null,
  },
  rejectionReason: {
    type: String,
    default: "",
    trim: true,
  },
  // TC document file path
  tcDocument: {
    type: String,
    default: "",
  },
  // Remarks from school
  remarks: {
    type: String,
    default: "",
    trim: true,
  },
  // Payment status if any TC fee
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "waived"],
    default: "pending",
  },
  // Whether student has any dues
  hasDues: {
    type: Boolean,
    default: false,
  },
  duesAmount: {
    type: Number,
    default: 0,
  },
  // Character and conduct certificate
  characterCertificate: {
    type: String,
    default: "",
  },
  // Last attendance record
  lastAttendancePercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
}, {
  timestamps: true
});

// Generate TC number automatically
tcSchema.pre('save', async function(next) {
  if (this.isNew && this.tcStatus === 'approved' && !this.tcNumber) {
    const currentYear = new Date().getFullYear();
    const sequence = await this.constructor.countDocuments({}) + 1;
    const paddedSequence = sequence.toString().padStart(6, '0');
    this.tcNumber = `TC-${currentYear}-${paddedSequence}`;
  }
  next();
});

// Static method to find pending TCs for a school
tcSchema.statics.findPendingBySchool = function(schoolId) {
  return this.find({
    fromSchoolId: schoolId,
    tcStatus: 'pending'
  }).populate('studentId', 'name uniqueId email');
};

// Static method to check if student has active TC
tcSchema.statics.hasActiveTC = function(studentId) {
  return this.findOne({
    studentId: studentId,
    tcStatus: { $in: ['pending', 'approved', 'issued'] }
  });
};

// Instance method to approve TC
tcSchema.methods.approveTC = function(approvedBy, remarks = "") {
  this.tcStatus = 'approved';
  this.approvedBy = approvedBy;
  this.approvedDate = new Date();
  this.issuedDate = new Date();
  this.remarks = remarks;
  return this.save();
};

// Instance method to reject TC
tcSchema.methods.rejectTC = function(rejectionReason) {
  this.tcStatus = 'rejected';
  this.rejectionReason = rejectionReason;
  return this.save();
};

// Instance method to issue TC
tcSchema.methods.issueTC = function(tcDocumentPath = "") {
  this.tcStatus = 'issued';
  this.issuedDate = new Date();
  if (tcDocumentPath) {
    this.tcDocument = tcDocumentPath;
  }
  return this.save();
};

const TC = mongoose.models.TC || mongoose.model("TC", tcSchema);

export default TC;