import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FundraiserCard.css";

function FundraiserCard({ fundraiser: initialFundraiser, onFundraiserUpdate }) {
  const navigate = useNavigate();
  const [fundraiser, setFundraiser] = useState(initialFundraiser);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [donationAmount, setDonationAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("kk-KZ").format(amount) + " ₸";
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  const isCompleted = fundraiser.current_amount >= fundraiser.target_amount;

  const handleCardClick = (e) => {
    // Don't navigate if clicking on the donate button
    if (
      e.target.closest(".btn-help") ||
      e.target.closest(".completion-badge")
    ) {
      return;
    }
    navigate(`/fundraiser/${fundraiser.id}`);
  };

  const handleDonateClick = (e) => {
    e.stopPropagation(); // Prevent card click navigation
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

        // Check if fundraiser is now completed
        const isCompleted =
          updatedFundraiser.current_amount >= updatedFundraiser.target_amount;
        const successMessage = isCompleted
          ? `${formatMoney(amount)} сомасы сәтті қосылды! 🎉 Мақсат орындалды!`
          : `${formatMoney(amount)} сомасы сәтті қосылды! Рахмет!`;

        setMessage({
          text: successMessage,
          type: "success",
        });
        setDonationAmount("");

        // Update the fundraiser list in parent component
        if (onFundraiserUpdate) {
          onFundraiserUpdate();
        }

        // Close modal after 2-3 seconds (longer if completed)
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
    // Remove non-digits and limit to reasonable amount
    const numericValue = value.replace(/[^\d]/g, "");
    return numericValue;
  };

  const handleAmountChange = (e) => {
    const formattedValue = formatInputAmount(e.target.value);
    setDonationAmount(formattedValue);
  };

  return (
    <>
      <div
        className={`fundraiser-card ${isCompleted ? "completed" : ""}`}
        onClick={handleCardClick}
      >
        {fundraiser.photo_url && (
          <img
            src={`http://localhost:5000${fundraiser.photo_url}`}
            alt={fundraiser.name}
            className="fundraiser-image"
          />
        )}

        <div className="fundraiser-content">
          <h3 className="fundraiser-title">{fundraiser.name}</h3>
          {fundraiser.creator_name && (
            <p className="fundraiser-creator">
              Құрған: {fundraiser.creator_name}
            </p>
          )}
          <p className="fundraiser-description">{fundraiser.description}</p>

          <div className="fundraiser-progress">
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
              <span className="current-amount">
                <strong>{formatMoney(fundraiser.current_amount)}</strong>{" "}
                жиналды
              </span>
              <span className="target-amount">
                Мақсат: <strong>{formatMoney(fundraiser.target_amount)}</strong>
              </span>
            </div>
          </div>

          <div className="payment-info">
            <strong>Көмек көрсету үшін:</strong>
            <br />
            <span className="card-number">{fundraiser.card_number}</span>
          </div>

          <div className="fundraiser-date">
            Құрылған:{" "}
            {new Date(fundraiser.created_at).toLocaleDateString("kk-KZ")}
          </div>

          <div className="btn-help">
            {isCompleted ? (
              <div className="completion-badge">🎉 Мақсат орындалды!</div>
            ) : (
              <button onClick={handleDonateClick}>Көмектесу</button>
            )}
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

export default FundraiserCard;
