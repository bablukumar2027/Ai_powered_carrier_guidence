// API Configuration
const API_BASE_URL = 
   'https://carrier-1-9qft.onrender.com'
 ;

export const API_ENDPOINTS = {
  // Institution endpoints
  INSTITUTION_LOGIN: `${API_BASE_URL}/api/institution/login`,
  INSTITUTION_SIGNUP: `${API_BASE_URL}/api/institution/signup`,
  
  // Counsellor endpoints
  COUNSELLOR_LOGIN: `${API_BASE_URL}/api/counsellor/login`,
  
  // Student endpoints
  STUDENT_LOGIN: `${API_BASE_URL}/api/student/login`,
  
  // Common endpoints
  AUTH: `${API_BASE_URL}/api/auth`,
};

export default API_BASE_URL;