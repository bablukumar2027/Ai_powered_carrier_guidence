import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './SignupModern.css';

// Base API URL
const API = "https://carrier-1-9qft.onrender.com/api";

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    uniqueId: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    aadharAbcId: '',
    institutionType: '',
    institutionName: '',
    phone: '',
    mobile: '', // For backend compatibility
    address: '',
    pincode: '',
    state: '',
    district: '',
    parentName: '',
    parentMobile: '',
    gender: '',
    currentClass: '',
    degree: '',
    year: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const institutionTypes = ['School', 'College'];

  // --- Effects and Handlers (Logic remains the same) ---

  useEffect(() => {
    if (formData.institutionType && formData.institutionName) {
      fetchInstitutionSuggestions(formData.institutionName);
    }
  }, [formData.institutionType]);

  useEffect(() => {
    if (formData.aadharAbcId && formData.aadharAbcId.length === 12) {
      const last4Aadhaar = formData.aadharAbcId.slice(-4);

      let hash = 0;
      for (let i = 0; i < formData.aadharAbcId.length; i++) {
        hash = ((hash << 5) - hash) + formData.aadharAbcId.charCodeAt(i);
        hash = hash & hash;
      }
      const hash4 = Math.abs(hash) % 10000;
      const paddedHash = hash4.toString().padStart(4, '0');

      const uniqueId = `STU${last4Aadhaar}${paddedHash}`;

      setFormData(prev => ({ ...prev, uniqueId }));
    } else if (!formData.aadharAbcId) {
      setFormData(prev => ({ ...prev, uniqueId: '' }));
    }
  }, [formData.aadharAbcId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: undefined }));

    if (name === 'institutionName' && value.length > 0) {
      fetchInstitutionSuggestions(value);
    } else if (name === 'institutionName') {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const fetchInstitutionSuggestions = async (query) => {
    try {
      const institutionType = formData.institutionType.toLowerCase();
      const searchQuery = query.toLowerCase();

      const response = await fetch(`https://carrier-1-9qft.onrender.com/api/${institutionType}s/search?search=${encodeURIComponent(searchQuery)}`);
      const result = await response.json();

      if (result.success && result.data) {
        const names = result.data.map(item => item.name).filter(name =>
          name.toLowerCase().includes(searchQuery)
        ).slice(0, 5);
        setSuggestions(names);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setFormData(prev => ({
      ...prev,
      institutionName: suggestion
    }));
    setSuggestions([]);
    setShowSuggestions(false);
    setErrors(prev => ({ ...prev, institutionName: undefined }));
  };

  const validate = () => {
    const errs = {};
    
    // START: Your full validation logic
    if (!formData.uniqueId.trim()) {
      errs.uniqueId = 'Unique ID is required';
    } else if (!/^STU\d{8}$/.test(formData.uniqueId)) {
      errs.uniqueId = 'Invalid Unique ID format';
    }

    if (!formData.name.trim()) {
      errs.name = 'Full name is required';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Invalid email format';
    }

    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    if (!formData.aadharAbcId.trim()) {
      errs.aadharAbcId = 'Apaar/ABC ID is required';
    } else if (!/^[A-Za-z0-9]{12}$/.test(formData.aadharAbcId)) {
      errs.aadharAbcId = 'Apaar/ABC ID must be 12 characters';
    }

    if (!formData.institutionType) {
      errs.institutionType = 'Please select institution type';
    }

    if (!formData.institutionName.trim()) {
      errs.institutionName = 'Institution name is required';
    } else if (suggestions.length > 0 && !suggestions.includes(formData.institutionName)) {
      // NOTE: This validation might be too strict if the list isn't exhaustive
      // errs.institutionName = 'Please select a valid institution from the suggestions';
    }

    if (!formData.phone.trim()) {
      errs.phone = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      errs.phone = 'Invalid phone number format';
    }

    if (formData.institutionType === 'School') {
      if (!formData.currentClass.trim()) {
        errs.currentClass = 'Class is required for school students';
      }
    } else if (formData.institutionType === 'College') {
      if (!formData.degree.trim()) {
        errs.degree = 'Degree is required for college students';
      }
      if (!formData.year.trim()) {
        errs.year = 'Year is required for college students';
      }
    }

    if (!formData.parentName.trim()) {
      errs.parentName = 'Parent name is required';
    }

    if (!formData.parentMobile.trim()) {
      errs.parentMobile = 'Parent mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.parentMobile)) {
      errs.parentMobile = 'Invalid parent mobile number format';
    }

    if (!formData.address.trim()) {
      errs.address = 'Address is required';
    }

    if (!formData.pincode.trim()) {
      errs.pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      errs.pincode = 'Pincode must be 6 digits';
    }

    if (!formData.state.trim()) {
      errs.state = 'State is required';
    }

    if (!formData.district.trim()) {
      errs.district = 'District is required';
    }

    if (!formData.gender) {
      errs.gender = 'Gender is required';
    }
    // END: Your full validation logic

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      alert('Please fill all required fields correctly.');
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const payload = {
        uniqueId: formData.uniqueId,
        name: formData.name,
        email: formData.email,
        password: formData.password,
        aadharAbcId: formData.aadharAbcId,
        institutionType: formData.institutionType,
        schoolCollege: formData.institutionName,
        mobile: formData.phone,
        currentClass: formData.currentClass || '',
        degree: formData.degree || '',
        year: formData.year || '',
        address: formData.address || '',
        pincode: formData.pincode || '',
        state: formData.state || '',
        district: formData.district || '',
        parentName: formData.parentName || '',
        parentMobile: formData.parentMobile || '',
        gender: formData.gender
      };

      const response = await fetch(`${API}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setErrors({ success: result.message || 'Registration request submitted successfully!' });

        setTimeout(() => {
          navigate('/login');
        }, 5000);
      } else {
        setErrors({ submit: result.message || 'Registration failed' });
      }
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };
  
  // --- UI Rendering ---

  return (
    <div className="signup_page-container">
      <div className="signup_card signup_shadow-lg">
        <div className="signup_header">
          <h1 className="signup_title">Student Registration 🧑‍🎓</h1>
          <p className="signup_subtitle signup_text-muted">
            Create your account to access personalized career guidance
          </p>
        </div>

        {errors.success && (
          <div className="signup_alert signup_alert-success signup_border-left-success">
            <div className="signup_alert-content">
              <div className="signup_alert-title">✅ {errors.success}</div>
              <p className="signup_alert-message">
                <strong>Important:</strong> Your registration request has been sent to your institution for approval.
                You will be able to login after approval.
                <br />
                <span className="signup_text-sm">Redirecting to login page in 5 seconds...</span>
              </p>
            </div>
          </div>
        )}

        {errors.submit && (
          <div className="signup_alert signup_alert-error signup_border-left-error">
            <div className="signup_alert-content">
                <div className="signup_alert-title">❌ Submission Failed</div>
               <p className="signup_alert-message">{errors.submit}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="signup_form">
          {/* Unique ID Section */}
          <div className="signup_form-section-title-wrapper">
            <h3 className="signup_form-section-title">Personal & Account Details</h3>
            <p className="signup_form-section-subtitle">Your identity and login credentials</p>
          </div>
          <div className="signup_form-row">
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="aadharAbcId">Aadhaar/ABC ID *</label>
              <input
                id="aadharAbcId"
                type="text"
                name="aadharAbcId"
                value={formData.aadharAbcId}
                onChange={handleChange}
                className={`signup_form-input ${errors.aadharAbcId ? 'signup_input-error' : ''}`}
                placeholder="Enter 12-digit Aadhaar/ABC ID"
                maxLength="12"
                disabled={isLoading}
              />
              {errors.aadharAbcId && <div className="signup_error-text">{errors.aadharAbcId}</div>}
              <p className="signup_help-text">💡 Unique ID is auto-generated from this field.</p>
            </div>

            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="uniqueId">Unique ID * (Generated)</label>
              <input
                id="uniqueId"
                type="text"
                name="uniqueId"
                value={formData.uniqueId}
                className="signup_form-input"
                placeholder="Enter Aadhaar ID first to generate"
                disabled={true}
                style={{ 
                  textTransform: 'uppercase',
                  backgroundColor: formData.uniqueId ? '#e8f5e8' : '#f0f4f8',
                  color: formData.uniqueId ? '#2e7d32' : '#757575',
                  fontWeight: 'bold',
                }}
              />
              {formData.uniqueId && (
                <p className="signup_help-text signup_text-success">
                  ✅ Unique ID generated successfully!
                </p>
              )}
              {errors.uniqueId && <div className="signup_error-text">{errors.uniqueId}</div>}
            </div>
          </div>

          <div className="signup_form-row">
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="name">Full Name *</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`signup_form-input ${errors.name ? 'signup_input-error' : ''}`}
                placeholder="Enter your full name"
                disabled={isLoading}
              />
              {errors.name && <div className="signup_error-text">{errors.name}</div>}
            </div>

            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`signup_form-input ${errors.email ? 'signup_input-error' : ''}`}
                placeholder="your@email.com"
                disabled={isLoading}
              />
              {errors.email && <div className="signup_error-text">{errors.email}</div>}
            </div>
          </div>

          <div className="signup_form-row">
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="password">Password *</label>
              <div className="signup_password-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`signup_form-input signup_password-input ${errors.password ? 'signup_input-error' : ''}`}
                  placeholder="Min 6 characters"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="signup_password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? '👁️' : '🔒'}
                </button>
              </div>
              {errors.password && <div className="signup_error-text">{errors.password}</div>}
            </div>

            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="confirmPassword">Confirm Password *</label>
              <div className="signup_password-input-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`signup_form-input signup_password-input ${errors.confirmPassword ? 'signup_input-error' : ''}`}
                  placeholder="Re-enter password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="signup_password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                >
                  {showConfirmPassword ? '👁️' : '🔒'}
                </button>
              </div>
              {errors.confirmPassword && <div className="signup_error-text">{errors.confirmPassword}</div>}
            </div>
          </div>

          <div className="signup_form-row">
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="phone">Phone Number *</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`signup_form-input ${errors.phone ? 'signup_input-error' : ''}`}
                placeholder="10-digit mobile number"
                maxLength="10"
                disabled={isLoading}
              />
              {errors.phone && <div className="signup_error-text">{errors.phone}</div>}
            </div>

            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="gender">Gender *</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`signup_form-select ${errors.gender ? 'signup_input-error' : ''}`}
                disabled={isLoading}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male ♂️</option>
                <option value="Female">Female ♀️</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <div className="signup_error-text">{errors.gender}</div>}
            </div>
          </div>
          
          <div className="signup_form-section-title-wrapper">
            <h3 className="signup_form-section-title">Institution Details</h3>
            <p className="signup_form-section-subtitle">Your current school or college information</p>
          </div>

          <div className="signup_form-row">
               <div className="signup_form-groups">
               <label className="signup_form-labels" htmlFor="institutionType">Institution Type *</label>
               <select
                 id="institutionType"
                 name="institutionType"
                 value={formData.institutionType}
                 onChange={handleChange}
                 className={`signup_form-select ${errors.institutionType ? 'signup_input-error' : ''}`}
                 disabled={isLoading}
               >
                 <option value="">Select Institution Type</option>
                 {institutionTypes.map(type => (
                   <option key={type} value={type}>{type}</option>
                 ))}
               </select>
               {errors.institutionType && <div className="signup_error-text">{errors.institutionType}</div>}
             </div>
             
             <div className="signup_form-groups">
               <label className="signup_form-labels" htmlFor="institutionName">Institution Name *</label>
               <div className="signup_autocomplete-wrapper">
                 <input
                   id="institutionName"
                   type="text"
                   name="institutionName"
                   value={formData.institutionName}
                   onChange={handleChange}
                   className={`signup_form-input ${errors.institutionName ? 'signup_input-error' : ''}`}
                   placeholder="Start typing to search..."
                   disabled={isLoading}
                 />
                 {showSuggestions && suggestions.length > 0 && (
                   <div className="signup_suggestions-list signup_shadow-md">
                     {suggestions.map((suggestion, index) => (
                       <div 
                         key={index} 
                         className="signup_suggestion-item"
                         onClick={() => handleSuggestionClick(suggestion)}
                       >
                         {suggestion}
                       </div>
                     ))}
                   </div>
                 )}
               </div>
               {errors.institutionName && <div className="signup_error-text">{errors.institutionName}</div>}
             </div>
          </div>


          {/* Conditional fields for School/College */}
          {formData.institutionType === 'School' && (
            <div className="signup_form-row">
              <div className="signup_form-group signup_full-width">
                <label className="signup_form-labels" htmlFor="currentClass">Current Class *</label>
                <select
                  id="currentClass"
                  name="currentClass"
                  value={formData.currentClass}
                  onChange={handleChange}
                  className={`signup_form-select ${errors.currentClass ? 'signup_input-error' : ''}`}
                  disabled={isLoading}
                >
                  <option value="">Select Class</option>
                  {[...Array(12)].map((_, i) => (
                    <option key={i + 1} value={`${i + 1}${i === 0 ? 'st' : i === 1 ? 'nd' : i === 2 ? 'rd' : 'th'} Class`}>{`${i + 1}${i === 0 ? 'st' : i === 1 ? 'nd' : i === 2 ? 'rd' : 'th'} Class`}</option>
                  ))}
                </select>
                {errors.currentClass && <div className="signup_error-text">{errors.currentClass}</div>}
              </div>
            </div>
          )}

          {formData.institutionType === 'College' && (
            <div className="signup_form-row">
              <div className="signup_form-groups">
                <label className="signup_form-labels" htmlFor="degree">Degree *</label>
                <select
                  id="degree"
                  name="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  className={`signup_form-select ${errors.degree ? 'signup_input-error' : ''}`}
                  disabled={isLoading}
                >
                  <option value="">Select Degree</option>
                  {["B.A", "B.Sc", "B.Com", "B.Tech", "M.A", "M.Sc", "M.Com", "M.Tech", "MBA", "PhD"].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {errors.degree && <div className="signup_error-text">{errors.degree}</div>}
              </div>
              <div className="signup_form-groups">
                <label className="signup_form-labels" htmlFor="year">Year *</label>
                <select
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  className={`signup_form-select ${errors.year ? 'signup_input-error' : ''}`}
                  disabled={isLoading}
                >
                  <option value="">Select Year</option>
                  {["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                {errors.year && <div className="signup_error-text">{errors.year}</div>}
              </div>
            </div>
          )}

          <div className="signup_form-section-title-wrapper">
            <h3 className="signup_form-section-title">Address & Parent Details</h3>
            <p className="signup_form-section-subtitle">Your current residential and emergency contact information</p>
          </div>

          <div className="signup_form-row">
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="parentName">Parent Name *</label>
              <input
                id="parentName"
                type="text"
                name="parentName"
                value={formData.parentName}
                onChange={handleChange}
                className={`signup_form-input ${errors.parentName ? 'signup_input-error' : ''}`}
                placeholder="Parent or guardian name"
                disabled={isLoading}
              />
              {errors.parentName && <div className="signup_error-text">{errors.parentName}</div>}
            </div>
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="parentMobile">Parent Mobile *</label>
              <input
                id="parentMobile"
                type="tel"
                name="parentMobile"
                value={formData.parentMobile}
                onChange={handleChange}
                className={`signup_form-input ${errors.parentMobile ? 'signup_input-error' : ''}`}
                placeholder="Parent mobile number"
                maxLength="10"
                disabled={isLoading}
              />
              {errors.parentMobile && <div className="signup_error-text">{errors.parentMobile}</div>}
            </div>
          </div>

          <div className="signup_form-row">
            <div className="signup_form-group signup_full-width">
              <label className="signup_form-labels" htmlFor="address">Address *</label>
              <input
                id="address"
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className={`signup_form-input ${errors.address ? 'signup_input-error' : ''}`}
                placeholder="House No, Street, Locality"
                disabled={isLoading}
              />
              {errors.address && <div className="signup_error-text">{errors.address}</div>}
            </div>
          </div>

          <div className="signup_form-row signup_three-cols">
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="pincode">Pincode *</label>
              <input
                id="pincode"
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                className={`signup_form-input ${errors.pincode ? 'signup_input-error' : ''}`}
                placeholder="6-digit pincode"
                maxLength="6"
                disabled={isLoading}
              />
              {errors.pincode && <div className="signup_error-text">{errors.pincode}</div>}
            </div>
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="state">State *</label>
              <input
                id="state"
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                className={`signup_form-input ${errors.state ? 'signup_input-error' : ''}`}
                placeholder="Enter state"
                disabled={isLoading}
              />
              {errors.state && <div className="signup_error-text">{errors.state}</div>}
            </div>
            <div className="signup_form-groups">
              <label className="signup_form-labels" htmlFor="district">District *</label>
              <input
                id="district"
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className={`signup_form-input ${errors.district ? 'signup_input-error' : ''}`}
                placeholder="Enter district"
                disabled={isLoading}
              />
              {errors.district && <div className="signup_error-text">{errors.district}</div>}
            </div>
          </div>

          <div className="signup_button-group">
            <button type="submit" className="signup_btn signup_btn-primary" disabled={isLoading}>
              {isLoading ? (
                <span className="signup_loading-spinner"></span>
              ) : '🚀 Create Account'}
            </button>

            <button
              type="button"
              className="signup_btn signup_btn-secondary"
              onClick={() => {
                setFormData({
                  uniqueId: '',
                  name: '',
                  email: '',
                  password: '',
                  confirmPassword: '',
                  aadharAbcId: '',
                  institutionType: '',
                  institutionName: '',
                  phone: '',
                  mobile: '',
                  address: '',
                  pincode: '',
                  state: '',
                  district: '',
                  parentName: '',
                  parentMobile: '',
                  gender: '',
                  currentClass: '',
                  degree: '',
                  year: ''
                });
                setErrors({});
              }}
              disabled={isLoading}
            >
              🧹 Clear Form
            </button>
          </div>
        </form>

        <div className="signup_auth-switch">
          <p>Already have an account? 
            <a href="/login" className="signup_auth-link">
              Log in here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;