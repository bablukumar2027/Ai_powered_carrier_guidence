import jwt from "jsonwebtoken";
import User from "../Models/User.js";
import Institution from "../Models/Institution.js";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "No token provided or invalid format",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Token verification failed:", error);
    res.status(403).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Middleware to protect routes
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  console.log("Auth middleware - authHeader:", authHeader);

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.log("Auth middleware - No token provided");
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
  }

  const token = authHeader.split(" ")[1];
  console.log("Auth middleware - Token extracted:", token.substring(0, 20) + "...");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Auth middleware - Token decoded:", decoded);
    
    // Get user ID from token (handle both formats)
    const userId = decoded.id || decoded.userId;
    
    // Check if user exists
    let user = await User.findById(userId).select("-password");
    if (!user) {
      // Check if it's an institution user
      user = await Institution.findById(userId);
    }
    
    if (!user) {
      console.log("Auth middleware - User not found");
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    console.log("Auth middleware - User found:", user.constructor.modelName);
    req.user = user;
    req.userType = user.constructor.modelName; // 'User' or 'Institution'
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(403).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Middleware to authorize roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    let userRole;
    
    if (req.userType === 'Institution') {
      userRole = 'institution'; // School admin
    } else if (req.userType === 'User') {
      userRole = req.user.role;
      // Map existing roles to new role system
      if (userRole === 'admin') {
        userRole = 'super-admin';
      } else if (userRole === 'user') {
        userRole = 'user';
      }
    }

    if (!roles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(', ')}`,
      });
    }

    next();
  };
};
