import pool from "../config/db.js";

export async function createCommunityTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS community_posts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'CookConnect Chef',
      topic VARCHAR(60) NOT NULL,
      title VARCHAR(160) NOT NULL,
      body TEXT NOT NULL,
      image_url TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS community_replies (
      id SERIAL PRIMARY KEY,
      post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'CookConnect Chef',
      text TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function seedCommunityPosts() {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM community_posts",
  );
  if (result.rows[0].count > 0) return;

  const inserted = await pool.query(
    `INSERT INTO community_posts (author_name, topic, title, body, image_url)
     VALUES
       ($1, $2, $3, $4, $5),
       ($6, $7, $8, $9, $10),
       ($11, $12, $13, $14, $15),
       ($16, $17, $18, $19, $20)
     RETURNING id`,
    [
      "Elena Rostova",
      "Baking & Dough",
      "Tips for getting larger air pockets in sourdough without a Dutch oven?",
      "I'm baking in a small home kitchen that only has standard baking sheets and an older electric coil oven. Has anyone had success steaming the oven with cast iron skillets full of ice?",
      "/images/hero-cooking.png",
      "Marcus Vance",
      "Quick Meals",
      "What are your go-to 15-minute weeknight dinners on busy days?",
      "Busy workweeks have been relentless and I am officially tired of instant noodles. What are your fastest high-protein meals made with pantry staples? Bonus points if cleanup requires only one pan or pot.",
      "/images/recipe-pasta.png",
      "Ananya Roy",
      "Ingredient Swaps",
      "Pantry substitute for Mirin and Rice Vinegar in quick Teriyaki glazes?",
      "I ran out of mirin for a salmon bowl recipe. Can I substitute 1 tsp brown sugar mixed with apple cider vinegar, or will the acidity overpower the soy sauce? Let me know what ratios work for you!",
      null,
      "David Kim",
      "Home Cooking",
      "Best spices for a compact pantry on a tight budget?",
      "Setting up my kitchen pantry on a budget. Beyond black pepper and table salt, what are 4-5 versatile spices and seasonings that make simple rice, pasta, and eggs taste amazing?",
      "/images/dorm-spice-setup.png",
    ],
  );

  const [p1, p2, p3, p4] = inserted.rows.map((r) => r.id);
  await pool.query(
    `INSERT INTO community_replies (post_id, author_name, text)
     VALUES
       ($1, 'Marco Silva', 'Preheating a metal tray on the bottom rack and pouring 1 cup of boiling water right when you load the loaf creates awesome oven spring!'),
       ($1, 'Sarah Jenkins', 'You can also invert a stainless steel mixing bowl over the loaf for the first 20 minutes to trap steam.'),
       ($2, 'Priya Patel', 'Garlic butter egg noodles with frozen peas and a fried egg on top—literally 12 minutes and one skillet.'),
       ($3, 'David Kim', '1 tbsp apple cider vinegar + 1.5 tsp honey or brown sugar works great—just simmer 1 extra minute to mellow the tang.'),
       ($4, 'Elena Rostova', 'Smoked paprika, garlic powder, toasted sesame oil, and chili flakes elevate almost any everyday meal immediately.')`,
    [p1, p2, p3, p4],
  );
}

async function attachReplies(posts) {
  if (!posts.length) return [];
  const ids = posts.map((p) => p.id);
  const repliesResult = await pool.query(
    `SELECT * FROM community_replies
     WHERE post_id = ANY($1::int[])
     ORDER BY created_at ASC, id ASC`,
    [ids],
  );

  const byPost = new Map();
  for (const reply of repliesResult.rows) {
    if (!byPost.has(reply.post_id)) byPost.set(reply.post_id, []);
    byPost.get(reply.post_id).push(reply);
  }

  return posts.map((post) => ({
    ...post,
    comments: byPost.get(post.id) || [],
  }));
}

export async function findAllPosts({ topic, search } = {}) {
  const conditions = [];
  const values = [];

  if (typeof topic === "string" && topic.trim()) {
    values.push(topic.trim().toLowerCase());
    conditions.push(`LOWER(topic) = $${values.length}`);
  }

  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    conditions.push(
      `(LOWER(title) LIKE $${values.length} OR LOWER(body) LIKE $${values.length} OR LOWER(author_name) LIKE $${values.length})`,
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT * FROM community_posts ${where} ORDER BY created_at DESC, id DESC`,
    values,
  );
  return attachReplies(result.rows);
}

export async function findPostById(id) {
  const result = await pool.query(
    "SELECT * FROM community_posts WHERE id = $1",
    [id],
  );
  if (!result.rows[0]) return null;
  const [post] = await attachReplies(result.rows);
  return post;
}

export async function createPost({
  userId = null,
  authorName,
  topic,
  title,
  body,
  imageUrl = null,
}) {
  const result = await pool.query(
    `INSERT INTO community_posts (user_id, author_name, topic, title, body, image_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, authorName, topic, title, body, imageUrl],
  );
  return { ...result.rows[0], comments: [] };
}

export async function updatePost(id, { topic, title, body, imageUrl }) {
  const result = await pool.query(
    `UPDATE community_posts
     SET topic = $1,
         title = $2,
         body = $3,
         image_url = $4,
         updated_at = NOW()
     WHERE id = $5
     RETURNING *`,
    [topic, title, body, imageUrl, id],
  );
  if (!result.rows[0]) return null;
  const [post] = await attachReplies(result.rows);
  return post;
}

export async function removePost(id) {
  const result = await pool.query(
    "DELETE FROM community_posts WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}

export async function createReply({ postId, userId = null, authorName, text }) {
  const result = await pool.query(
    `INSERT INTO community_replies (post_id, user_id, author_name, text)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [postId, userId, authorName, text],
  );
  return result.rows[0];
}

export async function findReplyById(id) {
  const result = await pool.query(
    "SELECT * FROM community_replies WHERE id = $1",
    [id],
  );
  return result.rows[0];
}

export async function removeReply(id) {
  const result = await pool.query(
    "DELETE FROM community_replies WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
