import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    uniqueId: {
      type: String,
      required: [true, "Unique ID is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    // Aadhaar-based immutable identity
    aadhaarHash: {
      type: String,
      required: [true, "Aadhaar hash is required"],
      unique: true,
      trim: true,
    },
    aadhaarLast4: {
      type: String,
      required: [true, "Last 4 digits of Aadhaar are required"],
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
      enum: ["user", "admin", "student"],
      default: "user",
    },
    // Institution type selection
    institutionType: {
      type: String,
      enum: ["School", "College"],
      default: "School",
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
    
    // Common field for institution name
    institutionName: {
      type: String,
      default: "",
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
    
    // Permanent personal details (immutable after registration)
    dateOfBirth: {
      type: Date,
      required: [true, "Date of birth is required"],
    },
    parents: {
      fatherName: { type: String, required: true },
      motherName: { type: String },
      guardianName: { type: String },
    },
    
    // Session history for lifelong tracking
    sessions: [{
      academicYear: {
        type: String,
        required: true,
        match: /^\d{4}-\d{4}$/,
      },
      schoolId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Institution",
        required: true,
      },
      schoolName: {
        type: String,
        required: true,
      },
      class: {
        type: String,
        required: true,
      },
      division: {
        type: String,
        default: "",
      },
      status: {
        type: String,
        enum: ["active", "passed-out", "dropout", "transferred"],
        default: "active",
      },
      tcApproved: {
        type: Boolean,
        default: false,
      },
      admittedAt: {
        type: Date,
        default: Date.now,
      },
      leftAt: {
        type: Date,
        default: null,
      },
      promotedFrom: {
        type: String,
        default: null,
      },
    }],
    
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Other",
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
    
    // Request status for students who registered through request system
    requestStatus: {
      type: String,
      enum: ["direct", "approved"],
      default: "direct",
    },
    
    // Reference to the original request if applicable
    originalRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentRequest",
      default: null,
    },

    // TC tracking fields
    tcIssued: {
      type: Boolean,
      default: false,
    },
    tcNumber: {
      type: String,
      default: "",
      trim: true,
    },
    tcIssuedDate: {
      type: Date,
      default: null,
    },
    tcIssuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      default: null,
    },

    // Attendance and behavior tracking
    attendanceData: {
      last30Days: {
        type: Number,
        default: 0, // Days present out of last 30
        min: 0,
        max: 30
      },
      lastUpdated: {
        type: Date,
        default: null
      },
      percentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
      }
    },
    behaviorScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 10
    },
    
    // Last action taken on student
    lastAction: {
      type: String,
      enum: ['tackled', 'pending', 'escalated'],
      default: 'pending'
    },
    actionTaken: {
      type: Boolean,
      default: false
    },
    
    // Attendance actions by counsellors
    attendanceActions: [{
      action: {
        type: String,
        enum: ['tackled', 'pending', 'escalated'],
        required: true
      },
      notes: {
        type: String,
        default: ''
      },
      counsellorId: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
      },
      institutionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
      },
      actionDate: {
        type: Date,
        default: Date.now
      }
    }]
  },
  { timestamps: true }
);

// Static method to hash Aadhaar
userSchema.statics.hashAadhaar = async function(aadhaarNumber) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(aadhaarNumber, salt);
};

// Static method to generate Unique ID from Aadhaar hash
userSchema.statics.generateUniqueId = async function(aadhaarHash, state = "JK") {
  const currentYear = new Date().getFullYear();
  const sequence = await this.countDocuments({}) + 1;
  const paddedSequence = sequence.toString().padStart(5, '0');
  return `${state}-${currentYear}-${paddedSequence}`;
};

// Instance method to add new session
userSchema.methods.addSession = function(sessionData) {
  // Ensure sessions array exists
  if (!this.sessions || !Array.isArray(this.sessions)) {
    this.sessions = [];
  }
  
  // Check if student has previous session that needs TC approval
  const activeSession = this.sessions.find(s => s.status === 'active' && !s.tcApproved);
  if (activeSession) {
    throw new Error("TC not approved by previous school. Cannot admit to new school.");
  }
  
  // Add new session
  this.sessions.push({
    ...sessionData,
    admittedAt: new Date(),
    status: 'active',
    tcApproved: false,
  });
  
  return this.save();
};

// Instance method to approve TC
userSchema.methods.approveTC = function(schoolId) {
  // Ensure sessions array exists
  if (!this.sessions || !Array.isArray(this.sessions)) {
    this.sessions = [];
  }
  
  const activeSession = this.sessions.find(s => 
    s.schoolId && s.schoolId.toString() === schoolId.toString() && s.status === 'active'
  );
  
  if (activeSession) {
    activeSession.tcApproved = true;
    activeSession.leftAt = new Date();
    activeSession.status = 'transferred';
    return this.save();
  }
  
  throw new Error("No active session found for this school");
};

// Instance method to get current session
userSchema.methods.getCurrentSession = function() {
  // Ensure sessions array exists
  if (!this.sessions || !Array.isArray(this.sessions)) {
    return null;
  }
  return this.sessions.find(s => s.status === 'active');
};

// Instance method to check if student is missing
userSchema.methods.isMissing = function(currentAcademicYear) {
  // Ensure sessions array exists
  if (!this.sessions || !Array.isArray(this.sessions) || this.sessions.length === 0) {
    return false;
  }
  const lastSession = this.sessions[this.sessions.length - 1];
  if (!lastSession) return false;
  
  // Student is missing if last session was previous year and no new session for current year
  const lastYear = parseInt(lastSession.academicYear.split('-')[0]);
  const currentYear = parseInt(currentAcademicYear.split('-')[0]);
  
  return (currentYear - lastYear === 1) && 
         !this.sessions.some(s => s.academicYear === currentAcademicYear);
};

// Pre-save middleware to ensure Aadhaar is hashed
userSchema.pre('save', async function(next) {
  if (this.isModified('aadhaarHash') && !this.aadhaarHash.startsWith('$2')) {
    // If aadhaarHash is not already hashed, hash it
    this.aadhaarHash = await bcrypt.hash(this.aadhaarHash, 12);
  }
  next();
});

const User =
  mongoose.models.User || mongoose.model("User", userSchema);

export default User;