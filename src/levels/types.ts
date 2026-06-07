export type CellType = "floor" | "wall" | "target";

export type Position = {
  x: number;
  y: number;
};

export type LevelDefinition = {
  id: string;
  title: string;
  intro: string;
  map: string[];
};

export type ParsedLevel = {
  id: string;
  title: string;
  intro: string;
  width: number;
  height: number;
  cells: CellType[][];
  targets: Position[];
  boxes: Position[];
  player: Position;
};
