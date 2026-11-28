/**
 * The shapes that are drawn both on the map and in the panels, kept in one place so they stay alike.
 * Map markers are built by hand for MapLibre, so these are utility strings rather than components.
 */

/** Text of anything named on the map: 10px medium in the mono face. */
export const MAP_LABEL = "font-mono text-[10px]/4 font-medium tracking-[0.03em] whitespace-nowrap";

/**
 * Every label on the map is the same thing: a small dark plate with mono text. The walk-limit ring, the
 * turn-back point, the walker's countdown and place names all use it. The plate is flat: a tinted body with a
 * hairline and a soft shadow (`shadow-plate` in index.css). It is not blurred glass like the panels, because
 * there are many of them and they move with the map on every frame. The text stays neutral; a label that
 * reports a status carries it once, on a mark (MAP_LABEL_MARK), never on the plate or the text.
 * In 2D a plate lies beside its point. In 3D (the map container has `map-3d`) it stands on a post above it:
 * MAP_LABEL_POST and MAP_LABEL_BASE are the post and the mark where it meets the ground.
 */
export const MAP_LABEL_BOX = `${MAP_LABEL} inline-flex h-5 items-center rounded-sm bg-hull-2/85 px-[7px] shadow-plate`;

/** Text of a plate: quiet for a plain measure (a ring's time), full ink for one that names a place, an event or a limit. */
export const MAP_LABEL_TONE = { neutral: "text-ink-2", strong: "text-foreground" } as const;

/** The status colour of a label's mark, which is always an icon that says what the status is. There are no status dots. */
export const MAP_LABEL_MARK = { warn: "text-warn", ok: "text-ok", sim: "text-sim" } as const;

/** The post a plate stands on in 3D, and the mark at its foot. Both are absent in 2D. */
export const MAP_LABEL_POST = "map-post hidden [.map-3d_&]:block";
export const MAP_LABEL_BASE = "hidden size-1.5 flex-none -mb-[3px] rounded-full bg-ink-2 shadow-dome-sm [.map-3d_&]:block";

/** A stop's number, in the Plan tab's list and on the map: the same corner and border, at the size each place needs. */
// rounded-sm, not the keys' radius: at this size a larger corner turns the square badge into a circle.
export const STOP_BADGE = "grid flex-none place-items-center rounded-sm border-[1.5px] font-semibold";
export const STOP_BADGE_NUMBER = "border-foreground bg-well text-foreground";
/** The start is the same shape inverted. */
export const STOP_BADGE_START = "border-well bg-foreground text-well";
