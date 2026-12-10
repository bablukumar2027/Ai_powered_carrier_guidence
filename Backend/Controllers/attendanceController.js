import express from 'express';
import multer from 'multer';
import xlsx from 'xlsx';
import User from '../Models/User.js';
import Institution from '../Models/Institution.js';
import Attendance from '../Models/Attendance.js';
import auth from '../middleware/schollegeauth.js';
import SchollegeUser from '../Models/schollegeMod.js';
import { DateUtils, ValidationUtils, ExcelUtils } from '../utils/attendanceUtils.js';

export class AttendanceController {

    /**
     * Update attendance from Excel file
     */
    static async updateAttendance(req, res) {
        try {
            console.log('Attendance update route - user ID:', req.user.id);
            console.log('Attendance update route - user data:', req.user);
            if (!req.file) {
                return res.status(400).json({ error: 'No file uploaded' });
            }

            // Month names for user-friendly messages
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                              'July', 'August', 'September', 'October', 'November', 'December'];

            // 1. Get Institution Info (Crucial for matching students correctly)
            let institution;
            
            // First try to get SchollegeUser
            const sUser = await SchollegeUser.findById(req.user.id);
            
            if (sUser) {
                // User found in SchollegeUser collection
                institution = await Institution.findById(sUser.institutionId);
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
                return res.status(404).json({ error: 'Institution not found' });
            }
            
            console.log(`🏫 Processing attendance for institution: ${institution.institutionName} (ID: ${institution._id})`);

            // Get period info from request
            const totalDays = parseInt(req.body.totalDays) || 30;

            // 2. Parse the Excel file
            let workbook;
            try {
                workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
            } catch (error) {
                return res.status(400).json({ error: 'Failed to parse Excel file. Please check the file format.' });
            }

            // Get the first worksheet
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            // Convert to JSON with defval to handle empty cells
            const data = xlsx.utils.sheet_to_json(worksheet, { defval: "" });
            
            if (data.length === 0) {
                return res.status(400).json({ error: 'No data found in the Excel file' });
            }

            console.log(`📊 Processing ${data.length} rows from Excel file`);
            console.log('📋 Excel columns found:', Object.keys(data[0]));

            // 3. Validate required columns (flexible check)
            const firstRow = data[0];
            
            if (!firstRow || typeof firstRow !== 'object') {
                return res.status(400).json({ error: 'Invalid data format in Excel file. First row is empty or invalid.' });
            }
            
            // Normalize keys to lowercase for check
            const keys = Object.keys(firstRow).map(k => k.toLowerCase());
            
            const hasUniqueId = keys.some(k => k.toLowerCase().includes('unique') && k.toLowerCase().includes('id'));
            const hasDaysPresent = keys.some(k => 
                k.toLowerCase().includes('days present') || 
                k.toLowerCase().includes('present') ||
                k.toLowerCase().includes('attendance') ||
                k.toLowerCase().includes('days')
            );
            const hasTotalDays = keys.some(k => 
                k.toLowerCase().includes('total days') || 
                k.toLowerCase().includes('total') ||
                k.toLowerCase().includes('working days')
            );
            
            console.log('🔍 Column validation:', { hasUniqueId, hasDaysPresent, hasTotalDays });
            console.log('Column validation:', { keys, hasUniqueId, hasDaysPresent, hasTotalDays });
            
            if (!hasUniqueId || !hasDaysPresent) {
                return res.status(400).json({ 
                    error: `Missing required columns. Please ensure your Excel has columns for "Unique ID" and "Days Present/Attendance".`,
                    requiredColumns: ['Unique ID', 'Days Present/Attendance', 'Total Days (optional)', 'Behavior Score (optional)'],
                    foundColumns: keys
                });
            }

        // Get month, year and period info from request (move outside loop)
        const month = parseInt(req.body.month) || new Date().getMonth() + 1;
        const year = parseInt(req.body.year) || new Date().getFullYear();
        const periodType = req.body.periodType || 'monthly';
        const startDate = req.body.startDate;
        const endDate = req.body.endDate;

        // 4. Process each row
        const results = {
            updatedCount: 0,
            notFoundCount: 0,
            errorCount: 0,
            errors: [],
            notFound: [],
            newStudentsInBatch: 0
        };

            // Helper: Find key case-insensitively with multiple fallback options
            const findKey = (row, ...keywords) => {
                if (!row || typeof row !== 'object') return null;
                try {
                    const keys = Object.keys(row);
                    if (!keys || keys.length === 0) return null;
                    return keys.find(k => {
                        if (!k || typeof k !== 'string') return false;
                        const lowerKey = k.toLowerCase();
                        return keywords.some(keyword => lowerKey.includes(keyword.toLowerCase()));
                    });
                } catch (error) {
                    console.error('Error in findKey:', error);
                    return null;
                }
            };

            for (let i = 0; i < data.length; i++) {
                const row = data[i];
                
                // Skip empty rows to prevent undefined errors
                if (!row || Object.keys(row).length === 0) {
                    continue;
                }
                
                try {
                    // Extract Data with fallback keys - more flexible matching
                    const uniqueIdKey = findKey(row, 'unique id') || findKey(row, 'unique') || findKey(row, 'id');
                    const daysPresentKey = findKey(row, 'days present') || findKey(row, 'present') || 
                                        findKey(row, 'attendance') || findKey(row, 'days');
                    const totalDaysKey = findKey(row, 'total days') || findKey(row, 'total') || 
                                        findKey(row, 'working days');
                    const behaviorKey = findKey(row, 'behavior') || findKey(row, 'behaviour') || 
                                        findKey(row, 'behavior score');

                    // Safety: Check if keys exist before accessing
                    const uniqueId = (uniqueIdKey && row[uniqueIdKey] !== undefined && row[uniqueIdKey] !== null) ? String(row[uniqueIdKey]).trim() : '';
                    const daysPresent = (daysPresentKey && row[daysPresentKey] !== undefined && row[daysPresentKey] !== null) ? parseInt(row[daysPresentKey]) : 0;
                    const totalPeriodDays = (totalDaysKey && row[totalDaysKey] !== undefined && row[totalDaysKey] !== null) ? parseInt(row[totalDaysKey]) : totalDays;
                    const behaviorScore = (behaviorKey && row[behaviorKey] !== undefined && row[behaviorKey] !== null) ? parseFloat(row[behaviorKey]) : 0;
                    
                    console.log(`Processing row ${i + 2}:`, {
                        uniqueId,
                        daysPresent,
                        totalPeriodDays,
                        behaviorScore,
                        keys: Object.keys(row)
                    });

                    // Validate row data
                    if (!uniqueId || uniqueId === '') {
                        // Only report error if row has some data but no ID
                        if (Object.values(row).some(v => v && v.toString().trim() !== '')) {
                            results.errors.push(`Row ${i + 2}: Unique ID is missing`);
                            results.errorCount++;
                        }
                        continue;
                    }

                    if (isNaN(daysPresent) || daysPresent < 0) {
                        results.errors.push(`Row ${i + 2} (ID: ${uniqueId}): Days Present must be a positive number`);
                        results.errorCount++;
                        continue;
                    }

                    if (isNaN(totalPeriodDays) || totalPeriodDays <= 0) {
                        results.errors.push(`Row ${i + 2} (ID: ${uniqueId}): Total Days must be a positive number`);
                        results.errorCount++;
                        continue;
                    }

                    if (daysPresent > totalPeriodDays) {
                        results.errors.push(`Row ${i + 2} (ID: ${uniqueId}): Days Present (${daysPresent}) cannot be more than Total Days (${totalPeriodDays})`);
                        results.errorCount++;
                        continue;
                    }

                    // 5. Find the student dynamically
                    let student = await User.findOne({ 
                        uniqueId: uniqueId.toUpperCase(),
                        sessions: { $elemMatch: { schoolId: institution._id, status: 'active' } }
                    });
                    
                    if (!student) {
                        student = await User.findOne({ 
                            uniqueId: uniqueId.toUpperCase(),
                            institutionName: institution.institutionName,
                            role: 'user'
                        });
                    }
                    
                    if (!student) {
                        student = await User.findOne({ 
                            uniqueId: uniqueId.toUpperCase(),
                            role: 'user'
                        });
                    }

                    if (!student) {
                        console.log(`Student not found for Unique ID: ${uniqueId} in institution: ${institution.institutionName}`);
                        results.notFound.push(uniqueId);
                        results.notFoundCount++;
                        continue;
                    } else {
                        console.log(`✅ Found student: ${student.name} (${student.uniqueId}) for attendance update`);
                    }

                    // 6. Update Student Data - Use new Attendance Management System
                    const currentSessionYear = DateUtils.getCurrentSessionYear();
                    
                    // Get or create attendance record
                    let attendance = await Attendance.getOrCreateForSession({
                        uniqueId: student.uniqueId,
                        name: student.name,
                        schoolId: institution._id,
                        class: student.currentClass || student.sessions[student.sessions.length - 1]?.class || '',
                        sessionYear: currentSessionYear,
                        admissionDate: student.sessions[student.sessions.length - 1]?.admittedAt || new Date()
                    });
                    
                    // For monthly updates, we need to handle cumulative attendance properly
                    const currentMonth = month - 1; // Convert to 0-based index
                    const currentYearStr = year.toString();
                    
                    // Initialize monthly tracking if not exists
                    if (!attendance.monthlyData) {
                        attendance.monthlyData = {};
                    }
                    if (!attendance.monthlyData[currentYearStr]) {
                        attendance.monthlyData[currentYearStr] = {};
                    }
                    
                    // ATTENDANCE MANAGEMENT SYSTEM LOGIC
                    // Rule 1: One Upload Per Month - Check if attendance for this month/year already exists
                    let existingMonthData = null;
                    let monthAlreadyUploaded = false;
                    
                    try {
                        if (attendance.monthlyData) {
                            // Handle Map structure
                            if (attendance.monthlyData.get && typeof attendance.monthlyData.get === 'function') {
                                const yearData = attendance.monthlyData.get(currentYearStr);
                                if (yearData && yearData.get && typeof yearData.get === 'function') {
                                    existingMonthData = yearData.get(currentMonth);
                                }
                            } 
                            // Handle Object structure
                            else if (attendance.monthlyData[currentYearStr] && attendance.monthlyData[currentYearStr][currentMonth]) {
                                existingMonthData = attendance.monthlyData[currentYearStr][currentMonth];
                            }
                        }
                        
                        // Check if month already has attendance data
                        if (existingMonthData && existingMonthData.daysPresent > 0) {
                            monthAlreadyUploaded = true;
                        }
                    } catch (error) {
                        console.log('Error checking existing month data:', error);
                    }
                    
                    console.log(`🔍 Attendance Management Check:`);
                    console.log(`   - Student: ${student.name} (${student.uniqueId})`);
                    console.log(`   - Checking Month: ${monthNames[month - 1]} ${year}`);
                    console.log(`   - Existing Data Found: ${monthAlreadyUploaded ? 'YES' : 'NO'}`);
                    if (existingMonthData) {
                        console.log(`   - Existing Data: ${existingMonthData.daysPresent}/${existingMonthData.totalDays} days`);
                    }
                    
                    // ENFORCE: One Upload Per Month Rule
                    if (monthAlreadyUploaded) {
                        console.log(`❌ REJECTED: Month ${monthNames[month - 1]} ${year} already uploaded for student ${student.uniqueId}`);
                        
                        // Add to results but don't update
                        results.errors.push(`Student ${student.uniqueId} (${student.name}): Attendance for ${monthNames[month - 1]} ${year} already exists. Upload rejected to prevent duplicate counting.`);
                        results.errorCount++;
                        continue;
                    }
                    
                    console.log(`✅ APPROVED: New month upload for student ${student.uniqueId}`);
                    
                    console.log(`🔍 Checking for existing data:`);
                    console.log(`   - Month: ${monthNames[month - 1]} ${year}`);
                    console.log(`   - Existing Data Found: ${monthAlreadyUploaded ? 'YES' : 'NO'}`);
                    if (existingMonthData) {
                        console.log(`   - Existing Data: ${existingMonthData.daysPresent}/${existingMonthData.totalDays} days`);
                    }
                    
                    // Validate: Check if trying to upload for a month that's already been uploaded
                    if (monthAlreadyUploaded) {
                        return res.status(400).json({
                            success: false,
                            error: `Attendance for ${monthNames[month - 1]} ${year} has already been uploaded.`,
                            message: `You cannot re-upload attendance for the same month. Please select a different month.`,
                            currentMonth: monthNames[month - 1],
                            alreadyUploaded: true
                        });
                    }
                    
                    // STEP 1: Store Current Month Data (Last Period Stats)
                    const currentMonthPercentage = Math.round((daysPresent / totalPeriodDays) * 100);
                    
                    // Initialize monthly data structure if needed
                    if (!attendance.monthlyData) {
                        attendance.monthlyData = {};
                    }
                    if (!attendance.monthlyData[currentYearStr]) {
                        attendance.monthlyData[currentYearStr] = {};
                    }
                    
                    attendance.monthlyData[currentYearStr][currentMonth] = {
                        daysPresent: daysPresent,
                        totalDays: totalPeriodDays,
                        percentage: currentMonthPercentage,
                        lastUpdated: new Date(),
                        month: month,
                        year: year,
                        periodType: req.body.periodType || 'monthly',
                        startDate: req.body.startDate || null,
                        endDate: req.body.endDate || null
                    };
                    
                    console.log(`📈 Current Month Stats: ${daysPresent}/${totalPeriodDays} days (${currentMonthPercentage}%)`);
                    
                    // STEP 2: Calculate Cumulative Total for Academic Year to Date
                    let academicYearTotalPresent = 0;
                    let academicYearTotalWorking = 0;
                    
                    // Sum all uploaded months in the current academic year
                    if (attendance.monthlyData[currentYearStr]) {
                        const monthsInYear = attendance.monthlyData[currentYearStr];
                        for (const monthKey in monthsInYear) {
                            const monthData = monthsInYear[monthKey];
                            if (monthData && monthData.daysPresent !== undefined && monthData.totalDays !== undefined) {
                                academicYearTotalPresent += monthData.daysPresent;
                                academicYearTotalWorking += monthData.totalDays;
                            }
                        }
                    }
                    
                  
                    
                    // STEP 3: Update Student's Cumulative Totals
                    attendance.totalDaysPresent = academicYearTotalPresent;
                    attendance.totalDaysSinceAdmission = academicYearTotalWorking;
                    
                    // STEP 4: Calculate Overall Attendance Percentage (Academic Year to Date)
                    let overallPercentage = 0;
                    if (academicYearTotalWorking > 0) {
                        overallPercentage = (academicYearTotalPresent / academicYearTotalWorking) * 100;
                    }
                    
                    // Ensure percentage stays within valid range (0-100)
                    const finalOverallPercentage = Math.max(0, Math.min(100, overallPercentage));
                    
                    console.log(`📊 Overall Attendance Percentage:`);
                    console.log(`   - Calculation: ${academicYearTotalPresent}/${academicYearTotalWorking} × 100 = ${overallPercentage.toFixed(2)}%`);
                    console.log(`   - Final Percentage: ${finalOverallPercentage.toFixed(2)}%`);
                    
                    // STEP 5: Update Attendance Record
                    attendance.attendancePercentage = finalOverallPercentage;
                    attendance.lastAttendanceUpdate = new Date();
                    
                    // Update status and risk based on new cumulative data
                    attendance.updateStatusAndRisk();
                    
                    // Note: Cumulative calculations already done above
                    // No need for duplicate calculations here
                    
                    await attendance.save();
                    
                    // Check if student is new and add to results
                    const displayInfo = attendance.getDisplayStatus();
                    if (displayInfo.isNew) {
                        results.newStudentsInBatch = (results.newStudentsInBatch || 0) + 1;
                    }
                    
                    // Calculate attendance percentage based on actual period
                    const attendancePercentage = Math.round((daysPresent / totalPeriodDays) * 100);
                    
                    // Store monthly data for historical viewing
                    if (!student.historicalAttendance) {
                        student.historicalAttendance = {};
                    }
                    if (!student.historicalAttendance[year]) {
                        student.historicalAttendance[year] = {};
                    }
                    
                    student.historicalAttendance[year][month - 1] = {
                        daysPresent: daysPresent,
                        totalDays: totalPeriodDays,
                        percentage: attendancePercentage,
                        lastUpdated: new Date(),
                        month: month,
                        year: year,
                        periodType: periodType,
                        startDate: startDate || null,
                        endDate: endDate || null
                    };
                    
                    // Also update legacy attendanceData for backward compatibility
                    student.attendanceData = {
                        last30Days: daysPresent,
                        lastUpdated: new Date(),
                        percentage: attendancePercentage,
                        totalDays: totalPeriodDays
                    };

                    // Only update behavior if provided
                    if (!isNaN(behaviorScore)) {
                        student.behaviorScore = behaviorScore;
                    }

                    await student.save();
                    results.updatedCount++;

                } catch (error) {
                    console.error(`Error processing row ${i + 2}:`, error);
                    console.error('Row data:', row);
                    results.errors.push(`Row ${i + 2}: ${error.message}`);
                    results.errorCount++;
                }
            }

            console.log(`📈 Attendance Update Summary:`);
            console.log(`   ✅ Updated: ${results.updatedCount} students`);
            console.log(`   ❌ Not Found: ${results.notFoundCount} students`);
            console.log(`   ⚠️ Errors: ${results.errorCount} rows`);

            // Add last uploaded month info to response
            
            // Add comprehensive attendance management information to response
            res.json({
                success: true,
                message: 'Attendance management update completed successfully',
                institutionName: institution.institutionName,
                uploadDetails: {
                    month: monthNames[month - 1],
                    year: year,
                    periodType: req.body.periodType || 'monthly',
                    totalWorkingDays: req.body.totalDays || 30
                },
                nextUploadInfo: {
                    nextAvailableMonth: month < 12 ? monthNames[month] : 'January (Next Year)',
                    nextAvailableYear: month < 12 ? year : year + 1,
                    rule: 'One Upload Per Month - Same month uploads are rejected'
                },
                academicYearInfo: {
                    sessionYear: DateUtils.getCurrentSessionYear(),
                    totalStudentsProcessed: results.updatedCount,
                    studentsNotFound: results.notFoundCount,
                    errorsEncountered: results.errorCount
                },
                ...results
            });

        } catch (error) {
            console.error('Error updating attendance:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    /**
     * Get historical attendance data
     */
    static async getHistoricalAttendance(req, res) {
        try {
            const { month, year } = req.query;
            
            if (!month || !year) {
                return res.status(400).json({ 
                    error: 'Month and year parameters are required' 
                });
            }

            const token = req.user ? req.user.token : req.headers.authorization?.replace('Bearer ', '');
            
            // Get institution info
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
                return res.status(404).json({ error: 'Institution not found' });
            }

            console.log(`📅 Fetching historical attendance for ${institution.institutionName}, Month: ${month}, Year: ${year}`);

            // Get all students for this institution
            const students = await User.find({ 
                institutionName: institution.institutionName,
                role: 'user'
            });

            // Get attendance data for the specific month/year
            const attendanceData = [];
            
            for (const student of students) {
                if (student.historicalAttendance && 
                    student.historicalAttendance[year] && 
                    student.historicalAttendance[year][parseInt(month) - 1]) {
                    
                    const monthData = student.historicalAttendance[year][parseInt(month) - 1];
                    attendanceData.push({
                        studentId: student._id,
                        uniqueId: student.uniqueId,
                        name: student.name,
                        daysPresent: monthData.daysPresent,
                        totalDays: monthData.totalDays,
                        percentage: monthData.percentage,
                        lastUpdated: monthData.lastUpdated,
                        month: parseInt(month),
                        year: parseInt(year)
                    });
                }
            }

            console.log(`📊 Found ${attendanceData.length} historical attendance records`);

            res.json({
                success: true,
                attendanceData: attendanceData,
                month: parseInt(month),
                year: parseInt(year),
                totalRecords: attendanceData.length
            });

        } catch (error) {
            console.error('Error fetching historical attendance:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

export default AttendanceController;