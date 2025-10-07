import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import type { WSMessage, WSServerMessage, Room, Player, Token } from "@shared/schema";

interface ClientConnection {
  ws: WebSocket;
  playerId: string;
  roomId: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Map<string, ClientConnection>();

  // Broadcast to all players in a room
  function broadcastToRoom(roomId: string, message: WSServerMessage, excludePlayerId?: string) {
    for (const [playerId, client] of clients.entries()) {
      if (client.roomId === roomId && playerId !== excludePlayerId) {
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(JSON.stringify(message));
        }
      }
    }
  }

  // Send to specific player
  function sendToPlayer(playerId: string, message: WSServerMessage) {
    const client = clients.get(playerId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(message));
    }
  }

  // Game logic: Check if token can move
  function canMoveToken(player: Player, token: Token, diceValue: number): boolean {
    // Can leave home on 6
    if (token.isInHome) {
      return diceValue === 6;
    }
    
    // Can't move if already finished
    if (token.isInFinish) {
      return false;
    }

    // Check if move would exceed finish line
    const newPosition = token.position + diceValue;
    if (newPosition > 56) {
      return false;
    }

    return true;
  }

  // Move token logic
  function moveToken(room: Room, playerIndex: number, tokenIndex: number, diceValue: number): Room {
    const player = room.players[playerIndex];
    const token = player.tokens[tokenIndex];

    if (token.isInHome && diceValue === 6) {
      // Move token out of home to starting position
      const startPositions: Record<string, number> = {
        RED: 0,
        GREEN: 13,
        YELLOW: 26,
        BLUE: 39,
      };
      token.position = startPositions[player.color];
      token.isInHome = false;
    } else if (!token.isInHome && !token.isInFinish) {
      token.position += diceValue;
      
      // Check if reached finish area
      if (token.position >= 52) {
        const colorFinishStart: Record<string, number> = {
          RED: 51,
          GREEN: 12,
          YELLOW: 25,
          BLUE: 38,
        };
        
        if (token.position >= 56) {
          token.isInFinish = true;
          token.position = 56;
        }
      }
    }

    // Capture opponent tokens (simplified - same position)
    room.players.forEach((otherPlayer, otherIndex) => {
      if (otherIndex !== playerIndex) {
        otherPlayer.tokens.forEach((otherToken) => {
          if (!otherToken.isInHome && 
              !otherToken.isInFinish && 
              otherToken.position === token.position &&
              !isSafePosition(token.position)) {
            // Send opponent token back home
            otherToken.position = -1;
            otherToken.isInHome = true;
          }
        });
      }
    });

    return room;
  }

  // Check if position is safe
  function isSafePosition(position: number): boolean {
    const safePositions = [0, 8, 13, 21, 26, 34, 39, 47]; // Star positions
    return safePositions.includes(position % 52);
  }

  // Check win condition
  function checkWinner(room: Room): string | undefined {
    for (const player of room.players) {
      const allFinished = player.tokens.every(t => t.isInFinish);
      if (allFinished) {
        player.isWinner = true;
        return player.id;
      }
    }
    return undefined;
  }

  // Next turn logic
  function nextTurn(room: Room, rolledSix: boolean): Room {
    if (!rolledSix) {
      room.gameState.currentPlayerIndex = (room.gameState.currentPlayerIndex + 1) % room.players.length;
    }
    return room;
  }

  wss.on("connection", (ws: WebSocket) => {
    let currentPlayerId = "";
    let currentRoomId = "";

    ws.on("message", async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString()) as WSMessage;

        switch (message.type) {
          case "create_room": {
            const playerId = Math.random().toString(36).substring(7);
            const room = await storage.createRoom(playerId, message.playerName);
            
            currentPlayerId = playerId;
            currentRoomId = room.id;
            clients.set(playerId, { ws, playerId, roomId: room.id });

            const response: WSServerMessage = {
              type: "room_created",
              room,
              playerId,
            };
            ws.send(JSON.stringify(response));
            break;
          }

          case "join_room": {
            const room = await storage.getRoomByCode(message.roomCode);
            if (!room) {
              const error: WSServerMessage = {
                type: "error",
                message: "Room not found",
              };
              ws.send(JSON.stringify(error));
              break;
            }

            if (room.players.length >= 4) {
              const error: WSServerMessage = {
                type: "error",
                message: "Room is full",
              };
              ws.send(JSON.stringify(error));
              break;
            }

            const playerId = Math.random().toString(36).substring(7);
            const updatedRoom = await storage.addPlayerToRoom(room.id, playerId, message.playerName);
            
            if (updatedRoom) {
              currentPlayerId = playerId;
              currentRoomId = updatedRoom.id;
              clients.set(playerId, { ws, playerId, roomId: updatedRoom.id });

              const response: WSServerMessage = {
                type: "room_joined",
                room: updatedRoom,
                playerId,
              };
              ws.send(JSON.stringify(response));

              broadcastToRoom(updatedRoom.id, {
                type: "room_updated",
                room: updatedRoom,
              }, playerId);
            }
            break;
          }

          case "leave_room": {
            if (currentRoomId && currentPlayerId) {
              const room = await storage.removePlayerFromRoom(currentRoomId, currentPlayerId);
              
              if (room) {
                broadcastToRoom(currentRoomId, {
                  type: "room_updated",
                  room,
                });
              }
              
              clients.delete(currentPlayerId);
            }
            break;
          }

          case "player_ready": {
            if (currentRoomId && currentPlayerId) {
              const room = await storage.updatePlayerReady(currentRoomId, currentPlayerId, true);
              
              if (room) {
                broadcastToRoom(room.id, {
                  type: "room_updated",
                  room,
                });
                sendToPlayer(currentPlayerId, {
                  type: "room_updated",
                  room,
                });
              }
            }
            break;
          }

          case "start_game": {
            const room = await storage.getRoom(currentRoomId);
            if (room && room.hostId === currentPlayerId && room.players.length >= 2) {
              room.gameState.gameStarted = true;
              room.gameState.currentPlayerIndex = 0;
              await storage.updateRoom(room);

              broadcastToRoom(room.id, {
                type: "game_started",
                room,
              });
              sendToPlayer(currentPlayerId, {
                type: "game_started",
                room,
              });
            }
            break;
          }

          case "roll_dice": {
            const room = await storage.getRoom(currentRoomId);
            if (!room || !room.gameState.gameStarted) break;

            const currentPlayer = room.players[room.gameState.currentPlayerIndex];
            if (currentPlayer.id !== currentPlayerId) break;

            // Use admin value if provided, otherwise random
            const diceValue = message.adminValue || Math.floor(Math.random() * 6) + 1;
            room.gameState.dice.value = diceValue;
            room.gameState.dice.isRolling = false;

            // Check if player can move any token
            const canMove = currentPlayer.tokens.some(token => canMoveToken(currentPlayer, token, diceValue));
            
            if (!canMove && diceValue !== 6) {
              // No valid moves, skip turn
              nextTurn(room, false);
            }

            await storage.updateRoom(room);

            broadcastToRoom(room.id, {
              type: "dice_rolled",
              value: diceValue,
              room,
            });
            sendToPlayer(currentPlayerId, {
              type: "dice_rolled",
              value: diceValue,
              room,
            });
            break;
          }

          case "move_token": {
            const room = await storage.getRoom(currentRoomId);
            if (!room || !room.gameState.gameStarted) break;

            const playerIndex = room.gameState.currentPlayerIndex;
            const currentPlayer = room.players[playerIndex];
            if (currentPlayer.id !== currentPlayerId) break;

            const token = currentPlayer.tokens[message.tokenIndex];
            const diceValue = room.gameState.dice.value;

            if (canMoveToken(currentPlayer, token, diceValue)) {
              const updatedRoom = moveToken(room, playerIndex, message.tokenIndex, diceValue);
              
              // Check for winner
              const winnerId = checkWinner(updatedRoom);
              if (winnerId) {
                updatedRoom.gameState.gameFinished = true;
                updatedRoom.gameState.winnerId = winnerId;
                await storage.updateRoom(updatedRoom);

                broadcastToRoom(updatedRoom.id, {
                  type: "game_finished",
                  winnerId,
                  room: updatedRoom,
                });
                sendToPlayer(currentPlayerId, {
                  type: "game_finished",
                  winnerId,
                  room: updatedRoom,
                });
              } else {
                nextTurn(updatedRoom, diceValue === 6);
                await storage.updateRoom(updatedRoom);

                broadcastToRoom(updatedRoom.id, {
                  type: "token_moved",
                  room: updatedRoom,
                });
                sendToPlayer(currentPlayerId, {
                  type: "token_moved",
                  room: updatedRoom,
                });
              }
            }
            break;
          }

          case "skip_turn": {
            const room = await storage.getRoom(currentRoomId);
            if (!room) break;

            nextTurn(room, false);
            await storage.updateRoom(room);

            broadcastToRoom(room.id, {
              type: "room_updated",
              room,
            });
            sendToPlayer(currentPlayerId, {
              type: "room_updated",
              room,
            });
            break;
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
        const errorMsg: WSServerMessage = {
          type: "error",
          message: "Invalid message format",
        };
        ws.send(JSON.stringify(errorMsg));
      }
    });

    ws.on("close", async () => {
      if (currentPlayerId && currentRoomId) {
        const room = await storage.removePlayerFromRoom(currentRoomId, currentPlayerId);
        
        if (room) {
          broadcastToRoom(currentRoomId, {
            type: "player_disconnected",
            playerId: currentPlayerId,
          });
          broadcastToRoom(currentRoomId, {
            type: "room_updated",
            room,
          });
        }
        
        clients.delete(currentPlayerId);
      }
    });
  });

  return httpServer;
}
