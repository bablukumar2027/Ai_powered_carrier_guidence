import { Government } from "../Models/Government.js";
import jwt from "jsonwebtoken";

// Generate token with ROLE
const generateGovToken = (id) => {
  return jwt.sign({ id, role: "government" }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

export const governmentSignup = async (req, res) => {
  try {
    const {
      fullName,
      gender,
      dob,
      mobile,
      email,
      employeeId,
      governmentRole,
      postingDistrict,
      regionCovered,
      experience,
      accessLevel,
      password,
    } = req.body;

    // FILES
    const govtIdCard = req.files?.govtIdCard?.[0]?.path || null;
    
    

    // REGION Parsing
    let parsedRegions = [];
    if (Array.isArray(regionCovered)) {
      parsedRegions = regionCovered;
    } else if (typeof regionCovered === "string" && regionCovered !== "") {
      try {
        parsedRegions = JSON.parse(regionCovered);
      } catch {
        parsedRegions = regionCovered.split(",");
      }
    }

    // CHECK DUPLICATE
    const exists = await Government.findOne({
      $or: [{ email }, { employeeId }],
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Email or Employee ID already exists",
      });
    }

    // CREATE USER
    const user = await Government.create({
      fullName,
      gender,

      mobile,
      email,
      employeeId,
      governmentRole,
      postingDistrict,
      regionCovered: parsedRegions,
      experience,
      accessLevel,
      password,
      govtIdCard,
     
    });

    const token = generateGovToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Signup successful",
      token,
      user,
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};

export const governmentLogin = async (req, res) => {
  try {
    const { employeeIdOrEmail, password } = req.body;

    if (!employeeIdOrEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    const user = await Government.findOne({
      $or: [{ email: employeeIdOrEmail }, { employeeId: employeeIdOrEmail }],
    }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    const isCorrect = await user.correctPassword(password);
    if (!isCorrect) {
      return res.status(401).json({
        success: false,
        message: "Incorrect password",
      });
    }

    const token = generateGovToken(user._id);

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ================== PROFILE (SAFE) ==================
export const getGovernmentProfile = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: req.account, // Universal protect already loaded full user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};
