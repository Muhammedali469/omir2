const pool = require("../db.js");

async function createFundraiser({
  name,
  description,
  photo_url,
  target_amount,
  card_number,
  user_id,
}) {
  const result = await pool.query(
    `INSERT INTO fundraisers (name, description, photo_url, target_amount, current_amount, card_number, user_id)
     VALUES ($1, $2, $3, $4, 0, $5, $6) RETURNING *`,
    [name, description, photo_url, target_amount, card_number, user_id]
  );
  return result.rows[0];
}

async function getAllFundraisers() {
  const result = await pool.query(`
    SELECT f.*, u.username as creator_name 
    FROM fundraisers f 
    LEFT JOIN users u ON f.user_id = u.id 
    ORDER BY f.id DESC
  `);
  return result.rows;
}

async function getFundraiserById(id) {
  const result = await pool.query(
    `
    SELECT f.*, u.username as creator_name 
    FROM fundraisers f 
    LEFT JOIN users u ON f.user_id = u.id 
    WHERE f.id = $1
  `,
    [id]
  );
  return result.rows[0];
}

async function updateCurrentAmount(id, amount) {
  const result = await pool.query(
    "UPDATE fundraisers SET current_amount = current_amount + $1 WHERE id = $2 RETURNING *",
    [amount, id]
  );
  return result.rows[0];
}

module.exports = {
  createFundraiser,
  getAllFundraisers,
  getFundraiserById,
  updateCurrentAmount,
};
