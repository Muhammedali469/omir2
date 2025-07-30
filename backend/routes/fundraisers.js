const express = require("express");
const multer = require("multer");
const path = require("path");
const {
  createFundraiser,
  getAllFundraisers,
  getFundraiserById,
  updateCurrentAmount,
} = require("../models/fundraiser.js");
const { authenticateToken } = require("../middleware/auth");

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
const upload = multer({ storage });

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
