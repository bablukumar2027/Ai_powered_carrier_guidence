import express from "express";
import jwt from "jsonwebtoken";
import {
  registerInstitution,
  loginInstitution,
  counsellorLogin
} from "../Controllers/schollegeControllers.js";

const router = express.Router();

// ================= REGISTER =================
router.post("/register", registerInstitution);

// ================= LOGIN =================
router.post("/login", loginInstitution);
router.post("/counsellor/login", counsellorLogin);

// ================= LOGOUT =================
router.post("/logout", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    // Decode token without verifying (for logout purpose)
    const decoded = jwt.decode(token);
    if (!decoded) {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }

    console.log(`User logging out: ${decoded.user?.name || decoded.user?.email || 'Unknown'}`);
    res.status(200).json({ success: true, message: "Logged out successfully", logoutTime: new Date().toISOString() });

  } catch (error) {
    console.error("Error in logout route:", error);
    res.status(500).json({ success: false, message: "Server error during logout", error: error.message });
  }
});

// ================= PROFILE =================
router.get("/profile", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Dynamic import to avoid circular dependency issues
    const Institution = (await import('../Models/Institution.js')).default;
    const SchollegeUser = (await import('../Models/schollegeMod.js')).default;

    let institution;
    const userId = decoded.user?.id || decoded.userId;

    // Try to find SchollegeUser first
    const schollegeUser = await SchollegeUser.findById(userId);
    if (schollegeUser) {
      institution = await Institution.findById(schollegeUser.institutionId);
    } else {
      // Fallback: check if user is a counsellor in any institution
      if (decoded.user?.institutionId) {
        institution = await Institution.findById(decoded.user.institutionId);
      } else {
        institution = await Institution.findOne({ "counsellors._id": userId });
      }
    }

    if (!institution) {
      return res.status(404).json({ success: false, message: "Institution not found" });
    }

    // Prepare response data
    let responseData = {
      success: true,
      _id: institution._id,
      institutionId: institution.institutionId,
      institutionName: institution.institutionName,
      institutionType: institution.institutionType,
      name: institution.institutionName,
      userType: institution.institutionType,
      email: institution.adminEmail,
      principalName: institution.principalName,
      principalContact: institution.principalContact,
      address: institution.address,
      website: institution.website,
      classes: institution.classes,
      degrees: institution.degrees,
      counsellors: institution.counsellors
    };

    // If user is a counsellor, include counsellor-specific info
    if (!schollegeUser && decoded.user?.userType === 'counsellor') {
      const counsellor = institution.counsellors.find(c => c._id.toString() === userId);
      if (counsellor) {
        responseData.userType = 'counsellor';
        responseData.name = counsellor.name;
        responseData.email = counsellor.email;
      }
    }

    res.status(200).json(responseData);

  } catch (error) {
    console.error("Error in institution profile route:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
});

export default router;
