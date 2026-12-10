import express from "express";
import {
  governmentSignup,
  governmentLogin,
  getGovernmentProfile,
} from "../Controllers/GovController.js";

import { uploadGovDocs } from "../middleware/uploadGovFiles.js";

// ✔️ Correct middleware import
import { protect } from "../middleware/GovNgoAuth.js";

// ✔️ Government-only guard
import { governmentOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// ================= SIGNUP =================
router.post(
  "/signup",
  uploadGovDocs.fields([
    { name: "govtIdCard", maxCount: 1 },
  
  ]),
  governmentSignup
);

// ================= LOGIN =================
router.post("/login", governmentLogin);

// ================= PROFILE (Protected + Gov only) =================
router.get("/profile", protect, governmentOnly, getGovernmentProfile);

export default router;
