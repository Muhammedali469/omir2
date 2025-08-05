import React, { useState, useEffect } from "react";
import "./HeroCarousel.css";

function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      title: "Tolyk Өмір",
      subtitle: "Қайырымдылық қоры",
      description: "Толық өмір корының ең ақылды адамдарға көмек көрсетіңіз",
      buttonText: "Толығырақ",
      image:
        "https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      gradient:
        "linear-gradient(135deg, rgba(44, 90, 160, 0.8), rgba(30, 58, 111, 0.9))",
    },
    {
      id: 2,
      title: "Жарқын Өмір Келіңіз",
      subtitle: "Бірге жақсылық жасайық",
      description:
        "Біздің миссиямыз - әр адамға толыққанды өмір сүру мүмкіндігін беру",
      buttonText: "Қосылу",
      image:
        "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      gradient:
        "linear-gradient(135deg, rgba(40, 167, 69, 0.8), rgba(32, 201, 151, 0.9))",
    },
    {
      id: 3,
      title: "Бірге Күштіміз",
      subtitle: "Көмекке мұқтаж адамдарға",
      description:
        "Сіздің көмегіңізбен біз мыңдаған адамдардың өмірін өзгерте аламыз",
      buttonText: "Көмектесу",
      image:
        "https://images.unsplash.com/photo-1593113598332-cd288d649433?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      gradient:
        "linear-gradient(135deg, rgba(253, 126, 20, 0.8), rgba(220, 53, 69, 0.9))",
    },
    {
      id: 4,
      title: "Үміт пен Сенім",
      subtitle: "Әрбір жан үшін",
      description:
        "Медициналық көмек, білім беру және әлеуметтік қолдау арқылы болашақ құрамыз",
      buttonText: "Танысу",
      image:
        "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      gradient:
        "linear-gradient(135deg, rgba(102, 16, 242, 0.8), rgba(55, 48, 163, 0.9))",
    },
  ];

  // Auto-rotate slides
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [slides.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="hero-carousel">
      <div className="carousel-container">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`slide ${index === currentSlide ? "active" : ""}`}
            style={{
              backgroundImage: `${slide.gradient}, url(${slide.image})`,
            }}
          >
            <div className="slide-content">
              <div className="slide-text">
                <h1 className="slide-title">{slide.title}</h1>
                <h2 className="slide-subtitle">{slide.subtitle}</h2>
                <p className="slide-description">{slide.description}</p>
                <button className="slide-button">
                  {slide.buttonText}
                  <span className="button-arrow">→</span>
                </button>
              </div>
              <div className="slide-decoration">
                <div className="decoration-circle"></div>
                <div className="decoration-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation arrows */}
      <button className="carousel-nav prev" onClick={prevSlide}>
        <span>‹</span>
      </button>
      <button className="carousel-nav next" onClick={nextSlide}>
        <span>›</span>
      </button>

      {/* Dots indicator */}
      <div className="carousel-dots">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`dot ${index === currentSlide ? "active" : ""}`}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="carousel-progress">
        <div
          className="progress-bar"
          style={{
            width: `${((currentSlide + 1) / slides.length) * 100}%`,
          }}
        />
      </div>

      {/* Slide counter */}
      <div className="slide-counter">
        <span className="current">
          {String(currentSlide + 1).padStart(2, "0")}
        </span>
        <span className="separator">/</span>
        <span className="total">{String(slides.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

export default HeroCarousel;
