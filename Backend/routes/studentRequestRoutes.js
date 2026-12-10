import express from "express";
import jwt from "jsonwebtoken";
import {
  getInstitutionRequests,
  approveRequest,
  rejectRequest,
  getAllRequests,
  getInstitutionStudents,
  searchStudentByUniqueId,
  submitSchoolChangeRequest,
  getPendingSchoolChangeRequests,
  getPendingCurrentSchoolRequests,
  getPendingNewSchoolRequests,
  approveSchoolChangeRequest,
  approveCurrentSchoolRequest,
  approveNewSchoolRequest,
  rejectSchoolChangeRequest,
  getMyRequests,
  getAllInstitutions,
  withdrawSchoolChangeRequest,
} from "../Controllers/studentRequestController.js";
import auth from "../middleware/schollegeauth.js";
import SchollegeUser from "../Models/schollegeMod.js";
import User from "../Models/User.js";
import Institution from "../Models/Institution.js";

const router = express.Router();

// Get requests for specific institution (protected)
router.get("/institution", auth, async (req, res) => {
  try {
    console.log("Fetching requests for user:", req.user.id);
    
    // Get institution ID from authenticated user
    const user = await SchollegeUser.findById(req.user.id);
    if (!user) {
      console.log("User not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    console.log("User institution ID:", user.institutionId);
    
    // Call controller with institution ID
    req.params.institutionId = user.institutionId;
    return getInstitutionRequests(req, res);
  } catch (error) {
    console.error("Error getting institution requests:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Approve a request (protected)
router.put("/:requestId/approve", auth, async (req, res) => {
  try {
    // Get institution ID from authenticated user
    const user = await SchollegeUser.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    // Add institution ID to request body
    req.body.institutionId = user.institutionId;
    return approveRequest(req, res);
  } catch (error) {
    console.error("Error approving request:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Reject a request (protected)
router.put("/:requestId/reject", auth, async (req, res) => {
  try {
    // Get institution ID from authenticated user
    const user = await SchollegeUser.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    // Add institution ID to request body
    req.body.institutionId = user.institutionId;
    return rejectRequest(req, res);
  } catch (error) {
    console.error("Error rejecting request:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Search student by unique ID (protected)
router.get("/search/:uniqueId", auth, async (req, res) => {
  try {
    console.log("Search route - req.user:", req.user);
    
    // Get institution ID from authenticated user
    let user;
    if (req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    } else {
      console.error("No user ID found in token");
      return res.status(400).json({
        success: false,
        message: "Invalid user token format",
      });
    }
    
    if (!user) {
      console.log("SchollegeUser not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    console.log("Found SchollegeUser with institutionId:", user.institutionId);
    
    // Set user ID for controller to use
    req.user.id = user._id; // Use the SchollegeUser ID
    return searchStudentByUniqueId(req, res);
  } catch (error) {
    console.error("Error searching student:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get approved students for institution (protected)
router.get("/institution-students", auth, async (req, res) => {
  try {
    console.log("Route handler - req.user:", req.user);
    
    // Get institution ID from authenticated user
    let user;
    if (req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    } else {
      console.error("No user ID found in token");
      return res.status(400).json({
        success: false,
        message: "Invalid user token format",
      });
    }
    
    if (!user) {
      console.log("SchollegeUser not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    console.log("Found SchollegeUser with institutionId:", user.institutionId);
    
    // Set user ID for controller to use
    req.user.id = user._id; // Use the SchollegeUser ID
    return searchStudentByUniqueId(req, res);
  } catch (error) {
    console.error("Error searching student:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Submit school/college change request (student route)
router.post("/school-change", async (req, res) => {
  try {
    // For school change, we need to get token directly from localStorage equivalent
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    
    // Verify token and get user info
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication",
      });
    }
    
    // Set user in request for controller
    req.user = user;
    return submitSchoolChangeRequest(req, res);
  } catch (error) {
    console.error("Error in school change route:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get all institutions for autocomplete
router.get("/institutions/all", async (req, res) => {
  try {
    return getAllInstitutions(req, res);
  } catch (error) {
    console.error("Error in institutions route:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Search institutions with type filter
router.get("/institutions/search", async (req, res) => {
  try {
    const { type, query } = req.query;
    
    if (!query || query.length < 2) {
      return res.status(200).json({
        success: true,
        institutions: []
      });
    }

    // Build search filter
    const searchFilter = {
      institutionType: type === 'school' ? 'school' : 'college',
      institutionName: { $regex: query, $options: 'i' }
    };

    const institutions = await Institution.find(searchFilter)
      .select('institutionName institutionType')
      .limit(10)
      .sort({ institutionName: 1 });

    res.status(200).json({
      success: true,
      institutions
    });
  } catch (error) {
    console.error("Error searching institutions:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get student's request history
router.get("/my-requests", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    
    // Verify token and get user info
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication",
      });
    }
    
    // Set user in request for controller
    req.user = user;
    return getMyRequests(req, res);
  } catch (error) {
    console.error("Error in my-requests route:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// School change request routes
router.get("/school-change/pending-current", auth, async (req, res) => {
  try {
    console.log('pending-current route - user ID:', req.user.id);
    
    // Get institution ID from authenticated user
    let user;
    let institution;
    
    // First try to get SchollegeUser
    if (req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    }
    
    if (user) {
      // User found in SchollegeUser collection
      institution = await Institution.findById(user.institutionId);
      req.user.id = user._id; // Use the SchollegeUser ID
    } else {
      // User not found in SchollegeUser, try as counsellor in Institution
      if (req.user?.institutionId) {
        institution = await Institution.findById(req.user.institutionId);
      } else {
        // Try to find institution where this user is a counsellor
        institution = await Institution.findOne({ "counsellors._id": req.user.id });
      }
    }
    
    if (!institution) {
      console.log("Institution not found for user:", req.user.id);
      return res.status(404).json({
        success: false,
        message: "Institution not found",
      });
    }
    
    console.log("Found institution:", institution.institutionName);
    return getPendingCurrentSchoolRequests(req, res);
  } catch (error) {
    console.error("Error fetching pending current school requests:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

router.get("/school-change/pending-new", auth, async (req, res) => {
  try {
    console.log('pending-new route - user ID:', req.user.id);
    
    // Get institution ID from authenticated user
    let user;
    let institution;
    
    // First try to get SchollegeUser
    if (req.user && req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user && req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user && req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    }
    
    if (user) {
      // User found in SchollegeUser collection
      institution = await Institution.findById(user.institutionId);
      req.user.id = user._id; // Use the SchollegeUser ID
    } else {
      // User not found in SchollegeUser, try as counsellor in Institution
      if (req.user?.institutionId) {
        institution = await Institution.findById(req.user.institutionId);
      } else {
        // Try to find institution where this user is a counsellor
        institution = await Institution.findOne({ "counsellors._id": req.user.id });
      }
    }
    
    if (!institution) {
      console.log("Institution not found for user:", req.user.id);
      return res.status(404).json({
        success: false,
        message: "Institution not found",
      });
    }
    
    console.log("Found institution:", institution.institutionName);
    return getPendingNewSchoolRequests(req, res);
  } catch (error) {
    console.error("Error fetching pending new school requests:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

router.get("/school-change/pending", auth, async (req, res) => {
  try {
    // Get institution ID from authenticated user
    let user;
    if (req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    } else {
      console.error("No user ID found in token");
      return res.status(400).json({
        success: false,
        message: "Invalid user token format",
      });
    }
    
    if (!user) {
      console.log("SchollegeUser not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    // Set user ID for controller to use
    req.user.id = user._id; // Use the SchollegeUser ID
    return getPendingSchoolChangeRequests(req, res);
  } catch (error) {
    console.error("Error getting school change requests:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

router.put("/school-change/:requestId/approve-current", auth, async (req, res) => {
  try {
    // Get institution ID from authenticated user
    let user;
    if (req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    } else {
      console.error("No user ID found in token");
      return res.status(400).json({
        success: false,
        message: "Invalid user token format",
      });
    }
    
    if (!user) {
      console.log("SchollegeUser not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    // Set user ID for controller to use
    req.user.id = user._id; // Use the SchollegeUser ID
    return approveCurrentSchoolRequest(req, res);
  } catch (error) {
    console.error("Error approving current school request:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

router.put("/school-change/:requestId/approve-new", auth, async (req, res) => {
  try {
    // Get institution ID from authenticated user
    let user;
    if (req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    } else {
      console.error("No user ID found in token");
      return res.status(400).json({
        success: false,
        message: "Invalid user token format",
      });
    }
    
    if (!user) {
      console.log("SchollegeUser not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    // Set user ID for controller to use
    req.user.id = user._id; // Use the SchollegeUser ID
    return approveNewSchoolRequest(req, res);
  } catch (error) {
    console.error("Error approving new school request:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

router.put("/school-change/:requestId/approve", auth, async (req, res) => {
  try {
    // Get institution ID from authenticated user
    let user;
    if (req.user && req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user && req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user && req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    } else {
      console.error("No user ID found in token");
      return res.status(400).json({
        success: false,
        message: "Invalid user token format",
      });
    }
    
    if (!user) {
      console.log("SchollegeUser not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    // Set user ID for controller to use
    req.user.id = user._id; // Use the SchollegeUser ID
    return approveSchoolChangeRequest(req, res);
  } catch (error) {
    console.error("Error approving school change request:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

router.put("/school-change/:requestId/reject", auth, async (req, res) => {
  try {
    // Get institution ID from authenticated user
    let user;
    if (req.user.id) {
      user = await SchollegeUser.findById(req.user.id);
    } else if (req.user.userId) {
      user = await SchollegeUser.findById(req.user.userId);
    } else if (req.user._id) {
      user = await SchollegeUser.findById(req.user._id);
    } else {
      console.error("No user ID found in token");
      return res.status(400).json({
        success: false,
        message: "Invalid user token format",
      });
    }
    
    if (!user) {
      console.log("SchollegeUser not found");
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    
    // Set user ID for controller to use
    req.user.id = user._id; // Use the SchollegeUser ID
    return rejectSchoolChangeRequest(req, res);
  } catch (error) {
    console.error("Error rejecting school change request:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});



// Withdraw school change request (student route)
router.put("/school-change/:requestId/withdraw", async (req, res) => {
  try {
    // For withdraw, we need to get token directly from localStorage equivalent
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    
    // Verify token and get user info
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication",
      });
    }
    
    // Set user in request for controller
    req.user = user;
    return withdrawSchoolChangeRequest(req, res);
  } catch (error) {
    console.error("Error in withdraw route:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

export default router;