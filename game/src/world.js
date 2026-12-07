// The Vesper Reach: nine named worlds scattered over a 2400x1600 chart.
// Each world hides a find; scanning one logs it and pays out resources.
export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const GOAL_WORLDS = 6;

export const PLANETS = [
  { name: "Vesper Prime", x: 420, y: 380, r: 74, hue: "#3f7fbf", ring: false,
    find: "tidal glass seas", helium: 14, crystal: 2, data: 18 },
  { name: "Kestrel's Rest", x: 1050, y: 300, r: 52, hue: "#c97b4a", ring: false,
    find: "a crashed survey beacon", helium: 8, crystal: 5, data: 26 },
  { name: "Mothlight", x: 1700, y: 420, r: 62, hue: "#7a5fb0", ring: true,
    find: "phosphor moth swarms", helium: 10, crystal: 8, data: 22 },
  { name: "The Drowned Bell", x: 650, y: 950, r: 58, hue: "#2e8f86", ring: false,
    find: "a bell tolling under ice", helium: 18, crystal: 3, data: 30 },
  { name: "Ashen Choir", x: 1300, y: 820, r: 80, hue: "#b04a4a", ring: false,
    find: "singing basalt columns", helium: 6, crystal: 11, data: 24 },
  { name: "Pilgrim's End", x: 1980, y: 900, r: 56, hue: "#c9a84c", ring: true,
    find: "a shrine of stacked stones", helium: 12, crystal: 6, data: 34 },
  { name: "Sable Verge", x: 350, y: 1400, r: 48, hue: "#4a5a8f", ring: false,
    find: "black-sand dunes that hum", helium: 16, crystal: 4, data: 20 },
  { name: "The Cartographer", x: 1150, y: 1350, r: 66, hue: "#5f9f5a", ring: false,
    find: "rivers spelling old star names", helium: 9, crystal: 7, data: 40 },
  { name: "Last Lantern", x: 2050, y: 1420, r: 44, hue: "#d8d2b8", ring: false,
    find: "a lighthouse with no keeper", helium: 20, crystal: 9, data: 28 },
];

export function makeStars(count) {
  const stars = [];
  let seed = 987654321;
  const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < count; i++) {
    stars.push({ x: rand() * WORLD_W, y: rand() * WORLD_H, s: rand() * 2 + 0.4, tw: rand() * 6.28 });
  }
  return stars;
}

export function nearestPlanet(ship, planets) {
  let best = null;
  for (const p of planets) {
    const d = Math.hypot(p.x - ship.x, p.y - ship.y) - p.r;
    if (!best || d < best.d) best = { planet: p, d };
  }
  return best;
}
