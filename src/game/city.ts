import { WORLD } from "@/data/realm";
/** The plan of the city: its wall, its gates and where it is paved. Coordinates are the same as the map's. */
export type P = [number, number];

export const WALL: P[] = [[-83, 4], [-82, -16], [-68, -37], [-36, -46], [4, -48], [38, -46], [70, -36], [88, -14], [90, 12], [86, 34], [70, 48], [38, 60], [2, 64], [-34, 62], [-66, 56], [-81, 32]];
/** The four corners of the wall that are gates rather than towers. */
export const GATES = [0, 4, 8, 12];
export const PLAZA = { x: 0, z: 14, r: 8.5 };
export const FIELD = { x0: 52, x1: 78, z0: -7, z1: 5 };

export function wallDistance(x: number, z: number) {
  let best = Infinity, inside = false;
  for (let i = 0, j = WALL.length - 1; i < WALL.length; j = i++) {
    const [ax, az] = WALL[j], [bx, bz] = WALL[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2);
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  const d = Math.sqrt(best); return inside ? d : -d;
}
export const inWorld = (x: number, z: number) => Math.abs(x) < WORLD.w / 2 && Math.abs(z) < WORLD.h / 2;

/** Streets inside the walls, then the roads outside. Third value: width. */
export const MAIN: { pts: P[]; w: number; name?: string }[] = [
  { w: 2.6, name: "Guild Street", pts: [[-83, 4], [-72, 6], [-58, 6], [-42, 7], [-22, 11], [0, 14]] },
  { w: 2.6, name: "Raven Street", pts: [[0, 14], [18, 12.5], [30, 9], [42, 8], [54, 9], [66, 10], [78, 10], [90, 12]] },
  { w: 2.6, name: "Crown Street", pts: [[0, 14], [-8, 10], [-9, -2], [-6, -13], [-1, -24], [1, -36], [4, -48]] },
  { w: 2.6, name: "Mill Street", pts: [[0, 14], [-1, 24], [-3, 36], [-1, 50], [2, 64]] },
  { w: 3.6, name: "Tusk Street", pts: [[-31, -20], [-22, -21.5], [-12, -22], [-1, -23], [10, -24], [23, -25]] },
  { w: 1.9, pts: [[-42, 7], [-46, -4], [-48, -14], [-52, -21], [-42, -21], [-31, -20]] },
  { w: 1.7, pts: [[-52, -21], [-62, -17], [-68, -5], [-66, 6]] },
  { w: 1.7, pts: [[-31, -20], [-28, -8], [-24, 2], [-22, 11]] },
  { w: 1.9, pts: [[-58, 6], [-60, 18], [-60, 28], [-50, 37], [-36, 35], [-22, 37], [-3, 36]] },
  { w: 1.6, pts: [[-50, 37], [-52, 44], [-52, 49], [-44, 50], [-34, 46], [-22, 37]] },
  { w: 1.6, pts: [[-22, 11], [-24, 24], [-22, 37]] },
  { w: 1.6, pts: [[-1, 24], [8, 27], [14, 34], [14, 44], [15, 53], [-1, 50]] },
  { w: 1.6, pts: [[18, 12.5], [20, 4], [20, -8], [23, -25]] },
  { w: 1.9, pts: [[23, -25], [33, -25], [45, -20], [48, -12], [49, 0], [54, 9]] },
  { w: 1.9, pts: [[48, -12], [62, -13], [76, -12], [82, -2], [78, 10]] },
  { w: 1.9, pts: [[54, 9], [50, 18], [44, 28], [54, 30], [68, 29], [80, 26], [78, 10]] },
  { w: 1.6, pts: [[44, 28], [46, 40], [60, 43], [72, 40], [68, 29]] },
  // Outside the walls.
  { w: 2.4, name: "The Guild Road", pts: [[-83, 4], [-94, 8], [-106, 11], [-116, 11], [-130, 12]] },
  { w: 1.9, pts: [[-116, 11], [-126, 0], [-125, -9], [-114, -9], [-100, -9], [-94, 8]] },
  { w: 2, name: "The Milestone Road", pts: [[-72, -69], [-86, -61], [-104, -46], [-117, -30], [-122, -22], [-125, -9]] },
  { w: 1.9, pts: [[-106, 11], [-116, 26], [-116, 42], [-108, 58]] },
  { w: 1.9, pts: [[-108, 58], [-88, 68], [-58, 74], [-26, 75], [2, 72], [2, 64]] },
  { w: 1.9, pts: [[2, 72], [22, 75], [52, 72], [82, 62], [104, 54], [116, 50]] },
  { w: 2, name: "The Raven Road", pts: [[90, 12], [100, 18], [106, 32], [116, 50]] },
  { w: 2, pts: [[-72, -69], [-60, -63], [-46, -62], [-22, -60], [5, -53]] },
  { w: 2.2, name: "The Banner Road", pts: [[4, -48], [5, -53], [7, -62], [18, -69], [30, -74]] },
  { w: 1.9, pts: [[30, -74], [48, -70], [72, -66], [92, -52], [100, -34], [102, -12], [96, 6], [90, 12]] },
];

/** Where each quarter lies on the map, and the ink it is washed with there: x, z, then red, green, blue. */
export const WASH: [number, number, number, number, number][] = [[1, 14, 0.86, 0.66, 0.24], [-50, -20, 0.36, 0.55, 0.30], [11, -30, 0.32, 0.42, 0.72], [66, 6, 0.74, 0.27, 0.20], [-18, 45, 0.60, 0.32, 0.56], [-60, 14, 0.72, 0.44, 0.20], [-53, 45, 0.46, 0.42, 0.36]];

/** Roofs for the ordinary houses, by district. */
export const ROOFS: Record<string, string[]> = {
  square: ["c_red1", "c_blue3", "house8", "c_tall1", "c_gold1", "c_wood2", "house3"], tusan: ["c_green1", "c_gold2", "c_green2", "house6", "c_wood1", "c_tall2"], discord: ["c_blue1", "c_blue2", "c_blue3", "c_blue4", "c_pale2"],
  modrinth: ["c_red2", "c_red3", "c_wood1", "house2", "c_red1"], games: ["c_rose1", "c_rose2", "c_tall2", "house3", "c_red3"], workshops: ["c_gold1", "c_red4", "c_wood1", "house5", "c_red2"], oldtown: ["c_old1", "c_old3", "c_wood1", "c_old4", "c_pale1", "outlands"],
};
