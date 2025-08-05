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

async function updateFundraiser(id, updateData) {
  const fields = [];
  const values = [];
  let paramCount = 1;

  // Build dynamic update query
  Object.keys(updateData).forEach((key) => {
    if (
      updateData[key] !== undefined &&
      updateData[key] !== null &&
      updateData[key] !== ""
    ) {
      fields.push(`${key} = $${paramCount}`);
      values.push(updateData[key]);
      paramCount++;
    }
  });

  if (fields.length === 0) {
    throw new Error("No fields to update");
  }

  values.push(id); // Add id as last parameter

  const result = await pool.query(
    `UPDATE fundraisers SET ${fields.join(
      ", "
    )} WHERE id = $${paramCount} RETURNING *`,
    values
  );

  return result.rows[0];
}

async function addMediaFile(fundraiserId, fileData) {
  const result = await pool.query(
    `INSERT INTO fundraiser_media (fundraiser_id, file_url, file_type, file_name, file_size, description, display_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [
      fundraiserId,
      fileData.file_url,
      fileData.file_type,
      fileData.file_name,
      fileData.file_size,
      fileData.description || "",
      fileData.display_order || 0,
    ]
  );
  return result.rows[0];
}

async function deleteMediaFile(mediaId) {
  const result = await pool.query(
    "DELETE FROM fundraiser_media WHERE id = $1 RETURNING *",
    [mediaId]
  );
  return result.rows[0];
}

async function updateMediaDescription(mediaId, description) {
  const result = await pool.query(
    "UPDATE fundraiser_media SET description = $1 WHERE id = $2 RETURNING *",
    [description, mediaId]
  );
  return result.rows[0];
}

async function getMediaByFundraiserId(fundraiserId) {
  const result = await pool.query(
    `SELECT * FROM fundraiser_media 
     WHERE fundraiser_id = $1 
     ORDER BY display_order ASC, created_at ASC`,
    [fundraiserId]
  );
  return result.rows;
}

module.exports = {
  createFundraiser,
  getAllFundraisers,
  getFundraiserById,
  updateCurrentAmount,
  updateFundraiser,
  addMediaFile,
  deleteMediaFile,
  updateMediaDescription,
  getMediaByFundraiserId,
};
