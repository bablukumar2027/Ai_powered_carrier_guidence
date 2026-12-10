import jwt from "jsonwebtoken";
import { Government } from "../Models/Government.js";
import { NGO } from "../Models/NGO.js";
import User from "../Models/User.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }

    let account = null;

    if (decoded.role === "government") {
      account = await Government.findById(decoded.id).select("-password");
    }

    if (decoded.role === "ngo") {
      account = await NGO.findById(decoded.id).select("-password");
    }

    if (decoded.role === "student") {
      account = await User.findById(decoded.id).select("-password");
    }

    if (!account) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    req.account = account;
    next();
  } catch (err) {
    console.error("Auth Error:", err);
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Government specific protection
export const protectGov = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.government = decoded; // { id, role }

    // Only allow government role
    if (decoded.role !== "government") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Government role required.",
      });
    }

    const account = await Government.findById(decoded.id).select("-password");
    
    if (!account) {
      return res.status(401).json({
        success: false,
        message: "Government account not found",
      });
    }

    req.account = account;
    next();
  } catch (err) {
    console.error("Gov Auth Error:", err);
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// NGO specific protection
export const protectNgo = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.ngo = decoded; // { id, role }

    // Only allow NGO role
    if (decoded.role !== "ngo") {
      return res.status(403).json({
        success: false,
        message: "Access denied. NGO role required.",
      });
    }

    const account = await NGO.findById(decoded.id).select("-password");
    
    if (!account) {
      return res.status(401).json({
        success: false,
        message: "NGO account not found",
      });
    }

    req.account = account;
    next();
  } catch (err) {
    console.error("NGO Auth Error:", err);
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
