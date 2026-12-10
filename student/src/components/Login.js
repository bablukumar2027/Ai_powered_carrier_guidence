import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext.js';
import './LoginModern.css';


const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loginData, setLoginData] = useState({ 
    idOrEmail: '', 
    password: '' 
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [autoLogin, setAutoLogin] = useState(false);

  // Handle token from URL (for auto-login after registration)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
      // Auto-login with token (only for students)
      handleAutoLogin(token);
    }
  }, []);

  const handleAutoLogin = async (token) => {
    setAutoLogin(true);
    try {
      const response = await fetch('https://carrier-1-9qft.onrender.com/api/auth/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const userData = await response.json();
        
        // Only auto-login for students (not government users)
        if (userData.role === 'user') {
          login(userData, token);
          
          // Clean URL and redirect to student dashboard
          window.history.replaceState({}, '', '/login');
          setTimeout(() => {
            navigate('/dashboard');
          }, 1000);
        } else {
          setErrors({ submit: 'Government users should use government login page.' });
          setAutoLogin(false);
        }
      } else {
        setErrors({ submit: 'Invalid registration token. Please login manually.' });
        setAutoLogin(false);
      }
    } catch (error) {
      console.error('Auto-login error:', error);
      setErrors({ submit: 'Auto-login failed. Please login manually.' });
      setAutoLogin(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLoginData((d) => ({ ...d, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, submit: undefined }));
  };

  const validate = () => {
    const errs = {};

    if (!loginData.idOrEmail.trim()) {
      errs.idOrEmail = 'Unique ID, Apaar/ABC ID or Email is required';
    }

    if (!loginData.password) {
      errs.password = 'Password is required';
    } else if (loginData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsLoading(true);

    try {
      const loginPayload = {
        password: loginData.password.trim()
      };

      const input = loginData.idOrEmail.trim();
      if (input.includes('@')) {
        loginPayload.email = input.toLowerCase();
      } else if (input.startsWith('STU')) {
        loginPayload.uniqueId = input.toUpperCase();
      } else {
        loginPayload.aadharAbcId = input.toUpperCase();
      }

      console.log('Sending login request:', loginPayload);

      const response = await fetch('https://carrier-1-9qft.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginPayload),
      });

      const result = await response.json();
      console.log('Login response:', result);

      if (response.ok && result.success) {
        // ✅ Save in AuthContext & localStorage
        login(result.user, result.token);

        setErrors({ success: 'Login successful! Redirecting...' });

        // 🔹 Redirect to dashboard using React Router
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);

      } else {
        const errorMessage = result.message || result.error || 'Login failed';
        
        // Check if it's a pending request
        if (result.requestStatus === 'pending') {
          setErrors({ 
            submit: `${errorMessage} Your request is pending with ${result.institutionType === 'School' ? 'School' : 'College'}: ${result.institutionName}`,
            pending: true
          });
        } else {
          setErrors({ submit: errorMessage });
        }
      }

    } catch (error) {
      console.error('Login network error:', error);
      setErrors({ submit: 'Cannot connect to server. Please try again later.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login_container">
      <div className="login_card">
        <div className="login_header">
          <h1 className="login_title">Student Login</h1>
          <p className="login_subtitle">
            Enter your credentials to access your account
          </p>
        </div>

        {autoLogin && (
          <div className="login_alert login_alert-info">
            ✅ Auto-logging you in after registration...
          </div>
        )}

        {errors.success && (
          <div className="login_alert login_alert-success">
            ✅ {errors.success}
          </div>
        )}

        {errors.submit && (
          <div className={`login_alert ${errors.pending ? 'login_alert-info' : 'login_alert-error'}`}>
            {errors.pending ? '⏳' : '❌'} {errors.submit}
          </div>
        )}

        <form onSubmit={handleLogin} className="login_form">
          <div className="login_form-group">
            <label className="login_form-label">Unique ID, Apaar/ABC ID or Email</label>
            <input
              name="idOrEmail"
              value={loginData.idOrEmail}
              onChange={handleChange}
              className={`login_form-input ${errors.idOrEmail ? 'login_error' : ''}`}
              placeholder="Enter Unique ID (STU12345678), Apaar ID, ABC ID or Email"
              autoComplete="username"
              disabled={isLoading}
              style={{ textTransform: 'uppercase' }}
            />
            {errors.idOrEmail && <div className="login_error-text">{errors.idOrEmail}</div>}
            <div className="login_help-text">
              💡 You can now login with your Unique ID (STU12345678)
            </div>
          </div>

          <div className="login_form-group">
            <label className="login_form-label">Password</label>
            <div className="login_password-input-wrapper">
              <input
                name="password"
                value={loginData.password}
                onChange={handleChange}
                className={`login_form-input login_password-input ${errors.password ? 'login_error' : ''}`}
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password (min 6 characters)"
                autoComplete="current-password"
                disabled={isLoading}
                minLength="6"
              />
              <button
                type="button"
                className="login_password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                disabled={isLoading}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <div className="login_error-text">{errors.password}</div>}
          </div>

          <div className="login_button-group">
            <button type="submit" className="login_btn login_btn-primary" disabled={isLoading}>
              {isLoading ? (
                <span className="login_loading-spinner"></span>
              ) : 'Login'}
            </button>

            <button
              type="button"
              className="login_btn login_btn-secondary"
              onClick={() => {
                setLoginData({ idOrEmail: '', password: '' });
                setErrors({});
              }}
              disabled={isLoading}
            >
              Clear
            </button>
          </div>
        </form>

        <div className="login_auth-switch">
          <p>Don't have an account? 
            <a 
              href="/signup" 
              className="login_auth-link"
              disabled={isLoading}
            >
              Sign up here
            </a>
          </p>
          
        
        </div>
      </div>
    </div>
  );
};

export default Login;