import { queueTileReflow } from "../layout/reflow.js";

export const loadTiles = async (ids, load) => {
  const tiles = ids.map((id) => document.getElementById(id));
  try {
    await load();
  } catch (error) {
    console.warn(`Could not load ${ids.join(", ")}`, error);
    tiles.forEach((tile) => { tile.hidden = true; });
  } finally {
    tiles.forEach((tile) => tile.removeAttribute("aria-busy"));
    queueTileReflow();
  }
};
