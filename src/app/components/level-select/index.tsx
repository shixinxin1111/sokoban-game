import type { ParsedLevel } from "@/levels/types";
import styles from "./index.module.css";

type LevelSelectProps = {
  levels: ParsedLevel[];
  currentLevelId: string;
  onSelect: (levelId: string) => void;
  onBack: () => void;
};

export function LevelSelect({
  levels,
  currentLevelId,
  onSelect,
  onBack,
}: LevelSelectProps) {
  return (
    <section className={styles.panel} aria-labelledby="level-select-title">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>关卡清单</p>
          <h1 className={styles.title} id="level-select-title">
            选择关卡
          </h1>
        </div>
        <button className={styles.backButton} type="button" onClick={onBack}>
          返回主页
        </button>
      </div>
      <div className={styles.levels}>
        {levels.map((level, index) => (
          <button
            className={styles.levelCard}
            type="button"
            key={level.id}
            onClick={() => onSelect(level.id)}
          >
            <span className={styles.levelNumber}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className={styles.levelContent}>
              <span className={styles.levelTitle}>{level.title}</span>
              <span className={styles.levelIntro}>{level.intro}</span>
            </span>
            {level.id === currentLevelId ? (
              <span className={styles.currentBadge}>当前进度</span>
            ) : null}
          </button>
        ))}
      </div>
    </section>
  );
}
