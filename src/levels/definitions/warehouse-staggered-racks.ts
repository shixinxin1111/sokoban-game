import type { LevelDefinition } from "../types";

export const warehouseStaggeredRacks: LevelDefinition = {
  id: "warehouse-staggered-racks",
  title: "第七关：错位货架",
  intro: "目标点呈阶梯分布，依次处理每一行，避免来回绕路。",
  map: [
    "###########",
    "# @       #",
    "#  $ .    #",
    "#   $ .   #",
    "#    $ .  #",
    "#         #",
    "###########",
  ],
};
