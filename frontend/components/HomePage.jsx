import React from "react";
import { useNavigate } from "react-router-dom";
import "./HomePage.css";
import AboutSection from "./AboutSection";
import HeroCarousel from "./HeroCarousel";
function HomePage() {
  const navigate = useNavigate();

  return (
    <div>
      <div>
        {/* About Section */}
        <HeroCarousel />

        <div className="btndiv">
          <button onClick={() => navigate("/fundraisers")} className="btnkomek">
            Көмек көрсету
          </button>
        </div>
      </div>

      <div>
        {/* About Section */}
        <AboutSection />
      </div>
      <div>
        
      </div>
    </div>
  );
}

export default HomePage;
