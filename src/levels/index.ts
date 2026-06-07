import { parseLevel } from "./parser";
import { microbanLevels } from "./definitions/microban";
import type { ParsedLevel } from "./types";

const levelDefinitions = microbanLevels;

export const levels: ParsedLevel[] = levelDefinitions.map(parseLevel);

export function getAllLevels() {
  return levels;
}

export function getLevelById(id: string) {
  return levels.find((level) => level.id === id);
}

export function getLevelIndex(id: string) {
  return levels.findIndex((level) => level.id === id);
}

export type { ParsedLevel };
