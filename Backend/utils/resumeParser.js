import fs from 'fs';
import mammoth from 'mammoth';

class ResumeParser {
  // Extract text from PDF file
  async extractFromPDF(filePath) {
    try {
      // Create the missing test directory and file to fix pdf-parse initialization
      const testDir = 'test/data';
      const testFile = 'test/data/05-versions-space.pdf';
      
      if (!fs.existsSync(testDir)) {
        fs.mkdirSync(testDir, { recursive: true });
      }
      
      if (!fs.existsSync(testFile)) {
        // Create a minimal valid PDF file
        const minimalPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Hello World) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000204 00000 n\ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n299\n%%EOF');
        fs.writeFileSync(testFile, minimalPdf);
      }
      
      // Now import and use pdf-parse
      const { default: pdf } = await import('pdf-parse');
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      
      return {
        text: data.text,
        pageCount: data.numpages,
        info: data.info,
        success: true
      };
      
    } catch (error) {
      console.error('PDF parsing error:', error);
      return {
        text: '',
        success: false,
        error: 'Failed to parse PDF file. Please try uploading a DOCX file instead.'
      };
    }
  }

  // Extract text from Word document
  async extractFromWord(filePath) {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      return {
        text: result.value,
        success: true,
        warnings: result.messages
      };
    } catch (error) {
      console.error('Word parsing error:', error);
      return {
        text: '',
        success: false,
        error: 'Failed to parse Word document'
      };
    }
  }

  // Main extraction function
  async extractText(filePath, fileType) {
    if (!fs.existsSync(filePath)) {
      return {
        text: '',
        success: false,
        error: 'File does not exist'
      };
    }

    // Check file size
    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
      return {
        text: '',
        success: false,
        error: 'File is empty'
      };
    }

    try {
      let result;
      
      if (fileType === 'application/pdf') {
        result = await this.extractFromPDF(filePath);
      } else if (fileType.includes('word')) {
        result = await this.extractFromWord(filePath);
      } else {
        return {
          text: '',
          success: false,
          error: 'Unsupported file type'
        };
      }

      // Clean and validate extracted text
      if (result.success) {
        result.text = this.cleanText(result.text);
        
        // Validate that we got meaningful content
        if (result.text.trim().length < 50) {
          return {
            text: result.text,
            success: false,
            error: 'Extracted text is too short - file may be empty or corrupted'
          };
        }
      }

      return result;
    } catch (error) {
      console.error('Text extraction error:', error);
      return {
        text: '',
        success: false,
        error: 'Failed to extract text from file'
      };
    }
  }

  // Clean extracted text
  cleanText(text) {
    if (!text) return '';
    
    return text
      // Fix common PDF extraction issues first
      .replace(/\f/g, '\n') // Form feed to newline
      .replace(/[\u2018\u2019]/g, "'") // Smart quotes
      .replace(/[\u201C\u201D]/g, '"') // Smart double quotes
      // Remove excessive whitespace but preserve line breaks for structure
      .replace(/[ \t]+/g, ' ') // Multiple spaces/tabs to single space
      .replace(/\n\s*\n/g, '\n') // Multiple empty lines to single
      .replace(/^\s+|\s+$/gm, '') // Trim each line
      // Remove control characters but keep newlines
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .trim();
  }

  // Extract specific fields from resume text
  extractResumeFields(text) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    const extractedFields = {
      name: this.extractName(lines),
      email: this.extractEmail(text),
      phone: this.extractPhone(text),
      address: this.extractAddress(text),
      linkedin: this.extractLinkedIn(text),
      github: this.extractGitHub(text),
      education: this.extractEducation(text),
      workExperience: this.extractWorkExperience(text),
      skills: this.extractSkills(text),
      projects: this.extractProjects(text)
    };

    // Debug logging to help identify issues
    console.log('Resume Field Extraction Results:');
    console.log('Name found:', !!extractedFields.name, extractedFields.name);
    console.log('Email found:', !!extractedFields.email, extractedFields.email);
    console.log('Phone found:', !!extractedFields.phone, extractedFields.phone);
    console.log('Education found:', !!extractedFields.education);
    console.log('Experience found:', !!extractedFields.workExperience);
    console.log('Skills found:', !!extractedFields.skills);
    console.log('Total lines processed:', lines.length);
    console.log('First 5 lines:', lines.slice(0, 5));

    return extractedFields;
  }

  // Extract candidate name (usually first line with proper format)
  extractName(lines) {
    if (lines.length === 0) return null;
    
    // Check first few lines for name patterns
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i].trim();
      
      // Skip if it's an email, phone, or common header
      if (this.extractEmail(line) || this.extractPhone(line) || 
          line.toLowerCase().includes('resume') || line.toLowerCase().includes('curriculum vitae') ||
          line.toLowerCase().includes('cv') || line.toLowerCase().includes('objective')) {
        continue;
      }
      
      // Skip very short or very long lines
      if (line.length < 3 || line.length > 60) continue;
      
      // Skip lines with numbers, special characters (except hyphens and apostrophes)
      if (/\d/.test(line) || /[!@#$%^&*()_+=\[\]{}|\\:";'<>?,./]/.test(line)) continue;
      
      // More flexible name patterns
      const namePatterns = [
        /^[A-Z][a-z]+(?:\s[A-Z][a-z]+){1,3}$/, // Standard: John Doe Smith
        /^[A-Z][a-z]+(?:\s[A-Z][a-z]+){0,2}$/, // Short: John Doe
        /^[A-Z][a-z]+(?:\s[A-Z]\.?\s?[A-Z][a-z]+)?$/, // With initial: John A. Doe
        /^[A-Z][a-z]+(?:[-'][A-Z][a-z]+)*(?:\s[A-Z][a-z]+(?:[-'][A-Z][a-z]+)*){1,3}$/ // With hyphens/apostrophes
      ];
      
      for (const pattern of namePatterns) {
        if (pattern.test(line)) {
          return line;
        }
      }
      
      // Fallback: Look for lines with mostly capitalized words
      const words = line.split(/\s+/);
      if (words.length >= 2 && words.length <= 4) {
        const capitalizedWords = words.filter(word => 
          word.length > 1 && /^[A-Z][a-z]+$/.test(word)
        );
        if (capitalizedWords.length >= words.length - 1) {
          return line;
        }
      }
    }
    
    return null;
  }

  // Extract email address
  extractEmail(text) {
    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const matches = text.match(emailPattern);
    return matches ? matches[0] : null;
  }

  // Extract phone number
  extractPhone(text) {
    const phonePatterns = [
      /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, // US format
      /\b\+91[-.\s]?\d{5}[-.\s]?\d{5}\b/g, // India format
      /\b\d{10}\b/g // Simple 10-digit
    ];
    
    for (const pattern of phonePatterns) {
      const matches = text.match(pattern);
      if (matches) return matches[0];
    }
    return null;
  }

  // Extract address
  extractAddress(text) {
    const addressPatterns = [
      /\d+\s+[^,\n]+,\s*[^,\n]+,\s*[A-Z]{2}\s*\d{5,6}/gi, // US address format
      /\d+\s+[^,\n]+,\s*[^,\n]+,\s*[^,\n]+,\s*\d{6}/gi, // Indian address format
      /[^,\n]+,\s*[^,\n]+,\s*[A-Z]{2}\s*\d{5,6}/gi // Without street number
    ];
    
    for (const pattern of addressPatterns) {
      const matches = text.match(pattern);
      if (matches) return matches[0];
    }
    return null;
  }

  // Extract LinkedIn profile
  extractLinkedIn(text) {
    const linkedinPatterns = [
      /linkedin\.com\/in\/[\w-]+/gi,
      /linkedin\.com\/profile\/view\?id=\d+/gi
    ];
    
    for (const pattern of linkedinPatterns) {
      const matches = text.match(pattern);
      if (matches) return 'https://' + matches[0].replace(/^https?:\/\//, '');
    }
    return null;
  }

  // Extract GitHub profile
  extractGitHub(text) {
    const githubPatterns = [
      /github\.com\/[\w-]+/gi,
      /github\.com\/[\w-]+\/[\w-]+/gi
    ];
    
    for (const pattern of githubPatterns) {
      const matches = text.match(pattern);
      if (matches) return 'https://' + matches[0].replace(/^https?:\/\//, '');
    }
    return null;
  }

  // Extract education information
  extractEducation(text) {
    const educationKeywords = [
      'education', 'academic', 'university', 'college', 'institute', 'school',
      'bachelor', 'master', 'phd', 'degree', 'b.tech', 'm.tech', 'b.e', 'm.e',
      'b.sc', 'm.sc', 'b.com', 'm.com', 'b.a', 'm.a', 'bca', 'mca', 'diploma',
      'graduation', 'post graduation', 'undergraduate', 'postgraduate', 'qualification',
      '10th', '12th', 'ssc', 'hsc', 'intermediate', 'higher secondary'
    ];
    
    const lines = text.split('\n');
    const educationSection = [];
    let inEducationSection = false;
    let educationLinesFound = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase().trim();
      const originalLine = lines[i];
      
      // Check if we're entering education section
      if (educationKeywords.some(keyword => line.includes(keyword))) {
        inEducationSection = true;
        // Add the header line if it contains education info
        if (line.length > 5) {
          educationSection.push(originalLine);
          educationLinesFound++;
        }
        continue;
      }
      
      // Check if we're leaving education section
      if (inEducationSection && 
          (line.includes('experience') || line.includes('work') || line.includes('project') || 
           line.includes('skill') || line.includes('achievement') || line.includes('certification') ||
           line.includes('objective') || line.includes('summary') || line.includes('profile'))) {
        break;
      }
      
      // Add lines while in education section
      if (inEducationSection) {
        // Skip empty lines or very short lines
        if (originalLine.trim().length < 3) continue;
        
        // Skip lines that are clearly section headers for other sections
        if (line.includes('experience') || line.includes('work') || line.includes('project') || 
            line.includes('skill') || line.includes('achievement') || line.includes('certification') ||
            line.includes('objective') || line.includes('summary') || line.includes('profile')) {
          break;
        }
        
        educationSection.push(originalLine);
        educationLinesFound++;
        
        // Limit education section to reasonable length
        if (educationLinesFound > 15) break;
      }
    }
    
    // If no education section found, try to find education-related lines anywhere in text
    if (educationSection.length === 0) {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].toLowerCase();
        const originalLine = lines[i];
        
        // Look for lines containing education keywords
        if (educationKeywords.some(keyword => line.includes(keyword)) && 
            originalLine.trim().length > 10) {
          educationSection.push(originalLine);
          
          // Add a few more lines that might be related
          for (let j = i + 1; j < Math.min(i + 3, lines.length); j++) {
            if (lines[j].trim().length > 5) {
              educationSection.push(lines[j]);
            }
          }
          break;
        }
      }
    }
    
    // If still no education found, try broader search
    if (educationSection.length === 0) {
      const broaderEducationKeywords = [
        'university', 'college', 'institute', 'school', 'academy',
        'bachelor', 'master', 'phd', 'degree', 'graduation', 'diploma',
        'b.tech', 'm.tech', 'b.e', 'm.e', 'b.sc', 'm.sc', 'b.com', 'm.com',
        'bca', 'mca', 'b.a', 'm.a', '10th', '12th', 'ssc', 'hsc'
      ];
      
      const lines = text.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].toLowerCase();
        const originalLine = lines[i];
        
        if (broaderEducationKeywords.some(keyword => line.includes(keyword)) && 
            originalLine.trim().length > 15) {
          educationSection.push(originalLine);
          // Add context lines
          for (let j = Math.max(0, i - 1); j <= Math.min(lines.length - 1, i + 2); j++) {
            if (j !== i && lines[j].trim().length > 5) {
              educationSection.push(lines[j]);
            }
          }
          break;
        }
      }
    }
    
    return educationSection.length > 0 ? educationSection.join('\n') : null;
  }

  // Extract work experience
  extractWorkExperience(text) {
    const experienceKeywords = [
      'experience', 'work', 'employment', 'job', 'career', 'professional',
      'internship', 'trainee', 'fresher', 'junior', 'senior', 'lead'
    ];
    
    const lines = text.split('\n');
    const experienceSection = [];
    let inExperienceSection = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase().trim();
      
      // Check if we're entering experience section
      if (experienceKeywords.some(keyword => line.includes(keyword)) && 
          (line.includes('experience') || line.includes('work') || line.includes('employment'))) {
        inExperienceSection = true;
        continue;
      }
      
      // Check if we're leaving experience section
      if (inExperienceSection && 
          (line.includes('education') || line.includes('project') || line.includes('skill') || 
           line.includes('achievement') || line.includes('certification'))) {
        break;
      }
      
      if (inExperienceSection && line.length > 10) {
        experienceSection.push(lines[i]);
      }
    }
    
    return experienceSection.length > 0 ? experienceSection.join('\n') : null;
  }

  // Extract skills
  extractSkills(text) {
    const skillKeywords = [
      'skills', 'technical skills', 'programming', 'languages', 'tools',
      'technologies', 'frameworks', 'libraries', 'software', 'expertise',
      'technical', 'core skills', 'key skills', 'proficient', 'knowledge'
    ];
    
    const lines = text.split('\n');
    const skillsSection = [];
    let inSkillsSection = false;
    let skillsLinesFound = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase().trim();
      const originalLine = lines[i];
      
      // Check if we're entering skills section
      if (skillKeywords.some(keyword => line.includes(keyword))) {
        inSkillsSection = true;
        // Add the header line if it contains skills info
        if (line.length > 5) {
          skillsSection.push(originalLine);
          skillsLinesFound++;
        }
        continue;
      }
      
      // Check if we're leaving skills section
      if (inSkillsSection && 
          (line.includes('experience') || line.includes('education') || line.includes('project') || 
           line.includes('achievement') || line.includes('certification') || line.includes('interest') ||
           line.includes('hobbies') || line.includes('objective') || line.includes('summary'))) {
        break;
      }
      
      // Add lines while in skills section
      if (inSkillsSection) {
        // Skip empty lines or very short lines
        if (originalLine.trim().length < 3) continue;
        
        skillsSection.push(originalLine);
        skillsLinesFound++;
        
        // Limit skills section to reasonable length
        if (skillsLinesFound > 10) break;
      }
    }
    
    // If no skills section found, try to find skill-related lines anywhere in text
    if (skillsSection.length === 0) {
      // Look for common programming languages and technologies
      const commonSkills = [
        'javascript', 'python', 'java', 'c++', 'react', 'node.js', 'html', 'css',
        'sql', 'mongodb', 'mysql', 'aws', 'docker', 'git', 'linux', 'windows',
        'microsoft office', 'excel', 'powerpoint', 'word', 'communication', 'leadership'
      ];
      
      const foundSkills = [];
      const lowerText = text.toLowerCase();
      
      commonSkills.forEach(skill => {
        if (lowerText.includes(skill)) {
          foundSkills.push(skill);
        }
      });
      
      if (foundSkills.length > 0) {
        return 'Skills found: ' + foundSkills.join(', ');
      }
    }
    
    return skillsSection.length > 0 ? skillsSection.join('\n') : null;
  }

  // Extract projects
  extractProjects(text) {
    const projectKeywords = [
      'projects', 'project', 'academic projects', 'personal projects',
      'portfolio', 'work', 'development', 'design', 'implementation'
    ];
    
    const lines = text.split('\n');
    const projectsSection = [];
    let inProjectsSection = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase().trim();
      
      // Check if we're entering projects section
      if (projectKeywords.some(keyword => line.includes(keyword)) && 
          (line.includes('project') || line.includes('portfolio'))) {
        inProjectsSection = true;
        continue;
      }
      
      // Check if we're leaving projects section
      if (inProjectsSection && 
          (line.includes('experience') || line.includes('education') || line.includes('skill') || 
           line.includes('achievement') || line.includes('certification') || line.includes('interest'))) {
        break;
      }
      
      if (inProjectsSection && line.length > 10) {
        projectsSection.push(lines[i]);
      }
    }
    
    return projectsSection.length > 0 ? projectsSection.join('\n') : null;
  }

  // Get file type from file path or MIME type
  getFileType(filePath, mimeType) {
    if (mimeType) {
      return mimeType;
    }
    
    const ext = filePath.toLowerCase().split('.').pop();
    const typeMap = {
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    
    return typeMap[ext] || null;
  }
}

export default new ResumeParser();