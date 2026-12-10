import NGOAnnouncement from "../Models/NGOAnnouncement.js";
import Notification from "../Models/Notification.js";
import Student from "../Models/User.js";

// ===============================================
// ⭐ Student Matching (District + State ONLY)
// ===============================================
const findMatchedStudents = async (visibility = {}) => {
  const query = {};

  if (visibility.districts?.length) {
    query.district = { $in: visibility.districts };
  }

  if (visibility.states?.length) {
    query.state = { $in: visibility.states };
  }

  if (visibility.customStudentIds?.length) {
    return Student.find({ _id: { $in: visibility.customStudentIds } });
  }

  if (!visibility.districts && !visibility.states) {
    return Student.find({});
  }

  return Student.find(query);
};

// ===============================================
// ⭐ CREATE ANNOUNCEMENT
// ===============================================
export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, category, visibility, scheduledAt } = req.body;

    const attachments = [];
    if (req.files) {
      Object.values(req.files)
        .flat()
        .forEach((f) => attachments.push(f.path));
    }

    const ann = await NGOAnnouncement.create({
      ngoId: req.account._id,     // <-- FIXED
      title,
      message,
      category: category || "General",
      attachments,
      visibility: visibility ? JSON.parse(visibility) : {},
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      published: !scheduledAt,
    });

    // publish immediately
    if (!ann.scheduledAt) {
      ann.published = true;
      ann.publishedAt = new Date();
      await ann.save();

      const students = await findMatchedStudents(ann.visibility);
      const notifications = students.map((s) => ({
        studentId: s._id,
        announcementId: ann._id,
        message: ann.title,
      }));

      if (notifications.length) await Notification.insertMany(notifications);
    }

    return res.json({ success: true, announcement: ann });
  } catch (err) {
    console.error("NGO Announcement create error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};

// ===============================================
// ⭐ PUBLISH SCHEDULED ANNOUNCEMENTS
// ===============================================
export const publishScheduledAnnouncements = async () => {
  try {
    const now = new Date();

    const toPublish = await NGOAnnouncement.find({
      scheduledAt: { $lte: now },
      published: false,
    });

    for (const ann of toPublish) {
      ann.published = true;
      ann.publishedAt = new Date();
      await ann.save();

      const students = await findMatchedStudents(ann.visibility);

      const notifications = students.map((s) => ({
        studentId: s._id,
        announcementId: ann._id,
        message: ann.title,
      }));

      if (notifications.length) await Notification.insertMany(notifications);
    }
  } catch (err) {
    console.error("Publish scheduled announcements error:", err);
  }
};

// ===============================================
// ⭐ LIST ANNOUNCEMENTS FOR NGO
// ===============================================
export const listAnnouncementsForNGO = async (req, res) => {
  try {
    const anns = await NGOAnnouncement.find({
      ngoId: req.account._id,   // <-- FIXED
    }).sort({
      pinned: -1,
      publishedAt: -1,
      createdAt: -1,
    });

    res.json({ success: true, announcements: anns });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================================
// ⭐ STUDENT SIDE ANNOUNCEMENTS
// ===============================================
export const listPublishedForStudent = async (req, res) => {
  try {
    const ngoId = req.query.ngoId;
    if (!ngoId) {
      return res.status(400).json({
        success: false,
        message: "ngoId required",
      });
    }

    const anns = await NGOAnnouncement.find({
      ngoId,
      published: true,
    }).sort({ pinned: -1, publishedAt: -1 });

    res.json({ success: true, announcements: anns });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================================
// ⭐ INCREMENT VIEW
// ===============================================
export const incrementView = async (req, res) => {
  try {
    await NGOAnnouncement.findByIdAndUpdate(req.params.id, {
      $inc: { views: 1 },
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================================
// ⭐ EDIT ANNOUNCEMENT
// ===============================================
export const editAnnouncement = async (req, res) => {
  try {
    const annId = req.params.id;
    const data = req.body;

    if (data.visibility) data.visibility = JSON.parse(data.visibility);

    if (req.files) {
      const allFiles = Object.values(req.files).flat();
      const paths = allFiles.map((f) => f.path);
      data.attachments = (
        data.attachments ? JSON.parse(data.attachments) : []
      ).concat(paths);
    }

    const ann = await NGOAnnouncement.findOneAndUpdate(
      { _id: annId, ngoId: req.account._id }, // <-- FIXED
      data,
      { new: true }
    );

    res.json({ success: true, announcement: ann });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================================
// ⭐ DELETE ANNOUNCEMENT
// ===============================================
export const deleteAnnouncement = async (req, res) => {
  try {
    const annId = req.params.id;

    await NGOAnnouncement.findOneAndDelete({
      _id: annId,
      ngoId: req.account._id, // <-- FIXED
    });

    await Notification.deleteMany({ announcementId: annId });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
