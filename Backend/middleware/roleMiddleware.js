// middleware/roleMiddleware.js

// Government-only route guard
export const governmentOnly = (req, res, next) => {
  if (req.user.role !== "government") {
    return res.status(403).json({
      success: false,
      message: "Government access only",
    });
  }
  next();
};

// NGO-only route guard
export const ngoOnly = (req, res, next) => {
  if (req.user.role !== "ngo") {
    return res.status(403).json({
      success: false,
      message: "NGO access only",
    });
  }
  next();
};
