// Starfall Surveyor: thrust between worlds, spend fuel on the route,
// scan each planet to log its find and collect helium-3, crystals and
// survey data. Chart six worlds to win; an empty tank ends the survey.
import { PLANETS, WORLD_W, WORLD_H, GOAL_WORLDS, makeStars, nearestPlanet } from "./world.js";
import { drawChart } from "./render.js";

const ctx = document.getElementById("cv").getContext("2d");
const resEl = document.getElementById("res");
const logEl = document.getElementById("logbody");
const bannerEl = document.getElementById("banner");
const keys = new Set();
let mouse = { x: 900, y: 300 };
let state;

function freshState() {
  return {
    ship: { x: 760, y: 640, vx: 0, vy: 0, angle: -0.5, thrusting: false },
    planets: PLANETS.map((p) => ({ ...p, charted: false })),
    stars: makeStars(650),
    fuel: 100, hull: 100, helium: 0, crystal: 0, data: 0,
    log: ["Survey begun. The Reach is uncharted; the tank is full."],
    scan: null, over: false, won: false,
  };
}

function chartedCount() {
  return state.planets.filter((p) => p.charted).length;
}

function addLog(line) {
  state.log.push(line);
  if (state.log.length > 5) state.log.shift();
}

function finishScan(p) {
  p.charted = true;
  state.helium += p.helium;
  state.crystal += p.crystal;
  state.data += p.data;
  state.fuel = Math.min(100, state.fuel + p.helium * 0.55);
  addLog(`${p.name}: ${p.find}. +${p.helium} He-3, +${p.crystal} crystals, +${p.data} data.`);
  if (chartedCount() >= GOAL_WORLDS) {
    state.over = true;
    state.won = true;
    addLog("Six worlds charted. The Reach has a map now — yours.");
  }
}

function step() {
  const s = state.ship;
  if (!state.over) {
    const boost = keys.has("shift") ? 1.9 : 1;
    let ax = 0, ay = 0;
    if (keys.has("a") || keys.has("arrowleft")) ax -= 1;
    if (keys.has("d") || keys.has("arrowright")) ax += 1;
    if (keys.has("w") || keys.has("arrowup")) ay -= 1;
    if (keys.has("s") || keys.has("arrowdown")) ay += 1;
    s.thrusting = (ax !== 0 || ay !== 0) && state.fuel > 0;
    if (s.thrusting) {
      const len = Math.hypot(ax, ay);
      s.vx += (ax / len) * 0.16 * boost;
      s.vy += (ay / len) * 0.16 * boost;
      s.angle = Math.atan2(ay, ax);
      state.fuel = Math.max(0, state.fuel - 0.045 * boost);
    }
    s.vx *= 0.992;
    s.vy *= 0.992;
    s.x = Math.max(30, Math.min(WORLD_W - 30, s.x + s.vx));
    s.y = Math.max(30, Math.min(WORLD_H - 30, s.y + s.vy));
    const near = nearestPlanet(s, state.planets);
    if (state.scan) {
      state.scan.t++;
      if (state.scan.t >= 90) {
        finishScan(state.scan.planet);
        state.scan = null;
      }
    } else if (keys.has("e") && near.d < 130 && !near.planet.charted) {
      state.scan = { planet: near.planet, t: 0 };
    }
    if (state.fuel <= 0 && Math.hypot(s.vx, s.vy) < 0.25 && !state.over) {
      state.over = true;
      addLog("Tank dry, drifting. The Reach keeps its remaining secrets.");
    }
  }
}

function hud() {
  const bar = (v, color) =>
    `<span class="bar"><span class="fill" style="display:block;width:${Math.max(0, Math.min(100, v))}%;background:${color}"></span></span>`;
  resEl.innerHTML =
    `Fuel ${Math.round(state.fuel)}${bar(state.fuel, "#e8a33d")}<br>` +
    `Hull ${Math.round(state.hull)}${bar(state.hull, "#7fd4ff")}<br>` +
    `Helium-3 <b>${state.helium}</b> &nbsp; Crystals <b>${state.crystal}</b> &nbsp; Data <b>${state.data}</b><br>` +
    `Worlds charted <b>${chartedCount()} / ${GOAL_WORLDS}</b>`;
  logEl.innerHTML = state.log.map((l) => `• ${l}`).join("<br>");
  bannerEl.textContent = state.over
    ? (state.won ? "THE REACH IS CHARTED" : "SURVEY LOST — press R")
    : "";
}

function frame(t) {
  step();
  drawChart(ctx, state, t);
  hud();
  requestAnimationFrame(frame);
}

addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === "r") state = freshState();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("mousemove", (e) => { mouse = { x: e.clientX, y: e.clientY }; });

state = freshState();
// Demo states let the maker screenshot real mid-game moments.
const demo = new URLSearchParams(location.search).get("demo");
if (demo) {
  const done = demo === "3" ? 6 : 3;
  for (let i = 0; i < done; i++) finishScan(state.planets[i]);
  state.ship.x = 1330;
  state.ship.y = 640;
  state.ship.angle = 0.6;
  state.ship.thrusting = true;
  state.fuel = demo === "3" ? 41 : 63;
  if (demo === "2") state.scan = { planet: state.planets[4], t: 52 };
  if (demo === "3") { state.over = true; state.won = true; }
}
requestAnimationFrame(frame);
