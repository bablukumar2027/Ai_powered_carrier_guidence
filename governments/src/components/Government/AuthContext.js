import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const govUser = localStorage.getItem("governmentUser");
    const govToken = localStorage.getItem("governmentToken");

    if (govUser && govToken) {
      setUser(JSON.parse(govUser));
      setToken(govToken);
      return;
    }
  }, []);

  const loginGovernment = (userData, tokenData) => {
    setUser(userData);
    setToken(tokenData);

    localStorage.setItem("governmentUser", JSON.stringify(userData));
    localStorage.setItem("governmentToken", tokenData);
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("governmentUser");
    localStorage.removeItem("governmentToken");
  };

  return (
    <AuthContext.Provider value={{ user, token, loginGovernment, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
