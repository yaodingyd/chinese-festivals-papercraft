// festivals-art.js — Handcrafted 3D papercraft art for Qingming (清明),
// Duanwu / Dragon Boat (端午), and Zhongqiu / Mid-Autumn (中秋) festivals.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, platform } from 'papercraft/lib/paperkit-3d.js';
import { plumFlower } from './cny-art.js';

const D = P2.draw2;

const smooth01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ============================================================================
// DERIVED SEASONAL PALETTES (palettes.md section 3)
// Pale muted grounds so layered printed cardstock pieces carry the colour.
// ============================================================================

export const QM_PAL = {
  ground: '#d8dec9',
  washA: '#cbd3ba',
  washB: '#e1e5d3',
  washWarm: '#d9d8be',
  lane: '#ede6d2',
  laneEdge: '#b2ad95',
  plaza: '#e2dec9',
  water: '#568d9b',
  waterDeep: '#396978',
  waterRim: '#c5c7b2',
  foam: '#f2f0e2',

  willow: '#6a8e5f',
  willowLight: '#89a874',
  willowDark: '#486845',
  cypress: '#426452',
  peachPink: '#e69492',
  peachDeep: '#c8686c',
  peachCream: '#f6e4dc',
  qingtuan: '#5a8c60',
  slate: '#50616d',
  slateLight: '#6b7c87',
  plaster: '#ece8dc',
  plasterWarm: '#dfd8c6',
  stone: '#aeb2a4',
  stoneDark: '#82877a',
  wood: '#7d593c',
  woodDark: '#523825',
  kiteGold: '#dea43d',
  kiteCoral: '#d6644c',
  kiteBlue: '#4f7f9e',
  chrysanthemum: '#ebd16c',
  ink: '#2d322c',
  cream: '#f5f1e4',
  glow: '#ffd27a',
};

// Duanwu (端午 — 青绿山水 · 箬叶石青 · 荷花龙舟):
// Cool river-celadon jade bank, deep bamboo-leaf emerald, mineral azurite blue, lotus pink, cinnabar racing boats.
export const DW_PAL = {
  ground: '#c3d7d2',
  washA: '#b0cac4',
  washB: '#d1e2dd',
  washWarm: '#bcd4cb',
  lane: '#e6eee9',
  laneEdge: '#95b2ab',
  plaza: '#d7e5e0',
  river: '#287d90',
  riverDeep: '#1a5768',
  riverRim: '#aac5be',
  foam: '#eef6f3',

  reed: '#32785d',
  reedBright: '#4f9678',
  banyan: '#2b6a56',
  lotusPink: '#ea86a0',
  red: '#cc3d2e',
  redDeep: '#94281d',
  cobalt: '#2b5d8a',
  cobaltDark: '#1d4164',
  saffron: '#e4ab38',
  saffronBright: '#f6ce64',
  zongziGreen: '#2d7656',
  wood: '#6b4d38',
  woodDark: '#463022',
  plaster: '#eaf1ef',
  plasterWarm: '#d7e3df',
  roofSlate: '#2c5b7c',
  roofJade: '#2f6e68',
  stone: '#9fb4b0',
  stoneDark: '#738a86',
  ink: '#213032',
  cream: '#f2f7f5',
  glow: '#ffd26a',
};

// Zhongqiu (中秋 — 月白广寒 · 群青靛蓝 · 丹桂鎏金):
// Silvery moon-white (月白) courtyard, royal lapis-indigo roofs (群青), rosewood-plum timber (紫檀), luminous osmanthus gold (桂子金).
export const ZQ_PAL = {
  ground: '#cfd5e4',
  washA: '#bdc6db',
  washB: '#dde2ef',
  washWarm: '#c8cee2',
  lane: '#e8ecf6',
  laneEdge: '#9ca7c4',
  plaza: '#dce0ee',
  pond: '#244472',
  pondDeep: '#152a50',
  pondRim: '#adb7cf',
  moonGold: '#fae296',
  foam: '#f1f4fb',

  osmanthus: '#e5b035',
  osmanthusBright: '#fbe078',
  osmanthusLeaf: '#395d6e',
  persimmon: '#425b92',
  mapleRed: '#6c4268',
  mapleDark: '#4a2a48',
  roofIndigo: '#2e4578',
  roofBronze: '#493c6e',
  plaster: '#eceff7',
  plasterWarm: '#d8deec',
  wood: '#5e384e',
  woodDark: '#3d2234',
  stone: '#a7afc4',
  stoneDark: '#7b849e',
  mooncake: '#d69538',
  jade: '#4d7c86',
  ink: '#22263c',
  cream: '#f4f6fc',
  glow: '#ffda72',
};

// ============================================================================
// SHARED BUILT-GROUND HELPERS (Arched Walkable Bridge & Collectible Glue Tab)
// ============================================================================

export function buildArchedBridge({
  span = 11.2, width = 3.2, railH = 1.1, arch = 0.6,
  deckCol, deckDark, sideCol, sideDark, railCol, balusterCol, ink,
  paper, seed = 95, print = {},
} = {}) {
  const g = new THREE.Group();
  const hs = span / 2, hw = width / 2, D2R = Math.PI / 180;
  const A1 = 24 * D2R, A2 = 7 * D2R, rampShare = 0.54, lean = 16, thickness = 0.08;
  const L1 = rampShare * hs / Math.cos(A1), z1 = hs - L1 * Math.cos(A1), h1 = L1 * Math.sin(A1), L2 = z1 / Math.cos(A2) + thickness;
  const deckH = (u) => { u = Math.abs(u); return u >= hs ? 0 : u >= z1 ? (hs - u) * Math.tan(A1) : h1 + (z1 - u) * Math.tan(A2); };
  const base = { paper, thickness, edgeWidth: 0.06, pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1 };

  const deckPaint = (n) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(deckCol, 0.12), P2.shade(deckCol, -0.14), 0.5);
    P.felt(0.8);
    P.layer((gg) => {
      for (let i = 0; i < n; i++) {
        gg.fillStyle = i % 2 ? P2.shade(deckCol, 0.08) : P2.shade(deckCol, -0.06);
        const f0 = i / n, f1 = (i + 1) / n;
        gg.fillRect(box.x0 - 0.5, box.y0 + box.h * f0 + 0.04, box.w + 1, box.h * (f1 - f0) - 0.08);
      }
    }, deckCol, { lip: 0.7, depth: 0.75 });
    P.marks('dot', { color: deckDark, alpha: 0.35, size: 0.03, density: 0.4 });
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
    P.gradient(P2.shade(sideCol, 0.1), sideDark, 0.5);
    P.felt(0.8);
    P.marks('brick', { color: ink, alpha: 0.32, size: 0.08 });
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
    }, railCol, { lip: 0.9, rim: 0.85, depth: 0.9 });
    P.draw((gg) => {
      gg.fillStyle = balusterCol;
      for (let x = -hs * 0.9; x <= hs * 0.9; x += 1.05) {
        const y = deckH(x);
        D.rect(gg, x - 0.12, y + 0.16, 0.24, railH * 0.7, 0.03);
      }
    });
    P.innerShade(ink, { alpha: 0.24, blurPx: 8 });
  };

  const sideCards = [];
  for (const sg of [1, -1]) {
    const F = new THREE.Group();
    F.position.set(sg * (hw + 0.12), 0, 0);
    F.rotation.y = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
    const pv = new THREE.Group(); F.add(pv);
    pv.add(makeCard(sideOutline(railH), { ...base, seed: seed + (sg > 0 ? 11 : 17), paint: paintSide, back: 'mirror', folds: ['bottom'] }));
    for (const ex of [-hs * 1.02, hs * 1.02]) {
      const post = makeCard(P2.shape.rect(0.46, railH * 1.28), {
        ...base, seed: seed + 31, folds: ['bottom'],
        paint: (P) => {
          P.fill(railCol); P.felt(0.7);
          P.layer((gg) => D.ell(gg, 0, P.box.y1 - 0.18, 0.22, 0.22), balusterCol, { lip: 0.8 });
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

export function buildWalkableDeck({
  w = 5.8, d = 4.2, h = 0.62,
  postCol, postDark, trimCol, deckCol, rugCol, rugTrim,
  paper, seed = 111, print = {},
} = {}) {
  const posts = (W, H) => P2.fromDrawing((gg) => {
    D.rect(gg, -W / 2, H - 0.22, W, 0.22);
    const n = Math.round(W / 1.1);
    for (let i = 0; i <= n; i++) D.rect(gg, -W / 2 + (n ? (i * (W - 0.26)) / n : 0), 0, 0.26, H);
  }, { w: W + 0.1, h: H + 0.08, name: 'deckPosts' });

  const facePaint = (P) => {
    P.gradient(postCol, postDark, 0.5);
    P.felt(0.75);
    P.layer((gg) => D.rect(gg, P.box.x0, P.box.y1 - 0.16, P.box.w, 0.16, 0.02), trimCol, { lip: 0.8 });
  };
  const deckPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(deckCol, 0.14), deckCol, 0.5);
    P.felt(0.8);
    P.layer((gg) => {
      for (let i = 0; i < 8; i++) {
        gg.fillStyle = i % 2 ? P2.shade(deckCol, 0.08) : P2.shade(deckCol, -0.05);
        gg.fillRect(box.x0 + (box.w * i) / 8 + 0.04, box.y0, box.w / 8 - 0.08, box.h);
      }
    }, deckCol, { lip: 0.5, depth: 0.5 });
    P.layer((gg) => D.rect(gg, box.x0 + box.w * 0.16, box.y0 + box.h * 0.16, box.w * 0.68, box.h * 0.68, 0.14), rugCol, { lip: 0.8, rim: 0.7 });
    P.draw((gg) => {
      gg.strokeStyle = rugTrim; gg.lineWidth = 0.08;
      gg.strokeRect(box.x0 + box.w * 0.22, box.y0 + box.h * 0.22, box.w * 0.56, box.h * 0.56);
      gg.fillStyle = rugTrim;
      D.ell(gg, 0, box.y0 + box.h * 0.5, 0.55, 0.55);
    });
  };
  return platform({
    w, d, h, paper, seed, print,
    facePts: posts(w, h),
    supportPts: posts(w * 0.9, h).map(([px, py]) => [px, py - h]),
    paints: { face: facePaint, deck: deckPaint, support: facePaint },
  });
}

export function festivalCollectibleNode(paper, seed, { tabRing, mainCol, rimCol, innerCol, stemCol }) {
  const g = new THREE.Group();
  const tabPts = P2.shape.ngon(10, 0.95).map(([x, z]) => [x, z]);
  const tab = makeCard(tabPts, {
    paper, thickness: 0.04, edgeWidth: 0.04, pxPerUnit: 36, seed, back: false, folds: [],
    paint: (P) => {
      P.fill('#f7f0e0');
      P.felt(0.6);
      P.draw((gg) => {
        gg.strokeStyle = P2.rgba(tabRing, 0.6);
        gg.lineWidth = 0.07;
        gg.setLineDash([0.22, 0.16]);
        gg.beginPath(); gg.arc(0, 0, 0.68, 0, Math.PI * 2); gg.stroke();
      });
    },
  });
  tab.rotation.x = -Math.PI / 2;
  tab.position.y = 0.03;
  g.add(tab);

  const tokenPts = P2.fromDrawing((gg) => {
    D.ell(gg, 0, 0.95, 0.72, 0.72);
    D.rect(gg, -0.18, 0, 0.36, 0.4, 0.06);
  }, { w: 1.7, h: 1.85, name: 'festivalCharm' });
  const coin = makeCard(tokenPts, {
    paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 56, seed: seed + 1, back: 'mirror', folds: ['bottom'],
    paint: (P) => {
      P.gradient(P2.shade(mainCol, 0.12), mainCol, 0.5);
      P.felt(0.7);
      P.layer((gg) => D.ell(gg, 0, 0.95, 0.58, 0.58), rimCol, { lip: 0.7 });
      P.layer((gg) => D.ell(gg, 0, 0.95, 0.46, 0.46), mainCol, { lip: 0.8 });
      P.draw((gg) => {
        gg.fillStyle = innerCol;
        D.poly(gg, [[0, 1.24], [0.28, 0.95], [0, 0.66], [-0.28, 0.95]]);
        gg.fillStyle = stemCol;
        D.rect(gg, -0.14, 0.02, 0.28, 0.34, 0.05);
      });
      P.glow((gg) => { gg.fillStyle = '#ffffff'; D.ell(gg, 0, 0.95, 0.36, 0.36); });
    },
  });
  coin.rotation.x = -0.35;
  g.add(coin);
  g.userData.coinCard = coin;
  g.userData.tab = tab;
  return g;
}

export function themedHillPiece(r, layerIdx, baseHex, creamHex, inkHex) {
  const w = 13.4 - layerIdx * 1.8, h = 7.8 - layerIdx * 1.5;
  const pts = [[-w / 2, 0]];
  for (let i = 1; i < 24; i++) {
    const t = i / 24, x = -w / 2 + t * w;
    const bell = Math.sin(t * Math.PI);
    const bump = 0.82 + 0.18 * Math.sin(t * Math.PI * 3 + layerIdx);
    pts.push([x, h * Math.pow(bell, 0.85) * bump]);
  }
  pts.push([w / 2, 0]);
  const col = P2.shade(baseHex, -0.14 + layerIdx * 0.12);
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
    }, P2.mix(col, creamHex, 0.32), { lip: 0.6 });
    P.innerShade(inkHex, { alpha: 0.18, blurPx: 8 });
  };
  return [P2.roughen(pts, r), paint];
}

// ============================================================================
// SECTION 2: QINGMING FESTIVAL (清明节) ART
// ============================================================================

export function willowTreePiece(r, variant = 0) {
  const h = 7.6 + (variant % 3) * 0.6;
  const w = h * 0.84;
  const rx = w / 2, ry = (h * 0.76) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 8 + (variant % 2), depth: 0.15, wobble: 0.05, stalk: { w: w * 0.24, base: 0 } }),
    r
  );
  const col = [QM_PAL.willow, '#5f8659', '#739666'][variant % 3];
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.16), 0.6);
    P.felt(0.9);
    // Curved willow trunk
    P.layer((g) => {
      P2.fillLimb(g, cx, box.y0 - 0.1, cx - 0.25, box.y0 + box.h * 0.35, cx + 0.12, box.y0 + box.h * 0.64, box.w * 0.15, box.w * 0.07);
    }, QM_PAL.woodDark, { lip: 0.7, depth: 0.85 });
    // Graceful hanging vertical willow curtains (layered ribbons + soft cream-gold leaf dots!)
    P.layer((g) => {
      for (let i = -3; i <= 3; i++) {
        const sx = cx + i * (box.w * 0.11) + (pr() - 0.5) * 0.15;
        const topY = box.y0 + box.h * (0.86 - Math.abs(i) * 0.04);
        const len = box.h * (0.48 + (3 - Math.abs(i)) * 0.05);
        g.fillStyle = i % 2 ? QM_PAL.willowLight : QM_PAL.willowDark;
        D.rect(g, sx - 0.13, topY - len, 0.26, len, 0.12);
      }
    }, QM_PAL.willowLight, { lip: 0.85, depth: 0.8 });
    // Countable bright willow leaf droplets
    P.layer((g) => {
      for (let i = 0; i < 18; i++) {
        const lx = box.x0 + box.w * (0.15 + pr() * 0.7);
        const ly = box.y0 + box.h * (0.3 + pr() * 0.62);
        g.fillStyle = i % 3 === 0 ? QM_PAL.chrysanthemum : QM_PAL.cream;
        P2.fillLeaf(g, lx, ly, box.w * 0.14, Math.PI / 2 + (pr() - 0.5) * 0.3, 0.34);
      }
    }, QM_PAL.cream, { lip: 0.75, depth: 0.7 });
    P.innerShade(QM_PAL.ink, { alpha: 0.24, blurPx: 10 });
  };
  return [pts, paint];
}

export function peachBlossomTreePiece(r, variant = 0) {
  const h = 6.8 + (variant % 3) * 0.55;
  const w = h * 0.82;
  const rx = w / 2, ry = (h * 0.7) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 7 + (variant % 2), depth: 0.16, wobble: 0.05, stalk: { w: w * 0.22, base: 0 } }),
    r
  );
  const baseCol = variant % 2 ? QM_PAL.peachCream : '#f2d4cf';
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.28;
    P.gradient(P2.shade(baseCol, 0.08), P2.shade(baseCol, -0.12), 0.6);
    P.felt(0.9);
    P.layer((g) => {
      const T = box.w * 0.14;
      P2.fillLimb(g, cx, box.y0 - 0.1, cx + 0.15, box.y0 + box.h * 0.3, cx, box.y0 + box.h * 0.52, T, T * 0.5);
      for (const ang of [-0.9, -0.35, 0.35, 0.9]) {
        const ex = cx + Math.sin(ang) * box.w * 0.38;
        const ey = box.y0 + box.h * 0.52 + Math.cos(ang) * box.h * 0.36;
        P2.fillLimb(g, cx, box.y0 + box.h * 0.5, (cx + ex) / 2, (box.y0 + box.h * 0.5 + ey) / 2, ex, ey, T * 0.35, T * 0.12);
      }
    }, QM_PAL.woodDark, { lip: 0.7, depth: 0.85 });
    P.layer((g) => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + pr() * 0.4;
        const rr = 0.2 + pr() * 0.62;
        const bx = cx + Math.cos(a) * rx * rr;
        const by = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.8;
        plumFlower(g, bx, by, box.w * (0.08 + pr() * 0.025), i % 2 ? QM_PAL.peachPink : QM_PAL.peachDeep, QM_PAL.chrysanthemum);
      }
    }, QM_PAL.peachPink, { lip: 0.9, depth: 0.85 });
    P.innerShade(QM_PAL.ink, { alpha: 0.24, blurPx: 9 });
  };
  return [pts, paint];
}

export function cypressTreePiece(r, variant = 0) {
  const h = 6.6 + (variant % 3) * 0.65;
  const w = 3.2 + (variant % 2) * 0.35;
  const pts = P2.roughen(P2.fromDrawing((g) => {
    D.rect(g, -w * 0.14, 0, w * 0.28, h * 0.22, 0.05);
    for (let t = 0; t < 4; t++) {
      const y = h * (0.24 + t * 0.19);
      const tw = w * (0.52 - t * 0.09);
      D.ell(g, 0, y, tw, h * 0.14);
    }
    D.ell(g, 0, h * 0.91, w * 0.15, h * 0.1);
  }, { w: w + 0.3, h: h + 0.2, name: 'cypressTree' }), r);
  const col = variant % 2 ? QM_PAL.cypress : '#3a5c4e';
  const paint = (P) => {
    const { box, r: pr } = P;
    P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.18), 0.55);
    P.felt(0.9);
    P.layer((g) => D.rect(g, -box.w * 0.12, box.y0, box.w * 0.24, box.h * 0.2, 0.04), QM_PAL.woodDark, { lip: 0.6 });
    // Layered evergreen bough scallops + pale spring buds
    P.layer((g) => {
      for (let t = 0; t < 4; t++) {
        const y = box.y0 + box.h * (0.24 + t * 0.19);
        const tw = box.w * (0.85 - t * 0.17);
        g.fillStyle = t % 2 ? P2.shade(col, 0.16) : P2.shade(col, -0.12);
        D.ell(g, 0, y, tw * 0.48, box.h * 0.085);
      }
    }, P2.shade(col, 0.16), { lip: 0.8, depth: 0.8 });
    P.layer((g) => {
      for (let i = 0; i < 10; i++) {
        const lx = (pr() - 0.5) * box.w * 0.55;
        const ly = box.y0 + box.h * (0.28 + pr() * 0.58);
        g.fillStyle = QM_PAL.willowLight;
        D.ell(g, lx, ly, box.w * 0.08, box.h * 0.032);
      }
    }, QM_PAL.willowLight, { lip: 0.7, depth: 0.6 });
    P.innerShade(QM_PAL.ink, { alpha: 0.26, blurPx: 8 });
  };
  return [pts, paint];
}

export function springBushSpec(r, variant = 0) {
  const w = 4.4 + (variant % 3) * 0.5;
  const backPts = P2.roughen(P2.shape.mound(r, { w, h: w * 0.42, lobes: 6, depth: 0.16 }), r);
  const frontPts = P2.roughen(P2.shape.mound(r, { w: w * 0.76, h: w * 0.3, lobes: 5, depth: 0.14 }), r);
  const paintBack = (P) => {
    P.gradient(QM_PAL.willowDark, P2.shade(QM_PAL.willowDark, -0.18), 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 9; i++) {
        const x = P.box.x0 + P.box.w * (0.14 + P.r() * 0.72);
        const y = P.box.y0 + P.box.h * (0.22 + P.r() * 0.6);
        g.fillStyle = QM_PAL.willow;
        P2.fillLeaf(g, x, y, P.box.w * 0.16, (P.r() - 0.5) * 1.5, 0.34);
      }
    }, QM_PAL.willow, { lip: 0.7, depth: 0.7 });
    P.innerShade(QM_PAL.ink, { alpha: 0.25, blurPx: 8 });
  };
  const paintFront = (P) => {
    P.gradient(QM_PAL.willowLight, QM_PAL.willow, 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 7; i++) {
        const x = P.box.x0 + P.box.w * (0.15 + (i / 6) * 0.7);
        const y = P.box.y0 + P.box.h * (0.35 + P.r() * 0.42);
        plumFlower(g, x, y, P.box.w * 0.085, i % 2 ? QM_PAL.chrysanthemum : QM_PAL.peachPink, QM_PAL.cream);
      }
    }, QM_PAL.chrysanthemum, { lip: 0.85, depth: 0.75 });
    P.innerShade(QM_PAL.ink, { alpha: 0.2, blurPx: 6 });
  };
  return { w, backPts, frontPts, paintBack, paintFront };
}

export function mossRockPiece(r, variant = 0) {
  const w = 3.2 + (variant % 3) * 0.55;
  const h = 2.4 + (variant % 2) * 0.65;
  const pts = P2.roughen(P2.shape.mound(r, { w, h, lobes: 4, depth: 0.14 }), r);
  const col = variant % 2 ? QM_PAL.stone : '#9fa598';
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.15), 0.55);
    P.felt(0.8);
    P.layer((g) => D.poly(g, [[box.x0 + box.w * 0.54, box.y1], [box.x1 + 0.1, box.y0], [box.x0 + box.w * 0.42, box.y0]]), P2.shade(col, -0.2), { lip: 0.7 });
    P.layer((g) => D.ell(g, box.x0 + box.w * 0.35, box.y0 + box.h * 0.78, box.w * 0.25, box.h * 0.16), QM_PAL.willow, { lip: 0.75 });
    P.marks('dot', { color: QM_PAL.ink, alpha: 0.24, size: 0.03, density: 0.42 });
    P.innerShade(QM_PAL.ink, { alpha: 0.28, blurPx: 8 });
  };
  return [pts, paint];
}

export function qingmingCottage({ w = 5.4, d = 4.2, wallH = 3.4, roofH = 2.4, roofCol = QM_PAL.slate, signCol = QM_PAL.qingtuan, chimney = true, paper, seed = 171, print = {} } = {}) {
  const paintFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(QM_PAL.plaster, 0.05), P2.shade(QM_PAL.plasterWarm, -0.09), 0.55);
    P.felt(0.95);
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.18, 0.02), QM_PAL.stone, { lip: 0.8 });
    // Jiangnan dark-timber beam framing
    P.layer((g) => {
      D.rect(g, box.x0, box.y0, box.w * 0.08, box.h, 0.02);
      D.rect(g, box.x1 - box.w * 0.08, box.y0, box.w * 0.08, box.h, 0.02);
      D.rect(g, box.x0, box.y1 - box.h * 0.15, box.w, box.h * 0.15, 0.02);
    }, QM_PAL.woodDark, { lip: 0.75 });
    // Timber double door + willow sprig over lintel
    const dw = box.w * 0.24, dh = box.h * 0.58;
    P.layer((g) => D.rect(g, -dw / 2, box.y0, dw, dh, 0.05), QM_PAL.wood, { lip: 0.8, rim: 0.7 });
    P.draw((g) => {
      g.strokeStyle = QM_PAL.woodDark; g.lineWidth = 0.05;
      g.beginPath(); g.moveTo(0, box.y0); g.lineTo(0, box.y0 + dh); g.stroke();
      // Fresh willow wreath over the door!
      g.fillStyle = QM_PAL.willow;
      D.ell(g, 0, box.y0 + dh + 0.16, 0.55, 0.16);
      g.fillStyle = QM_PAL.peachPink;
      D.ell(g, -0.2, box.y0 + dh + 0.18, 0.1, 0.1);
      D.ell(g, 0.2, box.y0 + dh + 0.18, 0.1, 0.1);
    });
    // Lattice windows glowing warm tea-house amber
    const winXs = [-box.w * 0.3, box.w * 0.3], wy = box.y0 + box.h * 0.48, wr = Math.min(box.w * 0.12, box.h * 0.19);
    P.layer((g) => { for (const wx of winXs) D.rect(g, wx - wr, wy - wr * 0.85, wr * 2, wr * 1.7, 0.08); }, QM_PAL.woodDark, { lip: 0.75 });
    P.draw((g) => {
      for (const wx of winXs) {
        g.fillStyle = QM_PAL.glow;
        D.rect(g, wx - wr * 0.82, wy - wr * 0.68, wr * 1.64, wr * 1.36, 0.04);
        g.strokeStyle = QM_PAL.woodDark; g.lineWidth = 0.05;
        g.beginPath();
        g.moveTo(wx, wy - wr * 0.68); g.lineTo(wx, wy + wr * 0.68);
        g.moveTo(wx - wr * 0.82, wy); g.lineTo(wx + wr * 0.82, wy);
        g.stroke();
      }
      g.fillStyle = signCol;
      D.rect(g, -box.w * 0.22, box.y1 - box.h * 0.26, box.w * 0.44, box.h * 0.14, 0.05);
      g.strokeStyle = QM_PAL.cream; g.lineWidth = 0.04;
      g.strokeRect(-box.w * 0.2, box.y1 - box.h * 0.24, box.w * 0.4, box.h * 0.1);
    });
    P.glow((g) => {
      g.fillStyle = '#ffffff';
      for (const wx of winXs) D.rect(g, wx - wr * 0.72, wy - wr * 0.58, wr * 1.44, wr * 1.16, 0.04);
    });
    P.innerShade(QM_PAL.ink, { alpha: 0.2, blurPx: 10 });
  };
  const paintGable = (P) => {
    const { box } = P;
    P.gradient(P2.shade(QM_PAL.plaster, 0.03), P2.shade(QM_PAL.plasterWarm, -0.12), 0.5);
    P.felt(0.9);
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.14, 0.02), QM_PAL.stone, { lip: 0.7 });
    const cx = (box.x0 + box.x1) / 2, wy = box.y0 + wallH * 0.52;
    P.layer((g) => D.ell(g, cx, wy, 0.48, 0.48), QM_PAL.woodDark, { lip: 0.7 });
    P.draw((g) => { g.fillStyle = QM_PAL.glow; D.ell(g, cx, wy, 0.36, 0.36); });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.ell(g, cx, wy, 0.3, 0.3); });
    P.innerShade(QM_PAL.ink, { alpha: 0.22, blurPx: 9 });
  };
  const paintRoof = (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.12), P2.shade(roofCol, -0.14), 0.5);
    P.felt(0.9);
    P2.scallopTiles(P, box, { color: roofCol, rows: 6 });
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y1 - box.h * 0.11, box.w + 0.2, box.h * 0.12, 0.02), QM_PAL.plaster, { lip: 0.85 });
    P.innerShade(QM_PAL.ink, { alpha: 0.22, blurPx: 8 });
  };
  const g = boxFold({ w, d, wallH, roofH, overhang: 0.36, paper, seed, print, paints: { front: paintFront, gable: paintGable, roof: paintRoof } });
  if (chimney) {
    const cw = w * 0.13, chH = roofH * 0.62;
    const ch = makeCard(P2.shape.rect(cw, chH), {
      paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 17,
      folds: ['bottom'], pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
      paint: (P) => {
        P.gradient(QM_PAL.stone, QM_PAL.stoneDark, 0.5);
        P.marks('brick', { color: QM_PAL.ink, alpha: 0.35, size: 0.13 });
        P.layer((gg) => D.rect(gg, P.box.x0 - 0.05, P.box.y1 - 0.24, P.box.w + 0.1, 0.25, 0.03), QM_PAL.slate, { lip: 0.7 });
      },
    });
    ch.position.set(-w * 0.24, -roofH * 0.15, 0);
    g.userData.ridge.add(ch);
    g.userData.chimneyTop = { object: ch, offset: [0, chH * 1.05, 0] };
  }
  return g;
}

export function willowPavilion({ r = 2.6, h = 3.0, roofH = 2.5, paper, seed = 188, print = {} } = {}) {
  const fp = P2.shape.ngon(8, r);
  const paintWall = (i) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(QM_PAL.wood, i % 2 ? 0.06 : -0.06), QM_PAL.woodDark, 0.55);
    P.felt(0.85);
    P.layer((g) => D.rect(g, box.x0 + box.w * 0.16, box.y0 + box.h * 0.26, box.w * 0.68, box.h * 0.56, 0.06), QM_PAL.glow, { lip: 0.7 });
    P.draw((g) => {
      g.strokeStyle = QM_PAL.woodDark; g.lineWidth = 0.08;
      const x0 = box.x0 + box.w * 0.18, w = box.w * 0.64, y0 = box.y0 + box.h * 0.28, hh = box.h * 0.52;
      g.strokeRect(x0, y0, w, hh);
      g.fillStyle = QM_PAL.qingtuan;
      D.rect(g, box.x0, box.y0 + box.h * 0.17, box.w, box.h * 0.09, 0.02);
    });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.rect(g, box.x0 + box.w * 0.2, box.y0 + box.h * 0.3, box.w * 0.6, box.h * 0.48, 0.04); });
    P.innerShade(QM_PAL.ink, { alpha: 0.24, blurPx: 8 });
  };
  const paintRoof = (P) => {
    P.gradient(P2.shade(QM_PAL.slate, 0.14), P2.shade(QM_PAL.slate, -0.14), 0.5);
    P.felt(0.85);
    P2.scallopTiles(P, P.box, { color: QM_PAL.slate, rows: 5 });
    P.layer((g) => D.rect(g, P.box.x0 - 0.1, P.box.y0, P.box.w + 0.2, P.box.h * 0.1, 0.02), QM_PAL.willowLight, { lip: 0.85 });
    P.innerShade(QM_PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return prismFold(fp, { h, roof: 'pyramid', roofH, center: true, paper, seed, print, paints: { wall: [paintWall(0), paintWall(1)], roof: paintRoof } });
}

export function memorialStelePiece() {
  return P2.drawnPiece((g, ink) => {
    // Stepped respectful stone terrace base
    g.fillStyle = ink(QM_PAL.stoneDark);
    D.rect(g, -1.65, 0, 3.3, 0.46, 0.06);
    g.fillStyle = ink(QM_PAL.stone);
    D.rect(g, -1.3, 0.42, 2.6, 0.42, 0.06);
    // Rounded ancestral stone tablet & carved cloud arch top
    g.fillStyle = ink(QM_PAL.plaster);
    D.rect(g, -0.78, 0.8, 1.56, 1.9, 0.24);
    D.ell(g, 0, 2.55, 0.76, 0.38);
    // Carved center inscription panel + golden chrysanthemums placed respectfully at the base!
    g.fillStyle = ink(QM_PAL.stoneDark, 'print');
    D.rect(g, -0.45, 1.15, 0.9, 1.25, 0.06);
    g.fillStyle = ink(QM_PAL.cream, 'print');
    D.rect(g, -0.07, 1.32, 0.14, 0.9, 0.03);
    // Warm chrysanthemum flowers at foot of memorial
    g.fillStyle = ink(QM_PAL.willow);
    D.ell(g, -0.95, 0.88, 0.38, 0.24);
    D.ell(g, 0.95, 0.88, 0.38, 0.24);
    g.fillStyle = ink(QM_PAL.chrysanthemum);
    D.ell(g, -0.95, 1.02, 0.24, 0.22);
    D.ell(g, 0.95, 1.02, 0.24, 0.22);
    g.fillStyle = ink(QM_PAL.cream);
    D.ell(g, -0.58, 0.96, 0.18, 0.18);
    D.ell(g, 0.58, 0.96, 0.18, 0.18);
  }, { w: 3.6, h: 3.2, name: 'memorialStele' });
}

export function swallowKitePolePiece() {
  return P2.drawnPiece((g, ink) => {
    // Wooden kite stand post
    g.fillStyle = ink(QM_PAL.woodDark);
    D.rect(g, -0.15, 0, 0.3, 2.45, 0.05);
    D.rect(g, -0.52, 0, 1.04, 0.28, 0.07);
    // Colorful cut-paper Beijing Swallow Kite (沙燕风筝) mounted on top!
    g.fillStyle = ink(QM_PAL.kiteBlue);
    D.poly(g, [[0, 3.05], [-1.25, 2.72], [-0.92, 2.05], [-0.3, 2.24], [0, 1.72], [0.3, 2.24], [0.92, 2.05], [1.25, 2.72]]);
    g.fillStyle = ink(QM_PAL.kiteCoral);
    D.ell(g, -0.68, 2.46, 0.26, 0.18);
    D.ell(g, 0.68, 2.46, 0.26, 0.18);
    g.fillStyle = ink(QM_PAL.kiteGold);
    D.ell(g, 0, 2.44, 0.34, 0.34);
    g.fillStyle = ink(QM_PAL.cream, 'print');
    D.ell(g, 0, 2.48, 0.18, 0.18);
  }, { w: 2.8, h: 3.3, name: 'swallowKitePole' });
}

export function qingtuanCartPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(QM_PAL.wood);
    D.rect(g, -1.05, 0.38, 2.1, 0.85, 0.08);
    g.fillStyle = ink(QM_PAL.woodDark);
    D.ell(g, -0.62, 0.36, 0.35, 0.35);
    D.ell(g, 0.62, 0.36, 0.35, 0.35);
    g.fillStyle = ink(QM_PAL.qingtuan);
    D.rect(g, -0.72, 0.52, 1.44, 0.54, 0.06);
    g.fillStyle = ink(QM_PAL.cream, 'print');
    D.ell(g, 0, 0.78, 0.24, 0.16);
    // Woven bamboo tray heaped with emerald-green Qingtuan rice balls!
    g.fillStyle = ink('#d6b272');
    D.rect(g, -0.88, 1.18, 1.76, 0.42, 0.08);
    g.fillStyle = ink(QM_PAL.qingtuan);
    D.ell(g, -0.45, 1.7, 0.26, 0.24);
    D.ell(g, 0, 1.78, 0.28, 0.25);
    D.ell(g, 0.45, 1.7, 0.26, 0.24);
    g.fillStyle = ink(QM_PAL.willowLight, 'print');
    D.ell(g, -0.45, 1.76, 0.1, 0.08);
    D.ell(g, 0, 1.84, 0.11, 0.08);
    D.ell(g, 0.45, 1.76, 0.1, 0.08);
  }, { w: 2.4, h: 2.25, name: 'qingtuanCart' });
}

export function stoneLanternPiece(r, variant = 0) {
  const h = 4.2 + (variant % 2) * 0.5;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.48, 0, 0.96, 0.44, 0.08);
    D.rect(g, -0.24, 0.28, 0.48, h * 0.62, 0.05);
    D.rect(g, -0.58, h * 0.6, 1.16, 0.86, 0.1);
    D.poly(g, [[-0.86, h * 0.78], [0.86, h * 0.78], [0, h + 0.15]]);
  }, { w: 2.1, h: h + 0.45, name: 'stoneLantern' });
  const paint = (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) / 2;
    P.gradient(QM_PAL.stone, QM_PAL.stoneDark, 0.55);
    P.felt(0.8);
    P.layer((g) => D.rect(g, cx - 0.38, box.y0 + box.h * 0.62, 0.76, 0.56, 0.06), QM_PAL.glow, { lip: 0.7 });
    P.layer((g) => D.poly(g, [[cx - 0.84, box.y0 + box.h * 0.78], [cx + 0.84, box.y0 + box.h * 0.78], [cx, box.y1]]), QM_PAL.slate, { lip: 0.85, rim: 0.7 });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.rect(g, cx - 0.3, box.y0 + box.h * 0.64, 0.6, 0.46, 0.04); });
    P.innerShade(QM_PAL.ink, { alpha: 0.24, blurPx: 6 });
  };
  return [pts, paint];
}

export function springDeerPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#c8925a');
    D.ell(g, -0.05, 0.78, 0.68, 0.38);
    D.rect(g, -0.5, 0, 0.2, 0.65, 0.06);
    D.rect(g, 0.24, 0, 0.2, 0.65, 0.06);
    D.rect(g, 0.3, 0.88, 0.26, 0.58, 0.08);
    D.ell(g, 0.52, 1.42, 0.32, 0.24);
    D.ell(g, 0.34, 1.66, 0.1, 0.22);
    g.fillStyle = ink(QM_PAL.cream, 'print');
    D.ell(g, -0.22, 0.86, 0.1, 0.08);
    D.ell(g, 0.05, 0.9, 0.1, 0.08);
    D.ell(g, -0.08, 0.72, 0.09, 0.07);
    g.fillStyle = ink(QM_PAL.ink, 'print');
    D.ell(g, 0.64, 1.46, 0.055, 0.06);
  }, { w: 2.0, h: 2.0, name: 'springDeer' });
}

export function brookDuckPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(QM_PAL.cream);
    D.ell(g, 0, 0.42, 0.62, 0.34);
    D.ell(g, 0.46, 0.76, 0.28, 0.26);
    g.fillStyle = ink(QM_PAL.willowDark);
    D.ell(g, 0.44, 0.8, 0.22, 0.16);
    g.fillStyle = ink(QM_PAL.kiteGold);
    D.ell(g, 0.74, 0.72, 0.16, 0.08);
    g.fillStyle = ink(QM_PAL.ink, 'print');
    D.ell(g, 0.54, 0.82, 0.05, 0.05);
  }, { w: 1.9, h: 1.2, name: 'brookDuck' });
}

// ============================================================================
// SECTION 3: DUANWU / DRAGON BOAT FESTIVAL (端午节) ART
// ============================================================================

export function banyanTreePiece(r, variant = 0) {
  const h = 7.2 + (variant % 3) * 0.6;
  const w = h * 0.88;
  const rx = w / 2, ry = (h * 0.68) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 7 + (variant % 2), depth: 0.15, wobble: 0.05, stalk: { w: w * 0.28, base: 0 } }),
    r
  );
  const col = variant % 2 ? DW_PAL.banyan : '#4f7a53';
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.28;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.16), 0.6);
    P.felt(0.9);
    // Broad riverside banyan trunk with warm cedar roots
    P.layer((g) => {
      P2.fillLimb(g, cx, box.y0 - 0.1, cx - 0.18, box.y0 + box.h * 0.28, cx, box.y0 + box.h * 0.54, box.w * 0.18, box.w * 0.09);
      P2.fillLimb(g, cx - 0.35, box.y0 - 0.05, cx - 0.26, box.y0 + box.h * 0.2, cx - 0.05, box.y0 + box.h * 0.4, box.w * 0.08, box.w * 0.05);
      P2.fillLimb(g, cx + 0.35, box.y0 - 0.05, cx + 0.26, box.y0 + box.h * 0.2, cx + 0.05, box.y0 + box.h * 0.4, box.w * 0.08, box.w * 0.05);
    }, DW_PAL.woodDark, { lip: 0.75, depth: 0.85 });
    // Countable layered foliage + bright saffron summer blossoms
    P.layer((g) => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + pr() * 0.4;
        const rr = 0.2 + pr() * 0.68;
        const lx = cx + Math.cos(a) * rx * rr;
        const ly = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.78;
        g.fillStyle = i % 2 ? DW_PAL.reedBright : P2.shade(col, -0.2);
        P2.fillLeaf(g, lx, ly, box.w * 0.18, a + 0.4, 0.38);
      }
    }, DW_PAL.reedBright, { lip: 0.8, depth: 0.8 });
    P.layer((g) => {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const rr = 0.25 + pr() * 0.5;
        const fx = cx + Math.cos(a) * rx * rr;
        const fy = cy0 + (box.y1 - cy0) * 0.54 + Math.sin(a) * ry * rr * 0.7;
        plumFlower(g, fx, fy, box.w * 0.075, i % 2 ? DW_PAL.lotusPink : DW_PAL.cream, DW_PAL.saffronBright);
      }
    }, DW_PAL.lotusPink, { lip: 0.9, depth: 0.75 });
    P.innerShade(DW_PAL.ink, { alpha: 0.24, blurPx: 9 });
  };
  return [pts, paint];
}

// Duanwu Zongzi-Bamboo & Lotus Tree (箬竹荷树 — lush malachite bamboo crown + pink lotus & five-color ribbons!)
export function zongziBambooTreePiece(r, variant = 0) {
  const h = 6.4 + (variant % 3) * 0.55;
  const w = h * 0.76;
  const rx = w / 2, ry = (h * 0.68) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 7 + (variant % 2), depth: 0.16, wobble: 0.05, stalk: { w: w * 0.26, base: 0 } }),
    r
  );
  const col = variant % 2 ? DW_PAL.zongziGreen : DW_PAL.roofJade;
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.28;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.16), 0.6);
    P.felt(0.9);
    // Azurite porcelain river planter base
    P.layer((g) => {
      D.poly(g, [[cx - box.w * 0.18, box.y0], [cx + box.w * 0.18, box.y0], [cx + box.w * 0.23, cy0 * 0.9], [cx - box.w * 0.23, cy0 * 0.9]]);
    }, DW_PAL.cobalt, { lip: 0.85, rim: 0.75 });
    P.draw((g) => {
      g.fillStyle = DW_PAL.saffronBright;
      D.rect(g, cx - box.w * 0.24, cy0 * 0.72, box.w * 0.48, box.h * 0.045, 0.04);
    });
    // Broad emerald zongzi bamboo leaves
    P.layer((g) => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + pr() * 0.4;
        const rr = 0.18 + pr() * 0.68;
        const lx = cx + Math.cos(a) * rx * rr;
        const ly = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.78;
        g.fillStyle = i % 2 ? DW_PAL.reedBright : P2.shade(col, -0.2);
        P2.fillLeaf(g, lx, ly, box.w * 0.2, a + 0.5, 0.3);
      }
    }, DW_PAL.reedBright, { lip: 0.8, depth: 0.8 });
    // Pink summer lotus blossoms & hanging five-color silk charms!
    P.layer((g) => {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.2 + pr() * 0.3;
        const rr = 0.2 + pr() * 0.58;
        const fx = cx + Math.cos(a) * rx * rr * 0.86;
        const fy = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.74;
        plumFlower(g, fx, fy, box.w * 0.075, i % 3 === 0 ? DW_PAL.cream : DW_PAL.lotusPink, DW_PAL.saffronBright);
      }
    }, DW_PAL.lotusPink, { lip: 0.9, depth: 0.85 });
    P.innerShade(DW_PAL.ink, { alpha: 0.24, blurPx: 8 });
  };
  return [pts, paint];
}

export function reedClumpPiece(r, variant = 0) {
  const h = 4.6 + (variant % 3) * 0.55;
  const w = 3.2 + (variant % 2) * 0.4;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy: h * 0.54, rx: w * 0.5, ry: h * 0.44, lobes: 7, depth: 0.16, wobble: 0.05, stalk: { w: w * 0.42, base: 0 } }),
    r
  );
  const col = variant % 2 ? DW_PAL.reed : DW_PAL.zongziGreen;
  const paint = (P) => {
    const { box, r: pr } = P;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.5);
    P.felt(0.85);
    P.layer((g) => {
      for (const sx of [-0.6, -0.2, 0.2, 0.6]) {
        g.fillStyle = P2.shade(col, 0.12);
        D.rect(g, sx - 0.11, box.y0, 0.22, box.h * (0.72 + pr() * 0.18), 0.08);
      }
    }, P2.shade(col, 0.12), { lip: 0.7, depth: 0.7 });
    // Warm golden cattails & broad bamboo zongzi leaves!
    P.layer((g) => {
      for (const sx of [-0.45, 0.08, 0.52]) {
        g.fillStyle = DW_PAL.wood;
        D.ell(g, sx, box.y0 + box.h * 0.78, 0.16, 0.34);
      }
    }, DW_PAL.wood, { lip: 0.85, depth: 0.8 });
    P.layer((g) => {
      for (let i = 0; i < 12; i++) {
        const lx = box.x0 + box.w * (0.16 + pr() * 0.68);
        const ly = box.y0 + box.h * (0.3 + pr() * 0.55);
        g.fillStyle = i % 2 ? DW_PAL.reedBright : DW_PAL.saffron;
        P2.fillLeaf(g, lx, ly, box.w * 0.26, (pr() - 0.5) * 1.4, 0.24);
      }
    }, DW_PAL.reedBright, { lip: 0.8, depth: 0.75 });
    P.innerShade(DW_PAL.ink, { alpha: 0.24, blurPx: 8 });
  };
  return [pts, paint];
}

export function riverBushSpec(r, variant = 0) {
  const w = 4.5 + (variant % 3) * 0.5;
  const backPts = P2.roughen(P2.shape.mound(r, { w, h: w * 0.42, lobes: 6, depth: 0.16 }), r);
  const frontPts = P2.roughen(P2.shape.mound(r, { w: w * 0.74, h: w * 0.3, lobes: 5, depth: 0.14 }), r);
  const paintBack = (P) => {
    P.gradient(DW_PAL.banyan, P2.shade(DW_PAL.banyan, -0.2), 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 9; i++) {
        const x = P.box.x0 + P.box.w * (0.14 + P.r() * 0.72);
        const y = P.box.y0 + P.box.h * (0.22 + P.r() * 0.6);
        g.fillStyle = DW_PAL.reed;
        P2.fillLeaf(g, x, y, P.box.w * 0.17, (P.r() - 0.5) * 1.5, 0.34);
      }
    }, DW_PAL.reed, { lip: 0.7, depth: 0.7 });
    P.innerShade(DW_PAL.ink, { alpha: 0.25, blurPx: 8 });
  };
  const paintFront = (P) => {
    P.gradient(DW_PAL.reedBright, DW_PAL.reed, 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 7; i++) {
        const x = P.box.x0 + P.box.w * (0.15 + (i / 6) * 0.7);
        const y = P.box.y0 + P.box.h * (0.36 + P.r() * 0.42);
        plumFlower(g, x, y, P.box.w * 0.085, i % 2 ? DW_PAL.lotusPink : DW_PAL.saffronBright, DW_PAL.red);
      }
    }, DW_PAL.lotusPink, { lip: 0.85, depth: 0.8 });
    P.innerShade(DW_PAL.ink, { alpha: 0.2, blurPx: 6 });
  };
  return { w, backPts, frontPts, paintBack, paintFront };
}

export function riverBannerPolePiece(r, variant = 0) {
  const h = 4.8 + (variant % 2) * 0.55;
  const flagCol = variant % 2 ? DW_PAL.red : DW_PAL.cobalt;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.42, 0, 0.84, 0.36, 0.07);
    D.rect(g, -0.16, 0, 0.32, h, 0.05);
    D.poly(g, [[0.04, h * 0.96], [1.42, h * 0.82], [1.2, h * 0.54], [0.04, h * 0.58]]);
    D.ell(g, 0, h, 0.24, 0.24);
  }, { w: 3.3, h: h + 0.55, name: 'riverBannerPole' });
  const paint = (P) => {
    const { box } = P;
    P.fill(DW_PAL.woodDark);
    P.felt(0.75);
    P.layer((g) => D.rect(g, -0.42, box.y0, 0.84, 0.36, 0.06), DW_PAL.stone, { lip: 0.7 });
    P.layer((g) => D.poly(g, [[0.08, box.y0 + box.h * 0.92], [1.42, box.y0 + box.h * 0.79], [1.2, box.y0 + box.h * 0.52], [0.08, box.y0 + box.h * 0.56]]), flagCol, { lip: 0.9, rim: 0.8 });
    P.draw((g) => {
      g.fillStyle = DW_PAL.saffronBright;
      D.ell(g, 0.65, box.y0 + box.h * 0.72, 0.24, 0.22);
      D.ell(g, 0, box.y1 - 0.2, 0.22, 0.22);
    });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.ell(g, 0.65, box.y0 + box.h * 0.72, 0.16, 0.16); });
    P.innerShade(DW_PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return [pts, paint];
}

// Vibrant Cut-Paper Dragon Boat (龙舟) on the river!
export function dragonBoatPiece(hullCol = DW_PAL.red, trimCol = DW_PAL.saffronBright) {
  return P2.drawnPiece((g, ink) => {
    // Sweeping carved dragon hull sitting cleanly on the water line
    g.fillStyle = ink(hullCol);
    D.poly(g, [[-2.5, 0.2], [2.4, 0.2], [2.75, 0.82], [1.9, 0.95], [-1.9, 0.95], [-2.75, 0.78]]);
    // Striped dragon scales along the hull
    g.fillStyle = ink(trimCol, 'print');
    D.rect(g, -2.0, 0.44, 4.0, 0.22, 0.05);
    // Bold Dragon Head Prow on the right!
    g.fillStyle = ink(hullCol);
    D.ell(g, 2.48, 1.38, 0.62, 0.56);
    g.fillStyle = ink(DW_PAL.zongziGreen);
    D.ell(g, 2.15, 1.72, 0.28, 0.24);
    g.fillStyle = ink(trimCol);
    D.ell(g, 2.86, 1.48, 0.28, 0.18);
    g.fillStyle = ink(DW_PAL.cream, 'print');
    D.ell(g, 2.55, 1.54, 0.15, 0.15);
    g.fillStyle = ink(DW_PAL.ink, 'print');
    D.ell(g, 2.58, 1.54, 0.08, 0.08);
    // Sweeping Dragon Tail on the left!
    g.fillStyle = ink(trimCol);
    D.poly(g, [[-2.45, 0.85], [-2.95, 1.78], [-2.32, 1.62], [-2.05, 0.9]]);
    // Cheerful little paper paddlers + bow drum & racing flag!
    g.fillStyle = ink(DW_PAL.woodDark);
    D.rect(g, 1.12, 0.92, 0.54, 0.58, 0.08);
    g.fillStyle = ink(DW_PAL.cream);
    D.ell(g, 1.38, 1.24, 0.22, 0.22);
    for (const rx of [-1.2, -0.4, 0.4]) {
      g.fillStyle = ink(DW_PAL.cobalt);
      D.rect(g, rx - 0.22, 0.92, 0.44, 0.52, 0.1);
      g.fillStyle = ink('#f4dbc0');
      D.ell(g, rx, 1.6, 0.2, 0.2);
      g.fillStyle = ink(trimCol);
      D.rect(g, rx - 0.18, 1.7, 0.36, 0.12, 0.05);
    }
    // Centre team banner mast
    g.fillStyle = ink(DW_PAL.woodDark);
    D.rect(g, -0.06, 0.92, 0.14, 1.68, 0.03);
    g.fillStyle = ink(trimCol);
    D.poly(g, [[0.06, 2.55], [0.95, 2.26], [0.06, 1.92]]);
  }, { w: 6.2, h: 2.8, name: 'dragonBoat' });
}

export function zongziBoathouse({ w = 5.6, d = 4.2, wallH = 3.5, roofH = 2.4, roofCol = DW_PAL.roofSlate, signCol = DW_PAL.zongziGreen, chimney = true, paper, seed = 271, print = {} } = {}) {
  const paintFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(DW_PAL.plaster, 0.06), P2.shade(DW_PAL.plasterWarm, -0.1), 0.55);
    P.felt(0.95);
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.18, 0.02), DW_PAL.stone, { lip: 0.8 });
    P.layer((g) => {
      D.rect(g, box.x0, box.y0, box.w * 0.09, box.h, 0.03);
      D.rect(g, box.x1 - box.w * 0.09, box.y0, box.w * 0.09, box.h, 0.03);
      D.rect(g, box.x0, box.y1 - box.h * 0.15, box.w, box.h * 0.15, 0.03);
    }, DW_PAL.wood, { lip: 0.8 });
    const dw = box.w * 0.25, dh = box.h * 0.58;
    P.layer((g) => D.rect(g, -dw / 2, box.y0, dw, dh, 0.05), DW_PAL.cobalt, { lip: 0.85, rim: 0.75 });
    // Calamus & mugwort protective green bundle hung right above the doorway!
    P.draw((g) => {
      g.fillStyle = DW_PAL.zongziGreen;
      D.poly(g, [[-0.55, box.y0 + dh + 0.05], [0.55, box.y0 + dh + 0.05], [0, box.y0 + dh + 0.42]]);
      g.fillStyle = DW_PAL.red;
      D.rect(g, -0.16, box.y0 + dh + 0.08, 0.32, 0.12, 0.03);
    });
    const winXs = [-box.w * 0.3, box.w * 0.3], wy = box.y0 + box.h * 0.48, wr = Math.min(box.w * 0.12, box.h * 0.18);
    P.layer((g) => { for (const wx of winXs) D.rect(g, wx - wr, wy - wr * 0.85, wr * 2, wr * 1.7, 0.08); }, DW_PAL.woodDark, { lip: 0.75 });
    P.draw((g) => {
      for (const wx of winXs) {
        g.fillStyle = DW_PAL.glow;
        D.rect(g, wx - wr * 0.82, wy - wr * 0.68, wr * 1.64, wr * 1.36, 0.04);
      }
      g.fillStyle = signCol;
      D.rect(g, -box.w * 0.22, box.y1 - box.h * 0.25, box.w * 0.44, box.h * 0.14, 0.05);
      g.strokeStyle = DW_PAL.saffronBright; g.lineWidth = 0.04;
      g.strokeRect(-box.w * 0.2, box.y1 - box.h * 0.23, box.w * 0.4, box.h * 0.1);
    });
    P.glow((g) => {
      g.fillStyle = '#ffffff';
      for (const wx of winXs) D.rect(g, wx - wr * 0.74, wy - wr * 0.6, wr * 1.48, wr * 1.2, 0.04);
    });
    P.innerShade(DW_PAL.ink, { alpha: 0.22, blurPx: 10 });
  };
  const paintGable = (P) => {
    const { box } = P;
    P.gradient(P2.shade(DW_PAL.plaster, 0.04), P2.shade(DW_PAL.plasterWarm, -0.12), 0.5);
    P.felt(0.9);
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.14, 0.02), DW_PAL.stone, { lip: 0.7 });
    const cx = (box.x0 + box.x1) / 2, wy = box.y0 + wallH * 0.54;
    P.layer((g) => D.rect(g, cx - 0.5, wy - 0.44, 1.0, 0.88, 0.08), DW_PAL.woodDark, { lip: 0.7 });
    P.draw((g) => { g.fillStyle = DW_PAL.glow; D.rect(g, cx - 0.38, wy - 0.32, 0.76, 0.64, 0.04); });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.rect(g, cx - 0.34, wy - 0.28, 0.68, 0.56, 0.04); });
    P.innerShade(DW_PAL.ink, { alpha: 0.24, blurPx: 9 });
  };
  const paintRoof = (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.12), P2.shade(roofCol, -0.14), 0.5);
    P.felt(0.9);
    P2.scallopTiles(P, box, { color: roofCol, rows: 6 });
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.13, 0.02), DW_PAL.saffron, { lip: 0.9 });
    P.innerShade(DW_PAL.ink, { alpha: 0.22, blurPx: 8 });
  };
  const g = boxFold({ w, d, wallH, roofH, overhang: 0.38, paper, seed, print, paints: { front: paintFront, gable: paintGable, roof: paintRoof } });
  if (chimney) {
    const cw = w * 0.13, chH = roofH * 0.62;
    const ch = makeCard(P2.shape.rect(cw, chH), {
      paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 17,
      folds: ['bottom'], pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
      paint: (P) => {
        P.gradient(DW_PAL.stone, DW_PAL.stoneDark, 0.5);
        P.marks('brick', { color: DW_PAL.ink, alpha: 0.36, size: 0.13 });
        P.layer((gg) => D.rect(gg, P.box.x0 - 0.05, P.box.y1 - 0.24, P.box.w + 0.1, 0.25, 0.03), DW_PAL.roofSlate, { lip: 0.7 });
      },
    });
    ch.position.set(-w * 0.24, -roofH * 0.15, 0);
    g.userData.ridge.add(ch);
    g.userData.chimneyTop = { object: ch, offset: [0, chH * 1.05, 0] };
  }
  return g;
}

export function quYuanPavilion({ r = 2.6, h = 3.1, roofH = 2.6, paper, seed = 288, print = {} } = {}) {
  const fp = P2.shape.ngon(8, r);
  const paintWall = (i) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(DW_PAL.cobalt, i % 2 ? 0.06 : -0.06), DW_PAL.cobaltDark, 0.55);
    P.felt(0.85);
    P.layer((g) => D.rect(g, box.x0 + box.w * 0.16, box.y0 + box.h * 0.26, box.w * 0.68, box.h * 0.56, 0.06), DW_PAL.glow, { lip: 0.7 });
    P.draw((g) => {
      g.strokeStyle = DW_PAL.cobaltDark; g.lineWidth = 0.08;
      g.strokeRect(box.x0 + box.w * 0.18, box.y0 + box.h * 0.28, box.w * 0.64, box.h * 0.52);
      g.fillStyle = DW_PAL.saffron;
      D.rect(g, box.x0, box.y0 + box.h * 0.17, box.w, box.h * 0.08, 0.02);
    });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.rect(g, box.x0 + box.w * 0.2, box.y0 + box.h * 0.3, box.w * 0.6, box.h * 0.48, 0.04); });
    P.innerShade(DW_PAL.ink, { alpha: 0.24, blurPx: 8 });
  };
  const paintRoof = (P) => {
    P.gradient(P2.shade(DW_PAL.roofJade, 0.12), P2.shade(DW_PAL.roofJade, -0.16), 0.5);
    P.felt(0.85);
    P2.scallopTiles(P, P.box, { color: DW_PAL.roofJade, rows: 5 });
    P.layer((g) => D.rect(g, P.box.x0 - 0.1, P.box.y0, P.box.w + 0.2, P.box.h * 0.11, 0.02), DW_PAL.saffronBright, { lip: 0.85 });
    P.innerShade(DW_PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return prismFold(fp, { h, roof: 'pyramid', roofH, center: true, paper, seed, print, paints: { wall: [paintWall(0), paintWall(1)], roof: paintRoof } });
}

export function zongziPotStallPiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(DW_PAL.wood);
    D.rect(g, -1.1, 0.2, 2.2, 0.92, 0.08);
    g.fillStyle = ink(DW_PAL.woodDark);
    D.rect(g, -0.98, 0, 0.26, 0.35, 0.04);
    D.rect(g, 0.72, 0, 0.26, 0.35, 0.04);
    g.fillStyle = ink(DW_PAL.red);
    D.rect(g, -0.78, 0.38, 1.56, 0.58, 0.06);
    // Big bamboo-wrapped triangular Pyramid Zongzi heaped on top!
    g.fillStyle = ink(DW_PAL.zongziGreen);
    D.poly(g, [[-0.9, 1.1], [-0.3, 1.98], [0.22, 1.1]]);
    D.poly(g, [[-0.1, 1.1], [0.46, 2.04], [0.96, 1.1]]);
    g.fillStyle = ink(DW_PAL.cream, 'print');
    D.rect(g, -0.6, 1.42, 0.52, 0.08, 0.02);
    D.rect(g, 0.16, 1.46, 0.56, 0.08, 0.02);
  }, { w: 2.5, h: 2.25, name: 'zongziStall' });
}

export function sachetStallPiece() {
  return P2.drawnPiece((g, ink) => {
    // Timber market stall with five-color silk threads & fragrant sachets!
    g.fillStyle = ink(DW_PAL.woodDark);
    D.rect(g, -1.18, 0, 0.22, 2.25, 0.04);
    D.rect(g, 0.96, 0, 0.22, 2.25, 0.04);
    D.rect(g, -1.25, 0.85, 2.5, 0.26, 0.05);
    g.fillStyle = ink(DW_PAL.cobalt);
    D.poly(g, [[-1.36, 2.08], [1.36, 2.08], [1.14, 2.56], [-1.14, 2.56]]);
    // Colorful five-color hanging fragrant sachets (connected via beam)
    const cols = [DW_PAL.red, DW_PAL.saffronBright, DW_PAL.zongziGreen, DW_PAL.cobalt, DW_PAL.lotusPink];
    cols.forEach((c, i) => {
      const sx = -0.8 + i * 0.4;
      g.fillStyle = ink(DW_PAL.saffron);
      D.rect(g, sx - 0.05, 1.48, 0.1, 0.62, 0.02);
      g.fillStyle = ink(c);
      D.poly(g, [[sx, 1.72], [sx + 0.18, 1.46], [sx, 1.2], [sx - 0.18, 1.46]]);
    });
    // Table skirt
    g.fillStyle = ink(DW_PAL.saffron);
    D.rect(g, -0.96, 0.14, 1.92, 0.74, 0.06);
    g.fillStyle = ink(DW_PAL.red, 'print');
    D.rect(g, -0.78, 0.34, 1.56, 0.22, 0.04);
  }, { w: 2.9, h: 2.75, name: 'sachetStall' });
}

export function riverTurtlePiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(DW_PAL.zongziGreen);
    D.ell(g, 0, 0.44, 0.68, 0.38);
    g.fillStyle = ink(DW_PAL.reedBright);
    D.ell(g, 0.68, 0.46, 0.24, 0.18);
    D.rect(g, -0.45, 0, 0.24, 0.28, 0.07);
    D.rect(g, 0.22, 0, 0.24, 0.28, 0.07);
    g.fillStyle = ink(DW_PAL.saffron, 'print');
    D.ell(g, 0, 0.5, 0.36, 0.2);
    g.fillStyle = ink(DW_PAL.ink, 'print');
    D.ell(g, 0.76, 0.5, 0.05, 0.05);
  }, { w: 2.0, h: 1.0, name: 'riverTurtle' });
}

// ============================================================================
// SECTION 4: ZHONGQIU / MID-AUTUMN FESTIVAL (中秋节) ART
// ============================================================================

export function osmanthusTreePiece(r, variant = 0) {
  const h = 7.2 + (variant % 3) * 0.6;
  const w = h * 0.84;
  const rx = w / 2, ry = (h * 0.72) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 7 + (variant % 3), depth: 0.16, wobble: 0.05, stalk: { w: w * 0.22, base: 0 } }),
    r
  );
  const col = variant % 2 ? ZQ_PAL.osmanthusLeaf : '#637d52';
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.26;
    P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.16), 0.6);
    P.felt(0.9);
    P.layer((g) => {
      const T = box.w * 0.14;
      P2.fillLimb(g, cx, box.y0 - 0.1, cx + 0.18, box.y0 + box.h * 0.32, cx, box.y0 + box.h * 0.55, T, T * 0.5);
      for (const ang of [-0.9, -0.35, 0.35, 0.9]) {
        const ex = cx + Math.sin(ang) * box.w * 0.38;
        const ey = box.y0 + box.h * 0.55 + Math.cos(ang) * box.h * 0.34;
        P2.fillLimb(g, cx, box.y0 + box.h * 0.52, (cx + ex) / 2, (box.y0 + box.h * 0.52 + ey) / 2, ex, ey, T * 0.34, T * 0.11);
      }
    }, ZQ_PAL.woodDark, { lip: 0.7, depth: 0.85 });
    // Fragrant golden osmanthus flower clusters (桂花) — bold & bright against green!
    P.layer((g) => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + pr() * 0.4;
        const rr = 0.18 + pr() * 0.66;
        const bx = cx + Math.cos(a) * rx * rr;
        const by = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.8;
        plumFlower(g, bx, by, box.w * (0.078 + pr() * 0.022), i % 2 ? ZQ_PAL.osmanthusBright : ZQ_PAL.osmanthus, ZQ_PAL.cream);
      }
    }, ZQ_PAL.osmanthusBright, { lip: 0.95, depth: 0.85 });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.24, blurPx: 9 });
  };
  return [pts, paint];
}

// Silver-Indigo Moon Palace Tree (广寒银桂 / 紫檀月树 — deep indigo-plum crown with silver & golden moon blooms!)
export function autumnMaplePiece(r, variant = 0) {
  const h = 6.9 + (variant % 3) * 0.6;
  const w = h * 0.82;
  const rx = w / 2, ry = (h * 0.7) / 2, cy = h - ry;
  const pts = P2.roughen(
    P2.shape.radial(r, { cx: 0, cy, rx, ry, lobes: 7 + (variant % 2), depth: 0.16, wobble: 0.05, stalk: { w: w * 0.22, base: 0 } }),
    r
  );
  const col = [ZQ_PAL.roofIndigo, ZQ_PAL.mapleRed, ZQ_PAL.roofBronze][variant % 3];
  const paint = (P) => {
    const { box, r: pr } = P;
    const cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.28;
    P.gradient(P2.shade(col, 0.16), P2.shade(col, -0.14), 0.6);
    P.felt(0.9);
    P.layer((g) => {
      P2.fillLimb(g, cx, box.y0 - 0.1, cx - 0.16, box.y0 + box.h * 0.3, cx, box.y0 + box.h * 0.54, box.w * 0.14, box.w * 0.07);
    }, ZQ_PAL.woodDark, { lip: 0.7, depth: 0.85 });
    P.layer((g) => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + pr() * 0.4;
        const rr = 0.18 + pr() * 0.66;
        const lx = cx + Math.cos(a) * rx * rr;
        const ly = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.78;
        g.fillStyle = i % 2 ? P2.shade(col, 0.24) : ZQ_PAL.jade;
        P2.fillLeaf(g, lx, ly, box.w * 0.18, a + 0.5, 0.36);
      }
    }, ZQ_PAL.jade, { lip: 0.8, depth: 0.8 });
    // Luminous silver-cream & golden full-moon blossoms!
    P.layer((g) => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + pr() * 0.35;
        const rr = 0.18 + pr() * 0.6;
        const bx = cx + Math.cos(a) * rx * rr;
        const by = cy0 + (box.y1 - cy0) * 0.52 + Math.sin(a) * ry * rr * 0.76;
        plumFlower(g, bx, by, box.w * (0.075 + pr() * 0.02), i % 2 ? ZQ_PAL.moonGold : ZQ_PAL.cream, ZQ_PAL.osmanthus);
      }
    }, ZQ_PAL.moonGold, { lip: 0.95, depth: 0.85 });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.24, blurPx: 9 });
  };
  return [pts, paint];
}

export function autumnBushSpec(r, variant = 0) {
  const w = 4.5 + (variant % 3) * 0.5;
  const backPts = P2.roughen(P2.shape.mound(r, { w, h: w * 0.42, lobes: 6, depth: 0.16 }), r);
  const frontPts = P2.roughen(P2.shape.mound(r, { w: w * 0.74, h: w * 0.3, lobes: 5, depth: 0.14 }), r);
  const paintBack = (P) => {
    P.gradient(ZQ_PAL.roofIndigo, P2.shade(ZQ_PAL.roofIndigo, -0.16), 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 9; i++) {
        const x = P.box.x0 + P.box.w * (0.14 + P.r() * 0.72);
        const y = P.box.y0 + P.box.h * (0.22 + P.r() * 0.6);
        g.fillStyle = ZQ_PAL.osmanthusLeaf;
        P2.fillLeaf(g, x, y, P.box.w * 0.16, (P.r() - 0.5) * 1.5, 0.34);
      }
    }, ZQ_PAL.osmanthusLeaf, { lip: 0.7, depth: 0.7 });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.25, blurPx: 8 });
  };
  const paintFront = (P) => {
    P.gradient(ZQ_PAL.jade, ZQ_PAL.osmanthusLeaf, 0.5);
    P.felt(0.8);
    P.layer((g) => {
      for (let i = 0; i < 7; i++) {
        const x = P.box.x0 + P.box.w * (0.15 + (i / 6) * 0.7);
        const y = P.box.y0 + P.box.h * (0.36 + P.r() * 0.42);
        plumFlower(g, x, y, P.box.w * 0.088, i % 2 ? ZQ_PAL.moonGold : ZQ_PAL.osmanthusBright, ZQ_PAL.roofIndigo);
      }
    }, ZQ_PAL.moonGold, { lip: 0.9, depth: 0.8 });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.2, blurPx: 6 });
  };
  return { w, backPts, frontPts, paintBack, paintFront };
}

// Walk-Through Circular Chinese Moon Gate (月亮门 — Chang'e & Jade Rabbit Shrine!)
export function moonGateArch({ paper, seed = 341, print = {} } = {}) {
  const g = new THREE.Group();
  const base = { paper, thickness: 0.11, edgeWidth: 0.07, back: 'mirror', pxPerUnit: print.pxPerUnit ?? 48, effects: print.effects ?? 1 };
  // Outer plaster courtyard wall with upturned indigo eaves & a wide walk-through circular moon arch!
  const pts = [
    [-4.3, 0], [-2.15, 0], [-2.35, 1.3], [-2.15, 2.75], [-1.3, 3.85], [0, 4.25],
    [1.3, 3.85], [2.15, 2.75], [2.35, 1.3], [2.15, 0], [4.3, 0],
    [4.3, 4.9], [4.9, 5.4], [4.4, 6.0], [2.4, 6.4], [0, 6.9],
    [-2.4, 6.4], [-4.4, 6.0], [-4.9, 5.4], [-4.3, 4.9],
  ];
  const paint = (P) => {
    P.gradient(ZQ_PAL.plaster, ZQ_PAL.plasterWarm, 0.55);
    P.felt(0.92);
    P.layer((gg) => {
      D.rect(gg, -4.25, 0, 2.05, 0.72, 0.06);
      D.rect(gg, 2.2, 0, 2.05, 0.72, 0.06);
    }, ZQ_PAL.stone, { lip: 0.75 });
    // Painted persimmon-gold trim around the circular moon opening
    P.draw((gg) => {
      gg.strokeStyle = ZQ_PAL.persimmon;
      gg.lineWidth = 0.28;
      gg.beginPath();
      gg.arc(0, 1.9, 2.38, -Math.PI * 0.12, Math.PI * 1.12);
      gg.stroke();
      // Decorative golden osmanthus medallions on left & right wall cheeks
      plumFlower(gg, -3.25, 2.5, 0.55, ZQ_PAL.osmanthusBright, ZQ_PAL.persimmon);
      plumFlower(gg, 3.25, 2.5, 0.55, ZQ_PAL.osmanthusBright, ZQ_PAL.persimmon);
    });
    // Indigo-slate tiled upturned roof coping
    P.layer((gg) => D.poly(gg, [[-4.85, 5.1], [4.85, 5.1], [3.4, 6.1], [0, 6.85], [-3.4, 6.1]]), ZQ_PAL.roofIndigo, { lip: 0.9, rim: 0.8 });
    P2.scallopTiles(P, { x0: -4.8, x1: 4.8, y0: 5.1, y1: 6.8 }, { color: ZQ_PAL.roofIndigo, rows: 3 });
    // Glowing golden Full-Moon plaque above the arch!
    P.layer((gg) => D.ell(gg, 0, 4.95, 0.68, 0.68), ZQ_PAL.moonGold, { lip: 0.9 });
    P.layer((gg) => {
      D.ell(gg, -1.75, 4.25, 0.38, 0.34);
      D.ell(gg, 1.75, 4.25, 0.38, 0.34);
    }, ZQ_PAL.persimmon, { lip: 0.85 });
    P.glow((gg) => {
      gg.fillStyle = '#ffffff';
      D.ell(gg, 0, 4.95, 0.54, 0.54);
      D.ell(gg, -1.75, 4.25, 0.28, 0.25);
      D.ell(gg, 1.75, 4.25, 0.28, 0.25);
    });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.24, blurPx: 10 });
  };
  g.add(makeCard(pts, { ...base, seed, paint, folds: ['bottom'] }));

  const buttressPts = [[0, 0], [1.5, 0], [1.2, 2.0], [0.6, 3.8], [0, 4.4]];
  const bPaint = (P) => {
    P.gradient(ZQ_PAL.plasterWarm, ZQ_PAL.stone, 0.5);
    P.felt(0.7);
    P.layer((gg) => D.rect(gg, 0, 0, 1.45, 0.7, 0.05), ZQ_PAL.stoneDark, { lip: 0.7 });
  };
  const struts = [];
  for (const sx of [-3.3, 3.3]) {
    const pv = new THREE.Group();
    pv.position.set(sx, 0, -0.1);
    pv.add(makeCard(buttressPts, { ...base, seed: seed + (sx > 0 ? 7 : 13), paint: bPaint, folds: ['bottom', 'left'] }));
    g.add(pv); struts.push(pv);
  }
  g.userData.follow = (p) => {
    const e = smooth01(0.15, 0.85, p);
    for (const s of struts) s.rotation.y = (Math.PI / 2) * e;
  };
  g.userData.follow(1);
  return g;
}

export function mooncakeBakeryHouse({ w = 5.6, d = 4.3, wallH = 3.5, roofH = 2.5, roofCol = ZQ_PAL.roofIndigo, signCol = ZQ_PAL.persimmon, chimney = true, paper, seed = 371, print = {} } = {}) {
  const paintFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(ZQ_PAL.plaster, 0.07), P2.shade(ZQ_PAL.plasterWarm, -0.1), 0.55);
    P.felt(0.95);
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.18, 0.02), ZQ_PAL.stone, { lip: 0.8 });
    P.layer((g) => {
      D.rect(g, box.x0, box.y0, box.w * 0.09, box.h, 0.03);
      D.rect(g, box.x1 - box.w * 0.09, box.y0, box.w * 0.09, box.h, 0.03);
      D.rect(g, box.x0, box.y1 - box.h * 0.16, box.w, box.h * 0.16, 0.03);
    }, ZQ_PAL.wood, { lip: 0.8 });
    const dw = box.w * 0.24, dh = box.h * 0.58;
    P.layer((g) => D.rect(g, -dw / 2, box.y0, dw, dh, 0.05), ZQ_PAL.mapleDark, { lip: 0.85, rim: 0.8 });
    const winXs = [-box.w * 0.3, box.w * 0.3], wy = box.y0 + box.h * 0.48, wr = Math.min(box.w * 0.12, box.h * 0.19);
    P.layer((g) => { for (const wx of winXs) D.ell(g, wx, wy, wr * 1.14, wr * 1.14); }, ZQ_PAL.woodDark, { lip: 0.8 });
    P.draw((g) => {
      for (const wx of winXs) {
        g.fillStyle = ZQ_PAL.glow;
        D.ell(g, wx, wy, wr * 0.94, wr * 0.94);
        g.strokeStyle = ZQ_PAL.woodDark; g.lineWidth = 0.05;
        g.beginPath(); g.moveTo(wx - wr, wy); g.lineTo(wx + wr, wy); g.moveTo(wx, wy - wr); g.lineTo(wx, wy + wr); g.stroke();
      }
      // Golden mooncake bakery plaque
      g.fillStyle = signCol;
      D.rect(g, -box.w * 0.22, box.y1 - box.h * 0.26, box.w * 0.44, box.h * 0.15, 0.05);
      g.fillStyle = ZQ_PAL.moonGold;
      D.ell(g, 0, box.y1 - box.h * 0.185, 0.22, 0.2);
    });
    P.glow((g) => {
      g.fillStyle = '#ffffff';
      for (const wx of winXs) D.ell(g, wx, wy, wr * 0.84, wr * 0.84);
      D.ell(g, 0, box.y1 - box.h * 0.185, 0.16, 0.15);
    });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.22, blurPx: 10 });
  };
  const paintGable = (P) => {
    const { box } = P;
    P.gradient(P2.shade(ZQ_PAL.plaster, 0.04), P2.shade(ZQ_PAL.plasterWarm, -0.14), 0.5);
    P.felt(0.9);
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.14, 0.02), ZQ_PAL.stone, { lip: 0.7 });
    const cx = (box.x0 + box.x1) / 2, wy = box.y0 + wallH * 0.54;
    P.layer((g) => D.ell(g, cx, wy, 0.5, 0.5), ZQ_PAL.woodDark, { lip: 0.7 });
    P.draw((g) => { g.fillStyle = ZQ_PAL.glow; D.ell(g, cx, wy, 0.38, 0.38); });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.ell(g, cx, wy, 0.32, 0.32); });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.24, blurPx: 9 });
  };
  const paintRoof = (P) => {
    const { box } = P;
    P.gradient(P2.shade(roofCol, 0.12), P2.shade(roofCol, -0.14), 0.5);
    P.felt(0.9);
    P2.scallopTiles(P, box, { color: roofCol, rows: 6 });
    P.layer((g) => D.rect(g, box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.13, 0.02), ZQ_PAL.osmanthus, { lip: 0.9 });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.22, blurPx: 8 });
  };
  const g = boxFold({ w, d, wallH, roofH, overhang: 0.38, paper, seed, print, paints: { front: paintFront, gable: paintGable, roof: paintRoof } });
  if (chimney) {
    const cw = w * 0.13, chH = roofH * 0.65;
    const ch = makeCard(P2.shape.rect(cw, chH), {
      paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seed + 17,
      folds: ['bottom'], pxPerUnit: print.pxPerUnit ?? 44, effects: print.effects ?? 1,
      paint: (P) => {
        P.gradient(ZQ_PAL.stone, ZQ_PAL.stoneDark, 0.5);
        P.marks('brick', { color: ZQ_PAL.ink, alpha: 0.38, size: 0.13 });
        P.layer((gg) => D.rect(gg, P.box.x0 - 0.05, P.box.y1 - 0.25, P.box.w + 0.1, 0.26, 0.03), ZQ_PAL.roofIndigo, { lip: 0.7 });
      },
    });
    ch.position.set(-w * 0.24, -roofH * 0.15, 0);
    g.userData.ridge.add(ch);
    g.userData.chimneyTop = { object: ch, offset: [0, chH * 1.05, 0] };
  }
  return g;
}

export function moonViewingPavilion({ r = 2.7, h = 3.2, roofH = 2.7, paper, seed = 388, print = {} } = {}) {
  const fp = P2.shape.ngon(8, r);
  const paintWall = (i) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(ZQ_PAL.wood, i % 2 ? 0.06 : -0.06), ZQ_PAL.woodDark, 0.55);
    P.felt(0.85);
    P.layer((g) => D.rect(g, box.x0 + box.w * 0.16, box.y0 + box.h * 0.26, box.w * 0.68, box.h * 0.56, 0.06), ZQ_PAL.moonGold, { lip: 0.7 });
    P.draw((g) => {
      g.strokeStyle = ZQ_PAL.woodDark; g.lineWidth = 0.08;
      g.strokeRect(box.x0 + box.w * 0.18, box.y0 + box.h * 0.28, box.w * 0.64, box.h * 0.52);
      g.fillStyle = ZQ_PAL.osmanthus;
      D.rect(g, box.x0, box.y0 + box.h * 0.17, box.w, box.h * 0.08, 0.02);
    });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.rect(g, box.x0 + box.w * 0.2, box.y0 + box.h * 0.3, box.w * 0.6, box.h * 0.48, 0.04); });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.24, blurPx: 8 });
  };
  const paintRoof = (P) => {
    P.gradient(P2.shade(ZQ_PAL.roofIndigo, 0.12), P2.shade(ZQ_PAL.roofIndigo, -0.14), 0.5);
    P.felt(0.85);
    P2.scallopTiles(P, P.box, { color: ZQ_PAL.roofIndigo, rows: 5 });
    P.layer((g) => D.rect(g, P.box.x0 - 0.1, P.box.y0, P.box.w + 0.2, P.box.h * 0.11, 0.02), ZQ_PAL.osmanthusBright, { lip: 0.85 });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return prismFold(fp, { h, roof: 'pyramid', roofH, center: true, paper, seed, print, paints: { wall: [paintWall(0), paintWall(1)], roof: paintRoof } });
}

export function rabbitLanternPolePiece(r, variant = 0) {
  const h = 4.6 + (variant % 2) * 0.55;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.44, 0, 0.88, 0.38, 0.08);
    D.rect(g, -0.18, 0, 0.36, h * 0.78, 0.05);
    D.ell(g, 0, h * 0.75, 0.72, 0.6);
    D.ell(g, -0.26, h * 0.9, 0.2, 0.42);
    D.ell(g, 0.26, h * 0.9, 0.2, 0.42);
  }, { w: 2.1, h: h + 0.65, name: 'rabbitLanternPole' });
  const paint = (P) => {
    const { box } = P;
    const cx = (box.x0 + box.x1) / 2, ly = box.y0 + box.h * 0.69;
    P.fill(ZQ_PAL.woodDark);
    P.felt(0.75);
    P.layer((g) => D.rect(g, cx - 0.44, box.y0, 0.88, 0.36, 0.06), ZQ_PAL.stone, { lip: 0.7 });
    P.layer((g) => {
      D.ell(g, cx, ly, 0.66, 0.54);
      D.ell(g, cx - 0.25, ly + 0.56, 0.18, 0.38);
      D.ell(g, cx + 0.25, ly + 0.56, 0.18, 0.38);
    }, variant % 2 ? ZQ_PAL.moonGold : ZQ_PAL.osmanthusBright, { lip: 0.95, rim: 0.8 });
    P.draw((g) => {
      g.fillStyle = ZQ_PAL.persimmon;
      D.ell(g, cx - 0.25, ly + 0.56, 0.08, 0.22);
      D.ell(g, cx + 0.25, ly + 0.56, 0.08, 0.22);
      g.fillStyle = ZQ_PAL.ink;
      D.ell(g, cx - 0.18, ly + 0.06, 0.07, 0.08);
      D.ell(g, cx + 0.18, ly + 0.06, 0.07, 0.08);
    });
    P.glow((g) => { g.fillStyle = '#ffffff'; D.ell(g, cx, ly, 0.5, 0.4); });
    P.innerShade(ZQ_PAL.ink, { alpha: 0.22, blurPx: 6 });
  };
  return [pts, paint];
}

export function mooncakeTablePiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(ZQ_PAL.wood);
    D.rect(g, -1.15, 0, 0.24, 1.05, 0.04);
    D.rect(g, 0.91, 0, 0.24, 1.05, 0.04);
    D.rect(g, -1.32, 0.92, 2.64, 0.3, 0.06);
    g.fillStyle = ink(ZQ_PAL.roofIndigo);
    D.rect(g, -0.95, 0.26, 1.9, 0.68, 0.06);
    g.fillStyle = ink(ZQ_PAL.moonGold);
    D.ell(g, 0, 0.6, 0.28, 0.28);
    // Golden mooncakes & teapot on table!
    g.fillStyle = ink(ZQ_PAL.mooncake);
    D.ell(g, -0.58, 1.38, 0.28, 0.22);
    D.ell(g, 0.0, 1.42, 0.3, 0.24);
    g.fillStyle = ink(ZQ_PAL.osmanthusBright, 'print');
    D.ell(g, -0.58, 1.4, 0.16, 0.12);
    D.ell(g, 0.0, 1.44, 0.18, 0.14);
    g.fillStyle = ink(ZQ_PAL.persimmon);
    D.ell(g, 0.68, 1.45, 0.3, 0.28);
    D.rect(g, 0.54, 1.66, 0.28, 0.12, 0.04);
  }, { w: 2.8, h: 2.0, name: 'mooncakeTable' });
}

export function moonTelescopePiece() {
  return P2.drawnPiece((g, ink) => {
    // Brass-and-wood moon-gazing astrolabe & incense table on the terrace!
    g.fillStyle = ink(ZQ_PAL.woodDark);
    D.poly(g, [[-0.85, 0], [-0.52, 0], [-0.15, 1.35], [-0.38, 1.35]]);
    D.poly(g, [[0.85, 0], [0.52, 0], [0.15, 1.35], [0.38, 1.35]]);
    D.rect(g, -0.18, 0.3, 0.36, 1.3, 0.05);
    g.fillStyle = ink(ZQ_PAL.osmanthus);
    D.ell(g, 0, 1.72, 0.62, 0.62);
    g.fillStyle = ink(ZQ_PAL.roofIndigo);
    D.ell(g, 0, 1.72, 0.44, 0.44);
    g.fillStyle = ink(ZQ_PAL.moonGold);
    D.ell(g, 0.08, 1.76, 0.26, 0.26);
  }, { w: 2.2, h: 2.55, name: 'moonAstrolabe' });
}

export function jadeMortarPiece() {
  return P2.drawnPiece((g, ink) => {
    // Jade Rabbit & Herbal Mortar Shrine Prop!
    g.fillStyle = ink(ZQ_PAL.stone);
    D.rect(g, -0.95, 0, 1.9, 0.42, 0.08);
    g.fillStyle = ink(ZQ_PAL.jade);
    D.poly(g, [[-0.52, 0.38], [0.52, 0.38], [0.68, 1.15], [-0.68, 1.15]]);
    g.fillStyle = ink(ZQ_PAL.moonGold);
    D.rect(g, -0.14, 0.95, 0.28, 0.85, 0.08);
    g.fillStyle = ink(ZQ_PAL.osmanthusBright);
    D.ell(g, -0.58, 1.34, 0.22, 0.22);
    D.ell(g, 0.58, 1.34, 0.22, 0.22);
  }, { w: 2.2, h: 2.0, name: 'jadeMortar' });
}

export function autumnCranePiece() {
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(ZQ_PAL.woodDark);
    D.rect(g, -0.18, 0, 0.14, 0.78, 0.04);
    D.rect(g, 0.12, 0, 0.14, 0.78, 0.04);
    g.fillStyle = ink(ZQ_PAL.cream);
    D.ell(g, 0, 0.98, 0.54, 0.34);
    D.rect(g, 0.24, 1.08, 0.2, 0.62, 0.08);
    D.ell(g, 0.38, 1.72, 0.22, 0.18);
    g.fillStyle = ink(ZQ_PAL.ink);
    D.poly(g, [[-0.48, 0.92], [-0.88, 0.76], [-0.4, 1.16]]);
    g.fillStyle = ink(ZQ_PAL.mapleRed);
    D.ell(g, 0.38, 1.88, 0.11, 0.09);
    g.fillStyle = ink(ZQ_PAL.osmanthus);
    D.poly(g, [[0.52, 1.78], [0.88, 1.7], [0.52, 1.64]]);
  }, { w: 2.1, h: 2.1, name: 'autumnCrane' });
}
