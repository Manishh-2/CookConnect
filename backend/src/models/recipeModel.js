import pool from "../config/db.js";

export async function createRecipesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS recipes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      title VARCHAR(120) NOT NULL,
      category VARCHAR(40) NOT NULL,
      cook_time VARCHAR(40) NOT NULL,
      description TEXT NOT NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'CookConnect Chef',
      image_url TEXT NOT NULL DEFAULT '/images/recipe-pasta.png',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE recipes
    ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS recipes_title_category_unique
    ON recipes (LOWER(title), LOWER(category))
  `);
}

export async function seedRecipes() {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM recipes",
  );

  if (result.rows[0].count === 0) {
    await pool.query(
      `INSERT INTO recipes (title, category, cook_time, description, author_name, image_url)
       VALUES
         ($1, $2, $3, $4, $5, $6),
         ($7, $8, $9, $10, $11, $12),
         ($13, $14, $15, $16, $17, $18),
         ($19, $20, $21, $22, $23, $24)`,
      [
        "Creamy Garlic Herb Pasta",
        "Dinner",
        "25 mins",
        "Silky garlic parmesan pasta tossed with fresh parsley, basil, and cracked black pepper.",
        "Sarah Jenkins",
        "/images/recipe-pasta.png",
        "Berry Acai Smoothie Bowl",
        "Breakfast",
        "10 mins",
        "Chilled acai and banana smoothie topped with fresh blueberries, sliced banana, and crunchy granola.",
        "Alex Rivera",
        "/images/recipe-acai.png",
        "Roasted Chickpea Salad",
        "Lunch",
        "20 mins",
        "Crispy spiced chickpeas over crisp greens, cherry tomatoes, cucumber, and a zesty lemon dressing.",
        "Priya Patel",
        "/images/recipe-chickpea.png",
        "Dark Chocolate Lava Pots",
        "Desserts",
        "35 mins",
        "Rich molten-center chocolate cakes baked in individual ramekins for an easy dorm-friendly dessert.",
        "David Kim",
        "/images/recipe-lava-pots.png",
      ],
    );
  }
}

export async function findAll({ category, search } = {}) {
  const conditions = [];
  const values = [];

  if (typeof category === "string" && category.trim()) {
    values.push(category.trim().toLowerCase());
    conditions.push(`LOWER(category) = $${values.length}`);
  }

  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    conditions.push(
      `(LOWER(title) LIKE $${values.length} OR LOWER(description) LIKE $${values.length})`,
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT * FROM recipes ${where} ORDER BY created_at DESC, id DESC`,
    values,
  );
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query("SELECT * FROM recipes WHERE id = $1", [id]);
  return result.rows[0];
}

export async function create({
  userId = null,
  title,
  category,
  cookTime,
  description,
  authorName,
  imageUrl,
}) {
  const result = await pool.query(
    `INSERT INTO recipes (user_id, title, category, cook_time, description, author_name, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [userId, title, category, cookTime, description, authorName, imageUrl],
  );
  return result.rows[0];
}

export async function update(
  id,
  { title, category, cookTime, description, imageUrl },
) {
  const result = await pool.query(
    `UPDATE recipes
     SET title = $1,
         category = $2,
         cook_time = $3,
         description = $4,
         image_url = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [title, category, cookTime, description, imageUrl, id],
  );
  return result.rows[0];
}

export async function remove(id) {
  const result = await pool.query(
    "DELETE FROM recipes WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
