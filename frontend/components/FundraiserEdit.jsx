import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./FundraiserEdit.css";

function FundraiserEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fundraiser, setFundraiser] = useState(null);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [newMediaFiles, setNewMediaFiles] = useState([]);
  const [deletedMediaIds, setDeletedMediaIds] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    target_amount: "",
    card_number: "",
    detailed_description: "",
    treatment_needed: "",
    urgency_level: "medium",
    medical_diagnosis: "",
    patient_age: "",
    photo: null,
  });

  // Get current user
  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    fetchFundraiserData();
  }, [id]);

  const fetchFundraiserData = async () => {
    try {
      setLoading(true);
      const [fundraiserResponse, mediaResponse] = await Promise.all([
        axios.get(`/api/fundraisers/${id}`),
        axios.get(`/api/fundraisers/${id}/media`),
      ]);

      const fundraiserData = fundraiserResponse.data;

      // Check if user is owner
      if (!user || user.id !== fundraiserData.user_id) {
        setError("Сізге бұл сборды өңдеуге рұқсат жоқ");
        return;
      }

      setFundraiser(fundraiserData);
      setMediaFiles(mediaResponse.data);

      // Fill form with existing data
      setFormData({
        name: fundraiserData.name || "",
        description: fundraiserData.description || "",
        target_amount: fundraiserData.target_amount || "",
        card_number: fundraiserData.card_number || "",
        detailed_description: fundraiserData.detailed_description || "",
        treatment_needed: fundraiserData.treatment_needed || "",
        urgency_level: fundraiserData.urgency_level || "medium",
        medical_diagnosis: fundraiserData.medical_diagnosis || "",
        patient_age: fundraiserData.patient_age || "",
        photo: null,
      });
    } catch (error) {
      console.error("Error fetching fundraiser data:", error);
      setError("Сбор мәліметтерін жүктеу қатесі");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, photo: e.target.files[0] }));
  };

  const handleNewMediaFiles = (e) => {
    const files = Array.from(e.target.files);
    const newMedia = files.map((file) => ({
      file,
      id: Date.now() + Math.random(),
      file_type: file.type.startsWith("image/")
        ? "photo"
        : file.type.startsWith("video/")
        ? "video"
        : "document",
      description: "",
      isNew: true,
    }));
    setNewMediaFiles((prev) => [...prev, ...newMedia]);
  };

  const handleMediaDescriptionChange = (
    mediaId,
    description,
    isNew = false
  ) => {
    if (isNew) {
      setNewMediaFiles((prev) =>
        prev.map((media) =>
          media.id === mediaId ? { ...media, description } : media
        )
      );
    } else {
      setMediaFiles((prev) =>
        prev.map((media) =>
          media.id === mediaId ? { ...media, description } : media
        )
      );
    }
  };

  const handleDeleteMedia = (mediaId, isNew = false) => {
    if (isNew) {
      setNewMediaFiles((prev) => prev.filter((media) => media.id !== mediaId));
    } else {
      setDeletedMediaIds((prev) => [...prev, mediaId]);
      setMediaFiles((prev) => prev.filter((media) => media.id !== mediaId));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const data = new FormData();

      // Add basic fundraiser data
      Object.keys(formData).forEach((key) => {
        if (key !== "photo" && formData[key] !== null && formData[key] !== "") {
          data.append(key, formData[key]);
        }
      });

      // Add main photo if changed
      if (formData.photo) {
        data.append("photo", formData.photo);
      }

      // Add new media files
      newMediaFiles.forEach((media, index) => {
        data.append("mediaFiles", media.file);
        data.append(`mediaDescription_${index}`, media.description);
        data.append(`mediaType_${index}`, media.file_type);
      });

      // Add deleted media IDs
      if (deletedMediaIds.length > 0) {
        data.append("deletedMediaIds", JSON.stringify(deletedMediaIds));
      }

      // Add updated media descriptions
      const updatedMediaDescriptions = mediaFiles
        .filter((media) => media.description !== undefined)
        .map((media) => ({ id: media.id, description: media.description }));

      if (updatedMediaDescriptions.length > 0) {
        data.append(
          "updatedMediaDescriptions",
          JSON.stringify(updatedMediaDescriptions)
        );
      }

      await axios.put(`/api/fundraisers/${id}`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      // Success - redirect to detail page
      navigate(`/fundraiser/${id}`);
    } catch (error) {
      console.error("Error updating fundraiser:", error);
      setError(error.response?.data?.error || "Сборды жаңарту қатесі");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-loading">
        <div className="loading-spinner"></div>
        <p>Жүктелуде...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="edit-error">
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

  const urgencyLevels = [
    { value: "low", label: "Орташадан төмен", color: "#28a745" },
    { value: "medium", label: "Орташа", color: "#ffc107" },
    { value: "high", label: "Жоғары", color: "#fd7e14" },
    { value: "critical", label: "Өте маңызды", color: "#dc3545" },
  ];

  return (
    <div className="fundraiser-edit">
      <div className="edit-header">
        <button onClick={() => navigate(-1)} className="btn-back">
          ← Артқа қайту
        </button>
        <h1>Сборды өңдеу</h1>
      </div>

      <form onSubmit={handleSubmit} className="edit-form">
        {/* Basic Information */}
        <div className="form-section">
          <h2>Негізгі ақпарат</h2>

          <div className="form-group">
            <label htmlFor="name">Сбор атауы *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              maxLength="100"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Қысқаша сипаттама *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows="4"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="target_amount">Мақсатты сома (₸) *</label>
              <input
                type="number"
                id="target_amount"
                name="target_amount"
                value={formData.target_amount}
                onChange={handleInputChange}
                required
                min="1000"
                step="100"
              />
            </div>

            <div className="form-group">
              <label htmlFor="card_number">Карта нөмірі *</label>
              <input
                type="text"
                id="card_number"
                name="card_number"
                value={formData.card_number}
                onChange={handleInputChange}
                required
                placeholder="0000 0000 0000 0000"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="photo">Негізгі фото (өзгерту үшін)</label>
            <input
              type="file"п
              id="photo"
              name="photo"
              accept="image/*"
              onChange={handleFileChange}
            />
            {fundraiser.photo_url && (
              <div className="current-photo">
                <p>Ағымдағы фото:</p>
                <img
                  src={`http://localhost:5000${fundraiser.photo_url}`}
                  alt="Current"
                />
              </div>
            )}
          </div>
        </div>

        {/* Medical Information */}
        <div className="form-section">
          <h2>Медициналық ақпарат</h2>

          <div className="form-group">
            <label htmlFor="medical_diagnosis">Медициналық диагноз</label>
            <textarea
              id="medical_diagnosis"
              name="medical_diagnosis"
              value={formData.medical_diagnosis}
              onChange={handleInputChange}
              rows="3"
              placeholder="Дәрігердің қойған диагнозы"
            />
          </div>

          <div className="form-group">
            <label htmlFor="detailed_description">Толық сипаттама</label>
            <textarea
              id="detailed_description"
              name="detailed_description"
              value={formData.detailed_description}
              onChange={handleInputChange}
              rows="5"
              placeholder="Ауруды толық сипаттаңыз, қалай басталды, қандай белгілер бар"
            />
          </div>

          <div className="form-group">
            <label htmlFor="treatment_needed">Қажетті емдеу</label>
            <textarea
              id="treatment_needed"
              name="treatment_needed"
              value={formData.treatment_needed}
              onChange={handleInputChange}
              rows="4"
              placeholder="Қандай емдеу керек: операция, дәрі-дәрмектер, процедуралар"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="patient_age">Пациенттің жасы</label>
              <input
                type="number"
                id="patient_age"
                name="patient_age"
                value={formData.patient_age}
                onChange={handleInputChange}
                min="0"
                max="120"
                placeholder="жас"
              />
            </div>

            <div className="form-group">
              <label htmlFor="urgency_level">Шұғылдық деңгейі</label>
              <select
                id="urgency_level"
                name="urgency_level"
                value={formData.urgency_level}
                onChange={handleInputChange}
              >
                {urgencyLevels.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Media Files */}
        <div className="form-section">
          <h2>Медиа файлдар</h2>

          {/* Existing Media */}
          {mediaFiles.length > 0 && (
            <div className="existing-media">
              <h3>Қазіргі файлдар</h3>
              <div className="media-grid">
                {mediaFiles.map((media) => (
                  <div key={media.id} className="media-item">
                    {media.file_type === "photo" && (
                      <img
                        src={`http://localhost:5000${media.file_url}`}
                        alt="Media"
                      />
                    )}
                    {media.file_type === "video" && (
                      <video controls>
                        <source
                          src={`http://localhost:5000${media.file_url}`}
                        />
                      </video>
                    )}

                    <div className="media-controls">
                      <input
                        type="text"
                        placeholder="Сипаттама..."
                        value={media.description || ""}
                        onChange={(e) =>
                          handleMediaDescriptionChange(media.id, e.target.value)
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(media.id)}
                        className="btn-delete-media"
                      >
                        🗑️ Өшіру
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Media Files */}
          <div className="new-media-upload">
            <label htmlFor="newMedia">Жаңа файлдар қосу</label>
            <input
              type="file"
              id="newMedia"
              multiple
              accept="image/*,video/*"
              onChange={handleNewMediaFiles}
            />
            <p className="help-text">Фото және видео файлдарды таңдаңыз</p>
          </div>

          {newMediaFiles.length > 0 && (
            <div className="new-media-preview">
              <h3>Жаңа файлдар</h3>
              <div className="media-grid">
                {newMediaFiles.map((media) => (
                  <div key={media.id} className="media-item new">
                    {media.file_type === "photo" && (
                      <img
                        src={URL.createObjectURL(media.file)}
                        alt="New media"
                      />
                    )}
                    {media.file_type === "video" && (
                      <video controls>
                        <source src={URL.createObjectURL(media.file)} />
                      </video>
                    )}

                    <div className="media-controls">
                      <input
                        type="text"
                        placeholder="Сипаттама..."
                        value={media.description}
                        onChange={(e) =>
                          handleMediaDescriptionChange(
                            media.id,
                            e.target.value,
                            true
                          )
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(media.id, true)}
                        className="btn-delete-media"
                      >
                        🗑️ Өшіру
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Submit Buttons */}
        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate(`/fundraiser/${id}`)}
            className="btn-cancel"
            disabled={saving}
          >
            Болдырмау
          </button>
          <button type="submit" className="btn-save" disabled={saving}>
            {saving ? "Сақталуда..." : "Өзгерістерді сақтау"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default FundraiserEdit;
