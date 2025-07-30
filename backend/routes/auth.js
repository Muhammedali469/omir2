const express = require("express");
const {
  createUser,
  getUserByEmail,
  validatePassword,
} = require("../models/user");
const { generateToken } = require("../middleware/auth");

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user exists
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: "Email бұрын тіркелген" });
    }

    // Create user
    const user = await createUser({ username, email, password });
    const token = generateToken(user.id);

    res.status(201).json({
      message: "Тіркелу сәтті аяқталды",
      user: { id: user.id, username: user.username, email: user.email },
      token,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Тіркелу кезінде қате болды" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: "Email немесе құпия сөз қате" });
    }

    // Validate password
    const isValidPassword = await validatePassword(
      password,
      user.password_hash
    );
    if (!isValidPassword) {
      return res.status(400).json({ error: "Email немесе құпия сөз қате" });
    }

    const token = generateToken(user.id);

    res.json({
      message: "Кіру сәтті аяқталды",
      user: { id: user.id, username: user.username, email: user.email },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Кіру кезінде қате болды" });
  }
});

module.exports = router;
