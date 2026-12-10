/**
 * Academic Year Utility Functions
 * Provides functions to handle academic year operations and validations
 */

/**
 * Get current academic year based on current date
 * Academic year runs from April to March
 * @returns {string} Academic year in format "YYYY-YYYY"
 */
export const getCurrentAcademicYear = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // Months are 0-indexed
  
  if (currentMonth >= 4) { // April onwards
    return `${currentYear}-${currentYear + 1}`;
  } else { // Jan-March belongs to previous academic year
    return `${currentYear - 1}-${currentYear}`;
  }
};

/**
 * Get next academic year
 * @param {string} currentYear - Current academic year in format "YYYY-YYYY"
 * @returns {string} Next academic year in format "YYYY-YYYY"
 */
export const getNextAcademicYear = (currentYear) => {
  const [startYear] = currentYear.split('-').map(Number);
  return `${startYear + 1}-${startYear + 2}`;
};

/**
 * Get previous academic year
 * @param {string} currentYear - Current academic year in format "YYYY-YYYY"
 * @returns {string} Previous academic year in format "YYYY-YYYY"
 */
export const getPreviousAcademicYear = (currentYear) => {
  const [startYear] = currentYear.split('-').map(Number);
  return `${startYear - 1}-${startYear}`;
};

/**
 * Validate academic year format
 * @param {string} academicYear - Academic year to validate
 * @returns {boolean} True if format is valid
 */
export const validateAcademicYearFormat = (academicYear) => {
  if (!academicYear || typeof academicYear !== 'string') return false;
  
  const regex = /^\d{4}-\d{4}$/;
  if (!regex.test(academicYear)) return false;
  
  const [startYear, endYear] = academicYear.split('-').map(Number);
  return endYear === startYear + 1;
};

/**
 * Get academic year from a specific date
 * @param {Date} date - Date to convert
 * @returns {string} Academic year in format "YYYY-YYYY"
 */
export const getAcademicYearFromDate = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  
  if (month >= 4) { // April onwards
    return `${year}-${year + 1}`;
  } else { // Jan-March belongs to previous academic year
    return `${year - 1}-${year}`;
  }
};

/**
 * Check if a date falls within an academic year
 * @param {Date} date - Date to check
 * @param {string} academicYear - Academic year in format "YYYY-YYYY"
 * @returns {boolean} True if date falls within the academic year
 */
export const isDateInAcademicYear = (date, academicYear) => {
  if (!validateAcademicYearFormat(academicYear)) return false;

  const [startYear, endYear] = academicYear.split('-').map(Number);
  const checkDate = new Date(date);
  const year = checkDate.getFullYear();
  const month = checkDate.getMonth() + 1;
  
  // Academic year runs from April (month 4) to March (month 3 of next year)
  if (month >= 4) {
    return year === startYear;
  } else {
    return year === endYear;
  }
};

/**
 * Generate academic year options for dropdown/select
 * @param {number} yearsBack - Number of years to go back
 * @param {number} yearsForward - Number of years to go forward
 * @returns {Array} Array of academic year objects
 */
export const getAcademicYearOptions = (yearsBack = 3, yearsForward = 2) => {
  const currentYear = getCurrentAcademicYear();
  const [startYear] = currentYear.split('-').map(Number);
  const options = [];
  
  for (let i = -yearsBack; i <= yearsForward; i++) {
    const year = `${startYear + i}-${startYear + i + 1}`;
    const isCurrent = year === currentYear;
    options.push({
      value: year,
      label: isCurrent ? `${year} (Current)` : year,
      isCurrent
    });
  }
  
  return options;
};

/**
 * Get all academic years between two dates
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {string[]} Array of academic years in YYYY-YYYY format
 */
export const getAcademicYearsBetween = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const academicYears = [];
  
  let currentYear = start.getFullYear();
  let currentMonth = start.getMonth() + 1;
  
  // Adjust to start of academic year
  if (currentMonth < 4) {
    currentYear--;
  }
  
  while (true) {
    const academicYear = `${currentYear}-${currentYear + 1}`;
    academicYears.push(academicYear);
    
    // Check if we've reached or passed the end date
    // End of academic year is March 31st of the next year
    const academicYearEnd = new Date(currentYear + 1, 2, 31); // Month is 0-indexed (2 = March)
    
    if (academicYearEnd >= end) {
      break;
    }
    
    currentYear++;
  }
  
  return academicYears;
};

/**
 * Get the start and end dates for an academic year
 * @param {string} academicYear - Academic year in YYYY-YYYY format
 * @returns {object} Object with startDate and endDate as Date objects
 */
export const getAcademicYearDates = (academicYear) => {
  if (!validateAcademicYearFormat(academicYear)) {
    throw new Error('Invalid academic year format');
  }
  
  const [startYear, endYear] = academicYear.split('-').map(Number);
  
  return {
    startDate: new Date(startYear, 3, 1), // April 1 (Month 3)
    endDate: new Date(endYear, 2, 31)     // March 31 (Month 2)
  };
};