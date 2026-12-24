import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
      avatar_path TEXT,
      bio TEXT,
      location VARCHAR(120),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path TEXT",
  );
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT");
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS location VARCHAR(120)",
  );
}

const PUBLIC_COLUMNS =
  "id, full_name, email, role, avatar_path, bio, location, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function findAllUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id`,
  );
  return result.rows;
}

export async function deleteUserById(id) {
  const result = await pool.query(
    `DELETE FROM users WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id],
  );
  return result.rows[0];
}

export async function upsertAdmin(fullName, email, passwordHash) {
  await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE
     SET role = 'admin', password_hash = EXCLUDED.password_hash, updated_at = NOW()`,
    [fullName, email, passwordHash],
  );
}

export async function createUser(
  fullName,
  email,
  passwordHash,
  avatarPath = null,
  role = "user",
) {
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, avatar_path, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, email, passwordHash, avatarPath, role],
  );
  return result.rows[0];
}

export async function setAvatar(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users
     SET avatar_path = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id],
  );
  return result.rows[0];
}

export async function updateUserProfile(id, { fullName, bio, location }) {
  const result = await pool.query(
    `UPDATE users
     SET full_name = $1, bio = $2, location = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, bio ?? null, location ?? null, id],
  );
  return result.rows[0];
}

export async function updateUserPassword(userId, passwordHash) {
  const result = await pool.query(
    `UPDATE users
     SET password_hash = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING ${PUBLIC_COLUMNS}`,
    [passwordHash, userId],
  );
  return result.rows[0];
}
