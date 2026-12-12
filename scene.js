// scene.js — Little Bao's Four Chinese Festivals: ONE continuous pop-up map.
// A single printed ground sheet runs from the Spring Festival courtyard, through the
// Qingming spring hillside and the Duanwu summer riverfront, to the Mid-Autumn moon
// courtyard; the palettes blend across the borders so the seasons drift gradually.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createHarness } from './harness.js';
import { GRAND_HARNESS_OPTS, DISTRICTS, printGrandGround, buildGrandWorld, districtAtZ, travelPoint, HERO_START } from './combined.js';
import { resolveSectionId, SECTIONS_META } from './sections.js';
import { createGame } from './game.js';

const params = new URLSearchParams(location.search);
const isCapture = params.has('capture');
const startDistrict = resolveSectionId(params.get('section'));

const H = createHarness(GRAND_HARNESS_OPTS);
const { flags } = H;

printGrandGround(H);
const world = buildGrandWorld(H);
const STATIONS = world.stations;
const STATION_POS = Object.fromEntries(STATIONS.map((s) => [s.id, s.pos]));

// ---- 1. Page chrome: festival bookmarks travel the map instead of reloading it --
const navBar = document.getElementById('section-nav');
let currentDistrict = startDistrict;

function paintDistrictChrome(id) {
  const meta = SECTIONS_META[id];
  document.body.dataset.festival = id;
  document.title = `${meta.title} — One Pop-Up Map, Four Chinese Festivals`;
  const hint = document.getElementById('hint');
  if (hint) hint.textContent = meta.hint;
  if (navBar) {
    navBar.querySelectorAll('.section-tab').forEach((b) => {
      const on = b.dataset.section === id;
      b.classList.toggle('active-tab', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
  }
}

if (navBar) {
  navBar.innerHTML = DISTRICTS.map((d) => {
    const m = SECTIONS_META[d.id];
    return `
      <button class="paper-tab section-tab" data-section="${d.id}" title="Walk to ${m.tabName} (${m.tabZh}) · Key ${m.index}">
        <span class="sec-icon">${m.tabIcon}</span>
        <span class="sec-label">${m.tabName}</span>
        <span class="sec-zh">${m.tabZh}</span>
      </button>`;
  }).join('');
  navBar.querySelectorAll('.section-tab').forEach((btn) => {
    btn.addEventListener('click', () => travelTo(btn.dataset.section));
  });
}

function travelTo(id, { silent = false } = {}) {
  const target = travelPoint(id);
  if (window.__papercraft?.place) window.__papercraft.place(target.x, target.z);
  currentDistrict = id;
  paintDistrictChrome(id);
  game?.setDistrict(id);
  if (!silent) {
    const meta = SECTIONS_META[id];
    document.getElementById('paper-toast')?.classList.add('show');
    const toast = document.getElementById('paper-toast');
    if (toast) {
      toast.textContent = `Arrived at ${meta.tabIcon} ${meta.tabName} · ${meta.tabZh}`;
      setTimeout(() => toast.classList.remove('show'), 2200);
    }
  }
}

// ---- 2. Life, coins and the hero are shared by the whole map ------------------
let life = null;
for (const d of world.districts) {
  if (d.world.life) {
    d.world.life.setNight(flags.MOOD === 'festivalNight' || flags.MOOD === 'night' || flags.MOOD === 'dusk' ? 1 : 0);
    d.world.life.reset(H.target);
  }
}
const coinItems = world.coinItems.map((c) => ({ ...c }));
const stationLanterns = world.stationLanterns;

// ---- 3. Diegetic hand-inked click target ring on the ground -------------------
function createInkTargetMesh() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = P2.rng(19);
  g.strokeStyle = 'rgba(61, 34, 24, 0.72)';
  g.lineCap = 'round';
  const cx = 64, cy = 64, R = 42;
  for (let i = 0; i < 9; i++) {
    const a0 = (i / 9) * Math.PI * 2 + (r() - 0.5) * 0.1;
    const span = (Math.PI * 2 / 9) * (0.52 + r() * 0.14);
    g.lineWidth = 3.6 + r() * 1.6;
    g.beginPath();
    for (let s = 0; s <= 3; s++) {
      const a = a0 + (span * s) / 3, rr = R * (0.96 + r() * 0.08);
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (s === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.lineWidth = 3.4;
  g.beginPath(); g.moveTo(cx - 10, cy - 10); g.lineTo(cx + 10, cy + 10); g.stroke();
  g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(cx + 10, cy - 10); g.lineTo(cx - 10, cy + 10); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.06;
  H.scene.add(mesh);
  return mesh;
}
const inkTarget = createInkTargetMesh();
let walkGoal = null;
let inkAlpha = 0;

// ---- 4. Start the harness, then place the hero where the deep link asks -------
H.start();
H.setOpen(true);
H.onRestart(() => H.setOpen(true));

// ---- 5. Wire the game controller across all eighteen stations ----------------
let eveningBlend = flags.MOOD === 'festivalNight' ? 1 : 0;
let targetEvening = eveningBlend;
let nearbyStation = null;
let firstInputDone = false;

const game = createGame({
  districts: world.districts.map((d) => ({ id: d.id, meta: d.meta })),
  startDistrict,
  totalCoins: 5,
  ignoreStorage: isCapture,
  onTravel: (id) => travelTo(id),
  onStationComplete: (id) => {
    const pos = STATION_POS[id];
    const st = STATIONS.find((s) => s.id === id);
    const district = world.districts.find((d) => d.id === (st?.district || currentDistrict));
    if (pos && district?.world.confetti) {
      district.world.confetti.spawn([pos.walkTo[0], 2.5, pos.walkTo[1]], { count: 36, speed: [1.4, 2.6], upBoost: 1.25 });
    }
    for (const grp of stationLanterns[id] || []) grp.traverse((o) => o.userData.setGlow?.(1.85));
  },
  onWalkToStation: (id) => {
    const pos = STATION_POS[id];
    if (!pos) return;
    walkGoal = { x: pos.walkTo[0], z: pos.walkTo[1], openStationId: id };
    inkTarget.position.set(pos.walkTo[0], 0.06, pos.walkTo[1]);
    inkAlpha = 0.9;
  },
  onToggleEvening: (isEv) => {
    targetEvening = isEv ? 1 : 0;
    if (isEv) {
      for (const d of world.districts) {
        const c = d.world.confetti;
        if (c) {
          const p = world.heroHandle.group.position;
          c.spawn([p.x, p.y + 3.2, p.z], { count: 44, speed: [1.6, 2.9], upBoost: 1.3 });
        }
      }
    }
  },
  onSheetToggle: (open) => {
    if (open) {
      walkGoal = null;
      window.__papercraft?.steer(null, null);
    }
  },
});

paintDistrictChrome(startDistrict);
if (startDistrict !== DISTRICTS[0].id) {
  const t = travelPoint(startDistrict);
  window.__papercraft.place(t.x, t.z);
}

const dismissHint = () => {
  if (firstInputDone) return;
  firstInputDone = true;
  game.audio.unlock();
  const hint = document.getElementById('hint');
  if (hint) { hint.style.transition = 'opacity 1.2s'; hint.style.opacity = '0'; }
};

// ---- 6. Click the ground to walk; click a station to walk up and play --------
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let ptrDown = null;

H.renderer.domElement.addEventListener('pointerdown', (e) => {
  dismissHint();
  ptrDown = { x: e.clientX, y: e.clientY };
});
H.renderer.domElement.addEventListener('pointerup', (e) => {
  if (!ptrDown || game.isSheetOpen() || flags.TEST) return;
  const dist = Math.hypot(e.clientX - ptrDown.x, e.clientY - ptrDown.y);
  ptrDown = null;
  if (dist > 8) return;
  const rect = H.renderer.domElement.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  const sy = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera({ x: sx, y: sy }, H.camera);
  const hit = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(groundPlane, hit)) return;

  let clickedSt = null;
  for (const st of STATIONS) {
    const p = STATION_POS[st.id];
    if (Math.hypot(hit.x - p.x, hit.z - p.z) < p.r + 1.1 || Math.hypot(hit.x - p.walkTo[0], hit.z - p.walkTo[1]) < 2.3) {
      clickedSt = st;
      break;
    }
  }
  if (clickedSt) {
    const p = STATION_POS[clickedSt.id];
    const hp = window.__papercraft.heroPos;
    if (Math.hypot(hp.x - p.walkTo[0], hp.z - p.walkTo[1]) < 3.2) {
      game.openStation(clickedSt.id);
      return;
    }
    walkGoal = { x: p.walkTo[0], z: p.walkTo[1], openStationId: clickedSt.id };
    inkTarget.position.set(p.walkTo[0], 0.06, p.walkTo[1]);
  } else {
    walkGoal = { x: hit.x, z: hit.z, openStationId: null };
    inkTarget.position.set(hit.x, 0.06, hit.z);
  }
  inkTarget.rotation.z = (hit.x * 2.1 + hit.z) % 6.28;
  inkAlpha = 0.9;
});

// ---- 7. Keys: WASD / arrows, Space, N (night), P (passport), F (fold), 1-4 ----
addEventListener('keydown', (e) => {
  dismissHint();
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    if (walkGoal) {
      walkGoal = null;
      window.__papercraft?.steer(null, null);
    }
  }
  if ((e.code === 'Space' || e.code === 'Enter') && nearbyStation && !game.isSheetOpen()) {
    e.preventDefault();
    game.openStation(nearbyStation.id);
  }
  if (e.code === 'KeyN' && !game.isSheetOpen()) {
    game.state.evening = !game.state.evening;
    targetEvening = game.state.evening ? 1 : 0;
    const meta = SECTIONS_META[currentDistrict];
    const moodBtn = document.getElementById('mood-btn');
    if (moodBtn) moodBtn.textContent = game.state.evening ? meta.dayLabel : meta.nightLabel;
  }
  if (e.code === 'KeyP' && !game.isSheetOpen()) game.openPassport();
  if (e.code === 'KeyF' && !game.isSheetOpen()) window.__papercraft?.toggle();
  if (!game.isSheetOpen() && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    const d = DISTRICTS[Number(e.code.slice(-1)) - 1];
    if (d) travelTo(d.id);
  }
});

document.getElementById('station-prompt')?.addEventListener('click', () => {
  const id = document.getElementById('station-prompt')?.dataset.id;
  if (id) game.openStation(id);
});

// ---- 8. Per-frame: night blend, walking, coins, stations, current district ----
let stuckTimer = 0;
const lastHeroPos = new THREE.Vector2(HERO_START[0], HERO_START[1]);

H.onStep((t, dt) => {
  if (Math.abs(eveningBlend - targetEvening) > 0.002) {
    eveningBlend += (targetEvening - eveningBlend) * Math.min(1, dt * 1.4);
    H.mixMood('day', 'festivalNight', eveningBlend);
    for (const d of world.districts) d.world.life?.setNight(eveningBlend);
  }

  if (flags.TEST || !window.__papercraft) return;
  const hp = window.__papercraft.heroPos;

  // the district the hero stands in colours the page chrome as he walks
  const here = districtAtZ(hp.z);
  if (here !== currentDistrict) {
    currentDistrict = here;
    paintDistrictChrome(here);
    game.setDistrict(here);
  }

  if (walkGoal && !game.isSheetOpen()) {
    const dx = walkGoal.x - hp.x, dz = walkGoal.z - hp.z;
    const d = Math.hypot(dx, dz);
    const movedStep = Math.hypot(hp.x - lastHeroPos.x, hp.z - lastHeroPos.y);
    stuckTimer = movedStep < 0.005 ? stuckTimer + dt : 0;
    if (d < 0.85 || stuckTimer > 0.9) {
      const openId = walkGoal.openStationId;
      walkGoal = null;
      stuckTimer = 0;
      window.__papercraft.steer(null, null);
      if (openId && d < 3.5) game.openStation(openId);
    } else {
      window.__papercraft.steer(dx, dz);
    }
  }
  lastHeroPos.set(hp.x, hp.z);

  if (!walkGoal && inkAlpha > 0) inkAlpha = Math.max(0, inkAlpha - dt * 1.1);
  inkTarget.material.opacity = inkAlpha;

  for (const item of coinItems) {
    const card = item.node.userData.coinCard;
    if (!item.collected) {
      card.rotation.z = Math.sin(t * 1.7 + item.x) * 0.13;
      card.rotation.y = Math.sin(t * 0.9 + item.z) * 0.35;
      card.position.y = Math.sin(t * 2.2 + item.x) * 0.08;
      if (firstInputDone && t > 1.5 && Math.hypot(hp.x - item.x, hp.z - item.z) < 2.0) {
        item.collected = true;
        item.collectT = 0;
        item.startPos.copy(item.handle.group.position);
        game.addCoin(item.district);
        world.districts.find((d) => d.id === item.district)?.world.confetti?.spawn([item.x, 1.4, item.z], { count: 18, speed: [1.1, 1.9], upBoost: 1.1 });
      }
    } else if (item.collectT < 0.72) {
      item.collectT += dt;
      const u = Math.min(1, item.collectT / 0.72);
      const grp = item.handle.group;
      if (u < 0.3) {
        const k = u / 0.3;
        grp.position.set(item.startPos.x, item.startPos.y + Math.sin(k * Math.PI) * 1.2, item.startPos.z);
      } else {
        const k = (u - 0.3) / 0.7, e = k * k * (3 - 2 * k);
        grp.position.set(
          THREE.MathUtils.lerp(item.startPos.x, hp.x, e),
          THREE.MathUtils.lerp(item.startPos.y + 0.8, hp.y + 3.8, e),
          THREE.MathUtils.lerp(item.startPos.z, hp.z, e)
        );
        grp.scale.setScalar(Math.max(0.01, 1 - e));
      }
      card.rotation.y = u * u * Math.PI * 5;
      if (u >= 1) grp.visible = false;
    }
  }

  let found = null, bestD = 3.3;
  for (const st of STATIONS) {
    const p = STATION_POS[st.id];
    const d = Math.hypot(hp.x - p.walkTo[0], hp.z - p.walkTo[1]);
    if (d < bestD) { bestD = d; found = st; }
  }
  if (found !== nearbyStation) {
    nearbyStation = found;
    game.setNearbyStation(found);
  }
});

// ---- 9. API for E2E verification --------------------------------------------
const api = {
  district: () => currentDistrict,
  districts: DISTRICTS.map((d) => d.id),
  travelTo,
  game,
  STATIONS,
  STATION_POS,
  world,
  HERO_START,
};
window.__festivalGame = api;
window.__cnyGame = api;
