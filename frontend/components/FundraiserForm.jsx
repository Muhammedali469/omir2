import React, { useState } from "react";
import axios from "axios";
import "./FundraiserForm.css";

function FundraiserForm({
  showForm,
  setShowForm,
  fetchFundraisers,
  user,
  setShowAuth,
}) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    target_amount: "",
    card_number: "",
    photo: null,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, photo: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      alert("Сбор ашу үшін алдымен тіркеліңіз!");
      setShowAuth(true);
      return;
    }

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("target_amount", formData.target_amount);
    data.append("card_number", formData.card_number);
    if (formData.photo) {
      data.append("photo", formData.photo);
    }

    try {
      await axios.post("/api/fundraisers", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setShowForm(false);
      setFormData({
        name: "",
        description: "",
        target_amount: "",
        card_number: "",
        photo: null,
      });
      fetchFundraisers();
      alert("Сбор сәтті жасалды!");
    } catch (error) {
      console.error("Error creating fundraiser:", error);
      if (error.response?.status === 401) {
        alert("Сбор ашу үшін алдымен тіркеліңіз!");
        setShowAuth(true);
      } else {
        alert("Қате болды!");
      }
    }
  };

  if (!showForm || !user) return null;

  return (
    <div className="fundraiser-form-container">
      <div className="fundraiser-form-header">
        <h2>Жаңа қайырымдылық сборы</h2>
        <button onClick={() => setShowForm(false)} className="form-close-btn">
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="fundraiser-form">
        <div className="form-group">
          <label>Аты-жөні:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="form-input"
            placeholder="Көмекке мұқтаж адамның аты-жөні"
          />
        </div>

        <div className="form-group">
          <label>Сипаттама:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows="4"
            className="form-textarea"
            placeholder="Көмек неге керек екенін толық сипаттаңыз..."
          />
        </div>

        <div className="form-group">
          <label>Қажетті сома (₸):</label>
          <input
            type="number"
            name="target_amount"
            value={formData.target_amount}
            onChange={handleInputChange}
            required
            className="form-input"
            placeholder="Мысалы: 500000"
          />
        </div>

        <div className="form-group">
          <label>Карта номері немесе телефон:</label>
          <input
            type="text"
            name="card_number"
            value={formData.card_number}
            onChange={handleInputChange}
            required
            className="form-input"
            placeholder="4400 1234 5678 9012 немесе +7 777 123 45 67"
          />
        </div>

        <div className="form-group">
          <label>Фото:</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="form-file-input"
          />
          <small className="file-help">
            JPG, PNG форматтарында. Максимум 5MB.
          </small>
        </div>

        <div className="form-buttons">
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="cancel-btn"
          >
            Бас тарту
          </button>
          <button type="submit" className="submit-btn">
            Сбор жасау
          </button>
        </div>
      </form>
    </div>
  );
}

export default FundraiserForm;
