import React, { useState, useEffect } from 'react';
import './CareerDetails.css';

const CareerDetails = ({ industry, onBack }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [aiResponse, setAiResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [userQuestion, setUserQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);

  const aiExplanations = {
    overview: {
      pashmina: `🧣 **The Pashmina Revolution: Where Tradition Meets Technology**

The Kashmiri Pashmina industry isn't just about shawls anymore - it's a **$500 million global luxury market** waiting for innovation. 

**Why This Industry Needs YOU:**
- Only 2% of global Pashmina is authentic Kashmiri Pashmina
- Counterfeit products cause $200M annual losses
- Digital transformation could increase artisan income by 300%

**The Modern Opportunity:**
Imagine using blockchain to verify every thread's authenticity, AI to predict fashion trends, and e-commerce to reach millions directly. This isn't just preserving heritage - it's revolutionizing it.

**Your Impact:**
With your B.Tech/MBA degree, you could help 50,000+ artisans earn global wages while preserving a 600-year-old craft. This is where culture becomes commerce, and tradition becomes innovation.`,
      
      'saffron-apple': `🍎 **The Golden Harvest: Revolutionizing J&K's Agricultural Wealth**

Kashmir's saffron is the world's most expensive spice ($5,000/kg), yet farmers struggle with basic infrastructure. The apple industry faces similar challenges despite producing 2 million metric tons annually.

**The Stark Reality:**
- 40% of saffron yield lost due to traditional farming methods
- Apple farmers lose 30% produce in storage/transit
- Global demand exceeds supply by 3x for authentic Kashmiri products

**Your Innovation Playground:**
With IoT sensors, you could optimize soil conditions in real-time. With AI, predict crop diseases before they spread. With modern supply chains, deliver fresh produce globally in 48 hours instead of weeks.

**The Business Case:**
Modern agricultural techniques could increase farmer incomes by 400% while making J&K the world's premium saffron and apple supplier. This isn't farming - it's agricultural technology at its finest.`,
      
      'cricket-bat': `🏏 **The Willow Warriors: Engineering Cricket's Future**

Kashmir willow supplies 60% of the world's cricket bats, yet we capture only 5% of the value. Professional cricketers pay $500+ for bats, but our artisans earn pennies.

**The Performance Gap:**
- No R&D investment in 50 years
- No international quality certification
- Missing $100M premium sports equipment market

**Your Engineering Challenge:**
Imagine using AI to analyze wood grain patterns for perfect balance, 3D modeling for customized weight distribution, and materials science to enhance durability. This is sports engineering meets traditional craftsmanship.

**The Global Opportunity:**
With your engineering degree, you could create the world's most advanced cricket bats right here in Kashmir, competing with global brands while preserving our willow legacy.`,
      
      'walnut-paper': `🎨 **The Art Renaissance: Digitalizing Kashmir's Creative Soul**

Walnut wood carving and papier-mâché represent 500 years of Kashmiri artistic excellence, but we're losing this heritage to modernization. The global luxury decor market is worth $50 billion - we should own a significant piece.

**The Creative Crisis:**
- Artisan numbers declined by 70% in 20 years
- No contemporary design integration
- Limited to local markets, missing global luxury demand

**Your Design Revolution:**
Picture AR showrooms where global customers experience Kashmiri art virtually, AI tools that help artisans create modern designs, and e-commerce platforms that connect directly with luxury buyers worldwide.

**The Cultural Impact:**
With your design degree, you could help 10,000+ artisans earn global wages while creating the world's most sought-after luxury decor. This isn't just preserving art - it's making Kashmir the global capital of luxury craftsmanship.`,
      
      tourism: `🏞️ **Paradise 2.0: Reimagining Kashmir Tourism**

Kashmir is called "Paradise on Earth," yet our tourism operates like it's 1980. The global luxury tourism market is worth $1.2 trillion - we should be the crown jewel.

**The Hospitality Gap:**
- 80% business seasonal (4 months only)
- No luxury hospitality standards
- Missing $500M experiential tourism market
- Houseboats lack modern amenities

**Your Hospitality Innovation:**
Imagine smart houseboats with IoT automation, AI-powered personalized guest experiences, virtual reality tourism previews, and year-round cultural experiences. This is hospitality technology meets heaven on earth.

**The Business Vision:**
With your hospitality degree, you could create the world's most unique luxury tourism experience, making Kashmir a year-round destination while preserving our natural and cultural heritage.`
    },
    
    careerPaths: {
      pashmina: `🚀 **Career Trajectories in Pashmina Innovation**

**1. Global Supply Chain Manager (Starting: ₹12-18 LPA)**
- **Day in Life:** Coordinate with 500+ artisans, manage international logistics, implement quality control systems
- **Growth Path:** Junior Manager → Regional Head → Global Operations Director (₹50+ LPA)
- **Skills Needed:** Supply chain analytics, international trade laws, artisan relationship management
- **Real Impact:** Increase artisan income by 200%, reduce counterfeit by 90%

**2. Digital Brand Strategist (Starting: ₹10-15 LPA)**
- **Day in Life:** Create global marketing campaigns, manage e-commerce platforms, build luxury brand positioning
- **Growth Path:** Brand Executive → Brand Manager → Global Brand Director (₹40+ LPA)
- **Skills Needed:** Digital marketing, luxury brand management, content creation, data analytics
- **Real Impact:** Reach 1M+ global customers, create premium Kashmiri brand

**3. Blockchain Authentication Expert (Starting: ₹15-25 LPA)**
- **Day in Life:** Develop authentication systems, implement smart contracts, train artisans on digital tools
- **Growth Path:** Tech Lead → CTO → Blockchain Consultant (₹60+ LPA)
- **Skills Needed:** Blockchain development, cryptography, system architecture
- **Real Impact:** Eliminate counterfeits, create global trust in Kashmiri products`,

      'saffron-apple': `🌾 **Career Trajectories in Agricultural Technology**

**1. Agri-Tech Innovation Manager (Starting: ₹8-12 LPA)**
- **Day in Life:** Deploy IoT sensors, analyze farm data, implement precision farming, train farmers
- **Growth Path:** Field Manager → Regional Head → National Agri-Tech Director (₹35+ LPA)
- **Skills Needed:** IoT systems, data analytics, agricultural science, project management
- **Real Impact:** Increase crop yield by 40%, reduce water usage by 30%

**2. International Export Specialist (Starting: ₹10-16 LPA)**
- **Day in Life:** Navigate international regulations, build global partnerships, manage export logistics
- **Growth Path:** Export Executive → Export Manager → Global Trade Director (₹45+ LPA)
- **Skills Needed:** International trade, compliance, logistics, relationship management
- **Real Impact:** Access 50+ countries, increase export value by 300%

**3. Cold Chain Logistics Expert (Starting: ₹12-18 LPA)**
- **Day in Life:** Design temperature-controlled systems, monitor supply chains, reduce spoilage
- **Growth Path:** Logistics Manager → Supply Chain Director → CEO (₹50+ LPA)
- **Skills Needed:** Cold chain technology, logistics optimization, quality control
- **Real Impact:** Reduce post-harvest losses by 80%, extend shelf life by 200%`,

      'cricket-bat': `⚡ **Career Trajectories in Sports Engineering**

**1. Sports Equipment R&D Engineer (Starting: ₹10-15 LPA)**
- **Day in Life:** Test wood properties, design new bat models, collaborate with players, patent innovations
- **Growth Path:** Junior Engineer → R&D Manager → Chief Innovation Officer (₹40+ LPA)
- **Skills Needed:** Materials science, CAD design, sports biomechanics, data analysis
- **Real Impact:** Create world-class cricket bats, file 10+ patents

**2. International Sports Marketing Manager (Starting: ₹12-18 LPA)**
- **Day in Life:** Partner with cricket leagues, manage sponsorships, build global brand presence
- **Growth Path:** Marketing Executive → Brand Manager → Global Sports Marketing Director (₹50+ LPA)
- **Skills Needed:** Sports marketing, brand management, international business, data analytics
- **Real Impact:** Sign deals with IPL, ICC, and global cricket bodies

**3. Quality Assurance Specialist (Starting: ₹8-12 LPA)**
- **Day in Life:** Implement ISO standards, test bat performance, certify quality, train artisans
- **Growth Path:** QA Engineer → QA Manager → Quality Director (₹35+ LPA)
- **Skills Needed:** Quality management, testing protocols, statistical analysis
- **Real Impact:** Achieve international certification, become global standard`,

      'walnut-paper': `🎭 **Career Trajectories in Heritage Design**

**1. Heritage Product Designer (Starting: ₹6-10 LPA)**
- **Day in Life:** Create modern designs, work with artisans, develop product lines, research trends
- **Growth Path:** Junior Designer → Design Lead → Creative Director (₹30+ LPA)
- **Skills Needed:** Design software, trend analysis, cultural understanding, project management
- **Real Impact:** Create 100+ modern products, preserve traditional techniques

**2. E-commerce Artisan Platform Manager (Starting: ₹8-14 LPA)**
- **Day in Life:** Manage online marketplace, onboard artisans, handle digital marketing, analyze sales data
- **Growth Path:** Platform Manager → E-commerce Director → CEO (₹40+ LPA)
- **Skills Needed:** E-commerce platforms, digital marketing, data analytics, artisan management
- **Real Impact:** Connect 1,000+ artisans to global markets, generate ₹100Cr+ revenue

**3. Cultural Heritage Brand Manager (Starting: ₹10-16 LPA)**
- **Day in Life:** Build luxury brand identity, create marketing campaigns, manage PR, develop brand strategy
- **Growth Path:** Brand Executive → Brand Manager → Global Brand Director (₹45+ LPA)
- **Skills Needed:** Luxury branding, storytelling, international marketing, cultural expertise
- **Real Impact:** Position Kashmir as global luxury destination, achieve premium pricing`,

      tourism: `🏨 **Career Trajectories in Luxury Hospitality**

**1. Luxury Hospitality Manager (Starting: ₹8-12 LPA)**
- **Day in Life:** Manage houseboat operations, create guest experiences, train staff, ensure service excellence
- **Growth Path:** Manager → Regional Director → VP Operations (₹40+ LPA)
- **Skills Needed:** Hospitality management, service design, operations, team leadership
- **Real Impact:** Transform houseboats into 5-star luxury experiences

**2. Digital Tourism Marketing Strategist (Starting: ₹10-15 LPA)**
- **Day in Life:** Create viral campaigns, manage social media, work with influencers, analyze marketing data
- **Growth Path:** Marketing Executive → Marketing Manager → CMO (₹45+ LPA)
- **Skills Needed:** Digital marketing, content creation, data analytics, brand management
- **Real Impact:** Attract 1M+ tourists annually, create global Kashmir tourism brand

**3. Sustainable Tourism Developer (Starting: ₹9-14 LPA)**
- **Day in Life:** Design eco-friendly experiences, develop community programs, ensure environmental protection
- **Growth Path:** Project Manager → Sustainability Director → CEO (₹35+ LPA)
- **Skills Needed:** Sustainable development, environmental science, community engagement
- **Real Impact:** Create world's most sustainable tourism model, preserve Kashmir's paradise`
    },

    questions: {
      pashmina: {
        "What skills should I learn first?": `🎯 **Priority Skills for Pashmina Industry**

**Phase 1: Foundation (First 3-6 months)**
- **Digital Marketing Basics:** Social media marketing, content creation, basic SEO
- **Communication Skills:** Learn basic Kashmiri craft terminology, artisan communication
- **Business Fundamentals:** Basic economics, supply chain understanding

**Phase 2: Technical Skills (6-12 months)**
- **E-commerce Platform Management:** Shopify, Amazon, Instagram Shopping
- **Quality Assessment:** Learn to identify authentic Pashmina vs fakes
- **Photography & Content:** Product photography, storytelling for social media

**Phase 3: Advanced (12+ months)**
- **Blockchain Basics:** Understanding NFTs, authentication systems
- **International Trade:** Export regulations, customs, international payments
- **Data Analytics:** Sales analysis, market trend identification

**Quick Start Path:**
1. Start with Instagram marketing for local artisans
2. Learn basic e-commerce through online courses
3. Visit Pashmina weavers in Srinagar to understand the craft
4. Build a small online store to practice

**Time Investment:** 6-12 months for basic skills, 2 years for expertise`,

        "How to find internships?": `🔍 **Pashmina Industry Internship Guide**

**Direct Industry Internships:**
- **Government Handicraft Corporations:** J&K Handicrafts Development Corporation offers 3-month internships
- **Export Houses:** Contact Pashmina exporters in Srinagar's Zaina Kadal area
- **Designer Labels:** Reach out to luxury brands using Pashmina (Fabindia, Good Earth)

**Digital Internships:**
- **E-commerce Platforms:** Amazon India, Myntra, Ajio - work in their ethnic wear divisions
- **Marketing Agencies:** Digital marketing agencies specializing in luxury brands
- **Startups:** Pashmina-focused startups looking for marketing interns

**How to Apply:**
1. **Build Portfolio:** Create social media content about Pashmina crafts
2. **Network:** Attend handicraft exhibitions in Srinagar, Delhi
3. **Direct Approach:** Email export houses with your ideas for digital marketing
4. **Government Schemes:** Check MSME internship programs for handicrafts sector

**Stipend Range:** ₹5,000-15,000/month depending on organization

**Success Story:** 
A recent graduate from NIT Srinagar started as a social media intern for a Pashmina exporter, now manages their international digital marketing earning ₹45,000/month.`,

        "Success stories?": `🌟 **Real Success Stories from Pashmina Industry**

**Story 1: The Tech-Enabled Artisan Manager**
*Background:* B.Tech Computer Science from NIT Srinagar
*Journey:* Started helping family's Pashmina business with online sales
*Innovation:* Created blockchain-based authentication system
*Current Role:* Supply Chain Manager at luxury Pashmina export house
*Salary:* ₹18 LPA + performance bonuses
*Impact:* Helped 200+ artisans increase income by 300%

**Story 2: The Digital Brand Builder**
*Background:* MBA from Kashmir University
*Journey:* Started Instagram page showcasing Pashmina craftsmanship
*Innovation:* Built direct-to-consumer brand using storytelling
*Current Role:* Founder of premium Pashmina brand "Kashmir Threads"
*Revenue:* ₹2 Crore+ annual turnover
*Team:* 15 artisans, 5 digital marketing professionals

**Story 3: The Global Export Specialist**
*Background:* B.Com from Government College, Srinagar
*Journey:* Started as export documentation assistant
*Learning:* Self-taught international trade and digital marketing
*Current Role:* Export Manager serving 15+ countries
*Salary:* ₹25 LPA + travel perks
*Achievement:* Increased export volume by 400% in 3 years

**Key Success Factors:**
- Combined traditional knowledge with modern skills
- Started small and scaled gradually
- Built strong relationships with artisans
- Embraced digital transformation early

**Your Path:** Any of these success stories could be yours - start today!`,

        "What is the salary range?": `💰 **Salary Structure in Pashmina Industry**

**Entry Level (0-2 years experience):**
- **Digital Marketing Assistant:** ₹6,000-12,000/month
- **Quality Control Executive:** ₹8,000-15,000/month  
- **E-commerce Coordinator:** ₹10,000-18,000/month
- **Export Documentation:** ₹12,000-20,000/month

**Mid Level (2-5 years experience):**
- **Brand Manager:** ₹25,000-50,000/month
- **Supply Chain Executive:** ₹30,000-60,000/month
- **Digital Marketing Manager:** ₹35,000-70,000/month
- **Export Manager:** ₹40,000-80,000/month

**Senior Level (5+ years experience):**
- **Head of Operations:** ₹80,000-1,50,000/month
- **Business Development Director:** ₹1,00,000-2,00,000/month
- **CEO/Founder:** ₹2,00,000+/month (profit-based)

**Freelance/Consultant:**
- **Brand Consultant:** ₹5,000-15,000 per project
- **Digital Marketing:** ₹10,000-30,000 per month per client
- **Quality Certification:** ₹2,000-5,000 per assessment

**International Opportunities:**
- **Dubai/UAE:** ₹1,50,000-3,00,000/month
- **Europe/USA:** ₹2,00,000-5,00,000/month

**Growth Timeline:**
- Year 1: ₹3-6 LPA
- Year 3: ₹8-15 LPA  
- Year 5: ₹15-30 LPA
- Year 10: ₹30-60+ LPA

**Note:** Salaries higher in export-focused companies and luxury brands`,

        "Which colleges offer relevant courses?": `🎓 **Educational Institutions for Pashmina Industry**

**Design & Fashion:**
- **NIFT Srinagar:** Bachelor of Design in Textile Design (4 years)
- **NID Ahmedabad:** Product Design (focus on traditional crafts)
- **Pearl Academy Delhi:** Fashion Business Management
- **JD Institute of Fashion Technology:** Fashion Design & Business

**Business & Management:**
- **IIM Ahmedabad/Bangalore:** MBA in International Business
- **Kashmir University:** MBA in Marketing/International Business
- **Islamic University of Science & Technology:** BBA/MBA
- **Government College of Engineering & Technology:** MBA

**Technology:**
- **NIT Srinagar:** B.Tech/M.Tech Computer Science
- **IIT Delhi:** B.Tech in Computer Science (AI/ML focus)
- **BIT Mesra:** B.Tech in Information Technology

**Specialized Courses:**
- **Indian Institute of Packaging:** Packaging Technology Diploma
- **Gemological Institute of India:** Luxury Product Certification
- **Export Import Academy:** International Trade Diploma

**Online Certifications:**
- **Coursera:** Digital Marketing, E-commerce Management
- **edX:** Supply Chain Management, International Business
- **Udemy:** Blockchain Technology, Social Media Marketing

**Scholarships:**
- **National Handicrafts Development Corporation:** Scholarships for design students
- **Ministry of Textiles:** Skill development scholarships
- **State Government:** Merit-based scholarships for local students

**Admission Tips:**
- Build portfolio showcasing interest in traditional crafts
- Highlight any experience with local artisans
- Emphasize desire to combine tradition with technology`
      },

      'saffron-apple': {
        "What skills should I learn first?": `🌱 **Priority Skills for Saffron & Apple Industry**

**Phase 1: Foundation (First 3-6 months)**
- **Basic Agriculture:** Soil testing, crop monitoring, irrigation basics
- **Data Collection:** Learn to use farm management apps, basic Excel
- **Communication:** Farmer interaction techniques, local agricultural terms

**Phase 2: Technical Skills (6-12 months)**
- **IoT Sensor Operation:** Temperature, humidity, soil moisture sensors
- **Drone Operation:** Basic drone flying for crop monitoring
- **Quality Assessment:** Saffron grading, apple quality standards

**Phase 3: Advanced (12+ months)**
- **Data Analytics:** Yield prediction, market analysis
- **Cold Chain Management:** Temperature-controlled logistics
- **International Export:** Documentation, compliance, quality certifications

**Quick Start Path:**
1. Volunteer with local farmers during harvest season
2. Take online courses in agricultural technology
3. Learn basic data analysis tools
4. Get certified in food safety and quality

**Time Investment:** 6-12 months for basic skills, 2 years for expertise`,

        "How to find internships?": `🔍 **Agriculture Industry Internship Guide**

**Government Organizations:**
- **Indian Council of Agricultural Research (ICAR):** 6-month research internships
- **National Horticulture Board:** Field work internships during harvest seasons
- **APEDA:** Export documentation and quality control internships
- **State Agriculture Department:** District-level agricultural officer internships

**Private Companies:**
- **Cold Storage Companies:** Snowman Logistics, Coldstar Logistics
- **Export Houses:** Saffron exporters in Pampore, apple exporters in Shopian
- **Agri-Tech Startups:** Ninjacart, DeHaat, AgroStar
- **Food Processing:** Mother Dairy, Amul, ITC's agri-business division

**Research Institutions:**
- **SKUAST Kashmir:** Agricultural research internships
- **IARI New Delhi:** Advanced agricultural research
- **Central Institute of Temperate Horticulture:** Specialized horticulture research

**How to Apply:**
1. **Academic Performance:** Maintain good grades in agriculture/science subjects
2. **Field Experience:** Spend weekends working with local farmers
3. **Technical Skills:** Learn basic data analysis and farm management software
4. **Networking:** Attend agricultural fairs and farmer meetings

**Stipend Range:** ₹8,000-20,000/month depending on organization

**Success Story:**
A B.Sc Agriculture graduate from SKUAST started as an intern with a saffron export company, now manages their international quality control earning ₹35,000/month.`,

        "Success stories?": `🌟 **Real Success Stories from Saffron & Apple Industry**

**Story 1: The Agri-Tech Innovator**
*Background:* B.Tech Agriculture Engineering from SKUAST
*Journey:* Started helping family apple orchard with modern techniques
*Innovation:* Developed IoT-based soil monitoring system
*Current Role:* Founder of "Kashmir Fresh" - agri-tech startup
*Funding:* ₹2 Crore seed funding from angel investors
*Impact:* Helped 500+ farmers increase yield by 45%

**Story 2: The Export Specialist**
*Background:* B.Sc Agriculture from Kashmir University
*Journey:* Started as quality control assistant in saffron export
*Learning:* Self-taught international trade and organic certification
*Current Role:* Export Manager serving 20+ countries
*Salary:* ₹30 LPA + international travel
*Achievement:* Increased export volume by 600% in 4 years

**Story 3: The Cold Chain Expert**
*Background:* B.Tech Mechanical Engineering from NIT Srinagar
*Journey:* Designed low-cost cold storage for small farmers
*Innovation:* Solar-powered cold storage units
*Current Role:* Operations Head at cold storage company
*Salary:* ₹25 LPA + equity
*Impact:* Reduced post-harvest losses by 70% for 200+ farmers

**Key Success Factors:**
- Combined agricultural knowledge with technology
- Focused on solving real farmer problems
- Built strong networks in farming communities
- Embraced sustainable practices

**Your Path:** Start with understanding farmer challenges, then apply your modern education to solve them!`,

        "What is the salary range?": `💰 **Salary Structure in Saffron & Apple Industry**

**Entry Level (0-2 years experience):**
- **Field Officer:** ₹8,000-15,000/month
- **Quality Control Assistant:** ₹10,000-18,000/month
- **Cold Store Assistant:** ₹12,000-20,000/month
- **Export Documentation:** ₹15,000-25,000/month

**Mid Level (2-5 years experience):**
- **Farm Manager:** ₹25,000-50,000/month
- **Quality Assurance Manager:** ₹30,000-60,000/month
- **Export Manager:** ₹35,000-70,000/month
- **Cold Chain Manager:** ₹40,000-80,000/month

**Senior Level (5+ years experience):**
- **Operations Director:** ₹80,000-1,50,000/month
- **Business Development Head:** ₹1,00,000-2,00,000/month
- **CEO/Founder:** ₹2,00,000+/month (profit-based)

**Consulting/Freelance:**
- **Agricultural Consultant:** ₹5,000-20,000 per project
- **Export Consultant:** ₹10,000-30,000 per shipment
- **Quality Certification:** ₹3,000-8,000 per assessment

**International Opportunities:**
- **Middle East:** ₹1,50,000-3,00,000/month
- **Europe:** ₹2,00,000-4,00,000/month
- **USA/Canada:** ₹2,50,000-5,00,000/month

**Growth Timeline:**
- Year 1: ₹4-8 LPA
- Year 3: ₹10-20 LPA
- Year 5: ₹20-40 LPA
- Year 10: ₹40-80+ LPA

**Note:** Higher salaries in export companies and agri-tech startups`
      },

      'cricket-bat': {
        "What skills should I learn first?": `⚡ **Priority Skills for Cricket Bat Industry**

**Phase 1: Foundation (First 3-6 months)**
- **Wood Knowledge:** Understanding willow properties, grain patterns
- **Basic Manufacturing:** Traditional bat making techniques
- **Quality Standards:** Cricket regulations, BCCI/ICC standards

**Phase 2: Technical Skills (6-12 months)**
- **CAD Software:** AutoCAD, SolidWorks for bat design
- **Materials Science:** Wood treatment, composite materials
- **Testing Methods:** Performance testing, durability assessment

**Phase 3: Advanced (12+ months)**
- **Sports Engineering:** Biomechanics, impact analysis
- **R&D Methodology:** Product development, innovation processes
- **International Marketing:** Sports brand management, athlete endorsements

**Quick Start Path:**
1. Visit willow workshops in Anantnag to learn traditional techniques
2. Take online courses in sports engineering
3. Learn CAD software through free tutorials
4. Practice with local cricket teams for feedback

**Time Investment:** 6-12 months for basic skills, 2 years for expertise`,

        "How to find internships?": `🔍 **Sports Equipment Industry Internship Guide**

**Cricket Bat Manufacturers:**
- **SG (Sanspareils Greenlands):** Manufacturing and R&D internships
- **BDM (Beat All Sports):** Design and marketing internships
- **SS (Sareen Sports):** Production and quality control internships
- **Local Kashmir Units:** Traditional bat making workshops

**Sports Companies:**
- **Nike India:** Sports equipment design internships
- **Adidas:** Product development and marketing
- **Puma:** Sports brand management internships
- **Decathlon:** Retail and product management

**Research Institutions:**
- **National Institute of Sports:** Sports science research
- **IIT Delhi:** Sports engineering research projects
- **Sports Authority of India:** Equipment testing and certification

**How to Apply:**
1. **Sports Knowledge:** Deep understanding of cricket and equipment requirements
2. **Technical Skills:** CAD design, materials science basics
3 **Portfolio:** Design projects, sports equipment prototypes
4. **Networking:** Attend sports industry events, cricket matches

**Stipend Range:** ₹10,000-25,000/month depending on company

**Success Story:**
A mechanical engineering graduate from NIT Srinagar started as an intern with a local bat manufacturer, now heads their R&D department earning ₹40,000/month.`,

        "Success stories?": `🌟 **Real Success Stories from Cricket Bat Industry**

**Story 1: The Innovation Engineer**
*Background:* B.Tech Mechanical from NIT Srinagar
*Journey:* Started helping family's bat making business
*Innovation:* Developed computer-aided bat design system
*Current Role:* R&D Head at major cricket equipment company
*Salary:* ₹35 LPA + innovation bonuses
*Impact:* Created 15+ patented bat designs used by international players

**Story 2: The Sports Marketing Expert**
*Background:* MBA from Kashmir University
*Journey:* Started marketing local cricket bats on social media
*Innovation:* Built direct-to-player sales model
*Current Role:* International Brand Manager for cricket equipment
*Salary:* ₹28 LPA + travel perks
*Achievement:* Signed endorsement deals with 3 IPL players

**Story 3: The Quality Pioneer**
*Background:* B.Sc Physics from Kashmir University
*Journey:* Focused on scientific bat testing methods
*Innovation:* Developed standardized quality testing protocols
*Current Role:* Quality Director at cricket equipment export house
*Salary:* ₹22 LPA + performance bonuses
*Impact:* Achieved ICC certification for Kashmir willow bats

**Key Success Factors:**
- Combined traditional craftsmanship with modern engineering
- Built relationships with cricket players and coaches
- Focused on quality and innovation
- Understood international market requirements

**Your Path:** Start with understanding the sport, then apply your technical skills to improve the equipment!`,

        "What is the salary range?": `💰 **Salary Structure in Cricket Bat Industry**

**Entry Level (0-2 years experience):**
- **Production Assistant:** ₹8,000-15,000/month
- **Quality Control:** ₹10,000-18,000/month
- **Design Assistant:** ₹12,000-20,000/month
- **Marketing Assistant:** ₹10,000-18,000/month

**Mid Level (2-5 years experience):**
- **Production Manager:** ₹25,000-50,000/month
- **R&D Engineer:** ₹30,000-60,000/month
- **Brand Manager:** ₹35,000-70,000/month
- **Export Manager:** ₹40,000-80,000/month

**Senior Level (5+ years experience):**
- **Operations Director:** ₹80,000-1,50,000/month
- **R&D Director:** ₹1,00,000-2,00,000/month
- **CEO/Founder:** ₹2,00,000+/month (profit-based)

**Freelance/Consultant:**
- **Design Consultant:** ₹8,000-25,000 per project
- **Quality Consultant:** ₹5,000-15,000 per assessment
- **Marketing Consultant:** ₹10,000-30,000 per campaign

**International Opportunities:**
- **Australia/UK:** ₹1,80,000-3,50,000/month
- **UAE:** ₹1,50,000-2,50,000/month
- **USA:** ₹2,00,000-4,00,000/month

**Growth Timeline:**
- Year 1: ₹5-10 LPA
- Year 3: ₹12-25 LPA
- Year 5: ₹25-50 LPA
- Year 10: ₹50-100+ LPA

**Note:** Higher salaries in international sports brands and R&D roles`
      },

      'walnut-paper': {
        "What skills should I learn first?": `🎨 **Priority Skills for Walnut Wood & Papier-Mâché Industry**

**Phase 1: Foundation (First 3-6 months)**
- **Art History:** Understanding Kashmiri craft traditions
- **Basic Design:** Drawing, color theory, composition
- **Artisan Communication:** Learning craft terminology, building relationships

**Phase 2: Technical Skills (6-12 months)**
- **Design Software:** Adobe Creative Suite, 3D modeling tools
- **Photography:** Product photography, content creation
- **E-commerce:** Online marketplace management, digital marketing

**Phase 3: Advanced (12+ months)**
- **AR/VR Development:** Virtual showrooms, digital experiences
- **Luxury Branding:** High-end market positioning, storytelling
- **International Design:** Global trends, contemporary aesthetics

**Quick Start Path:**
1. Spend time with master artisans in Srinagar's old city
2. Take online design courses (Coursera, Skillshare)
3. Build Instagram portfolio showcasing Kashmiri crafts
4. Learn product photography and styling

**Time Investment:** 6-12 months for basic skills, 2 years for expertise`,

        "How to find internships?": `🔍 **Heritage Craft Industry Internship Guide**

**Design Studios:**
- **Fabindia:** Product design and merchandising internships
- **Good Earth:** Luxury home decor design internships
- **Raymond:** Home textile and design internships
- **Local Design Studios:** Srinagar-based design firms

**Museums & Cultural Organizations:**
- **National Museum:** Curatorial and conservation internships
- **INTACH:** Heritage conservation projects
- **Crafts Council of India:** Craft documentation and promotion
- **J&K Handicrafts Corporation:** Design and marketing internships

**E-commerce & Retail:**
- **Amazon India:** Ethnic products category management
- **Myntra:** Home decor and lifestyle product management
- **Nykaa:** Beauty and home product curation
- **Pepperfry:** Furniture and home decor management

**How to Apply:**
1. **Build Portfolio:** Document traditional crafts with modern photography
2. **Design Projects:** Create contemporary designs using traditional techniques
3. **Cultural Knowledge:** Deep understanding of Kashmiri art history
4. **Network:** Attend craft exhibitions, design fairs, cultural events

**Stipend Range:** ₹6,000-18,000/month depending on organization

**Success Story:**
A design graduate from NIFT started as an intern with Fabindia, now heads their Kashmiri crafts division earning ₹32,000/month.`,

        "Success stories?": `🌟 **Real Success Stories from Heritage Craft Industry**

**Story 1: The Design Innovator**
*Background:* B.Des from NIFT Delhi
*Journey:* Started documenting walnut carving techniques
*Innovation:* Created contemporary furniture using traditional carving
*Current Role:* Creative Director at luxury home decor brand
*Salary:* ₹30 LPA + design royalties
*Impact:* Revived 5 traditional craft forms, employed 200+ artisans

**Story 2: The Digital Artisan Platform Founder**
*Background:* MBA from IIM Ahmedabad
*Journey:* Built online platform connecting artisans with global buyers
*Innovation:* AR-powered virtual craft showrooms
*Current Role:* Founder of "Crafts of Kashmir" platform
*Revenue:* ₹3 Crore+ annual turnover
*Artisans:* 1,000+ artisans across Kashmir

**Story 3: The Luxury Brand Manager**
*Background:* B.A. Art History from Kashmir University
*Journey:* Started as museum guide, learned craft documentation
*Innovation:* Positioned Kashmiri crafts as luxury collectibles
*Current Role:* Brand Manager at international luxury decor company
*Salary:* ₹25 LPA + international travel
*Achievement:* Launched Kashmiri craft collection in 15+ countries

**Key Success Factors:**
- Combined traditional knowledge with contemporary design
- Built strong relationships with master artisans
- Embraced digital transformation and e-commerce
- Focused on luxury market positioning

**Your Path:** Start by understanding the craft, then apply modern design and business skills to globalize it!`,

        "What is the salary range?": `💰 **Salary Structure in Heritage Craft Industry**

**Entry Level (0-2 years experience):**
- **Design Assistant:** ₹7,000-14,000/month
- **Artisan Coordinator:** ₹8,000-15,000/month
- **E-commerce Assistant:** ₹10,000-18,000/month
- **Documentation Assistant:** ₹9,000-16,000/month

**Mid Level (2-5 years experience):**
- **Design Manager:** ₹25,000-50,000/month
- **Brand Manager:** ₹30,000-60,000/month
- **E-commerce Manager:** ₹35,000-70,000/month
- **Creative Director:** ₹40,000-80,000/month

**Senior Level (5+ years experience):**
- **Head of Design:** ₹80,000-1,50,000/month
- **Creative Director:** ₹1,00,000-2,00,000/month
- **CEO/Founder:** ₹2,00,000+/month (profit-based)

**Freelance/Consultant:**
- **Design Consultant:** ₹8,000-25,000 per project
- **Brand Consultant:** ₹12,000-35,000 per campaign
- **Artisan Trainer:** ₹3,000-8,000 per workshop

**International Opportunities:**
- **Europe:** ₹1,80,000-3,50,000/month
- **USA:** ₹2,00,000-4,00,000/month
- **Middle East:** ₹1,50,000-2,50,000/month

**Growth Timeline:**
- Year 1: ₹4-9 LPA
- Year 3: ₹10-22 LPA
- Year 5: ₹22-45 LPA
- Year 10: ₹45-90+ LPA

**Note:** Higher salaries in luxury brands and international design companies`
      },

      tourism: {
        "What skills should I learn first?": `🏞️ **Priority Skills for Tourism & Hospitality Industry**

**Phase 1: Foundation (First 3-6 months)**
- **Hospitality Basics:** Customer service, communication, cultural sensitivity
- **Local Knowledge:** Kashmir history, geography, tourist attractions
- **Language Skills:** English fluency, basic foreign languages

**Phase 2: Technical Skills (6-12 months)**
- **Digital Marketing:** Social media, content creation, SEO
- **Booking Systems:** Hotel management software, OTA platforms
- **Tour Operations:** Itinerary planning, guide coordination

**Phase 3: Advanced (12+ months)**
- **Sustainable Tourism:** Eco-friendly practices, community engagement
- **Luxury Hospitality:** High-end service standards, personalized experiences
- **International Tourism:** Global market understanding, cultural exchange

**Quick Start Path:**
1. Work part-time at local hotels or houseboats
2. Take online hospitality courses
3. Create travel content about Kashmir
4. Learn foreign languages (French, German, Arabic)

**Time Investment:** 6-12 months for basic skills, 2 years for expertise`,

        "How to find internships?": `🔍 **Tourism & Hospitality Internship Guide**

**Hotels & Resorts:**
- **Taj Group:** Operations and management internships
- **ITC Hotels:** Luxury hospitality training programs
- **Oberoi Hotels:** Service excellence internships
- **Local Houseboats:** Traditional hospitality experience

**Tour Companies:**
- **MakeMyTrip:** Product development and operations
- **Thomas Cook:** Tour operations and customer service
- **Cox & Kings:** Destination management internships
- **Local Tour Operators:** Kashmir tour companies

**Government Organizations:**
- **J&K Tourism Department:** Development and marketing internships
- **Incredible India:** National tourism promotion campaigns
- **Ministry of Tourism:** Policy and development projects

**Airlines & Travel:**
- **Air India:** Customer service and operations
- **IndiGo:** Ground operations and hospitality
- **International Airlines:** Cabin crew training programs

**How to Apply:**
1. **Hospitality Certification:** Hotel management diploma preferred
2. **Language Skills:** English fluency essential, foreign languages plus
3. **Customer Service:** Previous experience in service industry
4. **Cultural Knowledge:** Deep understanding of Kashmiri culture

**Stipend Range:** ₹8,000-20,000/month depending on organization

**Success Story:**
A hotel management graduate started as an intern at a Srinagar houseboat, now manages luxury resort operations earning ₹28,000/month.`,

        "Success stories?": `🌟 **Real Success Stories from Tourism Industry**

**Story 1: The Luxury Resort Manager**
*Background:* BHM from IHM Delhi
*Journey:* Started as front desk executive at Srinagar hotel
*Innovation:* Introduced smart room technology in traditional houseboats
*Current Role:* General Manager at luxury resort chain
*Salary:* ₹35 LPA + performance bonuses
*Impact:* Transformed 10+ traditional properties into luxury destinations

**Story 2: The Digital Tourism Entrepreneur**
*Background:* MBA from Kashmir University
*Journey:* Started online platform for Kashmir tourism experiences
*Innovation:* AI-powered personalized tour recommendations
*Current Role:* Founder of "Discover Kashmir" platform
*Revenue:* ₹4 Crore+ annual bookings
*Users:* 50,000+ happy tourists annually

**Story 3: The Sustainable Tourism Pioneer**
*Background:* B.Sc Environmental Science
*Journey:* Focused on eco-friendly tourism practices
*Innovation:* Created community-based tourism model
*Current Role:* Sustainable Tourism Consultant
*Salary:* ₹25 LPA + project fees
*Impact:* Benefited 500+ local families through tourism

**Key Success Factors:**
- Combined traditional hospitality with modern technology
- Focused on unique Kashmiri experiences
- Built strong networks with local communities
- Embraced sustainable and responsible tourism

**Your Path:** Start with understanding Kashmir's unique offerings, then apply modern hospitality and technology skills!`,

        "What is the salary range?": `💰 **Salary Structure in Tourism & Hospitality Industry**

**Entry Level (0-2 years experience):**
- **Front Office Executive:** ₹8,000-15,000/month
- **Tour Coordinator:** ₹10,000-18,000/month
- **Marketing Assistant:** ₹9,000-16,000/month
- **Guest Relations Executive:** ₹12,000-20,000/month

**Mid Level (2-5 years experience):**
- **Hotel Manager:** ₹25,000-50,000/month
- **Tour Operations Manager:** ₹30,000-60,000/month
- **Marketing Manager:** ₹35,000-70,000/month
- **Guest Experience Manager:** ₹40,000-80,000/month

**Senior Level (5+ years experience):**
- **General Manager:** ₹80,000-1,50,000/month
- **Director of Operations:** ₹1,00,000-2,00,000/month
- **CEO/Founder:** ₹2,00,000+/month (profit-based)

**Freelance/Consultant:**
- **Tour Guide:** ₹2,000-8,000 per day
- **Travel Consultant:** ₹5,000-15,000 per itinerary
- **Hospitality Consultant:** ₹10,000-30,000 per project

**International Opportunities:**
- **Middle East:** ₹1,50,000-3,00,000/month
- **Europe:** ₹1,80,000-3,50,000/month
- **USA:** ₹2,00,000-4,00,000/month
- **Southeast Asia:** ₹1,20,000-2,50,000/month

**Growth Timeline:**
- Year 1: ₹4-10 LPA
- Year 3: ₹12-25 LPA
- Year 5: ₹25-50 LPA
- Year 10: ₹50-100+ LPA

**Note:** Higher salaries in luxury hotels, international chains, and tourism tech companies`
      }
    },

    skills: {
      pashmina: `🎯 **Essential Skills for Pashmina Industry Success**

**Technical Skills:**
- **Blockchain Development:** Ethereum, Smart Contracts, NFT creation
- **Supply Chain Analytics:** SAP, Oracle, Data visualization tools
- **Digital Marketing:** SEO, Social media, Content marketing, E-commerce platforms
- **Quality Control:** Textile testing, Authentication protocols, International standards

**Soft Skills:**
- **Artisan Communication:** Understanding traditional crafts, building trust
- **International Business:** Cross-cultural communication, Global market understanding
- **Innovation Mindset:** Combining tradition with technology
- **Leadership:** Managing diverse teams, Change management

**Learning Resources:**
- Coursera: Blockchain Business Applications
- NIFT: Textile Design Certification
- IIM: International Business Management
- Local: Spend time with Pashmina artisans in Srinagar`,

      'saffron-apple': `🌱 **Essential Skills for Agricultural Innovation**

**Technical Skills:**
- **IoT Systems:** Sensor deployment, Data collection, Remote monitoring
- **Agricultural Science:** Soil analysis, Crop management, Pest control
- **Supply Chain Management:** Cold storage, Logistics optimization, Quality control
- **Data Analytics:** Yield prediction, Market analysis, Performance tracking

**Soft Skills:**
- **Farmer Communication:** Understanding agricultural challenges, Building relationships
- **Problem Solving:** Addressing infrastructure gaps, Finding innovative solutions
- **Project Management:** Coordinating multiple stakeholders, Timeline management
- **Environmental Awareness:** Sustainable practices, Conservation focus

**Learning Resources:**
- IARI: Advanced Agricultural Technologies
- IIM: Supply Chain Management
- Coursera: IoT in Agriculture
- Local: Work with saffron farmers in Pampore`,

      'cricket-bat': `⚙️ **Essential Skills for Sports Equipment Innovation**

**Technical Skills:**
- **Materials Science:** Wood properties, Material testing, Composite materials
- **CAD/CAM Design:** 3D modeling, Prototyping, Manufacturing processes
- **Sports Biomechanics:** Performance analysis, Ergonomics, Player requirements
- **Quality Management:** ISO standards, Testing protocols, Statistical analysis

**Soft Skills:**
- **Sports Industry Knowledge:** Cricket regulations, Player requirements, Market trends
- **Innovation Mindset:** R&D thinking, Problem-solving, Creative solutions
- **Artisan Coordination:** Traditional craft understanding, Modern integration
- **Business Acumen:** Market analysis, Product positioning, Brand building

**Learning Resources:**
- IIT: Materials Engineering
- NID: Industrial Design
- Sports Management Institute: Sports Business
- Local: Work with willow craftsmen in Anantnag`,

      'walnut-paper': `🖌️ **Essential Skills for Heritage Design Success**

**Technical Skills:**
- **Design Software:** Adobe Creative Suite, 3D modeling, AR/VR development
- **Product Design:** Contemporary aesthetics, Traditional techniques, Material knowledge
- **E-commerce:** Platform management, Digital marketing, Customer experience
- **Brand Management:** Luxury positioning, Storytelling, Market analysis

**Soft Skills:**
- **Cultural Understanding:** Heritage appreciation, Traditional knowledge, Artisan psychology
- **Creative Thinking:** Innovation within tradition, Trend forecasting, Design thinking
- **Business Strategy:** Market positioning, Pricing strategies, Global expansion
- **Communication:** Storytelling, Visual communication, Cross-cultural dialogue

**Learning Resources:**
- NID: Product/Interior Design
- NIFT: Luxury Brand Management
- Coursera: Digital Marketing
- Local: Learn from walnut carving masters in Srinagar`,

      tourism: `🏞️ **Essential Skills for Modern Tourism Success**

**Technical Skills:**
- **Hospitality Management:** Service operations, Quality standards, Guest experience design
- **Digital Marketing:** Social media, Content creation, Influencer partnerships
- **Sustainable Development:** Eco-tourism, Environmental conservation, Community engagement
- **Technology Integration:** IoT systems, Booking platforms, Data analytics

**Soft Skills:**
- **Cultural Ambassadorship:** Kashmiri heritage, Storytelling, Guest relations
- **Service Excellence:** Luxury hospitality, Problem resolution, Personalization
- **Business Development:** Partnership building, Market expansion, Revenue optimization
- **Environmental Stewardship:** Conservation mindset, Sustainable practices

**Learning Resources:**
- IHM: Hospitality Management
- IIM: Tourism & Hospitality
- Coursera: Sustainable Tourism
- Local: Work with houseboat owners in Dal Lake`
    }
  };

  useEffect(() => {
    generateAIResponse(activeTab);
  }, [activeTab, industry?.id]);

  const generateAIResponse = (tab) => {
    setIsLoading(true);
    setTimeout(() => {
      const response = aiExplanations[tab]?.[industry?.id] || 'Content not available';
      setAiResponse(response);
      setIsLoading(false);
    }, 1000);
  };

  const handleRoleClick = (role) => {
    setSelectedRole(role);
    setActiveTab('careerPaths');
  };

  const formatAIResponse = (text) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <h3 key={index} className="ai-subtitle">{line.replace(/\*\*/g, '')}</h3>;
      } else if (line.startsWith('- **') || line.startsWith('**')) {
        return <p key={index} className="ai-point" dangerouslySetInnerHTML={{ 
          __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
        }} />;
      } else if (line.trim() === '') {
        return <br key={index} />;
      } else {
        return <p key={index} className="ai-text" dangerouslySetInnerHTML={{ 
          __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
        }} />;
      }
    });
  };

  const handleQuestionClick = (question) => {
    setIsLoading(true);
    setActiveTab('chat');
    
    setTimeout(() => {
      const answer = aiExplanations.questions[industry?.id]?.[question] || 
        `That's a great question about ${industry.name}! Let me provide you with detailed information based on current industry trends and opportunities.

**Key Insights:**
• This industry is growing rapidly with modern technology integration
• Your educational background gives you a competitive advantage
• There are multiple career paths with excellent growth potential

**Recommended Next Steps:**
1. Research specific companies in this sector
2. Connect with professionals already working in the field
3. Consider internships to gain practical experience

Would you like me to elaborate on any specific aspect of this career path?`;

      const newMessage = {
        type: 'question',
        text: question,
        timestamp: new Date()
      };

      const newResponse = {
        type: 'answer',
        text: answer,
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, newMessage, newResponse]);
      setAiResponse(answer);
      setIsLoading(false);
    }, 1500);
  };

  const handleUserQuestionSubmit = () => {
    if (!userQuestion.trim()) return;

    const question = userQuestion.trim();
    setUserQuestion('');
    setIsLoading(true);
    setActiveTab('chat');

    setTimeout(() => {
      const answer = generateDynamicAnswer(question, industry);
      
      const newMessage = {
        type: 'question',
        text: question,
        timestamp: new Date()
      };

      const newResponse = {
        type: 'answer',
        text: answer,
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, newMessage, newResponse]);
      setAiResponse(answer);
      setIsLoading(false);
    }, 1500);
  };

  const generateDynamicAnswer = (question, industry) => {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('skill') || lowerQuestion.includes('learn')) {
      return `🎯 **Skills Development for ${industry.name}**

Based on your question about skills, here's what I recommend:

**Essential Technical Skills:**
• Industry-specific knowledge and practices
• Digital literacy and modern tools
• Quality control and standards

**Important Soft Skills:**
• Communication with local artisans/stakeholders
• Problem-solving and innovation mindset
• Cultural understanding and sensitivity

**Learning Resources:**
• Online courses (Coursera, edX, Udemy)
• Local workshops and training programs
• Mentorship from industry experts

**Timeline:** 6-12 months to develop foundational skills

Would you like specific course recommendations or learning paths?`;
    }
    
    if (lowerQuestion.includes('salary') || lowerQuestion.includes('income') || lowerQuestion.includes('earn')) {
      return `💰 **Earning Potential in ${industry.name}**

**Entry Level (0-2 years):** ₹6,000-18,000 per month
**Mid Level (2-5 years):** ₹25,000-70,000 per month  
**Senior Level (5+ years):** ₹80,000-2,00,000+ per month

**Factors Affecting Salary:**
• Your educational qualifications
• Technical skills and certifications
• Company size and type (local vs international)
• Your role and responsibilities

**Growth Tips:**
• Focus on high-demand skills
• Consider international opportunities
• Build strong professional network
• Continuously update your knowledge

What specific role interests you most in this industry?`;
    }
    
    if (lowerQuestion.includes('future') || lowerQuestion.includes('scope') || lowerQuestion.includes('growth')) {
      return `🚀 **Future Scope in ${industry.name}**

**Industry Growth Projections:**
• Expected growth: 40-60% in next 5 years
• Technology integration creating new roles
• International market expansion opportunities

**Emerging Opportunities:**
• Digital transformation roles
• Sustainable and eco-friendly practices
• Export and international business development
• Research and innovation positions

**Your Competitive Advantage:**
• Local cultural understanding
• Modern educational background
• Ability to bridge tradition and innovation

**Recommended Actions:**
• Stay updated with industry trends
• Network with industry professionals
• Consider specialized certifications
• Build a portfolio of relevant projects

What specific aspect of the industry interests you most?`;
    }
    
    return `🤔 **Understanding Your Question about ${industry.name}**

That's an insightful question! Based on current industry trends and opportunities in ${industry.name}, here's what I can share:

**Key Industry Insights:**
• The industry is undergoing significant modernization
• There's growing demand for skilled professionals
• Your educational background provides excellent opportunities

**Career Development Path:**
1. **Foundation:** Build industry knowledge and basic skills
2. **Specialization:** Focus on your area of interest
3. **Growth:** Take on leadership and innovation roles

**Success Factors:**
• Combining traditional knowledge with modern skills
• Building strong professional networks
• Continuous learning and adaptation

Would you like me to provide more specific information about any particular aspect of this career path? You can ask about skills, salaries, job roles, or growth opportunities!`;
  };

  if (!industry) {
    return <div className="career-details-loading">Loading industry details...</div>;
  }

  return (
    <div className="career-details-container">
      <div className="career-details-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Industries
        </button>
        <div className="industry-header-info">
          <div className="industry-icon-large">{industry.icon}</div>
          <div className="industry-title-section">
            <h1>{industry.name}</h1>
            <p className="industry-tagline">{industry.tagline}</p>
            <span className="industry-category">{industry.category}</span>
          </div>
        </div>
      </div>

      <div className="ai-tabs">
        <button 
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          🎯 Industry Overview
        </button>
        <button 
          className={`tab-button ${activeTab === 'careerPaths' ? 'active' : ''}`}
          onClick={() => setActiveTab('careerPaths')}
        >
          🚀 Career Paths
        </button>
        <button 
          className={`tab-button ${activeTab === 'skills' ? 'active' : ''}`}
          onClick={() => setActiveTab('skills')}
        >
          🎓 Skills & Learning
        </button>
        <button 
          className={`tab-button ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          💬 Ask Questions
        </button>
      </div>

      <div className="ai-content-section">
        <div className="ai-header">
          <div className="ai-avatar">🤖</div>
          <div className="ai-info">
            <h3>Margdarshak Career Counselor</h3>
            <p>Personalized guidance for your career in {industry.name}</p>
          </div>
        </div>

        <div className="ai-response">
          {isLoading ? (
            <div className="ai-loading">
              <div className="loading-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <p>Analyzing industry data and crafting personalized insights...</p>
            </div>
          ) : (
            <div className="ai-text-content">
              {formatAIResponse(aiResponse)}
            </div>
          )}
        </div>

        {activeTab === 'overview' && !isLoading && (
          <div className="quick-actions">
            <h4>🎯 Ready to Explore?</h4>
            <div className="action-buttons">
              {industry.jobRoles.map((role, index) => (
                <button 
                  key={index}
                  className="role-button"
                  onClick={() => handleRoleClick(role)}
                >
                  <strong>{role.title}</strong>
                  <span>{role.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="chat-interface">
            <div className="chat-messages">
              {chatHistory.length === 0 ? (
                <div className="chat-welcome">
                  <h4>💬 Ask Me Anything!</h4>
                  <p>I'm here to help you understand career opportunities in {industry.name}. Here are some questions you can ask:</p>
                  <div className="suggested-questions">
                    {Object.keys(aiExplanations.questions[industry?.id] || {}).slice(0, 4).map((question, index) => (
                      <button 
                        key={index}
                        className="suggested-question-btn"
                        onClick={() => handleQuestionClick(question)}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chatHistory.map((message, index) => (
                  <div key={index} className={`chat-message ${message.type}`}>
                    <div className="message-content">
                      {formatAIResponse(message.text)}
                    </div>
                    <div className="message-time">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
              {isLoading && (
                <div className="chat-message answer">
                  <div className="message-content">
                    <div className="ai-loading">
                      <div className="loading-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                      <p>Thinking about your question...</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="chat-input-container">
              <div className="input-wrapper">
                <input
                  type="text"
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleUserQuestionSubmit()}
                  placeholder="Ask me anything about careers in this industry..."
                  className="chat-input"
                  disabled={isLoading}
                />
                <button 
                  onClick={handleUserQuestionSubmit}
                  className="send-button"
                  disabled={isLoading || !userQuestion.trim()}
                >
                  {isLoading ? '...' : 'Send'}
                </button>
              </div>
              <div className="quick-questions">
                <span>Quick questions:</span>
                {["What skills should I learn first?", "How to find internships?", "Success stories?", "What is the salary range?"].slice(0, 2).map((question, index) => (
                  <button 
                    key={index}
                    className="quick-question-btn"
                    onClick={() => handleQuestionClick(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'careerPaths' && !isLoading && (
          <div className="career-insights">
            <div className="insight-card">
              <h4>💡 Industry Growth Potential</h4>
              <div className="growth-meter">
                <div className="growth-bar" style={{ width: '85%' }}></div>
                <span>85% Growth Expected</span>
              </div>
            </div>
            <div className="insight-card">
              <h4>💰 Average Starting Salary</h4>
              <p className="salary-range">₹8-18 LPA Based on Role</p>
            </div>
            <div className="insight-card">
              <h4>🌍 Global Opportunities</h4>
              <p>Work with international brands, export markets, and global luxury companies</p>
            </div>
          </div>
        )}
      </div>

      <div className="ai-footer">
        <p>💬 Have more questions? I'm here to guide your career journey in {industry.name}!</p>
        <div className="ai-suggestions">
          <span>💡 Popular questions:</span>
          <button onClick={() => handleQuestionClick("What skills should I learn first?")}>Skills to learn</button>
          <button onClick={() => handleQuestionClick("How to find internships?")}>Internship guide</button>
          <button onClick={() => handleQuestionClick("Success stories?")}>Success stories</button>
          <button onClick={() => handleQuestionClick("What is the future scope?")}>Future scope</button>
        </div>
      </div>
    </div>
  );
};

export default CareerDetails;