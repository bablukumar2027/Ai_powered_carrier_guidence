// schollegeauth.js
import jwt from 'jsonwebtoken';

// ✅ Added 'async' here
const auth = async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        console.log('❌ No token provided');
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        // Validate JWT_SECRET exists
        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET is not defined in environment variables');
            return res.status(500).json({ message: 'Server configuration error' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('🔍 Full decoded token structure:', JSON.stringify(decoded, null, 2));
        
        // Validate decoded token structure
        if (!decoded || typeof decoded !== 'object') {
            console.log('❌ Invalid decoded token structure');
            return res.status(401).json({ message: 'Invalid token structure' });
        }
        
        // Handle different token structures with better validation
        let userObj = null;
        
        if (decoded.user && typeof decoded.user === 'object') {
            // Token structure: { user: { id, institutionId, userType, ... } }
            userObj = decoded.user;
            console.log('✅ Auth middleware - Set from decoded.user');
        } else if (decoded.userId) {
            // Token structure: { userId, ... } (from regular user login)
            userObj = {
                id: decoded.userId,
                userType: decoded.userType || 'user'
            };
            console.log('✅ Auth middleware - Set from decoded.userId');
        } else if (decoded.id) {
            // Token structure: { id, ... } (fallback)
            userObj = {
                id: decoded.id,
                userType: decoded.userType || 'user'
            };
            console.log('✅ Auth middleware - Set from decoded.id');
        } else {
            console.log('❌ No valid user ID found in token');
            return res.status(401).json({ message: 'Invalid token structure - no user ID found' });
        }
        
        // Validate user object has required fields
        if (!userObj.id) {
            console.log('❌ User object missing required ID field');
            return res.status(401).json({ message: 'Invalid token - missing user ID' });
        }
        
        req.user = userObj;
        console.log('✅ Auth middleware - Final req.user:', JSON.stringify(req.user, null, 2));
        console.log('✅ Auth middleware - Final req.user.id:', req.user.id);
        next();
    } catch (error) {
        console.error('❌ Token verification error:', error.message);
        
        if (error.name === 'TokenExpiredError') {
            // Try to refresh token if it's expired
            try {
                const decoded = jwt.decode(token);
                if (decoded && decoded.user && decoded.user.id) {
                    // For expired tokens, try to find the user and issue a new token
                    
                    // ✅ This await will now work because the function is async
                    const SchollegeUser = (await import('../Models/schollegeMod.js')).default;
                    const user = await SchollegeUser.findById(decoded.user.id);
                    
                    if (user) {
                        // Issue new token with longer expiration
                        const newToken = jwt.sign(
                            { user: { id: user._id, institutionId: user.institutionId, userType: 'schollege' } },
                            process.env.JWT_SECRET,
                            { expiresIn: '7d' }
                        );
                        
                        return res.status(401).json({ 
                            message: 'Token expired but refreshed successfully',
                            requiresRefresh: true,
                            newToken: newToken
                        });
                    }
                }
            } catch (refreshError) {
                console.error('❌ Token refresh failed:', refreshError.message);
            }
            
            return res.status(401).json({ 
                message: 'Token has expired. Please log in again.',
                requiresLogin: true
            });
        } else if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token format' });
        } else {
            return res.status(500).json({ message: 'Token verification failed' });
        }
    }
};

// Institution-specific authentication middleware
const authenticateInstitution = (req, res, next) => {
    // ... rest of your code
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        console.log('❌ No token provided for institution');
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('🔍 Institution auth - decoded token:', JSON.stringify(decoded, null, 2));
        
        // Set institution data
        if (decoded.user) {
            req.institution = decoded.user;
            req.institution.id = decoded.user.id;
        } else if (decoded.institution) {
            req.institution = decoded.institution;
            req.institution.id = decoded.institution.id;
        } else {
            req.institution = decoded;
            req.institution.id = decoded.id || decoded.userId;
        }
        
        console.log('✅ Institution auth - req.institution:', JSON.stringify(req.institution, null, 2));
        console.log('✅ Institution auth - req.institution.id:', req.institution.id);
        next();
    } catch (error) {
        console.error('❌ Institution token verification error:', error);
        return res.status(401).json({ message: 'Token is not valid' });
    }
};

export { auth, authenticateInstitution };
export default auth;