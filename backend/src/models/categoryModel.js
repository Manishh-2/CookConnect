import pool from "../config/db.js";

const STARTER_CATEGORIES = [
  {
    name: "Breakfast",
    slug: "breakfast",
    subtitle: "Quick mornings",
    description:
      "Fast energizers, smoothie bowls, egg dishes, and everyday morning staples.",
    iconUrl: "/icons/breakfast.svg",
  },
  {
    name: "Lunch",
    slug: "lunch",
    subtitle: "Midday fuel",
    description:
      "Fresh grain bowls, wraps, salads, and packable midday meals under 20 minutes.",
    iconUrl: "/icons/lunch.svg",
  },
  {
    name: "Dinner",
    slug: "dinner",
    subtitle: "Comfort meals",
    description:
      "Hearty one-pan pastas, stir-fries, curries, and weeknight home classics.",
    iconUrl: "/icons/dinner.svg",
  },
  {
    name: "Snacks",
    slug: "snacks",
    subtitle: "Quick bites",
    description:
      "Crunchy air-fryer bites, quick dips, and easy snacking with minimal cleanup.",
    iconUrl: "/icons/snacks.svg",
  },
  {
    name: "Desserts",
    slug: "desserts",
    subtitle: "Sweet treats",
    description:
      "Mug cakes, molten lava pots, no-bake treats, and easy weekend bakes.",
    iconUrl: "/icons/desserts.svg",
  },
];

export async function createCategoriesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(60) UNIQUE NOT NULL,
      slug VARCHAR(80) UNIQUE NOT NULL,
      subtitle VARCHAR(100) NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      icon_url TEXT NOT NULL DEFAULT '/icons/dinner.svg',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function seedCategories() {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM categories",
  );
  if (result.rows[0].count > 0) return;

  for (const cat of STARTER_CATEGORIES) {
    await pool.query(
      `INSERT INTO categories (name, slug, subtitle, description, icon_url)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (name) DO NOTHING`,
      [cat.name, cat.slug, cat.subtitle, cat.description, cat.iconUrl],
    );
  }
}

export async function findAllCategories() {
  const result = await pool.query(`
    SELECT c.*,
           COUNT(r.id)::int AS recipe_count
    FROM categories c
    LEFT JOIN recipes r ON LOWER(r.category) = LOWER(c.name)
    GROUP BY c.id
    ORDER BY c.id ASC
  `);
  return result.rows;
}

export async function findCategoryById(id) {
  const result = await pool.query("SELECT * FROM categories WHERE id = $1", [
    id,
  ]);
  return result.rows[0];
}

export async function createCategory({
  name,
  slug,
  subtitle,
  description,
  iconUrl,
}) {
  const result = await pool.query(
    `INSERT INTO categories (name, slug, subtitle, description, icon_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *, 0::int AS recipe_count`,
    [name, slug, subtitle, description, iconUrl],
  );
  return result.rows[0];
}

export async function updateCategory(
  id,
  { name, slug, subtitle, description, iconUrl },
) {
  const result = await pool.query(
    `UPDATE categories
     SET name = $1,
         slug = $2,
         subtitle = $3,
         description = $4,
         icon_url = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [name, slug, subtitle, description, iconUrl, id],
  );
  return result.rows[0];
}

export async function removeCategory(id) {
  const result = await pool.query(
    "DELETE FROM categories WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
