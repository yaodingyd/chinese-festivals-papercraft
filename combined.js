// combined.js — ONE continuous pop-up world for the four great traditional Chinese
// festivals. A single printed ground sheet runs from the Spring Festival courtyard,
// through the fresh spring hillside (Qingming) and the summer riverfront (Duanwu), to
// the Mid-Autumn moon courtyard (Zhongqiu). Palettes blend across the borders, so the
// seasons drift gradually instead of jumping between separate pages.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { MOODS } from './harness.js';
import { createLittleBao } from './cny-art.js';
import { LANE_CTRL, DISTRICT_GROUND, DISTRICT_PALETTES, getSectionBuilder } from './sections.js';
import { STATIONS_BY_SECTION } from './game.js';

// ---- Layout: four districts chained along one meandering festival boulevard ----
export const DISTRICTS = [
  { id: 'cny',      origin: { x: 0,  z: 0 },    season: 'Winter into early spring' },
  { id: 'qingming', origin: { x: 8,  z: -50 },  season: 'Fresh April spring' },
  { id: 'duanwu',   origin: { x: 16, z: -100 }, season: 'Lush early summer' },
  { id: 'zhongqiu', origin: { x: 24, z: -150 }, season: 'Golden harvest autumn' },
];

const SPACING = 50;
const SPAN_Z = [14, -176];
const SPAN_X = [-30, 56];
const HERO_LOCAL = [6.4, 4.6];
const HERO_START = [DISTRICTS[0].origin.x + HERO_LOCAL[0], DISTRICTS[0].origin.z + HERO_LOCAL[1]];

const MID = DISTRICTS.map((d) => d.origin.z - 7);
const SECTIONS = Object.fromEntries(DISTRICTS.map((d) => [d.id, getSectionBuilder(d.id)]));
const districtIndexAt = (z) => {
  let best = 0, bestD = Infinity;
  MID.forEach((m, i) => { const dd = Math.abs(z - m); if (dd < bestD) { bestD = dd; best = i; } });
  return best;
};

// ---- Seasonal palette blend: two neighbours share every border ----------------
const GROUND_KEYS = ['ground', 'washA', 'washB', 'washWarm', 'lane', 'laneEdge', 'plaza'];
function weightsAt(z) {
  const raw = MID.map((m) => Math.max(0, 1 - Math.abs(z - m) / SPACING));
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  return raw.map((v) => v / sum);
}
function paletteAt(z) {
  const w = weightsAt(z);
  const out = {};
  for (const key of GROUND_KEYS) {
    let col = null, acc = 0;
    DISTRICTS.forEach((d, i) => {
      if (w[i] < 1e-4) return;
      const c = DISTRICT_PALETTES[d.id][key];
      col = col == null ? c : P2.mix(col, c, w[i] / (acc + w[i]));
      acc += w[i];
    });
    out[key] = col;
  }
  return out;
}

// ---- The one leading line: every district's lane, joined into a grand boulevard --
function lanePoints() {
  const pts = [];
  for (const d of DISTRICTS) {
    for (const [x, z] of LANE_CTRL.main) {
      const wx = x + d.origin.x, wz = z + d.origin.z;
      const last = pts[pts.length - 1];
      if (last && Math.hypot(last[0] - wx, last[1] - wz) < 1.4) continue;
      pts.push([wx, wz]);
    }
  }
  return pts;
}
const westLanePoints = (d) => LANE_CTRL.west.map(([x, z]) => [x + d.origin.x, z + d.origin.z]);

export const GRAND_LANE = lanePoints();
export const WEST_LANES = DISTRICTS.map(westLanePoints);

// ---- Light for the whole map: warm day, and one shared lantern night ----------
export const GRAND_MOODS = {
  ...MOODS,
  festivalNight: {
    key: '#c2d3ff', ki: 1.6, fill: '#7589cc', fi: 0.76,
    sky: '#3852a8', skyG: '#24233e', si: 0.9,
    leak: '#28357f', wrap: 0.4, glow: 1.55, lamp: 5.4,
    post: {
      exposure: 0.95, tint: [0.99, 0.98, 1.03], saturation: 1.1,
      haze: '#121c44', hazeStart: 20, hazeEnd: 68, hazeAmount: 0.78,
      vignette: 0.1, vignetteColor: '#0c1028', shadowTint: '#161f4c', shadowLift: 0.04,
    },
  },
};

export const GRAND_HARNESS_OPTS = {
  ground: '#d2cdbe',
  stock: '#f7f1e2',
  view: { pitch: 47, dist: 66, target: [4.5, 1.5, -3] },
  bounds: { x0: -66, x1: 90, z0: -206, z1: 44 },
  light: { leak: '#8f6a44' },
  lens: {
    haze: '#d3c5a8', hazeStart: 40, hazeEnd: 108, hazeAmount: 0.24,
    greenDesat: 0.1, aoTint: '#4d3520', shadowTint: '#33220f',
  },
  moods: GRAND_MOODS,
  play: true,
  autoOpen: false,
  walkArea: { x0: SPAN_X[0] + 4, x1: SPAN_X[1] - 4, z0: SPAN_Z[1] + 4, z1: SPAN_Z[0] - 2 },
  subject: HERO_START,
};

// ---- 1. One printed ground sheet, four seasons drifting across it -------------
export function printGrandGround(H) {
  const grandLane = P2.pathLine(GRAND_LANE, { step: 0.5 });
  const westLanes = WEST_LANES.map((pts) => P2.pathLine(pts, { step: 0.5 }));

  H.printGround((t) => {
    const { g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts, water } = t;
    const SW = t.W, SH = t.H;

    // (a) the seasonal base: one gradient from the Spring Festival courtyard to the harvest moon
    const grad = g.createLinearGradient(0, Z(SPAN_Z[0]), 0, Z(SPAN_Z[1]));
    const stops = 150;
    for (let i = 0; i <= stops; i++) {
      const f = i / stops;
      const pal = paletteAt(SPAN_Z[0] + (SPAN_Z[1] - SPAN_Z[0]) * f);
      grad.addColorStop(f, P2.mix(pal.ground, pal.washA, 0.45));
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, SW, SH);

    // (b) paper washes, banded by district and overlapped so the tones cross-fade
    DISTRICTS.forEach((d, i) => {
      const p = DISTRICT_PALETTES[d.id];
      const [z0, z1] = bandEdges(i, 12);
      g.save();
      g.beginPath();
      g.rect(0, Math.min(Z(z0), Z(z1)), SW, Math.abs(Z(z0) - Z(z1)));
      g.clip();
      washes([p.washA, p.washB, p.washB, p.washWarm, p.washA], {
        scales: [[30, 150, 360, 0.22], [78, 46, 120, 0.15], [200, 9, 26, 0.08]],
      });
      g.restore();
    });

    // (c) gathering plazas at every station courtyard
    DISTRICTS.forEach((d, i) => {
      const ground = DISTRICT_GROUND[d.id];
      const p = DISTRICT_PALETTES[d.id];
      const [z0, z1] = bandEdges(i, 4);
      g.save();
      g.beginPath();
      g.rect(0, Math.min(Z(z0), Z(z1)), SW, Math.abs(Z(z0) - Z(z1)));
      g.clip();
      for (const [px, pz, rx, rz] of ground.plazas) {
        const wx = px + d.origin.x, wz = pz + d.origin.z;
        const poly = Array.from({ length: 16 }, (_, k) => {
          const a = (k / 16) * Math.PI * 2;
          return [wx + Math.cos(a) * rx, wz + Math.sin(a) * rz];
        });
        torn(poly, P2.rgba(p.plaza, 0.85), 'rgba(252,246,232,0.72)');
        g.save();
        g.strokeStyle = P2.rgba(p.laneEdge, 0.26);
        g.lineWidth = 0.08 * ppu;
        g.beginPath();
        g.ellipse(X(wx), Z(wz), rx * 0.72 * ppu, rz * 0.72 * ppu, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
      g.restore();
    });

    // (d) the grand boulevard and its four pond branches, its ink drifting with the seasons
    drawLane(grandLane.pts, 1.55);
    for (const wl of westLanes) drawLane(wl.pts, 1.35);

    function drawLane(pts, half) {
      const CHUNK = 9;
      for (let i = 0; i < pts.length - 1; i += CHUNK) {
        const seg = pts.slice(i, Math.min(pts.length, i + CHUNK + 1));
        if (seg.length < 2) continue;
        const zm = seg[Math.floor(seg.length / 2)][1];
        const p = paletteAt(zm);
        torn(bandOf(seg, half), P2.rgba(p.laneEdge, 0.4), 'rgba(255,248,230,0.2)');
        torn(bandOf(seg, half * 0.85), p.lane, 'rgba(255,250,238,0.8)');
        line(seg, 0.62, P2.rgba('#faf2df', 0.44));
        g.strokeStyle = P2.rgba(p.laneEdge, 0.32);
        g.lineWidth = 0.07 * ppu;
        for (let k = 0; k < seg.length; k += 3) {
          const [x, z] = seg[k];
          g.beginPath();
          g.ellipse(X(x) + (rnd() - 0.5) * 8, Z(z) + (rnd() - 0.5) * 8, (0.42 + rnd() * 0.24) * ppu, (0.28 + rnd() * 0.16) * ppu, rnd() * 3, 0, Math.PI * 2);
          g.stroke();
        }
      }
    }

    // (e) the four ponds, each printed in its own water inks
    DISTRICTS.forEach((d) => drawPond(d));

    function drawPond(d) {
      const ground = DISTRICT_GROUND[d.id];
      const { pond } = ground;
      const cx = pond.x + d.origin.x, cz = pond.z + d.origin.z;
      const outline = (k) => Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        const w = 1 + 0.06 * Math.sin(a * 3 + 0.6) + 0.04 * Math.cos(a * 5);
        return [cx + Math.cos(a) * pond.rx * k * w, cz + Math.sin(a) * pond.rz * k * w];
      });
      water(outline(1.0), {
        colors: [ground.water.surface, ground.water.deep],
        rim: ground.water.rim,
        rimPts: outline(1.13),
        deepPts: outline(0.58),
        edge: 'cut', marks: 'ripples',
        markColor: P2.rgba(ground.water.foam, 0.75), flow: 0.35, density: 1.05,
      });

      if (ground.decor === 'koi') {
        for (const [kx, kz, ang, col] of [
          [-2.2, -0.6, 0.4, '#dc5b36'], [-1.0, 1.5, -0.6, '#f2ca63'],
          [2.2, -1.4, 2.5, '#dc5b36'], [-2.7, 0.8, 1.1, '#f7eed8'], [1.6, 1.4, -2.1, '#e87838'],
        ]) {
          drawKoi(cx + kx, cz + kz, ang, col);
        }
        lilyPads(cx, cz, pond, 10);
      } else if (ground.decor === 'petals') {
        lilyPads(cx, cz, pond, 12);
        for (let k = 0; k < 18; k++) {
          const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.72;
          const px = cx + Math.cos(a) * pond.rx * rr, pz = cz + Math.sin(a) * pond.rz * rr;
          g.fillStyle = P2.rgba(rnd() < 0.6 ? '#e69492' : '#f6e4dc', 0.8);
          g.beginPath();
          g.ellipse(X(px), Z(pz), 2.4, 1.5, rnd() * Math.PI, 0, Math.PI * 2);
          g.fill();
        }
      } else if (ground.decor === 'lotus') {
        lilyPads(cx, cz, pond, 11);
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2 + 0.4, rr = 0.34 + (k % 2) * 0.24;
          const px = cx + Math.cos(a) * pond.rx * rr, pz = cz + Math.sin(a) * pond.rz * rr;
          g.fillStyle = P2.rgba('#ea86a0', 0.9);
          for (let p = 0; p < 5; p++) {
            const pa = (p / 5) * Math.PI * 2 - Math.PI / 2;
            g.beginPath();
            g.ellipse(X(px) + Math.cos(pa) * 0.18 * ppu, Z(pz) + Math.sin(pa) * 0.18 * ppu, 0.16 * ppu, 0.1 * ppu, pa, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = P2.rgba('#f6ce64', 0.95);
          g.beginPath(); g.arc(X(px), Z(pz), 0.1 * ppu, 0, Math.PI * 2); g.fill();
        }
        // printed lane of racing buoys across the river
        g.save();
        g.strokeStyle = P2.rgba('#f6ce64', 0.6);
        g.lineWidth = 0.09 * ppu;
        g.setLineDash([0.5 * ppu, 0.45 * ppu]);
        g.beginPath();
        g.moveTo(X(cx - pond.rx * 0.8), Z(cz - 1.2));
        g.lineTo(X(cx + pond.rx * 0.8), Z(cz - 1.2));
        g.stroke();
        g.restore();
      } else {
        // the Mid-Autumn moon mirrored in the pond
        g.save();
        g.fillStyle = P2.rgba('#fae296', 0.34);
        g.beginPath(); g.arc(X(cx - 1.6), Z(cz - 0.5), 2.3 * ppu, 0, Math.PI * 2); g.fill();
        g.fillStyle = P2.rgba('#fae296', 0.8);
        g.beginPath(); g.arc(X(cx - 1.6), Z(cz - 0.5), 1.5 * ppu, 0, Math.PI * 2); g.fill();
        g.strokeStyle = P2.rgba('#244472', 0.4);
        g.lineWidth = 0.14 * ppu;
        for (let k = -2; k <= 2; k++) {
          g.beginPath();
          g.moveTo(X(cx - 1.6) - 1.55 * ppu, Z(cz - 0.5) + k * 0.45 * ppu);
          g.lineTo(X(cx - 1.6) + 1.55 * ppu, Z(cz - 0.5) + k * 0.45 * ppu);
          g.stroke();
        }
        g.restore();
        lilyPads(cx, cz, pond, 9);
      }

      function lilyPads(px0, pz0, pondRef, n) {
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + 0.3, rr = 0.66 + (k % 3) * 0.09;
          const lx = px0 + Math.cos(a) * pondRef.rx * rr, lz = pz0 + Math.sin(a) * pondRef.rz * rr;
          const rad = (0.34 + (k % 2) * 0.13) * ppu;
          g.fillStyle = P2.rgba(ground.decor === 'koi' ? '#588862' : P2.mix('#588862', ground.water.surface, 0.35), 0.85);
          g.beginPath(); g.moveTo(X(lx), Z(lz)); g.arc(X(lx), Z(lz), rad, a, a + 5.5); g.closePath(); g.fill();
          if (k % 3 === 0) {
            g.fillStyle = P2.rgba(ground.decor === 'lotus' ? '#ea86a0' : '#f6ce64', 0.85);
            g.beginPath(); g.arc(X(lx) + rad * 0.24, Z(lz) - rad * 0.2, rad * 0.3, 0, Math.PI * 2); g.fill();
          }
        }
      }

      function drawKoi(kx, kz, ang, col) {
        g.save();
        g.translate(X(kx), Z(kz));
        g.rotate(ang);
        g.fillStyle = P2.rgba(col, 0.88);
        g.beginPath(); g.ellipse(0, 0, 0.62 * ppu, 0.22 * ppu, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(-0.55 * ppu, 0); g.lineTo(-0.98 * ppu, -0.26 * ppu); g.lineTo(-0.98 * ppu, 0.26 * ppu); g.closePath(); g.fill();
        g.fillStyle = P2.rgba('#f7eed8', 0.85);
        g.beginPath(); g.arc(0.14 * ppu, 0, 0.14 * ppu, 0, Math.PI * 2); g.fill();
        g.restore();
      }
    }

    // (f) one hand-inked ring at every tradition station, in that district's inks
    for (const d of DISTRICTS) {
      const p = DISTRICT_PALETTES[d.id];
      const ground = DISTRICT_GROUND[d.id];
      for (const st of STATIONS_BY_SECTION[d.id]) {
        const pos = SECTIONS[d.id].stationPos[st.id];
        if (!pos) continue;
        const wx = pos.walkTo[0] + d.origin.x, wz = pos.walkTo[1] + d.origin.z;
        g.save();
        g.strokeStyle = P2.rgba(ground.ring.col, 0.52);
        g.lineWidth = 0.14 * ppu;
        g.setLineDash([0.55 * ppu, 0.38 * ppu]);
        g.beginPath(); g.arc(X(wx), Z(wz), 1.45 * ppu, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        g.fillStyle = P2.rgba(ground.ring.fill, 0.22);
        g.beginPath(); g.arc(X(wx), Z(wz), 1.25 * ppu, 0, Math.PI * 2); g.fill();
        g.restore();
      }
    }

    // (g) ground litter: each district scatters its own petals, shoots and paper scraps
    DISTRICTS.forEach((d, i) => {
      const ground = DISTRICT_GROUND[d.id];
      const [z0, z1] = bandEdges(i, 6);
      g.save();
      g.beginPath();
      g.rect(0, Math.min(Z(z0), Z(z1)), SW, Math.abs(Z(z0) - Z(z1)));
      g.clip();
      drifts((x, y) => {
        const pick = rnd();
        if (pick < 0.5) {
          const cols = ground.drifts.petals;
          g.fillStyle = P2.rgba(cols[Math.floor(rnd() * cols.length)], 0.76);
          g.beginPath(); g.ellipse(x, y, 2.7, 1.7, rnd() * Math.PI, 0, Math.PI * 2); g.fill();
        } else if (pick < 0.84) {
          const cols = ground.drifts.ticks;
          g.strokeStyle = P2.rgba(cols[Math.floor(rnd() * cols.length)], 0.52);
          g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 4); g.stroke();
        } else {
          g.fillStyle = P2.rgba(ground.drifts.scraps, 0.48);
          g.fillRect(x, y, 3.2, 1.8);
        }
      }, { n: 3400 });
      g.restore();
    });
  });
}

function bandEdges(i, pad = 0) {
  const south = i === 0 ? MID[0] + 26 + pad : (MID[i] + MID[i - 1]) / 2 + pad;
  const north = i === DISTRICTS.length - 1 ? MID[i] - 34 - pad : (MID[i] + MID[i + 1]) / 2 - pad;
  return [south, north];
}

// ---- 2. Build the four districts on that one sheet, then dress the whole map --
export function buildGrandWorld(H, opts = {}) {
  // one hero for the whole journey: built first, so no district places a second Little Bao
  const bao = createLittleBao(H.paper, 'cny');
  const heroHandle = H.popup(null, null, { node: bao, height: 3.1, x: HERO_START[0], z: HERO_START[1], yaw: -0.32, sway: 0.15, scale: 1.25 });
  H.setHero(heroHandle, { stride: bao.userData.stride });

  const built = DISTRICTS.map((d) => {
    const section = SECTIONS[d.id];
    const world = section.buildWorld(H, { origin: d.origin, heroHandle, bao, skipHero: true, res: opts.res ?? 0.92, stampScale: opts.stampScale ?? 0.82 });
    return {
      ...d,
      meta: section.meta,
      section,
      palette: DISTRICT_PALETTES[d.id],
      ground: DISTRICT_GROUND[d.id],
      world,
      walkTo: stationPositions(section.stationPos, d.origin),
    };
  });

  const lane = P2.pathLine(GRAND_LANE, { step: 1.2 });
  const west = WEST_LANES.map((pts) => P2.pathLine(pts, { step: 1.2 }));
  const laneDist = (x, z) => Math.min(lane.dist(x, z), ...west.map((w) => w.dist(x, z)));
  const ponds = built.map((d) => {
    const { pond } = d.ground;
    const cx = pond.x + d.origin.x, cz = pond.z + d.origin.z;
    return (x, z, k = 1) => ((x - cx) / (pond.rx * k)) ** 2 + ((z - cz) / (pond.rz * k)) ** 2 < 1;
  });
  const keepOut = built.flatMap((d) => d.world.keepOut);

  dressMap(H, built, { laneDist, ponds, keepOut });

  const stations = [];
  const stationLanterns = {};
  const coinItems = [];
  for (const d of built) {
    for (const st of STATIONS_BY_SECTION[d.id]) {
      const pos = d.walkTo[st.id];
      if (!pos) continue;
      stations.push({ ...st, district: d.id, pos });
    }
    Object.assign(stationLanterns, d.world.stationLanterns);
    coinItems.push(...d.world.coinItems.map((c) => ({ ...c, district: d.id })));
  }

  return {
    districts: built,
    stations,
    stationLanterns,
    coinItems,
    heroHandle,
    laneDist,
    districtAt: (z) => built[districtIndexAt(z)],
  };
}

function stationPositions(stationPos, origin) {
  const out = {};
  for (const [id, p] of Object.entries(stationPos || {})) {
    out[id] = { x: p.x + origin.x, z: p.z + origin.z, r: p.r, walkTo: [p.walkTo[0] + origin.x, p.walkTo[1] + origin.z] };
  }
  return out;
}

// ---- 3. Dense seasonal planting across the whole map, mixing at the borders ----
function dressMap(H, districts, { laneDist, ponds, keepOut }) {
  const NAME = { cny: 0, qingming: 1, duanwu: 2, zhongqiu: 3 };
  const info = districts.map((d) => ({
    d,
    origin: d.origin,
    stamps: d.world.STAMP,
    placeBush: d.world.placeBush,
    placeStamped: d.world.placeStamped,
  }));

  const placed = [];
  const free = (x, z, m = 0) =>
    x > SPAN_X[0] + 3 && x < SPAN_X[1] - 3 && z > SPAN_Z[1] + 4 && z < SPAN_Z[0] - 4 &&
    ponds.every((f) => !f(x, z, 1.15)) &&
    laneDist(x, z) > 2.35 + m &&
    keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m) &&
    placed.every(([px, pz]) => Math.hypot(x - px, z - pz) > 1.55 + m);

  function plant(k, x, z, rnd, scale) {
    const it = info[k];
    const lx = x - it.origin.x, lz = z - it.origin.z;
    const clear = laneDist(x, z);
    const roll = rnd();
    if (roll < 0.22 && clear > 4.2) {
      const pool = rnd() < 0.56 ? it.stamps.treeA : it.stamps.treeB;
      it.placeStamped(pool, lx, lz, { cross: true, scale: 0.82 + rnd() * 0.3, sway: 0.6 + rnd() * 0.2, solid: 0.5 });
    } else if (roll < 0.42) {
      it.placeStamped(it.stamps.reed, lx, lz, { scale: 0.7 + rnd() * 0.3, sway: 0.7 });
    } else if (roll < 0.62) {
      it.placeStamped(it.stamps.rock, lx, lz, { cross: 'half', scale: 0.72 + rnd() * 0.28 });
    } else {
      it.placeBush(lx, lz, { scale: 0.72 + rnd() * 0.3, sway: 0.5 });
    }
    placed.push([x, z]);
  }

  let rnd = P2.rng(20260808);
  const STEP = 4.6;

  DISTRICTS.forEach((d, i) => {
    const north = i + 1 < DISTRICTS.length ? i + 1 : null;
    const south = i - 1 >= 0 ? i - 1 : null;
    for (let lz = 16; lz >= -42; lz -= STEP) {
      // the border bands share their planting with the neighbour on the other side
      const blendNorth = lz < -24 && north != null ? Math.min(0.4, (-24 - lz) / 16) : 0;
      const blendSouth = lz > 10 && south != null ? Math.min(0.4, (lz - 10) / 10) : 0;
      for (let lx = -40; lx <= 40; lx += STEP) {
        rnd = P2.rng(((Math.round(lx * 7) * 73856093) ^ (Math.round((lz + d.origin.z) * 11) * 19349663) ^ 9901) >>> 0);
        const x = lx + (rnd() - 0.5) * 3.2 + d.origin.x;
        const z = lz + (rnd() - 0.5) * 3.2 + d.origin.z;
        const lush = 0.5 + 0.25 * Math.sin(x * 0.13 + 0.7) * Math.cos(z * 0.14 + 1.2) + 0.18 * Math.sin(x * 0.21 - z * 0.16);
        if (lush < 0.24) continue;
        if (!free(x, z, 0.4)) continue;
        const r = rnd();
        let k = i;
        if (r < blendNorth) k = north;
        else if (r < blendNorth + blendSouth) k = south;
        plant(k, x, z, rnd, 1);
        const extra = rnd() < 0.45 ? 2 : 1;
        for (let e = 0; e < extra; e++) {
          const ex = x + (rnd() - 0.5) * 3.4, ez = z + (rnd() - 0.5) * 3.4;
          if (!free(ex, ez, 0.1)) continue;
          let ke = k;
          const r2 = rnd();
          if (r2 < blendNorth) ke = north;
          else if (r2 < blendNorth + blendSouth) ke = south;
          plant(ke, ex, ez, rnd, 0.85);
        }
      }
    }
  });

  // big soft cards along each district's southern approach: the macro-scale foreground
  for (const it of info) {
    rnd = P2.rng(5000 + NAME[it.d.id] * 31);
    for (const [lx, lz, s] of [[-11.5, 14.5, 1.7], [-3.5, 16.5, 1.45], [8.5, 15.5, 1.6], [16.0, 13.5, 1.4]]) {
      const x = lx + it.origin.x, z = lz + it.origin.z;
      if (ponds.some((f) => f(x, z, 1.2)) || laneDist(x, z) < 1.6) continue;
      it.placeStamped(rnd() < 0.6 ? it.stamps.treeA : it.stamps.treeB, lx, lz, { cross: true, scale: s, sway: 0.45 });
    }
  }
}

// ---- 4. Travel: which district the hero stands in, and how to hop between them --
export function districtAtZ(z) {
  return DISTRICTS[districtIndexAt(z)].id;
}
export function travelPoint(id) {
  const d = DISTRICTS.find((x) => x.id === id) || DISTRICTS[0];
  return { x: d.origin.x + HERO_LOCAL[0], z: d.origin.z + HERO_LOCAL[1] };
}
export { HERO_START };
