// Public BB UI API (CONTRACT section 4).
import { registerUiFunction } from "./actions.js";
import { registerUiQuery, registerUiList } from "./queries.js";
import { UI_REGISTRY } from "./generated/ui_registry.js";
import {
    openSession, closeSession, getSession, gotoScreen as gotoScreenInternal, refreshSession,
    getLastUiId, calibrationEnabled, cursorInfo, addClickHandler,
} from "./session.js";

export { registerUiFunction, registerUiQuery, registerUiList };

/**
 * Opens a UI for a player. Returns true if opened.
 * - `source` ({ block?, entity? }) anchors "trigger" UIs.
 * - `location` (Vector3): where the UI stands (its model origin), e.g. beside a block.
 * - `camera` ({ location?, facing? }): camera position and the point it looks at, e.g. a canvas. The UI always turns to
 *   face the camera. Without `location` the UI goes `display.distance` in front of the camera, toward `facing`.
 */
export function openUi(player, id, { source, location, camera } = {}) {
    return !!openSession(player, id, { source, location, camera });
}

/**
 * Cursor of the player's open UI: { x, y (model px), u, v (0..1 in the UI bounds), hidden, bone (button under it or null),
 * world (point on the UI plane), ray: { origin, direction } (from the camera through the cursor) }, or null.
 */
export function getUiCursor(player) {
    const s = getSession(player);
    return s ? cursorInfo(s) : null;
}

/**
 * fn(player, { uiId, screen, cursor }) runs on every cursor click (mouse, or touch/gamepad when display.cursor.inputs has
 * them), before the button under the cursor is pressed. Return true to consume the click (the button is not pressed).
 */
export function onUiClick(fn) {
    addClickHandler(fn);
}

/**
 * Opens a UI in calibration mode (size adjustment) even if the player already has a saved `bb_ui:scale`.
 * `uiId` defaults to the last UI the player opened, or the first UI of the registry that supports calibration.
 * It does not clear `bb_ui:scale` (the `bb_ui:calibrate` command does). Returns true if opened.
 */
export function openCalibration(player, uiId) {
    if (getSession(player)) return false;
    let id = uiId ?? getLastUiId(player.id);
    if (!id || !UI_REGISTRY[id]) id = Object.keys(UI_REGISTRY).find((k) => calibrationEnabled(UI_REGISTRY[k]));
    const def = id ? UI_REGISTRY[id] : undefined;
    if (!def || !calibrationEnabled(def)) {
        console.warn(`[bb_ui] openCalibration: UI '${id}' does not support calibration`);
        return false;
    }
    return !!openSession(player, id, { calibrate: true });
}

export function closeUi(player) {
    const s = getSession(player);
    return s ? closeSession(s, "api") : false;
}

export function isUiOpen(player) {
    return !!getSession(player);
}

export function gotoScreen(player, screenId) {
    const s = getSession(player);
    return s ? gotoScreenInternal(s, screenId) : false;
}

export function refreshUi(player) {
    const s = getSession(player);
    if (!s) return false;
    refreshSession(s);
    return true;
}
