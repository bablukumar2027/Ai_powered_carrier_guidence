import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Normalize user object from backend
    const normalizeUser = (data) => {
        if (!data) return null;

        console.log("AuthContext normalizeUser - input:", data);

        const normalized = {
            id: data.id || data._id || null,
            name: data.name || "",
            email: data.email || "",
            userType: data.userType || "institution",
            institutionId: data.institutionId || null
        };

        console.log("AuthContext normalizeUser - output:", normalized);
        return normalized;
    };

    // Load user from localStorage
    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        console.log("AuthContext - Loading from localStorage:", { storedToken, storedUser });

        if (storedToken && storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setToken(storedToken);
            setUser(parsedUser);
            console.log("AuthContext - Set user:", parsedUser);
        }
        setLoading(false);
    }, []);

    // Login and store user + token
    const login = (userData, userToken) => {
        console.log("AuthContext login - userData:", userData, "userToken:", userToken);
        const normalized = normalizeUser(userData);
        console.log("AuthContext login - normalized:", normalized);
        setUser(normalized);
        setToken(userToken);

        localStorage.setItem("token", userToken);
        localStorage.setItem("user", JSON.stringify(normalized));
    };

    // Logout function
    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        // Redirect to landing page
        window.location.href = "http://localhost:3000";
    };

    // Update profile user object safely
    const updateUser = (userData) => {
        const normalized = normalizeUser(userData);
        setUser(normalized);
        localStorage.setItem("user", JSON.stringify(normalized));
    };

    // Auto logout when 401 received
    const handleAuthError = (status) => {
        if (status === 401) {
            logout();
            window.location.href = "/login";
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                login,
                logout,
                updateUser,
                handleAuthError
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
