// cny-art.js — Handcrafted Chinese New Year silhouettes, layered collage prints,
// folded buildings, built ground, props, critters, and 3D paper hero Little Bao.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, platform, layeredCard, fanCard } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

// Derived Spring Festival Palette (palettes.md section 3):
// Muted pale limestone ground so cinnabar, gold, plum blossom & jade pieces carry the colour.
export const PAL = {
  ground: '#dfd4bc',
  washA: '#d1c3a5',
  washB: '#e4dac4',
  washWarm: '#dcc9a6',
  lane: '#f1e5ca',
  laneEdge: '#bfa783',
  plaza: '#e8dcc0',
  pond: '#4e9195',
  pondDeep: '#326c72',
  pondRim: '#cbbca0',
  foam: '#f5ebd4',

  red: '#c84130',
  redDeep: '#982c22',
  vermilion: '#dc5b36',
  gold: '#e0af42',
  goldBright: '#f2ca63',
  goldDark: '#ab7b24',
  plaster: '#efe0c0',
  plasterWarm: '#e6d1ab',
  roofJade: '#4b6b6c',
  roofSlate: '#3e575c',
  roofRed: '#b44834',
  wood: '#8a502e',
  woodDark: '#5d341c',
  bamboo: '#6b8e58',
  bambooBright: '#8aa86a',
  plumPink: '#e68896',
  plumDeep: '#c8586c',
  plumCream: '#f6e4dc',
  kumquatLeaf: '#527c4d',
  kumquatFruit: '#e88b28',
  stone: '#b8aa92',
  stoneDark: '#8b7d68',
  jade: '#5c937c',
  ink: '#3d2218',
  cream: '#f7eed8',
  glow: '#ffc85a',
};

// ---- Helpers -----------------------------------------------------------------
const smooth01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function plumFlower(g, x, y, r, col = PAL.plumPink, center = PAL.goldBright) {
  g.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    g.beginPath();
    g.arc(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.44, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = center;
  g.beginPath();
  g.arc(x, y, r * 0.28, 0, Math.PI * 2);
  g.fill();
}

function drawCloudScroll(g, cx, cy, w, h, col) {
  g.fillStyle = col;
  D.ell(g, cx, cy, w * 0.36, h * 0.46);
  D.ell(g, cx - w * 0.3, cy - h * 0.08, w * 0.24, h * 0.34);
  D.ell(g, cx + w * 0.3, cy - h * 0.08, w * 0.24, h * 0.34);
}

// ---- Tree & Plant Silhouettes + Layered Collage Prints -----------------------

// 1. Plum Blossom Tree (梅花树 — full cross)
export function plumTreePiece(r, variant = 0) {
  const h = 7.4 + (variant % 3) * 0.65;
  const w = h * (0.82 + (variant % 2) * 0.06);
  const rx = w / 2, ry = (h * 0.72) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 7 + (variant % 3), depth: 0.16, wobble: 0.05, stalk: { w: w * 0.22, base: 0 } }),
    r
  );
  const baseCol = [PAL.plumCream, '#f0d4cf', '#e8bcc2'][variant % 3];
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.26;
    P.gradient(P2.shade(baseCol, 0.08), P2.shade(baseCol, -0.14), 0.6);
    P.felt(0.9);
    // Gnarled dark plum trunk + branches reaching to the rim
    const tips = [];
    P.layer((g) => {
      const T = box.w * 0.14;
      const sx = cx + (pr() - 0.5) * T * 0.4, sy = cy0 + (box.y1 - cy0) * 0.24;
      P2.fillLimb(g, cx, box.y0 - 0.1, cx + 0.18, (box.y0 + sy) / 2, sx, sy, T, T * 0.52);
      for (let i = 0; i < 6; i++) {
        const t = i / 5 - 0.5;
        const a = t * 2.3 + (pr() - 0.5) * 0.25;
        const len = 0.72 + pr() * 0.15;
        const ex = sx + Math.sin(a) * (box.w * 0.46) * len;
        const ey = sy + Math.cos(a) * (box.y1 - sy) * 0.85 * len;
        const mx = sx + (ex - sx) * 0.35 + (pr() - 0.5) * 0.3;
        const my = sy + (ey - sy) * 0.65;
        P2.fillLimb(g, sx, sy, mx, my, ex, ey, T * 0.36, T * 0.11);
        tips.push([ex, ey]);
        const [tx, ty] = P2.limbPoint(sx, sy, mx, my, ex, ey, 0.58);
        const ta = a + (i % 2 ? 0.55 : -0.55);
        const tx2 = tx + Math.sin(ta) * box.w * 0.16, ty2 = ty + Math.cos(ta) * box.h * 0.12;
        P2.fillLimb(g, tx, ty, (tx + tx2) / 2, (ty + ty2) / 2, tx2, ty2, T * 0.18, T * 0.08);
        tips.push([tx2, ty2]);
      }
    }, PAL.woodDark, { lip: 0.7, depth: 0.9 });

    // Big bold layered plum blossoms (crimson-pink & soft rose) — 18–22 countable blooms!
    const blossoms = [...tips];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + pr() * 0.5;
      const rr = 0.25 + pr() * 0.55;
      blossoms.push([cx + Math.cos(a) * rx * rr, cy0 + (box.y1 - cy0) * 0.5 + Math.sin(a) * ry * rr * 0.82]);
    }
    P.layer((g) => {
      for (let i = 0; i < blossoms.length; i += 2) {
        const [bx, by] = blossoms[i];
        plumFlower(g, bx, by, box.w * (0.085 + pr() * 0.025), PAL.plumDeep, PAL.goldBright);
      }
    }, PAL.plumDeep, { lip: 0.9, depth: 0.85 });
    P.layer((g) => {
      for (let i = 1; i < blossoms.length; i += 2) {
        const [bx, by] = blossoms[i];
        plumFlower(g, bx, by, box.w * (0.082 + pr() * 0.024), PAL.plumPink, PAL.cream);
      }
    }, PAL.plumPink, { lip: 0.9, depth: 0.85 });
    // Little hanging red luck tags on the plum tree!
    P.layer((g) => {
      for (let k = 0; k < 3; k++) {
        const [bx, by] = tips[k * 3 % tips.length];
        g.fillStyle = PAL.red;
        D.rect(g, bx - 0.12, by - 0.58, 0.24, 0.44, 0.04);
        g.fillStyle = PAL.gold;
        D.rect(g, bx - 0.04, by - 0.72, 0.08, 0.16, 0.02);
      }
    }, PAL.red, { lip: 0.6, depth: 0.7 });
    P.innerShade(PAL.ink, { alpha: 0.24, blurPx: 10 });
  };
  return [pts, paint];
}

// 2. Lucky Kumquat Citrus Tree (金桔树 — full cross, lush green + bright golden oranges!)
export function kumquatTreePiece(r, variant = 0) {
  const h = 6.2 + (variant % 3) * 0.55;
  const w = h * 0.78;
  const rx = w / 2, ry = (h * 0.68) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 6 + (variant % 2), depth: 0.14, wobble: 0.04, stalk: { w: w * 0.28, base: 0 } }),
    r
  );
  const leafCol = variant % 2 ? PAL.kumquatLeaf : '#5b8656';
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.28;
    P.gradient(P2.shade(leafCol, 0.14), P2.shade(leafCol, -0.16), 0.6);
    P.felt(0.9);
    // Decorative red porcelain pot at the base!
    P.layer((g) => {
      D.poly(g, [[cx - box.w * 0.19, box.y0], [cx + box.w * 0.19, box.y0], [cx + box.w * 0.24, cy0 * 0.92], [cx - box.w * 0.24, cy0 * 0.92]]);
    }, PAL.red, { lip: 0.8, rim: 0.7, depth: 0.9 });
    P.draw((g) => {
      g.fillStyle = PAL.gold;
      D.rect(g, cx - box.w * 0.25, cy0 * 0.74, box.w * 0.5, box.h * 0.045, 0.04);
    });
    // Fat contrasting leaves
    P.layer((g) => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + pr() * 0.4;
        const rr = 0.2 + pr() * 0.68;
        const lx = cx + Math.cos(a) * rx * rr;
        const ly = cy0 + (box.y1 - cy0) * 0.5 + Math.sin(a) * ry * rr * 0.8;
        g.fillStyle = i % 2 ? P2.shade(leafCol, 0.2) : P2.shade(leafCol, -0.22);
        P2.fillLeaf(g, lx, ly, box.w * 0.18, a + 0.5, 0.36);
      }
    }, P2.shade(leafCol, 0.15), { lip: 0.8, depth: 0.8 });
    // Bright golden kumquat fruits (contrasting warm gold-orange!)
    P.layer((g) => {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + 0.2 + pr() * 0.35;
        const rr = 0.18 + pr() * 0.62;
        const fx = cx + Math.cos(a) * rx * rr * 0.88;
        const fy = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.75;
        g.fillStyle = i % 3 === 0 ? PAL.goldBright : PAL.kumquatFruit;
        D.ell(g, fx, fy, box.w * 0.068, box.w * 0.075);
      }
    }, PAL.kumquatFruit, { lip: 1.0, depth: 0.9 });
    P.innerShade(PAL.ink, { alpha: 0.24, blurPx: 8 });
  };
  return [pts, paint];
}

// 3. Bamboo Clump (竹子 — graceful leafy bamboo fan silhouette + culms with gold nodes!)
export function bambooPiece(r, variant = 0) {
  const h = 5.0 + (variant % 3) * 0.7;
  const w = 3.4 + (variant % 2) * 0.45;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy: h * 0.58, rx: w * 0.52, ry: h * 0.42, lobes: 7 + (variant % 2), depth: 0.16, wobble: 0.05, stalk: { w: w * 0.34, base: 0 } }),
    r
  );
  const col = variant % 2 ? PAL.bamboo : '#5a824e';
  const paint = (P) => {
    const { box, r: pr } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.5);
    P.felt(0.85);
    // Clustered bamboo culms rising from base with crisp cream-gold nodes
    P.layer((g) => {
      for (const [sx, sw, sh] of [[-0.36, 0.24, 0.84], [0, 0.26, 0.92], [0.36, 0.22, 0.8]]) {
        g.fillStyle = P2.shade(col, 0.18);
        D.rect(g, sx - sw / 2, box.y0, sw, box.h * sh, 0.05);
      }
    }, P2.shade(col, 0.18), { lip: 0.7, depth: 0.75 });
    P.draw((g) => {
      g.fillStyle = PAL.cream;
      for (const sx of [-0.36, 0, 0.36]) {
        for (let y = box.y0 + 0.65; y < box.y1 * 0.82; y += 0.82) {
          D.rect(g, sx - 0.14, y, 0.28, 0.065, 0.02);
        }
      }
    });
    // Graceful layered bamboo leaf sprays fanning out across the crown
    P.layer((g) => {
      for (let i = 0; i < 18; i++) {
        const lx = box.x0 + box.w * (0.14 + pr() * 0.72);
        const ly = box.y0 + box.h * (0.34 + pr() * 0.58);
        g.fillStyle = i % 3 === 0 ? PAL.bambooBright : i % 3 === 1 ? PAL.jade : P2.shade(col, -0.18);
        P2.fillLeaf(g, lx, ly, box.w * 0.3, (pr() - 0.5) * 1.6, 0.24);
      }
    }, PAL.bambooBright, { lip: 0.85, depth: 0.8 });
    P.innerShade(PAL.ink, { alpha: 0.25, blurPx: 8 });
  };
  return [pts, paint];
}

// 4. Layered Festive Planter / Blossom Bush (stamped materials for fast build!)
export function blossomBushSpec(r, variant = 0) {
  const w = 4.6 + (variant % 3) * 0.55;
  const backPts = P2.roughen(P2.shape.mound(r, { w, h: w * 0.44, lobes: 6, depth: 0.18 }), r);
  const frontPts = P2.roughen(P2.shape.mound(r, { w: w * 0.76, h: w * 0.32, lobes: 5, depth: 0.14 }), r);
  const paintBack = (P) => {
    P.gradient(PAL.jade, P2.shade(PAL.jade, -0.22), 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 10; i++) {
        const x = P.box.x0 + P.box.w * (0.12 + P.r() * 0.76);
        const y = P.box.y0 + P.box.h * (0.2 + P.r() * 0.65);
        g.fillStyle = P2.shade(PAL.jade, -0.18);
        P2.fillLeaf(g, x, y, P.box.w * 0.16, (P.r() - 0.5) * 1.6, 0.34);
      }
    }, P2.shade(PAL.jade, -0.18), { lip: 0.7, depth: 0.7 });
    P.innerShade(PAL.ink, { alpha: 0.28, blurPx: 8 });
  };
  const paintFront = (P) => {
    P.gradient(PAL.bambooBright, PAL.bamboo, 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 7; i++) {
        const x = P.box.x0 + P.box.w * (0.15 + (i / 6) * 0.7);
        const y = P.box.y0 + P.box.h * (0.35 + P.r() * 0.42);
        plumFlower(g, x, y, P.box.w * 0.085, i % 2 ? PAL.plumPink : PAL.goldBright, PAL.red);
      }
    }, PAL.plumPink, { lip: 0.9, depth: 0.8 });
    P.innerShade(PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return { w, backPts, frontPts, paintBack, paintFront };
}

export function blossomBushFromStamp(stamp) {
  const g = new THREE.Group();
  const back = makeCard(stamp.backPts, { materials: stamp.backMats });
  const front = makeCard(stamp.frontPts, { materials: stamp.frontMats });
  front.position.z = 0.38;
  g.add(back, front);
  return g;
}

// 5. Scholar Garden Rock (太湖石 — half cross)
export function scholarRockPiece(r, variant = 0) {
  const w = 3.4 + (variant % 3) * 0.6;
  const h = 2.6 + (variant % 2) * 0.7;
  const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 4, depth: 0.14 }), r);
  const col = variant % 2 ? PAL.stone : '#afa189';
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.55);
    P.felt(0.8);
    P.layer((g) => {
      D.poly(g, [[box.x0 + box.w * 0.54, box.y1], [box.x1 + 0.1, box.y0], [box.x0 + box.w * 0.42, box.y0]]);
    }, P2.shade(col, -0.22), { lip: 0.7, depth: 0.8 });
    // Moss cap + little plum petals resting on the rock
    P.layer((g) => {
      D.ell(g, box.x0 + box.w * 0.34, box.y0 + box.h * 0.78, box.w * 0.22, box.h * 0.14);
    }, PAL.bamboo, { lip: 0.7, depth: 0.6 });
    P.marks('dot', { color: PAL.ink, alpha: 0.25, size: 0.03, density: 0.45 });
    P.innerShade(PAL.ink, { alpha: 0.32, blurPx: 8 });
  };
  return [pts, paint];
}

// ---- Festive CNY Props & Architecture ----------------------------------------

// 6. Red Paper Lantern Pole (灯笼柱 — full cross, glowing!)
export function lanternPolePiece(r, variant = 0) {
  const h = 4.6 + (variant % 2) * 0.6;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.18, 0, 0.36, h * 0.82, 0.06);
    D.rect(g, -0.45, 0, 0.9, 0.36, 0.08);
    D.ell(g, 0, h * 0.8, 0.72, 0.62);
    D.rect(g, -0.32, h * 0.92, 0.64, 0.18, 0.05);
    D.rect(g, -0.26, h * 0.62, 0.52, 0.18, 0.05);
    D.rect(g, -0.14, h * 0.44, 0.28, 0.28, 0.04);
  }, { w: 1.8, h: h + 0.45, name: 'lanternPole' });
  const paint = (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) / 2;
    P.fill(PAL.woodDark);
    P.felt(0.7);
    // Stone base
    P.layer((g) => D.rect(g, cx - 0.46, box.y0, 0.92, 0.38, 0.06), PAL.stone, { lip: 0.7 });
    // Glowing red paper lantern body
    const ly = box.y0 + box.h * 0.78;
    P.layer((g) => D.ell(g, cx, ly, 0.68, 0.56), PAL.red, { lip: 1.0, rim: 0.8, depth: 0.9 });
    // Golden lantern ribs & caps
    P.draw((g) => {
      g.strokeStyle = PAL.goldBright;
      g.lineWidth = 0.06;
      for (const rx of [0.22, 0.46]) {
        g.beginPath(); g.ellipse(cx, ly, rx, 0.52, 0, 0, Math.PI * 2); g.stroke();
      }
      g.fillStyle = PAL.gold;
      D.rect(g, cx - 0.32, ly + 0.46, 0.64, 0.16, 0.04);
      D.rect(g, cx - 0.24, ly - 0.6, 0.48, 0.15, 0.04);
      g.fillStyle = PAL.vermilion;
      D.rect(g, cx - 0.09, ly - 0.95, 0.18, 0.36, 0.04);
    });
    // Warm glow inside the lantern!
    P.glow((g) => {
      g.fillStyle = '#ffffff';
      D.ell(g, cx, ly, 0.52, 0.42);
    });
    P.innerShade(PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return [pts, paint];
}

// 7. Grand Paifang Red Archway (牌坊 — custom card with REAL walk-through hole & hanging lanterns!)
export function paifangGate({ paper, seed = 41, print = {} } = {}) {
  const g = new THREE.Group();
  const base = { paper, thickness: 0.11, edgeWidth: 0.07, back: 'mirror', pxPerUnit: print.pxPerUnit ?? 48, effects: print.effects ?? 1 };
  // Chunky arched Chinese gate outline with upturned roof eaves
  const pts = [
    [-4.2, 0], [-2.5, 0], [-2.5, 4.3], [2.5, 4.3], [2.5, 0], [4.2, 0],
    [4.2, 4.6], [4.9, 5.1], [4.6, 5.7], [3.2, 5.8], [3.6, 6.4],
    [2.1, 7.0], [0, 7.5], [-2.1, 7.0], [-3.6, 6.4], [-3.2, 5.8],
    [-4.6, 5.7], [-4.9, 5.1], [-4.2, 4.6],
  ];
  const paint = (P) => {
    const { box } = P;
    P.gradient(PAL.red, PAL.redDeep, 0.55);
    P.felt(0.9);
    // Stone pillar bases
    P.layer((gg) => {
      D.rect(gg, -4.15, 0, 1.6, 0.75, 0.08);
      D.rect(gg, 2.55, 0, 1.6, 0.75, 0.08);
    }, PAL.stone, { lip: 0.8 });
    // Spring couplets (red banners with gold ink dashes) on both pillars!
    P.layer((gg) => {
      D.rect(gg, -3.72, 1.05, 0.74, 3.05, 0.06);
      D.rect(gg, 2.98, 1.05, 0.74, 3.05, 0.06);
    }, PAL.vermilion, { lip: 0.8, rim: 0.7 });
    P.draw((gg) => {
      gg.fillStyle = PAL.goldBright;
      for (const px of [-3.35, 3.35]) {
        for (let k = 0; k < 5; k++) {
          D.rect(gg, px - 0.18, 1.35 + k * 0.52, 0.36, 0.24, 0.04);
        }
      }
    });
    // Jade-slate tiled upturned eaves!
    P.layer((gg) => {
      D.poly(gg, [[-4.85, 5.05], [4.85, 5.05], [3.5, 6.35], [0, 7.45], [-3.5, 6.35]]);
    }, PAL.roofJade, { lip: 0.9, rim: 0.8, depth: 1.0 });
    P2.scallopTiles(P, { x0: -4.8, x1: 4.8, y0: 5.1, y1: 7.3 }, { color: PAL.roofJade, rows: 4 });
    // Gold imperial plaque in centre with diamond upside-down Fu panel
    P.layer((gg) => D.rect(gg, -2.0, 4.4, 4.0, 1.15, 0.1), PAL.gold, { lip: 0.9, rim: 0.8 });
    P.layer((gg) => D.rect(gg, -1.78, 4.55, 3.56, 0.84, 0.08), PAL.redDeep, { lip: 0.6 });
    // Golden cloud scrolls & centre Fu diamond
    P.draw((gg) => {
      drawCloudScroll(gg, -1.15, 4.96, 0.85, 0.42, PAL.goldBright);
      drawCloudScroll(gg, 1.15, 4.96, 0.85, 0.42, PAL.goldBright);
      gg.save();
      gg.translate(0, 4.96);
      gg.rotate(Math.PI / 4);
      gg.fillStyle = PAL.goldBright;
      gg.fillRect(-0.32, -0.32, 0.64, 0.64);
      gg.fillStyle = PAL.red;
      gg.fillRect(-0.24, -0.24, 0.48, 0.48);
      gg.restore();
    });
    // Hanging red lanterns under the arch corners (glow!)
    P.layer((gg) => {
      D.ell(gg, -2.05, 3.9, 0.42, 0.38);
      D.ell(gg, 2.05, 3.9, 0.42, 0.38);
    }, PAL.vermilion, { lip: 0.9 });
    P.glow((gg) => {
      gg.fillStyle = '#ffffff';
      D.ell(gg, -2.05, 3.9, 0.32, 0.28);
      D.ell(gg, 2.05, 3.9, 0.32, 0.28);
      D.rect(gg, -0.26, 4.72, 0.52, 0.48, 0.06);
    });
    P.innerShade(PAL.ink, { alpha: 0.24, blurPx: 10 });
  };
  const main = makeCard(pts, { ...base, seed, paint, folds: ['bottom'] });
  g.add(main);

  // Two chunky side buttresses behind the pillars (gives true 3D depth without blocking the walkthrough!)
  const buttressPts = [[0, 0], [1.6, 0], [1.3, 1.8], [0.7, 3.6], [0, 4.2]];
  const bPaint = (P) => {
    P.gradient(PAL.redDeep, PAL.woodDark, 0.5);
    P.felt(0.7);
    P.layer((gg) => D.rect(gg, 0, 0, 1.55, 0.72, 0.06), PAL.stone, { lip: 0.7 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 6 });
  };
  const struts = [];
  for (const sx of [-3.35, 3.35]) {
    const pv = new THREE.Group();
    pv.position.set(sx, 0, -0.1);
    const m = makeCard(buttressPts, { ...base, seed: seed + (sx > 0 ? 7 : 13), paint: bPaint, folds: ['bottom', 'left'] });
    pv.add(m);
    g.add(pv);
    struts.push(pv);
  }
  g.userData.follow = (p) => {
    const e = smooth01(0.15, 0.85, p);
    for (const s of struts) s.rotation.y = (Math.PI / 2) * e;
  };
  g.userData.follow(1);
  return g;
}

// 8. Courtyard Dumpling House & Lantern Shop (boxFold with Chinese lattice windows, tile roofs & steamer chimney)
export function cnyCourtyardHouse({ w = 5.4, d = 4.2, wallH = 3.5, roofH = 2.5, roofCol = PAL.roofJade, signCol = PAL.red, chimney = true, paper, seed = 71, print = {} } = {}) {
  const paintFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.plaster, 0.07), P2.shade(PAL.plasterWarm, -0.1), 0.55);
    P.felt(0.95);
    // Grey-stone base plinth
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.18, 0.02), PAL.stone, { lip: 0.8, rim: 0.6 });
    // Red timber columns at corners & top lintel beam
    P.layer((g) => {
      D.rect(g, box.x0, box.y0, box.w * 0.09, box.h, 0.03);
      D.rect(g, box.x1 - box.w * 0.09, box.y0, box.w * 0.09, box.h, 0.03);
      D.rect(g, box.x0, box.y1 - box.h * 0.16, box.w, box.h * 0.16, 0.03);
    }, PAL.red, { lip: 0.8, depth: 0.85 });
    // Centre red double door with golden knockers & Fu diamond!
    const dw = box.w * 0.24, dh = box.h * 0.58;
    P.layer((g) => D.rect(g, -dw / 2, box.y0, dw, dh, 0.05), PAL.redDeep, { lip: 0.85, rim: 0.8 });
    P.draw((g) => {
      g.strokeStyle = PAL.gold; g.lineWidth = 0.05;
      g.beginPath(); g.moveTo(0, box.y0); g.lineTo(0, box.y0 + dh); g.stroke();
      g.fillStyle = PAL.goldBright;
      D.ell(g, -dw * 0.18, box.y0 + dh * 0.45, 0.08, 0.08);
      D.ell(g, dw * 0.18, box.y0 + dh * 0.45, 0.08, 0.08);
      // Little gold diamond Fu sticker on door
      g.save(); g.translate(0, box.y0 + dh * 0.72); g.rotate(Math.PI / 4);
      g.fillStyle = PAL.goldBright; g.fillRect(-0.18, -0.18, 0.36, 0.36);
      g.fillStyle = PAL.red; g.fillRect(-0.13, -0.13, 0.26, 0.26);
      g.restore();
    });
    // Round Moon-Lattice Windows glowing warm amber on left & right!
    const winXs = [-box.w * 0.3, box.w * 0.3], wy = box.y0 + box.h * 0.48, wr = Math.min(box.w * 0.12, box.h * 0.19);
    P.layer((g) => {
      for (const wx of winXs) D.ell(g, wx, wy, wr * 1.15, wr * 1.15);
    }, PAL.woodDark, { lip: 0.8 });
    P.draw((g) => {
      for (const wx of winXs) {
        g.fillStyle = PAL.glow;
        D.ell(g, wx, wy, wr * 0.94, wr * 0.94);
        g.strokeStyle = PAL.woodDark; g.lineWidth = 0.06;
        g.beginPath();
        g.moveTo(wx - wr, wy); g.lineTo(wx + wr, wy);
        g.moveTo(wx, wy - wr); g.lineTo(wx, wy + wr);
        g.stroke();
      }
      // Festive shop plaque under eave
      g.fillStyle = signCol;
      D.rect(g, -box.w * 0.22, box.y1 - box.h * 0.26, box.w * 0.44, box.h * 0.15, 0.05);
      g.strokeStyle = PAL.goldBright; g.lineWidth = 0.05;
      g.strokeRect(-box.w * 0.2, box.y1 - box.h * 0.24, box.w * 0.4, box.h * 0.11);
    });
    // Hanging twin red paper lanterns under eave
    P.layer((g) => {
      D.ell(g, -box.w * 0.19, box.y1 - box.h * 0.26, 0.25, 0.22);
      D.ell(g, box.w * 0.19, box.y1 - box.h * 0.26, 0.25, 0.22);
    }, PAL.vermilion, { lip: 0.8 });
    P.glow((g) => {
      g.fillStyle = '#ffffff';
      for (const wx of winXs) D.ell(g, wx, wy, wr * 0.85, wr * 0.85);
      D.ell(g, -box.w * 0.19, box.y1 - box.h * 0.26, 0.18, 0.16);
      D.ell(g, box.w * 0.19, box.y1 - box.h * 0.26, 0.18, 0.16);
    });
    P.innerShade(PAL.ink, { alpha: 0.22, blurPx: 10 });
  };

  const paintGable = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.plaster, 0.04), P2.shade(PAL.plasterWarm, -0.14), 0.5);
    P.felt(0.9);
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.14, 0.02), PAL.stone, { lip: 0.7 });
    const cx = (box.x0 + box.x1) / 2, wy = box.y0 + wallH * 0.54;
    P.layer((g) => D.rect(g, cx - 0.55, wy - 0.48, 1.1, 0.96, 0.08), PAL.woodDark, { lip: 0.7 });
    P.draw((g) => {
      g.fillStyle = PAL.glow;
      D.rect(g, cx - 0.44, wy - 0.36, 0.88, 0.72, 0.04);
      g.strokeStyle = PAL.woodDark; g.lineWidth = 0.06;
      g.beginPath();
      g.moveTo(cx, wy - 0.36); g.lineTo(cx, wy + 0.36);
      g.moveTo(cx - 0.44, wy); g.lineTo(cx + 0.44, wy);
      g.stroke();
    });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.rect(g, cx - 0.4, wy - 0.32, 0.8, 0.64, 0.04); });
    P.innerShade(PAL.ink, { alpha: 0.25, blurPx: 9 });
  };

  const paintRoof = (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.12), P2.shade(roofCol, -0.14), 0.5);
    P.felt(0.9);
    P2.scallopTiles(P, box, { color: roofCol, rows: 6 });
    // Golden ridge trim along roof edge
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.13, 0.02), PAL.gold, { lip: 0.9 });
    P.innerShade(PAL.ink, { alpha: 0.22, blurPx: 8 });
  };

  const g = boxFold({
    w, d, wallH, roofH, overhang: 0.38, paper, seed, print,
    paints: { front: paintFront, gable: paintGable, roof: paintRoof },
  });

  if (chimney) {
    const cw = w * 0.13, chH = roofH * 0.65;
    const ch = makeCard(P2.shape.rect(cw, chH), {
      paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 17,
      folds: ['bottom'], pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
      paint: (P) => {
        P.gradient(PAL.stone, PAL.stoneDark, 0.5);
        P.marks('brick', { color: PAL.ink, alpha: 0.42, size: 0.13 });
        P.layer((gg) => D.rect(gg, P.box.x0 - 0.05, P.box.y1 - 0.25, P.box.w + 0.1, 0.26, 0.03), PAL.roofJade, { lip: 0.7 });
      },
    });
    ch.position.set(-w * 0.24, -roofH * 0.15, 0);
    g.userData.ridge.add(ch);
    g.userData.chimneyTop = { object: ch, offset: [0, chH * 1.05, 0] };
  }
  return g;
}

// 9. Octagonal Red Tea Pavilion (八角亭 — prismFold with pyramid tile roof & gold finial!)
export function teaPavilion({ r = 2.6, h = 3.1, roofH = 2.6, paper, seed = 88, print = {} } = {}) {
  const fp = P2.shape.ngon(8, r);
  const paintWall = (i) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.red, i % 2 ? 0.05 : -0.06), PAL.redDeep, 0.55);
    P.felt(0.85);
    // Warm glowing lattice screen panels between red pillars
    P.layer((g) => D.rect(g, box.x0 + box.w * 0.16, box.y0 + box.h * 0.26, box.w * 0.68, box.h * 0.56, 0.06), PAL.glow, { lip: 0.7 });
    P.draw((g) => {
      g.strokeStyle = PAL.redDeep; g.lineWidth = 0.08;
      const x0 = box.x0 + box.w * 0.18, w = box.w * 0.64, y0 = box.y0 + box.h * 0.28, hh = box.h * 0.52;
      g.strokeRect(x0, y0, w, hh);
      g.beginPath();
      g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + hh);
      g.moveTo(x0, y0 + hh / 2); g.lineTo(x0 + w, y0 + hh / 2);
      g.stroke();
      // Gold balustrade below
      g.fillStyle = PAL.gold;
      D.rect(g, box.x0, box.y0 + box.h * 0.18, box.w, box.h * 0.08, 0.02);
    });
    P.glow((g) => {
      g.fillStyle = '#ffffff';
      D.rect(g, box.x0 + box.w * 0.2, box.y0 + box.h * 0.3, box.w * 0.6, box.h * 0.48, 0.04);
    });
    P.innerShade(PAL.ink, { alpha: 0.25, blurPx: 8 });
  };
  const paintRoof = (P) => {
    P.gradient(P2.shade(PAL.roofRed, 0.12), PAL.redDeep, 0.5);
    P.felt(0.85);
    P2.scallopTiles(P, P.box, { color: PAL.roofRed, rows: 5 });
    P.layer((g) => D.rect(g, P.box.x0 - 0.1, P.box.y0, P.box.w + 0.2, P.box.h * 0.11, 0.02), PAL.gold, { lip: 0.85 });
    P.innerShade(PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return prismFold(fp, {
    h, roof: 'pyramid', roofH, center: true, paper, seed, print,
    paints: { wall: [paintWall(0), paintWall(1)], roof: paintRoof },
  });
}

// 10. Walkable Arched Red Timber Bridge over the Koi Pond (built ground!)
export function cnyBridge({ span = 10.5, width = 3.2, paper, seed = 95, print = {} } = {}) {
  const g = new THREE.Group();
  const hs = span / 2, hw = width / 2, D2R = Math.PI / 180;
  const A1 = 24 * D2R, A2 = 7 * D2R, rampShare = 0.54, railH = 1.15, lean = 16, arch = 0.62, thickness = 0.08;
  const L1 = rampShare * hs / Math.cos(A1), z1 = hs - L1 * Math.cos(A1), h1 = L1 * Math.sin(A1), L2 = z1 / Math.cos(A2) + thickness;
  const deckH = (u) => { u = Math.abs(u); return u >= hs ? 0 : u >= z1 ? (hs - u) * Math.tan(A1) : h1 + (z1 - u) * Math.tan(A2); };
  const base = { paper, thickness, edgeWidth: 0.06, pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1 };

  const deckPaint = (n) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.wood, 0.12), P2.shade(PAL.wood, -0.14), 0.5);
    P.felt(0.8);
    P.layer((gg) => {
      for (let i = 0; i < n; i++) {
        gg.fillStyle = i % 2 ? P2.shade(PAL.wood, 0.08) : P2.shade(PAL.wood, -0.06);
        const f0 = i / n, f1 = (i + 1) / n;
        gg.fillRect(box.x0 - 0.5, box.y0 + box.h * f0 + 0.04, box.w + 1, box.h * (f1 - f0) - 0.08);
      }
    }, PAL.wood, { lip: 0.7, depth: 0.75 });
    P.marks('dot', { color: PAL.woodDark, alpha: 0.35, size: 0.03, density: 0.4 });
  };

  const ramps = [];
  for (const s of [1, -1]) {
    const F = new THREE.Group();
    F.position.set(0, 0.012, s * hs);
    F.rotation.y = s > 0 ? 0 : Math.PI;
    const rp = new THREE.Group(); F.add(rp);
    rp.add(makeCard(P2.shape.rect(width, L1), { ...base, seed: seed + (s > 0 ? 1 : 2), paint: deckPaint(Math.max(4, Math.round(L1 / 0.55))), folds: ['bottom', 'top'], back: 'kraft' }));
    const cp = new THREE.Group(); cp.position.set(0, L1, thickness * 0.6); rp.add(cp);
    cp.add(makeCard(P2.shape.rect(width, L2), { ...base, seed: seed + (s > 0 ? 3 : 4), paint: deckPaint(Math.max(3, Math.round(L2 / 0.55))), folds: ['bottom'], back: 'kraft' }));
    g.add(F); ramps.push({ rp, cp });
  }

  const sideOutline = (top) => {
    const ext = hs * 1.05;
    const pts = [[-ext, 0], [-hs * arch, 0]];
    const aw = hs * arch, ah = Math.max(0.1, deckH(0) * 0.74);
    for (let i = 1; i < 16; i++) {
      const a = Math.PI - (Math.PI * i) / 16;
      pts.push([Math.cos(a) * aw, Math.sin(a) * ah]);
    }
    pts.push([aw, 0], [ext, 0]);
    for (let i = 0; i <= 24; i++) {
      const x = ext - (2 * ext * i) / 24;
      pts.push([x, deckH(x) + top * (Math.abs(x) > hs ? 0.85 : 1)]);
    }
    return pts;
  };

  const paintSide = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.stone, 0.1), PAL.stoneDark, 0.5);
    P.felt(0.8);
    P.marks('brick', { color: PAL.ink, alpha: 0.35, size: 0.08 });
    // Festive red painted rail parapet above deck line with golden balusters!
    P.layer((gg) => {
      gg.beginPath();
      for (let i = 0; i <= 32; i++) {
        const x = box.x0 + (box.w * i) / 32;
        (i ? gg.lineTo : gg.moveTo).call(gg, x, deckH(x) + 0.06);
      }
      gg.lineTo(box.x1 + 1, box.y1 + 1);
      gg.lineTo(box.x0 - 1, box.y1 + 1);
      gg.closePath();
      gg.fill();
    }, PAL.red, { lip: 0.9, rim: 0.85, depth: 0.9 });
    P.draw((gg) => {
      gg.fillStyle = PAL.gold;
      for (let x = -hs * 0.9; x <= hs * 0.9; x += 1.05) {
        const y = deckH(x);
        D.rect(gg, x - 0.12, y + 0.16, 0.24, railH * 0.72, 0.03);
      }
    });
    P.innerShade(PAL.ink, { alpha: 0.25, blurPx: 8 });
  };

  const sideCards = [];
  for (const sg of [1, -1]) {
    const F = new THREE.Group();
    F.position.set(sg * (hw + 0.12), 0, 0);
    F.rotation.y = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
    const pv = new THREE.Group(); F.add(pv);
    const card = makeCard(sideOutline(railH), { ...base, seed: seed + (sg > 0 ? 11 : 17), paint: paintSide, back: 'mirror', folds: ['bottom'] });
    pv.add(card);
    // Decorative red newel posts with gold caps at bridge ends
    for (const ex of [-hs * 1.02, hs * 1.02]) {
      const post = makeCard(P2.shape.rect(0.48, railH * 1.3), {
        ...base, seed: seed + 31, folds: ['bottom'],
        paint: (P) => {
          P.fill(PAL.red); P.felt(0.7);
          P.layer((gg) => D.ell(gg, 0, P.box.y1 - 0.18, 0.22, 0.22), PAL.goldBright, { lip: 0.8 });
        },
      });
      const pg = new THREE.Group();
      pg.position.set(ex, 0, -0.22);
      pg.rotation.y = ex > 0 ? Math.PI / 2 : -Math.PI / 2;
      pg.add(post);
      pv.add(pg);
    }
    g.add(F); sideCards.push(pv);
  }

  g.userData.follow = (p) => {
    const kr = smooth01(0, 0.6, p), ks = smooth01(0.35, 1, p);
    for (const { rp, cp } of ramps) { rp.rotation.x = -Math.PI / 2 + A1 * kr; cp.rotation.x = -(A1 - A2) * kr; }
    for (const pv of sideCards) pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01 - lean * D2R) * ks;
  };
  g.userData.follow(1);
  g.userData.walk = {
    heightAt: (x, z) => (Math.abs(x) <= hw - 0.12 && Math.abs(z) <= hs + 0.16 ? deckH(z) + thickness : null),
    halfSpan: hs, halfWidth: hw, deckH,
  };
  return g;
}

// 11. Festival Drum & Lion Stage (open timber platform on red posts — walkable!)
export function drumStage({ w = 6.2, d = 4.4, h = 0.65, paper, seed = 111, print = {} } = {}) {
  const posts = (W, H) => P2.fromDrawing((gg) => {
    D.rect(gg, -W / 2, H - 0.22, W, 0.22);
    const n = Math.round(W / 1.1);
    for (let i = 0; i <= n; i++) D.rect(gg, -W / 2 + (n ? (i * (W - 0.26)) / n : 0), 0, 0.26, H);
  }, { w: W + 0.1, h: H + 0.08, name: 'stagePosts' });

  const facePaint = (P) => {
    P.gradient(PAL.red, PAL.redDeep, 0.5);
    P.felt(0.75);
    P.layer((gg) => D.rect(gg, P.box.x0, P.box.y1 - 0.16, P.box.w, 0.16, 0.02), PAL.gold, { lip: 0.8 });
  };
  const deckPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.wood, 0.14), PAL.wood, 0.5);
    P.felt(0.8);
    // Warm timber planks + decorative festive red-and-gold stage rug in centre!
    P.layer((gg) => {
      for (let i = 0; i < 8; i++) {
        gg.fillStyle = i % 2 ? P2.shade(PAL.wood, 0.08) : P2.shade(PAL.wood, -0.05);
        gg.fillRect(box.x0 + (box.w * i) / 8 + 0.04, box.y0, box.w / 8 - 0.08, box.h);
      }
    }, PAL.wood, { lip: 0.5, depth: 0.5 });
    P.layer((gg) => D.rect(gg, box.x0 + box.w * 0.14, box.y0 + box.h * 0.14, box.w * 0.72, box.h * 0.72, 0.14), PAL.red, { lip: 0.8, rim: 0.7 });
    P.draw((gg) => {
      gg.strokeStyle = PAL.goldBright; gg.lineWidth = 0.09;
      gg.strokeRect(box.x0 + box.w * 0.2, box.y0 + box.h * 0.2, box.w * 0.6, box.h * 0.6);
      // Central golden medallion
      gg.fillStyle = PAL.gold;
      D.ell(gg, 0, box.y0 + box.h * 0.5, 0.65, 0.65);
    });
  };
  return platform({
    w, d, h, paper, seed, print,
    facePts: posts(w, h),
    supportPts: posts(w * 0.9, h).map(([px, py]) => [px, py - h]),
    paints: { face: facePaint, deck: deckPaint, support: facePaint },
  });
}

// ---- Specialty Station & Village Props (all chunky cut cardstock!) -----------

// 12. Big Red Festival Drum on Timber Stand (大鼓)
export function festivalDrumPiece() {
  return P2.drawnPiece((g, ink) => {
    // Timber stand
    g.fillStyle = ink(PAL.woodDark);
    D.poly(g, [[-0.95, 0], [-0.62, 0], [-0.32, 0.95], [-0.58, 0.95]]);
    D.poly(g, [[0.95, 0], [0.62, 0], [0.32, 0.95], [0.58, 0.95]]);
    D.rect(g, -0.78, 0.35, 1.56, 0.24, 0.05);
    // Big round red drum body
    g.fillStyle = ink(PAL.red);
    D.ell(g, 0, 1.55, 1.05, 0.98);
    // Cream parchment drumhead
    g.fillStyle = ink(PAL.cream);
    D.ell(g, 0, 1.55, 0.78, 0.74);
    // Gold studs & spiral emblem on drumhead
    g.fillStyle = ink(PAL.gold, 'print');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      D.ell(g, Math.cos(a) * 0.88, 1.55 + Math.sin(a) * 0.84, 0.07, 0.07);
    }
    g.fillStyle = ink(PAL.red, 'print');
    D.ell(g, 0, 1.55, 0.32, 0.32);
    g.fillStyle = ink(PAL.goldBright, 'print');
    D.ell(g, 0, 1.55, 0.16, 0.16);
  }, { w: 2.3, h: 2.7, name: 'festivalDrum' });
}

// 13. Dancing Paper Lion Head Prop (醒狮)
export function lionHeadPiece() {
  return P2.drawnPiece((g, ink) => {
    // Draped red silk cape base
    g.fillStyle = ink(PAL.red);
    D.poly(g, [[-1.05, 0], [1.05, 0], [0.85, 1.15], [-0.85, 1.15]]);
    // Gold trim & scales
    g.fillStyle = ink(PAL.gold);
    D.rect(g, -1.0, 0.08, 2.0, 0.24, 0.05);
    // Chunky expressive Lion Head
    g.fillStyle = ink(PAL.vermilion);
    D.ell(g, 0, 1.55, 0.92, 0.8);
    // Fluffy cream pom-pom mane & ears
    g.fillStyle = ink(PAL.cream);
    D.ell(g, -0.78, 2.08, 0.28, 0.28);
    D.ell(g, 0.78, 2.08, 0.28, 0.28);
    D.ell(g, 0, 2.28, 0.34, 0.24);
    D.ell(g, -0.58, 1.12, 0.3, 0.22);
    D.ell(g, 0.58, 1.12, 0.3, 0.22);
    // Gold forehead mirror & cheerful big eyes!
    g.fillStyle = ink(PAL.goldBright);
    D.ell(g, 0, 1.92, 0.24, 0.22);
    g.fillStyle = ink(PAL.cream, 'print');
    D.ell(g, -0.36, 1.66, 0.22, 0.2);
    D.ell(g, 0.36, 1.66, 0.22, 0.2);
    g.fillStyle = ink(PAL.ink, 'print');
    D.ell(g, -0.34, 1.66, 0.11, 0.11);
    D.ell(g, 0.34, 1.66, 0.11, 0.11);
    // Big green nose & smiling jaw
    g.fillStyle = ink(PAL.jade);
    D.ell(g, 0, 1.38, 0.26, 0.18);
  }, { w: 2.3, h: 2.7, name: 'lionHead' });
}

// 14. Bamboo Dumpling Steamer Cart (蒸笼小车)
export function dumplingCartPiece() {
  return P2.drawnPiece((g, ink) => {
    // Timber cart body & wheels
    g.fillStyle = ink(PAL.wood);
    D.rect(g, -1.05, 0.38, 2.1, 0.85, 0.08);
    g.fillStyle = ink(PAL.woodDark);
    D.ell(g, -0.62, 0.36, 0.36, 0.36);
    D.ell(g, 0.62, 0.36, 0.36, 0.36);
    g.fillStyle = ink(PAL.gold, 'print');
    D.ell(g, -0.62, 0.36, 0.14, 0.14);
    D.ell(g, 0.62, 0.36, 0.14, 0.14);
    // Festive red apron sign on cart
    g.fillStyle = ink(PAL.red);
    D.rect(g, -0.7, 0.52, 1.4, 0.55, 0.06);
    g.fillStyle = ink(PAL.goldBright, 'print');
    D.ell(g, 0, 0.8, 0.22, 0.16);
    // Stacked woven bamboo steamer baskets!
    g.fillStyle = ink('#d8b068');
    D.rect(g, -0.78, 1.2, 0.92, 0.62, 0.06);
    D.rect(g, -0.72, 1.78, 0.82, 0.32, 0.12);
    g.fillStyle = ink('#c89c52');
    D.rect(g, 0.18, 1.2, 0.78, 0.44, 0.06);
    // Plump cream dumplings peeking out!
    g.fillStyle = ink(PAL.cream);
    D.ell(g, 0.42, 1.7, 0.22, 0.16);
    D.ell(g, 0.74, 1.7, 0.22, 0.16);
  }, { w: 2.4, h: 2.3, name: 'dumplingCart' });
}

// 15. Red Firecracker Rack (鞭炮架 — all strings connected cleanly to the frame!)
export function firecrackerRackPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(PAL.woodDark);
    D.rect(g, -0.78, 0, 0.24, 2.25, 0.04);
    D.rect(g, 0.54, 0, 0.24, 2.25, 0.04);
    D.rect(g, -0.92, 2.04, 1.84, 0.26, 0.06);
    D.rect(g, -0.78, 0, 1.56, 0.16, 0.04); // timber base connects both legs cleanly
    // Hanging braided firecracker strings connected to top beam
    for (const sx of [-0.28, 0.28]) {
      g.fillStyle = ink(PAL.gold);
      D.rect(g, sx - 0.12, 0.32, 0.24, 1.8, 0.05); // braided cord spine connects every cracker!
      D.rect(g, sx - 0.18, 1.72, 0.36, 0.36, 0.05);
      g.fillStyle = ink(PAL.red);
      for (let k = 0; k < 5; k++) {
        D.rect(g, sx - 0.28, 0.34 + k * 0.28, 0.56, 0.22, 0.05);
      }
      g.fillStyle = ink(PAL.goldBright, 'print');
      for (let k = 0; k < 5; k++) {
        D.rect(g, sx - 0.09, 0.39 + k * 0.28, 0.18, 0.12, 0.02);
      }
    }
  }, { w: 2.2, h: 2.5, name: 'firecrackerRack' });
}

// 16. Calligraphy & Red Envelope Stall Table (春联红包摊)
export function calligraphyTablePiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(PAL.wood);
    D.rect(g, -1.15, 0, 0.24, 1.05, 0.04);
    D.rect(g, 0.91, 0, 0.24, 1.05, 0.04);
    D.rect(g, -1.32, 0.92, 2.64, 0.3, 0.06);
    // Hanging red tablecloth with gold diamond
    g.fillStyle = ink(PAL.red);
    D.rect(g, -0.95, 0.25, 1.9, 0.7, 0.06);
    g.fillStyle = ink(PAL.goldBright);
    D.poly(g, [[0, 0.85], [0.3, 0.6], [0, 0.35], [-0.3, 0.6]]);
    // Stack of red envelopes + gold brush stand on table
    g.fillStyle = ink(PAL.vermilion);
    D.rect(g, -0.95, 1.2, 0.62, 0.44, 0.05);
    g.fillStyle = ink(PAL.gold);
    D.rect(g, -0.85, 1.38, 0.42, 0.12, 0.03);
    g.fillStyle = ink(PAL.cream);
    D.rect(g, -0.1, 1.2, 1.05, 0.26, 0.04);
    g.fillStyle = ink(PAL.ink);
    D.rect(g, 0.55, 1.38, 0.22, 0.52, 0.04);
  }, { w: 2.8, h: 2.1, name: 'calligraphyTable' });
}

// 17. Courtyard Screen Wall / Corner Wall (照壁 — quarter cross!)
export function screenWallPiece() {
  const pts = [[-2.4, 0], [2.4, 0], [2.4, 2.5], [2.75, 2.75], [2.35, 3.15], [-2.35, 3.15], [-2.75, 2.75], [-2.4, 2.5]];
  const paint = (P) => {
    const { box } = P;
    P.gradient(PAL.plaster, PAL.plasterWarm, 0.5);
    P.felt(0.9);
    P.layer((g) => D.rect(g, box.x0, box.y0, box.w, 0.55, 0.02), PAL.stone, { lip: 0.7 });
    // Red decorative border frame & centre auspicious diamond
    P.layer((g) => D.rect(g, -1.7, 0.85, 3.4, 1.35, 0.1), PAL.red, { lip: 0.8, rim: 0.7 });
    P.layer((g) => D.rect(g, -1.5, 1.02, 3.0, 1.02, 0.06), PAL.plaster, { lip: 0.6 });
    P.draw((g) => {
      g.fillStyle = PAL.gold;
      D.poly(g, [[0, 1.92], [0.5, 1.52], [0, 1.12], [-0.5, 1.52]]);
      g.fillStyle = PAL.red;
      D.poly(g, [[0, 1.78], [0.36, 1.52], [0, 1.26], [-0.36, 1.52]]);
      drawCloudScroll(g, -0.95, 1.52, 0.65, 0.35, PAL.jade);
      drawCloudScroll(g, 0.95, 1.52, 0.65, 0.35, PAL.jade);
    });
    // Jade tiled roof coping
    P.layer((g) => D.poly(g, [[-2.72, 2.5], [2.72, 2.5], [2.35, 3.15], [-2.35, 3.15]]), PAL.roofJade, { lip: 0.9, rim: 0.8 });
    P2.scallopTiles(P, { x0: -2.7, x1: 2.7, y0: 2.5, y1: 3.15 }, { color: PAL.roofJade, rows: 2 });
    P.innerShade(PAL.ink, { alpha: 0.25, blurPx: 8 });
  };
  return [pts, paint];
}

// 18. Cute Zodiac Critters (White Jade Rabbit, Lucky Golden Puppy, Origami Lotus Boat)
export function jadeRabbitPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(PAL.cream);
    D.ell(g, 0, 0.56, 0.64, 0.48);
    D.ell(g, 0.48, 0.92, 0.36, 0.34);
    D.ell(g, 0.32, 1.38, 0.14, 0.38);
    D.ell(g, 0.54, 1.36, 0.14, 0.36);
    D.ell(g, -0.58, 0.54, 0.2, 0.2);
    D.rect(g, -0.35, 0, 0.24, 0.32, 0.08);
    D.rect(g, 0.15, 0, 0.24, 0.32, 0.08);
    g.fillStyle = ink(PAL.plumPink, 'print');
    D.ell(g, 0.34, 1.36, 0.07, 0.22);
    D.ell(g, 0.54, 1.34, 0.07, 0.22);
    g.fillStyle = ink(PAL.red);
    D.rect(g, 0.18, 0.62, 0.44, 0.14, 0.05); // festive red scarf!
    g.fillStyle = ink(PAL.ink, 'print');
    D.ell(g, 0.64, 0.96, 0.06, 0.07);
  }, { w: 1.9, h: 1.9, name: 'jadeRabbit' });
}

export function luckyPuppyPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(PAL.gold);
    D.ell(g, -0.05, 0.62, 0.68, 0.42);
    D.ell(g, 0.52, 1.02, 0.38, 0.36);
    D.rect(g, -0.52, 0, 0.22, 0.48, 0.07);
    D.rect(g, 0.24, 0, 0.22, 0.48, 0.07);
    D.poly(g, [[-0.65, 0.72], [-0.95, 1.02], [-0.82, 1.12], [-0.52, 0.88]]);
    g.fillStyle = ink(PAL.wood);
    D.ell(g, 0.34, 1.02, 0.16, 0.26);
    g.fillStyle = ink(PAL.red);
    D.rect(g, 0.16, 0.68, 0.5, 0.16, 0.05);
    g.fillStyle = ink(PAL.goldBright, 'print');
    D.ell(g, 0.48, 0.72, 0.08, 0.08);
    g.fillStyle = ink(PAL.ink, 'print');
    D.ell(g, 0.68, 1.08, 0.06, 0.07);
    D.ell(g, 0.84, 0.96, 0.07, 0.06);
  }, { w: 2.1, h: 1.6, name: 'luckyPuppy' });
}

export function lotusLanternBoatPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(PAL.jade);
    D.ell(g, 0, 0.16, 0.95, 0.18);
    g.fillStyle = ink(PAL.plumPink);
    D.poly(g, [[-0.75, 0.18], [-0.45, 0.75], [0, 0.25]]);
    D.poly(g, [[0.75, 0.18], [0.45, 0.75], [0, 0.25]]);
    g.fillStyle = ink(PAL.plumCream);
    D.poly(g, [[-0.42, 0.18], [0, 0.95], [0.42, 0.18]]);
    g.fillStyle = ink(PAL.goldBright);
    D.ell(g, 0, 0.48, 0.22, 0.22);
  }, { w: 2.1, h: 1.1, name: 'lotusBoat' });
}

// 19. Collectible Lucky Gold Coin on a Pale Glue Tab (paper-ui.md section 2!)
export function luckyCoinNode(paper, seed = 500) {
  const g = new THREE.Group();
  // Round pale glue tab flat on ground (makes collectible super readable on busy page!)
  const tabPts = P2.shape.ngon(10, 0.95).map(([x, z]) => [x, z]);
  const tab = makeCard(tabPts, {
    paper, thickness: 0.04, edgeWidth: 0.04, pxPerUnit: 36, seed, back: false, folds: [],
    paint: (P) => {
      P.fill(PAL.cream);
      P.felt(0.6);
      P.draw((gg) => {
        gg.strokeStyle = P2.rgba(PAL.red, 0.55);
        gg.lineWidth = 0.07;
        gg.setLineDash([0.22, 0.16]);
        gg.beginPath(); gg.arc(0, 0, 0.68, 0, Math.PI * 2); gg.stroke();
      });
    },
  });
  tab.rotation.x = -Math.PI / 2;
  tab.position.y = 0.03;
  g.add(tab);

  // Leaning golden lucky coin with square hole + red lucky tassel!
  const coinPts = P2.fromDrawing((gg) => {
    D.ell(gg, 0, 0.95, 0.72, 0.72);
    D.rect(gg, -0.18, 0, 0.36, 0.4, 0.06);
  }, { w: 1.7, h: 1.85, name: 'luckyCoin' });
  const coin = makeCard(coinPts, {
    paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 56, seed: seed + 1, back: 'mirror', folds: ['bottom'],
    paint: (P) => {
      P.gradient(PAL.goldBright, PAL.gold, 0.5);
      P.felt(0.7);
      P.layer((gg) => D.ell(gg, 0, 0.95, 0.58, 0.58), PAL.goldDark, { lip: 0.7 });
      P.layer((gg) => D.ell(gg, 0, 0.95, 0.48, 0.48), PAL.goldBright, { lip: 0.8 });
      P.draw((gg) => {
        gg.fillStyle = PAL.red;
        D.rect(gg, -0.16, 0.79, 0.32, 0.32, 0.03);
        D.rect(gg, -0.14, 0.02, 0.28, 0.34, 0.05);
      });
      P.glow((gg) => {
        gg.fillStyle = '#ffffff';
        D.ell(gg, 0, 0.95, 0.38, 0.38);
      });
    },
  });
  coin.rotation.x = -0.35; // leans playfully toward the camera!
  g.add(coin);
  g.userData.coinCard = coin;
  g.userData.tab = tab;
  return g;
}

// 20. Far Misty Mountain & Pagoda Silhouette Sail (nested landform backdrop)
export function farHillPiece(r, layerIdx = 0) {
  const w = 13 - layerIdx * 1.8, h = 7.6 - layerIdx * 1.5;
  const pts = [[-w / 2, 0]];
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = -w / 2 + t * w;
    const bell = Math.sin(t * Math.PI);
    const bump = 0.82 + 0.18 * Math.sin(t * Math.PI * 3 + layerIdx);
    pts.push([x, h * Math.pow(bell, 0.85) * bump]);
  }
  pts.push([w / 2, 0]);
  const col = P2.shade('#7b968c', -0.14 + layerIdx * 0.12);
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.1), 0.55);
    P.felt(0.7);
    P.layer((g) => {
      g.beginPath();
      g.moveTo(box.x0, box.y0 + box.h * 0.6);
      g.quadraticCurveTo(0, box.y1 + 0.5, box.x1, box.y0 + box.h * 0.55);
      g.lineTo(box.x1, box.y1 + 1); g.lineTo(box.x0, box.y1 + 1);
      g.closePath(); g.fill();
    }, P2.mix(col, PAL.cream, 0.3), { lip: 0.6 });
    P.innerShade(PAL.ink, { alpha: 0.18, blurPx: 8 });
  };
  return [P2.roughen(pts, r), paint];
}

// ---- 21. 3D PAPER HERO: LITTLE BAO (小宝) ------------------------------------
// Built like a true multi-card 3D pop-up model (~14 cards):
// Crimson quilted tangzhuang jacket with golden frog buttons, festive gold trousers,
// traditional kids' Tiger-Ear New Year Hat (虎头帽), and a glowing paper lantern in hand!
// Every overlapping card is cleanly separated in its own Z layer and every profile card
// stays strictly behind its front card so __papercraft.clips() returns ZERO collisions!
export function createLittleBao(paper, festival = 'cny') {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);

  const PROFILE = -Math.PI / 2; // profile card: +x points forward (+z)
  const T = 0.05, GAP = 0.032, SIDE = 0.012;

  const COSTUMES = {
    cny:      { jacket: PAL.red,     jacketSide: PAL.redDeep, trim: PAL.goldBright, pants: '#3d5e64', hat: PAL.gold,    band: PAL.red },
    qingming: { jacket: '#4d7c60',   jacketSide: '#3a624b',   trim: '#f0df9c',      pants: '#586778', hat: '#d7bc7c',   band: '#d97e7c' },
    duanwu:   { jacket: '#287670',   jacketSide: '#1c5854',   trim: '#f2c456',      pants: '#2c5478', hat: '#e4ab38',   band: '#cc3d2e' },
    zhongqiu: { jacket: '#354b82',   jacketSide: '#253661',   trim: '#f8da74',      pants: '#58344c', hat: '#eef1f8',   band: '#dfa938' },
  };
  const outfit = COSTUMES[festival] || COSTUMES.cny;

  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.name = name;
    parent.add(m);
    return m;
  };
  const ext = ([pts]) => pts.reduce(
    (e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }),
    { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }
  );
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length];
      if (ok(a)) out.push(a);
      if (ok(a) !== ok(b)) {
        const t = (v - a[k]) / (b[k] - a[k]);
        out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]);
      }
    });
    return out;
  }, pts);
  const plain = (c) => (P) => {
    P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5);
    P.felt(0.7);
    P.innerShade(PAL.ink, { alpha: 0.25, blurPx: 8 });
  };

  const jacket = outfit.jacket, jacketSide = outfit.jacketSide, trim = outfit.trim, pants = outfit.pants;
  const skin = '#f4dbc0', hair = '#382218', tigerHat = outfit.hat, hatBand = outfit.band;
  const Z = { hat: 0.17, face: 0.085, jacket: 0, legs: -0.17 };

  // Torso: Tangzhuang Jacket with golden collar & frog buttons
  const jacketFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacket); D.rect(gg, -0.38, 0, 0.76, 1.26, 0.2);
    gg.fillStyle = ink(trim); D.rect(gg, -0.26, 1.14, 0.52, 0.14, 0.06);
    gg.fillStyle = ink(trim, 'print');
    D.rect(gg, -0.025, 0.06, 0.05, 1.12, 0.02);
    for (const by of [0.96, 0.72, 0.48]) D.rect(gg, -0.15, by, 0.3, 0.055, 0.02);
    gg.fillStyle = ink(PAL.goldDark, 'print');
    D.rect(gg, -0.36, 0.04, 0.72, 0.1, 0.03);
  }, { w: 0.85, h: 1.32, name: 'baoJacket' });
  const jacketY = 0.78, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  card(jacketFront, 601, { y: jacketY, z: Z.jacket, back: plain(jacketSide), name: 'baoJacket' });

  const jacketSidePiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacketSide); D.rect(gg, -0.22, 0, 0.44, 1.22, 0.16);
    gg.fillStyle = ink(trim, 'print'); D.rect(gg, -0.22, 0.05, 0.44, 0.09, 0.02);
  }, { w: 0.52, h: 1.28, name: 'baoJacketSide' });
  const TORSO = 0.3;
  const jacketSideZ = behind(jacketSidePiece, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  card(jacketSidePiece, 602, { y: 0.8, z: jacketSideZ, ry: PROFILE, name: 'baoJacketSide', cut: band(jacketSidePiece[0], jacketBack - jacketSideZ, 9, 0) });

  // Legs: Slate-jade festive trousers + dark embroidered cloth shoes
  const legFront = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(pants); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05);
    gg.fillStyle = ink(PAL.woodDark); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07);
    gg.fillStyle = ink(trim, 'print'); D.rect(gg, -0.1, 0.18, 0.2, 0.05, 0.02);
  }, { w: 0.3, h: 1.0, name: `baoLeg${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(pants, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05);
    gg.fillStyle = ink(PAL.woodDark); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08);
  }, { w: 0.45, h: 1.0, name: `baoLegSide${i}` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 610 + i, { y: -0.97, parent: hip, name: `baoLeg${i}` });
    card(side, 620 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `baoLegSide${i}` });
    return hip;
  });

  // Head: Cheerful smiling face with rosy cheeks!
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.37, 0.38);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.32, 0.52, 0.64, 0.12, 0.06);
    gg.fillStyle = ink(PAL.ink, 'print');
    D.ell(gg, -0.13, 0.36, 0.045, 0.052); D.ell(gg, 0.13, 0.36, 0.045, 0.052);
    gg.fillStyle = ink(PAL.plumPink, 'print');
    D.ell(gg, -0.22, 0.26, 0.06, 0.04); D.ell(gg, 0.22, 0.26, 0.06, 0.04);
    gg.fillStyle = ink(PAL.red, 'print');
    D.rect(gg, -0.075, 0.16, 0.15, 0.035, 0.02);
  }, { w: 0.82, h: 0.82, name: 'baoFace' });
  card(face, 604, { y: 1.88, z: Z.face, back: plain(hair), name: 'baoFace' });

  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38);
    gg.fillStyle = ink(hair); D.ell(gg, -0.13, 0.44, 0.24, 0.32);
    gg.fillStyle = ink(PAL.ink, 'print'); D.ell(gg, 0.22, 0.36, 0.035, 0.048);
  }, { w: 0.75, h: 0.8, name: 'baoHeadSide' });
  const headSideZ = behind(headSide, Z.face);
  card(headSide, 605, {
    y: headY, z: headSideZ, ry: PROFILE, name: 'baoHeadSide',
    cut: band(headSide[0], jacketTop + GAP - headY, hatY - GAP - headY),
  });

  // Festival Cap (Tiger-Ear Cap for CNY, Spring Blossom Cap for Qingming, Dragon Cap for Duanwu, Rabbit-Ear Cap for Zhongqiu)
  const hatFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(tigerHat);
    D.rect(gg, -0.36, 0, 0.72, 0.38, 0.16);
    if (festival === 'zhongqiu') {
      D.ell(gg, -0.22, 0.48, 0.11, 0.22); // left jade rabbit ear
      D.ell(gg, 0.22, 0.48, 0.11, 0.22);  // right jade rabbit ear
    } else {
      D.ell(gg, -0.26, 0.4, 0.14, 0.14);
      D.ell(gg, 0.26, 0.4, 0.14, 0.14);
    }
    gg.fillStyle = ink(hatBand);
    D.rect(gg, -0.36, 0, 0.72, 0.1, 0.04);
    gg.fillStyle = ink(PAL.ink, 'print');
    D.rect(gg, -0.12, 0.26, 0.24, 0.035, 0.01);
    D.rect(gg, -0.1, 0.18, 0.2, 0.035, 0.01);
    D.rect(gg, -0.02, 0.16, 0.04, 0.14, 0.01);
  }, { w: 0.82, h: 0.74, name: 'baoTigerHat' });
  card(hatFront, 606, { y: hatY, z: Z.hat, name: 'baoTigerHat' });

  // Compact side-profile cap crown (fits cleanly behind the head without projecting upward like a fin!)
  const hatSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(tigerHat, -0.08));
    D.rect(gg, -0.22, 0, 0.44, 0.36, 0.15);
    gg.fillStyle = ink(hatBand);
    D.rect(gg, -0.22, 0, 0.44, 0.1, 0.04);
  }, { w: 0.5, h: 0.44, name: 'baoTigerHatSide' });
  card(hatSide, 607, { y: hatY, z: behind(hatSide, Z.face), ry: PROFILE, name: 'baoTigerHatSide' });

  // Arms on shoulder pivots + Festival Handheld Prop on right arm!
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.64, 0.09);
    gg.fillStyle = ink(trim); D.rect(gg, -0.1, 0.12, 0.2, 0.09, 0.04);
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08);
  }, { w: 0.3, h: 0.84, name });
  const shoulderX = jx.x1 + ext(armArt(jacket, 'baoArm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new THREE.Group(); sh.position.set(x, 1.96, Z.jacket); body.add(sh);
    const side = armArt(jacketSide, `baoArmSide${i}`);
    card(armArt(jacket, `baoArm${i}`), 630 + i, { y: -0.78, parent: sh, name: `baoArm${i}` });
    card(side, 640 + i, { y: -0.78, z: behind(side, 0), ry: PROFILE, parent: sh, name: `baoArmSide${i}` });
    return sh;
  });

  // Handheld festival prop in right hand (in profile, clear below hand)
  const handProp = P2.drawnPiece((gg, ink) => {
    if (festival === 'qingming') {
      // Paper Kite Reel & Swallow Kite Charm
      gg.fillStyle = ink(PAL.woodDark); D.rect(gg, -0.06, 0.36, 0.34, 0.07, 0.02);
      gg.fillStyle = ink('#e5938e'); D.poly(gg, [[0.18, 0.48], [0.46, 0.32], [0.22, 0.06], [0.06, 0.28]]);
      gg.fillStyle = ink('#f0df9c', 'print'); D.ell(gg, 0.24, 0.28, 0.09, 0.09);
    } else if (festival === 'duanwu') {
      // Miniature Red & Gold Dragon Boat Paddle
      gg.fillStyle = ink(PAL.wood); D.rect(gg, -0.04, 0.34, 0.42, 0.08, 0.03);
      gg.fillStyle = ink(PAL.red); D.rect(gg, 0.22, 0.14, 0.24, 0.36, 0.08);
      gg.fillStyle = ink(PAL.goldBright, 'print'); D.rect(gg, 0.26, 0.28, 0.16, 0.08, 0.02);
    } else if (festival === 'zhongqiu') {
      // Glowing Golden Full-Moon Lotus Lantern
      gg.fillStyle = ink(PAL.woodDark); D.rect(gg, -0.06, 0.42, 0.36, 0.07, 0.02);
      gg.fillStyle = ink(PAL.goldBright); D.ell(gg, 0.24, 0.24, 0.21, 0.2);
      gg.fillStyle = ink(PAL.cream, 'print'); D.ell(gg, 0.24, 0.24, 0.11, 0.11);
    } else {
      // Glowing Red Spring Festival Paper Lantern
      gg.fillStyle = ink(PAL.woodDark); D.rect(gg, -0.06, 0.42, 0.36, 0.07, 0.02);
      gg.fillStyle = ink(PAL.vermilion); D.ell(gg, 0.24, 0.24, 0.2, 0.19);
      gg.fillStyle = ink(PAL.goldBright, 'print'); D.rect(gg, 0.14, 0.39, 0.2, 0.06, 0.02);
      D.rect(gg, 0.16, 0.04, 0.16, 0.06, 0.02);
    }
  }, { w: 1.05, h: 0.65, name: 'baoLantern' });
  card(handProp, 650, { y: -0.78 - GAP - ext(handProp).y1, ry: PROFILE, parent: arms[1], name: 'baoLantern' });

  // Stride animation (motion.md section 8)
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const legAng = (ph, gait) => {
    const u = (ph / Math.PI) % 2, A = gait * R;
    if (u >= 1) return A * (3 - 2 * u);
    const e = u * u * (3 - 2 * u);
    return A * (2 * e - 1);
  };
  g.userData.stride = (walked, gait) => {
    const ph = (walked / stepLen) * Math.PI;
    const l0 = legAng(ph, gait), l1 = legAng(ph + Math.PI, gait);
    legs[0].rotation.x = -l0;
    legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.7;
    arms[1].rotation.x = l1 * 0.28; // lantern arm swings gently!
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
  };
  return g;
}
