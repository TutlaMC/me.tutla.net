import type { Moment } from "./story";
import { ACCOLADES, CONTACT, COURSES, CRAFTS, MUNS, SERVICE, SKILL_ROLL, type RegionId } from "./realm";

/**
 * Spots on the map for everything that is not a project: guild houses, courses, communities, milestones, accolades,
 * conferences and links. They are placed from the lists in realm.ts, so a new entry there gets a spot by itself.
 */
export type MarkKind = "craft" | "skills" | "course" | "service" | "time" | "accolade" | "mun" | "contact" | "house" | "plot" | "gate";
export interface Mark { id: string; name: string; sub: string; of: MarkKind; i: number; art: string; x: number; z: number; size: number; opens?: { region: RegionId; view: string }; note?: string }

const at = (i: number, n: number) => (n < 2 ? 0.5 : i / (n - 1));
/** Even spots along a line of points, pushed to alternate sides of it. */
function along(pts: [number, number][], i: number, n: number, off: number): [number, number] {
  const len = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1])), all = len.reduce((a, b) => a + b, 0); let d = at(i, n) * all, k = 0;
  while (k < len.length - 1 && d > len[k]) d -= len[k++];
  const [a, b] = [pts[k], pts[k + 1]], t = Math.min(1, d / len[k]), nx = -(b[1] - a[1]) / len[k], nz = (b[0] - a[0]) / len[k], s = i % 2 ? off : -off;
  return [a[0] + (b[0] - a[0]) * t + nx * s, a[1] + (b[1] - a[1]) * t + nz * s];
}
const row = (x0: number, z0: number, x1: number, z1: number, i: number, n: number): [number, number] => [x0 + (x1 - x0) * at(i, n), z0 + (z1 - z0) * at(i, n)];
const spot = ([x, z]: [number, number]) => ({ x, z });
const HOUSES = ["c_blue2", "c_tall1", "c_red4", "c_red1", "c_green2", "c_pale2"], SHIELDS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"], FLAGS = ["b1", "b2", "b3", "b4", "b5"];

/** Everything that is known in advance. The milestones come on top, from `milestones`. */
export const MARKS: Mark[] = [
  // Six guild houses in two rows, with the stalls of the skill list along the road in front.
  ...CRAFTS.map((c, i, l): Mark => ({ id: `craft-${i}`, name: c.name, sub: "Guild house", of: "craft", i, art: HOUSES[i % HOUSES.length], ...spot(row(-137, -14, -95, -14, i, l.length)), size: 6, opens: { region: "guild", view: "skills" } })),
  ...SKILL_ROLL.map((c, i, l): Mark => ({ id: `skills-${i}`, name: c.group, sub: "Skill stall", of: "skills", i, art: i % 2 ? "stall1" : "stall2", ...spot(row(-136, 17, -92, 17, i, l.length)), size: 2.3, opens: { region: "guild", view: "skills" } })),
  { id: "school", name: "The Schoolhouse", sub: "Courses", of: "house", i: 0, art: "school", x: -134, z: 3, size: 7, opens: { region: "guild", view: "courses" }, note: "Where I learned what I did not teach myself." },
  ...COURSES.map((c, i, l): Mark => ({ id: `course-${i}`, name: c.name, sub: "Course", of: "course", i, art: "book", ...spot(row(-142, 9, -128, 9, i, l.length)), size: 2, opens: { region: "guild", view: "courses" } })),
  { id: "barracks", name: "The Barracks", sub: "Staff experience", of: "house", i: 0, art: "barracks", x: -48, z: -74, size: 9, opens: { region: "keep", view: "service" }, note: "One banner outside for every community I have helped to run." },
  ...SERVICE.map((c, i, l): Mark => ({ id: `service-${i}`, name: c.name, sub: c.role, of: "service", i, art: SHIELDS[i % SHIELDS.length], ...spot(row(-59, -66, -33, -66, i, l.length)), size: 2.3, opens: { region: "keep", view: "service" } })),
  ...ACCOLADES.map((a, i, l): Mark => ({ id: `accolade-${i}`, name: a.title, sub: "Accolade", of: "accolade", i, art: FLAGS[i % FLAGS.length], ...spot(along([[5, -52], [8, -61], [17, -68], [27, -72]], i, l.length, 2.9)), size: 3.4, opens: { region: "hall", view: "" } })),
  ...MUNS.map((m, i, l): Mark => ({ id: `mun-${i}`, name: `${m.conference} ${m.year}`, sub: m.award ?? m.committee, of: "mun", i, art: FLAGS[(i + 1) % FLAGS.length], ...spot(l.length < 2 ? [44, -78] : row(42, -79, 56, -77, i, l.length)), size: 4, opens: { region: "hall", view: "council" } })),
  ...CONTACT.map((c, i, l): Mark => ({ id: `contact-${i}`, name: c.name, sub: c.note, of: "contact", i, art: "bird", ...spot([116 + Math.cos(Math.PI * (1.12 - 1.24 * at(i, l.length))) * 13, 47 + Math.sin(Math.PI * (1.12 - 1.24 * at(i, l.length))) * 9]), size: 1.8, opens: { region: "ravens", view: "" } })),
  // Room for the next games.
  ...([[-31, 52], [-7, 50], [-9, 41]] as [number, number][]).map((p, i): Mark => ({ id: `plot-${i}`, name: "Empty plot", sub: "Reserved for a game", of: "plot", i, art: "stone", ...spot(p), size: 2.2, note: "Pegged out and paid for. The next game goes here." })),
  { id: "gate-w", name: "Guild Gate", sub: "Main gate", of: "gate", i: 0, art: "gatehouse", x: -83, z: 4, size: 8.5, note: "The main gate. The road from the Guildhall comes in here, because skills come first." },
  { id: "gate-n", name: "Crown Gate", sub: "North gate", of: "gate", i: 1, art: "gatehouse", x: 4, z: -48, size: 7.5, note: "The way up to the Hall of Accolades. Banners all along the road." },
  { id: "gate-e", name: "Raven Gate", sub: "East gate", of: "gate", i: 2, art: "gatehouse", x: 90, z: 12, size: 7.5, note: "Letters leave by this one." },
  { id: "gate-s", name: "Mill Gate", sub: "South gate", of: "gate", i: 3, art: "gatehouse", x: 2, z: 64, size: 7.5, note: "Flour in, bug reports out." },
];
/** One milestone for each moment in the studio's story, however many tutla.net lists. */
export const milestones = (story: Moment[]): Mark[] => story.map((t, i, l): Mark => ({ id: `time-${i}`, name: t.year, sub: t.title, of: "time", i, art: "stone", ...spot(along([[-86, -61], [-104, -46], [-117, -30], [-122, -22]], i, l.length, 2.6)), size: 2.6, opens: { region: "keep", view: "tapestry" } }));
export const markOf = (id: string, marks: Mark[]) => marks.find((m) => m.id === id);
