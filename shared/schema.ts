import { z } from "zod";

// Player colors for the game
export const PLAYER_COLORS = {
  RED: { hsl: "0 75% 50%", name: "Red" },
  GREEN: { hsl: "145 70% 45%", name: "Green" },
  YELLOW: { hsl: "45 90% 55%", name: "Yellow" },
  BLUE: { hsl: "215 80% 50%", name: "Blue" },
} as const;

export type PlayerColor = keyof typeof PLAYER_COLORS;

// Token position on the board
export const tokenPositionSchema = z.object({
  position: z.number(), // -1 for home, 0-51 for board, 52-57 for finish path
  isInHome: z.boolean(),
  isInFinish: z.boolean(),
  isSafe: z.boolean(),
});

export type TokenPosition = z.infer<typeof tokenPositionSchema>;

// Individual token/piece
export const tokenSchema = z.object({
  id: z.string(),
  tokenIndex: z.number().min(0).max(3), // 0-3 for each player's 4 tokens
  position: z.number(),
  isInHome: z.boolean(),
  isInFinish: z.boolean(),
});

export type Token = z.infer<typeof tokenSchema>;

// Player in the game
export const playerSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.enum(["RED", "GREEN", "YELLOW", "BLUE"]),
  tokens: z.array(tokenSchema),
  isReady: z.boolean().default(false),
  isConnected: z.boolean().default(true),
  isWinner: z.boolean().default(false),
});

export type Player = z.infer<typeof playerSchema>;

// Dice state
export const diceSchema = z.object({
  value: z.number().min(1).max(6),
  isRolling: z.boolean().default(false),
});

export type Dice = z.infer<typeof diceSchema>;

// Game state
export const gameStateSchema = z.object({
  currentPlayerIndex: z.number().min(0).max(3),
  dice: diceSchema,
  gameStarted: z.boolean().default(false),
  gameFinished: z.boolean().default(false),
  winnerId: z.string().optional(),
});

export type GameState = z.infer<typeof gameStateSchema>;

// Room
export const roomSchema = z.object({
  id: z.string(),
  code: z.string(),
  hostId: z.string(),
  players: z.array(playerSchema),
  gameState: gameStateSchema,
  createdAt: z.number(),
});

export type Room = z.infer<typeof roomSchema>;

// WebSocket message types
export const wsMessageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("create_room"), playerName: z.string() }),
  z.object({ type: z.literal("join_room"), roomCode: z.string(), playerName: z.string() }),
  z.object({ type: z.literal("leave_room") }),
  z.object({ type: z.literal("player_ready") }),
  z.object({ type: z.literal("start_game") }),
  z.object({ type: z.literal("roll_dice"), adminValue: z.number().min(1).max(6).optional() }),
  z.object({ type: z.literal("move_token"), tokenIndex: z.number() }),
  z.object({ type: z.literal("skip_turn") }),
]);

export type WSMessage = z.infer<typeof wsMessageSchema>;

// WebSocket server messages
export const wsServerMessageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("room_created"), room: roomSchema, playerId: z.string() }),
  z.object({ type: z.literal("room_joined"), room: roomSchema, playerId: z.string() }),
  z.object({ type: z.literal("room_updated"), room: roomSchema }),
  z.object({ type: z.literal("game_started"), room: roomSchema }),
  z.object({ type: z.literal("dice_rolled"), value: z.number(), room: roomSchema }),
  z.object({ type: z.literal("token_moved"), room: roomSchema }),
  z.object({ type: z.literal("game_finished"), winnerId: z.string(), room: roomSchema }),
  z.object({ type: z.literal("error"), message: z.string() }),
  z.object({ type: z.literal("player_disconnected"), playerId: z.string() }),
]);

export type WSServerMessage = z.infer<typeof wsServerMessageSchema>;

// Insert schemas for creation
export const createPlayerSchema = z.object({
  name: z.string().min(1).max(20),
  color: z.enum(["RED", "GREEN", "YELLOW", "BLUE"]),
});

export type CreatePlayer = z.infer<typeof createPlayerSchema>;
