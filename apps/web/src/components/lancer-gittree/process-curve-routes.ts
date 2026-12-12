import type { Point, CurveRoute } from "./geometry";
export { cubicPath } from "./geometry";
import type { ProcessEvent, ProcessFixture, ProcessViewState } from "./process-types";

export type CurveKey = `chat:${string}` | `tree:${string}` | `chip:${string}` | `family:${string}`;
export interface ProcessCurveRoute extends CurveRoute {
  readonly source: CurveKey;
  readonly target: CurveKey;
}
/** Persistent graph edges belong to the tree's scrollable coordinate system.
 * A parent outside the viewport must not disconnect its visible descendants. */
export function processTreeRoutes(
  data: ProcessFixture,
  state: ProcessViewState,
  point: (event: ProcessEvent) => Point,
): readonly ProcessCurveRoute[] {
  const events = new Map(data.events.map((event) => [event.id, event]));
  const colors = new Map(data.lanes.map((lane) => [lane.id, lane.color]));
  const routes: ProcessCurveRoute[] = [];
  for (const event of data.events) {
    if (event.time > state.time) continue;
    for (const kind of ["reference", "retry"] as const) {
      const targetId = kind === "reference" ? event.reference : event.retryTarget;
      const related = targetId ? events.get(targetId) : undefined;
      // A filtered or missing parent is not permission to invent an origin.
      if (!related || related.time > state.time) continue;
      const source = kind === "reference" ? related : event;
      const target = kind === "reference" ? event : related;
      const a = point(source),
        b = point(target);
      const dimmed = Boolean(
        state.focus && state.focus !== source.lane && state.focus !== target.lane,
      );
      routes.push({
        id: `${kind}:${event.id}`,
        eventId: event.id,
        source: `tree:${source.id}`,
        target: `tree:${target.id}`,
        kind,
        points:
          kind === "reference"
            ? [a, { x: a.x, y: a.y + 40 }, { x: b.x + 60, y: b.y - 30 }, b]
            : [a, { x: a.x + 30, y: a.y }, { x: b.x + 30, y: b.y }, b],
        color: kind === "retry" ? "#EF4444" : (colors.get(source.lane) ?? "#3B82F6"),
        opacity: kind === "reference" ? (dimmed ? 0.22 : 0.7) : dimmed ? 0.16 : 0.8,
        dashed: true,
      });
    }
  }
  return routes;
}
