import type { CSSProperties } from "react";
import type { GameState } from "@/game/types";
import type { BoardTheme } from "@/themes/types";
import styles from "./index.module.css";

type GameBoardProps = {
  state: GameState;
  theme: BoardTheme;
};

function samePosition(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  return a.x === b.x && a.y === b.y;
}

function joinClassNames(classNames: Array<string | false>) {
  return classNames.filter(Boolean).join(" ");
}

export function GameBoard({ state, theme }: GameBoardProps) {
  const stageHeight = 620;
  const boardStyle = {
    "--board-width": state.level.width,
    "--board-height": state.level.height,
    "--board-render-width": `${Math.round((stageHeight * state.level.width) / state.level.height)}px`,
  } as CSSProperties;

  return (
    <div
      className={styles.board}
      style={boardStyle}
      aria-label={`${state.level.title} 棋盘`}
    >
      {state.level.cells.map((row, y) =>
        row.map((cell, x) => {
          const position = { x, y };
          const isTarget = state.level.targets.some((target) =>
            samePosition(target, position),
          );
          const hasBox = state.boxes.some((box) => samePosition(box, position));
          const hasPlayer = samePosition(state.player, position);
          const boxAsset = isTarget
            ? theme.assets.boxOnTarget
            : theme.assets.box;

          return (
            <div
              className={joinClassNames([
                styles.cell,
                cell === "wall" && styles.wall,
                cell !== "wall" && styles.floor,
                isTarget && styles.targetCell,
              ])}
              key={`${x}-${y}`}
            >
              <img
                className={styles.terrain}
                src={cell === "wall" ? theme.assets.wall : theme.assets.floor}
                alt=""
              />
              {isTarget ? (
                <img
                  className={styles.piece}
                  src={theme.assets.target}
                  alt=""
                />
              ) : null}
              {hasBox ? (
                <img className={styles.piece} src={boxAsset} alt="" />
              ) : null}
              {hasPlayer ? (
                <img
                  className={styles.player}
                  src={theme.assets.player}
                  alt=""
                />
              ) : null}
            </div>
          );
        }),
      )}
    </div>
  );
}
