import express from "express";
import {
  addCollege,
  getColleges,
  getStates,
  getDistricts,
  getCategories,
  getCollegeById,
  getNearbyColleges,
  searchColleges,
} from "../Controllers/collegeController.js";

const router = express.Router();

// POST /api/colleges/add
router.post("/add", addCollege);

// GET /api/colleges/search?search=
router.get("/search", searchColleges);

// GET /api/colleges/states
router.get("/states", getStates);

// GET /api/colleges/districts?state=Bihar
router.get("/districts", getDistricts);

// GET /api/colleges/categories
router.get("/categories", getCategories);

// GET /api/colleges/nearby?state=&district=&limit=
router.get("/nearby", getNearbyColleges);

// GET /api/colleges?state=&district=
router.get("/", getColleges);

// GET /api/colleges/:id (must be last)
router.get("/:id", getCollegeById);

export default router;
