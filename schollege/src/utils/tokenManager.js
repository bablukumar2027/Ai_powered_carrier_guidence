// Frontend token management utility

class TokenManager {
  constructor() {
    this.refreshPromise = null;
  }

  // Get current token from localStorage
  getToken() {
    return localStorage.getItem('token');
  }

  // Save token to localStorage
  saveToken(token) {
    localStorage.setItem('token', token);
  }

  // Remove token from localStorage
  removeToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // Check if token is expired (basic check)
  isTokenExpired(token) {
    if (!token) return true;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  }

  // Refresh token with backend
  async refreshToken() {
    // Prevent multiple refresh attempts
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const currentToken = this.getToken();
    if (!currentToken) {
      throw new Error('No token to refresh');
    }

    this.refreshPromise = this.performTokenRefresh(currentToken);
    
    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      this.refreshPromise = null;
    }
  }

  async performTokenRefresh(token) {
    try {
      const response = await fetch('http://localhost:8000/api/auth/refresh-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        this.saveToken(data.token);
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        return { success: true, token: data.token, user: data.user };
      } else {
        throw new Error(data.message || 'Token refresh failed');
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      this.removeToken();
      throw error;
    }
  }

  // Make API call with automatic token refresh
  async makeAuthenticatedRequest(url, options = {}) {
    let token = this.getToken();

    // If no token, throw error
    if (!token) {
      throw new Error('No authentication token available');
    }

    // Check if token is expired and refresh if needed
    if (this.isTokenExpired(token)) {
      try {
        const refreshResult = await this.refreshToken();
        token = refreshResult.token;
      } catch (error) {
        // Refresh failed, redirect to login
        this.removeToken();
        window.location.href = '/login';
        throw new Error('Session expired. Please log in again.');
      }
    }

    // Make the API call with the (possibly refreshed) token
    const headers = {
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    const response = await fetch(url, {
      ...options,
      headers
    });

    // Handle 401 responses (token might have expired during the request)
    if (response.status === 401) {
      try {
        const refreshResult = await this.refreshToken();
        
        // Retry the request with the new token
        const retryHeaders = {
          'Authorization': `Bearer ${refreshResult.token}`,
          ...options.headers
        };

        return fetch(url, {
          ...options,
          headers: retryHeaders
        });
      } catch (refreshError) {
        // Refresh failed, redirect to login
        this.removeToken();
        window.location.href = '/login';
        throw new Error('Session expired. Please log in again.');
      }
    }

    return response;
  }

  // Logout user
  logout() {
    this.removeToken();
    window.location.href = '/login';
  }
}

// Create singleton instance
const tokenManager = new TokenManager();

export default tokenManager;