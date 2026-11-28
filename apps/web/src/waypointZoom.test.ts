import assert from "node:assert/strict";
import { test } from "node:test";
import type { LonLat } from "@marsmap/core";
import { marsDistanceM } from "./geo";
import { metresPerPixel } from "./map/scaleControl";
import { WAYPOINT_ZOOM_ALL, waypointMinZooms } from "./waypointZoom";

/** A track of stops 5 m apart heading east near Gale Crater's latitude. */
const track = (n: number): LonLat[] => Array.from({ length: n }, (_, i) => [137.38 + (i * 5) / 59000, -4.8]);

test("keeps both ends at every zoom", () => {
  const z = waypointMinZooms(track(200));
  assert.equal(z[0], 0);
  assert.equal(z[199], 0);
});

test("draws every waypoint once zoomed all the way in", () => {
  const z = waypointMinZooms(track(200));
  assert.ok(z.every((v) => v <= WAYPOINT_ZOOM_ALL));
});

test("draws fewer waypoints the further the map is zoomed out", () => {
  const z = waypointMinZooms(track(400));
  const shown = (zoom: number) => z.filter((v) => v <= zoom).length;
  assert.ok(shown(11) < shown(14));
  assert.ok(shown(14) < shown(16));
  assert.equal(shown(WAYPOINT_ZOOM_ALL), 400);
  // 2 km of track at zoom 11 is about 86 px: a handful of dots, not 400.
  assert.ok(shown(11) <= 8, `too many at zoom 11: ${shown(11)}`);
});

test("drawn waypoints stay at least the gap apart on screen", () => {
  const pts = track(400);
  const z = waypointMinZooms(pts, 14);
  for (const zoom of [11, 13, 15, 16.5]) {
    const kept = pts.filter((_, i) => z[i]! <= zoom);
    const gapM = 14 * metresPerPixel(zoom, -4.8);
    for (let i = 1; i < kept.length - 1; i++) {
      const d = marsDistanceM(kept[i - 1]!, kept[i]!);
      assert.ok(d >= gapM * 0.999, `zoom ${zoom}: ${d.toFixed(1)} m < ${gapM.toFixed(1)} m`);
    }
  }
});

test("handles an empty and a single-point track", () => {
  assert.deepEqual(waypointMinZooms([]), []);
  assert.deepEqual(waypointMinZooms([[137.4, -4.8]]), [0]);
});
