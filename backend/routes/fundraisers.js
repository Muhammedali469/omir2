const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  createFundraiser,
  getAllFundraisers,
  getFundraiserById,
  updateCurrentAmount,
  updateFundraiser,
  addMediaFile,
  deleteMediaFile,
  updateMediaDescription,
  getMediaByFundraiserId,
} = require("../models/fundraiser.js");
const { authenticateToken } = require("../middleware/auth");
const pool = require("../db.js");

const router = express.Router();

// File upload config (uploads to backend/uploads)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    // Accept images and videos
    if (
      file.mimetype.startsWith("image/") ||
      file.mimetype.startsWith("video/")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image and video files are allowed"), false);
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

// Create fundraiser (requires authentication)
router.post(
  "/",
  authenticateToken,
  upload.single("photo"),
  async (req, res) => {
    try {
      const { name, description, target_amount, card_number } = req.body;
      const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
      const fundraiser = await createFundraiser({
        name,
        description,
        photo_url,
        target_amount,
        card_number,
        user_id: req.user.id,
      });
      res.status(201).json(fundraiser);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Update fundraiser (requires authentication)
router.put(
  "/:id",
  authenticateToken,
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "mediaFiles", maxCount: 10 },
  ]),
  async (req, res) => {
    try {
      const fundraiserId = req.params.id;

      // Check if fundraiser exists and user is owner
      const existingFundraiser = await getFundraiserById(fundraiserId);
      if (!existingFundraiser) {
        return res.status(404).json({ error: "Fundraiser not found" });
      }

      if (existingFundraiser.user_id !== req.user.id) {
        return res
          .status(403)
          .json({ error: "Not authorized to edit this fundraiser" });
      }

      // Prepare update data
      const updateData = {};
      const allowedFields = [
        "name",
        "description",
        "target_amount",
        "card_number",
        "detailed_description",
        "treatment_needed",
        "urgency_level",
        "medical_diagnosis",
        "patient_age",
      ];

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined && req.body[field] !== "") {
          updateData[field] = req.body[field];
        }
      });

      // Handle main photo update
      if (req.files && req.files.photo && req.files.photo[0]) {
        updateData.photo_url = `/uploads/${req.files.photo[0].filename}`;

        // Delete old photo if exists
        if (existingFundraiser.photo_url) {
          const oldPhotoPath = path.join(
            __dirname,
            "..",
            existingFundraiser.photo_url
          );
          if (fs.existsSync(oldPhotoPath)) {
            fs.unlinkSync(oldPhotoPath);
          }
        }
      }

      // Update fundraiser basic info
      let updatedFundraiser = existingFundraiser;
      if (Object.keys(updateData).length > 0) {
        updatedFundraiser = await updateFundraiser(fundraiserId, updateData);
      }

      // Handle media file deletions
      if (req.body.deletedMediaIds) {
        const deletedIds = JSON.parse(req.body.deletedMediaIds);
        for (const mediaId of deletedIds) {
          const mediaFile = await deleteMediaFile(mediaId);
          if (mediaFile && mediaFile.file_url) {
            const filePath = path.join(__dirname, "..", mediaFile.file_url);
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          }
        }
      }

      // Handle media description updates
      if (req.body.updatedMediaDescriptions) {
        const updates = JSON.parse(req.body.updatedMediaDescriptions);
        for (const update of updates) {
          await updateMediaDescription(update.id, update.description);
        }
      }

      // Handle new media files
      if (req.files && req.files.mediaFiles) {
        for (let i = 0; i < req.files.mediaFiles.length; i++) {
          const file = req.files.mediaFiles[i];
          const description = req.body[`mediaDescription_${i}`] || "";
          const fileType =
            req.body[`mediaType_${i}`] ||
            (file.mimetype.startsWith("image/") ? "photo" : "video");

          await addMediaFile(fundraiserId, {
            file_url: `/uploads/${file.filename}`,
            file_type: fileType,
            file_name: file.originalname,
            file_size: file.size,
            description: description,
            display_order: i,
          });
        }
      }

      res.json(updatedFundraiser);
    } catch (err) {
      console.error("Update fundraiser error:", err);
      res.status(500).json({ error: err.message });
    }
  }
);

// Get all fundraisers (public)
router.get("/", async (req, res) => {
  try {
    const fundraisers = await getAllFundraisers();
    res.json(fundraisers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get fundraiser by id (public)
router.get("/:id", async (req, res) => {
  try {
    const fundraiser = await getFundraiserById(req.params.id);
    if (!fundraiser) return res.status(404).json({ error: "Not found" });
    res.json(fundraiser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get media files for a fundraiser
router.get("/:id/media", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM fundraiser_media 
       WHERE fundraiser_id = $1 
       ORDER BY display_order ASC, created_at ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update current amount - add donation (public - no auth required)
router.post("/:id/donate", async (req, res) => {
  try {
    const { amount } = req.body;
    const fundraiser = await updateCurrentAmount(req.params.id, amount);
    res.json(fundraiser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
