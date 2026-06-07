# 推箱子游戏首版实现计划

## 概要

在现有 Vite + React + TypeScript + Electron 桌面应用中实现一个首版推箱子游戏。应用启动后直接进入主页面，主页面提供“开始游戏”“选择关卡”“退出游戏”三个入口；游戏进度使用浏览器本地存储保存，重新进入后继续当前关卡。首版内置 2 个关卡，关卡数据放在独立目录，目录内提供统一出口，便于后续增删改查。

整体视觉采用“复古仓库”方向：砖墙、旧木箱、磨损地板、目标点和人物都通过主题包提供，避免通用渐变卡片式界面。移动、推动、撞墙或推不动、通关等状态补充轻量音效，使用 Web Audio 生成短促音效，不引入音频二进制资源。主题资源集中在独立主题目录中，后续切换主题时只需要新增主题包并修改主题出口。

## 当前状态分析

- 当前分支：`develop`。
- 当前页面入口为 [src/app/index.tsx](file:///Users/bytedance/Desktop/App/sokoban-game/src/app/index.tsx)，只渲染 `Hello World`。
- 当前组件样式为 [src/app/index.module.css](file:///Users/bytedance/Desktop/App/sokoban-game/src/app/index.module.css)，只包含居中标题样式。
- 全局样式在 [src/style.css](file:///Users/bytedance/Desktop/App/sokoban-game/src/style.css)，适合作为根节点、背景色、默认字体与 Electron 页面尺寸兜底。
- `tsconfig.json` 已配置 `@/*` 指向 `src/*`，新增跨目录导入优先使用该别名。
- 项目当前仅依赖 React 和 React DOM，不新增界面库或游戏引擎，保持实现直接。
- 当前 [electron/main.ts](file:///Users/bytedance/Desktop/App/sokoban-game/electron/main.ts) 未配置 `preload`，渲染进程不能直接调用 Electron 主进程退出应用；实现“退出游戏”需要补充预加载脚本和安全通信。
- [tsconfig.main.json](file:///Users/bytedance/Desktop/App/sokoban-game/tsconfig.main.json) 的 `rootDir` 为 `electron`，新增 `electron/preload.ts` 会被主进程构建一并输出到 `dist/main`。

## 变更方案

### 1. 应用页面与状态编排

文件：[src/app/index.tsx](file:///Users/bytedance/Desktop/App/sokoban-game/src/app/index.tsx)

- 将当前 `Hello World` 替换为完整应用状态机。
- 定义页面状态：
  - `home`：主页面。
  - `level-select`：关卡选择页。
  - `playing`：游戏页。
- 主页面按钮：
  - “开始游戏”：读取已保存进度，进入当前关卡；没有进度时进入第 1 关。
  - “选择关卡”：展示全部关卡列表，点击后进入对应关卡。
  - “退出游戏”：调用预加载脚本暴露的退出能力，退出整个 Electron 应用。
- 游戏页提供：
  - 当前关卡标题、步数、推动次数。
  - 返回主页、重新开始本关。
  - 通关后展示完成状态，并把当前进度推进到下一关；若已是最后一关，则保留最后一关为当前进度。
- 使用 `useEffect` 监听键盘方向键，只在 `playing` 页面响应，避免主页和选关页误触。

文件：[src/app/index.module.css](file:///Users/bytedance/Desktop/App/sokoban-game/src/app/index.module.css)

- 重写页面样式，建立复古仓库主题。
- 包含主页面、选关列表、游戏信息栏、棋盘、通关提示的布局和响应式尺寸。
- 棋盘使用 CSS Grid，格子尺寸通过 `clamp()` 控制，适配当前 Electron 主窗口。
- 视觉重点：
  - 暖棕、砖红、暗金、旧纸色作为主色。
  - 背景添加低对比纹理、边框、投影和局部磨损感。
  - 按钮做实体木牌或铁牌质感，避免通用卡片渐变。

### 2. 关卡数据独立目录

新增目录：`src/levels`

目录目标：

- 所有关卡定义、类型、解析和查询能力都放在该目录中。
- 后续新增关卡时只改该目录，不需要改游戏规则或页面组件。
- 后续删除、调整顺序、修改标题、查询指定关卡，也通过该目录统一出口完成。

新增目录：`src/levels/definitions`

- 该目录只放具体关卡文件，不放类型、解析器、查询出口或其他辅助代码。
- 每一关一个独立文件，例如 `warehouse-first-shift.ts`、`warehouse-narrow-aisle.ts`。
- 后续新增关卡时，优先在该目录新增单个关卡文件，再到 `src/levels/index.ts` 汇总。

文件：`src/levels/types.ts`

- 定义关卡相关类型：
  - `CellType = "floor" | "wall" | "target"`
  - `Position`
  - `LevelDefinition`
  - `ParsedLevel`
- 约束每关包含 `id`、`title`、`map`、`intro`。

文件：`src/levels/index.ts`

- 首版内置 2 个手工关卡。
- 每关定义放在 `src/levels/definitions` 的独立文件中，`levels` 只负责汇总和排序，减少后续增删改时的冲突。
- 使用字符串地图维护关卡，便于后续编辑：
  - `#`：墙。
  - 空格：地板。
  - `.`：目标点。
  - `$`：箱子。
  - `*`：在目标点上的箱子。
  - `@`：人物。
  - `+`：在目标点上的人物。
- 导出 `levels`、`getAllLevels()`、`getLevelById(id)`、`getLevelIndex(id)` 方法。
- 页面只能通过这些出口读取关卡，不直接散落导入单个关卡数据。

文件：`src/levels/parser.ts`

- 将字符串地图解析成棋盘、人物位置、箱子位置和目标点。
- 做基础校验：
  - 必须存在且仅存在一个人物。
  - 箱子数量必须等于目标点数量。
  - 地图宽高补齐，避免渲染错位。
- 若关卡配置无效，开发期直接抛出中文错误，便于维护关卡数据。

### 3. 推箱子核心规则

新增目录：`src/game`

文件：`src/game/rules.ts`

- 实现纯函数游戏规则，不依赖 React。
- 导出：
  - `createGameState(level)`
  - `movePlayer(state, direction)`
  - `isCompleted(state)`
- 规则按经典推箱子：
  - 人物不能走出地图或穿墙。
  - 人物可走到普通地板或目标点。
  - 人物碰到箱子时尝试推动箱子。
  - 箱子后方是墙或另一只箱子时推动失败，人物不移动。
  - 箱子可被推到地板或目标点。
  - 所有目标点均被箱子占据时通关。
- `movePlayer` 返回结构化结果：
  - `state`
  - `moved`
  - `pushed`
  - `blocked`
  - `completed`
- 步数只在人物成功移动时增加；推动次数只在成功推动箱子时增加。

文件：`src/game/types.ts`

- 定义方向、运行时游戏状态、移动结果等类型，避免类型散落在组件里。

### 4. 进度持久化

文件：`src/game/progress.ts`

- 使用 `localStorage` 保存当前进度。
- 存储 key：`sokoban-game:progress:v1`。
- 保存内容：
  - `currentLevelId`
  - `updatedAt`
- 导出：
  - `loadProgress(levels)`
  - `saveProgress(levelId)`
  - `getNextLevelId(currentLevelId, levels)`
- 兼容异常数据：
  - 读不到进度时返回第 1 关。
  - 存储中的关卡不存在时回退第 1 关。

### 5. 音效

文件：`src/game/sound.ts`

- 使用 Web Audio API 生成短音效，不新增音频文件。
- 导出 `createSoundController()`，包含：
  - `playMove()`
  - `playPush()`
  - `playBlocked()`
  - `playWin()`
- 首次用户交互后再初始化 AudioContext，避免浏览器自动播放限制。
- 声音风格：
  - 移动：短促木地板脚步声。
  - 推箱：低频木箱摩擦声。
  - 阻挡：闷短碰撞声。
  - 通关：简短上行提示音。
- 可在游戏页放置一个小的“音效开关”按钮，默认开启；开关状态只保存在当前运行时，不进入持久进度。

### 6. 可替换主题包

新增目录：`src/themes`

主题包目标：

- 所有视觉主题相关内容集中在主题目录，页面和游戏规则不直接写死具体主题资源。
- 后续要换主题时，新增一个主题包目录，然后修改 `src/themes/index.ts` 的当前主题导出即可生效。
- 主题包包含色值、类名、贴图资源和主题名称，避免资源散落在 `src/app` 或 `src/game`。

文件：`src/themes/types.ts`

- 定义主题结构：
  - `id`
  - `name`
  - `className`
  - `assets.floor`
  - `assets.wall`
  - `assets.target`
  - `assets.box`
  - `assets.boxOnTarget`
  - `assets.player`

文件：`src/themes/warehouse/index.ts`

- 导出首个“复古仓库”主题包。
- 主题名称、主题根类名、各棋盘元素资源都从这里统一提供。

文件：`src/themes/warehouse/theme.module.css`

- 定义主题级 CSS 变量：
  - 页面背景。
  - 棋盘边框。
  - 地板底色。
  - 墙体阴影。
  - 按钮色彩。
  - 状态提示色。
- `App` 根节点挂载当前主题的 `className`，组件样式通过 CSS 变量获得主题色。

目录：`src/themes/warehouse/assets`

- 使用手工 SVG 文件表达核心元素：
  - `floor.svg`：磨损仓库地板。
  - `wall.svg`：砖墙。
  - `box.svg`：木箱。
  - `box-on-target.svg`：被点亮或加盖标识的木箱。
  - `target.svg`：地面目标标记。
  - `player.svg`：俯视角仓库搬运员。
- 保持资产尺寸统一，建议 `96x96` 视图尺寸，方便网格缩放。
- 不使用占位图，不接入外部图片依赖。

文件：`src/themes/index.ts`

- 统一导出 `currentTheme`。
- 首版内容为 `export { warehouseTheme as currentTheme } from "./warehouse";`。
- 后续切换主题时，只需要把该出口改到新的主题包，例如 `./factory` 或 `./pixel-warehouse`，应用即可使用新主题。

### 7. 组件拆分

按现有项目约定，组件固定采用文件夹模式新增：

- `src/app/components/game-board/index.tsx`
- `src/app/components/game-board/index.module.css`
- `src/app/components/home-screen/index.tsx`
- `src/app/components/home-screen/index.module.css`
- `src/app/components/level-select/index.tsx`
- `src/app/components/level-select/index.module.css`

拆分标准：

- `App` 只负责页面状态、当前关卡和游戏状态。
- `GameBoard` 只负责棋盘渲染和格子 class 计算。
- `HomeScreen` 只负责主页面展示和按钮回调。
- `LevelSelect` 只负责关卡列表展示和选择回调。

`src/app/index.tsx` 只保留顶层状态编排和页面切换，不承载棋盘渲染细节。

### 8. 全局样式调整

文件：[src/style.css](file:///Users/bytedance/Desktop/App/sokoban-game/src/style.css)

- 保留根节点高度、背景和 Electron 页面兜底。
- 调整全局字体栈和基础背景色以匹配复古仓库视觉。
- 增加 `button` 的字体继承、基础可点击行为兜底。
- 不放组件级布局和棋盘样式，避免全局样式膨胀。

### 9. 退出整个应用

文件：[electron/main.ts](file:///Users/bytedance/Desktop/App/sokoban-game/electron/main.ts)

- 引入 `ipcMain`。
- 为主窗口配置 `preload` 路径：`path.join(currentDir, "preload.js")`。
- 注册 `app:quit` 事件，收到后调用 `app.quit()`。
- 保持 `contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`，不把 Node 能力直接暴露给 React。

新增文件：`electron/preload.ts`

- 使用 `contextBridge` 暴露最小能力：
  - `window.sokobanApp.quit()`
- 内部通过 `ipcRenderer.send("app:quit")` 通知主进程。
- 不暴露通用通信发送能力，避免渲染进程越权。

新增文件：`src/vite-env.d.ts` 或补充到现有类型声明文件

- 为 `window.sokobanApp.quit()` 增加类型声明。
- React 主页面点击“退出游戏”时可获得类型检查。

## 假设与决策

- 首版只做 2 个关卡，具体关卡文件放在 `src/levels/definitions`，后续通过新增关卡文件并追加 `levels` 汇总即可扩展。
- 关卡目录必须是后续关卡增删改查的唯一入口，页面组件不直接维护关卡列表副本。
- 首版只内置一个“复古仓库”主题包，但代码结构必须支持后续新增主题包并快速切换。
- 主题切换方式采用“修改主题出口”的编译期切换，不做运行时主题选择页面，避免首版范围膨胀。
- 不新增依赖，不引入路由，不引入状态管理库。
- 进度只记录“当前应继续的关卡”，不记录半局棋盘状态；重新进入当前关卡时从该关初始状态开始。
- 键盘只支持方向键；后续可再补充 WASD 或触屏按钮。
- 通关后自动推进进度，但不自动跳转下一关，先展示通关状态，让用户自行选择下一关或返回主页。
- 音效使用 Web Audio 运行时生成，避免维护音频文件和体积问题。
- 视觉资产采用主题包内的可缩放矢量资源，保证 Electron 桌面窗口下清晰。
- 退出游戏只在 Electron 环境中生效；若后续单独用浏览器预览，退出按钮可降级为禁用或无操作提示。

## 验证步骤

1. 运行 `pnpm typecheck`，确认新增类型、关卡解析和 React 组件类型通过。
2. 运行 `pnpm build`，确认 Electron 主进程、预加载脚本与 Vite 渲染进程构建通过。
3. 运行 `pnpm dev` 手动验证：
   - 启动后直接进入主页面。
   - “开始游戏”进入保存进度对应关卡；首次进入为第 1 关。
   - “选择关卡”展示 2 个关卡，并可进入任意关卡。
   - “退出游戏”会关闭整个 Electron 应用。
   - 方向键可控制人物移动。
   - 撞墙、推不动箱子时人物不移动。
   - 推箱子到目标点后通关。
   - 通关后刷新或重新启动，开始游戏进入更新后的当前关卡。
   - 移动、推动、阻挡、通关有可感知且不刺耳的音效。
   - 棋盘贴图和页面色彩都来自当前主题包。
4. 修改 `src/themes/index.ts` 的当前主题出口时，确认应用主题入口清晰，不需要改游戏规则或关卡数据。
5. 检查 `git status --short`，确认只包含本次实现相关文件变更。
