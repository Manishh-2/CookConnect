import pool from "../config/db.js";

export async function createReviewsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS recipe_reviews (
      id SERIAL PRIMARY KEY,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'Community Cook',
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      text TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findReviewsByRecipeId(recipeId) {
  const result = await pool.query(
    `SELECT r.*, u.avatar_path
     FROM recipe_reviews r
     LEFT JOIN users u ON u.id = r.user_id
     WHERE r.recipe_id = $1
     ORDER BY r.created_at DESC, r.id DESC`,
    [recipeId],
  );
  return result.rows;
}

export async function findReviewsByUserId(userId) {
  const result = await pool.query(
    `SELECT r.*, rec.title AS recipe_title
     FROM recipe_reviews r
     JOIN recipes rec ON rec.id = r.recipe_id
     WHERE r.user_id = $1
     ORDER BY r.created_at DESC, r.id DESC`,
    [userId],
  );
  return result.rows;
}

export async function findReviewById(id) {
  const result = await pool.query(
    "SELECT * FROM recipe_reviews WHERE id = $1",
    [id],
  );
  return result.rows[0];
}

export async function createReview({
  recipeId,
  userId = null,
  authorName,
  rating,
  text,
}) {
  const result = await pool.query(
    `INSERT INTO recipe_reviews (recipe_id, user_id, author_name, rating, text)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [recipeId, userId, authorName, rating, text],
  );
  return result.rows[0];
}

export async function removeReview(id) {
  const result = await pool.query(
    "DELETE FROM recipe_reviews WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
