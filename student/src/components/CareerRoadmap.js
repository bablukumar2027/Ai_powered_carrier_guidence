import React, { useState } from 'react';
import './CareerRoadmap.css';

const CareerRoadmap = () => {
  const [activeTab, setActiveTab] = useState('class10');
  const [selectedStream, setSelectedStream] = useState(null);

  // Class 10th Streams Data
  const class10Streams = {
    science: {
      title: 'Science',
      subStreams: {
        pcm: {
          title: 'Science PCM',
          description: 'Physics, Chemistry, Mathematics',
          subjects: 'Physics, Chemistry, Mathematics, English, Optional Subject',
          degrees: 'B.Tech, B.E, B.Arch, B.Sc Physics, B.Sc Chemistry, B.Sc Mathematics, BCA, B.Sc IT',
          duration: '4 Years',
          cost: '₹2-15 Lakhs (Government), ₹8-25 Lakhs (Private)',
          governmentExams: 'JEE Main, JEE Advanced, WBJEE, MHT CET, KCET',
          privateExams: 'BITSAT, VITEEE, SRMJEEE, Manipal Entrance',
          jobGov: 'PSUs, DRDO, ISRO, Railways, Defense Services, Civil Services',
          jobPrivate: 'IT Companies, Manufacturing, Construction, Startups, Consulting',
          skills: 'Problem Solving, Analytical Thinking, Mathematics, Programming, Technical Skills',
          colleges: 'IITs, NITs, IIITs, BITS Pilani, VIT, SRM Institute, DTU, NSIT',
          growth: 'Excellent growth prospects in technology and engineering sectors'
        },
        pcb: {
          title: 'Science PCB',
          description: 'Physics, Chemistry, Biology',
          subjects: 'Physics, Chemistry, Biology, English, Optional Subject',
          degrees: 'MBBS, BDS, BAMS, BHMS, B.Pharm, B.Sc Nursing, BPT, B.Sc Biotechnology',
          duration: '4.5-5.5 Years',
          cost: '₹5-20 Lakhs (Government), ₹15-50 Lakhs (Private)',
          governmentExams: 'NEET UG, AIIMS, JIPMER, BHU PMT, AFMC',
          privateExams: 'Manipal University, CMC Vellore, Kasturba Medical, SRM Medical',
          jobGov: 'Government Hospitals, AIIMS, PGIMER, Medical Colleges, Research Institutes',
          jobPrivate: 'Private Hospitals, Pharma Companies, Healthcare IT, Clinical Research',
          skills: 'Medical Knowledge, Empathy, Research Skills, Patience, Scientific Temper',
          colleges: 'AIIMS, PGIMER, CMC Vellore, JIPMER, KMC Manipal, AFMC Pune, MAMC Delhi',
          growth: 'Steady growth with high respect and earning potential in healthcare'
        }
      }
    },
    commerce: {
      title: 'Commerce',
      subStreams: {
        withMaths: {
          title: 'Commerce with Mathematics',
          description: 'Accountancy, Business Studies, Economics, Mathematics',
          subjects: 'Accountancy, Business Studies, Economics, Mathematics, English',
          degrees: 'B.Com (Hons), BBA, B.Eco (Hons), CA Foundation, CS Foundation, BMS',
          duration: '3 Years',
          cost: '₹1-5 Lakhs (Government), ₹3-10 Lakhs (Private)',
          governmentExams: 'CUET UG, CA Foundation, CS Foundation, CMA Foundation',
          privateExams: 'IPMAT, BBA Entrance, NPAT, SET, NMIMS Entrance',
          jobGov: 'Banking Sector, Insurance, Tax Department, PSUs, Civil Services',
          jobPrivate: 'Investment Banking, Fintech, Consulting, Corporate Sector, Startups',
          skills: 'Analytical Skills, Financial Knowledge, Business Acumen, Communication',
          colleges: 'SRCC, LSR, Hindu College, IIM Indore (IPM), NMIMS, Symbiosis, Christ University',
          growth: 'Strong growth in finance, banking and business sectors'
        },
        withoutMaths: {
          title: 'Commerce without Mathematics',
          description: 'Accountancy, Business Studies, Economics',
          subjects: 'Accountancy, Business Studies, Economics, English, Optional Subject',
          degrees: 'B.Com, BBA, Company Secretary, Cost Management, B.Com Corporate',
          duration: '3 Years',
          cost: '₹1-4 Lakhs (Government), ₹2-8 Lakhs (Private)',
          governmentExams: 'CUET UG, CS Foundation, CMA Foundation, DU JAT',
          privateExams: 'IPM, B.Com Admission, University-specific entrances',
          jobGov: 'Accounting, Tax Department, Government Corporations, Public Sector Banks',
          jobPrivate: 'Corporate Accounting, Retail Management, Entrepreneurship, Startups',
          skills: 'Accounting Principles, Business Laws, Communication, Management Skills',
          colleges: 'Shri Ram College, Lady Shri Ram, Hans Raj College, Miranda House, IIM Rohtak',
          growth: 'Good opportunities in accounting and business management'
        }
      }
    },
    arts: {
      title: 'Arts/Humanities',
      subStreams: {
        law: {
          title: 'Law and Legal Studies',
          description: 'Legal Studies, Political Science, Economics',
          subjects: 'Political Science, History, Economics, English, Legal Studies',
          degrees: 'BA LLB, BBA LLB, LLB (3-year), LLM, B.A Political Science',
          duration: '5 Years',
          cost: '₹2-10 Lakhs (Government), ₹8-20 Lakhs (Private)',
          governmentExams: 'CLAT, LSAT, AILET, CUET UG, DU LLB, MH CET Law',
          privateExams: 'SLS Pune, JGLS, UPES, Private University entrances',
          jobGov: 'Judiciary, Public Prosecutor, Legal Advisor, Civil Services',
          jobPrivate: 'Corporate Law, Law Firms, Legal Consulting, International Law',
          skills: 'Legal Knowledge, Analytical Thinking, Communication, Research Skills',
          colleges: 'NLSIU Bangalore, NALSAR Hyderabad, WBNUJS Kolkata, NUALS Kochi, GNLU Gandhinagar',
          growth: 'Excellent growth in corporate law and legal consulting'
        },
        humanities: {
          title: 'Liberal Arts & Humanities',
          description: 'History, Political Science, Geography, Psychology',
          subjects: 'History, Political Science, Geography, Psychology, English',
          degrees: 'BA, BFA, BJMC, BSW, B.Design, B.Sc Psychology, B.A Economics',
          duration: '3 Years',
          cost: '₹1-6 Lakhs (Government), ₹4-15 Lakhs (Private)',
          governmentExams: 'CUET UG, NID/NIFT, IIMC Entrance, JMI Entrance, DUET',
          privateExams: 'Private University entrances, Design Institute entrances',
          jobGov: 'Civil Services, Teaching, Journalism, Social Work, Cultural Organizations',
          jobPrivate: 'Media, Design, Content Writing, Digital Marketing, Creative Industries',
          skills: 'Communication, Critical Thinking, Creativity, Research, Cultural Awareness',
          colleges: 'St. Stephen\'s, Miranda House, JNU, DU Colleges, IIMC, NID, NIFT',
          growth: 'Growing demand in creative industries and digital media'
        }
      }
    },
    vocational: {
      title: 'Vocational/Skill-based',
      subStreams: {
        it: {
          title: 'IT & Computer Applications',
          description: 'Computer Science, Information Technology',
          subjects: 'Computer Science, IT, English, Business Studies, Practical Training',
          degrees: 'Diploma in IT, BCA, B.Sc IT, Certificate Courses, Skill Development Programs',
          duration: '1-3 Years',
          cost: '₹50k-3 Lakhs (Government), ₹2-8 Lakhs (Private)',
          governmentExams: 'NIELIT, DOEACC, State Skill Development Exams',
          privateExams: 'Industry Certifications, Private Institute Exams',
          jobGov: 'IT Departments, Cyber Security, E-Governance, Digital India Initiatives',
          jobPrivate: 'Software Development, IT Services, Startups, Freelancing',
          skills: 'Programming, Web Development, Database Management, Networking',
          colleges: 'NIELIT Centers, Polytechnics, Private IT Institutes, Skill Centers',
          growth: 'High demand in digital transformation and IT sector'
        },
        healthcare: {
          title: 'Healthcare & Paramedical',
          description: 'Medical Support Services',
          subjects: 'Biology, Chemistry, Healthcare, English, Practical Training',
          degrees: 'Diploma in Nursing, Lab Technology, Physiotherapy, Medical Imaging',
          duration: '1-3 Years',
          cost: '₹1-5 Lakhs (Government), ₹3-10 Lakhs (Private)',
          governmentExams: 'State Paramedical Exams, Hospital Training Programs',
          privateExams: 'Private Medical College Exams, Healthcare Institute Tests',
          jobGov: 'Government Hospitals, PHCs, Community Health Centers, Medical Colleges',
          jobPrivate: 'Private Hospitals, Diagnostic Centers, Healthcare Chains, Medical Tourism',
          skills: 'Medical Knowledge, Patient Care, Technical Skills, Empathy',
          colleges: 'Government Medical Colleges, AIIMS, Private Healthcare Institutes',
          growth: 'Consistent growth in healthcare sector with high demand'
        }
      }
    }
  };

  // Class 12th Background Data
  const class12Backgrounds = {
    pcm: {
      title: 'PCM (Physics, Chemistry, Mathematics)',
      degrees: {
        btech: {
          title: 'B.Tech/B.E',
          duration: '4 Years',
          cost: '₹2-15 Lakhs (Govt), ₹8-25 Lakhs (Pvt)',
          entranceExams: 'JEE Main, JEE Advanced, BITSAT, VITEEE, SRMJEEE',
          jobOpportunities: 'Software Engineer, Mechanical Engineer, Data Scientist, Civil Engineer',
          topRecruiters: 'Google, Microsoft, TCS, Infosys, Wipro, L&T, BHEL',
          colleges: 'IITs, NITs, IIITs, BITS Pilani, VIT, DTU, NSIT'
        },
        bsc: {
          title: 'B.Sc (Physics/Chemistry/Maths)',
          duration: '3 Years',
          cost: '₹1-5 Lakhs (Govt), ₹3-10 Lakhs (Pvt)',
          entranceExams: 'CUET UG, University-specific entrances',
          jobOpportunities: 'Research Scientist, Teacher, Lab Technician, Data Analyst',
          topRecruiters: 'DRDO, ISRO, Educational Institutions, Research Labs',
          colleges: 'Delhi University, Mumbai University, IISc, IISERs'
        },
        barch: {
          title: 'B.Arch',
          duration: '5 Years',
          cost: '₹3-10 Lakhs (Govt), ₹8-20 Lakhs (Pvt)',
          entranceExams: 'NATA, JEE Main Paper 2',
          jobOpportunities: 'Architect, Urban Planner, Interior Designer',
          topRecruiters: 'Architectural Firms, Construction Companies, Government Departments',
          colleges: 'SPA Delhi, IIT Roorkee, CEPT, JJ College of Architecture'
        },
        bca: {
          title: 'BCA (Bachelor of Computer Applications)',
          duration: '3 Years',
          cost: '₹1-6 Lakhs (Govt), ₹3-12 Lakhs (Pvt)',
          entranceExams: 'CUET UG, IPU CET, SUAT, KIITEE',
          jobOpportunities: 'Software Developer, Web Developer, System Analyst, IT Manager',
          topRecruiters: 'TCS, Infosys, Wipro, HCL, IBM, Accenture, Cognizant',
          colleges: 'Delhi University, Symbiosis, VIT, SRM, Christ University'
        },
        bplanning: {
          title: 'B.Plan (Bachelor of Planning)',
          duration: '4 Years',
          cost: '₹2-8 Lakhs (Govt), ₹6-15 Lakhs (Pvt)',
          entranceExams: 'NATA, JEE Main Paper 2, University entrances',
          jobOpportunities: 'Urban Planner, City Planner, Regional Planner, Transport Planner',
          topRecruiters: 'Government Planning Departments, Urban Development Authorities, Consulting Firms',
          colleges: 'SPA Delhi, CEPT University, JNAFAU, Manipal University'
        }
      }
    },
    pcb: {
      title: 'PCB (Physics, Chemistry, Biology)',
      degrees: {
        mbbs: {
          title: 'MBBS',
          duration: '5.5 Years',
          cost: '₹5-20 Lakhs (Govt), ₹15-50 Lakhs (Pvt)',
          entranceExams: 'NEET UG, AIIMS, JIPMER',
          jobOpportunities: 'Doctor, Surgeon, Medical Officer, Researcher',
          topRecruiters: 'Government Hospitals, Private Hospitals, Medical Colleges',
          colleges: 'AIIMS, PGIMER, CMC Vellore, JIPMER, KMC Manipal'
        },
        bpharm: {
          title: 'B.Pharm',
          duration: '4 Years',
          cost: '₹2-8 Lakhs (Govt), ₹6-15 Lakhs (Pvt)',
          entranceExams: 'NEET UG, GPAT, State Pharmacy Exams',
          jobOpportunities: 'Pharmacist, Medical Representative, Research Scientist',
          topRecruiters: 'Cipla, Sun Pharma, Dr. Reddy\'s, Lupin, Government Hospitals',
          colleges: 'BHU, Jamia Hamdard, Manipal College of Pharmacy'
        },
        nursing: {
          title: 'B.Sc Nursing',
          duration: '4 Years',
          cost: '₹1-5 Lakhs (Govt), ₹4-12 Lakhs (Pvt)',
          entranceExams: 'NEET UG, AIIMS Nursing, JIPMER Nursing',
          jobOpportunities: 'Nurse, Nursing Supervisor, Medical Educator',
          topRecruiters: 'Apollo Hospitals, Fortis, Max Healthcare, Government Hospitals',
          colleges: 'AIIMS, CMC Vellore, Christian Medical College, Armed Forces Medical College'
        },
        bpt: {
          title: 'BPT (Bachelor of Physiotherapy)',
          duration: '4.5 Years',
          cost: '₹2-6 Lakhs (Govt), ₹5-12 Lakhs (Pvt)',
          entranceExams: 'NEET UG, University entrances, State CETs',
          jobOpportunities: 'Physiotherapist, Sports Physiotherapist, Rehabilitation Specialist',
          topRecruiters: 'Apollo Hospitals, Fortis, Max Healthcare, Sports Academies, Government Hospitals',
          colleges: 'AIIMS, CMC Vellore, KMC Manipal, Jamia Hamdard, Manipal University'
        },
        bscbiotech: {
          title: 'B.Sc Biotechnology',
          duration: '3 Years',
          cost: '₹1-4 Lakhs (Govt), ₹3-8 Lakhs (Pvt)',
          entranceExams: 'CUET UG, University entrances, JNU Combined Entrance',
          jobOpportunities: 'Biotechnologist, Research Scientist, Lab Technician, Quality Analyst',
          topRecruiters: 'Biocon, Dr. Reddy\'s, Serum Institute, Research Labs, Pharmaceutical Companies',
          colleges: 'IISc, JNU, Delhi University, IISERs, BHU'
        },
        bams: {
          title: 'BAMS (Bachelor of Ayurvedic Medicine)',
          duration: '5.5 Years',
          cost: '₹3-8 Lakhs (Govt), ₹6-15 Lakhs (Pvt)',
          entranceExams: 'NEET UG, AIAPGET, University entrances',
          jobOpportunities: 'Ayurvedic Doctor, Research Officer, Panchakarma Specialist',
          topRecruiters: 'Government Ayurvedic Hospitals, Private Clinics, Pharma Companies',
          colleges: 'BHU, Gujarat Ayurved University, R.A. Podar College, National Institute of Ayurveda'
        }
      }
    },
    commerceMaths: {
      title: 'Commerce with Mathematics',
      degrees: {
        bcom: {
          title: 'B.Com (Hons)',
          duration: '3 Years',
          cost: '₹1-5 Lakhs (Govt), ₹3-10 Lakhs (Pvt)',
          entranceExams: 'CUET UG, DU JAT, IPMAT',
          jobOpportunities: 'Accountant, Financial Analyst, Tax Consultant',
          topRecruiters: 'Big 4, Banks, Insurance Companies, MNCs',
          colleges: 'SRCC, LSR, Hindu College, Hans Raj College'
        },
        bba: {
          title: 'BBA',
          duration: '3 Years',
          cost: '₹2-8 Lakhs (Govt), ₹6-15 Lakhs (Pvt)',
          entranceExams: 'IPMAT, NPAT, SET, BBA Entrance',
          jobOpportunities: 'Business Analyst, Marketing Manager, HR Executive',
          topRecruiters: 'Amazon, Flipkart, HDFC Bank, ICICI Bank, Deloitte',
          colleges: 'IIM Indore (IPM), NMIMS, Symbiosis, Christ University'
        },
        ca: {
          title: 'Chartered Accountancy',
          duration: '4-5 Years',
          cost: '₹2-4 Lakhs (Total)',
          entranceExams: 'CA Foundation, CA Intermediate, CA Final',
          jobOpportunities: 'Chartered Accountant, Auditor, Financial Advisor',
          topRecruiters: 'Big 4, Corporate Houses, Banks, Government Organizations',
          colleges: 'ICAI (Institute of Chartered Accountants of India)'
        },
        economics: {
          title: 'B.A (Hons) Economics',
          duration: '3 Years',
          cost: '₹1-5 Lakhs (Govt), ₹3-10 Lakhs (Pvt)',
          entranceExams: 'CUET UG, DU JAT, IPMAT',
          jobOpportunities: 'Economist, Data Analyst, Financial Analyst, Policy Advisor',
          topRecruiters: 'RBI, World Bank, IMF, Consulting Firms, Research Organizations',
          colleges: 'Delhi School of Economics, JNU, Mumbai University, IIM Indore (IPM)'
        },
        bfia: {
          title: 'B.A (Hons) Business Economics',
          duration: '3 Years',
          cost: '₹1-5 Lakhs (Govt), ₹3-10 Lakhs (Pvt)',
          entranceExams: 'CUET UG, DU JAT, University entrances',
          jobOpportunities: 'Business Analyst, Marketing Manager, Financial Advisor',
          topRecruiters: 'Deloitte, KPMG, EY, PwC, Banks, MNCs',
          colleges: 'Delhi University, Symbiosis, NMIMS, Christ University'
        }
      }
    },
    commerceNoMaths: {
      title: 'Commerce without Mathematics',
      degrees: {
        bcom: {
          title: 'B.Com',
          duration: '3 Years',
          cost: '₹1-4 Lakhs (Govt), ₹2-8 Lakhs (Pvt)',
          entranceExams: 'CUET UG, University entrances',
          jobOpportunities: 'Accountant, Business Manager, Retail Manager',
          topRecruiters: 'Banks, Retail Companies, Government Organizations',
          colleges: 'Delhi University, Mumbai University, Bangalore University'
        },
        companySecretary: {
          title: 'Company Secretary (CS)',
          duration: '3-4 Years',
          cost: '₹1-3 Lakhs (Total)',
          entranceExams: 'CS Foundation, CS Executive, CS Professional',
          jobOpportunities: 'Company Secretary, Legal Advisor, Compliance Officer',
          topRecruiters: 'Corporate Houses, Law Firms, MNCs, Government Companies',
          colleges: 'ICSI (Institute of Company Secretaries of India)'
        },
        cma: {
          title: 'Cost Management Accountancy (CMA)',
          duration: '3-4 Years',
          cost: '₹1-3 Lakhs (Total)',
          entranceExams: 'CMA Foundation, CMA Intermediate, CMA Final',
          jobOpportunities: 'Cost Accountant, Financial Controller, Management Accountant',
          topRecruiters: 'Manufacturing Companies, MNCs, Consulting Firms, Government Organizations',
          colleges: 'ICWAI (Institute of Cost Accountants of India)'
        },
        bms: {
          title: 'BMS (Bachelor of Management Studies)',
          duration: '3 Years',
          cost: '₹1-4 Lakhs (Govt), ₹3-8 Lakhs (Pvt)',
          entranceExams: 'CUET UG, DU JAT, University entrances',
          jobOpportunities: 'Management Trainee, Business Analyst, Operations Manager',
          topRecruiters: 'Corporate Houses, MNCs, Consulting Firms, Startups',
          colleges: 'Delhi University, Mumbai University, NMIMS, Symbiosis'
        }
      }
    },
    arts: {
      title: 'Arts/Humanities',
      degrees: {
        ba: {
          title: 'BA (Various Specializations)',
          duration: '3 Years',
          cost: '₹1-6 Lakhs (Govt), ₹4-15 Lakhs (Pvt)',
          entranceExams: 'CUET UG, University entrances',
          jobOpportunities: 'Civil Servant, Teacher, Journalist, Content Writer',
          topRecruiters: 'Government Organizations, Media Houses, Educational Institutions',
          colleges: 'Delhi University, JNU, Mumbai University, Calcutta University'
        },
        law: {
          title: 'BA LLB',
          duration: '5 Years',
          cost: '₹2-10 Lakhs (Govt), ₹8-20 Lakhs (Pvt)',
          entranceExams: 'CLAT, LSAT, AILET',
          jobOpportunities: 'Lawyer, Legal Advisor, Judge, Corporate Counsel',
          topRecruiters: 'Law Firms, Corporate Houses, Government Legal Departments',
          colleges: 'NLSIU Bangalore, NALSAR Hyderabad, WBNUJS Kolkata'
        },
        journalism: {
          title: 'BJMC (Bachelor of Journalism and Mass Communication)',
          duration: '3 Years',
          cost: '₹1-4 Lakhs (Govt), ₹3-10 Lakhs (Pvt)',
          entranceExams: 'IIMC Entrance, JMI Entrance, CUET UG',
          jobOpportunities: 'Journalist, News Anchor, Content Writer, PR Manager',
          topRecruiters: 'Media Houses, News Channels, PR Agencies, Digital Media Companies',
          colleges: 'IIMC, JMI, Delhi University, Mumbai University, Symbiosis'
        },
        psychology: {
          title: 'B.Sc Psychology',
          duration: '3 Years',
          cost: '₹1-5 Lakhs (Govt), ₹3-10 Lakhs (Pvt)',
          entranceExams: 'CUET UG, University entrances',
          jobOpportunities: 'Psychologist, Counselor, HR Professional, Researcher',
          topRecruiters: 'Hospitals, Educational Institutions, Corporate HR, Research Labs',
          colleges: 'Delhi University, JNU, Mumbai University, Christ University, TISS'
        },
        finearts: {
          title: 'BFA (Bachelor of Fine Arts)',
          duration: '4 Years',
          cost: '₹1-6 Lakhs (Govt), ₹4-15 Lakhs (Pvt)',
          entranceExams: 'NID/NIFT Entrance, University entrances',
          jobOpportunities: 'Artist, Designer, Art Director, Creative Professional',
          topRecruiters: 'Design Studios, Advertising Agencies, Media Houses, Art Galleries',
          colleges: 'Delhi University, JNU, MS University Baroda, Sir JJ School of Art'
        }
      }
    },
    vocational: {
      title: 'Vocational/Skill-based',
      degrees: {
        diploma: {
          title: 'Diploma Engineering',
          duration: '3 Years',
          cost: '₹50k-3 Lakhs (Govt), ₹2-8 Lakhs (Pvt)',
          entranceExams: 'State Polytechnic Exams, JEECUP, WBJEE Polytechnic',
          jobOpportunities: 'Junior Engineer, Technician, Supervisor',
          topRecruiters: 'Manufacturing Companies, PSUs, Construction Firms',
          colleges: 'State Polytechnics, Government Polytechnic Institutes'
        },
        skill: {
          title: 'Skill Development Courses',
          duration: '6 Months-2 Years',
          cost: '₹20k-2 Lakhs',
          entranceExams: 'Direct Admission, Skill Assessment Tests',
          jobOpportunities: 'Skilled Technician, Service Provider, Entrepreneur',
          topRecruiters: 'Service Industry, Manufacturing, Self-Employment',
          colleges: 'NSDC Centers, Private Skill Institutes, ITIs'
        },
        hotelmgmt: {
          title: 'Hotel Management',
          duration: '3-4 Years',
          cost: '₹2-8 Lakhs (Govt), ₹5-15 Lakhs (Pvt)',
          entranceExams: 'NCHM JEE, University entrances',
          jobOpportunities: 'Hotel Manager, Chef, Front Office Executive, Event Manager',
          topRecruiters: 'Taj Hotels, Oberoi Hotels, ITC Hotels, Marriott, Hyatt',
          colleges: 'IHMs, Welcomgroup Graduate School, Christ University, Amity University'
        },
        aviation: {
          title: 'Aviation and Hospitality',
          duration: '1-3 Years',
          cost: '₹1-5 Lakhs (Certificate), ₹3-12 Lakhs (Degree)',
          entranceExams: 'Direct Admission, Aptitude Tests, Physical Tests',
          jobOpportunities: 'Cabin Crew, Airport Manager, Ground Staff, Aviation Safety',
          topRecruiters: 'Airlines, Airport Authorities, Hospitality Chains, Travel Companies',
          colleges: 'Frankfinn, Air Hostess Academy, University entrances, Private Aviation Institutes'
        },
        fashion: {
          title: 'Fashion Designing',
          duration: '3-4 Years',
          cost: '₹2-10 Lakhs (Govt), ₹5-20 Lakhs (Pvt)',
          entranceExams: 'NIFT Entrance, NID Entrance, University entrances',
          jobOpportunities: 'Fashion Designer, Stylist, Merchandiser, Fashion Entrepreneur',
          topRecruiters: 'Fashion Houses, Retail Brands, Design Studios, E-commerce Companies',
          colleges: 'NIFT, NID, Pearl Academy, Delhi University, MIT Institute of Design'
        }
      }
    }
  };

  // College Degrees Data
  const collegeDegrees = {
    btech: {
      title: 'B.Tech/B.E',
      higherStudies: 'M.Tech, MS, MBA, PhD',
      competitiveExams: 'GATE, CAT, UPSC ESE, SSC JE',
      jobIndia: 'Software Engineer, Mechanical Engineer, Civil Engineer, Data Scientist',
      jobAbroad: 'Software Developer, Research Engineer, Project Manager, Consultant',
      skills: 'Technical Skills, Problem Solving, Programming, Mathematics',
      salaryRange: '₹6-30 LPA (India), $60k-120k (Abroad)',
      topCompanies: 'Google, Microsoft, Amazon, TCS, Infosys, Wipro, L&T',
      careerGrowth: 'Junior Engineer → Senior Engineer → Team Lead → Manager → Director',
      specializations: 'Computer Science, Mechanical, Civil, Electrical, Electronics, Chemical'
    },
    bca: {
      title: 'BCA',
      higherStudies: 'MCA, MBA, M.Sc IT, PhD',
      competitiveExams: 'CAT, MAT, XAT, IBPS, SSC',
      jobIndia: 'Software Developer, System Analyst, IT Manager, Web Developer',
      jobAbroad: 'Software Engineer, IT Consultant, Business Analyst, Project Manager',
      skills: 'Programming, Database Management, Web Development, Networking',
      salaryRange: '₹4-20 LPA (India), $50k-100k (Abroad)',
      topCompanies: 'TCS, Infosys, Wipro, HCL, IBM, Accenture, Cognizant',
      careerGrowth: 'Junior Developer → Senior Developer → Team Lead → Project Manager',
      specializations: 'Software Development, Database Administration, Web Development, Mobile Apps'
    },
    bsc: {
      title: 'B.Sc',
      higherStudies: 'M.Sc, PhD, M.Tech, MBA',
      competitiveExams: 'CSIR NET, UGC NET, GATE, CAT, UPSC',
      jobIndia: 'Research Scientist, Teacher, Lab Technician, Quality Analyst',
      jobAbroad: 'Research Assistant, Lab Manager, Quality Control, Academic Researcher',
      skills: 'Research Skills, Analytical Thinking, Laboratory Techniques, Data Analysis',
      salaryRange: '₹3-15 LPA (India), $40k-80k (Abroad)',
      topCompanies: 'DRDO, ISRO, Pharmaceutical Companies, Educational Institutions',
      careerGrowth: 'Research Assistant → Scientist → Senior Scientist → Research Head',
      specializations: 'Physics, Chemistry, Mathematics, Biology, Computer Science, Biotechnology'
    },
    bba: {
      title: 'BBA',
      higherStudies: 'MBA, PGDM, MMS, PhD',
      competitiveExams: 'CAT, XAT, MAT, CMAT, SNAP',
      jobIndia: 'Business Analyst, Marketing Manager, HR Executive, Operations Manager',
      jobAbroad: 'Business Consultant, Management Trainee, Project Manager, Analyst',
      skills: 'Business Acumen, Leadership, Communication, Analytical Skills',
      salaryRange: '₹4-25 LPA (India), $50k-100k (Abroad)',
      topCompanies: 'Deloitte, McKinsey, BCG, Amazon, Flipkart, HDFC Bank, ICICI Bank',
      careerGrowth: 'Management Trainee → Team Lead → Manager → Senior Manager → Director',
      specializations: 'Marketing, Finance, HR, Operations, International Business, Entrepreneurship'
    },
    ba: {
      title: 'BA',
      higherStudies: 'MA, MBA, LLB, PhD, Journalism',
      competitiveExams: 'UPSC, SSC, Banking, CAT, MAT',
      jobIndia: 'Civil Servant, Journalist, Teacher, Content Writer, Social Worker',
      jobAbroad: 'Content Creator, Teacher, Researcher, NGO Worker, Translator',
      skills: 'Communication, Critical Thinking, Writing, Research, Cultural Awareness',
      salaryRange: '₹3-20 LPA (India), $40k-90k (Abroad)',
      topCompanies: 'Government Organizations, Media Houses, Educational Institutions, NGOs',
      careerGrowth: 'Junior Executive → Senior Executive → Manager → Senior Manager → Head',
      specializations: 'English, History, Political Science, Economics, Psychology, Sociology'
    },
    bcom: {
      title: 'B.Com',
      higherStudies: 'M.Com, MBA, CA, CS, CMA',
      competitiveExams: 'CA, CS, CMA, Banking, UPSC, SSC',
      jobIndia: 'Accountant, Financial Analyst, Tax Consultant, Auditor',
      jobAbroad: 'Financial Analyst, Accountant, Tax Advisor, Financial Planner',
      skills: 'Accounting, Financial Analysis, Business Laws, Taxation, Excel',
      salaryRange: '₹3-18 LPA (India), $45k-85k (Abroad)',
      topCompanies: 'Big 4, Banks, Insurance Companies, MNCs, Government Organizations',
      careerGrowth: 'Junior Accountant → Senior Accountant → Manager → Senior Manager → CFO',
      specializations: 'Accounting, Finance, Taxation, Cost Accounting, Financial Management'
    },
    diploma: {
      title: 'Diploma Engineering',
      higherStudies: 'B.Tech (Lateral Entry), AMIE, MBA',
      competitiveExams: 'JE, SSC JE, State PSC, GATE (after B.Tech)',
      jobIndia: 'Junior Engineer, Technician, Supervisor, Maintenance Engineer',
      jobAbroad: 'Technician, Maintenance Engineer, Quality Control, Site Supervisor',
      skills: 'Technical Skills, Practical Knowledge, Problem Solving, Equipment Handling',
      salaryRange: '₹2-12 LPA (India), $30k-60k (Abroad)',
      topCompanies: 'Manufacturing Companies, PSUs, Construction Firms, Service Industry',
      careerGrowth: 'Technician → Junior Engineer → Senior Engineer → Supervisor → Manager',
      specializations: 'Mechanical, Civil, Electrical, Electronics, Computer, Chemical'
    },
    nursing: {
      title: 'Nursing',
      higherStudies: 'M.Sc Nursing, PhD, Hospital Administration',
      competitiveExams: 'AIIMS Nursing, JIPMER Nursing, Government Nursing Exams',
      jobIndia: 'Staff Nurse, Nursing Supervisor, Nursing Educator, Nurse Manager',
      jobAbroad: 'Registered Nurse, Nurse Practitioner, Clinical Nurse, Nursing Manager',
      skills: 'Medical Knowledge, Patient Care, Empathy, Communication, Technical Skills',
      salaryRange: '₹3-15 LPA (India), $50k-100k (Abroad)',
      topCompanies: 'Apollo Hospitals, Fortis, Max Healthcare, Government Hospitals',
      careerGrowth: 'Staff Nurse → Senior Nurse → Nursing Supervisor → Nurse Manager → Director',
      specializations: 'Medical Surgical, Pediatric, Psychiatric, Community Health, Critical Care'
    },
    design: {
      title: 'Design',
      higherStudies: 'M.Des, MBA, PhD, Specialized Diplomas',
      competitiveExams: 'NID, NIFT, CEED, UCEED, MIT Institute of Design',
      jobIndia: 'UI/UX Designer, Graphic Designer, Fashion Designer, Interior Designer',
      jobAbroad: 'Product Designer, UX Designer, Creative Director, Design Consultant',
      skills: 'Creativity, Design Software, Visual Communication, User Research',
      salaryRange: '₹4-25 LPA (India), $60k-120k (Abroad)',
      topCompanies: 'Google, Apple, Microsoft, Adobe, Fashion Houses, Design Studios',
      careerGrowth: 'Junior Designer → Senior Designer → Lead Designer → Creative Director',
      specializations: 'UI/UX, Graphic Design, Fashion Design, Interior Design, Product Design'
    },
    pharmacy: {
      title: 'Pharmacy',
      higherStudies: 'M.Pharm, PhD, MBA (Pharma), Hospital Administration',
      competitiveExams: 'GPAT, NIPER JEE, State Pharmacy Exams',
      jobIndia: 'Pharmacist, Medical Representative, Research Scientist, Quality Analyst',
      jobAbroad: 'Pharmacist, Research Scientist, Regulatory Affairs, Clinical Research',
      skills: 'Pharmaceutical Knowledge, Research Skills, Quality Control, Communication',
      salaryRange: '₹3-18 LPA (India), $50k-100k (Abroad)',
      topCompanies: 'Cipla, Sun Pharma, Dr. Reddy\'s, Lupin, Pfizer, Novartis',
      careerGrowth: 'Junior Pharmacist → Senior Pharmacist → Manager → Senior Manager → Director',
      specializations: 'Clinical Pharmacy, Industrial Pharmacy, Hospital Pharmacy, Regulatory Affairs'
    }
  };

  const renderClass10Content = () => {
    if (selectedStream) {
      const streamData = Object.values(class10Streams).find(s => s.subStreams[selectedStream]);
      if (!streamData) return null;
      
      const subStreamData = streamData.subStreams[selectedStream];
      
      return (
        <div className="roadmap-detail">
          <button 
            className="back-btn" 
            onClick={() => setSelectedStream(null)}
          >
            ← Back to Streams
          </button>
          
          <h2>{subStreamData.title}</h2>
          <p className="description">{subStreamData.description}</p>
          
          <div className="info-table">
            <h3>📚 Subjects</h3>
            <p>{subStreamData.subjects}</p>
          </div>

          <div className="info-table">
            <h3>🎓 Degree Options</h3>
            <p>{subStreamData.degrees}</p>
          </div>

          <div className="info-table">
            <h3>⏰ Duration</h3>
            <p>{subStreamData.duration}</p>
          </div>

          <div className="info-table">
            <h3>💰 Cost Range</h3>
            <p>{subStreamData.cost}</p>
          </div>

          <div className="info-table">
            <h3>📝 Government Entrance Exams</h3>
            <p>{subStreamData.governmentExams}</p>
          </div>

          <div className="info-table">
            <h3>🏛️ Private Entrance Exams</h3>
            <p>{subStreamData.privateExams}</p>
          </div>

          <div className="info-table">
            <h3>🏢 Government Job Opportunities</h3>
            <p>{subStreamData.jobGov}</p>
          </div>

          <div className="info-table">
            <h3>💼 Private Job Opportunities</h3>
            <p>{subStreamData.jobPrivate}</p>
          </div>

          <div className="info-table">
            <h3>🛠️ Required Skills</h3>
            <p>{subStreamData.skills}</p>
          </div>

          <div className="info-table">
            <h3>🏫 Best Colleges</h3>
            <p>{subStreamData.colleges}</p>
          </div>

          <div className="info-table">
            <h3>📈 Future Career Growth</h3>
            <p>{subStreamData.growth}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="streams-grid">
        {Object.entries(class10Streams).map(([key, stream]) => (
          <div key={key} className="stream-card">
            <h3>{stream.title}</h3>
            <div className="substreams">
              {Object.entries(stream.subStreams).map(([subKey, subStream]) => (
                <button 
                  key={subKey}
                  className="substream-btn"
                  onClick={() => setSelectedStream(subKey)}
                >
                  {subStream.title}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderClass12Content = () => {
    if (selectedStream) {
      const backgroundData = class12Backgrounds[selectedStream];
      if (!backgroundData) return null;
      
      return (
        <div className="roadmap-detail">
          <button 
            className="back-btn" 
            onClick={() => setSelectedStream(null)}
          >
            ← Back to Backgrounds
          </button>
          
          <h2>{backgroundData.title}</h2>
          
          <div className="degrees-grid">
            {Object.entries(backgroundData.degrees).map(([degreeKey, degree]) => (
              <div key={degreeKey} className="degree-card">
                <h3>{degree.title}</h3>
                
                <div className="info-table">
                  <h4>⏰ Duration</h4>
                  <p>{degree.duration}</p>
                </div>

                <div className="info-table">
                  <h4>💰 Cost</h4>
                  <p>{degree.cost}</p>
                </div>

                <div className="info-table">
                  <h4>📝 Entrance Exams</h4>
                  <p>{degree.entranceExams}</p>
                </div>

                <div className="info-table">
                  <h4>💼 Job Opportunities</h4>
                  <p>{degree.jobOpportunities}</p>
                </div>

                <div className="info-table">
                  <h4>🏢 Top Recruiters</h4>
                  <p>{degree.topRecruiters}</p>
                </div>

                <div className="info-table">
                  <h4>🏫 Best Colleges</h4>
                  <p>{degree.colleges}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="backgrounds-grid">
        {Object.entries(class12Backgrounds).map(([key, background]) => (
          <button 
            key={key}
            className="background-btn"
            onClick={() => setSelectedStream(key)}
          >
            {background.title}
          </button>
        ))}
      </div>
    );
  };

  const renderCollegeContent = () => {
    if (selectedStream) {
      const degreeData = collegeDegrees[selectedStream];
      if (!degreeData) return null;
      
      return (
        <div className="roadmap-detail">
          <button 
            className="back-btn" 
            onClick={() => setSelectedStream(null)}
          >
            ← Back to Degrees
          </button>
          
          <h2>{degreeData.title}</h2>
          
          <div className="info-table">
            <h3>🎓 Higher Studies Options</h3>
            <p>{degreeData.higherStudies}</p>
          </div>

          <div className="info-table">
            <h3>📝 Competitive Exams</h3>
            <p>{degreeData.competitiveExams}</p>
          </div>

          <div className="info-table">
            <h3>🇮🇳 Job Opportunities in India</h3>
            <p>{degreeData.jobIndia}</p>
          </div>

          <div className="info-table">
            <h3>🌍 Job Opportunities Abroad</h3>
            <p>{degreeData.jobAbroad}</p>
          </div>

          <div className="info-table">
            <h3>🛠️ Required Skills</h3>
            <p>{degreeData.skills}</p>
          </div>

          <div className="info-table">
            <h3>💰 Salary Range</h3>
            <p>{degreeData.salaryRange}</p>
          </div>

          <div className="info-table">
            <h3>🏢 Top Companies</h3>
            <p>{degreeData.topCompanies}</p>
          </div>

          <div className="info-table">
            <h3>📈 Career Growth Path</h3>
            <p>{degreeData.careerGrowth}</p>
          </div>

          <div className="info-table">
            <h3>🎯 Specializations</h3>
            <p>{degreeData.specializations}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="degrees-grid">
        {Object.entries(collegeDegrees).map(([key, degree]) => (
          <button 
            key={key}
            className="degree-btn"
            onClick={() => setSelectedStream(key)}
          >
            {degree.title}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="career-roadmap">
      <div className="header">
        <h1>MargDarshak</h1>
       
      </div>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'class10' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('class10');
            setSelectedStream(null);
          }}
        >
          Class 10th
        </button>
        <button 
          className={`tab ${activeTab === 'class12' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('class12');
            setSelectedStream(null);
          }}
        >
          Class 12th
        </button>
        <button 
          className={`tab ${activeTab === 'college' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('college');
            setSelectedStream(null);
          }}
        >
          College
        </button>
      </div>

      <div className="content">
        {activeTab === 'class10' && renderClass10Content()}
        {activeTab === 'class12' && renderClass12Content()}
        {activeTab === 'college' && renderCollegeContent()}
      </div>
    </div>
  );
};

export default CareerRoadmap;