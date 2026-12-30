import { Server } from "socket.io";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";
import {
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

export function initChatSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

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

        const saved = await createChatMessage({
          userId: user.id,
          authorName: user.full_name || "CookConnect Chef",
          authorRole: user.role || "user",
          text,
        });

        io.emit("chat:message", saved);
        ack?.({ ok: true, message: saved });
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
