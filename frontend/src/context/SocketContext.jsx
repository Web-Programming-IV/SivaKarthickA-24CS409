import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useNotification } from "./NotificationContext.jsx";

const SocketContext = createContext({ socket: null, isConnected: false });

/**
 * Provides a single shared Socket.IO connection for the React app.
 * Automatically handles reconnection, toast notifications, and cleanup.
 */
export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { notify } = useNotification();

  useEffect(() => {
    const configuredSocketUrl = (import.meta.env.VITE_SOCKET_URL || "").trim();
    const configuredApiUrl = (import.meta.env.VITE_API_URL || "").trim();
    const derivedSocketUrl = configuredApiUrl.startsWith("http")
      ? configuredApiUrl.replace(/\/api\/?$/, "")
      : undefined;
    const socketUrl = configuredSocketUrl || derivedSocketUrl;

    const client = io(socketUrl, {
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
    });

    const onConnect = () => {
      setIsConnected(true);
      console.log(`Socket.IO connected: ${client.id}`);
    };

    const onDisconnect = (reason) => {
      setIsConnected(false);
      console.log(`Socket.IO disconnected: ${reason}`);
    };

    const onConnectError = (err) => {
      setIsConnected(false);
      console.warn(`Socket.IO connection error: ${err.message}`);
    };

    const onNotification = (payload) => {
      if (payload?.message) {
        notify(payload.message, payload.type || "info");
      }
    };

    client.on("connect", onConnect);
    client.on("disconnect", onDisconnect);
    client.on("connect_error", onConnectError);
    client.on("notification", onNotification);

    setSocket(client);

    return () => {
      client.off("connect", onConnect);
      client.off("disconnect", onDisconnect);
      client.off("connect_error", onConnectError);
      client.off("notification", onNotification);
      client.disconnect();
    };
  }, [notify]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
