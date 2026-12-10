import express from "express";
import {
  signup,
  login,
  getMe,
  logout,
  updateProfile,
  registerWithAadhaar,
  loginWithAadhaar
} from "../Controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { checkRegistrationStatus } from "../Controllers/registrationStatusController.js";
import { refreshToken } from "../utils/tokenUtils.js";

const router = express.Router();

// ✅ Register a new user
router.post("/signup", signup);

// ✅ Login user
router.post("/login", login);

// ✅ Get current user details (protected)
router.get("/me", verifyToken, getMe);

// ✅ Logout user
router.post("/logout", logout);

// ✅ UPDATE PROFILE ROUTE
router.put("/update-profile", verifyToken, updateProfile);

// ✅ Aadhaar-based registration and login
router.post("/register-aadhaar", registerWithAadhaar);
router.post("/login-aadhaar", loginWithAadhaar);

// ✅ Check registration status
router.get("/registration-status", checkRegistrationStatus);

// ✅ Refresh token endpoint
router.post("/refresh-token", async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided for refresh' 
      });
    }

    const result = await refreshToken(token);
    
    if (result.success) {
      res.status(200).json(result);
    } else {
      res.status(401).json(result);
    }
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Token refresh failed' 
    });
  }
});

// ✅ Default test route
router.get("/", (req, res) => res.send("✅ Auth routes are working"));

export default router;
