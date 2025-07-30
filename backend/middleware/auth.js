const jwt = require("jsonwebtoken");
const { getUserById } = require("../models/user");

const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Токен жоқ" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await getUserById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: "Пайдаланушы табылмады" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: "Жарамсыз токен" });
  }
};

const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "24h" });
};

module.exports = {
  authenticateToken,
  generateToken,
};
