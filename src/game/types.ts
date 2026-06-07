import type { ParsedLevel, Position } from "@/levels/types";

export type Direction = "up" | "down" | "left" | "right";

export type GameState = {
  level: ParsedLevel;
  player: Position;
  boxes: Position[];
  steps: number;
  pushes: number;
  completed: boolean;
};

export type MoveResult = {
  state: GameState;
  moved: boolean;
  pushed: boolean;
  pushedOnTarget: boolean;
  blocked: boolean;
  completed: boolean;
};
