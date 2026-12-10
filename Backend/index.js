import 'dotenv/config';
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cron from "node-cron";

import authRoutes from "./routes/authRoutes.js";
import governmentRoutes from "./routes/government.js";
import ebookRoutes from "./routes/ebookRoutes.js";
import collegeRoutes from "./routes/college.js";
import schoolRoutes from "./routes/schools.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import schollegeRoutes from "./routes/schollegeroutes.js";
import counsellorRoutes from "./routes/counsellorRoutes.js";
import schollegeUserRoutes from "./routes/schollegeuser.js";
import studentRequestRoutes from "./routes/studentRequestRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import tcRoutes from "./routes/tcRoutes.js";
import dropoutRoutes from "./routes/dropoutRoutes.js";
import attendanceManagementRoutes from "./routes/attendanceManagementRoutes.js";
import newStudentRoutes from "./routes/newStudentRoutes.js";
import validationRoutes from "./routes/validationRoutes.js";
import scholarshipRoutes from "./routes/scholarshipRoutes.js";
import bankLoanRoutes from "./routes/BankLoan.js";
import examRoutes from "./routes/examRoutes.js";
import stressRoutes from "./routes/stressRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import volunteerRoutes from "./routes/VolunteerRoutes.js";
import ngoAnnouncementRoutes from "./routes/announcementRoutes.js";
import resumeAnalysisRoutes from "./routes/resumeAnalysisRoutes.js";
import resumeTemplateRoutes from "./routes/resumeTemplateRoutes.js";
import ngoRoutes from "./routes/ngo.js";
import notificationRoutes from "./routes/notifications.js";
import counsellingRoutes from "./routes/counsellingRoutes.js";
import analyticsRoutes from "./routes/analytics.js";
import aiQuizRoutes from "./routes/aiQuizRoutes.js";
import aiEvaluateRoutes from "./routes/aiEvaluateRoutes.js";
import aiInterestRoutes from "./routes/aiInterestRoutes.js";
import aiRoadmapRoutes from "./routes/aiRoadmapRoutes.js";
import aiCollegeRoutes from "./routes/aiCollegeRoutes.js";
import aiRiasecRoutes from "./routes/aiRiasecRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import { protectGov } from "./middleware/GovNgoAuth.js";

// controllers / utils used by cron jobs
import * as annCtrl from "./Controllers/ngoAnnouncementController.js";
import attendanceJobs from "./utils/attendanceJobs.js";
import newStudentUtils from "./utils/newStudentUtils.js";
import { cleanupOldRejectedRequests } from "./utils/cleanupUtils.js";
import { runDatabaseFixes } from "./utils/databaseFixes.js";

const app = express();

/* ---------------------------
   CORS
   --------------------------- */
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://localhost:3003",
  "http://localhost:3004",
  "https://carrier-ebon.vercel.app",
  "https://carrier-student.vercel.app",
  "https://carrier-8oqu.vercel.app",
  "https://carrier-governments.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl)
      if (!origin) return callback(null, true);

      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        console.log("CORS blocked origin:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "Origin",
      "X-Requested-With",
    ],
    preflightContinue: false,
  })
);

// Development-specific CORS dev-helper (keeps preflight friendly)
if (process.env.NODE_ENV !== "production") {
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, Accept, Origin, X-Requested-With"
    );
    res.header("Access-Control-Allow-Credentials", "true");

    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });
}

/* ---------------------------
   Body parsers & static
   --------------------------- */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
// Serve static files with proper headers and caching
app.use("/uploads", express.static("uploads", {
  maxAge: '1d', // Cache for 1 day
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    // Ensure proper content type for PDFs
    if (filePath.endsWith('.pdf')) {
      res.setHeader('Content-Type', 'application/pdf');
    }
  }
}));

/* ---------------------------
   Health & direct test routes
   --------------------------- */
app.get("/", (req, res) => {
  res.send("✅ MargDarshak Backend is running...");
});

app.get("/api/direct-test", (req, res) => {
  console.log("Direct test route called!");
  res.json({ message: "Direct route working!" });
});

/* ---------------------------
   Routes (kept same as original)
   --------------------------- */
app.use("/api/tc", tcRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/government", governmentRoutes);
app.use("/api/ebooks", ebookRoutes);
app.use("/api/schools", schoolRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/student", sessionRoutes);
app.use("/api/quiz", aiQuizRoutes);
app.use("/api/institution", schollegeRoutes);
app.use("/api/counsellor", counsellorRoutes);
app.use("/api/user", schollegeUserRoutes);
app.use("/api/student-requests", studentRequestRoutes);
app.use("/api/institutions", studentRequestRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/attendance-management", attendanceManagementRoutes);
app.use("/api/new-students", newStudentRoutes);
app.use("/api/validation", validationRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/scholarships", scholarshipRoutes);
app.use("/api/bank-schemes", bankLoanRoutes);
app.use("/api/exams", protectGov, examRoutes);
app.use("/api/stress", stressRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/ai-riasec", aiRiasecRoutes);

// NGO-related routes
app.use("/api/ngo", ngoRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/volunteers", volunteerRoutes);
app.use("/api/announcements", ngoAnnouncementRoutes);
app.use("/api/resume", resumeAnalysisRoutes);
app.use("/api/resume-template", resumeTemplateRoutes);

// AI quiz / evaluation routes
app.use("/api/ai-quiz", aiQuizRoutes);
app.use("/api/ai-quiz", aiEvaluateRoutes);
app.use("/api/ai-quiz", aiInterestRoutes);
app.use("/api/ai-quiz", aiRoadmapRoutes);
app.use("/api/ai-quiz", aiCollegeRoutes);

// Notifications & counselling
app.use("/api/notifications", notificationRoutes);
app.use("/api/counselling", counsellingRoutes);

/* ---------------------------
   Cron job starter (only run AFTER DB connected)
   --------------------------- */
function startCronJobs() {
  // Publish scheduled announcements - runs every minute (keep as original)
  cron.schedule("* * * * *", async () => {
    try {
      console.log("⏳ Running scheduled announcement cron...");
      await annCtrl.publishScheduledAnnouncements();
    } catch (err) {
      console.error("Error during publishScheduledAnnouncements:", err);
    }
  });

  // Daily maintenance jobs
  cron.schedule("0 2 * * *", async () => {
    try {
      await attendanceJobs.checkAttendanceUpdates();
      await newStudentUtils.updateNewStudentTags();
    } catch (err) {
      console.error("Error in daily attendance/new-student job:", err);
    }
  });

  cron.schedule("0 3 * * 0", async () => {
    try {
      const month = new Date().getMonth();
      if (month === 2 || month === 3) {
        await attendanceJobs.checkSessionEnd();
      }
    } catch (err) {
      console.error("Error in weekly session-end job:", err);
    }
  });

  cron.schedule("0 4 1 * *", async () => {
    try {
      await attendanceJobs.cleanupArchivedData();
    } catch (err) {
      console.error("Error in monthly cleanup job:", err);
    }
  });

  cron.schedule("0 5 25 * *", async () => {
    try {
      await attendanceJobs.generateMonthlyReports();
    } catch (err) {
      console.error("Error generating monthly reports:", err);
    }
  });

  cron.schedule("0 6 * * 0", async () => {
    try {
      await cleanupOldRejectedRequests();
    } catch (err) {
      console.error("Error cleaning up old rejected requests:", err);
    }
  });

  console.log("✅ Cron jobs scheduled (after DB connection)");
}

/* ---------------------------
   Global error handler & 404
   --------------------------- */
app.use((err, req, res, next) => {
  console.error("❌ Global error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    error: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "❌ Route not found" });
});

/* ---------------------------
   Mongo connection + server start
   --------------------------- */
async function startServer() {
  const MONGO_URI =
    process.env.MONGO_URI || "mongodb://localhost:27017/margdarshak";
  const PORT = process.env.PORT || 8000;

  try {
    // Await the connection before starting cron/server
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      // Do NOT set bufferCommands: false here — let mongoose buffer commands until ready
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log("✅ Connected to MongoDB");

    // Run any database fixes/migrations you have
    try {
      await runDatabaseFixes();
    } catch (err) {
      console.error("Error during runDatabaseFixes:", err);
    }

    // Start cron jobs now that DB is connected
    startCronJobs();

    // Start the HTTP server
    const server = app.listen(PORT, () =>
      console.log(`🚀 Server running on http://localhost:${PORT}`)
    );

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
      server.close(async (err) => {
        if (err) {
          console.error("Error closing HTTP server:", err);
          process.exit(1);
        }
        try {
          await mongoose.disconnect();
          console.log("✅ MongoDB disconnected");
          process.exit(0);
        } catch (e) {
          console.error("Error disconnecting MongoDB:", e);
          process.exit(1);
        }
      });

      // if not closed in 10s, force exit
      setTimeout(() => {
        console.warn("Forcing shutdown...");
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("❌ MongoDB error:", err.message || err);
    // keep process alive for debugging but exit after short delay
    setTimeout(() => process.exit(1), 2000);
  }
}

/* ---------------------------
   Start
   --------------------------- */
startServer();

export default app;
