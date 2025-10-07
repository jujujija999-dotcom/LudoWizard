import { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode } from "react";
import type { WSMessage, WSServerMessage, Room } from "@shared/schema";

interface WebSocketContextType {
  isConnected: boolean;
  room: Room | null;
  playerId: string;
  error: string | null;
  createRoom: (playerName: string) => void;
  joinRoom: (roomCode: string, playerName: string) => void;
  leaveRoom: () => void;
  setReady: () => void;
  startGame: () => void;
  rollDice: (adminValue?: number) => void;
  moveToken: (tokenIndex: number) => void;
  skipTurn: () => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [room, setRoom] = useState<Room | null>(null);
  const [playerId, setPlayerId] = useState<string>(() => localStorage.getItem("playerId") || "");
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  const sendMessage = useCallback((message: WSMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.error("WebSocket not connected");
    }
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("WebSocket connected");
      setIsConnected(true);
      setError(null);

      // If we have stored credentials, try to reconnect to the room
      const storedPlayerId = localStorage.getItem("playerId");
      const storedRoomId = localStorage.getItem("roomId");
      const storedRoomCode = localStorage.getItem("roomCode");
      
      // Note: For now, we don't have a reconnect message type
      // The user will need to rejoin manually if the connection is lost
      // This could be enhanced with a proper reconnect handshake
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as WSServerMessage;

        switch (message.type) {
          case "room_created":
          case "room_joined":
            setRoom(message.room);
            setPlayerId(message.playerId);
            localStorage.setItem("playerId", message.playerId);
            localStorage.setItem("roomId", message.room.id);
            localStorage.setItem("roomCode", message.room.code);
            break;

          case "room_updated":
          case "game_started":
          case "dice_rolled":
          case "token_moved":
            setRoom(message.room);
            break;

          case "game_finished":
            setRoom(message.room);
            break;

          case "error":
            setError(message.message);
            break;

          case "player_disconnected":
            // Player disconnected, room will be updated
            break;
        }
      } catch (err) {
        console.error("Failed to parse WebSocket message:", err);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      setError("Connection error");
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setIsConnected(false);
      
      // Attempt to reconnect after 3 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log("Attempting to reconnect...");
        connect();
      }, 3000);
    };

    wsRef.current = ws;
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const createRoom = useCallback((playerName: string) => {
    sendMessage({ type: "create_room", playerName });
  }, [sendMessage]);

  const joinRoom = useCallback((roomCode: string, playerName: string) => {
    sendMessage({ type: "join_room", roomCode, playerName });
  }, [sendMessage]);

  const leaveRoom = useCallback(() => {
    sendMessage({ type: "leave_room" });
    localStorage.removeItem("playerId");
    localStorage.removeItem("roomId");
    localStorage.removeItem("roomCode");
    setRoom(null);
    setPlayerId("");
  }, [sendMessage]);

  const setReady = useCallback(() => {
    sendMessage({ type: "player_ready" });
  }, [sendMessage]);

  const startGame = useCallback(() => {
    sendMessage({ type: "start_game" });
  }, [sendMessage]);

  const rollDice = useCallback((adminValue?: number) => {
    sendMessage({ type: "roll_dice", adminValue });
  }, [sendMessage]);

  const moveToken = useCallback((tokenIndex: number) => {
    sendMessage({ type: "move_token", tokenIndex });
  }, [sendMessage]);

  const skipTurn = useCallback(() => {
    sendMessage({ type: "skip_turn" });
  }, [sendMessage]);

  const value: WebSocketContextType = {
    isConnected,
    room,
    playerId,
    error,
    createRoom,
    joinRoom,
    leaveRoom,
    setReady,
    startGame,
    rollDice,
    moveToken,
    skipTurn,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within WebSocketProvider");
  }
  return context;
}
