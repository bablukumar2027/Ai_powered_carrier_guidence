import { NGO } from "../Models/NGO.js";
import jwt from "jsonwebtoken";

// Generate NGO Token WITH ROLE
const generateNGOToken = (id) => {
  return jwt.sign({ id, role: "ngo" }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// ------------------------------------------------------
// NGO SIGNUP CONTROLLER
// ------------------------------------------------------
export const ngoSignup = async (req, res) => {
  try {
    const data = req.body;

    // Validate Mobile
    if (!/^\d{10}$/.test(data.mobile)) {
      return res.status(400).json({
        success: false,
        message: "Mobile number must be exactly 10 digits",
      });
    }

    // NGO Registration Number: 5 digits
    if (!/^\d{5}$/.test(data.ngoRegNumber)) {
      return res.status(400).json({
        success: false,
        message: "NGO Registration Number must be exactly 5 digits",
      });
    }

    // Password match
    if (data.password !== data.confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    // CHECK FOR DUPLICATE EMAIL
    const existingNGO = await NGO.findOne({ 
      $or: [
        { email: data.email },
        { mobile: data.mobile }
      ]
    });

    if (existingNGO) {
      if (existingNGO.email === data.email) {
        return res.status(400).json({
          success: false,
          message: "Email already registered. Please use a different email or login.",
        });
      }
      if (existingNGO.mobile === data.mobile) {
        return res.status(400).json({
          success: false,
          message: "Mobile number already registered. Please use a different mobile number.",
        });
      }
    }

    // MULTI-SELECT SAFE PARSING
    const parseArray = (field) => {
      try {
        return field ? JSON.parse(field) : [];
      } catch {
        return [];
      }
    };

    data.areaOfWork = parseArray(data.areaOfWork);
    data.languages = parseArray(data.languages);
    data.skills = parseArray(data.skills);
    data.preferredDistricts = parseArray(data.preferredDistricts);

    // FILE PATHS
    data.regCertificate = req.files?.regCertificate?.[0]?.path || null;
    data.authorizationLetter = req.files?.authorizationLetter?.[0]?.path || null;
    data.profilePhoto = req.files?.profilePhoto?.[0]?.path || null;

    // REMOVE CONFIRM PASSWORD BEFORE SAVING
    delete data.confirmPassword;

    // CREATE NGO USER
    const newNGO = await NGO.create(data);

    return res.status(201).json({
      success: true,
      message: "NGO Worker Registered Successfully",
      token: generateNGOToken(newNGO._id),
      user: {
        _id: newNGO._id,
        fullName: newNGO.fullName,
        email: newNGO.email,
        mobile: newNGO.mobile,
        ngoName: newNGO.ngoName,
        role: "ngo"
      },
    });
  } catch (err) {
    console.error("NGO Signup Error:", err);
    
    // HANDLE MONGODB DUPLICATE KEY ERROR
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      const value = err.keyValue[field];
      
      if (field === 'email') {
        return res.status(400).json({
          success: false,
          message: `Email "${value}" is already registered. Please use a different email or login.`,
        });
      }
      
      if (field === 'mobile') {
        return res.status(400).json({
          success: false,
          message: `Mobile number "${value}" is already registered. Please use a different mobile number.`,
        });
      }
      
      return res.status(400).json({
        success: false,
        message: `Duplicate entry for ${field}: ${value}. Please use different values.`,
      });
    }

    // VALIDATION ERRORS
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed: " + errors.join(', '),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};

// ------------------------------------------------------
// NGO LOGIN CONTROLLER
// ------------------------------------------------------
export const ngoLogin = async (req, res) => {
  try {
    const { emailOrMobile, password } = req.body;

    const user = await NGO.findOne({
      $or: [{ email: emailOrMobile }, { mobile: emailOrMobile }],
    }).select("+password");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "No NGO account found",
      });
    }

    const correct = await user.correctPassword(password);
    if (!correct) {
      return res.status(400).json({
        success: false,
        message: "Incorrect password",
      });
    }

    return res.json({
      success: true,
      message: "Login successful",
      token: generateNGOToken(user._id),
      user,
    });
  } catch (err) {
    console.error("NGO Login Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};

// ------------------------------------------------------
// NGO PROFILE CONTROLLER
// ------------------------------------------------------
export const getNGOProfile = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: req.account, // universal protect loads full user
    });
  } catch (err) {
    console.error("Profile Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};
