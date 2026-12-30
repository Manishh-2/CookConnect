import { Server } from "socket.io";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";
import {
  clearChatIfInactive,
  createChatMessage,
  findMessageById,
  findRecentMessages,
  removeChatMessage,
} from "../models/chatModel.js";

function parseCookies(header = "") {
  const cookies = {};
  for (const pair of header.split(";")) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

const CHAT_COOLDOWN_MS = 5000;
const CHAT_INACTIVITY_MINUTES = 60;
const INACTIVITY_CHECK_INTERVAL_MS = 60 * 1000;

export function initChatSocket(httpServer) {
  const lastSentByUser = new Map();
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  // Auto-clear chat history if the room has been inactive for 1 hour
  setInterval(async () => {
    try {
      const cleared = await clearChatIfInactive(CHAT_INACTIVITY_MINUTES);
      if (cleared) {
        io.emit("chat:history", []);
      }
    } catch (err) {
      console.error("Chat inactivity cleanup error:", err.message);
    }
  }, INACTIVITY_CHECK_INTERVAL_MS).unref();

  // Authenticate every socket connection via the existing HTTP-only JWT cookie
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie || "");
      const token = cookies[COOKIE_NAME];
      if (!token) {
        return next(new Error("Authentication required"));
      }
      const payload = verifyToken(token);
      const user = await findById(payload.id);
      if (!user) {
        return next(new Error("User account no longer exists"));
      }
      socket.user = user;
      return next();
    } catch {
      return next(new Error("Invalid or expired session"));
    }
  });

  function broadcastOnlineCount() {
    io.emit("chat:onlineCount", io.of("/").sockets.size);
  }

  io.on("connection", async (socket) => {
    const user = socket.user;
    broadcastOnlineCount();

    try {
      await clearChatIfInactive(CHAT_INACTIVITY_MINUTES);
      const history = await findRecentMessages(50);
      socket.emit("chat:history", history);
    } catch (err) {
      console.error("Failed to load chat history:", err.message);
    }

    socket.on("chat:send", async (payload, ack) => {
      try {
        const text =
          typeof payload?.text === "string" ? payload.text.trim() : "";
        if (!text) {
          ack?.({ ok: false, error: "Message cannot be empty" });
          return;
        }
        if (text.length > 500) {
          ack?.({ ok: false, error: "Message must be 500 characters or less" });
          return;
        }

        const now = Date.now();
        const lastSent = lastSentByUser.get(user.id) || 0;
        const elapsed = now - lastSent;
        if (elapsed < CHAT_COOLDOWN_MS) {
          const remainingSec = Math.ceil((CHAT_COOLDOWN_MS - elapsed) / 1000);
          ack?.({
            ok: false,
            error: `Slow mode is on — wait ${remainingSec}s before sending again.`,
            retryAfterMs: CHAT_COOLDOWN_MS - elapsed,
          });
          return;
        }

        const freshUser = (await findById(user.id)) || user;
        const saved = await createChatMessage({
          userId: freshUser.id,
          authorName: freshUser.full_name || "CookConnect Chef",
          authorRole: freshUser.role || "user",
          text,
        });

        lastSentByUser.set(user.id, now);
        const enriched = {
          ...saved,
          avatar_path: freshUser.avatar_path || null,
        };

        io.emit("chat:message", enriched);
        ack?.({ ok: true, message: enriched, cooldownMs: CHAT_COOLDOWN_MS });
      } catch (err) {
        console.error("chat:send error:", err.message);
        ack?.({ ok: false, error: "Could not send message" });
      }
    });

    socket.on("chat:typing", (payload) => {
      socket.broadcast.emit("chat:typing", {
        userId: user.id,
        name: user.full_name || "Chef",
        typing: Boolean(payload?.typing),
      });
    });

    socket.on("chat:delete", async (payload, ack) => {
      try {
        const id = Number(payload?.id);
        if (!Number.isInteger(id) || id < 1) {
          ack?.({ ok: false, error: "Invalid message id" });
          return;
        }
        const existing = await findMessageById(id);
        if (!existing) {
          ack?.({ ok: false, error: "Message not found" });
          return;
        }
        const canDelete =
          user.role === "admin" ||
          (existing.user_id && existing.user_id === user.id);
        if (!canDelete) {
          ack?.({ ok: false, error: "You can only delete your own messages" });
          return;
        }

        await removeChatMessage(id);
        io.emit("chat:deleted", { id });
        ack?.({ ok: true });
      } catch (err) {
        console.error("chat:delete error:", err.message);
        ack?.({ ok: false, error: "Could not delete message" });
      }
    });

    socket.on("disconnect", () => {
      socket.broadcast.emit("chat:typing", {
        userId: user.id,
        name: user.full_name || "Chef",
        typing: false,
      });
      broadcastOnlineCount();
    });
  });

  return io;
}
