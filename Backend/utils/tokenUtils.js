import jwt from 'jsonwebtoken';

// Token refresh utility
export const refreshToken = async (oldToken) => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined');
    }

    // Decode the expired token without verification
    const decoded = jwt.decode(oldToken);
    
    if (!decoded) {
      throw new Error('Cannot decode token');
    }

    // Determine user type and find appropriate user
    let user = null;
    let tokenPayload = null;

    if (decoded.user && decoded.user.id) {
      // Schollege user token
      const SchollegeUser = (await import('../Models/schollegeMod.js')).default;
      user = await SchollegeUser.findById(decoded.user.id);
      
      if (user) {
        tokenPayload = {
          user: {
            id: user._id,
            institutionId: user.institutionId,
            userType: 'schollege'
          }
        };
      }
    } else if (decoded.userId) {
      // Regular user token
      const User = (await import('../Models/User.js')).default;
      user = await User.findById(decoded.userId);
      
      if (user) {
        tokenPayload = {
          userId: user._id,
          userType: 'user'
        };
      }
    } else if (decoded.id && decoded.role) {
      // Government or NGO user
      if (decoded.role === 'government') {
        const Government = (await import('../Models/Government.js')).default;
        user = await Government.findById(decoded.id);
      } else if (decoded.role === 'ngo') {
        const NGO = (await import('../Models/NGO.js')).default;
        user = await NGO.findById(decoded.id);
      }
      
      if (user) {
        tokenPayload = {
          id: user._id,
          role: decoded.role
        };
      }
    }

    if (!user || !tokenPayload) {
      throw new Error('User not found for token refresh');
    }

    // Generate new token with 7 days expiration
    const newToken = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    return {
      success: true,
      token: newToken,
      user: {
        id: user._id,
        name: user.name || user.institutionName,
        email: user.email
      }
    };

  } catch (error) {
    console.error('Token refresh error:', error.message);
    return {
      success: false,
      message: error.message
    };
  }
};

// Verify token with automatic refresh
export const verifyTokenWithRefresh = async (token) => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined');
    }

    // Try to verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return {
      success: true,
      decoded,
      needsRefresh: false
    };

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      // Token is expired, try to refresh it
      const refreshResult = await refreshToken(token);
      
      if (refreshResult.success) {
        return {
          success: true,
          decoded: jwt.decode(refreshResult.token),
          needsRefresh: true,
          newToken: refreshResult.token,
          user: refreshResult.user
        };
      } else {
        return {
          success: false,
          message: 'Token expired and refresh failed: ' + refreshResult.message
        };
      }
    } else {
      return {
        success: false,
        message: 'Invalid token: ' + error.message
      };
    }
  }
};