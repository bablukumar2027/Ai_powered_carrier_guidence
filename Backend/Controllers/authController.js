import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../Models/User.js";
import StudentRequest from "../Models/StudentRequest.js";
// Ensure this middleware exists in your project structure
import { validateRegistrationUniqueness } from "../middleware/validationMiddleware.js";

/**
 * @desc Register a new user (creates request for institution approval)
 * @route POST /api/auth/signup
 */
export const signup = [
  // 1. Middleware to check uniqueness before processing
  validateRegistrationUniqueness,
  
  // 2. Main Controller Logic
  async (req, res) => {
    try {
      const {
        uniqueId,
        name,
        email,
        password,
        role,
        institutionType,
        currentClass,
        degree,
        year,
        otherCourse,
        schoolCollege,
        mobile,
        parentName,
        parentMobile,
        aadharAbcId,
        dateOfBirth,
        interests,
        address,
        pincode,
        state,
        district,
        institutionName,
      } = req.body;

      // Handle case where schoolCollege might be sent instead of institutionName
      const finalInstitutionName = institutionName || schoolCollege;

      // Auto-detect institution type based on class if not provided
      let finalInstitutionType = institutionType;
      if (!finalInstitutionType) {
        if (currentClass === "10th" || currentClass === "12th") {
          finalInstitutionType = "School";
        } else {
          finalInstitutionType = "College";
        }
      }

      // Generate unique ID if not provided (Format: XXX123456)
      let finalUniqueId = uniqueId;
      if (!finalUniqueId) {
        const prefix = name.substring(0, 3).toUpperCase();
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        finalUniqueId = `${prefix}${randomNum}`;
      }

      // Check if student was previously rejected and can re-register
      // (req.rejectedRequest is attached by the middleware if found)
      const existingRejectedRequest = req.rejectedRequest || await StudentRequest.findOne({
        email: email.toLowerCase(),
        status: "rejected",
        canReRegister: true
      });

      if (existingRejectedRequest) {
        console.log('🔄 Student was previously rejected, allowing re-registration');
        // Increment re-registration attempts
        existingRejectedRequest.reRegistrationAttempts += 1;
        await existingRejectedRequest.save();
      }

      // Validation: Check required fields
      if (!finalUniqueId || !name || !email || !password || !finalInstitutionType || !finalInstitutionName) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields",
          required: ["name", "email", "password", "institutionType", "institutionName"],
        });
      }

      // Check for existing PENDING or APPROVED request for same institution
      const existingRequest = await StudentRequest.findOne({
        email: email.toLowerCase(),
        institutionName: finalInstitutionName.toLowerCase(),
        status: { $in: ["pending", "approved"] }
      });

      if (existingRequest) {
        if (existingRequest.status === "pending") {
          return res.status(400).json({
            success: false,
            message: "You already have a pending request for this institution. Please wait for approval.",
          });
        } else if (existingRequest.status === "approved") {
          return res.status(400).json({
            success: false,
            message: "You are already registered with this institution. Please login directly.",
          });
        }
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const newRequest = new StudentRequest({
        uniqueId: finalUniqueId.toUpperCase(),
        name,
        email,
        password: hashedPassword,
        role: role || "user",
        institutionType: finalInstitutionType,
        currentClass,
        degree,
        year,
        otherCourse,
        schoolCollege,
        mobile,
        parentName,
        parentMobile,
        aadharAbcId,
        dateOfBirth,
        interests,
        address,
        pincode,
        state,
        district,
        institutionName: finalInstitutionName?.toLowerCase(),
      });

      await newRequest.save();
      console.log("Student request created successfully with ID:", newRequest._id);

      res.status(201).json({
        success: true,
        message: "Registration request submitted successfully. Your institution will review and approve your request.",
        request: {
          id: newRequest._id,
          name: newRequest.name,
          email: newRequest.email,
          institutionName: newRequest.institutionName,
          status: newRequest.status,
          uniqueId: newRequest.uniqueId
        },
      });
    } catch (error) {
      console.error("Signup error:", error);

      // Handle MongoDB duplicate key errors
      if (error.code === 11000) {
        const field = Object.keys(error.keyValue)[0];
        return res.status(400).json({
          success: false,
          message: `Duplicate ${field} found. Please use a different ${field}.`,
        });
      }

      res.status(500).json({
        success: false,
        message: "Server error during signup",
        error: error.message,
      });
    }
  }
];

/**
 * @desc Login user (Standard Login with Unique ID)
 * @route POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { uniqueId, password } = req.body;

    if (!password || !uniqueId) {
      return res.status(400).json({
        success: false,
        message: "Please provide Unique ID and password.",
      });
    }

    // 1. First, check if the User exists (Already Approved Student)
    let user = await User.findOne({ uniqueId: uniqueId.toUpperCase() });

    // 2. If user not found, check if there's a Pending/Rejected Request
    if (!user) {
      const request = await StudentRequest.findOne({ uniqueId: uniqueId.toUpperCase() });

      if (request) {
        const isRequestMatch = await bcrypt.compare(password, request.password);
        if (isRequestMatch) {
          if (request.status === "pending") {
            return res.status(403).json({
              success: false,
              message: "Your registration request is pending approval from your institution.",
              requestStatus: "pending",
              institutionName: request.institutionName
            });
          } else if (request.status === "rejected") {
            return res.status(403).json({
              success: false,
              message: "Your request was rejected. Reason: " + (request.rejectionReason || "No reason provided"),
              requestStatus: "rejected",
              canReRegister: request.canReRegister,
            });
          }
        }
      }

      return res.status(400).json({
        success: false,
        message: "User not found with these credentials",
      });
    }

    // 3. Verify User Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // 4. Generate Token
    const token = jwt.sign({ id: user._id, role: "student" }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        id: user._id,
        uniqueId: user.uniqueId,
        name: user.name,
        role: user.role,
        institutionName: user.institutionName,
        currentClass: user.currentClass,
        schoolCollege: user.schoolCollege,
        // ... add other non-sensitive fields
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
      error: error.message,
    });
  }
};

/**
 * @desc Get current logged-in user
 * @route GET /api/auth/me
 */
export const getMe = async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Error in getMe:", error);
    res.status(500).json({ success: false, message: "Server error fetching user details" });
  }
};

/**
 * @desc Logout user
 * @route POST /api/auth/logout
 */
export const logout = async (req, res) => {
  try {
    // Logout is mainly handled on frontend by removing JWT
    res.status(200).json({ success: true, message: "User logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ success: false, message: "Server error during logout" });
  }
};

/**
 * @desc Update user profile
 * @route PUT /api/auth/update-profile
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      email,
      mobile,
      parentName,
      parentMobile,
      currentClass,
      otherCourse,
      schoolCollege,
      address,
      pincode,
      state,
      district,
      interests
    } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // --- VALIDATION START ---
    const errors = {};

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address';
    }
    if (mobile && !/^\d{10}$/.test(mobile)) {
      errors.mobile = 'Enter a valid 10-digit mobile number';
    }
    if (parentMobile && !/^\d{10}$/.test(parentMobile)) {
      errors.parentMobile = 'Enter a valid 10-digit parent mobile number';
    }
    if (pincode && !/^\d{6}$/.test(pincode)) {
      errors.pincode = 'Pincode must be exactly 6 digits';
    }
    if (currentClass === 'Other' && (!otherCourse || !otherCourse.trim())) {
      errors.otherCourse = 'Please specify your course';
    }
    
    // Check Email Uniqueness (excluding self)
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser && existingUser._id.toString() !== userId) {
        errors.email = 'Email already taken by another user';
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, message: "Validation failed", errors });
    }
    // --- VALIDATION END ---

    // Construct update object
    const updatedFields = {};
    if (email !== undefined) updatedFields.email = email;
    if (mobile !== undefined) updatedFields.mobile = mobile;
    if (parentName !== undefined) updatedFields.parentName = parentName;
    if (parentMobile !== undefined) updatedFields.parentMobile = parentMobile;
    if (currentClass !== undefined) updatedFields.currentClass = currentClass;
    if (otherCourse !== undefined) updatedFields.otherCourse = otherCourse;
    if (schoolCollege !== undefined) updatedFields.schoolCollege = schoolCollege;
    if (address !== undefined) updatedFields.address = address;
    if (pincode !== undefined) updatedFields.pincode = pincode;
    if (state !== undefined) updatedFields.state = state;
    if (district !== undefined) updatedFields.district = district;
    if (interests !== undefined) updatedFields.interests = interests;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updatedFields },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser
    });
  } catch (error) {
    console.error("Update profile error:", error);
    if (error.name === 'ValidationError') {
       return res.status(400).json({ success: false, message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ success: false, message: "Error updating profile", error: error.message });
  }
};

// =========================================================
//  ADDITIONAL AADHAAR FEATURES
// =========================================================

/**
 * @desc Register student with Aadhaar-based Unique ID
 * @route POST /api/auth/register-aadhaar
 */
export const registerWithAadhaar = async (req, res) => {
  try {
    const {
      name,
      aadhaarNumber,
      dateOfBirth,
      email,
      password,
      mobile,
      parents,
      address,
      pincode,
      state,
      district,
      gender,
      initialSession
    } = req.body;

    if (!name || !aadhaarNumber || !dateOfBirth || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields: name, Aadhaar, DOB, email, password",
      });
    }

    if (!/^\d{12}$/.test(aadhaarNumber)) {
      return res.status(400).json({ success: false, message: "Aadhaar number must be exactly 12 digits" });
    }

    // Logic to Hash Aadhaar and check existing
    // Note: Ensure hashAadhaar static method exists in User Model
    const aadhaarHash = await User.hashAadhaar(aadhaarNumber);
    const aadhaarLast4 = aadhaarNumber.slice(-4);

    const existingAadhaar = await User.findOne({ aadhaarHash });
    if (existingAadhaar) {
      return res.status(400).json({
        success: false,
        message: "Aadhaar already registered. Please login with your existing account.",
        uniqueId: existingAadhaar.uniqueId
      });
    }

    // Check for Email Duplicate
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
       return res.status(400).json({ success: false, message: "Email already registered." });
    }

    const uniqueId = await User.generateUniqueId(aadhaarHash, state || "JK");
    const hashedPassword = await bcrypt.hash(password, 12);

    const student = new User({
      name,
      uniqueId,
      email,
      password: hashedPassword,
      aadhaarHash,
      aadhaarLast4,
      dateOfBirth: new Date(dateOfBirth),
      parents: parents || {},
      mobile: mobile || "",
      address: address || "",
      pincode: pincode || "",
      state: state || "",
      district: district || "",
      gender: gender || "Other",
      role: "user",
      sessions: initialSession ? [{
        ...initialSession,
        admittedAt: new Date(),
        status: 'active',
        tcApproved: false,
      }] : []
    });

    await student.save();

    const token = jwt.sign({ id: student._id, role: student.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      success: true,
      message: "Student registered successfully",
      token,
      student: {
        id: student._id,
        uniqueId: student.uniqueId,
        name: student.name,
        currentSession: student.getCurrentSession ? student.getCurrentSession() : null
      }
    });
  } catch (error) {
    console.error("Aadhaar registration error:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

/**
 * @desc Login with flexible Identifier (Email / Unique ID / Aadhaar Last 4)
 * @route POST /api/auth/login-aadhaar
 */
export const loginWithAadhaar = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: "Please provide identifier and password" });
    }

    // Find user by multiple identifiers
    let user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { uniqueId: identifier.toUpperCase() },
        { aadhaarLast4: identifier }
      ]
    });

    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        id: user._id,
        uniqueId: user.uniqueId,
        name: user.name,
        email: user.email,
        aadhaarLast4: user.aadhaarLast4,
        institutionName: user.institutionName,
      },
    });
  } catch (error) {
    console.error("Aadhaar login error:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};