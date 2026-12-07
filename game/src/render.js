// Canvas rendering: nebula chart, gradient worlds with rings, the
// survey ship with engine flame, scan pulses and a corner minimap.
import { WORLD_W, WORLD_H } from "./world.js";

export function drawChart(ctx, state, t) {
  const cam = camera(state);
  const grad = ctx.createRadialGradient(640, 380, 80, 640, 400, 900);
  grad.addColorStop(0, "#101a3d");
  grad.addColorStop(0.55, "#081026");
  grad.addColorStop(1, "#03050e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
  drawNebula(ctx, cam);
  drawStars(ctx, state.stars, cam, t);
  for (const p of state.planets) drawPlanet(ctx, p, cam, t);
  if (state.scan) drawScanPulse(ctx, state, cam);
  drawShip(ctx, state.ship, cam, t);
  drawMinimap(ctx, state);
  return cam;
}

export function camera(state) {
  return {
    x: clamp(state.ship.x - 640, 0, WORLD_W - 1280),
    y: clamp(state.ship.y - 400, 0, WORLD_H - 800),
  };
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function drawNebula(ctx, cam) {
  const clouds = [
    [500, 420, 420, "rgba(90,60,160,0.20)"],
    [1500, 700, 520, "rgba(40,110,150,0.18)"],
    [1000, 1250, 460, "rgba(160,90,60,0.14)"],
    [2000, 350, 380, "rgba(60,160,140,0.15)"],
  ];
  for (const [x, y, r, color] of clouds) {
    const g = ctx.createRadialGradient(x - cam.x, y - cam.y, 10, x - cam.x, y - cam.y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - cam.x - r, y - cam.y - r, r * 2, r * 2);
  }
}

function drawStars(ctx, stars, cam, t) {
  for (const s of stars) {
    const x = s.x - cam.x, y = s.y - cam.y;
    if (x < -4 || y < -4 || x > 1284 || y > 804) continue;
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t / 700 + s.tw);
    ctx.fillStyle = "#e8ecff";
    ctx.beginPath();
    ctx.arc(x, y, s.s, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, p, cam, t) {
  const x = p.x - cam.x, y = p.y - cam.y;
  if (x < -220 || y < -220 || x > 1500 || y > 1020) return;
  const glow = ctx.createRadialGradient(x, y, p.r * 0.6, x, y, p.r * 2.1);
  glow.addColorStop(0, p.hue + "55");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - p.r * 2.1, y - p.r * 2.1, p.r * 4.2, p.r * 4.2);
  if (p.ring) {
    ctx.strokeStyle = "rgba(220,200,150,0.65)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(x, y, p.r * 1.65, p.r * 0.42, -0.35, 0, 6.29);
    ctx.stroke();
  }
  const body = ctx.createRadialGradient(x - p.r * 0.4, y - p.r * 0.4, p.r * 0.15, x, y, p.r);
  body.addColorStop(0, "#ffffff");
  body.addColorStop(0.25, p.hue);
  body.addColorStop(1, "#0a0e22");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, p.r, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y + i * p.r * 0.38, p.r * 0.92, p.r * 0.2, 0, 0.25, 2.9);
    ctx.stroke();
  }
  ctx.fillStyle = p.charted ? "#9fe8a8" : "#f2d98c";
  ctx.font = "bold 19px Georgia";
  ctx.textAlign = "center";
  ctx.fillText((p.charted ? "✓ " : "") + p.name, x, y + p.r + 28);
  ctx.font = "13px Georgia";
  ctx.fillStyle = "#9fb4d8";
  ctx.fillText(p.charted ? p.find : "unexplored — fly close, press E", x, y + p.r + 48);
}

function drawShip(ctx, ship, cam, t) {
  const x = ship.x - cam.x, y = ship.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flame = 26 + Math.sin(t / 40) * 8;
    const g = ctx.createLinearGradient(-16, 0, -16 - flame, 0);
    g.addColorStop(0, "#ffd98c");
    g.addColorStop(1, "rgba(255,110,40,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-14, -7);
    ctx.lineTo(-16 - flame, 0);
    ctx.lineTo(-14, 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#d8dee8";
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(-6, -11);
  ctx.lineTo(-18, -20);
  ctx.lineTo(-13, 0);
  ctx.lineTo(-18, 20);
  ctx.lineTo(-6, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(8, -6);
  ctx.lineTo(8, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7fd4ff";
  ctx.beginPath();
  ctx.arc(2, 0, 5.5, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

function drawScanPulse(ctx, state, cam) {
  const p = state.scan.planet;
  const x = p.x - cam.x, y = p.y - cam.y;
  const frac = state.scan.t / 90;
  ctx.strokeStyle = `rgba(127,212,255,${1 - frac})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, p.r + 12 + frac * 90, 0, 6.29);
  ctx.stroke();
  ctx.fillStyle = "#bfe9ff";
  ctx.font = "bold 20px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(`Scanning ${p.name}… ${Math.round(frac * 100)}%`, x, y - p.r - 24);
}

function drawMinimap(ctx, state) {
  const w = 240, h = 160, x0 = 1280 - w - 16, y0 = 158;
  ctx.fillStyle = "rgba(8,12,28,0.85)";
  ctx.strokeStyle = "#c9a84c";
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeRect(x0, y0, w, h);
  for (const p of state.planets) {
    ctx.fillStyle = p.charted ? "#9fe8a8" : p.hue;
    ctx.beginPath();
    ctx.arc(x0 + (p.x / WORLD_W) * w, y0 + (p.y / WORLD_H) * h, 4.5, 0, 6.29);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x0 + (state.ship.x / WORLD_W) * w, y0 + (state.ship.y / WORLD_H) * h, 3.5, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = "#f2d98c";
  ctx.font = "12px Georgia";
  ctx.textAlign = "left";
  ctx.fillText("VESPER REACH CHART", x0 + 8, y0 + 16);
}
