import mongoose from "mongoose";

/**
 * Utility functions for date calculations and session management
 */

export class DateUtils {
  /**
   * Get current session year
   * Session runs from April 1 to March 31
   */
  static getCurrentSessionYear(date = new Date()) {
    const year = date.getFullYear();
    
    // If date is before April 1st, it belongs to previous year's session
    if (date.getMonth() < 3 || (date.getMonth() === 3 && date.getDate() < 1)) {
      return year.toString();
    }
    
    return year.toString();
  }

  /**
   * Get session start date for a given session year
   */
  static getSessionStartDate(sessionYear) {
    const year = parseInt(sessionYear);
    return new Date(year, 3, 1); // April 1st
  }

  /**
   * Get session end date for a given session year
   */
  static getSessionEndDate(sessionYear) {
    const year = parseInt(sessionYear) + 1;
    return new Date(year, 2, 31); // March 31st
  }

  /**
   * Check if a date is within a session
   */
  static isDateInSession(date, sessionYear) {
    const sessionStart = this.getSessionStartDate(sessionYear);
    const sessionEnd = this.getSessionEndDate(sessionYear);
    return date >= sessionStart && date <= sessionEnd;
  }

  /**
   * Get next session year
   */
  static getNextSessionYear(currentSessionYear) {
    return (parseInt(currentSessionYear) + 1).toString();
  }

  /**
   * Get previous session year
   */
  static getPreviousSessionYear(currentSessionYear) {
    return (parseInt(currentSessionYear) - 1).toString();
  }

  /**
   * Calculate days between two dates
   */
  static getDaysBetween(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Check if session has ended
   */
  static hasSessionEnded(sessionYear) {
    const sessionEnd = this.getSessionEndDate(sessionYear);
    return new Date() > sessionEnd;
  }

  /**
   * Get days since session start
   */
  static getDaysSinceSessionStart(sessionYear) {
    const sessionStart = this.getSessionStartDate(sessionYear);
    return this.getDaysBetween(sessionStart, new Date());
  }

  /**
   * Format date for display
   */
  static formatDate(date, format = 'YYYY-MM-DD') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    
    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day);
  }
}

export class SessionUtils {
  /**
   * Create new session year if needed
   */
  static async ensureSessionExists(schoolId, sessionYear = null) {
    const currentSession = sessionYear || DateUtils.getCurrentSessionYear();
    
    // This would typically check if session exists in some session management collection
    // For now, we'll just return the session year
    return currentSession;
  }

  /**
   * Get all active sessions for a school
   */
  static async getActiveSessions(schoolId) {
    const currentYear = new Date().getFullYear();
    const sessions = [];
    
    // Generate last 3 years and next year
    for (let i = -2; i <= 1; i++) {
      const sessionYear = (currentYear + i).toString();
      sessions.push({
        sessionYear,
        startDate: DateUtils.getSessionStartDate(sessionYear),
        endDate: DateUtils.getSessionEndDate(sessionYear),
        isCurrent: sessionYear === DateUtils.getCurrentSessionYear(),
        isActive: new Date() >= DateUtils.getSessionStartDate(sessionYear) && 
                 new Date() <= DateUtils.getSessionEndDate(sessionYear)
      });
    }
    
    return sessions;
  }

  /**
   * Check if promotion is due
   */
  static isPromotionDue(sessionYear) {
    return DateUtils.hasSessionEnded(sessionYear);
  }

  /**
   * Get promotion date (typically April 1st of next session)
   */
  static getPromotionDate(sessionYear) {
    const nextSession = DateUtils.getNextSessionYear(sessionYear);
    return DateUtils.getSessionStartDate(nextSession);
  }
}

export class ValidationUtils {
  /**
   * Validate session year format
   */
  static validateSessionYear(sessionYear) {
    const yearPattern = /^\d{4}$/;
    return yearPattern.test(sessionYear);
  }

  /**
   * Validate unique ID format
   */
  static validateUniqueId(uniqueId) {
    // Basic validation - can be enhanced based on your ID format
    return typeof uniqueId === 'string' && uniqueId.trim().length > 0;
  }

  /**
   * Validate attendance percentage
   */
  static validateAttendancePercentage(percentage) {
    return typeof percentage === 'number' && 
           percentage >= 0 && 
           percentage <= 100;
  }

  /**
   * Validate class format
   */
  static validateClass(className) {
    // Basic validation - can be enhanced based on your class format
    return typeof className === 'string' && className.trim().length > 0;
  }

  /**
   * Validate MongoDB ObjectId
   */
  static validateObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  /**
   * Sanitize string input
   */
  static sanitizeString(input) {
    if (typeof input !== 'string') return '';
    return input.trim().replace(/[<>]/g, '');
  }

  /**
   * Validate date range
   */
  static validateDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return start <= end;
  }
}

export class ExcelUtils {
  /**
   * Find column index by name (case-insensitive, partial match)
   */
  static findColumn(headers, columnName) {
    return headers.findIndex(header => 
      header && 
      header.toLowerCase().includes(columnName.toLowerCase())
    );
  }

  /**
   * Extract attendance data from Excel row
   */
  static extractAttendanceData(row, headers) {
    const uniqueIdIndex = this.findColumn(headers, 'unique id');
    const presentDaysIndex = this.findColumn(headers, 'present') || 
                           this.findColumn(headers, 'attendance') ||
                           this.findColumn(headers, 'days present');
    
    if (uniqueIdIndex === -1) {
      throw new Error('Unique ID column not found');
    }
    
    const uniqueId = row[uniqueIdIndex];
    const presentDays = presentDaysIndex !== -1 ? parseInt(row[presentDaysIndex]) || 0 : 0;
    
    return {
      uniqueId: this.sanitizeString(uniqueId),
      presentDays: Math.max(0, Math.min(31, presentDays)) // Clamp between 0 and 31
    };
  }

  /**
   * Validate Excel data structure
   */
  static validateExcelData(data) {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('No data found in Excel file');
    }
    
    const headers = Object.keys(data[0]);
    const hasUniqueId = headers.some(h => h.toLowerCase().includes('unique id'));
    
    if (!hasUniqueId) {
      throw new Error('Excel file must contain a "Unique ID" column');
    }
    
    return headers;
  }

  /**
   * Sanitize string from Excel
   */
  static sanitizeString(input) {
    if (typeof input !== 'string') return '';
    return input.trim().replace(/[<>]/g, '');
  }

  /**
   * Parse Excel date
   */
  static parseExcelDate(excelDate) {
    if (typeof excelDate === 'number') {
      // Excel dates are stored as numbers since 1900-01-01
      const date = new Date((excelDate - 25569) * 86400 * 1000);
      return date;
    }
    return new Date(excelDate);
  }
}

export class ReportUtils {
  /**
   * Generate attendance report data
   */
  static generateAttendanceReport(attendanceRecords) {
    const total = attendanceRecords.length;
    const atRisk = attendanceRecords.filter(r => r.risk === 'Low Attendance Risk').length;
    const pending = attendanceRecords.filter(r => r.risk === 'Pending').length;
    const normal = attendanceRecords.filter(r => r.risk === 'Normal').length;
    const noRisk = attendanceRecords.filter(r => r.risk === 'No Risk').length;
    
    const avgAttendance = attendanceRecords.reduce((sum, r) => sum + r.attendancePercentage, 0) / total;
    
    return {
      summary: {
        totalStudents: total,
        atRiskStudents: atRisk,
        pendingStudents: pending,
        normalStudents: normal,
        noRiskStudents: noRisk,
        averageAttendance: Math.round(avgAttendance * 100) / 100
      },
      riskDistribution: {
        'No Risk': noRisk,
        'Normal': normal,
        'Low Attendance Risk': atRisk,
        'Pending': pending
      },
      students: attendanceRecords.map(r => ({
        uniqueId: r.uniqueId,
        name: r.name,
        class: r.class,
        attendancePercentage: r.attendancePercentage,
        risk: r.risk,
        status: r.status,
        lastAttendanceUpdate: r.lastAttendanceUpdate,
        // NEW tag fields for easy frontend access
        isNew: r.isNew || r.displayInfo?.isNew || false,
        displayStatus: r.displayStatus || r.displayInfo?.displayText || r.status,
        daysSinceAdmission: r.displayInfo?.daysSinceAdmission || 0
      }))
    };
  }

  /**
   * Generate session comparison report
   */
  static generateSessionComparisonReport(currentSession, previousSession) {
    return {
      currentSession: {
        sessionYear: currentSession.sessionYear,
        totalStudents: currentSession.length,
        averageAttendance: currentSession.reduce((sum, r) => sum + r.attendancePercentage, 0) / currentSession.length,
        atRiskCount: currentSession.filter(r => r.risk === 'Low Attendance Risk').length
      },
      previousSession: {
        sessionYear: previousSession.sessionYear,
        totalStudents: previousSession.length,
        averageAttendance: previousSession.reduce((sum, r) => sum + r.attendancePercentage, 0) / previousSession.length,
        atRiskCount: previousSession.filter(r => r.risk === 'Low Attendance Risk').length
      },
      comparison: {
        studentCountChange: currentSession.length - previousSession.length,
        attendanceChange: (currentSession.reduce((sum, r) => sum + r.attendancePercentage, 0) / currentSession.length) - 
                         (previousSession.reduce((sum, r) => sum + r.attendancePercentage, 0) / previousSession.length),
        riskChange: currentSession.filter(r => r.risk === 'Low Attendance Risk').length - 
                   previousSession.filter(r => r.risk === 'Low Attendance Risk').length
      }
    };
  }
}

export default {
  DateUtils,
  SessionUtils,
  ValidationUtils,
  ExcelUtils,
  ReportUtils
};