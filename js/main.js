/* ── Universe Map engine ──────────────────────────────────
   World-space objects + one camera (x, y, zoom) + a global
   map rotation. Travel = easing the camera targets. */

'use strict';

// Non-cryptographic randomness for visual placement only (star/particle
// positions, twinkle phase, color picks) — never security-sensitive.
const rnd = () => Math.random(); // NOSONAR - S2245: visual randomness, not security-sensitive

const canvas = document.getElementById('galaxy-canvas');
const ctx = canvas.getContext('2d');

/* Resolve colors from variables.css — never hardcoded here */
const rootStyle = getComputedStyle(document.documentElement);
const cvar = (name) => rootStyle.getPropertyValue(name).trim();

const COLOR = {
  bg: cvar('--bg-deep'),
  nebula: cvar('--bg-nebula'),
  starWhite: cvar('--star-white'),
  cyan: cvar('--neon-cyan'),
  pink: cvar('--cyber-pink'),
  green: cvar('--terminal-green'),
  voidBlue: cvar('--void-blue'),
  dim: cvar('--text-dim'),
};

/* ── Viewport ── */
let W = 0, H = 0, dpr = 1;
function resize() {
  dpr = window.devicePixelRatio || 1;
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

/* ── Camera & global spin ── */
const WORLD_EXTENT = 1750;                    // map fits inside ±this
const overviewZoom = () => (Math.min(W, H) * 0.5) / WORLD_EXTENT;

const camera = {
  x: 0, y: 0, zoom: overviewZoom(),
  tx: 0, ty: 0, tz: overviewZoom(),
};

let mapRotation = 0;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let spinning = !reduceMotion;                 // the SPIN button opts back in
const MAP_SPIN_SPEED = 0.000028;              // rad / ms — one turn ≈ 3.7 min

function worldToScreen(wx, wy) {
  const cos = Math.cos(mapRotation), sin = Math.sin(mapRotation);
  const dx = wx - camera.x, dy = wy - camera.y;
  return {
    x: W / 2 + (dx * cos - dy * sin) * camera.zoom,
    y: H / 2 + (dx * sin + dy * cos) * camera.zoom,
  };
}

function screenToWorld(sx, sy) {
  const cos = Math.cos(-mapRotation), sin = Math.sin(-mapRotation);
  const rx = (sx - W / 2) / camera.zoom, ry = (sy - H / 2) / camera.zoom;
  return {
    x: camera.x + rx * cos - ry * sin,
    y: camera.y + rx * sin + ry * cos,
  };
}

/* ── Starfield (two parallax layers, screen-wrapped) ── */
function makeStars(count, parallax) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rnd() * 2200,
      y: rnd() * 1400,
      r: rnd() * 1.3 + 0.3,
      phase: rnd() * Math.PI * 2,
      speed: rnd() * 0.002 + 0.0005,
      parallax,
    });
  }
  return stars;
}
const starLayers = [makeStars(140, 0.05), makeStars(90, 0.12)];

function drawStars(t) {
  for (const layer of starLayers) {
    for (const s of layer) {
      const px = ((s.x - camera.x * s.parallax) % W + W) % W;
      const py = ((s.y - camera.y * s.parallax) % H + H) % H;
      const tw = 0.45 + 0.4 * Math.sin(t * s.speed + s.phase);
      ctx.globalAlpha = tw;
      ctx.fillStyle = COLOR.starWhite;
      ctx.fillRect(px, py, s.r, s.r);
    }
  }
  ctx.globalAlpha = 1;
}

/* ── Object runtime state ── */
const objects = galaxiesData.objects.map((data) => {
  const colors = data.palette.map(cvar);
  const state = { data, colors, angle: rnd() * Math.PI * 2, parent: null };
  if (data.type === 'galaxy') state.particles = makeGalaxyParticles(data);
  if (data.type === 'blackhole') state.disk = makeDiskParticles(data);
  if (data.type === 'system') state.planets = makePlanets(data);
  if (data.type === 'nebula') state.puffs = makeNebulaPuffs(data);
  if (data.type === 'cluster') state.particles = makeClusterParticles(data);
  return state;
});

const byId = new Map(objects.map((o) => [o.data.id, o]));
for (const o of objects) {
  if (o.data.parent) o.parent = byId.get(o.data.parent);
}

/* smallest first so a black hole inside a galaxy is still clickable */
const pickOrder = [...objects].sort((a, b) => a.data.radius - b.data.radius);

/* Objects grouped by type once, so the render loop can draw each layer
   with a plain `for` — no per-frame filtering, lower branch count. */
const byType = { void: [], galaxy: [], nebula: [], cluster: [], star: [], neutron: [], system: [], blackhole: [] };
for (const o of objects) byType[o.data.type].push(o);

/* Interior objects orbit with their host galaxy's spin */
function worldPos(o) {
  if (!o.parent) return { x: o.data.x, y: o.data.y };
  const a = o.data.local.a + o.parent.angle;
  return {
    x: o.parent.data.x + Math.cos(a) * o.data.local.r,
    y: o.parent.data.y + Math.sin(a) * o.data.local.r,
  };
}

/* LOD: interior objects fade in once their host fills enough screen */
function childAlpha(o) {
  if (!o.parent) return 1;
  const parentScreenR = o.parent.data.radius * camera.zoom;
  return Math.min(Math.max((parentScreenR - 110) / 90, 0), 1);
}

/* Weighted pick among 3 palette slots: mostly slot 0, rest split 1/2 */
function pickColorIndex() {
  if (rnd() < 0.55) return 0;
  return rnd() < 0.7 ? 1 : 2;
}

function makeGalaxyParticles(data) {
  const pts = [];
  const arms = data.arms || 3;
  for (let i = 0; i < 260; i++) {
    const t = rnd();
    let r, a;
    if (data.elliptical) {
      r = data.radius * Math.pow(rnd(), 0.6);
      a = rnd() * Math.PI * 2;
    } else if (data.ring) {
      // most stars pile up in the collision ring, a few in the core
      if (rnd() < 0.72) {
        r = data.radius * (0.8 + rnd() * 0.2);
      } else {
        r = data.radius * rnd() * 0.3;
      }
      a = rnd() * Math.PI * 2;
    } else {
      const arm = i % arms;
      r = data.radius * (0.1 + 0.9 * Math.pow(t, 0.65));
      a = arm * ((Math.PI * 2) / arms) + t * 3.0 + (rnd() - 0.5) * 0.4;
    }
    pts.push({
      r, a,
      size: rnd() * 1.7 + 0.5,
      ci: pickColorIndex(),
      alpha: rnd() * 0.55 + 0.35,
    });
  }
  return pts;
}

function makeDiskParticles(data) {
  const pts = [];
  for (let i = 0; i < 90; i++) {
    const r = data.radius * (1.35 + rnd() * 1.15);
    pts.push({
      r,
      a: rnd() * Math.PI * 2,
      speed: 0.0012 * Math.sqrt(data.radius / r), // Keplerian: inner orbits faster
      size: rnd() * 1.8 + 0.7,
      ci: rnd() < 0.6 ? 0 : 1,
    });
  }
  return pts;
}

/* 8 planets at increasing radii around the system's star, inner ones
   orbiting faster (same Keplerian flavor as the black hole disks). */
function makePlanets(data) {
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const r = data.radius * (1.5 + i * 0.55);
    pts.push({
      r,
      a: rnd() * Math.PI * 2,
      speed: 0.0025 / Math.sqrt(i + 1),
      size: rnd() * 1.1 + 0.8,
    });
  }
  return pts;
}

/* A handful of soft, irregularly placed glowing puffs of gas —
   rotate together with the nebula's own (slow) spin. */
function makeNebulaPuffs(data) {
  const pts = [];
  const count = 10;
  for (let i = 0; i < count; i++) {
    pts.push({
      r: data.radius * rnd() * 0.85,
      a: rnd() * Math.PI * 2,
      size: data.radius * (0.35 + rnd() * 0.4),
      ci: pickColorIndex(),
      alpha: 0.35 + rnd() * 0.3,
    });
  }
  return pts;
}

/* Globular clusters pack hundreds of stars into a tight, steeply
   concentrated ball; open clusters are a loose, sparse handful of
   individually bright stars. */
function makeClusterParticles(data) {
  const pts = [];
  const count = data.globular ? 110 : 11;
  const concentration = data.globular ? 2.2 : 1;
  for (let i = 0; i < count; i++) {
    pts.push({
      r: data.radius * Math.pow(rnd(), concentration),
      a: rnd() * Math.PI * 2,
      size: data.globular ? rnd() * 1.2 + 0.5 : rnd() * 1.8 + 1.4,
      ci: pickColorIndex(),
      alpha: data.globular ? rnd() * 0.5 + 0.3 : rnd() * 0.3 + 0.6,
    });
  }
  return pts;
}

/* ── Renderers ── */
function drawGalaxy(o, t) {
  const { data, colors } = o;
  const sc = worldToScreen(data.x, data.y);
  const z = camera.zoom;
  const rot = o.angle + mapRotation;

  // core glow
  const coreR = Math.max(data.radius * 0.45 * z, 4);
  const g = ctx.createRadialGradient(sc.x, sc.y, 0, sc.x, sc.y, coreR);
  g.addColorStop(0, COLOR.starWhite);
  g.addColorStop(0.35, colors[0]);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, coreR, 0, Math.PI * 2);
  ctx.fill();

  // spiral arm particles — own-axis spin + map spin compose as one angle
  for (const p of o.particles) {
    const a = p.a + rot;
    const px = sc.x + Math.cos(a) * p.r * z;
    const py = sc.y + Math.sin(a) * p.r * z;
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = colors[p.ci] || colors[0];
    const s = Math.max(p.size * Math.min(z * 2, 1.6), 0.6);
    ctx.fillRect(px, py, s, s);
  }

  // shell galaxies: faint concentric rings of stars, frozen mid-ripple
  if (data.shell) {
    ctx.strokeStyle = colors[1] || colors[0];
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, data.radius * (0.35 + i * 0.16) * z, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/* A soft, roiling cloud of overlapping glow-puffs, additively blended
   so overlapping colors brighten like real ionized gas. */
function drawNebula(o, t) {
  const { colors } = o;
  const va = childAlpha(o);
  if (va < 0.02) return;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const z = camera.zoom;
  const rot = o.angle + mapRotation;

  ctx.globalCompositeOperation = 'lighter';
  for (const p of o.puffs) {
    const a = p.a + rot;
    const px = sc.x + Math.cos(a) * p.r * z;
    const py = sc.y + Math.sin(a) * p.r * z;
    const R = Math.max(p.size * z, 2);
    const g = ctx.createRadialGradient(px, py, 0, px, py, R);
    const color = colors[p.ci] || colors[0];
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = p.alpha * va;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, R, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

/* Open cluster (sparse, individually bright stars, optionally wrapped
   in a faint reflection-nebula haze) or globular cluster (hundreds of
   faint stars packed into a steep, symmetric ball with a soft core glow). */
function drawCluster(o, t) {
  const { data, colors } = o;
  const va = childAlpha(o);
  if (va < 0.02) return;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const z = camera.zoom;
  const rot = o.angle + mapRotation;

  if (data.nebulosity) {
    const hazeR = Math.max(data.radius * 1.3 * z, 6);
    const haze = ctx.createRadialGradient(sc.x, sc.y, 0, sc.x, sc.y, hazeR);
    haze.addColorStop(0, colors[0]);
    haze.addColorStop(0.5, colors[1] || colors[0]);
    haze.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.34 * va;
    ctx.fillStyle = haze;
    ctx.beginPath();
    ctx.arc(sc.x, sc.y, hazeR, 0, Math.PI * 2);
    ctx.fill();
  }

  if (data.globular) {
    const coreR = Math.max(data.radius * 0.4 * z, 3);
    const g = ctx.createRadialGradient(sc.x, sc.y, 0, sc.x, sc.y, coreR);
    g.addColorStop(0, COLOR.starWhite);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.6 * va;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sc.x, sc.y, coreR, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of o.particles) {
    const a = p.a + rot;
    const px = sc.x + Math.cos(a) * p.r * z;
    const py = sc.y + Math.sin(a) * p.r * z;
    ctx.globalAlpha = p.alpha * va;
    ctx.fillStyle = colors[p.ci] || colors[0];
    const s = Math.max(p.size * Math.min(z * 2, 1.6), 0.6);
    ctx.fillRect(px, py, s, s);
  }
  ctx.globalAlpha = 1;
}

function drawStarObj(o, t) {
  const { data, colors } = o;
  const va = childAlpha(o);
  if (va < 0.02) return;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const z = camera.zoom;
  const pulse = 1 + 0.08 * Math.sin(t * 0.003 + o.angle);
  const R = Math.max(data.radius * 2.1 * z * pulse, 6);

  const g = ctx.createRadialGradient(sc.x, sc.y, 0, sc.x, sc.y, R);
  g.addColorStop(0, COLOR.starWhite);
  g.addColorStop(0.25, colors[0]);
  g.addColorStop(0.6, colors[1] || colors[0]);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = va;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R, 0, Math.PI * 2);
  ctx.fill();

  // diffraction spikes, slowly rotating with the star's own spin
  ctx.save();
  ctx.translate(sc.x, sc.y);
  ctx.rotate(o.angle * 0.2 + mapRotation);
  ctx.strokeStyle = colors[0];
  ctx.globalAlpha = 0.5 * va;
  ctx.lineWidth = 1;
  const L = R * 1.5;
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI / 2 * i);
    ctx.beginPath();
    ctx.moveTo(-L, 0);
    ctx.lineTo(L, 0);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawNeutronStar(o, t) {
  const { data, colors } = o;
  const va = childAlpha(o);
  if (va < 0.02) return;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const z = camera.zoom;
  const pulse = Math.max(0.4, 1 + 0.35 * Math.sin(t * 0.02 + o.angle * 3)); // sharp pulsar blink
  const R = Math.max(data.radius * 0.9 * z * pulse, 3);

  // lighthouse beams sweeping with the star's own (very fast) spin
  ctx.save();
  ctx.translate(sc.x, sc.y);
  ctx.rotate(o.angle + mapRotation);
  const beamLen = Math.max(data.radius * 6 * z, 30);
  for (let i = 0; i < 2; i++) {
    const beamGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
    beamGrad.addColorStop(0, colors[0]);
    beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.35 * va;
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(beamLen, -4);
    ctx.lineTo(beamLen, 4);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(Math.PI);
  }
  ctx.restore();

  // tiny, intensely bright core — a city-sized point of light
  const glowR = Math.max(R * 3, 10);
  const g = ctx.createRadialGradient(sc.x, sc.y, 0, sc.x, sc.y, glowR);
  g.addColorStop(0, COLOR.starWhite);
  g.addColorStop(0.3, colors[0]);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = va;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLOR.starWhite;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, Math.max(R * 0.5, 2), 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSolarSystem(o, t) {
  const { data, colors } = o;
  const va = childAlpha(o);
  if (va < 0.02) return;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const z = camera.zoom;
  const R = Math.max(data.radius * 0.5 * z, 3);

  // faint orbit rings
  ctx.strokeStyle = colors[2] || colors[0];
  ctx.globalAlpha = 0.18 * va;
  ctx.lineWidth = 1;
  for (const p of o.planets) {
    ctx.beginPath();
    ctx.arc(sc.x, sc.y, p.r * z, 0, Math.PI * 2);
    ctx.stroke();
  }

  // the Sun
  const glowR = Math.max(R * 3, 8);
  const g = ctx.createRadialGradient(sc.x, sc.y, 0, sc.x, sc.y, glowR);
  g.addColorStop(0, COLOR.starWhite);
  g.addColorStop(0.4, colors[0]);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = va;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOR.starWhite;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, Math.max(R * 0.6, 2), 0, Math.PI * 2);
  ctx.fill();

  // the 8 planets
  for (const p of o.planets) {
    const px = sc.x + Math.cos(p.a) * p.r * z;
    const py = sc.y + Math.sin(p.a) * p.r * z;
    ctx.globalAlpha = 0.9 * va;
    ctx.fillStyle = colors[1] || colors[0];
    const s = Math.max(p.size * Math.min(z * 2, 1.6), 0.8);
    ctx.fillRect(px, py, s, s);
  }
  ctx.globalAlpha = 1;
}

/* Interstellar "Gargantua"-style silhouette: a tall lensed halo wrapping
   over the poles plus a thin bright band where the tilted disk is seen
   nearly edge-on. Used for a distant/unselected TON 618; up close it
   switches to the normal accretion-disk renderer below. */
function drawGargantuaBlackHole(o, t) {
  const { data } = o;
  const va = childAlpha(o);
  if (va < 0.02) return;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const z = camera.zoom;
  const R = Math.max(data.radius * z, 3);

  // ambient glow
  const ambient = ctx.createRadialGradient(sc.x, sc.y, R * 0.8, sc.x, sc.y, R * 2.6);
  ambient.addColorStop(0, 'rgba(255,255,255,0.22)');
  ambient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = va;
  ctx.fillStyle = ambient;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R * 2.6, 0, Math.PI * 2);
  ctx.fill();

  // vertical halo — light lensed up and over the poles, taller than wide
  ctx.save();
  ctx.translate(sc.x, sc.y);
  ctx.scale(1, 1.18);
  const halo = ctx.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 1.4);
  halo.addColorStop(0, 'rgba(255,255,255,0)');
  halo.addColorStop(0.55, 'rgba(232,234,242,0.9)');
  halo.addColorStop(1, 'rgba(232,234,242,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // event horizon — true black
  ctx.globalAlpha = va;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R, 0, Math.PI * 2);
  ctx.fill();

  // thin bright equatorial band — the tilted disk seen almost edge-on
  const bandW = R * 3.6;
  const bandH = Math.max(R * 0.22, 2);
  const band = ctx.createLinearGradient(sc.x - bandW / 2, 0, sc.x + bandW / 2, 0);
  band.addColorStop(0, 'rgba(232,234,242,0)');
  band.addColorStop(0.15, 'rgba(232,234,242,0.85)');
  band.addColorStop(0.5, 'rgba(255,255,255,1)');
  band.addColorStop(0.85, 'rgba(232,234,242,0.85)');
  band.addColorStop(1, 'rgba(232,234,242,0)');
  ctx.fillStyle = band;
  ctx.fillRect(sc.x - bandW / 2, sc.y - bandH / 2, bandW, bandH);
  ctx.globalAlpha = 1;
}

function drawBlackHole(o, t) {
  const { data, colors } = o;
  const va = childAlpha(o);
  if (va < 0.02) return;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const z = camera.zoom;
  const R = Math.max(data.radius * z, 3);
  const tilt = 0.42; // accretion disk viewed at an angle

  const diskPoint = (p) => ({
    x: sc.x + Math.cos(p.a) * p.r * z,
    y: sc.y + Math.sin(p.a) * p.r * z * tilt,
    behind: Math.sin(p.a) < 0,
  });

  // back half of the accretion disk (passes behind the horizon)
  for (const p of o.disk) {
    const q = diskPoint(p);
    if (!q.behind) continue;
    ctx.globalAlpha = 0.7 * va;
    ctx.fillStyle = colors[p.ci] || colors[0];
    ctx.fillRect(q.x, q.y, p.size, p.size);
  }

  // ambient glow + photon ring + event horizon
  const g = ctx.createRadialGradient(sc.x, sc.y, R * 0.6, sc.x, sc.y, R * 3);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.25 * va;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R * 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = va;
  ctx.fillStyle = COLOR.bg;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.9)';
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R * 0.92, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = colors[0];
  ctx.lineWidth = Math.max(1.2, z * 1.2);
  ctx.shadowBlur = 14;
  ctx.shadowColor = colors[0];
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // front half of the disk (passes in front of the horizon)
  for (const p of o.disk) {
    const q = diskPoint(p);
    if (q.behind) continue;
    ctx.globalAlpha = 0.9 * va;
    ctx.fillStyle = colors[p.ci] || colors[0];
    ctx.fillRect(q.x, q.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawVoid(o, t) {
  const { data, colors } = o;
  const sc = worldToScreen(data.x, data.y);
  const z = camera.zoom;
  const R = data.radius * z;

  // a region *darker* than space itself
  const g = ctx.createRadialGradient(sc.x, sc.y, 0, sc.x, sc.y, R);
  g.addColorStop(0, 'rgba(0,0,0,0.75)');
  g.addColorStop(0.8, 'rgba(0,0,0,0.35)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = colors[0];
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 10]);
  ctx.lineDashOffset = -t * 0.008 - o.angle * 400;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
}

function drawLabel(o, highlight) {
  const { data } = o;
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const offset = data.type === 'void' ? 16 : data.radius * camera.zoom + 16;
  ctx.font = '11px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = highlight ? COLOR.cyan : COLOR.dim;
  if (highlight) {
    ctx.shadowBlur = 8;
    ctx.shadowColor = COLOR.cyan;
  }
  ctx.fillText(data.name, sc.x, sc.y + offset);
  ctx.shadowBlur = 0;
}

function drawSelectionRing(o, t) {
  const wp = worldPos(o);
  const sc = worldToScreen(wp.x, wp.y);
  const R = Math.max(o.data.radius * camera.zoom * 1.25, 26);
  ctx.strokeStyle = COLOR.cyan;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 0.02;
  ctx.beginPath();
  ctx.arc(sc.x, sc.y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // corner brackets
  ctx.strokeStyle = COLOR.pink;
  ctx.lineWidth = 1.5;
  const B = R + 10, L = 10;
  for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(sc.x + dx * B, sc.y + dy * (B - L));
    ctx.lineTo(sc.x + dx * B, sc.y + dy * B);
    ctx.lineTo(sc.x + dx * (B - L), sc.y + dy * B);
    ctx.stroke();
  }
}

/* ── Interaction ── */
let hovered = null;
let selected = null;
let panelPending = null;
let followTarget = null;   // camera tracks this object as it orbits
let mouse = { x: -999, y: -999 };
let drag = null;

function pick(sx, sy) {
  for (const o of pickOrder) {
    if (childAlpha(o) < 0.35) continue;  // hidden interior objects aren't clickable
    const wp = worldPos(o);
    const sc = worldToScreen(wp.x, wp.y);
    const hitR = Math.max(o.data.radius * camera.zoom, 16);
    const dx = sx - sc.x, dy = sy - sc.y;
    if (dx * dx + dy * dy <= hitR * hitR) return o;
  }
  return null;
}

function travelTo(o) {
  selected = o;
  panelPending = o;
  followTarget = o;
  closePanel();
  const wp = worldPos(o);
  camera.tx = wp.x;
  camera.ty = wp.y;
  const fit = (Math.min(W, H) * (o.data.type === 'void' ? 0.42 : 0.3)) / o.data.radius;
  camera.tz = Math.min(Math.max(fit, overviewZoom()), 10);
  hudTarget.textContent = o.parent
    ? o.parent.data.name + ' › ' + o.data.name
    : o.data.name;
}

canvas.addEventListener('pointerdown', (e) => {
  drag = { x: e.clientX, y: e.clientY, moved: false };
  canvas.classList.add('dragging');
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) {
      followTarget = null;
      panelPending = null;
      const cos = Math.cos(-mapRotation), sin = Math.sin(-mapRotation);
      const wx = (dx / camera.zoom) * cos - (dy / camera.zoom) * sin;
      const wy = (dx / camera.zoom) * sin + (dy / camera.zoom) * cos;
      camera.x -= wx; camera.y -= wy;
      camera.tx = camera.x; camera.ty = camera.y;
      drag.x = e.clientX; drag.y = e.clientY;
    }
  } else {
    hovered = pick(e.clientX, e.clientY);
    canvas.classList.toggle('hovering', !!hovered);
  }
});

canvas.addEventListener('pointerup', (e) => {
  canvas.classList.remove('dragging');
  const wasDrag = drag?.moved;
  drag = null;
  if (wasDrag) return;
  const hit = pick(e.clientX, e.clientY);
  if (hit) travelTo(hit);
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  followTarget = null;
  const anchor = screenToWorld(e.clientX, e.clientY);
  camera.tz = Math.min(Math.max(camera.tz * Math.exp(-e.deltaY * 0.0013), overviewZoom() * 0.6), 10);
  // keep the world point under the cursor fixed while zooming
  const cos = Math.cos(-mapRotation), sin = Math.sin(-mapRotation);
  const rx = (e.clientX - W / 2) / camera.tz, ry = (e.clientY - H / 2) / camera.tz;
  camera.tx = anchor.x - (rx * cos - ry * sin);
  camera.ty = anchor.y - (rx * sin + ry * cos);
}, { passive: false });

/* ── Info panel ── */
const panel = document.getElementById('info-panel');
const panelType = document.getElementById('panel-type');
const panelName = document.getElementById('panel-name');
const panelClass = document.getElementById('panel-class');
const panelDistance = document.getElementById('panel-distance');
const panelSize = document.getElementById('panel-size');
const panelDesc = document.getElementById('panel-desc');
const panelRelated = document.getElementById('panel-related');
const panelConstellation = document.getElementById('panel-constellation');
const panelDiscovered = document.getElementById('panel-discovered');
const panelFacts = document.getElementById('panel-facts');
const panelVisibility = document.getElementById('panel-visibility');
const panelLight = document.getElementById('panel-light');
const VISIBILITY_LABEL = {
  eye: 'NAKED EYE',
  binoculars: 'BINOCULARS',
  telescope: 'TELESCOPE',
  none: 'NOT VISIBLE',
};
const CHIP_LIMIT = 6;
const hudCoords = document.getElementById('hud-coords');
const hudZoom = document.getElementById('hud-zoom');
const hudTarget = document.getElementById('hud-target');

const TYPE_LABEL = {
  galaxy: 'GALAXY',
  nebula: 'NEBULA',
  cluster: 'STAR CLUSTER',
  star: 'NOTABLE STAR',
  neutron: 'NEUTRON STAR',
  system: 'STAR SYSTEM',
  blackhole: 'BLACK HOLE',
  void: 'COSMIC VOID',
};

let typeTimer = null;

// [upper limit in years, what Earth was like when the light set out]
const LIGHT_ERAS = [
  [200, ''],
  [600, ', during the Renaissance'],
  [1500, ', in the Middle Ages'],
  [5200, ', in ancient times'],
  [11700, ', before writing existed'],
  [2.58e6, ', during the Ice Age'],
  [66e6, ', after the dinosaurs died out'],
  [230e6, ', when dinosaurs ruled'],
  [539e6, ', before the dinosaurs'],
  [4.54e9, ', before animals existed'],
  [Infinity, ', before Earth existed'],
];

// a light-year is a year of travel, so the distance text already holds the age
function lightAge(distance) {
  if (!distance.includes(' ly')) return '';
  const words = distance.split(' ly')[0].split(' ');
  const unit = ['million', 'billion'].includes(words.at(-1)) ? words.pop() : '';
  const count = words.at(-1).replace('~', '');
  const years = Number(count.replaceAll(',', '')) * ({ million: 1e6, billion: 1e9 }[unit] ?? 1);
  if (!years) return '';
  const era = LIGHT_ERAS.find(([limit]) => years < limit)[1];
  return `Light left about ${[count, unit].filter(Boolean).join(' ')} years ago${era}.`;
}

function relatedChip(r) {
  const chip = document.createElement('button');
  chip.className = 'panel-chip';
  chip.textContent = r.data.name;
  chip.addEventListener('click', () => travelTo(r));
  return chip;
}

function openPanel(o) {
  const d = o.data;
  panelType.textContent = TYPE_LABEL[d.type];
  panelType.className = 'type-badge ' + d.type;
  panelName.textContent = d.name;
  panelClass.textContent = d.class + (o.parent ? '  ·  inside ' + o.parent.data.name : '');
  panelDistance.textContent = d.distance;
  panelSize.textContent = d.size;
  panelLight.textContent = lightAge(d.distance);
  panelVisibility.textContent = VISIBILITY_LABEL[d.visibility];
  panelVisibility.className = 'panel-visibility ' + d.visibility;
  panelConstellation.textContent = d.constellation;
  panelDiscovered.textContent = d.discovered;
  panelFacts.replaceChildren(...d.facts.map((fact) => {
    const li = document.createElement('li');
    li.textContent = fact;
    return li;
  }));
  panel.scrollTop = 0;
  panel.classList.remove('hidden');

  // terminal typewriter
  clearInterval(typeTimer);
  panelDesc.textContent = reduceMotion ? d.desc : '';
  let i = 0;
  if (!reduceMotion) {
    typeTimer = setInterval(() => {
      panelDesc.textContent = d.desc.slice(0, ++i);
      if (i >= d.desc.length) clearInterval(typeTimer);
    }, 11);
  }

  // related chips: a galaxy shows its residents, a resident shows its siblings
  const related = o.parent
    ? objects.filter((x) => x.parent === o.parent && x !== o)
    : objects.filter((x) => x.parent === o);
  // long lists collapse; never hide just one chip behind a "+1 more"
  const shown = related.length > CHIP_LIMIT + 1 ? related.slice(0, CHIP_LIMIT) : related;
  panelRelated.replaceChildren(...shown.map(relatedChip));
  const rest = related.slice(shown.length);
  if (rest.length) {
    const more = document.createElement('button');
    more.className = 'panel-chip more';
    more.textContent = `+${rest.length} more`;
    more.addEventListener('click', () => {
      const chips = rest.map(relatedChip);
      more.replaceWith(...chips);
      chips[0].focus();
    });
    panelRelated.appendChild(more);
  }
}

function closePanel() {
  panel.classList.add('hidden');
  clearInterval(typeTimer);
}

document.getElementById('panel-close').addEventListener('click', () => {
  closePanel();
  selected = null;
  followTarget = null;
  hudTarget.textContent = '—';
});

document.getElementById('btn-overview').addEventListener('click', () => {
  closePanel();
  selected = null;
  panelPending = null;
  followTarget = null;
  hudTarget.textContent = '—';
  camera.tx = 0; camera.ty = 0;
  camera.tz = overviewZoom();
});

const btnSpin = document.getElementById('btn-spin');
if (!spinning) btnSpin.textContent = '▶ SPIN';
btnSpin.addEventListener('click', () => {
  spinning = !spinning;
  btnSpin.textContent = spinning ? '⏸ SPIN' : '▶ SPIN';
});

/* ── Destinations nav ── */
const destNav = document.getElementById('destinations');
const destList = document.getElementById('dest-list');
document.getElementById('dest-toggle').addEventListener('click', () => {
  destNav.classList.toggle('open');
});

{
  const REGIONS = ['Local Group', 'Nearby Universe', 'Distant Universe'];
  const search = document.getElementById('dest-search');
  const sections = [];

  const makeEl = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const addItem = (o, isChild) => {
    const li = makeEl('li', 'dest-item' + (isChild ? ' child' : ''));
    if (isChild) li.appendChild(makeEl('span', 'dot dot-' + o.data.type));
    li.appendChild(makeEl('span', 'dest-name', o.data.name));
    li.addEventListener('click', () => travelTo(o));
    destList.appendChild(li);
    return li;
  };
  // a header plus one expandable row per host; interior objects sit beneath it
  const addSection = (label, hosts) => {
    const head = makeEl('li', 'dest-group', label);
    head.appendChild(makeEl('span', 'dest-count', hosts.length));
    destList.appendChild(head);
    const entries = hosts.map((host) => {
      const li = addItem(host, false);
      const kids = objects.filter((o) => o.parent === host).map((c) => ({
        li: addItem(c, true),
        name: c.data.name.toLowerCase(),
      }));
      const entry = { li, kids, name: host.data.name.toLowerCase(), open: false, caret: null };
      if (kids.length) {
        li.classList.add('has-kids');
        entry.caret = makeEl('button', 'dest-caret', '▸');
        entry.caret.setAttribute('aria-label', 'Show objects in ' + host.data.name);
        entry.caret.addEventListener('click', (e) => {
          e.stopPropagation();
          entry.open = !entry.open;
          render();
        });
        li.prepend(entry.caret);
        li.appendChild(makeEl('span', 'dest-count', kids.length));
      }
      return entry;
    });
    sections.push({ head, entries });
  };

  // collapsed: only hosts. searching: only matches, hosts auto-expand around child hits
  // returns whether the host row is visible for this query
  function renderEntry(e, q) {
    let kidHit = false;
    for (const k of e.kids) {
      const hit = !!q && k.name.includes(q);
      const showKid = q ? hit : e.open;
      k.li.style.display = showKid ? '' : 'none';
      kidHit = kidHit || hit;
    }
    const visible = !q || e.name.includes(q) || kidHit;
    e.li.style.display = visible ? '' : 'none';
    const expanded = q ? kidHit : e.open;
    e.li.classList.toggle('open', expanded);
    if (e.caret) e.caret.setAttribute('aria-expanded', expanded);
    return visible;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    for (const sec of sections) {
      let anyVisible = false;
      for (const e of sec.entries) anyVisible = renderEntry(e, q) || anyVisible;
      sec.head.style.display = anyVisible ? '' : 'none';
    }
  }

  const galaxies = objects.filter((o) => o.data.type === 'galaxy');
  for (const r of REGIONS) {
    addSection(r.toUpperCase(), galaxies.filter((g) => g.data.region === r));
  }
  const loneBlackHoles = objects.filter((o) => !o.parent && o.data.type === 'blackhole');
  if (loneBlackHoles.length) addSection('DEEP SPACE', loneBlackHoles);
  addSection('COSMIC VOIDS', objects.filter((o) => o.data.type === 'void'));

  search.addEventListener('input', render);
  render();
}

/* ── Main loop ──
   Split into single-purpose steps so `frame` stays a short orchestrator:
   physics → camera → arrival check → render → HUD text. */
let lastT = performance.now();

function updatePhysics(dt) {
  if (reduceMotion && !spinning) return;
  if (spinning) mapRotation += MAP_SPIN_SPEED * dt;
  for (const o of objects) {
    o.angle += o.data.spinSpeed * dt;
    if (o.disk) for (const p of o.disk) p.a += p.speed * dt;
    if (o.planets) for (const p of o.planets) p.a += p.speed * dt;
  }
}

function updateCamera(dt) {
  // camera follows its target as it orbits inside a spinning galaxy
  if (followTarget) {
    const wp = worldPos(followTarget);
    camera.tx = wp.x;
    camera.ty = wp.y;
  }

  // ease camera toward targets (frame-rate independent)
  const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 0.004);
  camera.x += (camera.tx - camera.x) * k;
  camera.y += (camera.ty - camera.y) * k;
  camera.zoom += (camera.tz - camera.zoom) * k;
}

function checkArrival() {
  if (!panelPending) return;
  const closePos = Math.hypot(camera.x - camera.tx, camera.y - camera.ty) < 30 / camera.zoom;
  const closeZoom = Math.abs(camera.zoom - camera.tz) < camera.tz * 0.04;
  if (closePos && closeZoom) {
    openPanel(panelPending);
    panelPending = null;
  }
}

function labelVisibility(o) {
  const hl = o === hovered || o === selected;
  if (o.parent) return childAlpha(o) > 0.6 ? hl : null; // interior labels only once revealed
  return camera.zoom < 1.1 || hl ? hl : null;
}

function drawAllLabels() {
  for (const o of objects) {
    const hl = labelVisibility(o);
    if (hl !== null) drawLabel(o, hl);
  }
}

function renderScene(t) {
  ctx.fillStyle = COLOR.bg;
  ctx.fillRect(0, 0, W, H);
  drawStars(t);

  for (const o of byType.void) drawVoid(o, t);
  for (const o of byType.galaxy) drawGalaxy(o, t);
  for (const o of byType.nebula) drawNebula(o, t);
  for (const o of byType.cluster) drawCluster(o, t);
  for (const o of byType.star) drawStarObj(o, t);
  for (const o of byType.neutron) drawNeutronStar(o, t);
  for (const o of byType.system) drawSolarSystem(o, t);
  for (const o of byType.blackhole) {
    const useGargantua = o.data.gargantuaStyle && o !== selected;
    if (useGargantua) drawGargantuaBlackHole(o, t); else drawBlackHole(o, t);
  }

  drawAllLabels();
  if (selected) drawSelectionRing(selected, t);
}

function updateHud() {
  hudCoords.textContent = `${Math.round(camera.x)} : ${Math.round(camera.y)}`;
  hudZoom.textContent = camera.zoom.toFixed(2) + '×';
}

function frame(t) {
  const dt = Math.min(t - lastT, 50);
  lastT = t;

  updatePhysics(dt);
  updateCamera(dt);
  checkArrival();
  renderScene(reduceMotion && !spinning ? 0 : t);   // frozen clock stops twinkle and pulse
  updateHud();

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

/* Deep links: ?goto=<object-id> flies there on load, e.g. ?goto=ton-618.
   Add &snap=1 to jump instantly instead of flying. */
{
  const params = new URLSearchParams(location.search);
  const id = params.get('goto');
  if (id && byId.has(id)) {
    const o = byId.get(id);
    travelTo(o);
    if (params.has('snap')) {
      camera.x = camera.tx;
      camera.y = camera.ty;
      camera.zoom = camera.tz;
      panelPending = null;
      openPanel(o);
    }
  }
}
