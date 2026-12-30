import { AppError } from "../utils/AppError.js";
import * as Moderation from "../models/moderationModel.js";

const VALID_TYPES = ["chat", "profile", "post", "review", "comment", "recipe"];
const VALID_STATUSES = ["pending", "resolved", "dismissed"];

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid report id", 400);
  }
  return id;
}

export async function submitReport(req, res) {
  const targetType = String(req.body?.targetType || "").trim().toLowerCase();
  const targetLabel = String(req.body?.targetLabel || "").trim();
  const targetExcerpt = String(req.body?.targetExcerpt || "").trim();
  const reason = String(req.body?.reason || "").trim();
  const targetId = req.body?.targetId ? Number(req.body.targetId) : null;
  const reportedUserId = req.body?.reportedUserId
    ? Number(req.body.reportedUserId)
    : null;

  if (!VALID_TYPES.includes(targetType)) {
    throw new AppError(`Invalid target type`, 400);
  }
  if (targetLabel.length < 2 || targetLabel.length > 180) {
    throw new AppError("Target label is required", 400);
  }
  if (reason.length < 3 || reason.length > 160) {
    throw new AppError("Please select or enter a valid reason", 400);
  }

  const report = await Moderation.createReport({
    targetType,
    targetId: Number.isInteger(targetId) && targetId > 0 ? targetId : null,
    targetLabel,
    targetExcerpt: targetExcerpt.slice(0, 500),
    reportedUserId:
      Number.isInteger(reportedUserId) && reportedUserId > 0
        ? reportedUserId
        : null,
    reportedById: req.user?.id ?? null,
    reporterName: req.user?.full_name || "Community Member",
    reason,
  });

  res.status(201).json({ message: "Report submitted for admin review", report });
}

export async function getReports(req, res) {
  const reports = await Moderation.findAllReports({
    status: req.query.status,
  });
  res.json(reports);
}

export async function updateReport(req, res) {
  const id = parseId(req.params.id);
  const status = String(req.body?.status || "").trim().toLowerCase();
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError("Invalid status", 400);
  }
  const report = await Moderation.updateReportStatus(id, status);
  if (!report) {
    throw new AppError("Report not found", 404);
  }
  res.json(report);
}

export async function deleteReport(req, res) {
  const id = parseId(req.params.id);
  const deleted = await Moderation.removeReport(id);
  if (!deleted) {
    throw new AppError("Report not found", 404);
  }
  res.json({ message: "Report removed" });
}
