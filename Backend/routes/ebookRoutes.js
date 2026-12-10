import express from "express";
import {
  uploadEbook,
  getEbooks,
  getClasses,
  getSubjects,
  getChapters,
  getMaterials,
  downloadMaterial,
  seedData,
  deleteMaterial,
  diagnoseAndFixEbooks
} from "../Controllers/ebookController.js";
import { protect } from "../middleware/GovNgoAuth.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/upload", protect, upload.single("pdf"), uploadEbook);
router.get("/", getEbooks);

router.get("/classes", getClasses);
router.get("/subjects/:classId", getSubjects);
router.get("/chapters/:classId/:subjectId", getChapters);
router.get("/materials/:classId/:subjectId/:chapterId", getMaterials);

router.get("/download/:materialId", downloadMaterial);

// ⭐ NEW DELETE ROUTE
router.delete("/delete/:materialId", protect, deleteMaterial);

router.post("/seed-data", protect, seedData);
router.get("/seed-now", seedData);

// 🔧 Diagnostic route
router.get("/diagnose", diagnoseAndFixEbooks);

export default router;
