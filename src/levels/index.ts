import { parseLevel } from "./parser";
import { warehouseCrossDock } from "./definitions/warehouse-cross-dock";
import { warehouseFinalAudit } from "./definitions/warehouse-final-audit";
import { warehouseFirstShift } from "./definitions/warehouse-first-shift";
import { warehouseLongPush } from "./definitions/warehouse-long-push";
import { warehouseNarrowAisle } from "./definitions/warehouse-narrow-aisle";
import { warehouseStaggeredRacks } from "./definitions/warehouse-staggered-racks";
import { warehouseTwoLanes } from "./definitions/warehouse-two-lanes";
import { warehouseUpDown } from "./definitions/warehouse-up-down";
import { warehouseVerticalSort } from "./definitions/warehouse-vertical-sort";
import { warehouseWideShift } from "./definitions/warehouse-wide-shift";
import type { ParsedLevel } from "./types";

const levelDefinitions = [
  warehouseFirstShift,
  warehouseNarrowAisle,
  warehouseLongPush,
  warehouseTwoLanes,
  warehouseUpDown,
  warehouseWideShift,
  warehouseStaggeredRacks,
  warehouseCrossDock,
  warehouseVerticalSort,
  warehouseFinalAudit,
];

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
