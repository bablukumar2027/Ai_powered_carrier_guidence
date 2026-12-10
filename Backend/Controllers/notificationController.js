// Backend/Controllers/notificationController.js
import Notification from "../Models/Notification.js";

/**
 * GET /api/notifications?limit=10&page=1
 */
export const getNotifications = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || "10", 10), 50);
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const skip = (page - 1) * limit;

    const notifications = await Notification.find({
      title: { $exists: true, $ne: "" },
      type: { $exists: true, $ne: "" }
    })
    .sort({ createdAt: -1 })
    .lean();

    // Remove duplicates by _id
    const uniqueNotifications = Array.from(new Map(notifications.map(n => [n._id, n])).values());

    // Apply skip & limit
    const paginatedNotifications = uniqueNotifications.slice(skip, skip + limit);

    // Send only once
    res.json({ success: true, count: uniqueNotifications.length, data: paginatedNotifications });

  } catch (err) {
    console.error("GET /api/notifications error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};


/**
 * Utility: createNotification
 * Use this in other controllers after resource create.
 * It checks for duplicate resourceId in meta to avoid duplicate notifications.
 */
export const createNotification = async ({ title, type, link, message = "", meta = {} }) => {
  try {
    // dedupe if meta.resourceId provided
    let existing = null;
if (meta.resourceId) {
  existing = await Notification.findOne({
    "meta.resourceId": String(meta.resourceId),
    type,
  }).lean();
} else if (title && type) {
  existing = await Notification.findOne({ title, type }).lean();
}

if (existing) {
  // already notified
  return existing;
}


    const n = await Notification.create({
      title,
      type,
      link,
      message,
      meta,
      createdAt: new Date(),
    });

    return n;
  } catch (err) {
    // Log but don't throw — notification is non-critical
    console.error("createNotification error:", err);
    return null;
  }
};
