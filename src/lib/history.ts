// Price history from successive snapshots of src/data/bikes.json (scripts/build-history.ts feeds it git commits).
// Dates are when our data changed, which only approximates when the market price changed.

export type SnapBike = { id: string; brand: string; model: string; priceBDT: number; priceAsOf: string };
export type Snapshot = { date: string; bikes: SnapBike[] }; // date "YYYY-MM-DD"; snapshots oldest first
export type PricePoint = { priceBDT: number; priceAsOf: string; firstSeen: string };
export type ChangeEvent = {
  date: string;
  id: string;
  name: string;
  kind: "up" | "down" | "added" | "removed";
  from?: number;
  to?: number;
  pct?: number; // signed, one decimal
  priceCorrection?: true; // fixes our own wrong price, not a market move (src/data/price-corrections.json)
};
export type PriceHistory = { bikes: Record<string, PricePoint[]>; events: ChangeEvent[] };
export type PriceCorrection = { id: string; date: string }; // the day our data fixed a wrong price

/** A correction flags the first change of that bike's price on its date or up to 7 days after: the commit can come after the edit. */
export function correctionCovers(c: PriceCorrection, id: string, date: string) {
  const days = (Date.parse(date) - Date.parse(c.date)) / 86_400_000;
  return c.id === id && days >= 0 && days <= 7;
}

/** Per-bike price points (only when the price changes) and change events, newest event first. The first snapshot is the baseline: its bikes are not "added".
 * A listed correction is flagged on its event and overwrites the wrong price point instead of adding one, so sparklines show only market moves. */
export function diffSnapshots(snaps: Snapshot[], corrections: PriceCorrection[] = []): PriceHistory {
  const open = [...corrections]; // each correction flags one change
  const bikes: Record<string, PricePoint[]> = {};
  const events: ChangeEvent[] = [];
  let prev: Map<string, SnapBike> | null = null;
  for (const s of snaps) {
    const cur = new Map(s.bikes.map((b) => [b.id, b]));
    for (const b of cur.values()) {
      const pts = (bikes[b.id] ??= []);
      const before = prev?.get(b.id);
      const name = `${b.brand} ${b.model}`;
      if (prev && !before) events.push({ date: s.date, id: b.id, name, kind: "added", to: b.priceBDT });
      let fix = false;
      if (before && before.priceBDT !== b.priceBDT) {
        const i = open.findIndex((c) => correctionCovers(c, b.id, s.date));
        if (i >= 0) fix = !!open.splice(i, 1);
        const pct = Math.round(((b.priceBDT - before.priceBDT) / before.priceBDT) * 1000) / 10;
        events.push({ date: s.date, id: b.id, name, kind: b.priceBDT > before.priceBDT ? "up" : "down", from: before.priceBDT, to: b.priceBDT, pct, ...(fix && { priceCorrection: true as const }) });
      }
      if (fix && pts.length) {
        pts.splice(-1, 1, { ...pts.at(-1)!, priceBDT: b.priceBDT, priceAsOf: b.priceAsOf });
        if (pts.length > 1 && pts.at(-2)!.priceBDT === b.priceBDT) pts.pop(); // the fix lands back on the price before the mistake
      } else if (pts.at(-1)?.priceBDT !== b.priceBDT) pts.push({ priceBDT: b.priceBDT, priceAsOf: b.priceAsOf, firstSeen: s.date });
    }
    for (const b of prev?.values() ?? []) {
      if (!cur.has(b.id)) events.push({ date: s.date, id: b.id, name: `${b.brand} ${b.model}`, kind: "removed", from: b.priceBDT });
    }
    prev = cur;
  }
  // Stable sort keeps commit order within a day.
  return { bikes, events: events.map((e, i) => [e, i] as const).sort((a, b) => b[0].date.localeCompare(a[0].date) || b[1] - a[1]).map(([e]) => e) };
}
