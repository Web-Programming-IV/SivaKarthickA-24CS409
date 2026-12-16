import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

let ioInstance = null;

/**
 * Simple cookie header parser so Socket.IO handshakes can read HttpOnly cookies
 * without adding extra dependencies.
 */
function parseCookies(cookieHeader = "") {
  const cookies = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    cookies[key] = decodeURIComponent(value);
  }

  return cookies;
}

/**
 * Attaches Socket.IO to the existing Express HTTP server.
 */
export function initSocket(httpServer, allowedOrigins = []) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`Socket.IO CORS blocked origin: ${origin}`));
      },
      credentials: true,
    },
  });

  // Optional authentication middleware for socket handshake.
  // Allows public browsing clients to connect, while authenticating
  // logged-in users using the existing HttpOnly JWT cookie or handshake token.
  ioInstance.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie || "");
      const token = cookies.token || socket.handshake.auth?.token || null;

      if (!token) {
        socket.user = null;
        return next();
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id name");

      socket.user = user
        ? { id: user._id.toString(), name: user.name }
        : null;
      return next();
    } catch {
      // Do not block public updates if an old/expired cookie is present,
      // but ensure private access remains unauthenticated.
      socket.user = null;
      return next();
    }
  });

  ioInstance.on("connection", (socket) => {
    console.log(
      `Socket connected: ${socket.id} (${socket.user ? `user:${socket.user.id}` : "guest"})`
    );

    // Private room subscription strictly validates server-side authentication.
    // Ignores any client-supplied userId.
    socket.on("subscribePrivate", (callback) => {
      if (!socket.user) {
        const errorResponse = {
          success: false,
          message: "Unauthorized: login required for private notifications.",
        };
        socket.emit("authError", errorResponse);
        if (typeof callback === "function") callback(errorResponse);
        return;
      }

      const room = `user:${socket.user.id}`;
      socket.join(room);
      const okResponse = {
        success: true,
        message: "Subscribed to private notifications.",
      };
      if (typeof callback === "function") callback(okResponse);
    });

    socket.on("disconnect", (reason) => {
      console.log(`Socket disconnected: ${socket.id} (${reason})`);
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

/**
 * Emits a public item event (newItem, itemUpdated, itemDeleted) to all clients.
 */
export function emitItemEvent(eventName, payload) {
  if (!ioInstance) return;
  ioInstance.emit(eventName, payload);
}

/**
 * Emits a user-facing notification toast event to all connected clients.
 */
export function emitNotification({ type = "info", message, itemId, itemType }) {
  if (!ioInstance || !message) return;
  ioInstance.emit("notification", {
    type,
    message,
    itemId: itemId || null,
    itemType: itemType || null,
    timestamp: new Date().toISOString(),
  });
}
