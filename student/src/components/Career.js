import React, { useState } from 'react';
import './Career.css';
import CareerDetails from './CareerDetails';

const Career = () => {
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const industries = [
    {
      id: 'pashmina',
      name: 'The Pashmina & Kani Shawl Industry',
      category: 'Textiles',
      icon: '🧣',
      color: '#8b5cf6',
      tagline: 'Weaving the Future, One Thread at a Time',
      problem: 'Lack of digital branding, poor global supply chain, counterfeit products, and limited e-commerce presence',
      jobRoles: [
        {
          title: 'Global Supply Chain Manager',
          description: 'Manage international logistics and authentic sourcing networks'
        },
        {
          title: 'Digital Brand Strategist',
          description: 'Build global brand presence and e-commerce platforms'
        },
        {
          title: 'Authenticity Verification Expert',
          description: 'Implement blockchain-based product authentication systems'
        }
      ],
      qualifications: [
        'MBA in International Business',
        'B.Des in Textile Design (NIFT/NID)',
        'B.Tech in Computer Science (Blockchain/AI specialization)'
      ],
      innovation: 'AI-powered quality assessment and blockchain authentication to eliminate counterfeit products and ensure genuine Kashmiri craftsmanship reaches global markets'
    },
    {
      id: 'saffron-apple',
      name: 'Saffron (Kesar) & Apple Economy',
      category: 'High-Value Agriculture',
      icon: '🍎',
      color: '#ef4444',
      tagline: 'The Gold of Soil, Harvested with Pride',
      problem: 'Traditional farming methods, lack of cold storage infrastructure, poor price discovery, and limited export mechanisms',
      jobRoles: [
        {
          title: 'Agri-Tech Innovation Manager',
          description: 'Implement IoT sensors and precision farming techniques'
        },
        {
          title: 'International Export Specialist',
          description: 'Develop global market access and compliance strategies'
        },
        {
          title: 'Cold Chain Logistics Expert',
          description: 'Design and manage temperature-controlled supply networks'
        }
      ],
      qualifications: [
        'B.Sc in Horticulture/Agriculture',
        'MBA in Supply Chain Management',
        'B.Tech in Agricultural Engineering'
      ],
      innovation: 'IoT-based soil monitoring and drone technology combined with AI-powered yield prediction to maximize saffron and apple production quality and quantity'
    },
    {
      id: 'cricket-bat',
      name: 'Kashmir Willow Cricket Bat Industry',
      category: 'Sports Manufacturing',
      icon: '🏏',
      color: '#22c55e',
      tagline: 'Crafting Champions, One Willow at a Time',
      problem: 'Limited technological adoption, poor quality standardization, lack of international certification, and minimal R&D investment',
      jobRoles: [
        {
          title: 'Sports Equipment R&D Engineer',
          description: 'Design and test next-generation cricket bat technologies'
        },
        {
          title: 'International Sports Marketing Manager',
          description: 'Build partnerships with global cricket leagues and teams'
        },
        {
          title: 'Quality Assurance Specialist',
          description: 'Implement ISO standards and performance testing protocols'
        }
      ],
      qualifications: [
        'B.Tech in Mechanical Engineering',
        'MBA in Sports Management',
        'B.Des in Industrial Design'
      ],
      innovation: 'AI-driven wood grain analysis and 3D modeling to create perfectly balanced cricket bats with customized weight distribution for professional players'
    },
    {
      id: 'walnut-paper',
      name: 'Walnut Wood Carving & Papier-Mâché',
      category: 'Handicrafts & Decor',
      icon: '🎨',
      color: '#f59e0b',
      tagline: 'Where Tradition Meets Contemporary Art',
      problem: 'Declining artisan base, limited design innovation, poor market access, and lack of contemporary product development',
      jobRoles: [
        {
          title: 'Heritage Product Designer',
          description: 'Create modern designs preserving traditional techniques'
        },
        {
          title: 'E-commerce Artisan Platform Manager',
          description: 'Build digital marketplaces connecting artisans with global buyers'
        },
        {
          title: 'Cultural Heritage Brand Manager',
          description: 'Develop luxury brand positioning and storytelling strategies'
        }
      ],
      qualifications: [
        'B.Des in Product/Interior Design',
        'MBA in Luxury Brand Management',
        'B.A. in Art History/Cultural Studies'
      ],
      innovation: 'AR-powered virtual showrooms and AI-assisted design tools that help traditional artisans create contemporary products while preserving authentic Kashmiri craftsmanship'
    },
    {
      id: 'tourism',
      name: 'Modern Tourism & Houseboat Management',
      category: 'Hospitality',
      icon: '🏞️',
      color: '#3b82f6',
      tagline: 'Paradise Redefined, Hospitality Elevated',
      problem: 'Seasonal business model, lack of modern hospitality standards, poor digital marketing, and limited experiential tourism offerings',
      jobRoles: [
        {
          title: 'Luxury Hospitality Manager',
          description: 'Oversee premium houseboat operations and guest experiences'
        },
        {
          title: 'Digital Tourism Marketing Strategist',
          description: 'Create viral campaigns and influencer partnerships'
        },
        {
          title: 'Sustainable Tourism Developer',
          description: 'Design eco-friendly tourism experiences and community programs'
        }
      ],
      qualifications: [
        'BHM in Hotel Management',
        'MBA in Tourism & Hospitality',
        'B.Sc in Environmental Science/Sustainable Development'
      ],
      innovation: 'Smart houseboat technology with IoT automation, AI-powered personalized guest experiences, and virtual reality tourism previews to attract global visitors year-round'
    }
  ];

  const handleIndustryClick = (industry) => {
    setSelectedIndustry(industry);
    setShowDetails(true);
  };

  const handleBackToIndustries = () => {
    setShowDetails(false);
    setSelectedIndustry(null);
  };

  if (showDetails && selectedIndustry) {
    return (
      <CareerDetails 
        industry={selectedIndustry} 
        onBack={handleBackToIndustries}
      />
    );
  }

  return (
    <div className="career-container">
      <div className="career-header">
        <h1>Virasat se Vikas</h1>
        <p>From Heritage to Development - Revolutionizing J&K's Traditional Industries</p>
        <div className="header-subtitle">
          <span>🚀 Modern Degrees + Traditional Industries = Unlimited Career Opportunities</span>
        </div>
      </div>

      <div className="industries-grid">
        {industries.map((industry, index) => (
          <div
            key={industry.id}
            className="industry-card"
            style={{ '--card-color': industry.color, '--animation-delay': `${index * 0.1}s` }}
            onClick={() => handleIndustryClick(industry)}
          >
            <div className="industry-header">
              <div className="industry-icon">{industry.icon}</div>
              <div className="industry-info">
                <h3>{industry.name}</h3>
                <span className="industry-category">{industry.category}</span>
              </div>
              <div className="expand-icon">
                →
              </div>
            </div>

            <div className="industry-tagline">
              <strong>{industry.tagline}</strong>
            </div>

            <div className="industry-preview">
              <p>{industry.problem.substring(0, 100)}...</p>
              <div className="preview-roles">
                {industry.jobRoles.slice(0, 2).map((role, idx) => (
                  <span key={idx} className="role-tag">{role.title}</span>
                ))}
                {industry.jobRoles.length > 2 && (
                  <span className="role-more">+{industry.jobRoles.length - 2} more</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="career-footer">
        <div className="inspiration-box">
          <h3>🌟 Your Heritage is Your Competitive Advantage</h3>
          <p>
            You don't need to leave J&K to build a successful career. Your understanding of local culture,
            combined with modern education, makes you the perfect bridge between tradition and innovation.
            The world needs authentic Kashmiri products and experiences - and you can be the one to deliver them!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Career;