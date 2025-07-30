import React, { useState, useEffect } from "react";
import axios from "axios";
import AuthModal from "./components/AuthModal";
import FundraiserForm from "./components/FundraiserForm";
import FundraiserCard from "./components/FundraiserCard";
import "./App.css";

function App() {
  const [fundraisers, setFundraisers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchFundraisers();
    // Check if user is logged in
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setUser(JSON.parse(userData));
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  }, []);

  const fetchFundraisers = async () => {
    try {
      const response = await axios.get("/api/fundraisers");
      setFundraisers(response.data);
    } catch (error) {
      console.error("Error fetching fundraisers:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    delete axios.defaults.headers.common["Authorization"];
    setShowForm(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Қайырымдылық платформасы</h1>
        <p className="app-subtitle">
          Көмекке мұқтаж адамдарға қолдау көрсетіңіз
        </p>

        <div className="user-section">
          {user ? (
            <div className="user-welcome">
              <span className="welcome-text">
                Қош келдіңіз, {user.username}!
              </span>
              <button
                onClick={() => setShowForm(!showForm)}
                className="header-btn btn-primary"
              >
                {showForm ? "Жабу" : "Жаңа сбор ашу"}
              </button>
              <button onClick={handleLogout} className="header-btn btn-danger">
                Шығу
              </button>
            </div>
          ) : (
            <div className="auth-info">
              <button
                onClick={() => setShowAuth(true)}
                className="header-btn btn-secondary"
              >
                Кіру / Тіркелу
              </button>
              <p className="auth-help-text">
                Сбор ашу үшін тіркелу керек. Ақша қосу үшін тіркелу міндетті
                емес.
              </p>
            </div>
          )}
        </div>
      </header>

      <main className="main-content">
        <AuthModal
          showAuth={showAuth}
          setShowAuth={setShowAuth}
          setUser={setUser}
        />

        <FundraiserForm
          showForm={showForm}
          setShowForm={setShowForm}
          fetchFundraisers={fetchFundraisers}
          user={user}
          setShowAuth={setShowAuth}
        />

        <div className="fundraiser-grid">
          {fundraisers.map((fundraiser) => (
            <FundraiserCard key={fundraiser.id} fundraiser={fundraiser} />
          ))}
        </div>

        {fundraisers.length === 0 && (
          <div className="empty-state">
            <p>Әзірге ешқандай сбор жоқ. Алғашқы болып сбор ашыңыз!</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
