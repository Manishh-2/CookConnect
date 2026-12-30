import pool from "../config/db.js";

export async function createModerationTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS moderation_reports (
      id SERIAL PRIMARY KEY,
      target_type VARCHAR(30) NOT NULL,
      target_id INTEGER,
      target_label VARCHAR(180) NOT NULL,
      target_excerpt TEXT,
      reported_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      reported_by_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      reporter_name VARCHAR(100) NOT NULL DEFAULT 'Community Member',
      reason VARCHAR(160) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'resolved', 'dismissed')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      resolved_at TIMESTAMP
    )
  `);
}

export async function createReport({
  targetType,
  targetId = null,
  targetLabel,
  targetExcerpt = "",
  reportedUserId = null,
  reportedById = null,
  reporterName = "Community Member",
  reason,
}) {
  const result = await pool.query(
    `INSERT INTO moderation_reports (
       target_type, target_id, target_label, target_excerpt,
       reported_user_id, reported_by_id, reporter_name, reason
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      targetType,
      targetId,
      targetLabel,
      targetExcerpt,
      reportedUserId,
      reportedById,
      reporterName,
      reason,
    ],
  );
  return result.rows[0];
}

export async function findAllReports({ status } = {}) {
  const values = [];
  let where = "";
  if (typeof status === "string" && status.trim()) {
    values.push(status.trim().toLowerCase());
    where = "WHERE r.status = $1";
  }

  const result = await pool.query(
    `SELECT r.*,
            ru.full_name AS reported_user_name,
            ru.avatar_path AS reported_user_avatar
     FROM moderation_reports r
     LEFT JOIN users ru ON ru.id = r.reported_user_id
     ${where}
     ORDER BY r.created_at DESC, r.id DESC`,
    values,
  );
  return result.rows;
}

export async function updateReportStatus(id, status) {
  const resolvedAt = status === "pending" ? null : new Date();
  const result = await pool.query(
    `UPDATE moderation_reports
     SET status = $1, resolved_at = $2
     WHERE id = $3
     RETURNING *`,
    [status, resolvedAt, id],
  );
  return result.rows[0];
}

export async function removeReport(id) {
  const result = await pool.query(
    "DELETE FROM moderation_reports WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
}
