import type { CellType, LevelDefinition, ParsedLevel, Position } from "./types";

const charToCell: Record<string, CellType> = {
  "#": "wall",
  " ": "floor",
  ".": "target",
  $: "floor",
  "*": "target",
  "@": "floor",
  "+": "target",
};

function formatPosition(position: Position) {
  return `(${position.x}, ${position.y})`;
}

export function parseLevel(level: LevelDefinition): ParsedLevel {
  if (level.map.length === 0) {
    throw new Error(`关卡“${level.title}”地图不能为空。`);
  }

  const width = Math.max(...level.map.map((row) => row.length));
  const height = level.map.length;
  const cells: CellType[][] = [];
  const targets: Position[] = [];
  const boxes: Position[] = [];
  const players: Position[] = [];

  for (let y = 0; y < height; y += 1) {
    const row = level.map[y];
    const parsedRow: CellType[] = [];

    for (let x = 0; x < width; x += 1) {
      const char = row[x] ?? " ";
      const cell = charToCell[char];

      if (!cell) {
        throw new Error(
          `关卡“${level.title}”存在不支持的地图字符“${char}”：${formatPosition({ x, y })}。`,
        );
      }

      parsedRow.push(cell);

      if (char === "." || char === "*" || char === "+") {
        targets.push({ x, y });
      }

      if (char === "$" || char === "*") {
        boxes.push({ x, y });
      }

      if (char === "@" || char === "+") {
        players.push({ x, y });
      }
    }

    cells.push(parsedRow);
  }

  if (players.length !== 1) {
    throw new Error(
      `关卡“${level.title}”必须存在且仅存在一个人物，当前数量为 ${players.length}。`,
    );
  }

  if (targets.length === 0) {
    throw new Error(`关卡“${level.title}”必须至少包含一个目标点。`);
  }

  if (boxes.length !== targets.length) {
    throw new Error(`关卡“${level.title}”箱子数量必须等于目标点数量。`);
  }

  return {
    id: level.id,
    title: level.title,
    intro: level.intro,
    width,
    height,
    cells,
    targets,
    boxes,
    player: players[0],
  };
}
