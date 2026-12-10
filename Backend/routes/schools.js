import express from "express";
import School from "../Models/School.js";

// Schools API routes - Updated Dec 2025

const router = express.Router();

/* --------------------------------------------------------
   📌 GET ALL STATES
-------------------------------------------------------- */
router.get("/states", async (req, res) => {
  try {
    const states = await School.distinct("state");
    res.json(states.sort());
  } catch (err) {
    console.error("Error fetching states:", err);
    res.status(500).json({ 
      error: "Failed to load states. Please check server connection.",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 GET DISTRICTS BY STATE
-------------------------------------------------------- */
router.get("/districts/:state", async (req, res) => {
  try {
    const { state } = req.params;
    if (!state) {
      return res.status(400).json({ error: "State parameter is required" });
    }

    const districts = await School.distinct("district", {
      state: decodeURIComponent(state)
    });

    res.json(districts.sort());
  } catch (err) {
    console.error("Error fetching districts:", err);
    res.status(500).json({ 
      error: "Failed to load districts",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 GET CATEGORIES BY DISTRICT
-------------------------------------------------------- */
router.get("/categories/:district", async (req, res) => {
  try {
    const { district } = req.params;
    if (!district) {
      return res.status(400).json({ error: "District parameter is required" });
    }

    const categories = await School.distinct("category", {
      district: decodeURIComponent(district)
    });

    res.json(categories.sort());
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.status(500).json({ 
      error: "Failed to load categories",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 GET ALL SCHOOLS COUNT & STATISTICS
-------------------------------------------------------- */
router.get("/count", async (req, res) => {
  try {
    const totalSchools = await School.countDocuments();
    
    const countsByCategory = await School.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    const countsByState = await School.aggregate([
      {
        $group: {
          _id: "$state",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      totalSchools,
      byCategory: countsByCategory,
      byState: countsByState,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error("Error counting schools:", err);
    res.status(500).json({ 
      error: "Failed to get school counts",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 GET ALL SCHOOLS (with pagination)
-------------------------------------------------------- */
router.get("/all", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const skip = (page - 1) * limit;

    const schools = await School.find()
      .sort({ state: 1, district: 1, name: 1 })
      .skip(skip)
      .limit(limit);

    const total = await School.countDocuments();

    res.json({
      schools,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1
      }
    });
  } catch (err) {
    console.error("Error fetching all schools:", err);
    res.status(500).json({ 
      error: "Failed to load schools",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 MAIN FILTER ROUTE (State, District, Category)
-------------------------------------------------------- */
router.get("/", async (req, res) => {
  try {
    const { state, district, category } = req.query;
    
    console.log("Filter request received:", req.query);

    const filters = {};

    // State filter
    if (state && state !== "All States") {
      filters.state = decodeURIComponent(state);
    }

    // District filter
    if (district && district !== "All Districts") {
      filters.district = decodeURIComponent(district);
    }

    // Category filter - handle "All Categories"
    if (category && category !== "All Categories") {
      filters.category = decodeURIComponent(category);
    }

    console.log("MongoDB filters:", filters);

    const schools = await School.find(filters)
      .sort({ state: 1, district: 1, name: 1 })
      .limit(200); // Limit results for performance

     console.log(`Found ${schools.length} schools`);
    
    res.json(schools);
  } catch (err) {
    console.error("Error in main filter route:", err);
    res.status(500).json({ 
      error: "Failed to search schools. Please check your connection and try again.",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 SEARCH SCHOOLS BY NAME (fuzzy search)
-------------------------------------------------------- */
router.get("/search", async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ 
        error: "Search query must be at least 2 characters long" 
      });
    }

    const schools = await School.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } },
        { district: { $regex: q, $options: "i" } }
      ]
    })
    .sort({ name: 1 })
    .limit(50);

    res.json(schools);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ 
      error: "Failed to search schools",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 GET SCHOOL BY ID
-------------------------------------------------------- */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    const school = await School.findById(id);
    
    if (!school) {
      return res.status(404).json({ error: "School not found" });
    }

    res.json(school);
  } catch (err) {
    console.error("Error fetching school by ID:", err);
    res.status(500).json({ 
      error: "Failed to fetch school details",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 GET SCHOOL STATISTICS BY STATE
-------------------------------------------------------- */
router.get("/stats/state/:state", async (req, res) => {
  try {
    const { state } = req.params;
    
    const stats = await School.aggregate([
      {
        $match: { state: decodeURIComponent(state) }
      },
      {
        $group: {
          _id: "$district",
          totalSchools: { $sum: 1 },
          categories: { $addToSet: "$category" },
          minClass: { $min: "$minClass" },
          maxClass: { $max: "$maxClass" }
        }
      },
      {
        $sort: { totalSchools: -1 }
      }
    ]);

    res.json({
      state: decodeURIComponent(state),
      districts: stats.length,
      statistics: stats,
      totalSchools: stats.reduce((sum, district) => sum + district.totalSchools, 0)
    });
  } catch (err) {
    console.error("Error fetching state statistics:", err);
    res.status(500).json({ 
      error: "Failed to get state statistics",
      details: err.message 
    });
  }
});

/* --------------------------------------------------------
   📌 ADD NEW SCHOOL
-------------------------------------------------------- */
router.post("/add", async (req, res) => {
  try {
    const {
      name,
      state,
      district,
      location,
      website,
      category,
      minClass,
      maxClass,
      notes
    } = req.body;

    if (!name || !state || !district || !category || !minClass || !maxClass) {
      return res.status(400).json({
        success: false,
        message: "name, state, district, category, minClass, and maxClass are required",
      });
    }

    const school = new School({
      name,
      state,
      district,
      location,
      website,
      category,
      minClass: parseInt(minClass),
      maxClass: parseInt(maxClass),
      notes
    });

    await school.save();

    return res.json({
      success: true,
      message: "School added successfully",
      data: school,
    });
  } catch (err) {
    console.error("addSchool error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
});

/* --------------------------------------------------------
   📌 HEALTH CHECK
-------------------------------------------------------- */
router.get("/health", async (req, res) => {
  try {
    const count = await School.countDocuments();
    res.json({
      status: "healthy",
      database: "connected",
      totalSchools: count,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({
      status: "unhealthy",
      database: "disconnected",
      error: err.message
    });
  }
});

export default router;