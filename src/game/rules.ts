import type { CellType, ParsedLevel, Position } from "@/levels/types";
import type { Direction, GameState, MoveResult } from "./types";

const directionDelta: Record<Direction, Position> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function samePosition(a: Position, b: Position) {
  return a.x === b.x && a.y === b.y;
}

function nextPosition(position: Position, direction: Direction) {
  const delta = directionDelta[direction];

  return {
    x: position.x + delta.x,
    y: position.y + delta.y,
  };
}

function getCell(level: ParsedLevel, position: Position): CellType | undefined {
  return level.cells[position.y]?.[position.x];
}

function findBoxIndex(boxes: Position[], position: Position) {
  return boxes.findIndex((box) => samePosition(box, position));
}

function isTarget(level: ParsedLevel, position: Position) {
  return level.targets.some((target) => samePosition(target, position));
}

function canStandOn(level: ParsedLevel, boxes: Position[], position: Position) {
  const cell = getCell(level, position);

  return (
    cell !== undefined &&
    cell !== "wall" &&
    findBoxIndex(boxes, position) === -1
  );
}

export function isCompleted(state: GameState) {
  return state.level.targets.every((target) =>
    state.boxes.some((box) => samePosition(box, target)),
  );
}

export function createGameState(level: ParsedLevel): GameState {
  const state = {
    level,
    player: { ...level.player },
    boxes: level.boxes.map((box) => ({ ...box })),
    steps: 0,
    pushes: 0,
    completed: false,
  };

  return {
    ...state,
    completed: isCompleted(state),
  };
}

export function movePlayer(state: GameState, direction: Direction): MoveResult {
  if (state.completed) {
    return {
      state,
      moved: false,
      pushed: false,
      pushedOnTarget: false,
      blocked: false,
      completed: true,
    };
  }

  const playerTarget = nextPosition(state.player, direction);
  const boxIndex = findBoxIndex(state.boxes, playerTarget);

  if (boxIndex === -1) {
    if (!canStandOn(state.level, state.boxes, playerTarget)) {
      return {
        state,
        moved: false,
        pushed: false,
        pushedOnTarget: false,
        blocked: true,
        completed: false,
      };
    }

    const nextState: GameState = {
      ...state,
      player: playerTarget,
      steps: state.steps + 1,
    };

    return {
      state: nextState,
      moved: true,
      pushed: false,
      pushedOnTarget: false,
      blocked: false,
      completed: nextState.completed,
    };
  }

  const boxTarget = nextPosition(playerTarget, direction);

  if (!canStandOn(state.level, state.boxes, boxTarget)) {
    return {
      state,
      moved: false,
      pushed: false,
      pushedOnTarget: false,
      blocked: true,
      completed: false,
    };
  }

  const boxes = state.boxes.map((box, index) =>
    index === boxIndex ? boxTarget : box,
  );
  const nextState: GameState = {
    ...state,
    player: playerTarget,
    boxes,
    steps: state.steps + 1,
    pushes: state.pushes + 1,
    completed: false,
  };
  const completed = isCompleted(nextState);
  const pushedOnTarget =
    !isTarget(state.level, state.boxes[boxIndex]) &&
    isTarget(state.level, boxTarget);

  return {
    state: {
      ...nextState,
      completed,
    },
    moved: true,
    pushed: true,
    pushedOnTarget,
    blocked: false,
    completed,
  };
}
