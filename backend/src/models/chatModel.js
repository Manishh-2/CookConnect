import pool from "../config/db.js";

export async function createChatTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'CookConnect Chef',
      author_role VARCHAR(20) NOT NULL DEFAULT 'user',
      text TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findRecentMessages(limit = 50) {
  const result = await pool.query(
    `SELECT * FROM (
       SELECT m.id,
              m.user_id,
              m.author_name,
              m.author_role,
              m.text,
              m.created_at,
              u.avatar_path
       FROM chat_messages m
       LEFT JOIN users u ON u.id = m.user_id
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT $1
     ) recent
     ORDER BY created_at ASC, id ASC`,
    [limit],
  );
  return result.rows;
}

export async function findMessageById(id) {
  const result = await pool.query("SELECT * FROM chat_messages WHERE id = $1", [
    id,
  ]);
  return result.rows[0];
}

export async function createChatMessage({
  userId = null,
  authorName,
  authorRole = "user",
  text,
}) {
  const result = await pool.query(
    `INSERT INTO chat_messages (user_id, author_name, author_role, text)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, authorName, authorRole, text],
  );
  return result.rows[0];
}

export async function removeChatMessage(id) {
  const result = await pool.query(
    "DELETE FROM chat_messages WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}

export async function clearChatIfInactive(minutes = 60) {
  const latest = await pool.query(
    "SELECT MAX(created_at) AS last_at FROM chat_messages",
  );
  const lastAt = latest.rows[0]?.last_at;
  if (!lastAt) return false;

  const inactiveMs = Date.now() - new Date(lastAt).getTime();
  if (inactiveMs >= minutes * 60 * 1000) {
    await pool.query("DELETE FROM chat_messages");
    return true;
  }
  return false;
}
