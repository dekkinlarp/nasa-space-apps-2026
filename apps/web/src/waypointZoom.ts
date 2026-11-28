/**
 * Thins the rover's waypoints as the map zooms out. The rover stopped every few metres in places, so at a
 * distance its waypoints pile into a white smear over the track. Each waypoint is given the zoom from which
 * it is drawn: far out only a few, evenly spaced along the track, and more appear between them as the map
 * zooms in, until all of them show.
 *
 * The choice only ever adds points as the zoom rises, so a waypoint never disappears while zooming in.
 */
import type { LonLat } from "@marsmap/core";
import { marsDistanceM } from "./geo";
import { metresPerPixel } from "./map/scaleControl";

/** Waypoints are thinned between these zooms: below, the sparsest set stays; from the top one, all show. */
export const WAYPOINT_ZOOM_MIN = 10;
export const WAYPOINT_ZOOM_ALL = 17;
const ZOOM_STEP = 0.5;
/** Closest two drawn waypoints may come along the track, in screen pixels. */
const MIN_GAP_PX = 14;

/**
 * For each waypoint, the zoom from which it is drawn. The first and last are always drawn (zoom 0), so the
 * ends of the traverse stay marked.
 */
export function waypointMinZooms(points: LonLat[], minGapPx = MIN_GAP_PX): number[] {
  const n = points.length;
  const from = new Array<number>(n).fill(Infinity);
  if (!n) return from;
  from[0] = 0;
  from[n - 1] = 0;
  const lat = points[0]![1];
  for (let z = WAYPOINT_ZOOM_MIN; z < WAYPOINT_ZOOM_ALL; z += ZOOM_STEP) {
    const gapM = minGapPx * metresPerPixel(z, lat);
    let last = 0;
    for (let i = 1; i < n; i++) {
      if (from[i]! <= z) {
        last = i;
        continue;
      }
      if (marsDistanceM(points[last]!, points[i]!) < gapM) continue;
      // Not so close to the next one already drawn either, or the two would touch.
      let next = i + 1;
      while (next < n && from[next]! > z) next++;
      if (next < n && marsDistanceM(points[i]!, points[next]!) < gapM) continue;
      from[i] = z === WAYPOINT_ZOOM_MIN ? 0 : z;
      last = i;
    }
  }
  return from.map((z) => (Number.isFinite(z) ? z : WAYPOINT_ZOOM_ALL));
}
