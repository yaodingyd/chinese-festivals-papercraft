// sections.js — Four Traditional Chinese Festivals (中国四大传统节日) 3D Papercraft Worlds:
// 1. cny       — Spring Festival / Chinese New Year (春节)
// 2. qingming  — Qingming / Tomb-Sweeping & Spring Outing (清明节)
// 3. duanwu    — Duanwu / Dragon Boat Festival (端午节)
// 4. zhongqiu  — Zhongqiu / Mid-Autumn Festival (中秋节)
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import {
  PAL, plumTreePiece, kumquatTreePiece, bambooPiece, blossomBushSpec, blossomBushFromStamp,
  scholarRockPiece, lanternPolePiece, paifangGate, cnyCourtyardHouse, teaPavilion,
  cnyBridge, drumStage, festivalDrumPiece, lionHeadPiece, dumplingCartPiece,
  firecrackerRackPiece, calligraphyTablePiece, screenWallPiece, jadeRabbitPiece,
  luckyPuppyPiece, lotusLanternBoatPiece, luckyCoinNode, farHillPiece, createLittleBao,
} from './cny-art.js';
import {
  QM_PAL, DW_PAL, ZQ_PAL,
  buildArchedBridge, buildWalkableDeck, festivalCollectibleNode, themedHillPiece,
  willowTreePiece, peachBlossomTreePiece, cypressTreePiece, springBushSpec, mossRockPiece,
  qingmingCottage, willowPavilion, memorialStelePiece, swallowKitePolePiece, qingtuanCartPiece,
  stoneLanternPiece, springDeerPiece, brookDuckPiece,
  banyanTreePiece, zongziBambooTreePiece, reedClumpPiece, riverBushSpec, riverBannerPolePiece, dragonBoatPiece,
  zongziBoathouse, quYuanPavilion, zongziPotStallPiece, sachetStallPiece, riverTurtlePiece,
  osmanthusTreePiece, autumnMaplePiece, autumnBushSpec, moonGateArch, mooncakeBakeryHouse,
  moonViewingPavilion, rabbitLanternPolePiece, mooncakeTablePiece, moonTelescopePiece,
  jadeMortarPiece, autumnCranePiece,
} from './festivals-art.js';

// ---- Shared Geometry Helpers ------------------------------------------------
const mainLaneCtrl = [
  [12, 16], [8.5, 9.5], [5.2, 4.2], [3.5, -1.2], [2.4, -7.2],
  [5.2, -13.0], [10.5, -16.2], [17.0, -21.5], [22.0, -32.0],
];
const westLaneCtrl = [
  [2.6, -7.2], [-2.5, -9.8], [-7.2, -12.6], [-11.5, -14.2], [-16.2, -17.0], [-22.0, -23.0],
];
const mainLane = P2.pathLine(mainLaneCtrl, { step: 0.45 });
const westLane = P2.pathLine(westLaneCtrl, { step: 0.45 });

// The lane shapes every district reuses (offset per district in the grand map).
export const LANE_CTRL = { main: mainLaneCtrl, west: westLaneCtrl };

const makePondHelpers = (POND) => {
  const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
  const pondOutline = (k = 1) => Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const w = 1 + 0.06 * Math.sin(a * 3 + 0.6) + 0.04 * Math.cos(a * 5);
    return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w];
  });
  return { inPond, pondOutline };
};

const HERO_START = [6.4, 4.6];

// ---- Festival Metadata (order of the 4 Great Traditional Chinese Festivals) -
export const SECTION_ORDER = ['cny', 'qingming', 'duanwu', 'zhongqiu'];

export const SECTIONS_META = {
  cny: {
    id: 'cny',
    index: 1,
    tabIcon: '🧧',
    tabName: 'Spring Festival',
    tabZh: '春节',
    title: "Little Bao's Spring Festival",
    zh: '春节 · Chūnjié',
    season: 'Winter → Early Spring',
    collectibleIcon: '🪙',
    collectibleName: 'Lucky Gold Coins',
    dayLabel: '☀ Day',
    nightLabel: '🏮 Dusk',
    dayLong: '☀ Switch to Sunny Day',
    nightLong: '🏮 Switch to Lantern Evening',
    hint: 'Click the courtyard or use Arrows / WASD · Space at glowing stations · Keys 1–4 switch festivals · P for Passport',
  },
  qingming: {
    id: 'qingming',
    index: 2,
    tabIcon: '🪁',
    tabName: 'Qingming',
    tabZh: '清明',
    title: "Little Bao's Qingming Outing",
    zh: '清明节 · Qīngmíng Jié',
    season: 'Fresh April Spring',
    collectibleIcon: '🌿',
    collectibleName: 'Spring Willow Charms',
    dayLabel: '☀ Morning',
    nightLabel: '🌧 Dusk',
    dayLong: '☀ Switch to Spring Morning',
    nightLong: '🌧 Switch to Misty Apricot Dusk',
    hint: 'Explore the spring hillside with click or Arrows / WASD · Space at stations · Keys 1–4 switch festivals · P for Passport',
  },
  duanwu: {
    id: 'duanwu',
    index: 3,
    tabIcon: '🐉',
    tabName: 'Duanwu',
    tabZh: '端午',
    title: "Little Bao's Dragon Boat Regatta",
    zh: '端午节 · Duānwǔ Jié',
    season: 'Lush Early Summer',
    collectibleIcon: '🧵',
    collectibleName: 'Five-Color Lucky Charms',
    dayLabel: '☀ Sun',
    nightLabel: '🌅 Sunset',
    dayLong: '☀ Switch to Summer Sun',
    nightLong: '🌅 Switch to Sunset Regatta',
    hint: 'Stroll the summer riverfront with click or Arrows / WASD · Space at stations · Keys 1–4 switch festivals · P for Passport',
  },
  zhongqiu: {
    id: 'zhongqiu',
    index: 4,
    tabIcon: '🥮',
    tabName: 'Zhongqiu',
    tabZh: '中秋',
    title: "Little Bao's Mid-Autumn Moon",
    zh: '中秋节 · Zhōngqiū Jié',
    season: 'Golden Harvest Autumn',
    collectibleIcon: '🌕',
    collectibleName: 'Mooncake Medallions',
    dayLabel: '☀ Autumn',
    nightLabel: '🌕 Moon',
    dayLong: '☀ Switch to Golden Autumn',
    nightLong: '🌕 Switch to Harvest Moon Night',
    hint: 'Walk through the Moon Gate with click or Arrows / WASD · Space at stations · Keys 1–4 switch festivals · P for Passport',
  },
};

export function resolveSectionId(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (s in SECTIONS_META) return s;
  return 'cny';
}

// ============================================================================
// SECTION 1: SPRING FESTIVAL / CHINESE NEW YEAR (春节)
// ============================================================================
function createCnySection() {
  const POND = { x: -10.8, z: -13.6, rx: 6.4, rz: 4.0 };
  const { inPond, pondOutline } = makePondHelpers(POND);
  const stationPos = {
    couplets:  { x: 4.2,   z: 1.5,   walkTo: [4.8, 3.2],   r: 3.1 },
    dumplings: { x: -3.2,  z: -4.2,  walkTo: [-1.8, -3.4], r: 3.3 },
    liondance: { x: 9.2,   z: -6.8,  walkTo: [7.6, -6.0],  r: 3.6 },
    hongbao:   { x: 11.8,  z: -14.8, walkTo: [9.8, -14.2], r: 3.5 },
    lanterns:  { x: -6.2,  z: -11.4, walkTo: [-5.6, -10.8], r: 3.3 },
    zodiac:    { x: -16.2, z: -17.4, walkTo: [-15.2, -16.8], r: 3.4 },
  };

  return {
    meta: SECTIONS_META.cny,
    heroStart: HERO_START,
    stationPos,
    buildWorld(H, opts = {}) {
      const { walk, flags } = H;
      const O = opts.origin || { x: 0, z: 0 };
      const RES = opts.res ?? 1;
      const stampScale = opts.stampScale ?? 1;
      const at = (o = {}) => ({
        ...o,
        ...(o.x != null ? { x: o.x + O.x } : {}),
        ...(o.z != null ? { z: o.z + O.z } : {}),
        ...(o.wx != null ? { wx: o.wx + O.x } : {}),
        ...(o.wz != null ? { wz: o.wz + O.z } : {}),
      });
      const popup = (pts, paint, o = {}) => H.popup(pts, paint, at({ res: RES, ...o }));
      const lamp = (x, y, z, k, d) => H.lamp(x + O.x, y, z + O.z, k, d);
      const solid = (x, z, r) => H.walk.solid(x + O.x, z + O.z, r);
      const spot = (name, x, z) => { H.spots[name] = [x + O.x, z + O.z]; };
      const laneDist = (x, z) => Math.min(mainLane.dist(x - O.x, z - O.z), westLane.dist(x - O.x, z - O.z));
      const inPondAt = (x, z, k = 1) => inPond(x - O.x, z - O.z, k);
      const keepOut = [];
      const mark = (x, z, r) => keepOut.push([x + O.x, z + O.z, r]);
      let rnd = P2.rng(2026);

      const STAMP = {
        treeA: Array.from({ length: 4 }, (_, i) => { const [pts, paint] = plumTreePiece(P2.rng(300 + i * 17), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        treeB: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = kumquatTreePiece(P2.rng(400 + i * 19), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        reed: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = bambooPiece(P2.rng(500 + i * 23), i); return { pts, materials: H.printed(pts, paint, { cross: false, res: 0.9 * stampScale }) }; }),
        rock: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = scholarRockPiece(P2.rng(600 + i * 29), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        lantern: Array.from({ length: 2 }, (_, i) => { const [pts, paint] = lanternPolePiece(P2.rng(700 + i * 31), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.95 * stampScale }) }; }),
        bush: Array.from({ length: 3 }, (_, i) => {
          const sp = blossomBushSpec(P2.rng(750 + i * 37), i);
          return { ...sp, backMats: H.printed(sp.backPts, sp.paintBack, { cross: false, res: 0.85 * stampScale }), frontMats: H.printed(sp.frontPts, sp.paintFront, { cross: false, res: 0.85 * stampScale }) };
        }),
      };
      const placeBush = (x, z, opts = {}) => {
        const st = STAMP.bush[Math.floor(rnd() * STAMP.bush.length)];
        return popup(null, null, { node: blossomBushFromStamp(st), height: st.w * 0.44, x, z, ...opts });
      };
      const placeStamped = (pool, x, z, opts = {}) => {
        const item = pool[Math.floor(rnd() * pool.length)];
        return popup(item.pts, null, { materials: item.materials, x, z, ...opts });
      };

      const stationLanterns = {};
      const coinItems = [];
      const LIFE_DATA = { chimneys: [], creatures: [], floaters: [] };

      if (flags.TEST) {
        const bao = opts.bao || createLittleBao(H.paper, 'cny');
        const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: 2, z: -4, sway: 0.15, scale: 1.25 });
        if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
        placeStamped(STAMP.treeA, -3, -8, { cross: true, sway: 0.7 });
        placeStamped(STAMP.lantern, 6, -6, { cross: true });
        H.glowing(popup(null, null, { node: paifangGate({ paper: H.paper, seed: 41 }), height: 7.5, x: 2, z: -11 }).group);
        return { heroHandle, stationLanterns, coinItems, life: null, confetti: null, fgSpecs: [], keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
      }

      // A. Grand Paifang Archway
      {
        const px = 4.2, pz = 0.6;
        const gate = paifangGate({ paper: H.paper, seed: 41, print: H.cardOpts(px, pz) });
        const h = popup(null, null, { node: gate, height: 7.5, x: px, z: pz, yaw: 0.14 });
        H.glowing(h.group);
        lamp(px - 2.1, 4.0, pz + 0.5, 1.0, 12); lamp(px + 2.1, 4.0, pz + 0.5, 1.0, 12);
        solid(px - 3.3, pz, 1.0); solid(px + 3.3, pz, 1.0);
        mark(px, pz, 4.6); spot('paifang', px, pz);
        stationLanterns.couplets = [h.group];
        popup(...calligraphyTablePiece(), { x: px + 4.9, z: pz + 1.8, yaw: -0.35, scale: 1.05, solid: 0.9 });
        mark(px + 4.9, pz + 1.8, 2.2);
      }
      // B. Dumpling Kitchen House + North Lantern Shop
      {
        const hx = -5.8, hz = -4.6, yaw = 0.32;
        const house = cnyCourtyardHouse({ w: 5.6, d: 4.3, wallH: 3.5, roofH: 2.5, roofCol: PAL.roofJade, signCol: PAL.red, chimney: true, paper: H.paper, seed: 71, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: house, height: 6.0, x: hx, z: hz, yaw, solid: 3.5 });
        H.glowing(h.group); lamp(hx + Math.sin(yaw) * 2.8, 2.5, hz + Math.cos(yaw) * 2.8, 1.1, 12);
        if (house.userData.chimneyTop) LIFE_DATA.chimneys.push(house.userData.chimneyTop);
        mark(hx, hz, 4.4); spot('dumplings', hx, hz); stationLanterns.dumplings = [h.group];
        popup(...dumplingCartPiece(), { x: -2.0, z: -5.8, yaw: -0.25, scale: 1.1, solid: 0.8 }); mark(-2.0, -5.8, 1.8);
      }
      {
        const hx = 1.6, hz = -19.2, yaw = -0.12;
        const shop = cnyCourtyardHouse({ w: 4.8, d: 3.8, wallH: 3.2, roofH: 2.3, roofCol: PAL.roofRed, signCol: PAL.goldDark, chimney: false, paper: H.paper, seed: 79, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: shop, height: 5.5, x: hx, z: hz, yaw, solid: 3.1 });
        H.glowing(h.group); lamp(hx, 2.4, hz + 2.4, 0.9, 11); mark(hx, hz, 4.0);
      }
      // C. Drum & Lion Stage
      {
        const sx = 10.6, sz = -6.8;
        const stage = drumStage({ w: 6.0, d: 4.2, h: 0.4, paper: H.paper, seed: 111, print: H.cardOpts(sx, sz) });
        stage.name = 'drumStage';
        const sh = popup(null, null, { node: stage, height: 0.4, x: sx, z: sz, level: true });
        walk.add(stage); spot('stage', sx, sz); mark(sx, sz, 4.2);
        const deck = stage.userData.deck, dOrder = sh.order + 0.5;
        popup(...festivalDrumPiece(), { parent: deck, x: -1.45, z: -2.4, scale: 1.05, order: dOrder, wx: sx - 1.45, wz: sz - 2.4, base: 0.4, solid: 0.7 });
        popup(...lionHeadPiece(), { parent: deck, x: 1.35, z: -2.3, scale: 1.08, order: dOrder + 0.1, wx: sx + 1.35, wz: sz - 2.3, base: 0.4, solid: 0.7 });
        popup(...firecrackerRackPiece(), { x: sx - 3.9, z: sz + 0.6, yaw: 0.25, scale: 1.0, solid: 0.6 });
        popup(...firecrackerRackPiece(), { x: sx + 3.9, z: sz + 0.4, yaw: -0.22, scale: 1.0, solid: 0.6 });
        const l1 = placeStamped(STAMP.lantern, sx - 3.6, sz + 2.2, { cross: true, scale: 0.95 });
        const l2 = placeStamped(STAMP.lantern, sx + 3.6, sz + 2.0, { cross: true, scale: 0.95 });
        H.glowing(l1.group); H.glowing(l2.group); lamp(sx, 3.6, sz + 1.2, 1.0, 12);
        stationLanterns.liondance = [l1.group, l2.group];
      }
      // D. Tea Pavilion
      {
        const tx = 13.8, tz = -15.4;
        const pav = teaPavilion({ r: 2.7, h: 3.1, roofH: 2.6, paper: H.paper, seed: 88, print: H.cardOpts(tx, tz) });
        const h = popup(null, null, { node: pav, height: 5.7, x: tx, z: tz, yaw: 0.2, solid: 2.9 });
        H.glowing(h.group); lamp(tx - 1.5, 3.0, tz + 2.0, 1.1, 12);
        mark(tx, tz, 4.2); spot('pavilion', tx, tz); stationLanterns.hongbao = [h.group];
        placeStamped(STAMP.treeB, tx - 4.0, tz - 1.6, { cross: true, scale: 0.95, sway: 0.6, solid: 0.6 });
        placeStamped(STAMP.treeB, tx + 3.8, tz + 0.8, { cross: true, scale: 0.9, sway: 0.6, solid: 0.6 });
      }
      // E. Koi Bridge & Zodiac Garden
      {
        const bx = POND.x, bz = POND.z, yawB = Math.atan2(-4.8, -3.0);
        const br = cnyBridge({ span: 12.2, width: 3.4, paper: H.paper, seed: 95, print: H.cardOpts(bx, bz) });
        br.name = 'koiBridge';
        popup(null, null, { node: br, height: 4.0, x: bx, z: bz, yaw: yawB, self: true });
        walk.add(br); spot('bridge', bx, bz);
        walk.block((x, z) => inPondAt(x, z, 0.95)); mark(POND.x, POND.z, 7.0);
        const bl1 = placeStamped(STAMP.lantern, -4.6, -8.8, { cross: true, scale: 1.05, solid: 0.45 });
        const bl2 = placeStamped(STAMP.lantern, -7.8, -8.9, { cross: true, scale: 0.95, solid: 0.45 });
        H.glowing(bl1.group); H.glowing(bl2.group); lamp(-6.0, 3.8, -10.5, 1.0, 11);
        stationLanterns.lanterns = [bl1.group, bl2.group];
        for (const [lx, lz, sc] of [[-12.8, -15.6, 0.95], [-8.8, -15.4, 0.85], [-13.4, -11.6, 0.9]]) {
          LIFE_DATA.floaters.push([popup(...lotusLanternBoatPiece(), { x: lx, z: lz, scale: sc, sway: 0.3 }), 0.45]);
        }
        const zx = -16.8, zz = -18.0;
        const zl = placeStamped(STAMP.lantern, zx - 2.6, zz + 1.2, { cross: true, scale: 1.0, solid: 0.5 });
        H.glowing(zl.group); lamp(zx, 3.6, zz, 1.0, 11); stationLanterns.zodiac = [zl.group]; spot('zodiac', zx, zz);
        popup(...screenWallPiece(), { x: zx - 2.2, z: zz - 3.6, cross: 'quarter', scale: 1.1, solid: 1.4 });
        placeStamped(STAMP.treeA, zx + 2.8, zz - 3.8, { cross: true, scale: 1.05, sway: 0.75, solid: 0.7 });
        mark(zx, zz, 4.4);
      }
      // Critters, Walls, Lanterns
      LIFE_DATA.creatures.push(
        [popup(...jadeRabbitPiece(), { x: -14.8, z: -15.8, scale: 1.0 }), 'shy'],
        [popup(...jadeRabbitPiece(), { x: 1.2, z: -10.8, scale: 0.92 }), 'peck'],
        [popup(...luckyPuppyPiece(), { x: 8.4, z: -1.8, scale: 1.05 }), 'pet'],
        [popup(...luckyPuppyPiece(), { x: -2.2, z: -0.6, scale: 0.95 }), 'graze'],
      );
      for (const [wx, wz, yaw] of [[-12.5, -2.5, 0.3], [16.5, -2.5, -0.4], [-4.5, -18.5, 0.15]]) {
        popup(...screenWallPiece(), { x: wx, z: wz, yaw, scale: 0.95, solid: 1.2 }); mark(wx, wz, 2.8);
      }
      for (const [lx, lz] of [[1.4, -3.5], [4.6, -10.5], [8.8, -12.6], [-1.0, -9.2]]) {
        const lh = placeStamped(STAMP.lantern, lx, lz, { cross: true, scale: 0.9, solid: 0.4 });
        H.glowing(lh.group); lamp(lx, 3.4, lz, 0.7, 9); mark(lx, lz, 1.3);
      }
      // 5 Coins
      [[3.8, -3.6], [5.8, -9.6], [-1.4, -8.8], [-12.8, -16.8], [10.2, -16.2]].forEach(([cx, cz], idx) => {
        const node = luckyCoinNode(H.paper, 520 + idx * 13);
        const h = popup(null, null, { node, height: 1.9, x: cx, z: cz, yaw: 0.15, scale: 0.95 });
        H.glowing(h.group);
        coinItems.push({ x: cx, z: cz, handle: h, node, collected: false, collectT: 0, startPos: new THREE.Vector3(cx, 0.05, cz) });
      });
      // Far mountains
      for (const [hx, hz] of [[-28, -36], [0, -39], [28, -35]]) {
        for (let k = 0; k < 3; k++) popup(...farHillPiece(P2.rng(810 + k * 7), k), { x: hx + (k - 1) * 1.1, z: hz + k * 1.6 });
        mark(hx, hz + 1.5, 6.2);
      }
      // Hero
      const bao = opts.bao || createLittleBao(H.paper, 'cny');
      const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: HERO_START[0], z: HERO_START[1], yaw: -0.32, sway: 0.15, scale: 1.25 });
      if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
      mark(HERO_START[0], HERO_START[1], 2.2);

      const fgSpecs = [[-1.02, 5.0, 1.9, 'treeA'], [-0.36, 6.8, 1.65, 'bush'], [1.02, 6.5, 1.95, 'treeA'], [0.34, 7.8, 1.5, 'treeB']];

      const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 88, wind: [0.92, 0.38] });
      life.fallers({ count: 55, cut: 'petal', colors: [PAL.plumPink, PAL.plumCream, '#f0a6b2', '#f6e0b8'], size: [0.18, 0.28], fall: [0.55, 0.95], land: 8 });
      life.flock({ size: 5, height: 3.3, colors: ['#3c4b58', '#f5ebd6'] });
      life.puffs({ at: LIFE_DATA.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.22, 0.46], colors: ['#f7efe0', '#ede2cc'], night: 0.7 });
      life.motes({ count: 36, colors: ['#ffd26a', '#ffaa44', '#ffe8a0'], size: [0.05, 0.085], height: [0.5, 2.6], rise: 0.12, glow: 1.8, day: 0.08, night: 1.0 });
      for (const [h, roam] of LIFE_DATA.floaters) life.critter(h.group, { behaviour: 'float', roam });
      for (const [h, behaviour] of LIFE_DATA.creatures) life.critter(h.group, { behaviour, hero: heroHandle.group.position, walk: H.walk, roam: 1.4 });
      const confetti = life.bursts({ capacity: 120, cut: 'confetti', colors: [PAL.red, PAL.goldBright, PAL.plumPink, PAL.cream, PAL.jade], size: [0.12, 0.2] });

      return { heroHandle, stationLanterns, coinItems, life, confetti, fgSpecs, keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
    },
  };
}

// ============================================================================
// SECTION 2: QINGMING FESTIVAL (清明节 — Fresh Misty April Spring)
// ============================================================================
function createQingmingSection() {
  const POND = { x: -10.6, z: -13.5, rx: 6.3, rz: 4.0 };
  const { inPond, pondOutline } = makePondHelpers(POND);
  const stationPos = {
    tomb:     { x: 3.8,   z: 0.8,   walkTo: [4.6, 3.0],    r: 3.3 },
    qingtuan: { x: -3.2,  z: -4.2,  walkTo: [-1.8, -3.4],  r: 3.4 },
    kites:    { x: 9.8,   z: -6.8,  walkTo: [7.6, -6.0],   r: 3.6 },
    willow:   { x: -15.8, z: -17.4, walkTo: [-14.8, -16.6], r: 3.6 },
  };

  return {
    meta: SECTIONS_META.qingming,
    heroStart: HERO_START,
    stationPos,
    buildWorld(H, opts = {}) {
      const { walk, flags } = H;
      const O = opts.origin || { x: 0, z: 0 };
      const RES = opts.res ?? 1;
      const stampScale = opts.stampScale ?? 1;
      const at = (o = {}) => ({
        ...o,
        ...(o.x != null ? { x: o.x + O.x } : {}),
        ...(o.z != null ? { z: o.z + O.z } : {}),
        ...(o.wx != null ? { wx: o.wx + O.x } : {}),
        ...(o.wz != null ? { wz: o.wz + O.z } : {}),
      });
      const popup = (pts, paint, o = {}) => H.popup(pts, paint, at({ res: RES, ...o }));
      const lamp = (x, y, z, k, d) => H.lamp(x + O.x, y, z + O.z, k, d);
      const solid = (x, z, r) => H.walk.solid(x + O.x, z + O.z, r);
      const spot = (name, x, z) => { H.spots[name] = [x + O.x, z + O.z]; };
      const laneDist = (x, z) => Math.min(mainLane.dist(x - O.x, z - O.z), westLane.dist(x - O.x, z - O.z));
      const inPondAt = (x, z, k = 1) => inPond(x - O.x, z - O.z, k);
      const keepOut = [];
      const mark = (x, z, r) => keepOut.push([x + O.x, z + O.z, r]);
      let rnd = P2.rng(3026);

      const STAMP = {
        treeA: Array.from({ length: 4 }, (_, i) => { const [pts, paint] = willowTreePiece(P2.rng(1300 + i * 17), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        treeB: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = peachBlossomTreePiece(P2.rng(1400 + i * 19), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        reed: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = cypressTreePiece(P2.rng(1500 + i * 23), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        rock: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = mossRockPiece(P2.rng(1600 + i * 29), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        lantern: Array.from({ length: 2 }, (_, i) => { const [pts, paint] = stoneLanternPiece(P2.rng(1700 + i * 31), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.95 * stampScale }) }; }),
        bush: Array.from({ length: 3 }, (_, i) => {
          const sp = springBushSpec(P2.rng(1750 + i * 37), i);
          return { ...sp, backMats: H.printed(sp.backPts, sp.paintBack, { cross: false, res: 0.85 * stampScale }), frontMats: H.printed(sp.frontPts, sp.paintFront, { cross: false, res: 0.85 * stampScale }) };
        }),
      };
      const placeBush = (x, z, opts = {}) => {
        const st = STAMP.bush[Math.floor(rnd() * STAMP.bush.length)];
        return popup(null, null, { node: blossomBushFromStamp(st), height: st.w * 0.42, x, z, ...opts });
      };
      const placeStamped = (pool, x, z, opts = {}) => {
        const item = pool[Math.floor(rnd() * pool.length)];
        return popup(item.pts, null, { materials: item.materials, x, z, ...opts });
      };

      const stationLanterns = {};
      const coinItems = [];
      const LIFE_DATA = { chimneys: [], creatures: [], floaters: [] };

      if (flags.TEST) {
        const bao = opts.bao || createLittleBao(H.paper, 'qingming');
        const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: 2, z: -4, sway: 0.15, scale: 1.25 });
        if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
        placeStamped(STAMP.treeA, -3, -8, { cross: true, sway: 0.7 });
        popup(...memorialStelePiece(), { x: 2, z: -10, scale: 1.1 });
        return { heroHandle, stationLanterns, coinItems, life: null, confetti: null, fgSpecs: [], keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
      }

      // Station 1: Ancestral Memorial Terrace (扫墓祭祖 — beside mainLane so lane stays wide open!)
      {
        const mx = 0.8, mz = 1.0;
        const stele = popup(...memorialStelePiece(), { x: mx, z: mz, yaw: 0.25, scale: 1.15, solid: 1.4 });
        const sl1 = placeStamped(STAMP.lantern, mx - 2.4, mz + 0.6, { cross: true, scale: 0.95, solid: 0.45 });
        const sl2 = placeStamped(STAMP.lantern, mx + 2.2, mz - 1.2, { cross: true, scale: 0.95, solid: 0.45 });
        H.glowing(sl1.group); H.glowing(sl2.group);
        lamp(mx, 3.2, mz + 1.0, 1.0, 12);
        placeStamped(STAMP.reed, mx - 3.6, mz - 1.4, { cross: true, scale: 1.05, sway: 0.5, solid: 0.6 });
        placeStamped(STAMP.reed, mx + 7.2, mz - 0.8, { cross: true, scale: 1.0, sway: 0.5, solid: 0.6 });
        mark(mx, mz, 3.8); spot('tomb', mx, mz);
        stationLanterns.tomb = [sl1.group, sl2.group, stele.group];
      }

      // Station 2: Jiangnan Qingtuan Tea Cottage (青团茶坊)
      {
        const hx = -5.8, hz = -4.6, yaw = 0.32;
        const house = qingmingCottage({ w: 5.6, d: 4.2, wallH: 3.4, roofH: 2.4, roofCol: QM_PAL.slate, signCol: QM_PAL.qingtuan, chimney: true, paper: H.paper, seed: 171, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: house, height: 5.8, x: hx, z: hz, yaw, solid: 3.5 });
        H.glowing(h.group); lamp(hx + Math.sin(yaw) * 2.8, 2.5, hz + Math.cos(yaw) * 2.8, 1.1, 12);
        if (house.userData.chimneyTop) LIFE_DATA.chimneys.push(house.userData.chimneyTop);
        mark(hx, hz, 4.4); spot('qingtuan', hx, hz); stationLanterns.qingtuan = [h.group];
        popup(...qingtuanCartPiece(), { x: -2.0, z: -5.8, yaw: -0.25, scale: 1.1, solid: 0.8 }); mark(-2.0, -5.8, 1.8);
      }

      // Secondary Ancestral Hall tucked along the north hillside
      {
        const hx = 1.6, hz = -19.2, yaw = -0.12;
        const hall = qingmingCottage({ w: 5.0, d: 3.8, wallH: 3.3, roofH: 2.3, roofCol: QM_PAL.slateLight, signCol: QM_PAL.woodDark, chimney: false, paper: H.paper, seed: 179, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: hall, height: 5.6, x: hx, z: hz, yaw, solid: 3.1 });
        H.glowing(h.group); lamp(hx, 2.4, hz + 2.4, 0.9, 11); mark(hx, hz, 4.0);
      }

      // Station 3: Spring Kite Outlook Deck (walkable timber deck + Swallow Kites!)
      {
        const sx = 10.6, sz = -6.8;
        const deckNode = buildWalkableDeck({
          w: 6.0, d: 4.2, h: 0.4,
          postCol: QM_PAL.wood, postDark: QM_PAL.woodDark, trimCol: QM_PAL.willowLight,
          deckCol: '#9b7752', rugCol: QM_PAL.qingtuan, rugTrim: QM_PAL.chrysanthemum,
          paper: H.paper, seed: 211, print: H.cardOpts(sx, sz),
        });
        deckNode.name = 'kiteDeck';
        const sh = popup(null, null, { node: deckNode, height: 0.4, x: sx, z: sz, level: true });
        walk.add(deckNode); spot('kites', sx, sz); mark(sx, sz, 4.2);

        const deck = deckNode.userData.deck, dOrder = sh.order + 0.5;
        popup(...swallowKitePolePiece(), { parent: deck, x: -1.4, z: -2.35, scale: 1.08, order: dOrder, wx: sx - 1.4, wz: sz - 2.35, base: 0.4, solid: 0.7, sway: 0.7 });
        popup(...swallowKitePolePiece(), { parent: deck, x: 1.35, z: -2.3, scale: 0.98, order: dOrder + 0.1, wx: sx + 1.35, wz: sz - 2.3, base: 0.4, solid: 0.7, sway: 0.8 });
        const l1 = placeStamped(STAMP.lantern, sx - 3.6, sz + 2.1, { cross: true, scale: 0.92 });
        const l2 = placeStamped(STAMP.lantern, sx + 3.6, sz + 1.9, { cross: true, scale: 0.92 });
        H.glowing(l1.group); H.glowing(l2.group); lamp(sx, 3.6, sz + 1.2, 1.0, 12);
        stationLanterns.kites = [l1.group, l2.group];
      }

      // Scenic East Spring Tea Pavilion
      {
        const tx = 13.8, tz = -15.4;
        const pav = willowPavilion({ r: 2.6, h: 3.0, roofH: 2.5, paper: H.paper, seed: 189, print: H.cardOpts(tx, tz) });
        const h = popup(null, null, { node: pav, height: 5.5, x: tx, z: tz, yaw: 0.2, solid: 2.8 });
        H.glowing(h.group); lamp(tx - 1.5, 3.0, tz + 2.0, 1.0, 12);
        mark(tx, tz, 4.2); spot('eastPavilion', tx, tz);
        placeStamped(STAMP.treeB, tx - 3.9, tz - 1.5, { cross: true, scale: 0.95, sway: 0.65, solid: 0.6 });
        placeStamped(STAMP.treeA, tx + 3.8, tz + 0.8, { cross: true, scale: 0.95, sway: 0.7, solid: 0.6 });
      }

      // Station 4: Walkable Mossy Stone Bridge & Willow Stream Pavilion (插柳踏青)
      {
        const bx = POND.x, bz = POND.z, yawB = Math.atan2(-4.8, -3.0);
        const br = buildArchedBridge({
          span: 12.2, width: 3.4,
          deckCol: QM_PAL.stone, deckDark: QM_PAL.stoneDark,
          sideCol: QM_PAL.stone, sideDark: QM_PAL.stoneDark,
          railCol: QM_PAL.slate, balusterCol: QM_PAL.plaster, ink: QM_PAL.ink,
          paper: H.paper, seed: 195, print: H.cardOpts(bx, bz),
        });
        br.name = 'qingmingBridge';
        popup(null, null, { node: br, height: 4.0, x: bx, z: bz, yaw: yawB, self: true });
        walk.add(br); spot('bridge', bx, bz);
        walk.block((x, z) => inPondAt(x, z, 0.95)); mark(POND.x, POND.z, 7.0);

        // Floating spring ducks on the brook!
        for (const [lx, lz, sc] of [[-12.8, -15.4, 0.95], [-8.8, -15.2, 0.9]]) {
          LIFE_DATA.floaters.push([popup(...brookDuckPiece(), { x: lx, z: lz, scale: sc, sway: 0.3 }), 0.5]);
        }

        const wx = -18.4, wz = -19.6;
        const pav = willowPavilion({ r: 2.5, h: 3.0, roofH: 2.5, paper: H.paper, seed: 188, print: H.cardOpts(wx, wz) });
        const ph = popup(null, null, { node: pav, height: 5.5, x: wx, z: wz, yaw: 0.25, solid: 2.4 });
        H.glowing(ph.group); lamp(wx + 1.4, 3.2, wz + 1.6, 1.1, 12);
        stationLanterns.willow = [ph.group]; spot('willow', wx, wz);
        placeStamped(STAMP.treeA, wx + 3.2, wz - 3.6, { cross: true, scale: 1.08, sway: 0.78, solid: 0.7 });
        mark(wx, wz, 4.6);
      }

      // Shy spring deer & stone lanterns along path
      LIFE_DATA.creatures.push(
        [popup(...springDeerPiece(), { x: 8.6, z: -1.6, scale: 1.02 }), 'shy'],
        [popup(...springDeerPiece(), { x: 1.4, z: -10.8, scale: 0.94 }), 'graze'],
        [popup(...brookDuckPiece(), { x: -4.2, z: -10.2, scale: 0.9 }), 'peck'],
      );
      for (const [lx, lz] of [[1.4, -3.5], [4.6, -10.5], [8.8, -12.6], [-5.2, -9.0]]) {
        const lh = placeStamped(STAMP.lantern, lx, lz, { cross: true, scale: 0.9, solid: 0.4 });
        H.glowing(lh.group); lamp(lx, 3.2, lz, 0.75, 9); mark(lx, lz, 1.3);
      }

      // 5 Collectible Spring Willow Charms
      [[3.8, -3.6], [5.8, -9.6], [-1.4, -8.8], [-12.8, -16.8], [10.2, -16.2]].forEach(([cx, cz], idx) => {
        const node = festivalCollectibleNode(H.paper, 1520 + idx * 13, {
          tabRing: QM_PAL.qingtuan, mainCol: QM_PAL.chrysanthemum, rimCol: QM_PAL.qingtuan, innerCol: QM_PAL.peachPink, stemCol: QM_PAL.willowDark,
        });
        const h = popup(null, null, { node, height: 1.9, x: cx, z: cz, yaw: 0.15, scale: 0.95 });
        H.glowing(h.group);
        coinItems.push({ x: cx, z: cz, handle: h, node, collected: false, collectT: 0, startPos: new THREE.Vector3(cx, 0.05, cz) });
      });

      // Far misty emerald hills
      for (const [hx, hz] of [[-28, -36], [0, -39], [28, -35]]) {
        for (let k = 0; k < 3; k++) popup(...themedHillPiece(P2.rng(1810 + k * 7), k, '#738d7c', QM_PAL.cream, QM_PAL.ink), { x: hx + (k - 1) * 1.1, z: hz + k * 1.6 });
        mark(hx, hz + 1.5, 6.2);
      }

      // Hero: Little Bao in Spring Outing outfit!
      const bao = opts.bao || createLittleBao(H.paper, 'qingming');
      const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: HERO_START[0], z: HERO_START[1], yaw: -0.32, sway: 0.15, scale: 1.25 });
      if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
      mark(HERO_START[0], HERO_START[1], 2.2);

      const fgSpecs = [[-1.02, 5.0, 1.9, 'treeA'], [-0.36, 6.8, 1.65, 'bush'], [1.02, 6.5, 1.95, 'treeB'], [0.34, 7.8, 1.5, 'treeA']];

      const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 188, wind: [0.85, 0.45] });
      // Gentle peach blossoms + willow leaflets drifting on the April breeze!
      life.fallers({ count: 52, cut: 'petal', colors: [QM_PAL.peachPink, QM_PAL.peachCream, QM_PAL.willowLight, QM_PAL.chrysanthemum], size: [0.16, 0.26], fall: [0.5, 0.9], land: 8 });
      life.flock({ size: 6, height: 3.4, colors: ['#3b4d5a', '#f2efe2'] });
      life.puffs({ at: LIFE_DATA.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.22, 0.46], colors: ['#f2f4eb', '#e2e8dc'], night: 0.75 });
      life.motes({ count: 32, colors: ['#ffe28a', '#c8e4b0', '#ffd078'], size: [0.05, 0.085], height: [0.5, 2.5], rise: 0.12, glow: 1.7, day: 0.08, night: 1.0 });
      for (const [h, roam] of LIFE_DATA.floaters) life.critter(h.group, { behaviour: 'float', roam });
      for (const [h, behaviour] of LIFE_DATA.creatures) life.critter(h.group, { behaviour, hero: heroHandle.group.position, walk: H.walk, roam: 1.4 });
      const confetti = life.bursts({ capacity: 120, cut: 'confetti', colors: [QM_PAL.peachPink, QM_PAL.chrysanthemum, QM_PAL.qingtuan, QM_PAL.kiteBlue, QM_PAL.cream], size: [0.12, 0.2] });

      return { heroHandle, stationLanterns, coinItems, life, confetti, fgSpecs, keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
    },
  };
}

// ============================================================================
// SECTION 3: DUANWU / DRAGON BOAT FESTIVAL (端午节 — Lush Summer Riverfront)
// ============================================================================
function createDuanwuSection() {
  const POND = { x: -10.5, z: -13.5, rx: 6.7, rz: 4.2 };
  const { inPond, pondOutline } = makePondHelpers(POND);
  const stationPos = {
    sachet:     { x: 4.2,   z: 1.2,   walkTo: [4.8, 3.0],    r: 3.3 },
    zongzi:     { x: -3.2,  z: -4.2,  walkTo: [-1.8, -3.4],  r: 3.4 },
    dragonboat: { x: 9.8,   z: -6.8,  walkTo: [7.6, -6.0],   r: 3.6 },
    quyuan:     { x: -15.8, z: -17.4, walkTo: [-14.8, -16.6], r: 3.6 },
  };

  return {
    meta: SECTIONS_META.duanwu,
    heroStart: HERO_START,
    stationPos,
    buildWorld(H, opts = {}) {
      const { walk, flags } = H;
      const O = opts.origin || { x: 0, z: 0 };
      const RES = opts.res ?? 1;
      const stampScale = opts.stampScale ?? 1;
      const at = (o = {}) => ({
        ...o,
        ...(o.x != null ? { x: o.x + O.x } : {}),
        ...(o.z != null ? { z: o.z + O.z } : {}),
        ...(o.wx != null ? { wx: o.wx + O.x } : {}),
        ...(o.wz != null ? { wz: o.wz + O.z } : {}),
      });
      const popup = (pts, paint, o = {}) => H.popup(pts, paint, at({ res: RES, ...o }));
      const lamp = (x, y, z, k, d) => H.lamp(x + O.x, y, z + O.z, k, d);
      const solid = (x, z, r) => H.walk.solid(x + O.x, z + O.z, r);
      const spot = (name, x, z) => { H.spots[name] = [x + O.x, z + O.z]; };
      const laneDist = (x, z) => Math.min(mainLane.dist(x - O.x, z - O.z), westLane.dist(x - O.x, z - O.z));
      const inPondAt = (x, z, k = 1) => inPond(x - O.x, z - O.z, k);
      const keepOut = [];
      const mark = (x, z, r) => keepOut.push([x + O.x, z + O.z, r]);
      let rnd = P2.rng(4026);

      const STAMP = {
        treeA: Array.from({ length: 4 }, (_, i) => { const [pts, paint] = banyanTreePiece(P2.rng(2300 + i * 17), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        treeB: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = zongziBambooTreePiece(P2.rng(2400 + i * 19), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        reed: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = reedClumpPiece(P2.rng(2500 + i * 23), i); return { pts, materials: H.printed(pts, paint, { cross: false, res: 0.9 * stampScale }) }; }),
        rock: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = scholarRockPiece(P2.rng(2600 + i * 29), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        lantern: Array.from({ length: 2 }, (_, i) => { const [pts, paint] = riverBannerPolePiece(P2.rng(2700 + i * 31), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.95 * stampScale }) }; }),
        bush: Array.from({ length: 3 }, (_, i) => {
          const sp = riverBushSpec(P2.rng(2750 + i * 37), i);
          return { ...sp, backMats: H.printed(sp.backPts, sp.paintBack, { cross: false, res: 0.85 * stampScale }), frontMats: H.printed(sp.frontPts, sp.paintFront, { cross: false, res: 0.85 * stampScale }) };
        }),
      };
      const placeBush = (x, z, opts = {}) => {
        const st = STAMP.bush[Math.floor(rnd() * STAMP.bush.length)];
        return popup(null, null, { node: blossomBushFromStamp(st), height: st.w * 0.42, x, z, ...opts });
      };
      const placeStamped = (pool, x, z, opts = {}) => {
        const item = pool[Math.floor(rnd() * pool.length)];
        return popup(item.pts, null, { materials: item.materials, x, z, ...opts });
      };

      const stationLanterns = {};
      const coinItems = [];
      const LIFE_DATA = { chimneys: [], creatures: [], floaters: [] };

      if (flags.TEST) {
        const bao = opts.bao || createLittleBao(H.paper, 'duanwu');
        const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: 2, z: -4, sway: 0.15, scale: 1.25 });
        if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
        popup(...dragonBoatPiece(), { x: 0, z: -10, scale: 1.1 });
        return { heroHandle, stationLanterns, coinItems, life: null, confetti: null, fgSpecs: [], keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
      }

      // Station 1: Fragrant Sachet & Five-Color Thread Market Stall (beside mainLane so lane stays wide open!)
      {
        const sx = 7.6, sz = 0.6;
        const stall = popup(...sachetStallPiece(), { x: sx, z: sz, yaw: -0.26, scale: 1.22, solid: 1.3 });
        const b1 = placeStamped(STAMP.lantern, sx + 2.6, sz + 0.9, { cross: true, scale: 0.96, solid: 0.45 });
        const b2 = placeStamped(STAMP.lantern, 1.2, 0.8, { cross: true, scale: 0.96, solid: 0.45 });
        H.glowing(b1.group); H.glowing(b2.group); lamp(sx, 3.4, sz + 1.0, 1.0, 12);
        mark(sx, sz, 3.6); spot('sachet', sx, sz);
        stationLanterns.sachet = [b1.group, b2.group, stall.group];
      }

      // Station 2: Zongzi Bamboo-Leaf Boathouse (包粽子)
      {
        const hx = -5.8, hz = -4.6, yaw = 0.32;
        const house = zongziBoathouse({ w: 5.6, d: 4.2, wallH: 3.5, roofH: 2.4, roofCol: DW_PAL.roofSlate, signCol: DW_PAL.zongziGreen, chimney: true, paper: H.paper, seed: 271, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: house, height: 5.9, x: hx, z: hz, yaw, solid: 3.5 });
        H.glowing(h.group); lamp(hx + Math.sin(yaw) * 2.8, 2.5, hz + Math.cos(yaw) * 2.8, 1.1, 12);
        if (house.userData.chimneyTop) LIFE_DATA.chimneys.push(house.userData.chimneyTop);
        mark(hx, hz, 4.4); spot('zongzi', hx, hz); stationLanterns.zongzi = [h.group];
        popup(...zongziPotStallPiece(), { x: -2.0, z: -5.8, yaw: -0.25, scale: 1.12, solid: 0.8 }); mark(-2.0, -5.8, 1.8);
      }

      // North River Boathouse
      {
        const hx = 1.6, hz = -19.2, yaw = -0.12;
        const bh = zongziBoathouse({ w: 4.8, d: 3.8, wallH: 3.2, roofH: 2.3, roofCol: DW_PAL.roofJade, signCol: DW_PAL.cobalt, chimney: false, paper: H.paper, seed: 279, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: bh, height: 5.5, x: hx, z: hz, yaw, solid: 3.1 });
        H.glowing(h.group); lamp(hx, 2.4, hz + 2.4, 0.9, 11); mark(hx, hz, 4.0);
      }

      // Station 3: Riverside Dragon Boat Race Pier & Bow Drum Stage (赛龙舟)
      {
        const sx = 10.6, sz = -6.8;
        const pier = buildWalkableDeck({
          w: 6.0, d: 4.2, h: 0.4,
          postCol: DW_PAL.wood, postDark: DW_PAL.woodDark, trimCol: DW_PAL.saffron,
          deckCol: '#9a6842', rugCol: DW_PAL.cobalt, rugTrim: DW_PAL.saffronBright,
          paper: H.paper, seed: 311, print: H.cardOpts(sx, sz),
        });
        pier.name = 'racePier';
        const sh = popup(null, null, { node: pier, height: 0.4, x: sx, z: sz, level: true });
        walk.add(pier); spot('dragonboat', sx, sz); mark(sx, sz, 4.2);

        const deck = pier.userData.deck, dOrder = sh.order + 0.5;
        popup(...festivalDrumPiece(), { parent: deck, x: -1.4, z: -2.35, scale: 1.05, order: dOrder, wx: sx - 1.4, wz: sz - 2.35, base: 0.4, solid: 0.7 });
        popup(...dragonBoatPiece(DW_PAL.red, DW_PAL.saffronBright), { parent: deck, x: 1.15, z: -2.3, scale: 0.56, order: dOrder + 0.1, wx: sx + 1.15, wz: sz - 2.3, base: 0.4, solid: 0.7 });
        const b1 = placeStamped(STAMP.lantern, sx - 3.6, sz + 2.1, { cross: true, scale: 0.96 });
        const b2 = placeStamped(STAMP.lantern, sx + 3.6, sz + 1.9, { cross: true, scale: 0.96 });
        H.glowing(b1.group); H.glowing(b2.group); lamp(sx, 3.6, sz + 1.2, 1.0, 12);
        stationLanterns.dragonboat = [b1.group, b2.group];
      }

      // Scenic East River Regatta Pavilion
      {
        const tx = 13.8, tz = -15.4;
        const pav = quYuanPavilion({ r: 2.6, h: 3.1, roofH: 2.6, paper: H.paper, seed: 289, print: H.cardOpts(tx, tz) });
        const h = popup(null, null, { node: pav, height: 5.7, x: tx, z: tz, yaw: 0.2, solid: 2.9 });
        H.glowing(h.group); lamp(tx - 1.5, 3.0, tz + 2.0, 1.1, 12);
        mark(tx, tz, 4.2); spot('eastPavilion', tx, tz);
        placeStamped(STAMP.reed, tx - 3.8, tz - 1.5, { scale: 1.0, sway: 0.7 });
        placeStamped(STAMP.treeA, tx + 3.8, tz + 0.8, { cross: true, scale: 0.92, sway: 0.6, solid: 0.6 });
      }

      // Station 4: Walkable Wharf Bridge + Racing Dragon Boats on the River + Qu Yuan Memorial Pavilion!
      {
        const bx = POND.x, bz = POND.z, yawB = Math.atan2(-4.8, -3.0);
        const br = buildArchedBridge({
          span: 12.6, width: 3.4,
          deckCol: DW_PAL.wood, deckDark: DW_PAL.woodDark,
          sideCol: DW_PAL.stone, sideDark: DW_PAL.stoneDark,
          railCol: DW_PAL.cobalt, balusterCol: DW_PAL.saffron, ink: DW_PAL.ink,
          paper: H.paper, seed: 295, print: H.cardOpts(bx, bz),
        });
        br.name = 'wharfBridge';
        popup(null, null, { node: br, height: 4.0, x: bx, z: bz, yaw: yawB, self: true });
        walk.add(br); spot('bridge', bx, bz);
        walk.block((x, z) => inPondAt(x, z, 0.95)); mark(POND.x, POND.z, 7.2);

        // Two racing Cut-Paper Dragon Boats bobbing on the river!
        const db1 = popup(...dragonBoatPiece(DW_PAL.red, DW_PAL.saffronBright), { x: -13.6, z: -15.4, yaw: 0.12, scale: 0.92, sway: 0.35 });
        const db2 = popup(...dragonBoatPiece(DW_PAL.cobalt, DW_PAL.saffronBright), { x: -8.2, z: -15.6, yaw: -0.1, scale: 0.88, sway: 0.35 });
        LIFE_DATA.floaters.push([db1, 0.55], [db2, 0.5]);

        const qx = -18.4, qz = -19.6;
        const pav = quYuanPavilion({ r: 2.5, h: 3.1, roofH: 2.6, paper: H.paper, seed: 288, print: H.cardOpts(qx, qz) });
        const ph = popup(null, null, { node: pav, height: 5.7, x: qx, z: qz, yaw: 0.25, solid: 2.4 });
        H.glowing(ph.group); lamp(qx + 1.4, 3.2, qz + 1.6, 1.1, 12);
        stationLanterns.quyuan = [ph.group]; spot('quyuan', qx, qz);
        placeStamped(STAMP.treeA, qx + 3.2, qz - 3.6, { cross: true, scale: 1.05, sway: 0.7, solid: 0.7 });
        mark(qx, qz, 4.6);
      }

      // River critters & banners
      LIFE_DATA.creatures.push(
        [popup(...riverTurtlePiece(), { x: -4.2, z: -10.4, scale: 0.95 }), 'graze'],
        [popup(...brookDuckPiece(), { x: 8.2, z: -1.8, scale: 1.0 }), 'peck'],
        [popup(...brookDuckPiece(), { x: 1.4, z: -10.8, scale: 0.95 }), 'shy'],
      );
      for (const [lx, lz] of [[1.4, -3.5], [4.6, -10.5], [8.8, -12.6], [-5.2, -9.0]]) {
        const lh = placeStamped(STAMP.lantern, lx, lz, { cross: true, scale: 0.92, solid: 0.4 });
        H.glowing(lh.group); lamp(lx, 3.4, lz, 0.75, 9); mark(lx, lz, 1.3);
      }

      // 5 Collectible Five-Color Lucky Charms
      [[3.8, -3.6], [5.8, -9.6], [-1.4, -8.8], [-12.8, -16.8], [10.2, -16.2]].forEach(([cx, cz], idx) => {
        const node = festivalCollectibleNode(H.paper, 2520 + idx * 13, {
          tabRing: DW_PAL.cobalt, mainCol: DW_PAL.saffronBright, rimCol: DW_PAL.red, innerCol: DW_PAL.cobalt, stemCol: DW_PAL.zongziGreen,
        });
        const h = popup(null, null, { node, height: 1.9, x: cx, z: cz, yaw: 0.15, scale: 0.95 });
        H.glowing(h.group);
        coinItems.push({ x: cx, z: cz, handle: h, node, collected: false, collectT: 0, startPos: new THREE.Vector3(cx, 0.05, cz) });
      });

      // Far lush summer hills
      for (const [hx, hz] of [[-28, -36], [0, -39], [28, -35]]) {
        for (let k = 0; k < 3; k++) popup(...themedHillPiece(P2.rng(2810 + k * 7), k, '#608578', DW_PAL.cream, DW_PAL.ink), { x: hx + (k - 1) * 1.1, z: hz + k * 1.6 });
        mark(hx, hz + 1.5, 6.2);
      }

      const bao = opts.bao || createLittleBao(H.paper, 'duanwu');
      const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: HERO_START[0], z: HERO_START[1], yaw: -0.32, sway: 0.15, scale: 1.25 });
      if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
      mark(HERO_START[0], HERO_START[1], 2.2);

      const fgSpecs = [[-1.02, 5.0, 1.9, 'treeA'], [-0.36, 6.8, 1.65, 'bush'], [1.02, 6.5, 1.95, 'treeA'], [0.34, 7.8, 1.5, 'treeB']];

      const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 288, wind: [0.95, 0.35] });
      life.fallers({ count: 48, cut: 'petal', colors: [DW_PAL.lotusPink, DW_PAL.saffronBright, DW_PAL.reedBright, DW_PAL.cream], size: [0.16, 0.25], fall: [0.55, 0.95], land: 8 });
      life.flock({ size: 5, height: 3.4, colors: ['#f5efe0', '#406072'] });
      life.puffs({ at: LIFE_DATA.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.22, 0.46], colors: ['#f7f1e2', '#e8e4d4'], night: 0.72 });
      life.motes({ count: 34, colors: ['#ffd66c', '#ff9e48', '#a8e4c8'], size: [0.05, 0.085], height: [0.5, 2.5], rise: 0.12, glow: 1.75, day: 0.1, night: 1.0 });
      for (const [h, roam] of LIFE_DATA.floaters) life.critter(h.group, { behaviour: 'float', roam });
      for (const [h, behaviour] of LIFE_DATA.creatures) life.critter(h.group, { behaviour, hero: heroHandle.group.position, walk: H.walk, roam: 1.4 });
      const confetti = life.bursts({ capacity: 120, cut: 'confetti', colors: [DW_PAL.red, DW_PAL.saffronBright, DW_PAL.cobalt, DW_PAL.zongziGreen, DW_PAL.cream], size: [0.12, 0.2] });

      return { heroHandle, stationLanterns, coinItems, life, confetti, fgSpecs, keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
    },
  };
}

// ============================================================================
// SECTION 4: ZHONGQIU / MID-AUTUMN FESTIVAL (中秋节 — Golden Autumn Moon)
// ============================================================================
function createZhongqiuSection() {
  const POND = { x: -10.8, z: -13.6, rx: 6.4, rz: 4.1 };
  const { inPond, pondOutline } = makePondHelpers(POND);
  const stationPos = {
    change:       { x: 4.2,   z: 1.5,   walkTo: [4.8, 3.2],    r: 3.3 },
    mooncakes:    { x: -3.2,  z: -4.2,  walkTo: [-1.8, -3.4],  r: 3.4 },
    moonphases:   { x: 9.8,   z: -6.8,  walkTo: [7.6, -6.0],   r: 3.6 },
    moonlanterns: { x: -15.8, z: -17.4, walkTo: [-14.8, -16.6], r: 3.6 },
  };

  return {
    meta: SECTIONS_META.zhongqiu,
    heroStart: HERO_START,
    stationPos,
    buildWorld(H, opts = {}) {
      const { walk, flags } = H;
      const O = opts.origin || { x: 0, z: 0 };
      const RES = opts.res ?? 1;
      const stampScale = opts.stampScale ?? 1;
      const at = (o = {}) => ({
        ...o,
        ...(o.x != null ? { x: o.x + O.x } : {}),
        ...(o.z != null ? { z: o.z + O.z } : {}),
        ...(o.wx != null ? { wx: o.wx + O.x } : {}),
        ...(o.wz != null ? { wz: o.wz + O.z } : {}),
      });
      const popup = (pts, paint, o = {}) => H.popup(pts, paint, at({ res: RES, ...o }));
      const lamp = (x, y, z, k, d) => H.lamp(x + O.x, y, z + O.z, k, d);
      const solid = (x, z, r) => H.walk.solid(x + O.x, z + O.z, r);
      const spot = (name, x, z) => { H.spots[name] = [x + O.x, z + O.z]; };
      const laneDist = (x, z) => Math.min(mainLane.dist(x - O.x, z - O.z), westLane.dist(x - O.x, z - O.z));
      const inPondAt = (x, z, k = 1) => inPond(x - O.x, z - O.z, k);
      const keepOut = [];
      const mark = (x, z, r) => keepOut.push([x + O.x, z + O.z, r]);
      let rnd = P2.rng(5026);

      const STAMP = {
        treeA: Array.from({ length: 4 }, (_, i) => { const [pts, paint] = osmanthusTreePiece(P2.rng(3300 + i * 17), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        treeB: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = autumnMaplePiece(P2.rng(3400 + i * 19), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        reed: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = bambooPiece(P2.rng(3500 + i * 23), i); return { pts, materials: H.printed(pts, paint, { cross: false, res: 0.9 * stampScale }) }; }),
        rock: Array.from({ length: 3 }, (_, i) => { const [pts, paint] = scholarRockPiece(P2.rng(3600 + i * 29), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.9 * stampScale }) }; }),
        lantern: Array.from({ length: 2 }, (_, i) => { const [pts, paint] = rabbitLanternPolePiece(P2.rng(3700 + i * 31), i); return { pts, materials: H.printed(pts, paint, { cross: true, res: 0.95 * stampScale }) }; }),
        bush: Array.from({ length: 3 }, (_, i) => {
          const sp = autumnBushSpec(P2.rng(3750 + i * 37), i);
          return { ...sp, backMats: H.printed(sp.backPts, sp.paintBack, { cross: false, res: 0.85 * stampScale }), frontMats: H.printed(sp.frontPts, sp.paintFront, { cross: false, res: 0.85 * stampScale }) };
        }),
      };
      const placeBush = (x, z, opts = {}) => {
        const st = STAMP.bush[Math.floor(rnd() * STAMP.bush.length)];
        return popup(null, null, { node: blossomBushFromStamp(st), height: st.w * 0.42, x, z, ...opts });
      };
      const placeStamped = (pool, x, z, opts = {}) => {
        const item = pool[Math.floor(rnd() * pool.length)];
        return popup(item.pts, null, { materials: item.materials, x, z, ...opts });
      };

      const stationLanterns = {};
      const coinItems = [];
      const LIFE_DATA = { chimneys: [], creatures: [], floaters: [] };

      if (flags.TEST) {
        const bao = opts.bao || createLittleBao(H.paper, 'zhongqiu');
        const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: 2, z: -4, sway: 0.15, scale: 1.25 });
        if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
        H.glowing(popup(null, null, { node: moonGateArch({ paper: H.paper, seed: 341 }), height: 6.9, x: 2, z: -11 }).group);
        return { heroHandle, stationLanterns, coinItems, life: null, confetti: null, fgSpecs: [], keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
      }

      // Station 1: Walk-Through Circular Moon Gate & Jade Rabbit Mortar (嫦娥奔月)
      {
        const px = 4.2, pz = 0.6;
        const gate = moonGateArch({ paper: H.paper, seed: 341, print: H.cardOpts(px, pz) });
        const h = popup(null, null, { node: gate, height: 6.9, x: px, z: pz, yaw: 0.14 });
        H.glowing(h.group);
        lamp(px - 2.0, 4.0, pz + 0.5, 1.0, 12); lamp(px + 2.0, 4.0, pz + 0.5, 1.0, 12);
        solid(px - 3.3, pz, 1.0); solid(px + 3.3, pz, 1.0);
        mark(px, pz, 4.6); spot('moongate', px, pz);
        stationLanterns.change = [h.group];
        popup(...jadeMortarPiece(), { x: px + 4.8, z: pz + 1.8, yaw: -0.32, scale: 1.08, solid: 0.9 });
        mark(px + 4.8, pz + 1.8, 2.2);
      }

      // Station 2: Mid-Autumn Mooncake Bakery Courtyard House (做月饼)
      {
        const hx = -5.8, hz = -4.6, yaw = 0.32;
        const house = mooncakeBakeryHouse({ w: 5.6, d: 4.3, wallH: 3.5, roofH: 2.5, roofCol: ZQ_PAL.roofIndigo, signCol: ZQ_PAL.persimmon, chimney: true, paper: H.paper, seed: 371, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: house, height: 6.0, x: hx, z: hz, yaw, solid: 3.5 });
        H.glowing(h.group); lamp(hx + Math.sin(yaw) * 2.8, 2.5, hz + Math.cos(yaw) * 2.8, 1.1, 12);
        if (house.userData.chimneyTop) LIFE_DATA.chimneys.push(house.userData.chimneyTop);
        mark(hx, hz, 4.4); spot('mooncakes', hx, hz); stationLanterns.mooncakes = [h.group];
        popup(...mooncakeTablePiece(), { x: -2.0, z: -5.8, yaw: -0.25, scale: 1.1, solid: 0.8 }); mark(-2.0, -5.8, 1.8);
      }

      // North Osmanthus Tea House
      {
        const hx = 1.6, hz = -19.2, yaw = -0.12;
        const shop = mooncakeBakeryHouse({ w: 4.8, d: 3.8, wallH: 3.2, roofH: 2.3, roofCol: ZQ_PAL.roofBronze, signCol: ZQ_PAL.osmanthus, chimney: false, paper: H.paper, seed: 379, print: H.cardOpts(hx, hz) });
        const h = popup(null, null, { node: shop, height: 5.5, x: hx, z: hz, yaw, solid: 3.1 });
        H.glowing(h.group); lamp(hx, 2.4, hz + 2.4, 0.9, 11); mark(hx, hz, 4.0);
      }

      // Station 3: Walkable Moon-Viewing Timber Terrace & Astrolabe (赏满月)
      {
        const sx = 10.6, sz = -6.8;
        const terrace = buildWalkableDeck({
          w: 6.0, d: 4.2, h: 0.4,
          postCol: ZQ_PAL.wood, postDark: ZQ_PAL.woodDark, trimCol: ZQ_PAL.osmanthus,
          deckCol: '#95613b', rugCol: ZQ_PAL.roofIndigo, rugTrim: ZQ_PAL.moonGold,
          paper: H.paper, seed: 411, print: H.cardOpts(sx, sz),
        });
        terrace.name = 'moonTerrace';
        const sh = popup(null, null, { node: terrace, height: 0.4, x: sx, z: sz, level: true });
        walk.add(terrace); spot('moonphases', sx, sz); mark(sx, sz, 4.2);

        const deck = terrace.userData.deck, dOrder = sh.order + 0.5;
        popup(...moonTelescopePiece(), { parent: deck, x: -1.35, z: -2.35, scale: 1.05, order: dOrder, wx: sx - 1.35, wz: sz - 2.35, base: 0.4, solid: 0.7 });
        popup(...mooncakeTablePiece(), { parent: deck, x: 1.3, z: -2.3, scale: 0.92, order: dOrder + 0.1, wx: sx + 1.3, wz: sz - 2.3, base: 0.4, solid: 0.7 });
        const l1 = placeStamped(STAMP.lantern, sx - 3.6, sz + 2.1, { cross: true, scale: 0.96 });
        const l2 = placeStamped(STAMP.lantern, sx + 3.6, sz + 1.9, { cross: true, scale: 0.96 });
        H.glowing(l1.group); H.glowing(l2.group); lamp(sx, 3.6, sz + 1.2, 1.0, 12);
        stationLanterns.moonphases = [l1.group, l2.group];
      }

      // Scenic East Osmanthus Pavilion
      {
        const tx = 13.8, tz = -15.4;
        const pav = moonViewingPavilion({ r: 2.7, h: 3.1, roofH: 2.6, paper: H.paper, seed: 389, print: H.cardOpts(tx, tz) });
        const h = popup(null, null, { node: pav, height: 5.7, x: tx, z: tz, yaw: 0.2, solid: 2.9 });
        H.glowing(h.group); lamp(tx - 1.5, 3.0, tz + 2.0, 1.1, 12);
        mark(tx, tz, 4.2); spot('eastPavilion', tx, tz);
        placeStamped(STAMP.treeA, tx - 3.9, tz - 1.5, { cross: true, scale: 0.98, sway: 0.65, solid: 0.6 });
        placeStamped(STAMP.treeB, tx + 3.8, tz + 0.8, { cross: true, scale: 0.95, sway: 0.65, solid: 0.6 });
      }

      // Station 4: Walkable Arched Moon Bridge + Mid-Autumn Rabbit Lantern Pavilion (中秋花灯)
      {
        const bx = POND.x, bz = POND.z, yawB = Math.atan2(-4.8, -3.0);
        const br = buildArchedBridge({
          span: 12.2, width: 3.4,
          deckCol: ZQ_PAL.stone, deckDark: ZQ_PAL.stoneDark,
          sideCol: ZQ_PAL.stone, sideDark: ZQ_PAL.stoneDark,
          railCol: ZQ_PAL.roofIndigo, balusterCol: ZQ_PAL.moonGold, ink: ZQ_PAL.ink,
          paper: H.paper, seed: 395, print: H.cardOpts(bx, bz),
        });
        br.name = 'moonBridge';
        popup(null, null, { node: br, height: 4.0, x: bx, z: bz, yaw: yawB, self: true });
        walk.add(br); spot('bridge', bx, bz);
        walk.block((x, z) => inPondAt(x, z, 0.95)); mark(POND.x, POND.z, 7.0);

        for (const [lx, lz, sc] of [[-12.8, -15.6, 0.95], [-8.6, -15.4, 0.88], [-13.4, -11.6, 0.9]]) {
          LIFE_DATA.floaters.push([popup(...lotusLanternBoatPiece(), { x: lx, z: lz, scale: sc, sway: 0.3 }), 0.45]);
        }

        const mx = -18.4, mz = -19.6;
        const pav = moonViewingPavilion({ r: 2.5, h: 3.1, roofH: 2.6, paper: H.paper, seed: 388, print: H.cardOpts(mx, mz) });
        const ph = popup(null, null, { node: pav, height: 5.7, x: mx, z: mz, yaw: 0.25, solid: 2.4 });
        const rl = placeStamped(STAMP.lantern, mx + 2.8, mz + 1.4, { cross: true, scale: 1.02, solid: 0.45 });
        H.glowing(ph.group); H.glowing(rl.group); lamp(mx + 1.4, 3.4, mz + 1.5, 1.15, 12);
        stationLanterns.moonlanterns = [ph.group, rl.group]; spot('moonlanterns', mx, mz);
        placeStamped(STAMP.treeA, mx + 3.2, mz - 3.6, { cross: true, scale: 1.05, sway: 0.72, solid: 0.7 });
        mark(mx, mz, 4.6);
      }

      // Jade Rabbits & Autumn Cranes + Rabbit Lanterns along path
      LIFE_DATA.creatures.push(
        [popup(...jadeRabbitPiece(), { x: -14.8, z: -15.6, scale: 1.04 }), 'shy'],
        [popup(...jadeRabbitPiece(), { x: 8.4, z: -1.8, scale: 1.0 }), 'pet'],
        [popup(...autumnCranePiece(), { x: 1.2, z: -10.8, scale: 0.96 }), 'peck'],
        [popup(...autumnCranePiece(), { x: -4.2, z: -10.2, scale: 0.94 }), 'graze'],
      );
      for (const [lx, lz] of [[1.4, -3.5], [4.6, -10.5], [8.8, -12.6], [-5.2, -8.8]]) {
        const lh = placeStamped(STAMP.lantern, lx, lz, { cross: true, scale: 0.94, solid: 0.4 });
        H.glowing(lh.group); lamp(lx, 3.4, lz, 0.8, 10); mark(lx, lz, 1.3);
      }

      // 5 Collectible Golden Mooncake Medallions
      [[3.8, -3.6], [5.8, -9.6], [-1.4, -8.8], [-12.8, -16.8], [10.2, -16.2]].forEach(([cx, cz], idx) => {
        const node = festivalCollectibleNode(H.paper, 3520 + idx * 13, {
          tabRing: ZQ_PAL.persimmon, mainCol: ZQ_PAL.moonGold, rimCol: ZQ_PAL.mooncake, innerCol: ZQ_PAL.persimmon, stemCol: ZQ_PAL.roofIndigo,
        });
        const h = popup(null, null, { node, height: 1.9, x: cx, z: cz, yaw: 0.15, scale: 0.95 });
        H.glowing(h.group);
        coinItems.push({ x: cx, z: cz, handle: h, node, collected: false, collectT: 0, startPos: new THREE.Vector3(cx, 0.05, cz) });
      });

      // Far golden-indigo autumn hills
      for (const [hx, hz] of [[-28, -36], [0, -39], [28, -35]]) {
        for (let k = 0; k < 3; k++) popup(...themedHillPiece(P2.rng(3810 + k * 7), k, '#7e798c', ZQ_PAL.cream, ZQ_PAL.ink), { x: hx + (k - 1) * 1.1, z: hz + k * 1.6 });
        mark(hx, hz + 1.5, 6.2);
      }

      const bao = opts.bao || createLittleBao(H.paper, 'zhongqiu');
      const heroHandle = opts.heroHandle || popup(null, null, { node: bao, height: 3.1, x: HERO_START[0], z: HERO_START[1], yaw: -0.32, sway: 0.15, scale: 1.25 });
      if (!opts.heroHandle && !opts.skipHero) H.setHero(heroHandle, { stride: bao.userData.stride });
      mark(HERO_START[0], HERO_START[1], 2.2);

      const fgSpecs = [[-1.02, 5.0, 1.9, 'treeA'], [-0.36, 6.8, 1.65, 'bush'], [1.02, 6.5, 1.95, 'treeB'], [0.34, 7.8, 1.5, 'treeA']];

      const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 388, wind: [0.88, 0.42] });
      life.fallers({ count: 55, cut: 'petal', colors: [ZQ_PAL.osmanthusBright, ZQ_PAL.persimmon, ZQ_PAL.moonGold, ZQ_PAL.mapleRed], size: [0.16, 0.27], fall: [0.52, 0.92], land: 8 });
      life.flock({ size: 5, height: 3.4, colors: ['#f5ecda', '#4c566a'] });
      life.puffs({ at: LIFE_DATA.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.22, 0.46], colors: ['#f7efe0', '#eadec8'], night: 0.72 });
      life.motes({ count: 40, colors: ['#ffe48a', '#ffb84d', '#fff0b2'], size: [0.055, 0.09], height: [0.5, 2.8], rise: 0.14, glow: 1.9, day: 0.12, night: 1.0 });
      for (const [h, roam] of LIFE_DATA.floaters) life.critter(h.group, { behaviour: 'float', roam });
      for (const [h, behaviour] of LIFE_DATA.creatures) life.critter(h.group, { behaviour, hero: heroHandle.group.position, walk: H.walk, roam: 1.4 });
      const confetti = life.bursts({ capacity: 120, cut: 'confetti', colors: [ZQ_PAL.osmanthusBright, ZQ_PAL.persimmon, ZQ_PAL.moonGold, ZQ_PAL.roofIndigo, ZQ_PAL.cream], size: [0.12, 0.2] });

      return { heroHandle, stationLanterns, coinItems, life, confetti, fgSpecs, keepOut, laneDist, inPond: inPondAt, STAMP, placeBush, placeStamped, origin: O };
    },
  };
}

export function getSectionBuilder(sectionId) {
  const id = resolveSectionId(sectionId);
  if (id === 'qingming') return createQingmingSection();
  if (id === 'duanwu') return createDuanwuSection();
  if (id === 'zhongqiu') return createZhongqiuSection();
  return createCnySection();
}

// ---- Ground data for the single joined map (one printed sheet, four districts) ----
// Each district keeps its own pond, plaza patches, water inks and ground marks; the
// grand map blends the palettes across the borders so the seasons drift naturally.
export const DISTRICT_PALETTES = { cny: PAL, qingming: QM_PAL, duanwu: DW_PAL, zhongqiu: ZQ_PAL };

export const DISTRICT_GROUND = {
  cny: {
    pond: { x: -10.8, z: -13.6, rx: 6.4, rz: 4.0 },
    water: { surface: PAL.pond, deep: PAL.pondDeep, rim: PAL.pondRim, foam: PAL.foam },
    decor: 'koi',
    ring: { col: PAL.red, fill: PAL.gold },
    drifts: { petals: [PAL.plumPink, PAL.plumCream, '#f0a6b2'], ticks: ['#758b5c', '#8b9968'], scraps: PAL.red },
    plazas: [[4.2, 2.2, 4.4, 3.6], [-3.5, -4.5, 5.2, 4.2], [9.2, -7.2, 5.2, 4.4], [11.8, -15.0, 4.6, 4.2], [-16.2, -17.4, 4.4, 3.8]],
  },
  qingming: {
    pond: { x: -10.6, z: -13.5, rx: 6.3, rz: 4.0 },
    water: { surface: QM_PAL.water, deep: QM_PAL.waterDeep, rim: QM_PAL.waterRim, foam: QM_PAL.foam },
    decor: 'petals',
    ring: { col: QM_PAL.qingtuan, fill: QM_PAL.chrysanthemum },
    drifts: { petals: [QM_PAL.peachPink, QM_PAL.peachCream, QM_PAL.chrysanthemum], ticks: [QM_PAL.willow, QM_PAL.willowLight], scraps: QM_PAL.qingtuan },
    plazas: [[3.8, 1.8, 4.5, 3.6], [-3.5, -4.5, 5.2, 4.2], [9.8, -7.0, 5.2, 4.4], [12.0, -15.2, 4.6, 4.0], [-15.8, -17.4, 4.6, 3.9]],
  },
  duanwu: {
    pond: { x: -10.5, z: -13.5, rx: 6.7, rz: 4.2 },
    water: { surface: DW_PAL.river, deep: DW_PAL.riverDeep, rim: DW_PAL.riverRim, foam: DW_PAL.foam },
    decor: 'lotus',
    ring: { col: DW_PAL.cobalt, fill: DW_PAL.saffron },
    drifts: { petals: [DW_PAL.lotusPink, DW_PAL.saffronBright, DW_PAL.cream], ticks: [DW_PAL.reed, DW_PAL.reedBright], scraps: DW_PAL.red },
    plazas: [[4.2, 2.0, 4.5, 3.6], [-3.5, -4.5, 5.2, 4.2], [9.8, -7.0, 5.2, 4.4], [12.0, -15.2, 4.6, 4.0], [-15.8, -17.4, 4.6, 3.9]],
  },
  zhongqiu: {
    pond: { x: -10.8, z: -13.6, rx: 6.4, rz: 4.1 },
    water: { surface: ZQ_PAL.pond, deep: ZQ_PAL.pondDeep, rim: ZQ_PAL.pondRim, foam: ZQ_PAL.foam },
    decor: 'moon',
    ring: { col: ZQ_PAL.persimmon, fill: ZQ_PAL.moonGold },
    drifts: { petals: [ZQ_PAL.osmanthusBright, ZQ_PAL.moonGold, ZQ_PAL.mooncake], ticks: ['#8a7e54', '#768256'], scraps: ZQ_PAL.mapleRed },
    plazas: [[4.2, 2.2, 4.4, 3.6], [-3.5, -4.5, 5.2, 4.2], [9.8, -7.0, 5.2, 4.4], [12.0, -15.2, 4.6, 4.2], [-15.8, -17.4, 4.6, 3.9]],
  },
};
