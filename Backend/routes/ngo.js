import express from "express";
import { ngoSignup, ngoLogin, getNGOProfile } from "../Controllers/NGOController.js";
import { uploadNGODocs } from "../middleware/uploadNGOFiles.js";

// ✔ Correct protect
import { protect } from "../middleware/GovNgoAuth.js";

// ✔ NGO-only guard
import { ngoOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// ========================
// SIGNUP (with Uploads)
// ========================
router.post(
  "/register",
  uploadNGODocs.fields([
    { name: "regCertificate", maxCount: 1 },
    { name: "authorizationLetter", maxCount: 1 },
    { name: "profilePhoto", maxCount: 1 },
  ]),
  ngoSignup
);

// ========================
// LOGIN
// ========================
router.post("/login", ngoLogin);

// ========================
// PROFILE (Protected + NGO Only)
// ========================
router.get("/profile", protect, ngoOnly, getNGOProfile);

export default router;
