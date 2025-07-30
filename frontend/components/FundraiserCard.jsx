import React from "react";
import "./FundraiserCard.css";

function FundraiserCard({ fundraiser }) {
  const formatMoney = (amount) => {
    return new Intl.NumberFormat("kk-KZ").format(amount) + " ₸";
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  return (
    <div className="fundraiser-card">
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
              <strong>{formatMoney(fundraiser.current_amount)}</strong> жиналды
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
      </div>
    </div>
  );
}

export default FundraiserCard;
