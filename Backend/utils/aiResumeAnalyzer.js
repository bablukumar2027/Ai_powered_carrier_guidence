import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import LocalAIAnalyzer from './localAIAnalyzer.js';

class AIResumeAnalyzer {
  constructor() {
    // Initialize Google Gemini
    this.genAI = process.env.GEMINI_API_KEY ? 
      new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
    
    // Initialize OpenAI
    this.openai = process.env.OPENAI_API_KEY ? 
      new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
    
    // Initialize Local AI
    this.localAI = LocalAIAnalyzer;
  }

  // Main AI analysis function
  async analyzeResume(resumeText, targetRole = 'General') {
    try {
      console.log('Starting AI resume analysis...');
      
      // Try different AI models in order of preference
      let analysis = null;
      
      if (this.openai) {
        try {
          analysis = await this.analyzeWithOpenAI(resumeText, targetRole);
          console.log('✅ OpenAI analysis completed');
          return this.parseAIResponse(analysis);
        } catch (error) {
          console.log('❌ OpenAI failed, trying Gemini:', error.message);
        }
      }
      
      if (!analysis && this.genAI) {
        try {
          analysis = await this.analyzeWithGemini(resumeText, targetRole);
          console.log('✅ Gemini analysis completed');
          return this.parseAIResponse(analysis);
        } catch (error) {
          console.log('❌ Gemini failed, trying Local AI:', error.message);
        }
      }
      
      if (!analysis && this.localAI.isAvailable) {
        try {
          analysis = await this.localAI.analyzeWithOllama(resumeText, targetRole);
          console.log('✅ Local AI analysis completed');
          return this.parseAIResponse(analysis);
        } catch (error) {
          console.log('❌ Local AI failed:', error.message);
        }
      }
      
      throw new Error('All AI models failed to analyze resume');
      
    } catch (error) {
      console.error('AI Resume Analysis Error:', error);
      throw error;
    }
  }

  // OpenAI GPT-4 Analysis (Most accurate)
  async analyzeWithOpenAI(resumeText, targetRole) {
    const prompt = this.createDetailedPrompt(resumeText, targetRole);
    
    const response = await this.openai.chat.completions.create({
      model: "gpt-4-turbo-preview", // Best model for analysis
      messages: [
        {
          role: "system",
          content: `You are an expert HR professional and resume analyst with 15+ years of experience in recruiting for top tech companies. You have analyzed over 50,000 resumes and have deep knowledge of what makes a resume effective.

Your task is to provide a comprehensive, detailed, and accurate resume analysis. Be thorough but fair in your assessment. Focus on actionable insights that will help the candidate improve their resume.

Key requirements:
1. Be extremely accurate in identifying information
2. Provide specific, actionable feedback
3. Consider the target role when evaluating
4. Give constructive suggestions for improvement
5. Score fairly based on resume quality and relevance`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3 // Lower temperature for more consistent results
    });

    return response.choices[0].message.content;
  }

  // Google Gemini Analysis
  async analyzeWithGemini(resumeText, targetRole) {
    const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const prompt = this.createDetailedPrompt(resumeText, targetRole);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  }

  // Create comprehensive prompt for AI analysis
  createDetailedPrompt(resumeText, targetRole) {
    return `Please analyze this resume for the target role: "${targetRole}"

RESUME TEXT:
"""
${resumeText}
"""

Please provide a comprehensive analysis in the following JSON format:

{
  "analysisStatus": "completed",
  "resumeQuality": "excellent|good|average|poor",
  "overallScore": 0-100,
  "contentAnalysis": {
    "hasName": true/false,
    "hasEmail": true/false,
    "hasPhone": true/false,
    "hasAddress": true/false,
    "hasLinkedIn": true/false,
    "hasGitHub": true/false,
    "hasEducation": true/false,
    "hasExperience": true/false,
    "hasSkills": true/false,
    "hasProjects": true/false,
    "wordCount": number,
    "pageCount": 1,
    "extractedFields": {
      "name": "extracted name or null",
      "email": "extracted email or null",
      "phone": "extracted phone or null",
      "address": "extracted address or null",
      "linkedin": "extracted LinkedIn or null",
      "github": "extracted GitHub or null",
      "education": "extracted education details or null",
      "workExperience": "extracted work experience or null",
      "skills": "extracted skills or null",
      "projects": "extracted projects or null"
    }
  },
  "missingSections": ["list of missing sections"],
  "missingFields": {},
  "fieldDetails": {},
  "strengths": ["list of specific strengths with ✓ prefix"],
  "improvements": ["list of specific improvements needed"],
  "suggestions": ["role-specific suggestions for improvement"],
  "careerPath": {
    "currentLevel": "current career level",
    "nextLevel": "next career level",
    "timeline": "time to advance",
    "requiredSkills": ["skills needed for advancement"]
  },
  "salaryExpectation": {
    "current": "current salary range",
    "potential": "potential salary range",
    "timeline": "time to reach potential"
  },
  "skillGaps": [
    {"skill": "skill name", "importance": "High|Medium|Low"}
  ],
  "formattingIssues": ["list of formatting issues"],
  "atsCompatibility": {
    "score": 0-100,
    "issues": ["ATS compatibility issues"],
    "recommendations": ["ATS optimization tips"]
  }
}

ANALYSIS INSTRUCTIONS:
1. Carefully extract ALL information from the resume
2. Be accurate in identifying what's present vs missing
3. Score based on resume quality, completeness, and relevance to target role
4. Provide specific, actionable feedback
5. Consider industry standards and best practices
6. Focus on helping the candidate improve their resume

Please ensure your response is valid JSON format.`;
  }

  // Parse AI response and ensure it's valid
  parseAIResponse(responseText) {
    try {
      // Try to extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }
      
      let analysis = JSON.parse(jsonMatch[0]);
      
      // Ensure all required fields are present
      analysis = this.ensureCompleteAnalysis(analysis);
      
      return analysis;
      
    } catch (error) {
      console.error('Error parsing AI response:', error);
      console.log('Raw response:', responseText);
      
      // Return a basic analysis if parsing fails
      return this.createFallbackAnalysis(responseText);
    }
  }

  // Ensure analysis has all required fields
  ensureCompleteAnalysis(analysis) {
    const defaults = {
      analysisStatus: 'completed',
      resumeQuality: 'average',
      overallScore: 50,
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
        pageCount: 1,
        extractedFields: {}
      },
      missingSections: [],
      missingFields: {},
      fieldDetails: {},
      strengths: [],
      improvements: [],
      suggestions: [],
      careerPath: {
        currentLevel: 'Entry-Level',
        nextLevel: 'Junior Professional',
        timeline: '6-12 months',
        requiredSkills: []
      },
      salaryExpectation: {
        current: '₹2-4 LPA',
        potential: '₹6-10 LPA',
        timeline: '2-3 years'
      },
      skillGaps: [],
      formattingIssues: [],
      atsCompatibility: {
        score: 70,
        issues: [],
        recommendations: []
      }
    };

    // Merge with defaults
    return { ...defaults, ...analysis };
  }

  // Create fallback analysis if AI fails
  createFallbackAnalysis(responseText) {
    return {
      analysisStatus: 'completed',
      resumeQuality: 'average',
      overallScore: 50,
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
        wordCount: responseText.length,
        pageCount: 1,
        extractedFields: {}
      },
      missingSections: ['Complete analysis unavailable'],
      missingFields: {},
      fieldDetails: {},
      strengths: ['✓ Resume uploaded successfully'],
      improvements: ['⚠️ AI analysis temporarily unavailable'],
      suggestions: ['Please try again in a few moments'],
      careerPath: {
        currentLevel: 'Entry-Level',
        nextLevel: 'Junior Professional',
        timeline: '6-12 months',
        requiredSkills: []
      },
      salaryExpectation: {
        current: '₹2-4 LPA',
        potential: '₹6-10 LPA',
        timeline: '2-3 years'
      },
      skillGaps: [],
      formattingIssues: ['Resume formatting could not be analyzed'],
      atsCompatibility: {
        score: 70,
        issues: ['ATS analysis temporarily unavailable'],
        recommendations: ['Ensure your resume is in a standard format']
      }
    };
  }

  // Check if AI is available
  isAIAvailable() {
    return !!(this.openai || this.genAI || this.localAI.isAvailable);
  }

  // Get available AI models
  getAvailableModels() {
    const models = [];
    if (this.openai) models.push('OpenAI GPT-4');
    if (this.genAI) models.push('Google Gemini');
    if (this.localAI.isAvailable) models.push('Local Ollama');
    return models;
  }
}

export default new AIResumeAnalyzer();