import Attendance from '../Models/Attendance.js';
import User from '../Models/User.js';
import Institution from '../Models/Institution.js';
import SchollegeUser from '../Models/schollegeMod.js';
import xlsx from 'xlsx';
import { 
  DateUtils, 
  SessionUtils, 
  ValidationUtils, 
  ExcelUtils, 
  ReportUtils 
} from '../utils/attendanceUtils.js';

export class AttendanceController {

  /**
   * Register a new student for attendance tracking
   */
  static async registerStudent(req, res) {
    try {
      const {
        uniqueId,
        schoolId,
        class: className,
        admissionDate,
        sessionYear = null
      } = req.body;

      // Validate required fields
      if (!uniqueId || !schoolId || !className) {
        return res.status(400).json({
          success: false,
          message: "Missing required fields: uniqueId, schoolId, class"
        });
      }

      // Verify school exists
      const school = await Institution.findById(schoolId);
      if (!school) {
        return res.status(404).json({
          success: false,
          message: "School not found"
        });
      }

      // --- FIX: Robust Search (Case Insensitive + Trim) ---
      const student = await User.findOne({ 
        uniqueId: { $regex: new RegExp(`^${uniqueId.trim()}$`, 'i') },
        role: 'user'
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found in User system. Please register the student first."
        });
      }

      const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();
      
      // Check if attendance record already exists
      const existingAttendance = await Attendance.findOne({
        uniqueId: student.uniqueId, // Use the Clean ID from DB
        sessionYear: currentSessionYear,
        schoolId: schoolId
      });

      if (existingAttendance) {
        return res.status(409).json({
          success: false,
          message: "Student already registered for attendance tracking this session",
          data: existingAttendance
        });
      }

      // Create attendance record
      const attendance = new Attendance({
        uniqueId: student.uniqueId,
        name: student.name,
        schoolId: schoolId,
        class: ValidationUtils.sanitizeString(className),
        admissionDate: admissionDate ? new Date(admissionDate) : student.sessions[student.sessions.length - 1]?.admittedAt || new Date(),
        sessionYear: currentSessionYear,
        // Initialize cumulative stats
        totalAttendance: {
            totalDaysPresent: 0,
            totalWorkingDays: 0,
            percentage: 0,
            academicYear: currentSessionYear
        }
      });

      attendance.updateStatusAndRisk();
      await attendance.save();

      const displayInfo = attendance.getDisplayStatus();
      res.status(201).json({
        success: true,
        message: "Student registered successfully",
        data: {
          ...attendance.toObject(),
          displayInfo,
          isNew: displayInfo.isNew,
          displayStatus: displayInfo.displayText,
          studentInfo: {
            name: student.name,
            email: student.email,
            uniqueId: student.uniqueId
          }
        }
      });

    } catch (error) {
      console.error("Error registering student:", error);
      res.status(500).json({ success: false, message: "Internal server error", error: error.message });
    }
  }

  /**
   * Auto-register student for attendance tracking
   */
  static async autoRegisterStudentForAttendance(studentData) {
    try {
      const { uniqueId, name, schoolId, currentClass, sessions } = studentData;
      
      if (!uniqueId || !schoolId) return null;

      const currentSessionYear = DateUtils.getCurrentSessionYear();
      
      // --- FIX: Robust Search ---
      const existingAttendance = await Attendance.findOne({
        uniqueId: { $regex: new RegExp(`^${uniqueId.trim()}$`, 'i') },
        sessionYear: currentSessionYear,
        schoolId: schoolId
      });

      if (existingAttendance) return existingAttendance;

      const attendance = new Attendance({
        uniqueId: uniqueId.toUpperCase(),
        name: name,
        schoolId: schoolId,
        class: currentClass || sessions[sessions.length - 1]?.class || '',
        admissionDate: sessions[sessions.length - 1]?.admittedAt || new Date(),
        sessionYear: currentSessionYear,
        totalAttendance: {
            totalDaysPresent: 0,
            totalWorkingDays: 0,
            percentage: 0,
            academicYear: currentSessionYear
        }
      });

      attendance.updateStatusAndRisk();
      await attendance.save();
      
      return attendance;
    } catch (error) {
      console.error("Error auto-registering student:", error);
      return null;
    }
  }

  /**
   * Upload and process attendance Excel/CSV file
   */
  static async uploadAttendanceSheet(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "No file uploaded" });
      }

      // Get institution info (Robust check)
      let institution;
      const sUser = await SchollegeUser.findById(req.user.id);
      
      if (sUser) {
        institution = await Institution.findById(sUser.institutionId);
      } else if (req.user?.institutionId) {
        institution = await Institution.findById(req.user.institutionId);
      } else {
        institution = await Institution.findOne({ "counsellors._id": req.user.id });
      }

      if (!institution) {
        return res.status(404).json({ success: false, message: "Institution not found" });
      }

      // Parse Excel file
      let workbook;
      try {
        workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
      } catch (error) {
        return res.status(400).json({ success: false, message: "Failed to parse Excel file." });
      }

      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      // Use defval to avoid undefined errors on empty cells
      const data = xlsx.utils.sheet_to_json(worksheet, { defval: "" });

      if (data.length === 0) {
        return res.status(400).json({ success: false, message: "No data found in the Excel file" });
      }

      // Process results
      const results = {
        totalRows: data.length,
        processedCount: 0,
        updatedCount: 0,
        notFoundCount: 0,
        errorCount: 0,
        errors: [],
        notFoundStudents: [],
        sessionYear: DateUtils.getCurrentSessionYear()
      };

      // Process each row
      for (let i = 0; i < data.length; i++) {
        const row = data[i];
        
        // --- FIX 1: STRICT SAFETY CHECK FOR EMPTY ROWS ---
        // This prevents "Cannot convert undefined or null to object"
        if (!row || typeof row !== 'object' || row === null) {
            continue; 
        }

        // Additional safety: Check if row has any data
        if (Object.keys(row).length === 0) {
            continue;
        }

        results.processedCount++;

        try {
          // --- FIX 2: Normalized Column matching (Handle Case Sensitivity in Excel Headers) ---
          const normalizedRow = {};
          
          // Safety check for Object.keys() with proper error handling
          try {
              const keys = Object.keys(row);
              for (const key of keys) {
                  if (key && typeof key === 'string') {
                      const normalizedKey = key.toString().trim().toLowerCase();
                      normalizedRow[normalizedKey] = row[key];
                  }
              }
          } catch(e) {
              console.error('Error processing row keys:', e);
              results.errors.push(`Row ${i + 2}: Error reading row data`);
              results.errorCount++;
              continue;
          }

          // Extract Data with comprehensive column matching
          const rawId = normalizedRow['unique id'] || 
                       normalizedRow['id'] || 
                       normalizedRow['uniqueid'] || 
                       normalizedRow['unique_id'] ||
                       normalizedRow['student id'] ||
                       normalizedRow['studentid'];
          
          const uniqueId = rawId ? String(rawId).trim().toUpperCase() : null;

          // Debug logging
          console.log(`Processing row ${i + 2}: Raw ID="${rawId}", Normalized ID="${uniqueId}"`);
          console.log(`Available columns: ${Object.keys(normalizedRow).join(', ')}`);

          // FIX: Use parseInt with better null checks
          const presentDaysStr = normalizedRow['days present'] || 
                                normalizedRow['attendance'] || 
                                normalizedRow['present'] || 
                                normalizedRow['days_present'] ||
                                normalizedRow['presentdays'] ||
                                '0';
          const presentDays = parseInt(String(presentDaysStr).replace(/[^\d]/g, '')) || 0;
          
          const totalDaysStr = normalizedRow['total working days'] || 
                              normalizedRow['total days'] || 
                              normalizedRow['total'] || 
                              normalizedRow['totaldays'] ||
                              normalizedRow['working_days'] ||
                              '30';
          const periodTotalDays = parseInt(String(totalDaysStr).replace(/[^\d]/g, '')) || 30;
          
          const behaviorScoreStr = normalizedRow['behavior score'] || 
                                  normalizedRow['behavior'] || 
                                  normalizedRow['score'] ||
                                  normalizedRow['behaviorscore'] ||
                                  '0';
          const behaviorScore = parseFloat(String(behaviorScoreStr).replace(/[^\d.]/g, '')) || 0;

          if (!uniqueId) {
            // Only report if row has data but no ID
            try {
                const hasData = Object.values(row).some(v => v !== null && v !== undefined && v !== '');
                if(hasData) {
                    results.errors.push(`Row ${i + 2}: Unique ID is missing`);
                    results.errorCount++;
                }
            } catch(e) {
                // Skip error reporting if Object.values fails
            }
            continue;
          }

          // --- SEARCH APPROVED STUDENTS IN INSTITUTION ---
          let student = await User.findOne({
            uniqueId: { $regex: new RegExp(`^${uniqueId}$`, 'i') },
            institutionId: institution._id,  // Must belong to this institution
            requestStatus: "approved",       // Must be approved student
            role: "user"                     // Must be student role
          });

          // If not found, try with direct registration students too
          if (!student) {
            student = await User.findOne({
              uniqueId: { $regex: new RegExp(`^${uniqueId}$`, 'i') },
              institutionId: institution._id,
              requestStatus: "direct",       // Include direct registered students
              role: "user"
            });
          }

          // Debug logging
          if (!student) {
            console.log(`❌ Student ${uniqueId} not found as approved/direct student in institution ${institution.institutionName}`);
            
            // Check if student exists but not approved
            const anyStudent = await User.findOne({
              uniqueId: { $regex: new RegExp(`^${uniqueId}$`, 'i') },
              institutionId: institution._id,
              role: "user"
            });
            
            if (anyStudent) {
              console.log(`⚠️ Student found but status: ${anyStudent.requestStatus} (needs to be 'approved' or 'direct')`);
            } else {
              console.log(`❌ Student not found at all in institution`);
            }
            
            results.notFoundStudents.push(uniqueId);
            results.notFoundCount++;
            continue;
          }

          console.log(`✅ Found approved student: ${student.name} (${student.uniqueId}) - Status: ${student.requestStatus}`);

          // Get or create attendance record with proper uniqueId handling
          const normalizedUniqueId = student.uniqueId.toString().trim().toUpperCase();
          
          try {
            console.log(`🔍 Looking for attendance record: ID=${normalizedUniqueId}, School=${institution._id}, Session=${results.sessionYear}`);
            
            let attendance = await Attendance.getOrCreateForSession({
              uniqueId: normalizedUniqueId, // Use normalized uppercase ID
              name: student.name,
              schoolId: institution._id,
              class: student.currentClass || student.class || '',
              sessionYear: results.sessionYear,
              admissionDate: student.admissionDate || new Date()
            });

            console.log(`📊 Found/created attendance record for ${student.name}, ID: ${attendance._id}`);

            // --- UPDATE LAST MONTH ATTENDANCE (ULTRA SAFE) ---
            
            console.log(`📅 Starting attendance update for ${student.name}`);
            console.log(`📊 Current values: Present=${attendance.totalDaysPresent}, SinceAdmission=${attendance.totalDaysSinceAdmission}, Percentage=${attendance.attendancePercentage}`);
            console.log(`📊 New values: PresentDays=${presentDays}, PeriodDays=${periodTotalDays}`);
            
            // 1. UPDATE CUMULATIVE ATTENDANCE (Main fields) - Ultra Safe addition
            const currentPresent = attendance.totalDaysPresent || 0;
            const currentSinceAdmission = attendance.totalDaysSinceAdmission || 0;
            
            attendance.totalDaysPresent = currentPresent + presentDays;
            attendance.totalDaysSinceAdmission = currentSinceAdmission + periodTotalDays;
            
            console.log(`📊 After addition: Present=${attendance.totalDaysPresent}, SinceAdmission=${attendance.totalDaysSinceAdmission}`);
            
            // 2. CALCULATE OVERALL PERCENTAGE - Ultra Safe calculation with validation
            if (attendance.totalDaysSinceAdmission > 0) {
              let calculatedPercentage = (attendance.totalDaysPresent / attendance.totalDaysSinceAdmission) * 100;
              // Clamp percentage between 0 and 100
              attendance.attendancePercentage = Math.max(0, Math.min(100, calculatedPercentage));
              console.log(`📊 Calculated percentage: ${calculatedPercentage.toFixed(2)}%, Final: ${attendance.attendancePercentage.toFixed(2)}%`);
            } else {
              attendance.attendancePercentage = 0;
              console.log(`📊 Set percentage to 0 (no admission days)`);
            }

            // 3. UPDATE LAST ATTENDANCE UPDATE TIME
            attendance.lastAttendanceUpdate = new Date();
            console.log(`📅 Updated lastAttendanceUpdate to: ${attendance.lastAttendanceUpdate}`);

            // 4. UPDATE RISK BASED ON NEW PERCENTAGE - Ultra Safe comparison
            const percentage = attendance.attendancePercentage || 0;
            if (percentage < 75) {
               attendance.risk = percentage < 60 ? 'Low Attendance Risk' : 'Normal';
            } else {
               attendance.risk = 'No Risk';
            }
            console.log(`📊 Updated risk to: ${attendance.risk} (based on ${percentage.toFixed(1)}% attendance)`);

            // 5. UPDATE STATUS BASED ON ATTENDANCE - Ultra Safe method call
            try {
              console.log(`🔄 Calling updateStatusAndRisk()...`);
              attendance.updateStatusAndRisk();
              console.log(`✅ updateStatusAndRisk() completed successfully`);
            } catch (statusError) {
              console.log(`⚠️ Status update error: ${statusError.message}`);
              console.log(`⚠️ Error stack: ${statusError.stack}`);
              // Continue anyway - attendance is more important
            }

            // 6. SAVE THE RECORD - Ultra Safe save
            try {
              console.log(`💾 Saving attendance record...`);
              await attendance.save();
              console.log(`✅ Attendance record saved successfully`);
            } catch (saveError) {
              console.log(`❌ Save error: ${saveError.message}`);
              console.log(`❌ Save stack: ${saveError.stack}`);
              throw saveError; // Re-throw to be caught by outer try-catch
            }

            console.log(`✅ Updated ${student.name}: ${presentDays}/${periodTotalDays} days (${attendance.attendancePercentage.toFixed(1)}%)`);
            results.updatedCount++;

          } catch (attendanceError) {
            console.error(`❌ Error updating attendance for ${student.name}: ${attendanceError.message}`);
            results.errors.push(`Row ${i + 2}: ${attendanceError.message}`);
            results.errorCount++;
          }

          await attendance.save();
          results.updatedCount++;

        } catch (error) {
          results.errors.push(`Row ${i + 2}: ${error.message}`);
          results.errorCount++;
        }
      }

      res.json({
        success: true,
        message: "Attendance sheet processed successfully",
        ...results
      });

    } catch (error) {
      console.error("Error uploading attendance sheet:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Get student attendance data
   */
  static async getStudentAttendance(req, res) {
    try {
      const { uniqueId, sessionYear = null } = req.query;

      if (!uniqueId) {
        return res.status(400).json({ success: false, message: "Unique ID is required" });
      }

      const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();

      // --- FIX: Robust Search ---
      const attendance = await Attendance.findOne({
        uniqueId: { $regex: new RegExp(`^${uniqueId.trim()}$`, 'i') },
        sessionYear: currentSessionYear
      }).populate('schoolId', 'institutionName');

      if (!attendance) {
        return res.status(404).json({
          success: false,
          message: "Attendance record not found for this student"
        });
      }

      const displayInfo = attendance.getDisplayStatus();
      res.json({
        success: true,
        data: {
          ...attendance.toObject(),
          displayInfo,
          isNew: displayInfo.isNew,
          displayStatus: displayInfo.displayText
        }
      });

    } catch (error) {
      console.error("Error getting student attendance:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Get school attendance data with filtering
   */
  static async getSchoolAttendance(req, res) {
    try {
      const { 
        schoolId, 
        sessionYear = null, 
        risk = null, 
        status = null, 
        class: className = null, 
        page = 1, 
        limit = 50 
      } = req.query;

      if (!schoolId) {
        return res.status(400).json({ success: false, message: "School ID is required" });
      }

      const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();

      const query = {
        schoolId: schoolId,
        sessionYear: currentSessionYear,
        isActive: true
      };

      if (risk) query.risk = risk;
      if (status) query.status = status;
      if (className) query.class = className;

      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      const attendanceRecords = await Attendance.find(query)
        .populate('schoolId', 'institutionName')
        .sort({ 'totalAttendance.percentage': 1, name: 1 })
        .skip(skip)
        .limit(parseInt(limit));

      const attendance = attendanceRecords.map(record => {
        const displayInfo = record.getDisplayStatus();
        return {
          ...record.toObject(),
          displayInfo,
          isNew: displayInfo.isNew,
          displayStatus: displayInfo.displayText
        };
      });

      const total = await Attendance.countDocuments(query);
      const stats = await Attendance.getAttendanceStats(schoolId, currentSessionYear);

      res.json({
        success: true,
        data: {
          attendance,
          pagination: {
            current: parseInt(page),
            pageSize: parseInt(limit),
            total,
            pages: Math.ceil(total / parseInt(limit))
          },
          statistics: stats,
          filters: { schoolId, sessionYear: currentSessionYear, risk, status, class: className }
        }
      });

    } catch (error) {
      console.error("Error getting school attendance:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Get students at risk
   */
  static async getStudentsAtRisk(req, res) {
    try {
      const { schoolId, sessionYear = null } = req.query;

      if (!schoolId) return res.status(400).json({ success: false, message: "School ID required" });

      const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();
      const atRiskStudents = await Attendance.getStudentsAtRisk(schoolId, currentSessionYear);

      const studentsWithDisplay = atRiskStudents.map(student => {
        const displayInfo = student.getDisplayStatus();
        return {
          ...student.toObject(),
          displayInfo,
          isNew: displayInfo.isNew,
          displayStatus: displayInfo.displayText
        };
      });

      res.json({
        success: true,
        data: {
          students: studentsWithDisplay,
          count: studentsWithDisplay.length,
          sessionYear: currentSessionYear
        }
      });

    } catch (error) {
      console.error("Error getting students at risk:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Promote students to next session
   */
  static async promoteStudents(req, res) {
    try {
      const { schoolId } = req.params;
      const { nextSessionYear = null, promotionNotes = "" } = req.body;

      if (!ValidationUtils.validateObjectId(schoolId)) {
        return res.status(400).json({ success: false, message: "Invalid school ID" });
      }

      const school = await Institution.findById(schoolId);
      if (!school) {
        return res.status(404).json({ success: false, message: "School not found" });
      }

      const currentSessionYear = DateUtils.getCurrentSessionYear();
      const targetSessionYear = nextSessionYear || DateUtils.getNextSessionYear(currentSessionYear);

      if (!SessionUtils.isPromotionDue(currentSessionYear)) {
        return res.status(400).json({ success: false, message: "Promotion is not due yet." });
      }

      const studentsToPromote = await Attendance.find({
        schoolId: schoolId,
        sessionYear: currentSessionYear,
        isActive: true,
        blockedFromPromotion: false
      });

      const promotionResults = {
        totalStudents: studentsToPromote.length,
        promotedCount: 0,
        blockedCount: 0,
        errors: [],
        sessionYear: currentSessionYear,
        nextSessionYear: targetSessionYear,
        promotionDate: new Date()
      };

      for (const student of studentsToPromote) {
        try {
          const currentClass = student.class;
          let nextClass = currentClass;

          if (currentClass.match(/^\d+$/)) {
            const classNum = parseInt(currentClass);
            nextClass = (classNum + 1).toString();
          } else if (currentClass.match(/^(\d+)([A-Za-z])/)) {
            const match = currentClass.match(/^(\d+)([A-Za-z])/);
            const classNum = parseInt(match[1]);
            const section = match[2];
            nextClass = `${classNum + 1}${section}`;
          }

          await student.promoteToNextSession(targetSessionYear, nextClass, { notes: promotionNotes });
          promotionResults.promotedCount++;
        } catch (error) {
          promotionResults.errors.push({ uniqueId: student.uniqueId, error: error.message });
        }
      }

      const blockedStudents = await Attendance.countDocuments({
        schoolId: schoolId,
        sessionYear: currentSessionYear,
        blockedFromPromotion: true
      });

      promotionResults.blockedCount = blockedStudents;

      res.json({
        success: true,
        message: "Student promotion completed",
        data: promotionResults
      });

    } catch (error) {
      console.error("Error promoting students:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Block student from promotion
   */
  static async blockStudentFromPromotion(req, res) {
    try {
      const { uniqueId, sessionYear = null, reason } = req.body;

      if (!uniqueId || !reason) {
        return res.status(400).json({ success: false, message: "Unique ID and reason are required" });
      }

      const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();

      // --- FIX: Robust Search ---
      const attendance = await Attendance.findOne({
        uniqueId: { $regex: new RegExp(`^${uniqueId.trim()}$`, 'i') },
        sessionYear: currentSessionYear
      });

      if (!attendance) {
        return res.status(404).json({ success: false, message: "Student attendance record not found" });
      }

      await attendance.blockFromPromotion(reason);
      const displayInfo = attendance.getDisplayStatus();

      res.json({
        success: true,
        message: "Student blocked from promotion successfully",
        data: {
          ...attendance.toObject(),
          displayInfo,
          isNew: displayInfo.isNew,
          displayStatus: displayInfo.displayText
        }
      });

    } catch (error) {
      console.error("Error blocking student:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Generate attendance report
   */
  static async generateAttendanceReport(req, res) {
    try {
      const { schoolId, sessionYear = null, format = 'json' } = req.query;

      if (!schoolId) return res.status(400).json({ success: false, message: "School ID is required" });

      const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();

      const attendanceRecords = await Attendance.find({
        schoolId: schoolId,
        sessionYear: currentSessionYear,
        isActive: true
      }).populate('schoolId', 'institutionName');

      const recordsWithDisplay = attendanceRecords.map(record => {
        const displayInfo = record.getDisplayStatus();
        return {
          ...record.toObject(),
          displayInfo,
          isNew: displayInfo.isNew,
          displayStatus: displayInfo.displayText
        };
      });

      const report = ReportUtils.generateAttendanceReport(recordsWithDisplay);

      if (format === 'excel') {
        res.json({ success: true, message: "Excel report generation not implemented yet", data: report });
      } else {
        res.json({ success: true, data: report });
      }

    } catch (error) {
      console.error("Error generating report:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Update student attendance manually
   */
  static async updateStudentAttendance(req, res) {
    try {
      const { uniqueId, presentDays, totalDays = 30, sessionYear = null } = req.body;

      if (!uniqueId || presentDays === undefined) {
        return res.status(400).json({ success: false, message: "Required fields missing" });
      }

      const currentSessionYear = sessionYear || DateUtils.getCurrentSessionYear();

      // --- FIX: Robust Search ---
      const attendance = await Attendance.findOne({
        uniqueId: { $regex: new RegExp(`^${uniqueId.trim()}$`, 'i') },
        sessionYear: currentSessionYear
      });

      if (!attendance) {
        return res.status(404).json({ success: false, message: "Student attendance record not found" });
      }

      // 1. Update Last Period
      attendance.attendanceData = {
          last30Days: presentDays,
          totalDays: totalDays,
          percentage: (presentDays / totalDays) * 100,
          lastUpdated: new Date()
      };

      // 2. Accumulate Total
      if (!attendance.totalAttendance) {
        attendance.totalAttendance = { totalDaysPresent: 0, totalWorkingDays: 0, percentage: 0 };
      }
      attendance.totalAttendance.totalDaysPresent += parseInt(presentDays);
      attendance.totalAttendance.totalWorkingDays += parseInt(totalDays);
      
      if(attendance.totalAttendance.totalWorkingDays > 0) {
        attendance.totalAttendance.percentage = (attendance.totalAttendance.totalDaysPresent / attendance.totalAttendance.totalWorkingDays) * 100;
      }

      await attendance.save();

      const displayInfo = attendance.getDisplayStatus();
      res.json({
        success: true,
        message: "Student attendance updated successfully",
        data: {
          ...attendance.toObject(),
          displayInfo,
          isNew: displayInfo.isNew,
          displayStatus: displayInfo.displayText
        }
      });

    } catch (error) {
      console.error("Error updating student attendance:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

export default AttendanceController;