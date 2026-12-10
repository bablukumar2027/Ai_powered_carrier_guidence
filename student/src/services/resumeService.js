class ResumeService {
  constructor() {
    this.sampleResumes = [
      {
        id: 1,
        title: 'Software Developer Resume',
        category: 'Engineering',
        description: 'Professional resume template for software developers',
        content: this.getSoftwareDeveloperTemplate()
      },
      {
        id: 2,
        title: 'Data Scientist Resume',
        category: 'Data Science',
        description: 'Modern resume template for data science roles',
        content: this.getDataScientistTemplate()
      },
      {
        id: 3,
        title: 'UI/UX Designer Resume',
        category: 'Design',
        description: 'Creative resume template for UI/UX designers',
        content: this.getUIUXDesignerTemplate()
      },
      {
        id: 4,
        title: 'Marketing Resume',
        category: 'Marketing',
        description: 'Professional resume template for marketing roles',
        content: this.getMarketingTemplate()
      },
      {
        id: 5,
        title: 'Business Analyst Resume',
        category: 'Business',
        description: 'Corporate resume template for business analysts',
        content: this.getBusinessAnalystTemplate()
      },
      {
        id: 6,
        title: 'Internship Resume',
        category: 'Student',
        description: 'Entry-level resume template for internships',
        content: this.getInternshipTemplate()
      }
    ];
  }

  getSoftwareDeveloperTemplate() {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .name { font-size: 28px; font-weight: bold; margin: 0; }
          .contact { color: #666; margin: 5px 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
          .job { margin: 10px 0; }
          .job-title { font-weight: bold; }
          .company { font-style: italic; color: #555; }
          .skills { display: flex; flex-wrap: wrap; gap: 10px; }
          .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="name">JOHN DOE</h1>
          <p class="contact">📧 john.doe@email.com | 📱 +91 98765 43210 | 💼 linkedin.com/in/johndoe</p>
        </div>
        
        <div class="section">
          <div class="section-title">PROFESSIONAL SUMMARY</div>
          <p>Passionate Software Developer with 3+ years of experience in building scalable web applications. Proficient in JavaScript, React, Node.js, and cloud technologies.</p>
        </div>
        
        <div class="section">
          <div class="section-title">TECHNICAL SKILLS</div>
          <div class="skills">
            <span class="skill">JavaScript</span>
            <span class="skill">React</span>
            <span class="skill">Node.js</span>
            <span class="skill">Python</span>
            <span class="skill">AWS</span>
            <span class="skill">MongoDB</span>
            <span class="skill">Git</span>
            <span class="skill">Docker</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">WORK EXPERIENCE</div>
          <div class="job">
            <div class="job-title">Senior Software Developer</div>
            <div class="company">Tech Solutions Inc. | 2021 - Present</div>
            <ul>
              <li>Developed and maintained web applications using React and Node.js</li>
              <li>Improved application performance by 40% through optimization</li>
              <li>Led a team of 3 developers on key projects</li>
            </ul>
          </div>
          <div class="job">
            <div class="job-title">Junior Software Developer</div>
            <div class="company">StartUp Hub | 2019 - 2021</div>
            <ul>
              <li>Built RESTful APIs for mobile applications</li>
              <li>Implemented responsive UI designs</li>
              <li>Collaborated with cross-functional teams</li>
            </ul>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">EDUCATION</div>
          <div class="job">
            <div class="job-title">Bachelor of Technology in Computer Science</div>
            <div class="company">IIT Delhi | 2015 - 2019</div>
            <p>CGPA: 8.5/10</p>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">PROJECTS</div>
          <div class="job">
            <div class="job-title">E-commerce Platform</div>
            <p>Full-stack web application with React, Node.js, and MongoDB</p>
          </div>
          <div class="job">
            <div class="job-title">Task Management App</div>
            <p>Mobile app built with React Native and Firebase</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getDataScientistTemplate() {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .name { font-size: 28px; font-weight: bold; margin: 0; }
          .contact { color: #666; margin: 5px 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
          .job { margin: 10px 0; }
          .job-title { font-weight: bold; }
          .company { font-style: italic; color: #555; }
          .skills { display: flex; flex-wrap: wrap; gap: 10px; }
          .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="name">JANE SMITH</h1>
          <p class="contact">📧 jane.smith@email.com | 📱 +91 98765 43210 | 💼 linkedin.com/in/janesmith</p>
        </div>
        
        <div class="section">
          <div class="section-title">PROFESSIONAL SUMMARY</div>
          <p>Data Scientist with 4+ years of experience in machine learning, statistical analysis, and data visualization. Expertise in Python, R, and deep learning frameworks.</p>
        </div>
        
        <div class="section">
          <div class="section-title">TECHNICAL SKILLS</div>
          <div class="skills">
            <span class="skill">Python</span>
            <span class="skill">R</span>
            <span class="skill">TensorFlow</span>
            <span class="skill">PyTorch</span>
            <span class="skill">SQL</span>
            <span class="skill">Tableau</span>
            <span class="skill">Pandas</span>
            <span class="skill">NumPy</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">WORK EXPERIENCE</div>
          <div class="job">
            <div class="job-title">Senior Data Scientist</div>
            <div class="company">Data Analytics Corp | 2020 - Present</div>
            <ul>
              <li>Developed predictive models with 95% accuracy</li>
              <li>Led data visualization projects for executive reporting</li>
              <li>Mentored junior data scientists</li>
            </ul>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">EDUCATION</div>
          <div class="job">
            <div class="job-title">Master of Science in Data Science</div>
            <div class="company">IIT Bombay | 2018 - 2020</div>
            <p>CGPA: 9.0/10</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getUIUXDesignerTemplate() {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .name { font-size: 28px; font-weight: bold; margin: 0; }
          .contact { color: #666; margin: 5px 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
          .job { margin: 10px 0; }
          .job-title { font-weight: bold; }
          .company { font-style: italic; color: #555; }
          .skills { display: flex; flex-wrap: wrap; gap: 10px; }
          .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="name">ALEX JOHNSON</h1>
          <p class="contact">📧 alex.johnson@email.com | 📱 +91 98765 43210 | 💼 behance.net/alexjohnson</p>
        </div>
        
        <div class="section">
          <div class="section-title">PROFESSIONAL SUMMARY</div>
          <p>Creative UI/UX Designer with 5+ years of experience in user-centered design. Proficient in Figma, Adobe XD, and design thinking methodologies.</p>
        </div>
        
        <div class="section">
          <div class="section-title">DESIGN SKILLS</div>
          <div class="skills">
            <span class="skill">Figma</span>
            <span class="skill">Adobe XD</span>
            <span class="skill">Sketch</span>
            <span class="skill">Photoshop</span>
            <span class="skill">Illustrator</span>
            <span class="skill">Prototyping</span>
            <span class="skill">User Research</span>
            <span class="skill">Wireframing</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">WORK EXPERIENCE</div>
          <div class="job">
            <div class="job-title">Senior UI/UX Designer</div>
            <div class="company">Design Studio Pro | 2019 - Present</div>
            <ul>
              <li>Designed user interfaces for 20+ mobile and web applications</li>
              <li>Conducted user research and usability testing</li>
              <li>Collaborated with development teams to implement designs</li>
            </ul>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getMarketingTemplate() {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .name { font-size: 28px; font-weight: bold; margin: 0; }
          .contact { color: #666; margin: 5px 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
          .job { margin: 10px 0; }
          .job-title { font-weight: bold; }
          .company { font-style: italic; color: #555; }
          .skills { display: flex; flex-wrap: wrap; gap: 10px; }
          .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="name">SARAH WILSON</h1>
          <p class="contact">📧 sarah.wilson@email.com | 📱 +91 98765 43210 | 💼 linkedin.com/in/sarahwilson</p>
        </div>
        
        <div class="section">
          <div class="section-title">PROFESSIONAL SUMMARY</div>
          <p>Results-driven Marketing Manager with 6+ years of experience in digital marketing, brand management, and campaign strategy.</p>
        </div>
        
        <div class="section">
          <div class="section-title">MARKETING SKILLS</div>
          <div class="skills">
            <span class="skill">Digital Marketing</span>
            <span class="skill">SEO/SEM</span>
            <span class="skill">Content Marketing</span>
            <span class="skill">Social Media</span>
            <span class="skill">Google Analytics</span>
            <span class="skill">Email Marketing</span>
            <span class="skill">Brand Strategy</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">WORK EXPERIENCE</div>
          <div class="job">
            <div class="job-title">Marketing Manager</div>
            <div class="company">Global Brands Inc | 2018 - Present</div>
            <ul>
              <li>Led marketing campaigns that increased sales by 45%</li>
              <li>Managed social media presence across 5 platforms</li>
              <li>Developed content strategy with 2M+ monthly views</li>
            </ul>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getBusinessAnalystTemplate() {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .name { font-size: 28px; font-weight: bold; margin: 0; }
          .contact { color: #666; margin: 5px 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
          .job { margin: 10px 0; }
          .job-title { font-weight: bold; }
          .company { font-style: italic; color: #555; }
          .skills { display: flex; flex-wrap: wrap; gap: 10px; }
          .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="name">MICHAEL BROWN</h1>
          <p class="contact">📧 michael.brown@email.com | 📱 +91 98765 43210 | 💼 linkedin.com/in/michaelbrown</p>
        </div>
        
        <div class="section">
          <div class="section-title">PROFESSIONAL SUMMARY</div>
          <p>Detail-oriented Business Analyst with 5+ years of experience in requirements analysis, process improvement, and stakeholder management.</p>
        </div>
        
        <div class="section">
          <div class="section-title">ANALYTICAL SKILLS</div>
          <div class="skills">
            <span class="skill">Requirements Analysis</span>
            <span class="skill">Process Mapping</span>
            <span class="skill">Data Analysis</span>
            <span class="skill">SQL</span>
            <span class="skill">Excel</span>
            <span class="skill">Tableau</span>
            <span class="skill">Agile/Scrum</span>
            <span class="skill">UML</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">WORK EXPERIENCE</div>
          <div class="job">
            <div class="job-title">Senior Business Analyst</div>
            <div class="company">Tech Solutions Ltd | 2019 - Present</div>
            <ul>
              <li>Analyzed business requirements and translated to technical specifications</li>
              <li>Improved operational efficiency by 30%</li>
              <li>Led cross-functional teams in project implementation</li>
            </ul>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getInternshipTemplate() {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
          .name { font-size: 28px; font-weight: bold; margin: 0; }
          .contact { color: #666; margin: 5px 0; }
          .section { margin: 20px 0; }
          .section-title { font-size: 18px; font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
          .job { margin: 10px 0; }
          .job-title { font-weight: bold; }
          .company { font-style: italic; color: #555; }
          .skills { display: flex; flex-wrap: wrap; gap: 10px; }
          .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 3px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="name">EMMA DAVIS</h1>
          <p class="contact">📧 emma.davis@email.com | 📱 +91 98765 43210 | 💼 linkedin.com/in/emmadavis</p>
        </div>
        
        <div class="section">
          <div class="section-title">EDUCATION</div>
          <div class="job">
            <div class="job-title">Bachelor of Technology in Computer Science</div>
            <div class="company">Delhi Technological University | 2021 - 2025</div>
            <p>CGPA: 8.8/10 (Expected Graduation: 2025)</p>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">TECHNICAL SKILLS</div>
          <div class="skills">
            <span class="skill">Python</span>
            <span class="skill">Java</span>
            <span class="skill">JavaScript</span>
            <span class="skill">React</span>
            <span class="skill">Node.js</span>
            <span class="skill">Git</span>
            <span class="skill">MySQL</span>
            <span class="skill">MongoDB</span>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">ACADEMIC PROJECTS</div>
          <div class="job">
            <div class="job-title">Student Management System</div>
            <p>Full-stack web application for managing student records and course enrollment</p>
            <ul>
              <li>Used React for frontend and Node.js for backend</li>
              <li>Implemented authentication and authorization</li>
              <li>Deployed on AWS cloud platform</li>
            </ul>
          </div>
          <div class="job">
            <div class="job-title">E-commerce Website</div>
            <p>Online shopping platform with payment integration</p>
            <ul>
              <li>Built responsive UI with HTML, CSS, JavaScript</li>
              <li>Integrated Stripe payment gateway</li>
              <li>Implemented shopping cart and order management</li>
            </ul>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">INTERNSHIPS</div>
          <div class="job">
            <div class="job-title">Web Development Intern</div>
            <div class="company">Tech StartUp | Summer 2024</div>
            <ul>
              <li>Developed responsive web pages using HTML, CSS, JavaScript</li>
              <li>Assisted in backend API development</li>
              <li>Participated in daily stand-up meetings and code reviews</li>
            </ul>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">ACHIEVEMENTS</div>
          <ul>
            <li>Won 1st place in college hackathon 2023</li>
            <li>Published research paper on machine learning applications</li>
            <li>Active member of college coding club</li>
          </ul>
        </div>
      </body>
      </html>
    `;
  }

  // Generate PDF from HTML template (simplified version without external library)
  generatePDF(resumeId) {
    const resume = this.sampleResumes.find(r => r.id === resumeId);
    if (!resume) return null;

    try {
      // Create a simple text-based resume content for download
      const resumeContent = this.createTextResume(resume);
      const blob = new Blob([resumeContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${resume.title.replace(/\s+/g, '-').toLowerCase()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (error) {
      console.error('Error generating resume:', error);
      return null;
    }
  }

  // Create text-based resume content
  createTextResume(resume) {
    const templates = {
      1: () => `SOFTWARE DEVELOPER RESUME
========================

CONTACT INFORMATION
------------------
Email: john.doe@email.com
Phone: +91 98765 43210
LinkedIn: linkedin.com/in/johndoe

PROFESSIONAL SUMMARY
-------------------
Passionate Software Developer with 3+ years of experience in building scalable web applications. Proficient in JavaScript, React, Node.js, and cloud technologies.

TECHNICAL SKILLS
-----------------
• JavaScript
• React
• Node.js
• Python
• AWS
• MongoDB
• Git
• Docker

WORK EXPERIENCE
---------------
Senior Software Developer | Tech Solutions Inc. | 2021 - Present
- Developed and maintained web applications using React and Node.js
- Improved application performance by 40% through optimization
- Led a team of 3 developers on key projects

Junior Software Developer | StartUp Hub | 2019 - 2021
- Built RESTful APIs for mobile applications
- Implemented responsive UI designs
- Collaborated with cross-functional teams

EDUCATION
----------
Bachelor of Technology in Computer Science | IIT Delhi | 2015 - 2019
CGPA: 8.5/10

PROJECTS
--------
E-commerce Platform
Full-stack web application with React, Node.js, and MongoDB

Task Management App
Mobile app built with React Native and Firebase
`,
      2: () => `DATA SCIENTIST RESUME
======================

CONTACT INFORMATION
------------------
Email: jane.smith@email.com
Phone: +91 98765 43210
LinkedIn: linkedin.com/in/janesmith

PROFESSIONAL SUMMARY
-------------------
Data Scientist with 4+ years of experience in machine learning, statistical analysis, and data visualization. Expertise in Python, R, and deep learning frameworks.

TECHNICAL SKILLS
-----------------
• Python
• R
• TensorFlow
• PyTorch
• SQL
• Tableau
• Pandas
• NumPy

WORK EXPERIENCE
---------------
Senior Data Scientist | Data Analytics Corp | 2020 - Present
- Developed predictive models with 95% accuracy
- Led data visualization projects for executive reporting
- Mentored junior data scientists

EDUCATION
----------
Master of Science in Data Science | IIT Bombay | 2018 - 2020
CGPA: 9.0/10
`,
      3: () => `UI/UX DESIGNER RESUME
========================

CONTACT INFORMATION
------------------
Email: alex.johnson@email.com
Phone: +91 98765 43210
Portfolio: behance.net/alexjohnson

PROFESSIONAL SUMMARY
-------------------
Creative UI/UX Designer with 5+ years of experience in user-centered design. Proficient in Figma, Adobe XD, and design thinking methodologies.

DESIGN SKILLS
-------------
• Figma
• Adobe XD
• Sketch
• Photoshop
• Illustrator
• Prototyping
• User Research
• Wireframing

WORK EXPERIENCE
---------------
Senior UI/UX Designer | Design Studio Pro | 2019 - Present
- Designed user interfaces for 20+ mobile and web applications
- Conducted user research and usability testing
- Collaborated with development teams to implement designs
`,
      4: () => `MARKETING RESUME
=================

CONTACT INFORMATION
------------------
Email: sarah.wilson@email.com
Phone: +91 98765 43210
LinkedIn: linkedin.com/in/sarahwilson

PROFESSIONAL SUMMARY
-------------------
Results-driven Marketing Manager with 6+ years of experience in digital marketing, brand management, and campaign strategy.

MARKETING SKILLS
----------------
• Digital Marketing
• SEO/SEM
• Content Marketing
• Social Media
• Google Analytics
• Email Marketing
• Brand Strategy

WORK EXPERIENCE
---------------
Marketing Manager | Global Brands Inc | 2018 - Present
- Led marketing campaigns that increased sales by 45%
- Managed social media presence across 5 platforms
- Developed content strategy with 2M+ monthly views
`,
      5: () => `BUSINESS ANALYST RESUME
========================

CONTACT INFORMATION
------------------
Email: michael.brown@email.com
Phone: +91 98765 43210
LinkedIn: linkedin.com/in/michaelbrown

PROFESSIONAL SUMMARY
-------------------
Detail-oriented Business Analyst with 5+ years of experience in requirements analysis, process improvement, and stakeholder management.

ANALYTICAL SKILLS
------------------
• Requirements Analysis
• Process Mapping
• Data Analysis
• SQL
• Excel
• Tableau
• Agile/Scrum
• UML

WORK EXPERIENCE
---------------
Senior Business Analyst | Tech Solutions Ltd | 2019 - Present
- Analyzed business requirements and translated to technical specifications
- Improved operational efficiency by 30%
- Led cross-functional teams in project implementation
`,
      6: () => `INTERNSHIP RESUME
==================

CONTACT INFORMATION
------------------
Email: emma.davis@email.com
Phone: +91 98765 43210
LinkedIn: linkedin.com/in/emmadavis

EDUCATION
----------
Bachelor of Technology in Computer Science | Delhi Technological University | 2021 - 2025
CGPA: 8.8/10 (Expected Graduation: 2025)

TECHNICAL SKILLS
-----------------
• Python
• Java
• JavaScript
• React
• Node.js
• Git
• MySQL
• MongoDB

ACADEMIC PROJECTS
------------------
Student Management System
Full-stack web application for managing student records and course enrollment
- Used React for frontend and Node.js for backend
- Implemented authentication and authorization
- Deployed on AWS cloud platform

E-commerce Website
Online shopping platform with payment integration
- Built responsive UI with HTML, CSS, JavaScript
- Integrated Stripe payment gateway
- Implemented shopping cart and order management

INTERNSHIPS
-----------
Web Development Intern | Tech StartUp | Summer 2024
- Developed responsive web pages using HTML, CSS, JavaScript
- Assisted in backend API development
- Participated in daily stand-up meetings and code reviews

ACHIEVEMENTS
------------
- Won 1st place in college hackathon 2023
- Published research paper on machine learning applications
- Active member of college coding club
`
    };

    return templates[resume.id] ? templates[resume.id]() : templates[1]();
  }

  // Get all sample resumes
  getAllSampleResumes() {
    return this.sampleResumes;
  }

  // Get resume by ID
  getResumeById(id) {
    return this.sampleResumes.find(r => r.id === id);
  }
}

export default new ResumeService();