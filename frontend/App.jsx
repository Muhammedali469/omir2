import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import axios from "axios";
import AuthModal from "./components/AuthModal";
import FundraiserForm from "./components/FundraiserForm";
import FundraiserCard from "./components/FundraiserCard";
import FundraiserDetail from "./components/FundraiserDetail";
import FundraiserEdit from "./components/FundraiserEdit";
import HeroCarousel from "./components/HeroCarousel";
import AboutSection from "./components/AboutSection";
import "./App.css";

function HomePage() {
  const [fundraisers, setFundraisers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("active"); // "active" or "completed"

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

  // Разделяем фандрайзеры на активные и завершенные
  const activeFundraisers = fundraisers.filter(
    (fundraiser) => fundraiser.current_amount < fundraiser.target_amount
  );

  const completedFundraisers = fundraisers.filter(
    (fundraiser) => fundraiser.current_amount >= fundraiser.target_amount
  );

  const currentFundraisers =
    activeTab === "active" ? activeFundraisers : completedFundraisers;

  return (
    <div className="app">
      {/* Hero Carousel */}
      <HeroCarousel />

      {/* About Section */}
      <AboutSection />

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

        {/* Tabs для переключения между активными и завершенными */}
        <div className="fundraiser-tabs">
          <button
            className={`tab-button ${activeTab === "active" ? "active" : ""}`}
            onClick={() => setActiveTab("active")}
          >
            Белсенді сборлар{" "}
            <span className="tab-count">({activeFundraisers.length})</span>
          </button>
          <button
            className={`tab-button ${
              activeTab === "completed" ? "active" : ""
            }`}
            onClick={() => setActiveTab("completed")}
          >
            Жиналған сборлар{" "}
            <span className="tab-count">({completedFundraisers.length})</span>
          </button>
        </div>

        {/* Статистика */}
        <div className="fundraiser-stats">
          <div className="stat-item">
            <span className="stat-number">{activeFundraisers.length}</span>
            <span className="stat-label">Белсенді</span>
          </div>
          <div className="stat-item completed">
            <span className="stat-number">{completedFundraisers.length}</span>
            <span className="stat-label">Аяқталған</span>
          </div>
          <div className="stat-item total">
            <span className="stat-number">{fundraisers.length}</span>
            <span className="stat-label">Барлығы</span>
          </div>
        </div>

        <div className="fundraiser-grid">
          {currentFundraisers.map((fundraiser) => (
            <FundraiserCard
              key={fundraiser.id}
              fundraiser={fundraiser}
              onFundraiserUpdate={fetchFundraisers}
            />
          ))}
        </div>

        {currentFundraisers.length === 0 && (
          <div className="empty-state">
            {activeTab === "active" ? (
              <div>
                <h3>Белсенді сборлар жоқ</h3>
                <p>Әзірге белсенді сбор жоқ. Алғашқы болып сбор ашыңыз!</p>
              </div>
            ) : (
              <div>
                <h3>Аяқталған сборлар жоқ</h3>
                <p>
                  Әзірге ешқандай сбор толық жиналған жоқ. Белсенді сборларды
                  қолдаңыз!
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/fundraiser/:id" element={<FundraiserDetail />} />
      <Route path="/fundraiser/:id/edit" element={<FundraiserEdit />} />
    </Routes>
  );
}

export default App;
