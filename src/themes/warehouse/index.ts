import type { BoardTheme } from "../types";
import styles from "./theme.module.css";
import boxOnTarget from "./assets/box-on-target.svg";
import box from "./assets/box.svg";
import floor from "./assets/floor.svg";
import player from "./assets/player.svg";
import target from "./assets/target.svg";
import wall from "./assets/wall.svg";

export const warehouseTheme: BoardTheme = {
  id: "warehouse",
  name: "复古仓库",
  className: styles.warehouseTheme,
  assets: {
    floor,
    wall,
    target,
    box,
    boxOnTarget,
    player,
  },
};
