import ResumeAnalysis from '../Models/ResumeAnalysis.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import ResumeParser from '../utils/resumeParser.js';
import AIResumeAnalyzer from '../utils/aiResumeAnalyzer.js';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/resumes/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.'), false);
    }
  }
});

// Analyze resume content and provide feedback
const analyzeResumeContent = async (filePath, targetRole = 'General') => {
  try {
    // Check if file path is provided and file exists
    if (!filePath || filePath.trim() === '') {
      return createErrorResponse('No file provided');
    }

    // Check if file exists and has content
    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
      return createErrorResponse('The uploaded file is empty');
    }

    // Get file type
    const fileType = ResumeParser.getFileType(filePath);
    if (!fileType) {
      return createErrorResponse('Unsupported file type');
    }

    // Extract text from resume
    const extractionResult = await ResumeParser.extractText(filePath, fileType);
    if (!extractionResult.success) {
      return createErrorResponse(extractionResult.error || 'Failed to extract text from resume');
    }

    const resumeText = extractionResult.text;
    const pageCount = extractionResult.pageCount || 1;
    const wordCount = resumeText.split(/\s+/).filter(word => word.length > 0).length;

    console.log(`Resume text extracted: ${wordCount} words, ${pageCount} pages`);

    // Use AI for advanced analysis if available
    if (AIResumeAnalyzer.isAIAvailable()) {
      try {
        console.log('Using AI for resume analysis...');
        const aiAnalysis = await AIResumeAnalyzer.analyzeResume(resumeText, targetRole);
        
        // Add word count and page count to AI analysis
        if (aiAnalysis.contentAnalysis) {
          aiAnalysis.contentAnalysis.wordCount = wordCount;
          aiAnalysis.contentAnalysis.pageCount = pageCount;
        }

        console.log('✅ AI Analysis completed successfully');
        return aiAnalysis;
        
      } catch (aiError) {
        console.error('❌ AI Analysis failed, falling back to rule-based:', aiError.message);
      }
    } else {
      console.log('⚠️ AI not available, using rule-based analysis');
    }

    // Fallback to rule-based analysis
    console.log('Using rule-based resume analysis...');
    
    // Extract specific fields from resume
    const extractedFields = ResumeParser.extractResumeFields(resumeText);

    // Analyze extracted fields
    const fieldAnalysis = analyzeExtractedFields(extractedFields);

    // Calculate score based on actual field presence
    const score = calculateResumeScore(fieldAnalysis, wordCount, pageCount);

    // Determine resume quality
    const resumeQuality = getResumeQuality(score);

    // Generate detailed missing fields report
    const missingFieldsReport = generateMissingFieldsReport(fieldAnalysis);

    // Generate strengths based on what's present
    const strengths = generateStrengths(fieldAnalysis, wordCount);

    // Generate specific improvements
    const improvements = generateImprovements(fieldAnalysis, wordCount, pageCount);

    // Generate role-specific suggestions
    const suggestions = generateRoleSpecificSuggestions(targetRole, fieldAnalysis);

    // Generate career path and salary expectations
    const careerPath = generateCareerPath(targetRole, score);
    const salaryExpectation = generateSalaryExpectation(targetRole, score);

    // Identify skill gaps
    const skillGaps = identifySkillGaps(targetRole, fieldAnalysis);

    // Generate formatting issues
    const formattingIssues = generateFormattingIssues(fieldAnalysis, wordCount, pageCount);

    return {
      analysisStatus: 'completed',
      resumeQuality,
      overallScore: score,
      contentAnalysis: {
        ...fieldAnalysis,
        wordCount,
        pageCount,
        extractedFields
      },
      missingSections: missingFieldsReport.missingSections,
      missingFields: missingFieldsReport.missingFields,
      fieldDetails: missingFieldsReport.fieldDetails,
      strengths,
      improvements,
      suggestions,
      careerPath,
      salaryExpectation,
      skillGaps,
      formattingIssues,
      analysisMethod: 'rule-based'
    };

  } catch (error) {
    console.error('Resume analysis error:', error);
    return {
      analysisStatus: 'failed',
      resumeQuality: 'poor',
      overallScore: 0,
      errorMessage: 'Failed to analyze resume. Please try uploading again.',
      strengths: [],
      improvements: [
        'Ensure your resume file is not corrupted',
        'Try uploading a different file format',
        'Check if your file is password protected'
      ],
      suggestions: [
        'Use a standard resume format',
        'Save your resume as PDF if possible',
        'Keep file size under 5MB'
      ]
    };
  }
};

// Helper function to create error response
const createErrorResponse = (errorMessage) => {
  return {
    analysisStatus: 'failed',
    resumeQuality: 'poor',
    overallScore: 0,
    errorMessage,
    contentAnalysis: {
      hasName: false,
      hasEmail: false,
      hasPhone: false,
      hasAddress: false,
      hasLinkedIn: false,
      hasGitHub: false,
      hasEducation: false,
      hasExperience: false,
      hasSkills: false,
      hasProjects: false,
      wordCount: 0,
      pageCount: 0
    },
    missingSections: [
      'Name',
      'Email Address',
      'Phone Number',
      'Address',
      'LinkedIn Profile',
      'GitHub Profile',
      'Education Details',
      'Work Experience',
      'Skills Section',
      'Projects'
    ],
    missingFields: {},
    fieldDetails: {},
    strengths: [],
    improvements: [errorMessage],
    suggestions: [
      'Upload a valid resume file',
      'Ensure your resume is not empty',
      'Try a different file format (PDF recommended)'
    ]
  };
};

// Analyze extracted fields
const analyzeExtractedFields = (fields) => {
  return {
    hasName: !!fields.name,
    hasEmail: !!fields.email,
    hasPhone: !!fields.phone,
    hasAddress: !!fields.address,
    hasLinkedIn: !!fields.linkedin,
    hasGitHub: !!fields.github,
    hasEducation: !!fields.education,
    hasExperience: !!fields.workExperience,
    hasSkills: !!fields.skills,
    hasProjects: !!fields.projects
  };
};

// Calculate resume score based on actual field presence
const calculateResumeScore = (fieldAnalysis, wordCount, pageCount) => {
  let score = 0;

  // Essential fields (higher weight)
  if (fieldAnalysis.hasName) score += 10;
  if (fieldAnalysis.hasEmail) score += 10;
  if (fieldAnalysis.hasPhone) score += 10;
  if (fieldAnalysis.hasEducation) score += 20;
  if (fieldAnalysis.hasSkills) score += 15;

  // Important fields
  if (fieldAnalysis.hasExperience) score += 15;
  if (fieldAnalysis.hasProjects) score += 10;
  if (fieldAnalysis.hasAddress) score += 5;

  // Professional profiles (bonus points)
  if (fieldAnalysis.hasLinkedIn) score += 5;
  if (fieldAnalysis.hasGitHub) score += 5;

  // Content quality
  if (wordCount > 300) score += 5;
  if (wordCount > 500) score += 5;

  // Page length penalty
  if (pageCount > 2) score -= 10;

  return Math.max(0, Math.min(100, score));
};

// Get resume quality based on score
const getResumeQuality = (score) => {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 40) return 'average';
  return 'poor';
};

// Generate detailed missing fields report
const generateMissingFieldsReport = (fieldAnalysis) => {
  const missingSections = [];
  const missingFields = {};
  const fieldDetails = {};

  const fieldDefinitions = {
    name: { label: 'Name', importance: 'Critical', description: 'Your full name should be clearly visible at the top' },
    email: { label: 'Email Address', importance: 'Critical', description: 'Professional email address for contact' },
    phone: { label: 'Phone Number', importance: 'Critical', description: 'Mobile number for recruiters to reach you' },
    address: { label: 'Address', importance: 'Important', description: 'Current location for job matching' },
    linkedin: { label: 'LinkedIn Profile', importance: 'Recommended', description: 'Professional networking profile' },
    github: { label: 'GitHub Profile', importance: 'Recommended', description: 'Code repository for technical roles' },
    education: { label: 'Education Details', importance: 'Critical', description: 'Academic qualifications and institutions' },
    workExperience: { label: 'Work Experience', importance: 'Critical', description: 'Professional experience and internships' },
    skills: { label: 'Skills Section', importance: 'Critical', description: 'Technical and soft skills list' },
    projects: { label: 'Projects', importance: 'Important', description: 'Academic or personal projects' }
  };

  Object.keys(fieldAnalysis).forEach(key => {
    const hasField = fieldAnalysis[key];
    const fieldDef = fieldDefinitions[key.replace('has', '').toLowerCase()];

    if (!hasField && fieldDef) {
      missingSections.push(fieldDef.label);
      missingFields[key] = fieldDef;
      fieldDetails[key] = {
        ...fieldDef,
        status: 'missing',
        suggestion: getFieldSuggestion(key.replace('has', '').toLowerCase())
      };
    } else if (hasField && fieldDef) {
      fieldDetails[key] = {
        ...fieldDef,
        status: 'present',
        suggestion: 'Good! This field is included in your resume.'
      };
    }
  });

  return { missingSections, missingFields, fieldDetails };
};

// Get specific suggestion for each missing field
const getFieldSuggestion = (field) => {
  const suggestions = {
    name: 'Add your full name at the top of your resume in a larger font',
    email: 'Include a professional email address (preferably not a nickname)',
    phone: 'Add your mobile number with country code for international opportunities',
    address: 'Include your city, state, and pincode for location-based job matching',
    linkedin: 'Create and add your LinkedIn profile URL to showcase professional network',
    github: 'Add your GitHub profile link to display your coding projects and contributions',
    education: 'Detail your educational qualifications with institution names and graduation years',
    workExperience: 'List your work experience, internships, or relevant volunteer work with dates',
    skills: 'Create a dedicated section listing your technical and soft skills',
    projects: 'Add academic, personal, or open-source projects to demonstrate practical skills'
  };
  return suggestions[field] || 'This field should be included in your resume';
};

// Generate strengths based on present fields
const generateStrengths = (fieldAnalysis, wordCount) => {
  const strengths = [];

  if (fieldAnalysis.hasName) strengths.push('✓ Name clearly identified');
  if (fieldAnalysis.hasEmail) strengths.push('✓ Professional email provided');
  if (fieldAnalysis.hasPhone) strengths.push('✓ Contact number included');
  if (fieldAnalysis.hasAddress) strengths.push('✓ Location information present');
  if (fieldAnalysis.hasLinkedIn) strengths.push('✓ LinkedIn profile linked for professional networking');
  if (fieldAnalysis.hasGitHub) strengths.push('✓ GitHub profile showcases technical work');
  if (fieldAnalysis.hasEducation) strengths.push('✓ Educational background well documented');
  if (fieldAnalysis.hasExperience) strengths.push('✓ Work experience demonstrates professional growth');
  if (fieldAnalysis.hasSkills) strengths.push('✓ Skills section highlights capabilities');
  if (fieldAnalysis.hasProjects) strengths.push('✓ Projects show practical application of skills');
  if (wordCount > 500) strengths.push('✓ Comprehensive content with good detail');
  if (wordCount > 300) strengths.push('✓ Adequate content length');

  return strengths;
};

// Generate specific improvements
const generateImprovements = (fieldAnalysis, wordCount, pageCount) => {
  const improvements = [];

  if (!fieldAnalysis.hasName) improvements.push('❌ Missing: Add your full name at the top');
  if (!fieldAnalysis.hasEmail) improvements.push('❌ Missing: Include professional email address');
  if (!fieldAnalysis.hasPhone) improvements.push('❌ Missing: Add your phone number');
  if (!fieldAnalysis.hasAddress) improvements.push('⚠️ Recommended: Add your location for better job matching');
  if (!fieldAnalysis.hasLinkedIn) improvements.push('⚠️ Recommended: Add LinkedIn profile URL');
  if (!fieldAnalysis.hasGitHub) improvements.push('⚠️ Recommended: Add GitHub profile for technical roles');
  if (!fieldAnalysis.hasEducation) improvements.push('❌ Critical: Add your educational qualifications');
  if (!fieldAnalysis.hasExperience) improvements.push('❌ Critical: Include work experience or internships');
  if (!fieldAnalysis.hasSkills) improvements.push('❌ Critical: Add a dedicated skills section');
  if (!fieldAnalysis.hasProjects) improvements.push('⚠️ Important: Add projects to showcase practical skills');
  if (wordCount < 300) improvements.push('⚠️ Expand: Add more detail to reach at least 300 words');
  if (pageCount > 2) improvements.push('⚠️ Condense: Limit resume to 1-2 pages maximum');

  return improvements;
};

const generateRoleSpecificSuggestions = (targetRole, fieldAnalysis) => {
  const baseSuggestions = [
    'Tailor your resume for each job application',
    'Use action verbs to describe your achievements',
    'Quantify your accomplishments with numbers',
    'Include relevant keywords from job descriptions'
  ];

  const roleSpecificMap = {
    'Software Developer': [
      'Highlight programming languages and frameworks',
      'Include GitHub links to your projects',
      'Showcase your problem-solving abilities',
      'Mention any certifications or online courses',
      fieldAnalysis.hasGitHub ? '✓ GitHub profile found - great for developers!' : '⚠️ Add GitHub profile to showcase code'
    ],
    'Data Scientist': [
      'Emphasize statistical analysis skills',
      'Include machine learning projects',
      'Highlight data visualization experience',
      'Mention programming languages like Python/R',
      fieldAnalysis.hasGitHub ? '✓ GitHub profile found - excellent for data science projects!' : '⚠️ Add GitHub to showcase ML projects'
    ],
    'Web Developer': [
      'Showcase your portfolio of web projects',
      'Highlight front-end and back-end technologies',
      'Include responsive design experience',
      'Mention database management skills',
      fieldAnalysis.hasGitHub ? '✓ GitHub profile found - perfect for web development!' : '⚠️ Add GitHub to display web projects'
    ],
    'Product Manager': [
      'Highlight leadership and communication skills',
      'Include product launch experiences',
      'Emphasize analytical and strategic thinking',
      'Mention cross-functional collaboration',
      fieldAnalysis.hasLinkedIn ? '✓ LinkedIn profile found - essential for PM roles!' : '⚠️ Add LinkedIn to build professional network'
    ],
    'UI/UX Designer': [
      'Include your design portfolio link',
      'Highlight user research experience',
      'Showcase proficiency in design tools',
      'Mention user-centered design principles',
      fieldAnalysis.hasLinkedIn ? '✓ LinkedIn profile found - great for design networking!' : '⚠️ Add LinkedIn to showcase design work'
    ]
  };

  const roleSuggestions = roleSpecificMap[targetRole] || [
    'Highlight skills relevant to your target role',
    'Include relevant certifications or training',
    'Showcase transferable skills',
    'Demonstrate industry knowledge'
  ];

  return [...baseSuggestions, ...roleSuggestions];
};

const generateCareerPath = (targetRole, score) => {
  const careerPaths = {
    'Software Developer': {
      currentLevel: score >= 70 ? 'Junior Developer' : 'Entry-Level Developer',
      nextLevel: score >= 70 ? 'Mid-Level Developer' : 'Junior Developer',
      timeline: score >= 70 ? '1-2 years' : '6 months - 1 year',
      requiredSkills: score >= 70 ? 
        ['System Design', 'Team Leadership', 'Advanced Algorithms'] :
        ['Data Structures', 'Version Control', 'Testing']
    },
    'Data Scientist': {
      currentLevel: score >= 70 ? 'Junior Data Scientist' : 'Data Analyst',
      nextLevel: score >= 70 ? 'Data Scientist' : 'Junior Data Scientist',
      timeline: score >= 70 ? '2-3 years' : '1-2 years',
      requiredSkills: score >= 70 ?
        ['Deep Learning', 'Big Data Technologies', 'ML Engineering'] :
        ['Statistics', 'Python', 'SQL', 'Data Visualization']
    }
  };

  return careerPaths[targetRole] || {
    currentLevel: score >= 70 ? 'Junior Professional' : 'Entry-Level',
    nextLevel: score >= 70 ? 'Mid-Level Professional' : 'Junior Professional',
    timeline: score >= 70 ? '1-2 years' : '6 months - 1 year',
    requiredSkills: score >= 70 ?
      ['Advanced Technical Skills', 'Project Management', 'Communication'] :
      ['Fundamental Skills', 'Technical Tools', 'Teamwork']
  };
};

const generateSalaryExpectation = (targetRole, score) => {
  const salaryMap = {
    'Software Developer': {
      current: score >= 70 ? '₹6-8 LPA' : '₹3-5 LPA',
      potential: score >= 70 ? '₹15-20 LPA' : '₹8-12 LPA',
      timeline: score >= 70 ? '3-4 years' : '2-3 years'
    },
    'Data Scientist': {
      current: score >= 70 ? '₹8-12 LPA' : '₹4-6 LPA',
      potential: score >= 70 ? '₹20-30 LPA' : '₹10-15 LPA',
      timeline: score >= 70 ? '3-4 years' : '2-3 years'
    }
  };

  return salaryMap[targetRole] || {
    current: score >= 70 ? '₹5-7 LPA' : '₹2-4 LPA',
    potential: score >= 70 ? '₹12-18 LPA' : '₹6-10 LPA',
    timeline: score >= 70 ? '3-4 years' : '2-3 years'
  };
};

const identifySkillGaps = (targetRole, fieldAnalysis) => {
  const commonSkillGaps = [
    { skill: 'Communication Skills', importance: 'High' },
    { skill: 'Problem Solving', importance: 'High' },
    { skill: 'Teamwork', importance: 'Medium' }
  ];

  const roleSpecificGaps = {
    'Software Developer': [
      { skill: 'System Design', importance: 'High' },
      { skill: 'Cloud Computing', importance: 'High' },
      { skill: 'DevOps Practices', importance: 'Medium' },
      { skill: 'Version Control (Git)', importance: 'High', present: fieldAnalysis.hasGitHub }
    ],
    'Data Scientist': [
      { skill: 'Machine Learning', importance: 'High' },
      { skill: 'Statistical Analysis', importance: 'High' },
      { skill: 'Data Visualization', importance: 'Medium' },
      { skill: 'Python/R Programming', importance: 'High' }
    ],
    'Web Developer': [
      { skill: 'Frontend Frameworks', importance: 'High' },
      { skill: 'Backend Technologies', importance: 'High' },
      { skill: 'Database Management', importance: 'Medium' },
      { skill: 'Responsive Design', importance: 'High' }
    ],
    'Product Manager': [
      { skill: 'Product Strategy', importance: 'High' },
      { skill: 'Data Analysis', importance: 'High' },
      { skill: 'Stakeholder Management', importance: 'Medium' },
      { skill: 'Market Research', importance: 'Medium' }
    ],
    'UI/UX Designer': [
      { skill: 'User Research', importance: 'High' },
      { skill: 'Prototyping Tools', importance: 'High' },
      { skill: 'Design Systems', importance: 'Medium' },
      { skill: 'Usability Testing', importance: 'Medium' }
    ]
  };

  return roleSpecificGaps[targetRole] || commonSkillGaps;
};

const generateFormattingIssues = (fieldAnalysis, wordCount, pageCount) => {
  const issues = [];
  
  if (wordCount < 200) {
    issues.push('⚠️ Resume appears too brief - add more detail (minimum 200 words)');
  }
  if (wordCount < 300) {
    issues.push('⚠️ Resume content is limited - aim for at least 300 words');
  }
  if (pageCount > 2) {
    issues.push('⚠️ Resume is too long - consider condensing to 1-2 pages maximum');
  }
  if (!fieldAnalysis.hasName) {
    issues.push('❌ Missing name - add your full name at the top');
  }
  if (!fieldAnalysis.hasEmail && !fieldAnalysis.hasPhone) {
    issues.push('❌ No contact information - add email and/or phone number');
  }
  if (!fieldAnalysis.hasEducation) {
    issues.push('❌ Missing education section - add academic qualifications');
  }
  if (!fieldAnalysis.hasSkills) {
    issues.push('❌ No skills section - add technical and soft skills');
  }
  
  return issues;
};

// Upload and analyze resume
const uploadAndAnalyzeResume = async (req, res) => {
  try {
    const { targetRole = 'General' } = req.body;
    const userId = req.user?.id || 'anonymous';

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Analyze the resume
    const analysisResult = await analyzeResumeContent(req.file.path, targetRole);

    // Save analysis to database
    const resumeAnalysis = new ResumeAnalysis({
      userId,
      targetRole,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      ...analysisResult
    });

    await resumeAnalysis.save();

    // Clean up uploaded file
    try {
      fs.unlinkSync(req.file.path);
    } catch (error) {
      console.error('Error cleaning up file:', error);
    }

    res.status(200).json({
      success: true,
      message: analysisResult.analysisStatus === 'empty_file' ? 
        'Resume uploaded but appears to be empty' : 
        'Resume analyzed successfully',
      data: {
        analysisId: resumeAnalysis._id,
        fileName: req.file.originalname,
        ...analysisResult
      }
    });

  } catch (error) {
    console.error('Resume upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Error cleaning up file:', cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error processing resume',
      error: error.message
    });
  }
};

// Get user's resume analysis history
const getResumeHistory = async (req, res) => {
  try {
    const userId = req.user?.id || 'anonymous';
    
    const analyses = await ResumeAnalysis.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('-__v');

    res.status(200).json({
      success: true,
      data: analyses
    });

  } catch (error) {
    console.error('Error fetching resume history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching resume history',
      error: error.message
    });
  }
};

// Get specific analysis by ID
const getAnalysisById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || 'anonymous';

    const analysis = await ResumeAnalysis.findOne({ _id: id, userId });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    res.status(200).json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('Error fetching analysis:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching analysis',
      error: error.message
    });
  }
};

export {
  upload,
  uploadAndAnalyzeResume,
  getResumeHistory,
  getAnalysisById,
  analyzeResumeContent
};