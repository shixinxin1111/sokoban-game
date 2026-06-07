import { useCallback, useEffect, useMemo, useState } from "react";
import { GameBoard } from "@/app/components/game-board";
import { HomeScreen } from "@/app/components/home-screen";
import { LevelSelect } from "@/app/components/level-select";
import { createSoundController } from "@/game/sound";
import { getNextLevelId, loadProgress, saveProgress } from "@/game/progress";
import { createGameState, movePlayer } from "@/game/rules";
import type { Direction, GameState } from "@/game/types";
import { getAllLevels, getLevelById } from "@/levels";
import { currentTheme } from "@/themes";
import styles from "./index.module.css";

type PageState = "home" | "level-select" | "playing";

const keyToDirection: Record<string, Direction | undefined> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

export function App() {
  const levels = useMemo(() => getAllLevels(), []);
  const soundController = useMemo(() => createSoundController(), []);
  const [page, setPage] = useState<PageState>("home");
  const [progressLevelId, setProgressLevelId] = useState(() =>
    loadProgress(levels),
  );
  const [currentLevelId, setCurrentLevelId] = useState(progressLevelId);
  const [gameState, setGameState] = useState<GameState>(() =>
    createGameState(getLevelById(progressLevelId) ?? levels[0]),
  );
  const [moveHistory, setMoveHistory] = useState<GameState[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const currentLevel = getLevelById(currentLevelId) ?? levels[0];
  const progressLevel = getLevelById(progressLevelId) ?? levels[0];
  const hasElectronQuit = typeof window.sokobanApp?.quit === "function";
  const nextLevelId = getNextLevelId(gameState.level.id, levels);
  const hasNextLevel = nextLevelId !== gameState.level.id;

  function startLevel(levelId: string, shouldSaveProgress: boolean) {
    const level = getLevelById(levelId) ?? levels[0];

    setCurrentLevelId(level.id);
    setGameState(createGameState(level));
    setMoveHistory([]);
    setPage("playing");

    if (shouldSaveProgress) {
      saveProgress(level.id);
      setProgressLevelId(level.id);
    }
  }

  function handleStart() {
    const savedLevelId = loadProgress(levels);

    setProgressLevelId(savedLevelId);
    startLevel(savedLevelId, false);
  }

  const handleMove = useCallback(
    (direction: Direction) => {
      const result = movePlayer(gameState, direction);

      if (result.blocked && soundEnabled) {
        soundController.playBlocked();
      }

      if (result.pushedOnTarget && soundEnabled) {
        soundController.playPushOnTarget();
      } else if (result.pushed && soundEnabled) {
        soundController.playPush();
      } else if (result.moved && soundEnabled) {
        soundController.playMove();
      }

      if (result.completed && !gameState.completed) {
        const nextLevelId = getNextLevelId(gameState.level.id, levels);

        saveProgress(nextLevelId);
        setProgressLevelId(nextLevelId);

        if (soundEnabled) {
          soundController.playWin();
        }
      }

      if (result.moved) {
        setMoveHistory((history) => [...history, gameState]);
      }

      setGameState(result.state);
    },
    [gameState, levels, soundController, soundEnabled],
  );

  function handleUndo() {
    const previousState = moveHistory.at(-1);

    if (!previousState || gameState.completed) {
      return;
    }

    setGameState(previousState);
    setMoveHistory((history) => history.slice(0, -1));
  }

  function handleRestart() {
    setGameState(createGameState(currentLevel));
    setMoveHistory([]);
  }

  function handleQuit() {
    window.sokobanApp?.quit();
  }

  useEffect(() => {
    if (page !== "playing") {
      return undefined;
    }

    function handleKeyDown(event: KeyboardEvent) {
      const direction = keyToDirection[event.key];

      if (!direction) {
        return;
      }

      event.preventDefault();
      handleMove(direction);
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleMove, page]);

  return (
    <main className={`${styles.page} ${currentTheme.className}`}>
      {page === "home" ? (
        <HomeScreen
          currentLevel={progressLevel}
          canQuit={hasElectronQuit}
          onStart={handleStart}
          onSelectLevel={() => setPage("level-select")}
          onQuit={handleQuit}
        />
      ) : null}

      {page === "level-select" ? (
        <LevelSelect
          levels={levels}
          currentLevelId={progressLevelId}
          onBack={() => setPage("home")}
          onSelect={(levelId) => startLevel(levelId, true)}
        />
      ) : null}

      {page === "playing" ? (
        <section className={styles.gameShell} aria-label="游戏区域">
          <div className={styles.gameLayout}>
            <div className={styles.boardColumn}>
              <GameBoard state={gameState} theme={currentTheme} />

              {gameState.completed ? (
                <div className={styles.winOverlay} role="presentation">
                  <div
                    className={styles.winDialog}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="win-title"
                  >
                    <p className={styles.winEyebrow}>任务完成</p>
                    <h2 id="win-title">恭喜通关</h2>
                    <p className={styles.winMessage}>
                      你已把所有木箱推到目标点，仓库通道恢复畅通。
                    </p>
                    <div className={styles.winStats} aria-label="通关统计">
                      <span>
                        <strong>{gameState.steps}</strong>步
                      </span>
                      <span>
                        <strong>{gameState.pushes}</strong>
                        次推动
                      </span>
                    </div>
                    <p className={styles.winProgress}>
                      进度已保存到{hasNextLevel ? "下一关" : "最后一关"}。
                    </p>
                    <div className={styles.winActions}>
                      <button type="button" onClick={() => setPage("home")}>
                        返回主页
                      </button>
                      <button type="button" onClick={handleRestart}>
                        再来一次
                      </button>
                      <button
                        type="button"
                        onClick={() => setPage("level-select")}
                      >
                        选择关卡
                      </button>
                      {hasNextLevel ? (
                        <button
                          type="button"
                          onClick={() => startLevel(nextLevelId, false)}
                        >
                          进入下一关
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <aside className={styles.sidePanel} aria-label="关卡信息和操作">
              <div>
                <p className={styles.eyebrow}>{currentTheme.name}</p>
                <h1 className={styles.levelTitle}>{gameState.level.title}</h1>
                <p className={styles.levelIntro}>{gameState.level.intro}</p>
              </div>

              <p className={styles.helpText}>
                使用方向键移动。人物只能推动一只箱子，箱子不能推过墙或另一只箱子。
              </p>

              <div className={styles.stats} aria-label="游戏统计">
                <span>步数：{gameState.steps}</span>
                <span>推动：{gameState.pushes}</span>
                <span>目标：{gameState.level.targets.length}</span>
              </div>

              <div className={styles.toolbar}>
                <button type="button" onClick={() => setPage("home")}>
                  返回主页
                </button>
                <button
                  type="button"
                  disabled={moveHistory.length === 0 || gameState.completed}
                  onClick={handleUndo}
                >
                  返回上一步
                </button>
                <button type="button" onClick={handleRestart}>
                  重新开始
                </button>
                <button type="button" onClick={() => setPage("level-select")}>
                  选择关卡
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((enabled) => !enabled)}
                >
                  音效{soundEnabled ? "开" : "关"}
                </button>
              </div>
            </aside>
          </div>
        </section>
      ) : null}
    </main>
  );
}
