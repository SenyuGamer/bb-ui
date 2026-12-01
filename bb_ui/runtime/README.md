# BB UI runtime (Script API)

Copied by the `bb_ui` filter into `BP/scripts/<scriptsPath>/` (default `bb_ui`) together with
`generated/ui_registry.js`. Imported automatically when `autoImport` is on; otherwise add
`import "./bb_ui/index.js";` to your entry script. Needs `@minecraft/server` >= 2.8.0 (see the filter's
`MIN_SERVER_VERSION`). It does not use `@minecraft/server-ui`.

```js
import {
    registerUiFunction, registerUiQuery, registerUiList, openUi, closeUi, isUiOpen, gotoScreen, refreshUi, getUiCursor, onUiClick,
} from "./bb_ui/api.js";
```

| Function | Purpose |
| --- | --- |
| `registerUiFunction(name, (player, ctx) => void)` | Handler for `{ "type": "script", "fn": name }` actions. `ctx = { uiId, screen, bone, args, slot, session }` (`slot` = `{ list, index, value }` for slot elements, else `null`). |
| `registerUiQuery(name, (player) => number \| string)` | Value for queries declared with `"source": "script"`. |
| `registerUiList(name, (player) => entries[])` | Fills a slot list (`lists.<x>.fn`): one entry per slot; falsy hides it; `"#rrggbb"`, `0xRRGGBB` or `{ color, ... }` tints it when the list has `color: true`. |
| `openUi(player, id, { source?, location?, camera? })` | Opens UI `id`. `source` = `{ block }` or `{ entity }` anchors `"anchor": "trigger"` UIs. `location` = where the UI stands; `camera` = `{ location?, facing? }` (e.g. look at a canvas with the UI beside it; use `display.backdrop: false` then). Returns `true` if opened. |
| `getUiCursor(player)` | Cursor of the open UI: `{ x, y, u, v, hidden, bone, world, ray: { origin, direction } }` or `null`. |
| `onUiClick((player, { uiId, screen, cursor }) => boolean?)` | Runs on every cursor click before the button under it; return `true` to consume it (e.g. paint on a canvas). |
| `closeUi(player)` | Closes the player's UI. |
| `isUiOpen(player)` | `true` while a UI is open for the player. |
| `gotoScreen(player, screenId)` | Switches screen. |
| `refreshUi(player)` | Re-reads queries now (numbers, conditions, actionbar). |

Controls: move = navigate, Jump = accept, Sneak = back/close. Opening methods (item, block, entity,
command) are wired from `ui.json` `open[]`. Full spec: `docs/CONTRACT.md`.
