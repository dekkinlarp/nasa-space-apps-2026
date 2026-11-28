/**
 * The scale bar, measured for Mars. It replaces MapLibre's ScaleControl for two reasons:
 *
 * 1. MapLibre measures ground distance with Earth's radius. The map draws a Mars degree as an Earth
 *    degree (see dem.ts), so its bar read 1.88 times too long: "1 km" spanned about 530 m of Mars.
 * 2. MapLibre measures between two screen points at the centre of the view. In 3D those points land on
 *    the terrain, so the bar grew and shrank as hills passed under the centre while panning.
 *
 * This one is the scale at the point the camera looks at, from the zoom and latitude alone: a screen
 * pixel there is one pixel of the map's world, which is a fixed share of a degree. It changes with the
 * zoom and not with the ground. In a tilted view nearer ground is larger and farther ground smaller.
 */
import type { IControl, Map as MLMap } from "maplibre-gl";
import { MARS_RADIUS_M } from "../geo";

/** Widest the bar gets, px. */
const MAX_WIDTH = 100;
/** MapLibre's world is 512 px wide at zoom 0. */
const WORLD_PX = 512;

/** Mars metres covered by one screen pixel at the centre of the view. */
export function metresPerPixel(zoom: number, lat: number): number {
  return (2 * Math.PI * MARS_RADIUS_M * Math.cos((lat * Math.PI) / 180)) / (WORLD_PX * 2 ** zoom);
}

/** The largest of 1, 2, 3 or 5 times a power of ten that is not above `x`. */
function roundDown(x: number): number {
  const pow = 10 ** Math.floor(Math.log10(x));
  const m = x / pow;
  return (m >= 5 ? 5 : m >= 3 ? 3 : m >= 2 ? 2 : 1) * pow;
}

export class MarsScaleControl implements IControl {
  private el: HTMLElement | null = null;
  private off: (() => void) | null = null;

  onAdd(map: MLMap): HTMLElement {
    const el = document.createElement("div");
    // MapLibre's class names, so the bar keeps its styling (styles/maplibre.css).
    el.className = "maplibregl-ctrl maplibregl-ctrl-scale";
    const update = () => {
      const mpp = metresPerPixel(map.getZoom(), map.getCenter().lat);
      if (!(mpp > 0) || !Number.isFinite(mpp)) return;
      const metres = roundDown(mpp * MAX_WIDTH);
      el.style.width = `${metres / mpp}px`;
      el.textContent = metres >= 1000 ? `${metres / 1000} km` : `${metres} m`;
    };
    map.on("move", update);
    update();
    this.el = el;
    this.off = () => map.off("move", update);
    return el;
  }

  onRemove(): void {
    this.off?.();
    this.el?.remove();
    this.el = null;
  }
}
