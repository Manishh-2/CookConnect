import pool from "../config/db.js";

export async function createExperiencesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cooking_experiences (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      recipe_id INTEGER REFERENCES recipes(id) ON DELETE SET NULL,
      recipe_title VARCHAR(160) NOT NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'CookConnect Chef',
      rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
      difficulty_feel VARCHAR(40) NOT NULL DEFAULT 'Spot On',
      notes TEXT NOT NULL,
      tweak TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '/images/hero-cooking.png',
      likes INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findAllExperiences({ recipeId, search, userId } = {}) {
  const conditions = [];
  const values = [];

  if (recipeId) {
    values.push(Number(recipeId));
    conditions.push(`e.recipe_id = $${values.length}`);
  }
  if (userId) {
    values.push(Number(userId));
    conditions.push(`e.user_id = $${values.length}`);
  }
  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    const idx = values.length;
    conditions.push(
      `(LOWER(e.recipe_title) LIKE $${idx} OR LOWER(e.author_name) LIKE $${idx} OR LOWER(e.notes) LIKE $${idx} OR LOWER(e.tweak) LIKE $${idx})`,
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT e.*, u.avatar_path AS author_avatar
     FROM cooking_experiences e
     LEFT JOIN users u ON u.id = e.user_id
     ${where}
     ORDER BY e.created_at DESC, e.id DESC`,
    values,
  );
  return result.rows;
}

export async function findExperienceById(id) {
  const result = await pool.query(
    `SELECT e.*, u.avatar_path AS author_avatar
     FROM cooking_experiences e
     LEFT JOIN users u ON u.id = e.user_id
     WHERE e.id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createExperience({
  userId = null,
  recipeId = null,
  recipeTitle,
  authorName,
  rating,
  difficultyFeel,
  notes,
  tweak = "",
  imageUrl = "/images/hero-cooking.png",
}) {
  const result = await pool.query(
    `INSERT INTO cooking_experiences (
       user_id, recipe_id, recipe_title, author_name,
       rating, difficulty_feel, notes, tweak, image_url
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      userId,
      recipeId,
      recipeTitle,
      authorName,
      rating,
      difficultyFeel,
      notes,
      tweak,
      imageUrl,
    ],
  );
  return result.rows[0];
}

export async function updateExperience(
  id,
  { recipeId, recipeTitle, rating, difficultyFeel, notes, tweak, imageUrl },
) {
  const result = await pool.query(
    `UPDATE cooking_experiences
     SET recipe_id = $1,
         recipe_title = $2,
         rating = $3,
         difficulty_feel = $4,
         notes = $5,
         tweak = $6,
         image_url = $7,
         updated_at = NOW()
     WHERE id = $8
     RETURNING *`,
    [recipeId, recipeTitle, rating, difficultyFeel, notes, tweak, imageUrl, id],
  );
  return result.rows[0];
}

export async function incrementLikes(id, delta = 1) {
  const result = await pool.query(
    `UPDATE cooking_experiences
     SET likes = GREATEST(0, likes + $1)
     WHERE id = $2
     RETURNING *`,
    [delta, id],
  );
  return result.rows[0];
}

export async function removeExperience(id) {
  const result = await pool.query(
    "DELETE FROM cooking_experiences WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
