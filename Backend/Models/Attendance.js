import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({
  // Student identification
  uniqueId: {
    type: String,
    required: [true, "Unique ID is required"],
    trim: true,
    uppercase: true,
    index: true
  },
  name: {
    type: String,
    required: [true, "Student name is required"],
    trim: true
  },
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institution",
    required: [true, "School ID is required"],
    index: true
  },
  class: {
    type: String,
    required: [true, "Class is required"],
    trim: true
  },
  
  // Session management
  sessionYear: {
    type: String,
    required: [true, "Session year is required"],
    match: /^\d{4}$/,
    index: true
  },
  
  // Admission tracking
  admissionDate: {
    type: Date,
    required: [true, "Admission date is required"],
    default: Date.now
  },
  
  // Attendance tracking
  totalDaysPresent: {
    type: Number,
    default: 0,
    min: 0
  },
  totalDaysSinceAdmission: {
    type: Number,
    default: 0,
    min: 0
  },
  attendancePercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // Risk and status management
  risk: {
    type: String,
    enum: ["No Risk", "Low Attendance Risk", "Normal", "Pending"],
    default: "No Risk"
  },
  status: {
    type: String,
    enum: [
      "New Admission", 
      "Grace Period (New Student)", 
      "Active", 
      "Waiting for Update", 
      "New Session Student",
      "Blocked",
      "Promoted"
    ],
    default: "New Admission"
  },
  
// Monthly tracking for detailed attendance history
  monthlyData: {
    type: Map,
    of: {
      type: Map,
      of: {
        daysPresent: Number,
        totalDays: Number,
        percentage: Number,
        lastUpdated: Date,
        month: Number,
        year: Number,
        periodType: String,
        startDate: Date,
        endDate: Date
      }
    },
    default: new Map()
  },
  
  // Update tracking
  lastAttendanceUpdate: {
    type: Date,
    default: null
  },
  
  // Active status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Archive for old sessions
  oldSessions: [{
    sessionYear: {
      type: String,
      required: true
    },
    admissionDate: Date,
    totalDaysPresent: Number,
    totalDaysSinceAdmission: Number,
    attendancePercentage: Number,
    risk: String,
    status: String,
    lastAttendanceUpdate: Date,
    class: String,
    promotionDate: Date,
    archivedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Promotion tracking
  promotionDate: {
    type: Date,
    default: null
  },
  blockedFromPromotion: {
    type: Boolean,
    default: false
  },
  promotionNotes: {
    type: String,
    default: ""
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
attendanceSchema.index({ uniqueId: 1, sessionYear: 1 });
attendanceSchema.index({ schoolId: 1, sessionYear: 1 });
attendanceSchema.index({ risk: 1, sessionYear: 1 });
attendanceSchema.index({ status: 1, sessionYear: 1 });

// Static method to get or create attendance record for session
attendanceSchema.statics.getOrCreateForSession = async function(studentData) {
  const { uniqueId, sessionYear, schoolId } = studentData;
  
  // Normalize uniqueId to uppercase for consistent storage and search
  const normalizedUniqueId = uniqueId ? uniqueId.toString().trim().toUpperCase() : '';
  
  console.log(`🔍 getOrCreateForSession: ID=${normalizedUniqueId}, Session=${sessionYear}, School=${schoolId}`);
  
  try {
    let attendance = await this.findOne({
      uniqueId: normalizedUniqueId,
      sessionYear: sessionYear,
      schoolId: schoolId
    });
    
    if (attendance) {
      console.log(`✅ Found existing attendance record: ${attendance._id}`);
      return attendance;
    }
    
    console.log(`🆕 Creating new attendance record...`);
    attendance = new this({
      ...studentData,
      uniqueId: normalizedUniqueId
    });
    
    console.log(`💾 Saving new attendance record...`);
    await attendance.save();
    console.log(`✅ New attendance record created: ${attendance._id}`);
    
    return attendance;
  } catch (error) {
    console.error(`❌ Error in getOrCreateForSession: ${error.message}`);
    console.error(`❌ Error stack: ${error.stack}`);
    throw error;
  }
};

// Static method to get current session year
attendanceSchema.statics.getCurrentSessionYear = function() {
  const today = new Date();
  const year = today.getFullYear();
  
  // If date is before April 1st, it belongs to previous year's session
  if (today.getMonth() < 3 || (today.getMonth() === 3 && today.getDate() < 1)) {
    return year.toString();
  }
  
  return year.toString();
};

// Static method to get session start date
attendanceSchema.statics.getSessionStartDate = function(sessionYear) {
  const year = parseInt(sessionYear);
  return new Date(year, 3, 1); // April 1st
};

// Static method to get session end date
attendanceSchema.statics.getSessionEndDate = function(sessionYear) {
  const year = parseInt(sessionYear) + 1;
  return new Date(year, 2, 31); // March 31st
};

// Instance method to update attendance (legacy method - use monthly updates instead)
attendanceSchema.methods.updateAttendance = function(presentDays, options = {}) {
  const today = new Date();
  const isCumulative = options.isCumulative || false;
  
  // Update attendance values
  if (isCumulative) {
    this.totalDaysPresent += presentDays;
  } else {
    // For monthly updates, totalDaysPresent should be managed by monthly data
    // This method is mainly for legacy compatibility
    this.totalDaysPresent = presentDays;
  }
  this.lastAttendanceUpdate = today;
  
  // Calculate days since admission
  const admissionDate = new Date(this.admissionDate);
  const daysSinceAdmission = Math.floor((today - admissionDate) / (1000 * 60 * 60 * 24));
  this.totalDaysSinceAdmission = Math.max(0, daysSinceAdmission);
  
  // Calculate attendance percentage
  if (this.totalDaysSinceAdmission > 0) {
    this.attendancePercentage = Math.round((this.totalDaysPresent / this.totalDaysSinceAdmission) * 100);
  }
  
  // Update status and risk based on rules
  this.updateStatusAndRisk();
  
  return this.save();
};

// Instance method to update status and risk
attendanceSchema.methods.updateStatusAndRisk = function() {
  const today = new Date();
  const admissionDate = new Date(this.admissionDate);
  const daysSinceAdmission = Math.floor((today - admissionDate) / (1000 * 60 * 60 * 24));
  
  // Grace period logic (1 day) - NEW tag for visual identification
  if (daysSinceAdmission < 1) {
    this.status = "Grace Period (New Student)";
    this.risk = "No Risk";
    return;
  }
  
  // After 1 day of admission, check if attendance was ever uploaded
  if (daysSinceAdmission >= 1 && !this.lastAttendanceUpdate) {
    // 1+ days since admission but no attendance upload yet
    this.status = "Waiting for Update";
    this.risk = "Pending";
    return;
  }
  
  // Check if waiting for update (1+ days since last attendance update)
  if (this.lastAttendanceUpdate) {
    const daysSinceLastUpdate = Math.floor((today - this.lastAttendanceUpdate) / (1000 * 60 * 60 * 24));
    if (daysSinceLastUpdate >= 1) {
      this.status = "Waiting for Update";
      this.risk = "Pending";
      return;
    }
  }
  
  // Normal risk evaluation after grace period and attendance upload
  if (this.attendancePercentage < 50) {
    this.risk = "Low Attendance Risk";
    this.status = "Active";
  } else {
    this.risk = "Normal";
    this.status = "Active";
  }
};

// Instance method to check if student is new (within 1 day)
attendanceSchema.methods.isNewStudent = function() {
  const today = new Date();
  const admissionDate = new Date(this.admissionDate);
  const daysSinceAdmission = Math.floor((today - admissionDate) / (1000 * 60 * 60 * 24));
  return daysSinceAdmission < 1;
};

// Instance method to get display status with NEW indicator
attendanceSchema.methods.getDisplayStatus = function() {
  const baseStatus = this.status;
  const isNew = this.isNewStudent();
  
  return {
    status: baseStatus,
    isNew: isNew,
    displayText: isNew ? `${baseStatus} - NEW` : baseStatus,
    daysSinceAdmission: Math.floor((new Date() - new Date(this.admissionDate)) / (1000 * 60 * 60 * 24))
  };
};

// Instance method to get monthly attendance summary
attendanceSchema.methods.getMonthlySummary = function() {
  const summary = {
    totalMonths: 0,
    totalDaysPresent: 0,
    totalPossibleDays: 0,
    averagePercentage: 0,
    monthlyBreakdown: []
  };
  
  if (this.monthlyData && this.monthlyData.size > 0) {
    this.monthlyData.forEach((yearData, year) => {
      yearData.forEach((monthData, month) => {
        summary.totalMonths++;
        summary.totalDaysPresent += monthData.daysPresent;
        summary.totalPossibleDays += monthData.totalDays;
        
        summary.monthlyBreakdown.push({
          year: parseInt(year),
          month: parseInt(month) + 1, // Convert back to 1-based
          daysPresent: monthData.daysPresent,
          totalDays: monthData.totalDays,
          percentage: monthData.percentage,
          lastUpdated: monthData.lastUpdated
        });
      });
    });
    
    // Sort by year and month
    summary.monthlyBreakdown.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });
    
    // Calculate average percentage
    if (summary.totalPossibleDays > 0) {
      summary.averagePercentage = Math.round((summary.totalDaysPresent / summary.totalPossibleDays) * 100);
    }
  }
  
  return summary;
};

// Instance method to promote to next session
attendanceSchema.methods.promoteToNextSession = function(nextSessionYear, newClass, options = {}) {
  const today = new Date();
  
  // Archive current session data
  this.oldSessions.push({
    sessionYear: this.sessionYear,
    admissionDate: this.admissionDate,
    totalDaysPresent: this.totalDaysPresent,
    totalDaysSinceAdmission: this.totalDaysSinceAdmission,
    attendancePercentage: this.attendancePercentage,
    risk: this.risk,
    status: this.status,
    lastAttendanceUpdate: this.lastAttendanceUpdate,
    class: this.class,
    promotionDate: today
  });
  
  // Reset for new session
  this.sessionYear = nextSessionYear;
  this.class = newClass;
  this.admissionDate = this.constructor.getSessionStartDate(nextSessionYear);
  this.totalDaysPresent = 0;
  this.totalDaysSinceAdmission = 0;
  this.attendancePercentage = 0;
  this.risk = "No Risk";
  this.status = "New Session Student";
  this.lastAttendanceUpdate = null;
  this.promotionDate = today;
  this.blockedFromPromotion = false;
  this.promotionNotes = options.notes || "";
  
  return this.save();
};

// Instance method to block from promotion
attendanceSchema.methods.blockFromPromotion = function(reason) {
  this.blockedFromPromotion = true;
  this.promotionNotes = reason;
  this.status = "Blocked";
  return this.save();
};

// Static method to get students at risk
attendanceSchema.statics.getStudentsAtRisk = function(schoolId, sessionYear) {
  return this.find({
    schoolId: schoolId,
    sessionYear: sessionYear || this.getCurrentSessionYear(),
    risk: { $in: ["Low Attendance Risk", "Pending"] },
    isActive: true
  }).sort({ attendancePercentage: 1 });
};

// Static method to get attendance statistics
attendanceSchema.statics.getAttendanceStats = function(schoolId, sessionYear) {
  return this.aggregate([
    {
      $match: {
        schoolId: mongoose.Types.ObjectId(schoolId),
        sessionYear: sessionYear || this.getCurrentSessionYear(),
        isActive: true
      }
    },
    {
      $group: {
        _id: "$risk",
        count: { $sum: 1 },
        avgAttendance: { $avg: "$attendancePercentage" }
      }
    }
  ]);
};

const Attendance = mongoose.models.Attendance || mongoose.model("Attendance", attendanceSchema);

export default Attendance;