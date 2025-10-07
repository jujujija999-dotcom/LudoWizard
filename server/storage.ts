import { randomUUID } from "crypto";
import type { Room, Player, Token, PlayerColor } from "@shared/schema";

export interface IStorage {
  // Room management
  createRoom(hostId: string, hostName: string): Promise<Room>;
  getRoom(roomId: string): Promise<Room | undefined>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  updateRoom(room: Room): Promise<Room>;
  deleteRoom(roomId: string): Promise<void>;
  
  // Player management
  addPlayerToRoom(roomId: string, playerId: string, playerName: string): Promise<Room | undefined>;
  removePlayerFromRoom(roomId: string, playerId: string): Promise<Room | undefined>;
  updatePlayerReady(roomId: string, playerId: string, isReady: boolean): Promise<Room | undefined>;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private roomCodes: Map<string, string>; // code -> roomId mapping

  constructor() {
    this.rooms = new Map();
    this.roomCodes = new Map();
  }

  private generateRoomCode(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excluding similar looking chars
    let code = "";
    do {
      code = "";
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    } while (this.roomCodes.has(code));
    return code;
  }

  private getAvailableColor(players: Player[]): PlayerColor {
    const usedColors = new Set(players.map(p => p.color));
    const colors: PlayerColor[] = ["RED", "GREEN", "YELLOW", "BLUE"];
    return colors.find(c => !usedColors.has(c)) || "RED";
  }

  private createInitialTokens(): Token[] {
    return Array.from({ length: 4 }, (_, i) => ({
      id: randomUUID(),
      tokenIndex: i,
      position: -1,
      isInHome: true,
      isInFinish: false,
    }));
  }

  async createRoom(hostId: string, hostName: string): Promise<Room> {
    const roomId = randomUUID();
    const code = this.generateRoomCode();

    const hostPlayer: Player = {
      id: hostId,
      name: hostName,
      color: "RED",
      tokens: this.createInitialTokens(),
      isReady: true,
      isConnected: true,
      isWinner: false,
    };

    const room: Room = {
      id: roomId,
      code,
      hostId,
      players: [hostPlayer],
      gameState: {
        currentPlayerIndex: 0,
        dice: { value: 1, isRolling: false },
        gameStarted: false,
        gameFinished: false,
      },
      createdAt: Date.now(),
    };

    this.rooms.set(roomId, room);
    this.roomCodes.set(code, roomId);
    return room;
  }

  async getRoom(roomId: string): Promise<Room | undefined> {
    return this.rooms.get(roomId);
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    const roomId = this.roomCodes.get(code);
    return roomId ? this.rooms.get(roomId) : undefined;
  }

  async updateRoom(room: Room): Promise<Room> {
    this.rooms.set(room.id, room);
    return room;
  }

  async deleteRoom(roomId: string): Promise<void> {
    const room = this.rooms.get(roomId);
    if (room) {
      this.roomCodes.delete(room.code);
      this.rooms.delete(roomId);
    }
  }

  async addPlayerToRoom(roomId: string, playerId: string, playerName: string): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room || room.players.length >= 4) {
      return undefined;
    }

    const newPlayer: Player = {
      id: playerId,
      name: playerName,
      color: this.getAvailableColor(room.players),
      tokens: this.createInitialTokens(),
      isReady: false,
      isConnected: true,
      isWinner: false,
    };

    room.players.push(newPlayer);
    return this.updateRoom(room);
  }

  async removePlayerFromRoom(roomId: string, playerId: string): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    room.players = room.players.filter(p => p.id !== playerId);
    
    // If host left and room is not empty, assign new host
    if (room.hostId === playerId && room.players.length > 0) {
      room.hostId = room.players[0].id;
      room.players[0].isReady = true;
    }

    // Delete room if empty
    if (room.players.length === 0) {
      await this.deleteRoom(roomId);
      return undefined;
    }

    return this.updateRoom(room);
  }

  async updatePlayerReady(roomId: string, playerId: string, isReady: boolean): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    const player = room.players.find(p => p.id === playerId);
    if (player) {
      player.isReady = isReady;
      return this.updateRoom(room);
    }

    return undefined;
  }
}

export const storage = new MemStorage();
