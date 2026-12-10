import React, { useState, useEffect } from 'react';
import './ApprovedStudents.css';

const ApprovedStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);

    const [selectedStudent, setSelectedStudent] = useState(null);
    const [showStudentModal, setShowStudentModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editFormData, setEditFormData] = useState({});
    
    // Academic year organization state
    const [currentAcademicYear, setCurrentAcademicYear] = useState('2025-2026'); 
    const [organizeBy, setOrganizeBy] = useState('class'); // 'class' or 'semester'
    
    // Class filter state
    const [selectedClass, setSelectedClass] = useState('all'); // 'all' or specific class
    
    // Month/Year selection for viewing historical data
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [viewMode, setViewMode] = useState('current'); // 'current' or 'historical'

    useEffect(() => {
        console.log('ApprovedStudents useEffect triggered');
        fetchUser();
        fetchStudents();

        const handleStudentApproved = () => {
            console.log('Student approved event received, refreshing students list...');
            fetchStudents();
        };

        window.addEventListener('studentApproved', handleStudentApproved);
        window.addEventListener('studentAdmitted', handleStudentApproved);

        return () => {
            window.removeEventListener('studentApproved', handleStudentApproved);
            window.removeEventListener('studentAdmitted', handleStudentApproved);
        };
    }, []);

    const fetchUser = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            const response = await fetch('http://localhost:8000/api/institution/profile', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
                const userData = await response.json();
                setUser(userData);
            }
        } catch (err) { console.error('Error fetching user:', err); }
    };

    // --- CORE LOGIC: Fetch Students ---
    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('Authentication required');
                setLoading(false);
                return;
            }
            
            const response = await fetch('http://localhost:8000/api/users/institution-students', {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch students: ${response.status}`);
            }

            const data = await response.json();
            // Safety check: ensure students is an array
            setStudents(data.students || []);
        } catch (err) {
            console.error('Error in fetchStudents:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- NEW SAFE HELPER LOGIC (Prevents Undefined Errors) ---

    const getStudentAcademicYear = (student) => {
        if (!student || !student.createdAt) return '';
        const joinDate = new Date(student.createdAt);
        const year = joinDate.getFullYear();
        const month = joinDate.getMonth() + 1; 
        if (month >= 4) return `${year}-${year + 1}`;
        else return `${year - 1}-${year}`;
    };

    const organizeStudentsByClass = (studentList) => {
        if (!studentList) return {};
        const organized = {};
        studentList.forEach(student => {
            // Safety check ?.
            const key = student?.currentClass || 'Unassigned';
            if (!organized[key]) organized[key] = [];
            organized[key].push(student);
        });
        return organized;
    };

    const organizeStudentsBySemester = (studentList) => {
        if (!studentList) return {};
        const organized = {};
        studentList.forEach(student => {
            // Safety check ?.
            const key = student?.year || 'Unassigned';
            if (!organized[key]) organized[key] = [];
            organized[key].push(student);
        });
        return organized;
    };

    // --- REAL ATTENDANCE DATA LOGIC (Fixed for Safety & Logic) ---
    // Calculates data for the "Last Period" or "Historical" view
    const getAttendanceData = (student) => {
        // Safety check for null student
        if (!student) return { present: 0, total: 30, percentage: 0 };

        if (viewMode === 'current') {
            // Logic for Current View (Latest Uploaded Data)
            // Fix: Use optional chaining ?. to prevent crash if properties missing
            if (student?.attendanceData?.lastUpdated) {
                return {
                    present: student.attendanceData.last30Days || 0,
                    total: student.attendanceData.totalDays || 30,
                    percentage: student.attendanceData.percentage || 0,
                    lastUpdated: student.attendanceData.lastUpdated,
                    isRealData: true
                };
            } else {
                return { present: 0, total: 30, percentage: 0, isRealData: false };
            }
        } else {
            // Logic for Historical View
            // Using ?. to safely access nested properties
            const hist = student?.historicalAttendance?.[selectedYear]?.[selectedMonth];
            if (hist) {
                return {
                    present: hist.daysPresent || 0,
                    total: hist.totalDays || 30,
                    percentage: hist.percentage || 0,
                    lastUpdated: hist.lastUpdated,
                    isRealData: true,
                    isHistorical: true
                };
            } else {
                return { present: 0, total: 30, percentage: 0, isRealData: false, isHistorical: true };
            }
        }
    };

    // --- TOTAL ATTENDANCE LOGIC (Cumulative) ---
    const getTotalAttendanceSoFar = (student) => {
        if (!student) return { present: 0, total: 0, percentage: 0 };

        // 1. Prefer the cumulative object (totalAttendance) if backend populated it
        // Fix: Use optional chaining ?.
        if (student?.totalAttendance?.totalWorkingDays > 0) {
            return {
                present: student.totalAttendance.totalDaysPresent || 0,
                total: student.totalAttendance.totalWorkingDays || 0,
                percentage: student.totalAttendance.percentage || 0,
                academicYear: student.totalAttendance.academicYear
            };
        } 
        
        // 2. Fallback: If no total object yet, use the current attendance data once
        const currentData = getAttendanceData(student);
        return {
            present: currentData.present,
            total: currentData.total,
            percentage: currentData.percentage,
            academicYear: currentAcademicYear
        };
    };

    const getMonthName = (monthIndex) => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        return months[monthIndex];
    };

    const generateYearOptions = () => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = 0; i < 5; i++) years.push(currentYear - i);
        return years;
    };

    // --- FILTERING & ORGANIZATION ---
    const studentsForCurrentYear = (students || []).filter(student => true); // Add specific year logic if needed

    // Fetch historical attendance data when month/year changes
    const fetchHistoricalAttendance = async () => {
        if (viewMode !== 'historical') return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/attendance/historical?month=${selectedMonth + 1}&year=${selectedYear}`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                // Update students with historical data safely
                setStudents(prevStudents => 
                    prevStudents.map(student => {
                        const historicalData = data.attendanceData?.find(d => d.studentId === student._id);
                        if (historicalData) {
                            return {
                                ...student,
                                historicalAttendance: {
                                    ...student.historicalAttendance,
                                    [selectedYear]: {
                                        ...student.historicalAttendance?.[selectedYear],
                                        [selectedMonth]: {
                                            daysPresent: historicalData.daysPresent,
                                            totalDays: historicalData.totalDays,
                                            percentage: historicalData.percentage,
                                            lastUpdated: historicalData.lastUpdated
                                        }
                                    }
                                }
                            };
                        }
                        return student;
                    })
                );
            }
        } catch (err) {
            console.error('Error fetching historical attendance:', err);
        }
    };

    useEffect(() => {
        if (viewMode === 'historical') fetchHistoricalAttendance();
    }, [viewMode, selectedMonth, selectedYear]);

    // Apply class filter
    const filteredStudents = selectedClass === 'all' 
        ? studentsForCurrentYear 
        : studentsForCurrentYear.filter(student => 
            organizeBy === 'class' 
                ? student?.currentClass === selectedClass
                : student?.year === selectedClass
          );

    const organizedStudents = organizeBy === 'class' 
        ? organizeStudentsByClass(filteredStudents) 
        : organizeStudentsBySemester(filteredStudents);

    // Get available classes safely
    const getAvailableClasses = () => {
        const classes = new Set();
        (studentsForCurrentYear || []).forEach(student => {
            const key = organizeBy === 'class' ? student?.currentClass : student?.year;
            if (key) classes.add(key);
        });
        return Array.from(classes).sort();
    };

    // --- HANDLERS ---
    const handleStudentClick = (student) => {
        if (!student) return; // Safety
        setSelectedStudent(student);
        setShowStudentModal(true);
        setEditMode(false);
        setEditFormData(student);
    };

    const handleEditStudent = () => setEditMode(true);

    const handleEditFormChange = (field, value) => {
        setEditFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveEdit = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/users/${selectedStudent._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(editFormData),
            });

            if (!response.ok) throw new Error('Failed to update student');

            setStudents(students.map(student => 
                student._id === selectedStudent._id ? { ...student, ...editFormData } : student
            ));
            
            setEditMode(false);
            setShowStudentModal(false);
            alert('Student updated successfully!');
        } catch (err) {
            alert('Error: ' + err.message);
        }
    };

    const handleDeleteStudent = async () => {
        if (!window.confirm('Are you sure? This cannot be undone.')) return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8000/api/users/${selectedStudent._id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (!response.ok) throw new Error('Failed to delete student');

            setStudents(students.filter(student => student._id !== selectedStudent._id));
            setShowStudentModal(false);
            alert('Student deleted.');
        } catch (err) {
            alert('Error: ' + err.message);
        }
    };

    if (loading) return <div className="loading">Loading approved students...</div>;
    if (error) return <div className="error">Error: {error}</div>;

    return (
        <div className="approved-students-container">
            <div className="students-header">
                <h2>🎓 Approved Students</h2>
                <p>Manage and monitor student attendance & performance</p>
                
                <div className="view-mode-selector">
                    <button 
                        className={viewMode === 'current' ? 'active' : ''}
                        onClick={() => setViewMode('current')}
                    >
                        📊 Current Attendance
                    </button>
                    <button 
                        className={viewMode === 'historical' ? 'active' : ''}
                        onClick={() => setViewMode('historical')}
                    >
                        📅 Historical Data
                    </button>
                </div>

                {/* Historical Date Selection */}
                {viewMode === 'historical' && (
                    <div className="historical-date-selection">
                        <h4>📅 Select Month and Year:</h4>
                        <div className="date-selectors">
                            <select 
                                value={selectedMonth} 
                                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                            >
                                {['January', 'February', 'March', 'April', 'May', 'June', 
                                  'July', 'August', 'September', 'October', 'November', 'December']
                                  .map((month, index) => (
                                    <option key={index} value={index}>{month}</option>
                                  ))}
                            </select>
                            <select 
                                value={selectedYear} 
                                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                            >
                                {generateYearOptions().map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}
                
                {/* Filter Controls */}
                <div className="filter-controls">
                    <select value={organizeBy} onChange={(e) => { setOrganizeBy(e.target.value); setSelectedClass('all'); }}>
                        <option value="class">📚 By Class</option>
                        <option value="semester">📖 By Semester</option>
                    </select>
                    <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                        <option value="all">📋 All {organizeBy === 'class' ? 'Classes' : 'Semesters'}</option>
                        {getAvailableClasses().map(cls => <option key={cls} value={cls}>{cls}</option>)}
                    </select>
                </div>

                {user && (
                    <div className="institution-info">
                        <span>🏫 {user.institutionName} ({user.institutionType})</span>
                    </div>
                )}
            </div>

            {studentsForCurrentYear.length === 0 ? (
                <div className="no-students">
                    <div className="no-students-icon">📚</div>
                    <h3>No Students Found</h3>
                    <p>No students have been approved or transferred yet. Start by approving student requests to see them here.</p>
                </div>
            ) : (
                <div className="excel-table-container">
                    <div className="excel-table">
                        <div className="table-header">
                            <div className="header-cell">🆔 Unique ID</div>
                            <div className="header-cell">👤 Student Name</div>
                            <div className="header-cell">📊 Total Attendance</div>
                            <div className="header-cell">📈 Last Period</div>
                            <div className="header-cell">⭐ Behavior</div>
                            <div className="header-cell">📚 Class</div>
                            <div className="header-cell">🔧 Actions</div>
                        </div>
                        
                        <div className="table-body">
                            {Object.entries(organizedStudents).map(([group, groupStudents]) => (
                                <React.Fragment key={group}>
                                    <div className="group-header">{group} ({groupStudents.length} students)</div>
                                    
                                     {groupStudents.map((student) => {
                                        // Safety Check: Skip invalid entries
                                        if (!student) return null;

                                        const lastPeriod = getAttendanceData(student);
                                        const totalSoFar = getTotalAttendanceSoFar(student);
                                        const behaviorScore = student.behaviorScore || 0;
                                        
                                        return (
                                            <div 
                                                key={student._id || Math.random()} 
                                                className="table-row"
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => handleStudentClick(student)}
                                            >
                                                <div className="table-cell unique-id-cell" data-label="Unique ID">
                                                    {student.uniqueId || '-'}
                                                </div>
                                                <div className="table-cell name-cell" data-label="Name">{student.name}</div>
                                                
                                                {/* Total Attendance So Far Cell */}
                                                <div className="table-cell" data-label="Total Attendance">
                                                     <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                         <span style={{ 
                                                             fontWeight: 'bold', 
                                                             color: totalSoFar.percentage >= 75 ? '#059669' : totalSoFar.percentage >= 60 ? '#d97706' : '#dc2626' 
                                                         }}>
                                                             {totalSoFar.percentage.toFixed(1)}%
                                                         </span>
                                                         <span style={{ fontSize: '12px', color: '#6b7280' }}>
                                                             ({totalSoFar.present}/{totalSoFar.total})
                                                         </span>
                                                    </div>
                                                </div>

                                                {/* Last Period Attendance Cell */}
                                                <div className="table-cell" data-label="Last Period">
                                                     <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                         <span style={{ 
                                                             fontWeight: 'bold', 
                                                             color: lastPeriod.percentage >= 75 ? '#059669' : lastPeriod.percentage >= 60 ? '#d97706' : '#dc2626' 
                                                         }}>
                                                             {lastPeriod.percentage.toFixed(1)}%
                                                         </span>
                                                         <span style={{ fontSize: '12px', color: '#6b7280' }}>
                                                             ({lastPeriod.present}/{lastPeriod.total} days)
                                                         </span>
                                                         {lastPeriod.isRealData && (
                                                             <span style={{ fontSize: '10px', color: lastPeriod.isHistorical ? '#3b82f6' : '#059669', fontWeight: '500' }}>
                                                                 {lastPeriod.isHistorical ? '📅 Historical' : '✓ Updated'}
                                                             </span>
                                                         )}
                                                    </div>
                                                </div>

                                                {/* Behavior Cell */}
                                                <div className="table-cell" data-label="Behavior Score">
                                                    <div style={{ 
                                                        display: 'inline-block',
                                                        padding: '4px 8px', borderRadius: '4px',
                                                        backgroundColor: behaviorScore >= 8 ? '#d1fae5' : behaviorScore >= 6 ? '#fed7aa' : '#fee2e2'
                                                    }}>
                                                        <span style={{ fontWeight: 'bold', color: behaviorScore >= 8 ? '#065f46' : behaviorScore >= 6 ? '#9a3412' : '#991b1b' }}>
                                                            {behaviorScore}/10
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="table-cell" data-label="Class/Semester">
                                                    {organizeBy === 'class' ? (student.currentClass || '-') : (student.year || '-')}
                                                </div>

                                                 <div className="table-cell" data-label="Actions">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); handleStudentClick(student); }} 
                                                        className="view-btn"
                                                    >
                                                        👁️ View
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Logic */}
            {showStudentModal && selectedStudent && (
                <div className="student-modal-overlay" onClick={() => setShowStudentModal(false)}>
                    <div className="compact-student-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>🎓 Student Details</h3>
                            <button onClick={() => setShowStudentModal(false)} className="modal-close-btn">✕</button>
                        </div>

                        <div style={{ padding: '16px', maxHeight: '60vh', overflowY: 'auto' }}>
                            {/* Unique ID */}
                            <div className="student-detail-card unique-id-card">
                                <div className="detail-label">🆔 UNIQUE ID</div>
                                <div className="detail-value">{selectedStudent.uniqueId || 'Not assigned'}</div>
                            </div>

                            {/* Dynamic Attendance in Modal */}
                            {(() => {
                                const attendance = getAttendanceData(selectedStudent);
                                return (
                                    <div className="student-detail-card attendance-card">
                                        <div className="detail-label">📊 LAST PERIOD ATTENDANCE</div>
                                        <div className="attendance-stats">
                                            <div className="stat-item">
                                                <div className="stat-value" style={{ color: attendance.percentage >= 75 ? '#059669' : '#dc2626' }}>
                                                    {attendance.percentage.toFixed(1)}%
                                                </div>
                                                <div className="stat-label">Rate</div>
                                            </div>
                                            <div className="stat-item">
                                                <div className="stat-value">{attendance.present}/{attendance.total}</div>
                                                <div className="stat-label">Days</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Student Info Grid (Editable in Edit Mode) */}
                            <div className="student-info-grid">
                                <div className="student-detail-card">
                                    <div className="detail-label">👤 Name</div>
                                    {editMode ? 
                                        <input className="edit-input" value={editFormData.name || ''} onChange={(e)=>handleEditFormChange('name', e.target.value)} /> : 
                                        <div className="detail-value">{selectedStudent.name}</div>
                                    }
                                </div>
                                <div className="student-detail-card">
                                    <div className="detail-label">📧 Email</div>
                                    {editMode ? 
                                        <input className="edit-input" value={editFormData.email || ''} onChange={(e)=>handleEditFormChange('email', e.target.value)} /> : 
                                        <div className="detail-value email-value">{selectedStudent.email}</div>
                                    }
                                </div>
                                <div className="student-detail-card">
                                    <div className="detail-label">📞 Mobile</div>
                                    {editMode ? 
                                        <input className="edit-input" value={editFormData.mobileNumber || ''} onChange={(e)=>handleEditFormChange('mobileNumber', e.target.value)} /> : 
                                        <div className="detail-value">{selectedStudent.mobileNumber || 'N/A'}</div>
                                    }
                                </div>
                                <div className="student-detail-card">
                                    <div className="detail-label">🏫 Class</div>
                                    {editMode ? 
                                        <input className="edit-input" value={editFormData.currentClass || ''} onChange={(e)=>handleEditFormChange('currentClass', e.target.value)} /> : 
                                        <div className="detail-value">{selectedStudent.currentClass || 'N/A'}</div>
                                    }
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="modal-actions">
                                {editMode ? (
                                    <button onClick={handleSaveEdit} className="save-btn">💾 Save Changes</button>
                                ) : (
                                    <button onClick={handleEditStudent} className="edit-btn">✏️ Edit Student</button>
                                )}
                                <button onClick={handleDeleteStudent} className="delete-btn">🗑️ Delete</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApprovedStudents;