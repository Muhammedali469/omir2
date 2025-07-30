import React, { useState } from "react";
import axios from "axios";
import "./AuthModal.css";

function AuthModal({ showAuth, setShowAuth, setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [authData, setAuthData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    setAuthData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const data = isLogin
      ? { email: authData.email, password: authData.password }
      : authData;

    try {
      const response = await axios.post(endpoint, data);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      setUser(response.data.user);
      axios.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${response.data.token}`;
      setShowAuth(false);
      setAuthData({ username: "", email: "", password: "" });
      alert(response.data.message);
    } catch (error) {
      alert(error.response?.data?.error || "Қате болды!");
    }
  };

  if (!showAuth) return null;

  return (
    <div className="auth-modal-overlay">
      <div className="auth-modal">
        <div className="auth-modal-header">
          <h2>{isLogin ? "Кіру" : "Тіркелу"}</h2>
          <button onClick={() => setShowAuth(false)} className="close-btn">
            ×
          </button>
        </div>

        <div className="auth-tabs">
          <button
            onClick={() => setIsLogin(true)}
            className={`tab-btn ${isLogin ? "active" : ""}`}
          >
            Кіру
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`tab-btn ${!isLogin ? "active" : ""}`}
          >
            Тіркелу
          </button>
        </div>

        <form onSubmit={handleAuth} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label>Пайдаланушы аты:</label>
              <input
                type="text"
                name="username"
                value={authData.username}
                onChange={handleAuthChange}
                required
                className="form-input"
              />
            </div>
          )}

          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              name="email"
              value={authData.email}
              onChange={handleAuthChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Құпия сөз:</label>
            <input
              type="password"
              name="password"
              value={authData.password}
              onChange={handleAuthChange}
              required
              className="form-input"
            />
          </div>

          <button type="submit" className="submit-btn">
            {isLogin ? "Кіру" : "Тіркелу"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
