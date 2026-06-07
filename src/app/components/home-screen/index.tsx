import type { ParsedLevel } from "@/levels/types";
import styles from "./index.module.css";

type HomeScreenProps = {
  currentLevel: ParsedLevel;
  canQuit: boolean;
  onStart: () => void;
  onSelectLevel: () => void;
  onQuit: () => void;
};

export function HomeScreen({
  currentLevel,
  canQuit,
  onStart,
  onSelectLevel,
  onQuit,
}: HomeScreenProps) {
  return (
    <section className={styles.home} aria-labelledby="home-title">
      <div className={styles.badge}>复古仓库 / {currentLevel.title}</div>
      <h1 className={styles.title} id="home-title">
        推箱子
      </h1>
      <p className={styles.description}>
        夜班仓库只剩旧木箱、磨损地板和几处发亮的目标点。用方向键移动，把每只箱子推到标记位置。
      </p>
      <div className={styles.actions}>
        <button
          className={styles.primaryButton}
          type="button"
          onClick={onStart}
        >
          开始游戏
        </button>
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={onSelectLevel}
        >
          选择关卡
        </button>
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={onQuit}
          disabled={!canQuit}
        >
          退出游戏
        </button>
      </div>
      {!canQuit ? (
        <p className={styles.hint}>浏览器预览环境不支持直接退出应用。</p>
      ) : null}
    </section>
  );
}
