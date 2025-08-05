import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./FundraiserDetail.css";

function FundraiserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fundraiser, setFundraiser] = useState(null);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [donationAmount, setDonationAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Get current user
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isOwner = user && fundraiser && user.id === fundraiser.user_id;

  useEffect(() => {
    fetchFundraiserDetails();
  }, [id]);

  const fetchFundraiserDetails = async () => {
    try {
      setLoading(true);
      const [fundraiserResponse, mediaResponse] = await Promise.all([
        axios.get(`/api/fundraisers/${id}`),
        axios.get(`/api/fundraisers/${id}/media`),
      ]);

      setFundraiser(fundraiserResponse.data);
      setMediaFiles(mediaResponse.data);
    } catch (error) {
      console.error("Error fetching fundraiser details:", error);
      setError("Сбор табылмады");
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("kk-KZ").format(amount) + " ₸";
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  const getUrgencyLevel = (level) => {
    const levels = {
      low: { text: "Орташадан төмен", color: "#28a745", icon: "⏳" },
      medium: { text: "Орташа", color: "#ffc107", icon: "⚠️" },
      high: { text: "Жоғары", color: "#fd7e14", icon: "🚨" },
      critical: { text: "Өте маңызды", color: "#dc3545", icon: "🆘" },
    };
    return levels[level] || levels.medium;
  };

  const handleDonateClick = () => {
    setShowDonationModal(true);
    setMessage({ text: "", type: "" });
    setDonationAmount("");
  };

  const handleCloseModal = () => {
    setShowDonationModal(false);
    setDonationAmount("");
    setMessage({ text: "", type: "" });
  };

  const handleDonationSubmit = async (e) => {
    e.preventDefault();

    const amount = parseFloat(donationAmount);
    if (!amount || amount <= 0) {
      setMessage({ text: "Дұрыс сома енгізіңіз", type: "error" });
      return;
    }

    setIsLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const response = await fetch(
        `http://localhost:5000/api/fundraisers/${fundraiser.id}/donate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ amount }),
        }
      );

      if (response.ok) {
        const updatedFundraiser = await response.json();
        setFundraiser(updatedFundraiser);

        const isCompleted =
          updatedFundraiser.current_amount >= updatedFundraiser.target_amount;
        const successMessage = isCompleted
          ? `${formatMoney(amount)} сомасы сәтті қосылды! 🎉 Мақсат орындалды!`
          : `${formatMoney(amount)} сомасы сәтті қосылды! Рахмет!`;

        setMessage({ text: successMessage, type: "success" });
        setDonationAmount("");

        setTimeout(
          () => {
            handleCloseModal();
          },
          isCompleted ? 3000 : 2000
        );
      } else {
        const errorData = await response.json();
        setMessage({
          text: errorData.error || "Қате орын алды",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Donation error:", error);
      setMessage({ text: "Серверге қосылу қатесі", type: "error" });
    }

    setIsLoading(false);
  };

  const formatInputAmount = (value) => {
    const numericValue = value.replace(/[^\d]/g, "");
    return numericValue;
  };

  const handleAmountChange = (e) => {
    const formattedValue = formatInputAmount(e.target.value);
    setDonationAmount(formattedValue);
  };

  if (loading) {
    return (
      <div className="detail-loading">
        <div className="loading-spinner"></div>
        <p>Жүктелуде...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="detail-error">
        <h2>Қате</h2>
        <p>{error}</p>
        <button onClick={() => navigate(-1)} className="btn-back">
          Артқа қайту
        </button>
      </div>
    );
  }

  if (!fundraiser) {
    return null;
  }

  const urgency = getUrgencyLevel(fundraiser.urgency_level);
  const isCompleted = fundraiser.current_amount >= fundraiser.target_amount;
  const photoFiles = mediaFiles.filter((media) => media.file_type === "photo");
  const videoFiles = mediaFiles.filter((media) => media.file_type === "video");
  const documentFiles = mediaFiles.filter(
    (media) => media.file_type === "document"
  );

  return (
    <>
      <div className="fundraiser-detail">
        {/* Header with back button */}
        <div className="detail-header">
          <button onClick={() => navigate(-1)} className="btn-back">
            ← Артқа қайту
          </button>
          {isOwner && (
            <button
              onClick={() => navigate(`/fundraiser/${id}/edit`)}
              className="btn-edit"
            >
              ✏️ Өңдеу
            </button>
          )}
        </div>

        {/* Main content */}
        <div className="detail-content">
          {/* Title and basic info */}
          <div className="detail-title-section">
            <h1 className="detail-title">{fundraiser.name}</h1>
            {fundraiser.creator_name && (
              <p className="detail-creator">
                Құрған: <strong>{fundraiser.creator_name}</strong>
              </p>
            )}

            {/* Urgency indicator */}
            <div
              className="urgency-indicator"
              style={{ borderColor: urgency.color }}
            >
              <span className="urgency-icon">{urgency.icon}</span>
              <span className="urgency-text" style={{ color: urgency.color }}>
                Шұғылдық: {urgency.text}
              </span>
            </div>
          </div>

          {/* Main image */}
          {fundraiser.photo_url && (
            <div className="detail-main-image">
              <img
                src={`http://localhost:5000${fundraiser.photo_url}`}
                alt={fundraiser.name}
              />
            </div>
          )}

          {/* Progress section */}
          <div className="detail-progress-section">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${getProgressPercentage(
                    fundraiser.current_amount,
                    fundraiser.target_amount
                  )}%`,
                }}
              />
            </div>
            <div className="progress-info">
              <div className="progress-amounts">
                <span className="current-amount">
                  <strong>{formatMoney(fundraiser.current_amount)}</strong>{" "}
                  жиналды
                </span>
                <span className="target-amount">
                  Мақсат:{" "}
                  <strong>{formatMoney(fundraiser.target_amount)}</strong>
                </span>
              </div>
              <div className="progress-percentage">
                {getProgressPercentage(
                  fundraiser.current_amount,
                  fundraiser.target_amount
                ).toFixed(1)}
                %
              </div>
            </div>
          </div>

          {/* Medical information */}
          <div className="medical-info-section">
            <h2>Медициналық ақпарат</h2>

            {fundraiser.medical_diagnosis && (
              <div className="info-block">
                <h3>🏥 Диагноз</h3>
                <p>{fundraiser.medical_diagnosis}</p>
              </div>
            )}

            {fundraiser.detailed_description && (
              <div className="info-block">
                <h3>📋 Толық сипаттама</h3>
                <p>{fundraiser.detailed_description}</p>
              </div>
            )}

            {fundraiser.treatment_needed && (
              <div className="info-block">
                <h3>💊 Қажетті емдеу</h3>
                <p>{fundraiser.treatment_needed}</p>
              </div>
            )}

            {fundraiser.patient_age && (
              <div className="info-block">
                <h3>👤 Пациенттің жасы</h3>
                <p>{fundraiser.patient_age} жас</p>
              </div>
            )}

            {!fundraiser.detailed_description &&
              !fundraiser.medical_diagnosis && (
                <div className="info-block">
                  <h3>📋 Сипаттама</h3>
                  <p>{fundraiser.description}</p>
                </div>
              )}
          </div>

          {/* Media gallery */}
          {(photoFiles.length > 0 || videoFiles.length > 0) && (
            <div className="media-gallery-section">
              <h2>Фото және видео материалдар</h2>

              {photoFiles.length > 0 && (
                <div className="media-group">
                  <h3>📸 Фотосуреттер</h3>
                  <div className="photo-gallery">
                    {photoFiles.map((photo, index) => (
                      <div key={photo.id} className="photo-item">
                        <img
                          src={`http://localhost:5000${photo.file_url}`}
                          alt={photo.description || `Фото ${index + 1}`}
                        />
                        {photo.description && (
                          <p className="photo-description">
                            {photo.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {videoFiles.length > 0 && (
                <div className="media-group">
                  <h3>🎥 Видео материалдар</h3>
                  <div className="video-gallery">
                    {videoFiles.map((video, index) => (
                      <div key={video.id} className="video-item">
                        <video controls>
                          <source
                            src={`http://localhost:5000${video.file_url}`}
                          />
                          Браузер видео қолдамайды
                        </video>
                        {video.description && (
                          <p className="video-description">
                            {video.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payment info and donation */}
          <div className="payment-section">
            <div className="payment-info">
              <h3>💳 Көмек көрсету үшін:</h3>
              <div className="card-number">{fundraiser.card_number}</div>
            </div>

            <div className="donation-action">
              {isCompleted ? (
                <div className="completion-badge">🎉 Мақсат орындалды!</div>
              ) : (
                <button
                  onClick={handleDonateClick}
                  className="btn-donate-large"
                >
                  💝 Көмектесу
                </button>
              )}
            </div>
          </div>

          {/* Creation date */}
          <div className="detail-footer">
            <p className="creation-date">
              Құрылған:{" "}
              {new Date(fundraiser.created_at).toLocaleDateString("kk-KZ")}
            </p>
          </div>
        </div>
      </div>

      {/* Donation Modal */}
      {showDonationModal && (
        <div className="donation-modal-overlay" onClick={handleCloseModal}>
          <div className="donation-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Көмек көрсету</h3>
            <p
              style={{
                textAlign: "center",
                color: "#6c757d",
                marginBottom: "20px",
              }}
            >
              <strong>{fundraiser.name}</strong> үшін
            </p>

            <form onSubmit={handleDonationSubmit} className="donation-form">
              <label htmlFor="donationAmount">Сома (₸):</label>
              <input
                type="text"
                id="donationAmount"
                value={donationAmount}
                onChange={handleAmountChange}
                placeholder="мысалы: 5000"
                required
                autoFocus
              />

              {message.text && (
                <div className={`donation-${message.type}`}>{message.text}</div>
              )}

              <div className="donation-buttons">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn-cancel"
                  disabled={isLoading}
                >
                  Болдырмау
                </button>
                <button
                  type="submit"
                  className="btn-donate"
                  disabled={isLoading || !donationAmount}
                >
                  {isLoading
                    ? "Жіберілуде..."
                    : `${
                        donationAmount
                          ? formatMoney(parseInt(donationAmount) || 0)
                          : ""
                      } көмектесу`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default FundraiserDetail;
