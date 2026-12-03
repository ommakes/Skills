// Tests for vois/safe-polygon/safe-polygon.ts: the shape, the hold, the wait when the pointer stops, and bad input.
// The three paths from the design post are here as geometry: a diagonal into a submenu, a stop on the next item,
// and a straight path from the end of a wide link to a button in its hover card. The "no fix", "close delay" and
// "two corner triangle" rules are written out as small functions, so a test can show each one fails where the
// polygon passes.
// Run: node registry/scripts/safe-polygon.test.mjs (needs `npm ci` in registry/ for esbuild).
import { readFileSync } from "node:fs";
import { transform } from "esbuild";
import assert from "node:assert/strict";
import test, { mock } from "node:test";

const here = (p) => new URL(p, import.meta.url);
const { code } = await transform(readFileSync(here("../vois/safe-polygon/safe-polygon.ts"), "utf8"), { loader: "ts", format: "esm" });
const L = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));

const P = (x, y) => ({ x, y });
const R = (left, top, right, bottom) => ({ left, top, right, bottom });
// Sample a straight path as pointer positions, as a mouse reports them.
const path = (a, b, n = 20) => Array.from({ length: n + 1 }, (_, i) => P(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n));

// The rule the post calls a failure: the pointer and the 2 nearest corners, nothing else. It is here so a test can show
// where it drops a straight path that the polygon holds.
function triangle(from, to, rect) {
  const c = [P(rect.left, rect.top), P(rect.right, rect.top), P(rect.right, rect.bottom), P(rect.left, rect.bottom)];
  const [b, d] = c.sort((x, y) => Math.hypot(x.x - from.x, x.y - from.y) - Math.hypot(y.x - from.x, y.y - from.y)).slice(0, 2);
  const cr = (u, v, w) => (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x);
  const k = [cr(from, b, to), cr(b, d, to), cr(d, from, to)];
  return !(k.some((v) => v < 0) && k.some((v) => v > 0));
}

// Scene A: a submenu opens to the right of its trigger. The pointer leaves "Share" at (300,115); the submenu is
// x 380..620, y 70..270; the last item is at (500,250), and the next item down the menu is crossed on the way.
const SUB = R(380, 70, 620, 270);
const LEAVE = P(300, 115);
// Scene B: a wide link at y 50..86 whose card opens below it, left of where the pointer leaves (700,90). The button
// is at the top of the card (180,162).
const CARD = R(80, 140, 380, 340);
const WIDE_END = P(700, 90);

test("safePolygon is the hull of the pointer and all 4 corners", () => {
  const poly = L.safePolygon(LEAVE, SUB);
  assert.equal(poly.length, 5, "pointer outside the rect: a pentagon");
  for (const corner of [P(380, 70), P(620, 70), P(620, 270), P(380, 270)]) assert.ok(L.isInsidePolygon(corner, poly), `corner ${corner.x},${corner.y} is in`);
  assert.ok(L.isInsidePolygon(LEAVE, poly));
  // A pointer inside the rect leaves the rect itself.
  assert.equal(L.safePolygon(P(500, 150), SUB).length, 4);
});

test("path 1, the diagonal: every sample of the straight path to the last submenu item is inside", () => {
  const from = LEAVE;
  const to = P(500, 250);
  let prev = from;
  for (const p of path(from, to).slice(1)) {
    assert.ok(L.isHeadingTo(prev, p, SUB), `${p.x},${p.y} is held`);
    prev = p;
  }
});

test("path 3, the hover card: the straight path from the end of a wide link to the button stays inside the polygon, and leaves the 2 corner triangle", () => {
  const to = P(180, 162);
  let polygonMisses = 0;
  let prev = WIDE_END;
  for (const p of path(WIDE_END, to, 40).slice(1)) {
    if (!L.isHeadingTo(prev, p, CARD)) polygonMisses++;
    prev = p;
  }
  assert.equal(polygonMisses, 0, "the polygon holds the whole path");
  // Drawn once, from where the pointer left the link, the triangle drops the points that cross the card's top edge.
  const fromLink = path(WIDE_END, to, 40).slice(1).filter((p) => !triangle(WIDE_END, p, CARD));
  assert.ok(fromLink.length > 0, "the triangle drawn from the link end loses part of the path");
});

test("a turn away is outside at once, because the shape is drawn again from the last point", () => {
  const near = P(400, 130); // on the way, inside
  assert.ok(L.isHeadingTo(LEAVE, near, SUB));
  // From there, a move straight up and away is outside the new shape.
  assert.ok(!L.isHeadingTo(near, P(400, 20), SUB));
  // And a move back toward where it came from is outside too.
  assert.ok(!L.isHeadingTo(near, P(300, 60), SUB));
  // A move along the bar (away from the popup, the same height) is outside.
  assert.ok(!L.isHeadingTo(P(200, 40), P(260, 40), R(180, 60, 400, 300)));
});

test("bad input fails closed", () => {
  const good = P(10, 10);
  assert.deepEqual(L.safePolygon(good, R(NaN, 0, 10, 10)), []);
  assert.deepEqual(L.safePolygon(good, R(0, 0, 0, 10)), [], "zero width");
  assert.deepEqual(L.safePolygon(good, R(10, 0, 0, 10)), [], "inverted");
  assert.deepEqual(L.safePolygon(P(NaN, 1), R(0, 0, 10, 10)), []);
  assert.deepEqual(L.safePolygon(P(Infinity, 1), R(0, 0, 10, 10)), []);
  assert.deepEqual(L.safePolygon(null, R(0, 0, 10, 10)), []);
  assert.deepEqual(L.safePolygon(good, null), []);
  assert.equal(L.isInsidePolygon(good, []), false);
  assert.equal(L.isInsidePolygon(good, [good, good]), false);
  assert.equal(L.isInsidePolygon(P(NaN, 0), L.safePolygon(good, R(20, 0, 40, 40))), false);
  assert.equal(L.isHeadingTo(good, good, R(0, 0, 0, 0)), false);
  // Public exports must not throw on what a JS caller can send.
  assert.equal(L.isInsidePolygon(good, undefined), false);
  assert.equal(L.isInsidePolygon(good, null), false);
  const { c } = controller();
  assert.doesNotThrow(() => c.move(null, null));
  assert.doesNotThrow(() => c.move(undefined, null));
  assert.doesNotThrow(() => c.move({}, null));
  assert.equal(c.enter(A, null), false);
  // And with an item held, which is when move reads the point.
  const held = controller();
  held.c.move(LEAVE, null);
  assert.equal(held.c.enter(A, P(330, 125)), true);
  assert.doesNotThrow(() => held.c.move(null, A));
  assert.doesNotThrow(() => held.c.move(undefined, A));
  assert.doesNotThrow(() => held.c.move({ x: NaN, y: 1 }, A));
  held.c.cancel();
});

// The controller. A fake clock stands in for setTimeout.
function controller(rect = SUB) {
  const released = [];
  const c = L.createSafePolygon({ rect: () => rect, release: (t) => released.push(t) });
  return { c, released };
}
const A = { name: "Edit" };
const B = { name: "View" };

test("path 2, the stop: a pointer that stops on the next item inside the shape is handed over after 50 ms, not before", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { c, released } = controller();
    c.move(LEAVE, null);
    const step = P(330, 125);
    assert.equal(c.enter(A, step), true, "the enter is held");
    c.move(step, A);
    assert.deepEqual(released, [], "not yet");
    mock.timers.tick(49);
    assert.deepEqual(released, [], "49 ms: still held");
    mock.timers.tick(1);
    assert.deepEqual(released, [A], "50 ms: the item responds");
    mock.timers.tick(500);
    assert.deepEqual(released, [A], "once");
  } finally {
    mock.timers.reset();
  }
});

test("a move that keeps heading for the popup restarts the wait", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { c, released } = controller();
    c.move(LEAVE, null);
    const p1 = P(330, 125);
    c.enter(A, p1);
    c.move(p1, A);
    mock.timers.tick(40);
    const p2 = P(340, 130);
    c.move(p2, A);
    mock.timers.tick(40);
    assert.deepEqual(released, [], "80 ms after the first sample, but the second restarted the wait");
    mock.timers.tick(10);
    assert.deepEqual(released, [A]);
  } finally {
    mock.timers.reset();
  }
});

test("a turn away releases the held item at once, with no wait", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { c, released } = controller();
    c.move(LEAVE, null);
    const p1 = P(330, 125);
    assert.equal(c.enter(A, p1), true);
    c.move(p1, A);
    c.move(P(340, 60), A); // up and away: outside the shape drawn from p1
    assert.deepEqual(released, [A]);
    mock.timers.tick(500);
    assert.deepEqual(released, [A], "and the timer was cleared");
  } finally {
    mock.timers.reset();
  }
});

test("an enter that is not heading for the popup is not held", () => {
  const { c, released } = controller();
  c.move(P(200, 40), null);
  assert.equal(c.enter(A, P(260, 40)), false, "a move along the bar");
  assert.deepEqual(released, []);
});

test("no popup, no earlier point, or a bad rect: nothing is held", () => {
  const none = controller(null);
  none.c.move(LEAVE, null);
  assert.equal(none.c.enter(A, P(330, 125)), false);
  const fresh = controller();
  assert.equal(fresh.c.enter(A, P(330, 125)), false, "no earlier point to draw the shape from");
  const bad = controller(R(NaN, 0, 1, 1));
  bad.c.move(LEAVE, null);
  assert.equal(bad.c.enter(A, P(330, 125)), false);
});

test("leaving the held item, moving over another, or cancelling drops it without a release", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    for (const drop of [
      (c) => c.leave(A),
      (c) => c.move(P(335, 126), null),
      (c) => c.move(P(335, 126), B),
      (c) => c.cancel(),
    ]) {
      const { c, released } = controller();
      c.move(LEAVE, null);
      c.enter(A, P(330, 125));
      drop(c);
      mock.timers.tick(500);
      assert.deepEqual(released, []);
    }
    // Leaving a different item does not drop the held one.
    const { c, released } = controller();
    c.move(LEAVE, null);
    c.enter(A, P(330, 125));
    c.leave(B);
    mock.timers.tick(50);
    assert.deepEqual(released, [A]);
  } finally {
    mock.timers.reset();
  }
});

test("reset forgets the last position, so a pointer that comes back from elsewhere is not drawn from a stale point", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { c, released } = controller();
    c.move(LEAVE, null);
    assert.equal(c.enter(A, P(330, 125)), true, "with a last position, heading for the popup is held");
    c.reset();
    mock.timers.tick(500);
    assert.deepEqual(released, [], "reset also drops the held item and its timer");
    assert.equal(c.enter(A, P(330, 125)), false, "no last position, so nothing is held");
    c.move(LEAVE, null);
    assert.equal(c.enter(A, P(330, 125)), true, "and the next move starts it again");
  } finally {
    mock.timers.reset();
  }
});

test("a move to the same position is no move", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { c, released } = controller();
    c.move(LEAVE, null);
    const p1 = P(330, 125);
    c.enter(A, p1);
    c.move(p1, A);
    c.move(p1, A); // the browser reports the same spot again
    assert.deepEqual(released, [], "not released by a repeat");
    mock.timers.tick(50);
    assert.deepEqual(released, [A]);
  } finally {
    mock.timers.reset();
  }
});

test("there is no close delay: nothing is held for a pointer that heads for no popup", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const { c, released } = controller(null);
    c.move(LEAVE, null);
    c.enter(A, P(330, 125));
    c.move(P(335, 126), A);
    mock.timers.tick(1000);
    assert.deepEqual(released, [], "no timer was started, and nothing is released late");
  } finally {
    mock.timers.reset();
  }
});

test("the settle time is 50 ms and can be set", () => {
  assert.equal(L.SAFE_POLYGON_SETTLE_MS, 50);
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const released = [];
    const c = L.createSafePolygon({ rect: () => SUB, release: (t) => released.push(t), settleMs: 10 });
    c.move(LEAVE, null);
    c.enter(A, P(330, 125));
    mock.timers.tick(10);
    assert.deepEqual(released, [A]);
  } finally {
    mock.timers.reset();
  }
});
