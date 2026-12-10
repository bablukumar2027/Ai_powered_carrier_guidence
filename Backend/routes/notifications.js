// Backend/routes/notifications.js
import express from "express";
import { getNotifications } from "../Controllers/notificationController.js";

const router = express.Router();

// Public: latest notifications
router.get("/", getNotifications);

export default router;
