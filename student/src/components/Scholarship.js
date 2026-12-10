import React, { useState, useEffect, useMemo } from 'react'; 
import './Scholarship.css'; 

const Scholarship = () => { 
  const [selectedFilter, setSelectedFilter] = useState('all'); 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); 
  const [scholarships, setScholarships] = useState([]); 
  const [loading, setLoading] = useState(true); 
  const [error, setError] = useState(null); 
  const [bankSchemes, setBankSchemes] = useState([]); 
  const [visibleCount, setVisibleCount] = useState(6); // New state for visible cards

  // Local scholarships data
  const localScholarships = [
    {
      id: 1,
      name: "Special Scholarship Scheme for J&K and Ladakh (PM-USPY) 2025-26",
      eligibility: ["Jammu & Kashmir Domicile", "Ladakh Domicile"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-12-31"),
      website: "https://www.aicte-jk-scholarship-gov.in/",
      description: "Prime Minister's Special Scholarship Scheme for students of J&K and Ladakh for professional courses",
      amount: "₹30,000 per year + full tuition fee + hostel allowance",
      priority: "high",
    },
    {
      id: 2,
      name: "J&K Bank Education Loan Scheme",
      eligibility: ["Jammu & Kashmir Residents"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-11-30"),
      website: "https://www.jkbank.com/",
      description: "Education loan scheme for J&K students pursuing higher education",
      amount: "Up to ₹20 Lakhs at 6.5% interest rate",
      priority: "medium",
    },
    {
      id: 3,
      name: "J&K Board Merit Scholarship 2025-26",
      eligibility: ["JKBOSE Students", "Merit Based"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-10-15"),
      website: "https://jkbose.gov.in/",
      description: "Merit scholarship for meritorious students of Jammu & Kashmir Board of School Education",
      amount: "₹5,000 - ₹15,000 per year",
      priority: "high",
    },
    {
      id: 4,
      name: "National Scholarship Portal (NSP) - J&K Students 2025-26",
      eligibility: ["Jammu & Kashmir Students", "All Categories"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-12-31"),
      website: "https://scholarships.gov.in/",
      description: "Central government scholarships for J&K students through National Scholarship Portal",
      amount: "₹5,000 - ₹50,000 per year",
      priority: "high",
    },
    {
      id: 5,
      name: "Post-Matric Scholarship for J&K SC/ST Students 2025-26",
      eligibility: ["J&K SC Students", "J&K ST Students"],
      categories: ["all", "sc", "st"],
      expiryDate: new Date("2025-11-30"),
      website: "https://scholarships.gov.in/",
      description: "Post-matric scholarship for SC/ST students from Jammu & Kashmir",
      amount: "₹2,300 - ₹5,500 per month + allowances",
      priority: "high",
    },
    {
      id: 6,
      name: "J&K Muslim Waqf Board Scholarship 2025-26",
      eligibility: ["J&K Muslim Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-10-31"),
      website: "https://jkwdfc.com/",
      description: "Scholarship for Muslim students from Jammu & Kashmir Waqf Board",
      amount: "₹3,000 - ₹10,000 per year",
      priority: "medium",
    },
    {
      id: 7,
      name: "J&K State Scholarship for Girls 2025-26",
      eligibility: ["J&K Girls Only"],
      categories: ["all", "girls"],
      expiryDate: new Date("2025-11-15"),
      website: "https://jkbose.gov.in/",
      description: "State government scholarship for girl students in Jammu & Kashmir",
      amount: "₹8,000 - ₹25,000 per year",
      priority: "high",
    },
    {
      id: 8,
      name: "AICTE Pragati Scholarship - J&K Girls 2025-26",
      eligibility: ["J&K Girls Only", "Technical Education"],
      categories: ["all", "girls"],
      expiryDate: new Date("2025-12-15"),
      website: "https://www.aicte-india.org/",
      description: "AICTE Pragati scholarship for girl students from J&K pursuing technical education",
      amount: "₹30,000 per year + tuition fee reimbursement",
      priority: "high",
    },
    {
      id: 9,
      name: "J&K Rural Development Scholarship 2025-26",
      eligibility: ["J&K Rural Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-10-20"),
      website: "https://jkgad.nic.in/",
      description: "Scholarship for students from rural areas of Jammu & Kashmir",
      amount: "₹6,000 - ₹18,000 per year",
      priority: "medium",
    },
    {
      id: 10,
      name: "J&K Minority Scholarship 2025-26",
      eligibility: ["J&K Minority Communities"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-11-20"),
      website: "https://jk.gov.in/",
      description: "Scholarship for minority community students in Jammu & Kashmir",
      amount: "₹4,000 - ₹12,000 per year",
      priority: "medium",
    },
    {
      id: 11,
      name: "J&K EWS Scholarship 2025-26",
      eligibility: ["J&K Economically Weaker Sections"],
      categories: ["all", "general", "ebc"],
      expiryDate: new Date("2025-12-10"),
      website: "https://jkbose.gov.in/",
      description: "Scholarship for economically weaker section students in Jammu & Kashmir",
      amount: "₹5,000 - ₹15,000 per year",
      priority: "medium",
    },
    {
      id: 12,
      name: "J&K Sports Scholarship 2025-26",
      eligibility: ["J&K Sportspersons"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-09-30"),
      website: "https://jksports.gov.in/",
      description: "Scholarship for outstanding sportspersons from Jammu & Kashmir",
      amount: "₹10,000 - ₹50,000 per year",
      priority: "high",
    },
    {
      id: 13,
      name: "J&K Arts & Culture Scholarship 2025-26",
      eligibility: ["J&K Arts Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-10-25"),
      website: "https://jkculture.gov.in/",
      description: "Scholarship for students pursuing arts and culture from Jammu & Kashmir",
      amount: "₹7,000 - ₹20,000 per year",
      priority: "medium",
    },
    {
      id: 14,
      name: "J&K Medical Education Scholarship 2025-26",
      eligibility: ["J&K Medical Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-11-25"),
      website: "https://jkbose.gov.in/",
      description: "Scholarship for J&K students pursuing medical education",
      amount: "₹25,000 - ₹75,000 per year",
      priority: "high",
    },
    {
      id: 15,
      name: "J&K Engineering Scholarship 2025-26",
      eligibility: ["J&K Engineering Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-12-05"),
      website: "https://www.aicte-jk-scholarship-gov.in/",
      description: "Engineering scholarship for students from Jammu & Kashmir",
      amount: "₹20,000 - ₹60,000 per year",
      priority: "high",
    },
    {
      id: 16,
      name: "J&K Ladakh Special Scholarship 2025-26",
      eligibility: ["Ladakh Domicile Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-12-20"),
      website: "https://ladakh.gov.in/",
      description: "Special scholarship for students from Ladakh region",
      amount: "₹15,000 - ₹40,000 per year + special allowances",
      priority: "high",
    },
    {
      id: 17,
      name: "J&K Border Area Scholarship 2025-26",
      eligibility: ["J&K Border Area Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-11-10"),
      website: "https://jk.gov.in/",
      description: "Scholarship for students from border areas of Jammu & Kashmir",
      amount: "₹8,000 - ₹25,000 per year",
      priority: "medium",
    },
    {
      id: 18,
      name: "J&K Kargil Scholarship 2025-26",
      eligibility: ["Kargil District Students"],
      categories: ["all", "general"],
      expiryDate: new Date("2025-10-15"),
      website: "https://kargil.gov.in/",
      description: "Special scholarship for students from Kargil district",
      amount: "₹12,000 - ₹30,000 per year",
      priority: "medium",
    },
  ];

  // Bank schemes data 
  const [bankSchemess] = useState([ 
    { 
      id: 1, 
      bankName: "SBI Education Loan", 
      schemeName: "Student Loan Scheme", 
      interestRate: "8.5%", 
      maxAmount: "₹1.5 Crore", 
      website: "https://sbi.co.in/", 
      logo: "🏦" 
    }, 
    { 
      id: 2, 
      bankName: "PNB Education Loan", 
      schemeName: "PNB Udaan", 
      interestRate: "9.0%", 
      maxAmount: "₹50 Lakhs", 
      website: "https://www.pnbindia.in/", 
      logo: "🏛️" 
    }, 
    { 
      id: 3, 
      bankName: "HDFC Education Loan", 
      schemeName: "Educational Loan", 
      interestRate: "9.25%", 
      maxAmount: "₹40 Lakhs", 
      website: "https://www.hdfcbank.com/", 
      logo: "🏦" 
    }, 
    { 
      id: 4, 
      bankName: "ICICI Education Loan", 
      schemeName: "Education Loan Solutions", 
      interestRate: "9.5%", 
      maxAmount: "₹30 Lakhs", 
      website: "https://www.icicibank.com/", 
      logo: "🏛️" 
    } 
  ]); 

  const filterOptions = [ 
    { value: 'all', label: 'All J&K Scholarships' }, 
    { value: 'girls', label: 'Girls Only' }, 
    { value: 'general', label: 'General Category' }, 
    { value: 'sc', label: 'SC Category' }, 
    { value: 'st', label: 'ST Category' }, 
    { value: 'ebc', label: 'EBC Category' }, 
    { value: 'obc', label: 'OBC Category' } 
  ]; 

  // Fetch government scholarships from backend 
  useEffect(() => { 
    const fetchScholarships = async () => { 
      try { 
        setLoading(true); 
        const res = await fetch("https://carrier-1-9qft.onrender.com/api/scholarships"); 

        if (!res.ok) throw new Error("Backend error"); 

        const data = await res.json(); 

        // Format backend data 
        const formatted = data.map((sch) => ({ 
          ...sch, 
          expiryDate: new Date(sch.expiryDate) 
        })); 
                
        // Combine backend data with local scholarships
        const allScholarships = [...localScholarships, ...formatted];
        
        // Remove duplicates based on scholarship name
        const uniqueScholarships = allScholarships.filter((scholarship, index, self) => 
          index === self.findIndex(s => s.name === scholarship.name)
        );
                
        setScholarships(uniqueScholarships); 
        setError(null); 
      } catch (error) { 
        console.log("Backend not responding → using local data"); 
        setError("Showing preloaded scholarship data"); 
        // Use local data if backend fails
        setScholarships(localScholarships); 
      } finally { 
        setLoading(false); 
      } 
    }; 

    fetchScholarships(); 
  }, []); 

  // Filtering logic 
  const shouldIncludeScholarship = (scholarship, filter) => { 
    if (filter === 'all') return true; 
        
    const scholarshipCategories = scholarship.categories || []; 
    return scholarshipCategories.includes(filter); 
  }; 

  // Filter and sort scholarships 
  const filteredAndSortedScholarships = useMemo(() => { 
    const today = new Date(); 
        
    let filtered = scholarships.filter(scholarship => 
      scholarship.expiryDate > today 
    ); 
        
    if (selectedFilter !== 'all') { 
      filtered = filtered.filter(scholarship => 
        shouldIncludeScholarship(scholarship, selectedFilter) 
      ); 
    } 

    return filtered.sort((a, b) => a.expiryDate - b.expiryDate); 
  }, [scholarships, selectedFilter]); 

  // Get visible scholarships based on visibleCount
  const visibleScholarships = useMemo(() => {
    return filteredAndSortedScholarships.slice(0, visibleCount);
  }, [filteredAndSortedScholarships, visibleCount]);

  // Reset visible count when filter changes
  useEffect(() => {
    setVisibleCount(6);
  }, [selectedFilter]);

  const getDaysRemaining = (expiryDate) => { 
    const today = new Date(); 
    const timeDiff = expiryDate - today; 
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)); 
    return daysDiff; 
  }; 

  const getUrgencyColor = (daysRemaining) => { 
    if (daysRemaining <= 15) return '#ff4757'; 
    if (daysRemaining <= 30) return '#ffa502'; 
    if (daysRemaining <= 60) return '#ffdd59'; 
    return '#26de81'; 
  }; 

  const handleCardClick = (website) => { 
    window.open(website, '_blank'); 
  }; 

  const handleReset = () => { 
    setSelectedFilter('all'); 
    setIsDropdownOpen(false); 
    setVisibleCount(6);
  }; 

  const handleRefresh = () => { 
    window.location.reload(); 
  }; 

  const handleShowMore = () => {
    setVisibleCount(prevCount => prevCount + 6);
  };

  const handleShowLess = () => {
    setVisibleCount(6);
  };

  // Display categories in readable format 
  const displayCategories = (categories) => { 
    if (!categories) return 'No category'; 
    if (Array.isArray(categories)) { 
      return categories.map(cat => cat.toUpperCase()).join(', '); 
    } 
    return String(categories).toUpperCase(); 
  }; 

  useEffect(() => { 
    const fetchBanks = async () => { 
      try { 
        const res = await fetch("https://carrier-1-9qft.onrender.com/api/bank-schemes"); 
        const data = await res.json(); 
        setBankSchemes(data); 
      } catch (error) { 
        console.log("Error loading bank schemes"); 
        // Fallback to local bank data if backend fails 
        setBankSchemes([ 
          { 
            id: 1, 
            bankName: "SBI Education Loan", 
            schemeName: "Student Loan Scheme", 
            interestRate: "8.5%", 
            maxAmount: "₹1.5 Crore", 
            website: "https://sbi.co.in/", 
            logo: "🏦" 
          }, 
          { 
            id: 2, 
            bankName: "PNB Education Loan", 
            schemeName: "PNB Udaan", 
            interestRate: "9.0%", 
            maxAmount: "₹50 Lakhs", 
            website: "https://www.pnbindia.in/", 
            logo: "🏛️" 
          }, 
          { 
            id: 3, 
            bankName: "HDFC Education Loan", 
            schemeName: "Educational Loan", 
            interestRate: "9.25%", 
            maxAmount: "₹40 Lakhs", 
            website: "https://www.hdfcbank.com/", 
            logo: "🏦" 
          }, 
          { 
            id: 4, 
            bankName: "ICICI Education Loan", 
            schemeName: "Education Loan Solutions", 
            interestRate: "9.5%", 
            maxAmount: "₹30 Lakhs", 
            website: "https://www.icicibank.com/", 
            logo: "🏛️" 
          } 
        ]); 
      } 
    }; 
    fetchBanks(); 
  }, []); 

  return ( 
    <div className="scholarship-container"> 
      {/* Header with Filter */} 
      <div className="header-section"> 
        <h1 className="main-title">🎓 Jammu & Kashmir Scholarship Portal</h1> 
        <p className="subtitle">Official Scholarships for J&K Students</p> 
                
       

        {/* Total Scholarships Count - Left Aligned */} 
                          
        <div className="filter-section"> 
          <div className="filter-dropdown"> 
            <button  
               className="filter-button" 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)} 
            > 
              {filterOptions.find(opt => opt.value === selectedFilter)?.label} 
              <span className="dropdown-arrow">▼</span> 
            </button> 
                        
            {isDropdownOpen && ( 
              <div className="dropdown-menu"> 
                {filterOptions.map(option => ( 
                  <div 
                    key={option.value} 
                    className="dropdown-item" 
                    onClick={() => { 
                      setSelectedFilter(option.value); 
                      setIsDropdownOpen(false); 
                    }} 
                  > 
                    {option.label} 
                  </div> 
                ))} 
              </div> 
            )} 
          </div> 
                    
          <button className="reset-button" onClick={handleReset}> 
            🔄 Reset 
          </button> 
          <button className="refresh-button" onClick={handleRefresh}> 
            🔃 Refresh 
          </button> 
        </div> 
      </div> 
        
      {!loading && ( 
        <div className="total-scholarships-count"> 
          <div className="count-badge"> 
            <span className="count-number">{filteredAndSortedScholarships.length}</span> 
            <span className="count-text">Total Scholarships</span> 
          </div> 
        </div> 
      )} 

      {/* Loading State */} 
      {loading && ( 
        <div className="loading-container"> 
          <div className="loading-spinner">🔄</div> 
          <p>Fetching latest scholarships...</p> 
        </div> 
      )} 

      {/* Error State */} 
      {error && ( 
        <div className="error-container"> 
          <p>⚠️ {error}</p> 
        </div> 
      )} 

      {/* Scholarship Cards */} 
      {!loading && ( 
        <>
          <div className="scholarships-grid"> 
            {visibleScholarships.length > 0 ? ( 
              visibleScholarships.map((scholarship, index) => { 
                const daysRemaining = getDaysRemaining(scholarship.expiryDate); 
                const urgencyColor = getUrgencyColor(daysRemaining); 
                              
                return ( 
                  <div  
                     key={scholarship.id} 
                    className={`scholarship-card ${scholarship.priority || 'medium'}`} 
                    style={{ animationDelay: `${index * 0.1}s` }} 
                  > 
                    <div className="card-header"> 
                      <h3 className="scholarship-name" title={scholarship.name}> 
                        {scholarship.name} 
                      </h3> 
                      <div  
                         className="days-remaining" 
                        style={{ backgroundColor: urgencyColor }} 
                      > 
                        {daysRemaining > 0 ? `${daysRemaining} days left` : 'Expired'} 
                      </div> 
                    </div> 
                                      
                    <div className="card-body"> 
                      <p className="description" title={scholarship.description}> 
                        {scholarship.description} 
                      </p> 
                                          
                      {scholarship.eligibility && ( 
                        <div className="eligibility-tags"> 
                          {scholarship.eligibility.map((elig, index) => ( 
                            <span key={index} className="eligibility-tag"> 
                              {elig} 
                            </span> 
                          ))} 
                        </div> 
                      )} 
                                          
                      <div className="scholarship-details"> 
                        <div className="detail-row"> 
                          <div className="amount"> 
                            <span className="label">Amount:</span> 
                            <span className="value">{scholarship.amount}</span> 
                          </div> 
                          <div className="expiry"> 
                            <span className="label">Expires:</span> 
                            <span className="value"> 
                              {scholarship.expiryDate.toLocaleDateString()} 
                            </span> 
                          </div> 
                        </div> 
                                              
                        <div className="category-info"> 
                          <strong>Available in:</strong> {displayCategories(scholarship.categories)} 
                        </div> 
                      </div> 
                    </div> 
                                      
                    <div className="card-footer"> 
                      <button  
                         className="apply-button" 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          handleCardClick(scholarship.website); 
                        }} 
                      > 
                        🚀 Click to Apply 
                      </button> 
                    </div> 
                  </div> 
                ); 
              }) 
            ) : ( 
              <div className="no-scholarships"> 
                <p>📚 No active scholarships found for the selected category.</p> 
                <p>Please check back later or try a different filter.</p> 
              </div> 
            )} 
          </div>

          {/* Show More/Less Buttons */}
          {filteredAndSortedScholarships.length > 6 && (
            <div className="show-more-container">
              {visibleCount < filteredAndSortedScholarships.length ? (
                <button className="show-more-button" onClick={handleShowMore}>
                  📚 Show More ({filteredAndSortedScholarships.length - visibleCount} more available)
                </button>
              ) : (
                <button className="show-less-button" onClick={handleShowLess}>
                  🔼 Show Less
                </button>
              )}
            </div>
          )}
        </>
      )} 

      {/* Bank Schemes Section */} 
      <div className="bank-schemes-section"> 
        <h2 className="section-title">🏦 Bank Education Schemes</h2> 
        <div className="bank-schemes-container"> 
          {bankSchemes.map((scheme, index) => ( 
            <div  
               key={scheme.id} 
              className="bank-scheme-card" 
              style={{ animationDelay: `${index * 0.1}s` }} 
            > 
              <div className="bank-logo">{scheme.logo}</div> 
              <h4 className="bank-name">{scheme.bankName}</h4> 
              <p className="scheme-name">{scheme.schemeName}</p> 
              <div className="scheme-details"> 
                <div className="interest-rate"> 
                  <span className="label">Interest:</span> 
                  <span className="value">{scheme.interestRate}</span> 
                </div> 
                <div className="max-amount"> 
                  <span className="label">Max:</span> 
                  <span className="value">{scheme.maxAmount}</span> 
                </div> 
              </div> 
              <button  
                 className="bank-apply-button" 
                onClick={(e) => { 
                  e.stopPropagation(); 
                  handleCardClick(scheme.website); 
                }} 
              > 
                🚀 Apply Now 
              </button> 
            </div> 
          ))} 
        </div> 
      </div> 
    </div> 
  ); 
}; 

export default Scholarship;
