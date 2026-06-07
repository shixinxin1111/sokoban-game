import type { ParsedLevel } from "@/levels/types";

const progressKey = "sokoban-game:progress:v1";

type SavedProgress = {
  currentLevelId: string;
  updatedAt: string;
};

function getFirstLevel(levels: ParsedLevel[]) {
  const firstLevel = levels[0];

  if (!firstLevel) {
    throw new Error("至少需要配置一个关卡。");
  }

  return firstLevel;
}

export function loadProgress(levels: ParsedLevel[]) {
  const firstLevel = getFirstLevel(levels);

  try {
    const rawProgress = window.localStorage.getItem(progressKey);

    if (!rawProgress) {
      return firstLevel.id;
    }

    const progress = JSON.parse(rawProgress) as Partial<SavedProgress>;
    const savedLevel = levels.find(
      (level) => level.id === progress.currentLevelId,
    );

    return savedLevel?.id ?? firstLevel.id;
  } catch {
    return firstLevel.id;
  }
}

export function saveProgress(levelId: string) {
  const progress: SavedProgress = {
    currentLevelId: levelId,
    updatedAt: new Date().toISOString(),
  };

  window.localStorage.setItem(progressKey, JSON.stringify(progress));
}

export function getNextLevelId(currentLevelId: string, levels: ParsedLevel[]) {
  const currentIndex = levels.findIndex((level) => level.id === currentLevelId);

  if (currentIndex === -1) {
    return getFirstLevel(levels).id;
  }

  return levels[currentIndex + 1]?.id ?? levels[currentIndex].id;
}
