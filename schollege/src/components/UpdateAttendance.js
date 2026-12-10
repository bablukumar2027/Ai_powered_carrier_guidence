import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './UpdateAttendance.css';

const UpdateAttendance = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState(''); // 'success' or 'error'
    const [uploadResults, setUploadResults] = useState(null);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    
    // Month and Year selection state (For historical record tagging)
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Check if file is Excel format
            const allowedTypes = [
                'application/vnd.ms-excel',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'text/csv'
            ];
            
            if (!allowedTypes.includes(file.type) && !file.name.match(/\.(xls|xlsx|csv)$/i)) {
                setMessage('Please select a valid Excel file (.xls, .xlsx, or .csv)');
                setMessageType('error');
                return;
            }
            
            setSelectedFile(file);
            setMessage('');
            setUploadResults(null);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setMessage('Please select a file first');
            setMessageType('error');
            return;
        }

        setUploading(true);
        setMessage('Processing file... This will update Last Period and add to Total Cumulative.');

        const formData = new FormData();
        formData.append('attendanceFile', selectedFile);
        formData.append('month', selectedMonth + 1); // Convert to 1-based month
        formData.append('year', selectedYear);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/attendance/update', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                setMessage(`Success! Updated ${result.updatedCount} students. Data added to Cumulative Total.`);
                setMessageType('success');
                setUploadResults(result);
                setSelectedFile(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            } else {
                setMessage(result.error || 'Failed to process file');
                setMessageType('error');
            }
        } catch (error) {
            setMessage('Error uploading file: ' + error.message);
            setMessageType('error');
        } finally {
            setUploading(false);
        }
    };

    const handleReset = () => {
        setSelectedFile(null);
        setMessage('');
        setMessageType('');
        setUploadResults(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Helper function to get month name
    const getMonthName = (monthIndex) => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        return months[monthIndex];
    };

    // Generate year options (current year and 2 years back)
    const generateYearOptions = () => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = 0; i < 3; i++) {
            years.push(currentYear - i);
        }
        return years;
    };

    const downloadSampleFormat = () => {
        // Create sample data matching EXACTLY what the backend logic needs
        const sampleData = [
            ['Unique ID', 'Days Present', 'Total Working Days', 'Behavior Score'],
            ['STU57653309', '25', '30', '9'],
            ['STU9457', '28', '30', '8'],
            ['STU94573', '20', '30', '6'],
        ];

        // Create CSV content
        const csvContent = sampleData.map(row => row.join(',')).join('\n');
        
        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'attendance_update_format.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="update-attendance-container">
            <div className="header">
                <button 
                    className="back-button"
                    onClick={() => navigate('/home')}
                >
                    ← Back to Dashboard
                </button>
                <h1>📊 Update Attendance</h1>
                <p>Upload Excel file to update "Last Period" and accumulate "Total Attendance"</p>
            </div>

                <div className="upload-section">
                    {/* Enhanced Date Selection */}
                    <div className="enhanced-date-selection">
                        <h3>📅 Select Record Month/Year</h3>
                        <p>
                            Select the month/year this Excel sheet represents for historical records.
                        </p>
                        
                        <div className="month-year-selection">
                            <div className="date-selectors">
                                <div className="selector-group">
                                    <label htmlFor="month-select">Month:</label>
                                    <select 
                                        id="month-select"
                                        value={selectedMonth} 
                                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                                        className="date-select"
                                    >
                                    {['January', 'February', 'March', 'April', 'May', 'June', 
                                      'July', 'August', 'September', 'October', 'November', 'December']
                                      .map((month, index) => (
                                        <option key={index} value={index}>{month}</option>
                                      ))}
                                    </select>
                                </div>
                                <div className="selector-group">
                                    <label htmlFor="year-select">Year:</label>
                                    <select 
                                        id="year-select"
                                        value={selectedYear} 
                                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                                        className="date-select"
                                    >
                                    {generateYearOptions().map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="format-info">
                    <h3>📋 Required File Format</h3>
                    <div className="format-grid">
                        <div className="format-item">
                            <strong>1. Unique ID</strong>
                            <br /><small>(e.g., STU239)</small>
                        </div>
                        <div className="format-item">
                            <strong>2. Days Present</strong>
                            <br /><small>(Attended days)</small>
                        </div>
                        <div className="format-item">
                            <strong>3. Total Working Days</strong>
                            <br /><small>(e.g., 30, 25)</small>
                        </div>
                        <div className="format-item">
                            <strong>4. Behavior Score</strong>
                            <br /><small>(0 to 10)</small>
                        </div>
                    </div>
                    
                    <div className="download-buttons">
                        <button 
                            className="download-sample-btn"
                            onClick={downloadSampleFormat}
                        >
                            📥 Download Exact Sample File
                        </button>
                    </div>
                </div>

                <div className="upload-area">
                    <div className="file-input-wrapper">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xls,.xlsx,.csv"
                            onChange={handleFileSelect}
                            className="file-input"
                            id="attendance-file"
                        />
                        <label htmlFor="attendance-file" className="file-input-label">
                            <div className="upload-icon">📁</div>
                            <div className="upload-text">
                                {selectedFile ? selectedFile.name : 'Click to select Excel file'}
                            </div>
                            <div className="upload-subtext">
                                Supports .xls, .xlsx, .csv
                            </div>
                        </label>
                    </div>

                    {selectedFile && (
                        <div className="file-info">
                            <p><strong>Selected File:</strong> {selectedFile.name}</p>
                            <p><strong>File Size:</strong> {(selectedFile.size / 1024).toFixed(2)} KB</p>
                        </div>
                    )}

                    <div className="action-buttons">
                        <button
                            className="upload-btn"
                            onClick={handleUpload}
                            disabled={!selectedFile || uploading}
                        >
                            {uploading ? '⏳ Processing...' : '📤 Upload & Update'}
                        </button>
                        {selectedFile && (
                            <button
                                className="reset-btn"
                                onClick={handleReset}
                                disabled={uploading}
                            >
                                🔄 Reset
                            </button>
                        )}
                    </div>
                </div>

                {message && (
                    <div className={`message ${messageType}`}>
                        {message}
                    </div>
                )}

                {uploadResults && (
                    <div className="results-section">
                        <h3>📈 Upload Results</h3>
                        <div className="results-grid">
                            <div className="result-item success">
                                <span className="result-number">{uploadResults.updatedCount}</span>
                                <span className="result-label">Updated</span>
                            </div>
                            <div className="result-item info">
                                <span className="result-number">{uploadResults.notFoundCount || 0}</span>
                                <span className="result-label">Not Found</span>
                            </div>
                            <div className="result-item warning">
                                <span className="result-number">{uploadResults.errorCount || 0}</span>
                                <span className="result-label">Errors</span>
                            </div>
                        </div>

                        {uploadResults.errors && uploadResults.errors.length > 0 && (
                            <div className="errors-section">
                                <h4>⚠️ Errors:</h4>
                                <ul>
                                    {uploadResults.errors.slice(0, 5).map((error, index) => (
                                        <li key={index}>{error}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                        {uploadResults.notFound && uploadResults.notFound.length > 0 && (
                            <div className="not-found-section">
                                <h4>❌ IDs Not Found:</h4>
                                <p>{uploadResults.notFound.join(', ')}</p>
                            </div>
                        )}
                    </div>
                )}
        </div>
    );
};

export default UpdateAttendance;