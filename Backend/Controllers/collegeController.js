import College from "../Models/College.js";

/* ---------------------------------------------------------
   📌 Add a New College
--------------------------------------------------------- */
export const addCollege = async (req, res) => {
  try {
    const payload = req.body;

    if (!payload.name || !payload.state || !payload.district) {
      return res.status(400).json({
        success: false,
        message: "name, state and district are required",
      });
    }

    const college = new College(payload);
    await college.save();

    return res.json({
      success: true,
      message: "College added",
      data: college,
    });
  } catch (err) {
    console.error("addCollege error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

/* ---------------------------------------------------------
   📌 Get Colleges (Filter by State, District, Category)
--------------------------------------------------------- */
export const getColleges = async (req, res) => {
  try {
    const { state, district, category } = req.query;

    const q = {};

    if (state) q.state = state;
    if (district) q.district = district;

    if (category && category !== "All") {
      q.category = category;
    }

    const colleges = await College.find(q).sort({ name: 1 }).lean();

    return res.json({
      success: true,
      data: colleges,
    });
  } catch (err) {
    console.error("getColleges error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

/* ---------------------------------------------------------
   📌 Get All States
--------------------------------------------------------- */
export const getStates = async (req, res) => {
  try {
    const states = await College.distinct("state");
    return res.json({ success: true, data: states.sort() });
  } catch (err) {
    console.error("getStates error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

/* ---------------------------------------------------------
   📌 Get Districts Based on Selected State
--------------------------------------------------------- */
export const getDistricts = async (req, res) => {
  try {
    const state = req.query.state;

    if (!state) return res.json({ success: true, data: [] });

    const districts = await College.find({ state }).distinct("district");

    return res.json({
      success: true,
      data: districts.sort(),
    });
  } catch (err) {
    console.error("getDistricts error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

/* ---------------------------------------------------------
   📌 Get All Categories
--------------------------------------------------------- */
export const getCategories = async (req, res) => {
  try {
    const categories = await College.distinct("category");
    return res.json({ success: true, data: categories });
  } catch (err) {
    console.error("getCategories error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

/* ---------------------------------------------------------
   📌 Get Single College by ID
 --------------------------------------------------------- */
export const getCollegeById = async (req, res) => {
  try {
    const college = await College.findById(req.params.id);

    if (!college) {
      return res.status(404).json({
        success: false,
        message: "College not found",
      });
    }

    return res.json({
      success: true,
      data: college,
    });
  } catch (err) {
    console.error("getCollegeById error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

/* ---------------------------------------------------------
   📌 Search Colleges by Name
 --------------------------------------------------------- */
export const searchColleges = async (req, res) => {
  try {
    const { search } = req.query;

    if (!search || search.length < 2) {
      return res.json({
        success: true,
        data: [],
      });
    }

    const colleges = await College.find({
      name: { $regex: search, $options: "i" }
    })
      .select('name website')
      .limit(10)
      .lean();

    return res.json({
      success: true,
      data: colleges,
    });
  } catch (err) {
    console.error("searchColleges error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

/* ---------------------------------------------------------
   📌 Get Nearby Colleges (Based on State/District)
 --------------------------------------------------------- */
export const getNearbyColleges = async (req, res) => {
  try {
    const { state, district, limit = 10 } = req.query;

    const query = {};
    
    if (state) query.state = state;
    if (district) query.district = district;

    const colleges = await College.find(query)
      .limit(Number(limit))
      .sort({ name: 1 })
      .lean();

    return res.json({
      success: true,
      data: colleges,
      count: colleges.length,
    });
  } catch (err) {
    console.error("getNearbyColleges error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};
