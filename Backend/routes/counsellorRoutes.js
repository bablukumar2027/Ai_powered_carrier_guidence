import express from "express";
import auth from "../middleware/schollegeauth.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  registerCounsellor,
  getCounsellors,
  updateCounsellor,
  deleteCounsellor,
  counsellorLogin,
  getLowAttendanceStudents,
  updateAttendanceAction,
  sendBulkAttendanceWarning
} from "../Controllers/counsellorController.js";

const router = express.Router();

// ✅ Simple test route
router.get("/test", (req, res) => {
  console.log('🧪 Test route called');
  res.json({
    message: "Counsellor routes are working",
    timestamp: new Date().toISOString()
  });
});

// ✅ Test token endpoint
router.get("/test-token", auth, (req, res) => {
  console.log('🔍 Test token route called');
  console.log('🔍 req.user:', req.user);
  res.json({
    message: "Token is valid",
    user: req.user,
    timestamp: new Date().toISOString()
  });
});

/* ============ LOGIN (NO AUTH REQUIRED) ============ */
router.post("/login", counsellorLogin);

/* ============ PROTECTED ROUTES (MANAGEMENT) ============ */
router.post("/register", auth, registerCounsellor);
router.get("/", auth, (req, res, next) => {
  console.log('🚀 GET /api/counsellor route hit');
  next();
}, getCounsellors);

/* ============ DEBUG ROUTE ============ */
router.get("/debug-token", auth, (req, res) => {
  console.log('🔍 Debug token route called');
  console.log('🔍 req.user:', req.user);
  res.json({
    message: "Token debug",
    user: req.user,
    userId: req.user?.id
  });
});

/* ============ LOW ATTENDANCE & ACTIONS ROUTES ============ */
router.get("/low-attendance-students", auth, getLowAttendanceStudents);
router.put("/attendance-action", auth, updateAttendanceAction);
router.post("/send-bulk-warning", auth, sendBulkAttendanceWarning);

/* ============ PARAMETERIZED ROUTES (MUST BE LAST) ============ */
router.put("/:counsellorId", auth, updateCounsellor);
router.delete("/:counsellorId", auth, deleteCounsellor);

export default router;
