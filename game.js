// game.js — Educational Four Traditional Chinese Festivals Mini-Games & Paper Storybook UI (ages 5–10)
import { scheduleWarmBell, scheduleHarpPluck, scheduleFeltNote, makeHallIR } from 'papercraft/lib/paper-music.js';
import { SECTION_ORDER, SECTIONS_META } from './sections.js';

// ---- Pentatonic Chinese Festival Audio Synthesizer (Zero external assets) ----
class FestivalAudio {
  constructor() {
    this.ctx = null;
    this.dest = null;
    this.cache = new Map();
    this.muted = false;
  }
  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const master = this.ctx.createGain();
      master.gain.value = 0.55;
      const dry = this.ctx.createGain(); dry.gain.value = 0.82;
      const wet = this.ctx.createGain(); wet.gain.value = 0.28;
      const conv = this.ctx.createConvolver();
      conv.normalize = false;
      conv.buffer = makeHallIR(this.ctx, { duration: 1.8, seed: 88 });
      const bus = this.ctx.createGain();
      bus.connect(dry); dry.connect(master);
      bus.connect(conv); conv.connect(wet); wet.connect(master);
      master.connect(this.ctx.destination);
      this.dest = bus;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
  playCoin() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    scheduleHarpPluck(this.ctx, this.dest, 72, t, { vel: 0.16, dur: 1.1 });
    scheduleWarmBell(this.ctx, this.dest, 79, t + 0.08, { vel: 0.14, dur: 1.6 });
  }
  playTap(midi = 64) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    scheduleHarpPluck(this.ctx, this.dest, midi, this.ctx.currentTime, { vel: 0.15, dur: 0.9 });
  }
  playDrum() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.18);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(g); g.connect(this.dest);
    osc.start(t); osc.stop(t + 0.26);
  }
  playFirecracker() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const st = t + i * 0.065;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.045), this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.exp(-k / (d.length * 0.25));
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + i * 280; bp.Q.value = 1.2;
      const g = this.ctx.createGain(); g.gain.value = 0.26;
      src.connect(bp); bp.connect(g); g.connect(this.dest);
      src.start(st);
    }
  }
  playVictory() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [60, 64, 67, 69, 72, 76];
    notes.forEach((m, i) => {
      scheduleHarpPluck(this.ctx, this.dest, m, t + i * 0.09, { vel: 0.16, pan: (i - 2.5) * 0.15, dur: 1.5 });
      if (i === notes.length - 1 || i === 2) {
        scheduleWarmBell(this.ctx, this.dest, m + 12, t + i * 0.09 + 0.03, { vel: 0.11, dur: 2.0 });
      }
    });
  }
  playGrandFinale() {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const phrase = [60, 62, 64, 67, 69, 72, 74, 76, 79, 84];
    phrase.forEach((m, i) => {
      scheduleFeltNote(this.ctx, this.dest, this.cache, m, 0.22, t + i * 0.11, { seed: 12, pan: Math.sin(i) * 0.4 });
      if (i % 3 === 0) scheduleWarmBell(this.ctx, this.dest, m, t + i * 0.11, { vel: 0.1, dur: 2.2 });
    });
  }
}

// ---- Handcrafted Cut-Paper SVG Seals (crisp without external fonts!) ---------
const SEAL_SVG = {
  fu: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 11l5 5M11 24h14c-3 8-8 14-14 19M19 29v24M21 31l6 5"/>
      <path d="M31 13h22M34 21h16v9H34zM32 36h20v16H32zM42 36v16M32 44h20"/>
    </g></svg>`,
  dumpling: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M10 38c0-14 10-22 22-22s22 8 22 22c0 8-8 12-22 12S10 46 10 38z" fill="currentColor" opacity="0.22"/>
    <path d="M10 38c0-14 10-22 22-22s22 8 22 22c0 8-8 12-22 12S10 46 10 38z" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M20 22c2 5 5 8 5 8M32 16v11M44 22c-2 5-5 8-5 8" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
  </svg>`,
  hongbao: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <rect x="14" y="10" width="36" height="44" rx="4" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M14 22c10 10 26 10 36 0" fill="none" stroke="currentColor" stroke-width="3.8"/>
    <circle cx="32" cy="30" r="6" fill="currentColor"/>
  </svg>`,
  lion: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <circle cx="18" cy="18" r="6" fill="none" stroke="currentColor" stroke-width="3.8"/>
    <circle cx="46" cy="18" r="6" fill="none" stroke="currentColor" stroke-width="3.8"/>
    <rect x="14" y="18" width="36" height="30" rx="14" fill="none" stroke="currentColor" stroke-width="4"/>
    <circle cx="25" cy="31" r="3.4" fill="currentColor"/><circle cx="39" cy="31" r="3.4" fill="currentColor"/>
    <path d="M25 40c4 4 10 4 14 0" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
  </svg>`,
  zodiac: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="3.8" stroke-dasharray="6 5"/>
    <path d="M32 16l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z" fill="currentColor"/>
  </svg>`,
  lantern: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M24 12h16M26 48h12M32 48v8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="32" cy="30" rx="18" ry="15" fill="none" stroke="currentColor" stroke-width="4"/>
    <ellipse cx="32" cy="30" rx="8" ry="15" fill="none" stroke="currentColor" stroke-width="3"/>
  </svg>`,
  spring: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <g fill="currentColor">
      <circle cx="32" cy="18" r="8"/><circle cx="45" cy="28" r="8"/><circle cx="40" cy="44" r="8"/>
      <circle cx="24" cy="44" r="8"/><circle cx="19" cy="28" r="8"/>
    </g>
    <circle cx="32" cy="33" r="6" fill="var(--accent)"/>
  </svg>`,
  tomb: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M12 50h40M18 50V26a14 14 0 0 1 28 0v24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <path d="M32 24v16M26 32h12" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
  </svg>`,
  qingtuan: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <circle cx="32" cy="36" r="16" fill="currentColor" opacity="0.24"/>
    <circle cx="32" cy="36" r="16" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M32 14c6 2 10 6 10 10-6 0-10-4-10-10zM32 18c-6 1-10 5-10 9 6 0 10-3 10-9z" fill="currentColor"/>
  </svg>`,
  kite: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M32 10L52 28 32 48 12 28z" fill="currentColor" opacity="0.22"/>
    <path d="M32 10L52 28 32 48 12 28zM32 10v38M12 28h40" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M32 48c2 5-3 7 2 10" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`,
  willow: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M16 14c12 4 22 14 28 36M26 12c8 10 12 22 12 40M42 16c-6 12-10 24-12 36" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="24" cy="28" r="3.5" fill="currentColor"/><circle cx="38" cy="34" r="3.5" fill="currentColor"/>
  </svg>`,
  dragonboat: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M10 38h44l-6 10H16z" fill="currentColor" opacity="0.22"/>
    <path d="M10 38h44l-6 10H16zM48 38l6-12-8 2M14 38l-4-10M24 38v-12M36 38v-12" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  zongzi: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M32 12L52 48H12z" fill="currentColor" opacity="0.22"/>
    <path d="M32 12L52 48H12zM22 32h20M32 12v36" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round"/>
  </svg>`,
  sachet: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M32 12v8M20 26l12-8 12 8-4 20H24z" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M26 46v8M32 46v10M38 46v8" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`,
  quyuan: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <rect x="16" y="14" width="32" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3.8"/>
    <path d="M24 24h16M24 32h16M24 40h10" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
  </svg>`,
  mooncake: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <circle cx="32" cy="32" r="20" fill="currentColor" opacity="0.2"/>
    <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 3"/>
    <circle cx="32" cy="32" r="11" fill="none" stroke="currentColor" stroke-width="3.2"/>
    <path d="M26 32h12M32 26v12" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`,
  change: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <path d="M40 14a18 18 0 1 0 10 32 14 14 0 1 1-10-32z" fill="currentColor" opacity="0.24"/>
    <path d="M40 14a18 18 0 1 0 10 32 14 14 0 1 1-10-32z" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round"/>
    <circle cx="44" cy="24" r="3.5" fill="currentColor"/>
  </svg>`,
  fullmoon: `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
    <circle cx="32" cy="32" r="19" fill="currentColor" opacity="0.25"/>
    <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="4"/>
    <path d="M24 28c0-6 5-8 5 0M36 28c0-6 5-8 5 0" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="32" cy="36" r="6" fill="none" stroke="currentColor" stroke-width="3.2"/>
  </svg>`,
};

// ---- Stations Registry for All Four Festivals (18 Educational Stations!) ----
export const STATIONS_BY_SECTION = {
  cny: [
    {
      id: 'couplets', seal: 'fu',
      title: 'Upside-Down Fu & Couplets', zh: '贴春联 · 倒福 (Tiē Chūnlián · Dào Fú)', short: 'Grand Paifang Gate',
      fact: 'In Chinese, "upside-down" (倒, dào) sounds just like "has arrived" (到, dào)! Hanging the lucky character 福 (Fú) upside-down means: "Good Luck has arrived!"',
    },
    {
      id: 'dumplings', seal: 'dumpling',
      title: 'Make Lucky Dumplings', zh: '年夜饭 · 包饺子 (Niányèfàn · Bāo Jiǎozi)', short: 'Grandma’s Dumpling House',
      fact: 'On New Year’s Eve, families gather for the Reunion Dinner (年夜饭, niányèfàn) and fold dumplings (饺子, jiǎozi) shaped like ancient gold ingots (元宝, yuánbǎo) to wish for happiness and togetherness!',
    },
    {
      id: 'hongbao', seal: 'hongbao',
      title: 'Red Envelopes & Kind Wishes', zh: '发红包 · 拜年 (Fā Hóngbāo · Bàinián)', short: 'Octagonal Tea Pavilion',
      fact: 'Red envelopes (红包, hóngbāo) hold lucky money from grown-ups to keep kids safe and happy all year! Children share warm wishes like "新年快乐!" (Xīnnián Kuàilè — Happy New Year!).',
    },
    {
      id: 'liondance', seal: 'lion',
      title: 'Lion Dance vs. Grumpy Nian', zh: '舞狮 · 驱年兽 (Wǔshī · Qū Niánshòu)', short: 'Festival Drum Stage',
      fact: 'Legend says a monster named Nian (年, nián) feared three things: bright RED paper, booming DRUMS, and crackling FIRECRACKERS! Today, cheerful Lion Dances (舞狮, wǔshī) bring good luck!',
    },
    {
      id: 'zodiac', seal: 'zodiac',
      title: 'The 12 Zodiac Animals', zh: '十二生肖 (Shí’èr Shēngxiào)', short: 'Blossom Zodiac Garden',
      fact: 'Every Chinese New Year belongs to one of 12 animals (十二生肖, shí’èr shēngxiào) from a famous river race — Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Goat, Monkey, Rooster, Dog, and Pig!',
    },
    {
      id: 'lanterns', seal: 'lantern',
      title: 'Lantern Festival Riddles', zh: '元宵节 · 猜灯谜 (Yuánxiāo Jié · Cāi Dēngmí)', short: 'Koi Pond Lantern Bridge',
      fact: 'Day 15 of Chinese New Year is the Lantern Festival (元宵节, Yuánxiāo Jié)! Families stroll beneath glowing paper lanterns, eat sweet rice balls (汤圆, tāngyuán), and solve fun lantern riddles (灯谜, dēngmí)!',
    },
  ],
  qingming: [
    {
      id: 'tomb', seal: 'tomb',
      title: 'Tomb-Sweeping & Remembering', zh: '扫墓 · 祭祖 (Sǎomù · Jìzǔ)', short: 'Ancestral Memorial Terrace',
      fact: 'Qingming (清明, Qīngmíng — "Clear and Bright") is a warm spring day when families sweep away winter leaves, place fresh yellow and white chrysanthemums (菊花, júhuā), and share loving stories about ancestors!',
    },
    {
      id: 'qingtuan', seal: 'qingtuan',
      title: 'Make Sweet Green Qingtuan', zh: '做青团 (Zuò Qīngtuán)', short: 'Qingtuan Tea Cottage',
      fact: 'Qingtuan (青团, qīngtuán) are shiny jade-green rice balls colored with fresh spring mugwort leaves (艾草, àicǎo) and filled with sweet red bean paste — a classic Qingming picnic treat!',
    },
    {
      id: 'kites', seal: 'kite',
      title: 'Fly a Paper Swallow Kite', zh: '踏青 · 放风筝 (Tàqīng · Fàng Fēngzhēng)', short: 'Spring Kite Outlook Deck',
      fact: 'During Qingming spring outings (踏青, tàqīng), kids and families fly bright paper kites (风筝, fēngzhēng)! Traditional folklore says letting a kite soar carries away winter worries and brings good health!',
    },
    {
      id: 'willow', seal: 'willow',
      title: 'Willow Branch & Spring Poetry', zh: '插柳 · 踏青 (Chāliǔ · Tàqīng)', short: 'Willow Stream Pavilion',
      fact: 'Fresh willow branches (柳枝, liǔzhī) sprout first in spring! People weave willow crowns and remember the famous poem: "清明时节雨纷纷" — gentle spring rain falls softly at Qingming!',
    },
  ],
  duanwu: [
    {
      id: 'sachet', seal: 'sachet',
      title: 'Fragrant Sachet & 5-Color Thread', zh: '佩香囊 · 五彩绳 (Pèi Xiāngnáng · Wǔcǎishéng)', short: 'Riverfront Sachet Stall',
      fact: 'At Duanwu (端午节, Duānwǔ Jié), kids wear tiny silk sachets (香囊, xiāngnáng) filled with fragrant mugwort & calamus herbs, plus a braided Five-Color Thread (五彩绳) on their wrist for summer luck and health!',
    },
    {
      id: 'zongzi', seal: 'zongzi',
      title: 'Wrap Pyramid Zongzi', zh: '包粽子 (Bāo Zòngzi)', short: 'Zongzi Boathouse',
      fact: 'Zongzi (粽子, zòngzi) are sticky rice dumplings wrapped in fragrant green bamboo leaves (粽叶, zòngyè) into neat pyramids! Families tie them with cotton string and steam them with sweet jujubes or red beans!',
    },
    {
      id: 'dragonboat', seal: 'dragonboat',
      title: 'Dragon Boat Drum Race', zh: '赛龙舟 (Sài Lóngzhōu)', short: 'Riverside Race Pier',
      fact: 'Dragon Boat racing (赛龙舟, sài lóngzhōu) is all about teamwork! A drummer beats the bow drum ("DONG! DONG!") so 20 paddlers dip their oars at the exact same instant and skim across the river!',
    },
    {
      id: 'quyuan', seal: 'quyuan',
      title: 'Story of Poet Qu Yuan', zh: '纪念屈原 (Jìniàn Qū Yuán)', short: 'Qu Yuan Memorial Pavilion',
      fact: 'More than 2,000 years ago, people loved the brave poet Qu Yuan (屈原, Qū Yuán). Villagers raced wooden boats along the Miluo River and tossed bamboo-wrapped rice into the water to honor his memory!',
    },
  ],
  zhongqiu: [
    {
      id: 'change', seal: 'change',
      title: "Chang'e & the Jade Rabbit", zh: '嫦娥奔月 · 玉兔 (Cháng’é Bēnyuè)', short: 'Circular Moon Gate',
      fact: "Mid-Autumn legends tell of Chang'e (嫦娥, Cháng’é) who floated up to the Moon Palace, where her gentle friend the Jade Rabbit (玉兔, Yùtù) pounds magical herbs beneath a golden osmanthus tree (桂花树)!",
    },
    {
      id: 'mooncakes', seal: 'mooncake',
      title: 'Stamp & Bake Mooncakes', zh: '做月饼 (Zuò Yuèbǐng)', short: 'Mid-Autumn Mooncake Bakery',
      fact: 'Mooncakes (月饼, yuèbǐng) are round like the full harvest moon! Families press pretty wooden stamps onto golden pastry dough and share slices together to celebrate reunion (团圆, tuányuán)!',
    },
    {
      id: 'moonphases', seal: 'fullmoon',
      title: 'Full Moon Stargazing', zh: '赏满月 · 八月十五 (Shǎng Mǎnyuè)', short: 'Moon-Viewing Terrace',
      fact: 'Mid-Autumn Festival falls on the 15th day of the 8th lunar month (八月十五, Bāyuè Shíwǔ), when the autumn harvest moon is at its roundest and brightest — reminding families near and far that they share the same moon!',
    },
    {
      id: 'moonlanterns', seal: 'lantern',
      title: 'Mid-Autumn Lantern Riddles', zh: '中秋花灯 · 猜灯谜 (Zhōngqiū Huādēng)', short: 'Osmanthus Moon Pavilion',
      fact: 'On Mid-Autumn night, kids carry glowing rabbit and lotus paper lanterns (花灯, huādēng) beneath fragrant golden osmanthus trees and solve cheerful riddles by the Moon-Mirror Pond!',
    },
  ],
};

// Backward-compatible export for CNY stations
export const STATIONS = STATIONS_BY_SECTION.cny;

const ZODIAC_LIST = [
  { name: 'Rat', zh: '鼠', py: 'Shǔ', emoji: '🐭', trait: 'Clever & quick-thinking — rode the Ox to win 1st place!' },
  { name: 'Ox', zh: '牛', py: 'Niú', emoji: '🐂', trait: 'Kind, steady & super strong — carried Rat across the river!' },
  { name: 'Tiger', zh: '虎', py: 'Hǔ', emoji: '🐯', trait: 'Brave, bold & full of energy — a natural leader!' },
  { name: 'Rabbit', zh: '兔', py: 'Tù', emoji: '🐰', trait: 'Gentle, speedy & lucky — hopped across the stones!' },
  { name: 'Dragon', zh: '龙', py: 'Lóng', emoji: '🐉', trait: 'Magical & helpful — paused to bring rain to a dry village!' },
  { name: 'Snake', zh: '蛇', py: 'Shé', emoji: '🐍', trait: 'Wise & graceful — surprised Horse right at the finish!' },
  { name: 'Horse', zh: '马', py: 'Mǎ', emoji: '🐴', trait: 'Cheerful & energetic — loves running free and exploring!' },
  { name: 'Goat', zh: '羊', py: 'Yáng', emoji: '🐐', trait: 'Creative & kind — teamed up on a raft with Monkey and Rooster!' },
  { name: 'Monkey', zh: '猴', py: 'Hóu', emoji: '🐵', trait: 'Playful & smart — steered the raft with clever ideas!' },
  { name: 'Rooster', zh: '鸡', py: 'Jī', emoji: '🐓', trait: 'Alert & proud — found the raft and cheered friends on!' },
  { name: 'Dog', zh: '狗', py: 'Gǒu', emoji: '🐶', trait: 'Loyal & playful — splashed happily in the river water!' },
  { name: 'Pig', zh: '猪', py: 'Zhū', emoji: '🐷', trait: 'Warm-hearted & cozy — stopped for a yummy snack and nap!' },
];
const zodiacForYear = (yr) => ZODIAC_LIST[((yr - 2020) % 12 + 12) % 12];

// ---- Cross-Festival Progress Persistence (localStorage) ---------------------
const STORAGE_KEY = 'little_bao_four_festivals_v1';

function loadAllProgress(ignoreStorage = false) {
  const empty = {
    cny: { completed: [], coins: 0 },
    qingming: { completed: [], coins: 0 },
    duanwu: { completed: [], coins: 0 },
    zhongqiu: { completed: [], coins: 0 },
  };
  if (ignoreStorage) return empty;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    for (const id of SECTION_ORDER) {
      if (parsed[id]) {
        empty[id] = {
          completed: Array.isArray(parsed[id].completed) ? parsed[id].completed : [],
          coins: Number(parsed[id].coins) || 0,
        };
      }
    }
  } catch { /* ignore private mode */ }
  return empty;
}

function saveAllProgress(all, ignoreStorage = false) {
  if (ignoreStorage) return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(all)); } catch { /* ignore */ }
}

// ---- Main Game Controller Factory (one joined map, four districts) ----------
export function createGame({
  districts = [],
  startDistrict = 'cny',
  onStationComplete,
  onWalkToStation,
  onToggleEvening,
  onSheetToggle,
  onTravel,
  totalCoins = 5,
  ignoreStorage = false,
}) {
  const audio = new FestivalAudio();
  const allProgress = loadAllProgress(ignoreStorage);

  const stationsOf = (id) => STATIONS_BY_SECTION[id] || [];
  const allStations = districts.flatMap((d) => stationsOf(d.id).map((s) => ({ ...s, district: d.id })));
  const districtOfStation = (id) => allStations.find((s) => s.id === id)?.district || startDistrict;

  const state = {
    district: startDistrict,
    completed: {},
    coins: {},
    totalCoins,
    evening: false,
    openStation: null,
    passportOpen: false,
    finaleShown: new Set(),
    grandShown: false,
  };
  for (const d of districts.length ? districts : [{ id: startDistrict }]) {
    const saved = allProgress[d.id] || { completed: [], coins: 0 };
    state.completed[d.id] = new Set(saved.completed.filter((id) => stationsOf(d.id).some((s) => s.id === id)));
    state.coins[d.id] = Math.min(totalCoins, saved.coins || 0);
    if (state.completed[d.id].size >= stationsOf(d.id).length && stationsOf(d.id).length) state.finaleShown.add(d.id);
  }
  if (!districts.some((d) => d.id === startDistrict)) state.district = districts[0]?.id || startDistrict;

  const metaOf = (id) => SECTIONS_META[id] || SECTIONS_META.cny;
  const meta = () => metaOf(state.district);
  const doneIn = (id) => state.completed[id] || new Set();

  const persist = () => {
    for (const id of Object.keys(state.completed)) {
      allProgress[id] = { completed: [...state.completed[id]], coins: state.coins[id] || 0 };
    }
    saveAllProgress(allProgress, ignoreStorage);
  };

  // DOM Elements
  const sheetBackdrop = document.getElementById('sheet-backdrop');
  const sheetEl = document.getElementById('story-sheet');
  const sheetBody = document.getElementById('sheet-body');
  const closeBtn = document.getElementById('sheet-close');
  const promptEl = document.getElementById('station-prompt');
  const passportBtn = document.getElementById('passport-btn');
  const moodBtn = document.getElementById('mood-btn');
  const muteBtn = document.getElementById('mute-btn');
  const progressText = document.getElementById('progress-text');
  const coinIconEl = document.getElementById('coin-icon');
  const coinText = document.getElementById('coin-text');
  const toastEl = document.getElementById('paper-toast');

  let activeCleanup = null;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function updateCornerSummary() {
    const m = meta();
    const total = stationsOf(state.district).length;
    if (progressText) progressText.textContent = `${doneIn(state.district).size} / ${total}`;
    if (coinIconEl) coinIconEl.textContent = m.collectibleIcon;
    if (coinText) coinText.textContent = `${state.coins[state.district] || 0} / ${state.totalCoins}`;
    if (moodBtn) moodBtn.textContent = state.evening ? m.dayLabel : m.nightLabel;
  }

  function setDistrict(id) {
    if (!id || id === state.district || !stationsOf(id).length) return;
    state.district = id;
    updateCornerSummary();
  }

  function setSheetVisible(show) {
    if (!sheetEl || !sheetBackdrop) return;
    sheetBackdrop.classList.toggle('open', show);
    sheetEl.classList.toggle('open', show);
    if (show && promptEl) promptEl.classList.remove('show');
    onSheetToggle?.(show);
    if (!show) {
      if (activeCleanup) { activeCleanup(); activeCleanup = null; }
      state.openStation = null;
      state.passportOpen = false;
    }
  }

  function completeStation(id) {
    const district = districtOfStation(id);
    const done = state.completed[district] || (state.completed[district] = new Set());
    const firstTime = !done.has(id);
    done.add(id);
    persist();
    updateCornerSummary();
    audio.playVictory();
    onStationComplete?.(id, firstTime, done.size);
    const st = allStations.find((s) => s.id === id);
    showToast(`Stamp Earned! ${st ? st.title : ''}`);

    if (!firstTime) return;
    const districtDone = done.size === stationsOf(district).length && !state.finaleShown.has(district);
    const grandDone = allStations.every((s) => doneIn(s.district).has(s.id));
    if (districtDone || (grandDone && !state.grandShown)) {
      if (districtDone) state.finaleShown.add(district);
      if (grandDone) state.grandShown = true;
      setTimeout(() => {
        if (!state.evening) {
          state.evening = true;
          onToggleEvening?.(true);
          updateCornerSummary();
        }
        audio.playGrandFinale();
        openFinaleCertificate(district, grandDone);
      }, 1300);
    }
  }

  const headerHtml = (st) => `
    <div class="sheet-header">
      <span class="seal-stamp">${SEAL_SVG[st.seal] || SEAL_SVG.spring}</span>
      <div>
        <div class="label">${st.zh}</div>
        <h2>${st.title}</h2>
      </div>
    </div>
    <p class="story-fact">${st.fact}</p>
  `;

  // ---- Generic Reusable Quiz / Riddle Builder (clean, zero duplication!) ----
  function renderRiddleSeries(st, { labelPrefix, counterLabel, counterIcon, doneTitle, doneSub, items }) {
    let idx = 0;
    let feedback = `Solve each clue to light up all ${items.length} festival badges!`;
    const renderStep = () => {
      const done = idx >= items.length;
      sheetBody.innerHTML = `
        ${headerHtml(st)}
        <div class="game-box">
          <div class="plate-row">
            <span class="label">${counterLabel}: ${idx} / ${items.length}</span>
            <span style="font-size:20px">${counterIcon.repeat(idx)}${'○'.repeat(Math.max(0, items.length - idx))}</span>
          </div>
          ${done ? `
            <div class="win-banner show">
              <strong>${doneTitle}</strong>
              <p style="margin:6px 0 0">${doneSub}</p>
            </div>
          ` : `
            <div class="riddle-box">
              <div class="label">${labelPrefix} #${idx + 1}</div>
              <p class="riddle-q">“${items[idx].q}”</p>
              <div class="choice-stack">
                ${items[idx].opts.map((o, i) => `<button class="btn choice-btn" data-i="${i}">${o}</button>`).join('')}
              </div>
              <div class="mini-note">${feedback}</div>
            </div>
          `}
        </div>`;
      if (done) return;
      sheetBody.querySelectorAll('.choice-btn').forEach((b) => {
        b.addEventListener('click', () => {
          if (Number(b.dataset.i) === items[idx].ok) {
            audio.playCoin();
            idx++;
            feedback = 'Spot on! Next clue unlocked!';
            if (idx >= items.length) { renderStep(); completeStation(st.id); return; }
            renderStep();
          } else {
            audio.playTap(55);
            feedback = 'Good guess — read the clue again and try another choice!';
            renderStep();
          }
        });
      });
    };
    renderStep();
  }

  // ---- Generic Rhythm Mini-Game Builder (Lion Dance, Kite Flying, Dragon Boat!)
  function renderRhythmGame(st, { goal, titleText, leftActor, rightActor, btnA, btnB, hintText, hitMsgA, hitMsgB, winTitle, winSub, speed = 2.05 }) {
    let score = 0;
    let phase = 0;
    let animId = null;

    sheetBody.innerHTML = `
      ${headerHtml(st)}
      <div class="game-box">
        <div class="plate-row">
          <span class="label">${titleText}</span>
          <span id="rhythm-count">Progress: 0 / ${goal}</span>
        </div>
        <div class="lion-stage-box">
          <div id="stage-left" class="stage-actor">${leftActor}</div>
          <div class="rhythm-track">
            <div class="rhythm-zone"></div>
            <div id="rhythm-dot" class="rhythm-dot"></div>
          </div>
          <div id="stage-right" class="stage-actor">${rightActor}</div>
        </div>
        <div class="choice-row" style="justify-content:center;margin-top:12px">
          <button id="rhythm-a" class="btn primary big-btn">${btnA}</button>
          <button id="rhythm-b" class="btn big-btn">${btnB}</button>
        </div>
        <div id="rhythm-msg" class="mini-note">${hintText}</div>
        <div id="rhythm-win" class="win-banner"><strong>${winTitle}</strong> ${winSub}</div>
      </div>`;

    const dot = sheetBody.querySelector('#rhythm-dot');
    const leftEl = sheetBody.querySelector('#stage-left');
    const rightEl = sheetBody.querySelector('#stage-right');
    const msg = sheetBody.querySelector('#rhythm-msg');
    const countEl = sheetBody.querySelector('#rhythm-count');
    const winEl = sheetBody.querySelector('#rhythm-win');

    let lastT = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      phase += dt * speed;
      if (dot) dot.style.left = `${50 + Math.sin(phase) * 42}%`;
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    activeCleanup = () => cancelAnimationFrame(animId);

    const onHit = (kind) => {
      if (score >= goal) return;
      if (kind === 'a') audio.playDrum(); else audio.playFirecracker();
      leftEl.classList.remove('hop'); void leftEl.offsetWidth; leftEl.classList.add('hop');
      if (Math.abs(Math.sin(phase)) < 0.58) {
        score++;
        countEl.textContent = `Progress: ${score} / ${goal}`;
        if (st.id === 'liondance') {
          rightEl.style.transform = `translateX(${score * 14}px) scale(${Math.max(0.45, 1 - score * 0.1)})`;
          rightEl.style.opacity = `${Math.max(0.15, 1 - score * 0.17)}`;
        } else if (st.id === 'kites') {
          leftEl.style.transform = `translateY(${-score * 6}px) rotate(${score * 3}deg)`;
        } else {
          leftEl.style.transform = `translateX(${score * 7}px)`;
        }
        msg.textContent = kind === 'a' ? hitMsgA : hitMsgB;
        if (score >= goal) {
          if (st.id === 'liondance') rightEl.style.opacity = '0';
          winEl.classList.add('show');
          completeStation(st.id);
        }
      } else {
        msg.textContent = 'Almost! Tap when the golden bead passes through the centre ring!';
      }
    };
    sheetBody.querySelector('#rhythm-a').addEventListener('click', () => onHit('a'));
    sheetBody.querySelector('#rhythm-b').addEventListener('click', () => onHit('b'));
  }

  // ---- Generic Food Crafting Mini-Game (Dumplings, Qingtuan, Zongzi, Mooncakes!)
  function renderCraftFoodGame(st, { trayLabel, icon, fillings, actionLabel, stepVerbs, doneTitle, doneSub }) {
    let made = 0;
    let filling = null;
    let clicks = 0;

    const renderStep = () => {
      const done = made >= 3;
      sheetBody.innerHTML = `
        ${headerHtml(st)}
        <div class="game-box">
          <div class="plate-row">
            <span class="label">${trayLabel}: ${made} / 3</span>
            <div class="dumpling-tray">${icon.repeat(made)}${'○'.repeat(Math.max(0, 3 - made))}</div>
          </div>
          ${done ? `
            <div class="win-banner show">
              <strong>${doneTitle}</strong>
              <p style="margin:6px 0 0">${doneSub}</p>
            </div>
          ` : `
            <div class="step-row">
              <div class="step-col">
                <div class="label">1. Pick Your Ingredient:</div>
                <div class="choice-row">
                  ${fillings.map((f) => `<button class="btn fill-btn ${filling === f ? 'primary' : ''}" data-f="${f}">${f}</button>`).join('')}
                </div>
              </div>
              <div class="step-col" style="align-items:center">
                <div class="label">2. ${actionLabel} (${clicks}/3)</div>
                <button id="dough-btn" class="dough-circle" ${!filling ? 'disabled' : ''}>
                  <span class="dough-emoji">${!filling ? '⚪' : clicks === 0 ? icon : clicks === 1 ? '✨' : `✨${icon}✨`}</span>
                  <span class="dough-sub">${!filling ? 'Choose ingredient first!' : `${stepVerbs[clicks] || 'Tap'} (${clicks + 1}/3)`}</span>
                </button>
              </div>
            </div>
          `}
        </div>`;
      if (done) return;
      sheetBody.querySelectorAll('.fill-btn').forEach((b) => {
        b.addEventListener('click', () => { audio.playTap(64); filling = b.dataset.f; clicks = 0; renderStep(); });
      });
      sheetBody.querySelector('#dough-btn')?.addEventListener('click', () => {
        if (!filling) return;
        clicks++;
        audio.playTap(64 + clicks * 3);
        if (clicks >= 3) {
          made++; filling = null; clicks = 0;
          if (made >= 3) { renderStep(); completeStation(st.id); return; }
        }
        renderStep();
      });
    };
    renderStep();
  }

  // ============================================================================
  // SPECIFIC MINI-GAME RENDERERS (All 18 Stations!)
  // ============================================================================

  // CNY 1: Upside-Down Fu & Couplets
  function renderCoupletsGame(st) {
    let flipped = false, coupletPicked = false;
    const doneAlready = doneIn(st.district || state.district).has(st.id);
    sheetBody.innerHTML = `
      ${headerHtml(st)}
      <div class="game-box">
        <div class="step-row">
          <div class="step-col">
            <div class="label">Step 1: Tap to Flip “福” (Fú) Upside-Down!</div>
            <button id="fu-card" class="fu-diamond" aria-label="Flip Fu character upside-down"><span class="fu-char">${SEAL_SVG.fu}</span></button>
            <div id="fu-status" class="mini-note">Right-side up — tap to turn it upside-down!</div>
          </div>
          <div class="step-col">
            <div class="label">Step 2: Pick the Matching Lucky Couplet!</div>
            <div class="choice-stack" id="couplet-choices">
              <button class="btn choice-btn" data-ok="1">Red Banner: “Spring Brings Joy & Good Luck!”</button>
              <button class="btn choice-btn" data-ok="0">Grey Banner: “Time for Rainy Laundry Day”</button>
              <button class="btn choice-btn" data-ok="0">Blue Banner: “Quiet Snowstorm Nap”</button>
            </div>
            <div id="couplet-status" class="mini-note">Red paper brings luck and welcomes spring!</div>
          </div>
        </div>
        <div id="couplet-win" class="win-banner ${doneAlready ? 'show' : ''}">
          <strong>福到了! Fú Dào Le! (Good Luck Has Arrived!)</strong> — The Paifang Gate lanterns are glowing!
        </div>
      </div>`;
    const fuCard = sheetBody.querySelector('#fu-card');
    const fuStatus = sheetBody.querySelector('#fu-status');
    const coupletStatus = sheetBody.querySelector('#couplet-status');
    const winBanner = sheetBody.querySelector('#couplet-win');
    const checkWin = () => { if (flipped && coupletPicked) { winBanner.classList.add('show'); completeStation(st.id); } };
    fuCard.addEventListener('click', () => {
      audio.playTap(69); flipped = !flipped; fuCard.classList.toggle('upside-down', flipped);
      fuStatus.textContent = flipped ? 'Yes! Upside-down 福 (福倒, fú dào) sounds like 福到 (Good Luck has arrived)!' : 'Tap once more to hang it upside-down!';
      checkWin();
    });
    sheetBody.querySelectorAll('#couplet-choices .choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.ok === '1') { audio.playTap(72); coupletPicked = true; btn.classList.add('primary'); coupletStatus.textContent = 'Wonderful! Red couplets welcome joy!'; checkWin(); }
        else { audio.playTap(55); coupletStatus.textContent = 'Try the bright RED Spring Festival banner!'; }
      });
    });
  }

  // CNY 3: Red Envelopes & Kind Wishes
  function renderHongbaoGame(st) {
    const pairs = [
      { hanzi: '新年快乐', py: 'Xīn-nián Kuài-lè', say: 'Say: “Sheen-nyen Kwye-luh”', meaning: 'Happy New Year!', wrong: ['Time for Bed!', 'Pass the Broccoli!'] },
      { hanzi: '恭喜发财', py: 'Gōng-xǐ Fā-cái', say: 'Say: “Gong-shee Fah-tsye”', meaning: 'Wishing You Prosperity!', wrong: ['Watch Out for Puddles!', 'Where Are My Socks?'] },
      { hanzi: '年年有余', py: 'Nián-nián Yǒu-yú', say: 'Say: “Nyen-nyen Yoh-yoo”', meaning: 'Abundance Every Year (like a lucky fish!)', wrong: ['Eat Ice Cream Fast!', 'Count the Clouds!'] },
    ];
    let idx = 0, feedback = 'Pick the true meaning of each New Year wish to open the Red Envelope!';
    const renderStep = () => {
      if (idx >= pairs.length) {
        sheetBody.innerHTML = `${headerHtml(st)}<div class="game-box"><div class="win-banner show"><strong>🧧 All 3 Red Envelopes Opened!</strong><p style="margin:6px 0 0">You learned <em>新年快乐</em>, <em>恭喜发财</em>, and <em>年年有余</em>!</p></div></div>`;
        return;
      }
      const cur = pairs[idx];
      const opts = [{ text: cur.meaning, ok: true }, { text: cur.wrong[0], ok: false }, { text: cur.wrong[1], ok: false }]
        .sort((a, b) => ((a.text.charCodeAt(0) + idx * 7) % 5) - ((b.text.charCodeAt(0) + idx * 7) % 5));
      sheetBody.innerHTML = `
        ${headerHtml(st)}
        <div class="game-box">
          <div class="plate-row"><span class="label">Envelope ${idx + 1} of ${pairs.length}</span><span>${'🧧'.repeat(idx + 1)}${'⬜'.repeat(pairs.length - idx - 1)}</span></div>
          <div class="hongbao-card"><div class="hb-zh">${cur.hanzi}</div><div class="hb-py">${cur.py} · ${cur.say}</div></div>
          <div class="choice-stack">${opts.map((o) => `<button class="btn choice-btn" data-ok="${o.ok ? '1' : '0'}">${o.text}</button>`).join('')}</div>
          <div class="mini-note">${feedback}</div>
        </div>`;
      sheetBody.querySelectorAll('.choice-btn').forEach((b) => {
        b.addEventListener('click', () => {
          if (b.dataset.ok === '1') {
            audio.playCoin(); idx++; feedback = 'Spot on! Lucky red envelope unlocked!';
            if (idx >= pairs.length) { renderStep(); completeStation(st.id); return; }
            renderStep();
          } else { audio.playTap(55); feedback = 'Good guess — try the warm New Year wish!'; renderStep(); }
        });
      });
    };
    renderStep();
  }

  // CNY 5: 12 Zodiac Animals Finder & Trivia
  function renderZodiacGame(st) {
    const questions = [
      { q: 'Which tiny clever animal rode on the Ox’s back to win 1st place?', opts: ['🐭 Rat', '🐯 Tiger', '🐷 Pig'], ok: 0 },
      { q: 'Which magical animal stopped mid-race to bring rain to a thirsty village?', opts: ['🐴 Horse', '🐉 Dragon', '🐓 Rooster'], ok: 1 },
      { q: 'Which cozy animal finished 12th because it stopped for a snack and a nap?', opts: ['🐰 Rabbit', '🐶 Dog', '🐷 Pig'], ok: 2 },
    ];
    let qIdx = 0, selectedAge = 7, msg = 'Find your own Zodiac animal, then answer 3 quick Great Race riddles!';
    const renderStep = () => {
      const birthYear = new Date().getFullYear() - selectedAge;
      const myZ = zodiacForYear(birthYear);
      const done = qIdx >= questions.length;
      sheetBody.innerHTML = `
        ${headerHtml(st)}
        <div class="game-box">
          <div class="zodiac-finder">
            <div class="label">How old are you? Tap to see your Zodiac Animal!</div>
            <div class="age-pills">${[5, 6, 7, 8, 9, 10].map((a) => `<button class="btn age-btn ${a === selectedAge ? 'primary' : ''}" data-age="${a}">${a}</button>`).join('')}</div>
            <div class="zodiac-result"><span class="z-emoji">${myZ.emoji}</span><div><strong>Born around ${birthYear}: Year of the ${myZ.name} (${myZ.zh}, ${myZ.py})!</strong><div class="mini-note" style="margin:2px 0 0">${myZ.trait}</div></div></div>
          </div>
          ${done ? `<div class="win-banner show"><strong>🐉 Zodiac Race Champion!</strong> You know the 12 Zodiac Animals!</div>` : `
            <div class="riddle-box">
              <div class="label">Great Race Question ${qIdx + 1} of ${questions.length}</div>
              <p class="riddle-q">${questions[qIdx].q}</p>
              <div class="choice-row">${questions[qIdx].opts.map((o, i) => `<button class="btn q-btn" data-i="${i}">${o}</button>`).join('')}</div>
              <div class="mini-note">${msg}</div>
            </div>`}
        </div>`;
      sheetBody.querySelectorAll('.age-btn').forEach((b) => b.addEventListener('click', () => { audio.playTap(67); selectedAge = Number(b.dataset.age); renderStep(); }));
      sheetBody.querySelectorAll('.q-btn').forEach((b) => b.addEventListener('click', () => {
        if (Number(b.dataset.i) === questions[qIdx].ok) {
          audio.playCoin(); qIdx++; msg = 'Brilliant answer!';
          if (qIdx >= questions.length) { renderStep(); completeStation(st.id); return; }
          renderStep();
        } else { audio.playTap(55); msg = 'Nice try — think of the Great River Race story!'; renderStep(); }
      }));
    };
    renderStep();
  }

  // QINGMING 1: Tomb-Sweeping & Remembering Ancestors (interactive brush + flower offering!)
  function renderTombSweepingGame(st) {
    let leavesLeft = 3;
    let flowersPlaced = false;
    const renderStep = () => {
      const done = leavesLeft === 0 && flowersPlaced;
      sheetBody.innerHTML = `
        ${headerHtml(st)}
        <div class="game-box">
          <div class="step-row">
            <div class="step-col">
              <div class="label">Step 1: Sweep Away Winter Leaves (${3 - leavesLeft}/3)</div>
              <div class="choice-row">
                ${[0, 1, 2].map((i) => {
                  const swept = i < 3 - leavesLeft;
                  return `<button class="btn leaf-btn ${swept ? 'primary' : ''}" ${swept ? 'disabled' : ''}>${swept ? '✨ Clean Stone' : '🍂 Brush Leaves'}</button>`;
                }).join('')}
              </div>
              <div class="mini-note">${leavesLeft > 0 ? 'Tap each leaf pile to gently sweep the memorial terrace!' : 'The stone terrace is clean and bright!'}</div>
            </div>
            <div class="step-col">
              <div class="label">Step 2: Place Fresh Spring Chrysanthemums</div>
              <button id="place-flower" class="btn ${flowersPlaced ? 'primary' : ''}" ${leavesLeft > 0 || flowersPlaced ? 'disabled' : ''}>
                ${flowersPlaced ? '🌼 Chrysanthemums Placed with Love!' : '🌼 Offer Yellow Chrysanthemums (菊花)'}
              </button>
              <div class="mini-note">Yellow & white chrysanthemums honor grandparents and ancestors.</div>
            </div>
          </div>
          <div class="win-banner ${done ? 'show' : ''}">
            <strong>清明安康! Respectful & Bright!</strong> The stone lanterns glow warmly in memory of family!
          </div>
        </div>`;
      sheetBody.querySelectorAll('.leaf-btn').forEach((b) => {
        b.addEventListener('click', () => {
          audio.playTap(66 + (3 - leavesLeft) * 3);
          leavesLeft = Math.max(0, leavesLeft - 1);
          renderStep();
        });
      });
      sheetBody.querySelector('#place-flower')?.addEventListener('click', () => {
        if (leavesLeft > 0 || flowersPlaced) return;
        flowersPlaced = true;
        renderStep();
        completeStation(st.id);
      });
    };
    renderStep();
  }

  // DUANWU 1: Fragrant Sachet & Five-Color Thread Crafter
  function renderSachetGame(st) {
    const herbs = ['🌿 Mugwort (艾草)', '🌱 Calamus (菖蒲)', '💜 Sweet Lavender'];
    const colors = [
      { name: 'Blue-Green', hex: '#48826b' },
      { name: 'Red', hex: '#c84230' },
      { name: 'Yellow', hex: '#e2a638' },
      { name: 'White', hex: '#efe7d6' },
      { name: 'Ink-Black', hex: '#38363a' },
    ];
    const pickedHerbs = new Set();
    let braided = 0;

    const renderStep = () => {
      const done = pickedHerbs.size >= 2 && braided >= 5;
      sheetBody.innerHTML = `
        ${headerHtml(st)}
        <div class="game-box">
          <div class="step-row">
            <div class="step-col">
              <div class="label">1. Tuck 2 Fragrant Herbs in Your Sachet (${pickedHerbs.size}/2)</div>
              <div class="choice-stack">
                ${herbs.map((h) => `<button class="btn herb-btn ${pickedHerbs.has(h) ? 'primary' : ''}" data-h="${h}">${pickedHerbs.has(h) ? '✓ ' : ''}${h}</button>`).join('')}
              </div>
            </div>
            <div class="step-col">
              <div class="label">2. Braid the Five-Color Lucky Thread (${braided}/5)</div>
              <div class="thread-strip">
                ${colors.map((c, i) => `<span class="thread-dot ${i < braided ? 'lit' : ''}" style="background:${c.hex}" title="${c.name}"></span>`).join('')}
              </div>
              <button id="braid-btn" class="btn primary big-btn" ${pickedHerbs.size < 2 || braided >= 5 ? 'disabled' : ''}>
                ${braided >= 5 ? '🧵 Five-Color Thread Complete!' : `🧵 Add ${colors[braided].name} Strand (${braided + 1}/5)`}
              </button>
              <div class="mini-note">${pickedHerbs.size < 2 ? 'Pick 2 fragrant herbs first!' : 'Tap to weave all 5 traditional summer colors!'}</div>
            </div>
          </div>
          <div class="win-banner ${done ? 'show' : ''}">
            <strong>端午安康! Duānwǔ Ānkāng!</strong> Your fragrant sachet and five-color bracelet are ready for summer!
          </div>
        </div>`;
      sheetBody.querySelectorAll('.herb-btn').forEach((b) => {
        b.addEventListener('click', () => {
          audio.playTap(67);
          const h = b.dataset.h;
          if (pickedHerbs.has(h)) pickedHerbs.delete(h); else pickedHerbs.add(h);
          renderStep();
        });
      });
      sheetBody.querySelector('#braid-btn')?.addEventListener('click', () => {
        if (pickedHerbs.size < 2 || braided >= 5) return;
        braided++;
        audio.playTap(62 + braided * 3);
        if (braided >= 5) { renderStep(); completeStation(st.id); return; }
        renderStep();
      });
    };
    renderStep();
  }

  // ZHONGQIU 3: Full Moon Phases Dial & Stargazing
  function renderMoonPhasesGame(st) {
    const phases = [
      { emoji: '🌑', name: 'New Moon (Day 1)', desc: 'Thin dark moon at the start of the lunar month.' },
      { emoji: '🌒', name: 'Crescent Moon (Day 4)', desc: 'A slender golden sliver appears in the evening sky.' },
      { emoji: '🌓', name: 'Half Moon (Day 8)', desc: 'Halfway to Mid-Autumn — families begin baking mooncakes!' },
      { emoji: '🌔', name: 'Gibbous Moon (Day 12)', desc: 'Almost round — golden osmanthus blossoms fill the air!' },
      { emoji: '🌕', name: 'Full Harvest Moon (Day 15 · 八月十五!)', desc: 'Roundest and brightest of the year — Mid-Autumn Reunion Night!' },
    ];
    let step = 0;
    let quizOk = false;
    let feedback = 'Turn the paper moon wheel until it reaches the Full Harvest Moon on Day 15!';

    const renderStep = () => {
      const p = phases[step];
      const isFull = step === phases.length - 1;
      sheetBody.innerHTML = `
        ${headerHtml(st)}
        <div class="game-box">
          <div class="moon-dial-box">
            <div class="moon-big">${p.emoji}</div>
            <div>
              <div class="label">Lunar Calendar Wheel</div>
              <strong>${p.name}</strong>
              <div class="mini-note" style="margin:3px 0 8px">${p.desc}</div>
              <button id="turn-moon" class="btn primary" ${isFull ? 'disabled' : ''}>
                ${isFull ? '🌕 Full Harvest Moon Reached!' : '↻ Turn Moon Wheel Forward'}
              </button>
            </div>
          </div>
          ${isFull && !quizOk ? `
            <div class="riddle-box" style="margin-top:12px">
              <div class="label">Final Stargazing Question</div>
              <p class="riddle-q">What does the round shape of the Full Moon and Mooncakes stand for?</p>
              <div class="choice-stack">
                <button class="btn mq-btn" data-ok="1">💛 Family Reunion & Togetherness (团圆, tuányuán)</button>
                <button class="btn mq-btn" data-ok="0">⛄ Building Snowmen in Winter</button>
                <button class="btn mq-btn" data-ok="0">🚗 Racing Bumper Cars</button>
              </div>
              <div class="mini-note">${feedback}</div>
            </div>
          ` : ''}
          <div class="win-banner ${quizOk ? 'show' : ''}">
            <strong>中秋快乐! Zhōngqiū Kuàilè!</strong> You illuminated the Full Harvest Moon above the garden!
          </div>
        </div>`;

      sheetBody.querySelector('#turn-moon')?.addEventListener('click', () => {
        if (step < phases.length - 1) {
          step++;
          audio.playTap(64 + step * 3);
          renderStep();
        }
      });
      sheetBody.querySelectorAll('.mq-btn').forEach((b) => {
        b.addEventListener('click', () => {
          if (b.dataset.ok === '1') {
            quizOk = true;
            renderStep();
            completeStation(st.id);
          } else {
            audio.playTap(55);
            feedback = 'Think of families gathering round a table under the full moon!';
            renderStep();
          }
        });
      });
    };
    renderStep();
  }

  // ---- Festival Passport Sheet (Current Festival + All 4 Festivals Map!) -----
  function openPassport() {
    audio.playTap(64);
    state.passportOpen = true;
    state.openStation = null;

    const grandDone = allStations.filter((s) => doneIn(s.district).has(s.id)).length;
    const grandTotal = allStations.length;
    const chips = (districts.length ? districts : [{ id: state.district }]).map((d) => {
      const m = metaOf(d.id);
      const sts = stationsOf(d.id);
      const doneCount = doneIn(d.id).size;
      const active = d.id === state.district;
      return `
        <button class="festival-chip ${active ? 'active' : ''}" data-sec="${d.id}">
          <span class="fc-icon">${m.tabIcon}</span>
          <span class="fc-text">
            <strong>${m.tabName} · ${m.tabZh}</strong>
            <small>${doneCount}/${sts.length} stamps${active ? ' · Here' : ''}</small>
          </span>
        </button>`;
    }).join('');

    const groups = (districts.length ? districts : [{ id: state.district }]).map((d) => {
      const m = metaOf(d.id);
      const sts = stationsOf(d.id);
      return `
        <div class="passport-group">
          <div class="pg-head">
            <span class="pg-icon">${m.tabIcon}</span>
            <strong>${m.tabName} · ${m.tabZh}</strong>
            <small>${m.season}</small>
          </div>
          <div class="passport-grid">
            ${sts.map((s) => {
              const done = doneIn(d.id).has(s.id);
              return `
                <div class="passport-card ${done ? 'stamped' : 'blind'}">
                  <div class="pc-top">
                    <span class="pc-seal">${SEAL_SVG[s.seal] || SEAL_SVG.spring}</span>
                    <div>
                      <strong>${s.title}</strong>
                      <div class="mini-note" style="margin:0">${s.short}</div>
                    </div>
                  </div>
                  <div class="pc-actions">
                    <button class="btn go-btn" data-id="${s.id}">${done ? 'Replay' : 'Walk & Play'}</button>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>`;
    }).join('');

    sheetBody.innerHTML = `
      <div class="sheet-header">
        <span class="seal-stamp">${SEAL_SVG.spring}</span>
        <div>
          <div class="label">One Pop-Up Map · Four Festivals · ${grandDone} / ${grandTotal} Stamps</div>
          <h2>Festival Journey Passport</h2>
        </div>
      </div>
      <div class="festival-strip">${chips}</div>
      <p class="story-fact">
        One continuous paper world runs from the <strong>Spring Festival</strong> courtyard through
        <strong>Qingming</strong> spring and the <strong>Duanwu</strong> river to the <strong>Mid-Autumn</strong> moon court.
        Walk north to watch the seasons change, gather <strong>${state.totalCoins} ${meta().collectibleName}</strong> in each district,
        and earn all <strong>${grandTotal} Tradition Stamps</strong>!
      </p>
      ${groups}
      <div class="passport-footer">
        <div class="mini-note" style="margin:0">${meta().collectibleIcon} ${meta().collectibleName}: <strong>${state.coins[state.district] || 0} / ${state.totalCoins}</strong></div>
        <button id="sheet-mood-btn" class="btn">${state.evening ? meta().dayLong : meta().nightLong}</button>
      </div>`;

    sheetBody.querySelectorAll('.festival-chip').forEach((b) => {
      b.addEventListener('click', () => {
        const sid = b.dataset.sec;
        if (sid && sid !== state.district) {
          setSheetVisible(false);
          onTravel?.(sid);
        }
      });
    });
    sheetBody.querySelectorAll('.go-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.id;
        setSheetVisible(false);
        onWalkToStation?.(id);
      });
    });
    sheetBody.querySelector('#sheet-mood-btn')?.addEventListener('click', () => {
      state.evening = !state.evening;
      onToggleEvening?.(state.evening);
      updateCornerSummary();
      openPassport();
    });
    setSheetVisible(true);
  }

  function openFinaleCertificate(district = state.district, grand = false) {
    state.passportOpen = false;
    state.openStation = 'finale';
    const m = metaOf(district);
    const sts = stationsOf(district);
    const order = districts.length ? districts.map((d) => d.id) : [state.district];
    const nextId = order[(order.indexOf(district) + 1) % order.length];
    const nextMeta = metaOf(nextId);
    const blessings = {
      cny: '新年快乐! Xīnnián Kuàilè! Happy Spring Festival!',
      qingming: '清明安康! Qīngmíng Ānkāng! Happy Qingming Spring Outing!',
      duanwu: '端午安康! Duānwǔ Ānkāng! Happy Dragon Boat Festival!',
      zhongqiu: '中秋快乐! Zhōngqiū Kuàilè! Happy Mid-Autumn Festival!',
    };
    sheetBody.innerHTML = `
      <div class="finale-cert">
        <div class="seal-stamp big-seal">${SEAL_SVG[sts[0]?.seal] || SEAL_SVG.fu}</div>
        <div class="label">${grand ? 'Grand Festival Journey Certificate' : `${m.tabName} Explorer Certificate`}</div>
        <h2>${grand ? '四节同辉 · Four Festivals, One Paper World!' : blessings[district]}</h2>
        <p class="story-fact" style="text-align:center">
          ${grand
            ? `Bravo! You walked the whole pop-up map and earned all <strong>${allStations.length} Tradition Stamps</strong> across the four great Chinese festivals!`
            : `Bravo! You explored <strong>${m.tabName} (${m.tabZh})</strong> and earned all <strong>${sts.length} Tradition Stamps</strong>!`}
        </p>
        <div class="cert-stamps">${(grand ? allStations : sts).map((s) => `<span class="seal-stamp">${SEAL_SVG[s.seal] || SEAL_SVG.spring}</span>`).join('')}</div>
        <div class="choice-row" style="justify-content:center;margin-top:14px">
          <button id="close-finale" class="btn">Keep Exploring</button>
          ${grand || nextId === district ? '' : `<button id="next-festival" class="btn primary">Travel to ${nextMeta.tabIcon} ${nextMeta.tabName} (${nextMeta.tabZh}) →</button>`}
        </div>
      </div>`;
    sheetBody.querySelector('#close-finale')?.addEventListener('click', () => setSheetVisible(false));
    sheetBody.querySelector('#next-festival')?.addEventListener('click', () => {
      setSheetVisible(false);
      onTravel?.(nextId);
    });
    setSheetVisible(true);
  }

  function openStation(id) {
    const st = allStations.find((s) => s.id === id);
    if (!st) return;
    audio.playTap(67);
    state.openStation = id;
    state.passportOpen = false;
    setDistrict(st.district);

    if (id === 'couplets') renderCoupletsGame(st);
    else if (id === 'dumplings') renderCraftFoodGame(st, {
      trayLabel: 'Steamer Basket', icon: '🥟',
      fillings: ['🥬 Crisp Cabbage', '🦐 Sweet Shrimp', '🪙 Lucky Coin'],
      actionLabel: 'Pinch the Dough 3 Times!', stepVerbs: ['Pinch pleat 1', 'Pinch pleat 2', 'Seal dumpling!'],
      doneTitle: 'Yum! 3 Golden-Ingot Dumplings Ready for Reunion Dinner!',
      doneSub: 'Whoever bites the hidden lucky coin gets extra good fortune this year!',
    });
    else if (id === 'hongbao') renderHongbaoGame(st);
    else if (id === 'liondance') renderRhythmGame(st, {
      goal: 5, titleText: 'Scare Grumpy Nian Away!', leftActor: '🦁', rightActor: '👹',
      btnA: '🥁 Beat Red Drum!', btnB: '🧨 Pop Firecrackers!',
      hintText: 'Tap Drum or Firecrackers when the golden bead crosses the centre ring!',
      hitMsgA: 'BOOM! The Lion leaps and Nian backs up!',
      hitMsgB: 'CRACKLE-POP! Bright red sparks startle Nian!',
      winTitle: 'Hooray! Grumpy Nian Ran Back to the Mountains!',
      winSub: 'The village is safe and cheerful!',
    });
    else if (id === 'zodiac') renderZodiacGame(st);
    else if (id === 'lanterns') renderRiddleSeries(st, {
      labelPrefix: 'Lantern Slip', counterLabel: 'Glowing Lanterns', counterIcon: '🏮',
      doneTitle: '🏮 All 3 Lantern Riddles Solved!', doneSub: 'Look at the Koi Pond glowing!',
      items: [
        { q: 'I wear a bright red paper coat, I glow warm at night, and families hang me high to welcome spring. What am I?', opts: ['🏮 Paper Lantern', '⛄ Snowman', '🚲 Bicycle'], ok: 0 },
        { q: 'I am round, sweet, and float in a warm bowl on Day 15 so families stay together like a full moon. What am I?', opts: ['🍕 Pizza Slice', '🍡 汤圆 Tāngyuán (Sweet Rice Ball)', '🥕 Carrot'], ok: 1 },
        { q: 'I swim in the courtyard pond in bright orange and white, and my Chinese name sounds like "extra good luck every year!"', opts: ['🐟 Koi Fish', '🐸 Frog', '🐢 Turtle'], ok: 0 },
      ],
    });
    // Qingming stations
    else if (id === 'tomb') renderTombSweepingGame(st);
    else if (id === 'qingtuan') renderCraftFoodGame(st, {
      trayLabel: 'Bamboo Picnic Tray', icon: '🟢',
      fillings: ['🫘 Sweet Red Bean', '⚫ Roasted Sesame', '🌿 Extra Mugwort'],
      actionLabel: 'Roll & Steam Qingtuan!', stepVerbs: ['Mix green dough', 'Roll round ball', 'Steam shiny!'],
      doneTitle: '🌿 3 Shiny Emerald Qingtuan Ready for Spring Outing!',
      doneSub: 'Fresh mugwort leaves give Qingtuan their spring color and sweet herbal scent!',
    });
    else if (id === 'kites') renderRhythmGame(st, {
      goal: 4, titleText: 'Catch the Spring Breeze to Lift Your Swallow Kite!', leftActor: '🪁', rightActor: '☁️',
      btnA: '🌬️ Pull Kite String!', btnB: '🐦 Catch Updraft!',
      hintText: 'Tap when the golden bead crosses the centre ring to lift your paper kite higher!',
      hitMsgA: 'WHOOSH! The paper swallow kite climbs into the spring breeze!',
      hitMsgB: 'SOARING! Higher above the weeping willows!',
      winTitle: '🪁 Your Swallow Kite Is Soaring High!',
      winSub: 'Winter worries blew away on the clear April wind!',
      speed: 1.9,
    });
    else if (id === 'willow') renderRiddleSeries(st, {
      labelPrefix: 'Spring Poetry Clue', counterLabel: 'Willow Leaves Woven', counterIcon: '🌿',
      doneTitle: '🌿 Fresh Willow Crown Woven!', doneSub: 'You know the spring customs of Qingming Festival!',
      items: [
        { q: 'What does the festival name 清明 (Qīngmíng) mean in English?', opts: ['🌿 Clear and Bright', '❄️ Deep Winter Snow', '🔥 Mid-Summer Heat'], ok: 0 },
        { q: 'According to the famous Tang Dynasty poem, what kind of weather often visits at Qingming?', opts: ['🌪️ Desert Sandstorm', '🌧️ Gentle Soft Spring Rain', '⚡ Loud Snow Thunder'], ok: 1 },
        { q: 'Which graceful green tree branch do families hang by the doorway and weave into crowns?', opts: ['🌵 Desert Cactus', '🌿 Weeping Willow (柳枝)', '🌴 Coconut Palm'], ok: 1 },
      ],
    });
    // Duanwu stations
    else if (id === 'sachet') renderSachetGame(st);
    else if (id === 'zongzi') renderCraftFoodGame(st, {
      trayLabel: 'Steaming Zongzi Pot', icon: '🍙',
      fillings: ['🫐 Sweet Jujube (红枣)', '🫘 Red Bean Paste', '🌕 Salted Egg Yolk'],
      actionLabel: 'Fold Leaf & Tie String!', stepVerbs: ['Fold bamboo cone', 'Tuck sticky rice', 'Tie cotton bow!'],
      doneTitle: '🍙 3 Fragrant Pyramid Zongzi Tied & Steamed!',
      doneSub: 'Bamboo leaves give sticky rice a wonderful fresh summer aroma!',
    });
    else if (id === 'dragonboat') renderRhythmGame(st, {
      goal: 5, titleText: 'Row in Rhythm to Win the Dragon Boat Regatta!', leftActor: '🐉', rightActor: '🏁',
      btnA: '🥁 Beat Bow Drum!', btnB: '🚣 Dip Oars Together!',
      hintText: 'Keep steady rhythm when the golden bead crosses the ring so all paddlers pull together!',
      hitMsgA: 'DONG! Every paddler pulls in perfect unison!',
      hitMsgB: 'SPLASH! The dragon boat surges across the turquoise river!',
      winTitle: '🏆 First Place in the Dragon Boat Regatta!',
      winSub: 'Teamwork and steady rhythm won the race!',
      speed: 2.15,
    });
    else if (id === 'quyuan') renderRiddleSeries(st, {
      labelPrefix: 'River Story Question', counterLabel: 'Story Scrolls Unlocked', counterIcon: '📜',
      doneTitle: '📜 Story of Poet Qu Yuan Complete!', doneSub: 'You know why families race dragon boats and wrap Zongzi!',
      items: [
        { q: 'Who is the beloved ancient poet remembered during Dragon Boat Festival?', opts: ['📜 Qu Yuan (屈原)', '🎩 Sherlock Holmes', '🏴‍☠️ Captain Hook'], ok: 0 },
        { q: 'Why did villagers toss bamboo-wrapped rice dumplings into the river long ago?', opts: ['🐟 To feed the fish so they would protect Qu Yuan', '🦆 To teach ducks to juggle', '⛵ To sink toy boats'], ok: 0 },
        { q: 'What day of the lunar calendar is Duanwu (Double Fifth Festival)?', opts: ['5️⃣ 5th day of the 5th lunar month', '1️⃣ 1st day of the 1st month', '🎄 December 25th'], ok: 0 },
      ],
    });
    // Zhongqiu stations
    else if (id === 'change') renderRiddleSeries(st, {
      labelPrefix: 'Moon Palace Legend', counterLabel: 'Legend Chapters', counterIcon: '🐇',
      doneTitle: '🐇 Legend of Chang’e & the Jade Rabbit Mastered!', doneSub: 'Look up on Mid-Autumn night to spot the Jade Rabbit in the moon!',
      items: [
        { q: 'At the start of the ancient legend, how many blazing suns filled the sky before Archer Hou Yi saved the earth?', opts: ['☀️ 10 Suns', '☀️ 2 Suns', '☀️ 100 Moons'], ok: 0 },
        { q: 'Where did Chang’e float after drinking the magic elixir to keep it safe?', opts: ['🌕 Up to the Moon Palace', '🌋 Inside a Volcano', '🏝️ To a Pirate Island'], ok: 0 },
        { q: 'Which gentle animal lives beside Chang’e pounding herbs under the golden osmanthus tree?', opts: ['🐇 The Jade Rabbit (玉兔)', '🦈 A Great White Shark', '🦖 A T-Rex'], ok: 0 },
      ],
    });
    else if (id === 'mooncakes') renderCraftFoodGame(st, {
      trayLabel: 'Golden Mooncake Box', icon: '🥮',
      fillings: ['🪷 Sweet Lotus Paste', '🫘 Red Bean Paste', '🌼 Osmanthus Honey'],
      actionLabel: 'Stamp & Bake Mooncake!', stepVerbs: ['Wrap pastry dough', 'Press wooden stamp', 'Bake golden brown!'],
      doneTitle: '🥮 3 Stamped Golden Mooncakes Baked Fresh!',
      doneSub: 'Share slices with family and tea while gazing at the bright harvest moon!',
    });
    else if (id === 'moonphases') renderMoonPhasesGame(st);
    else if (id === 'moonlanterns') renderRiddleSeries(st, {
      labelPrefix: 'Mid-Autumn Lantern Slip', counterLabel: 'Rabbit Lanterns Lit', counterIcon: '🏮',
      doneTitle: '🏮 All 3 Mid-Autumn Lanterns Are Glowing!', doneSub: 'The Moon-Mirror Pond sparkles with golden light!',
      items: [
        { q: 'I bloom in tiny golden clusters every autumn and fill the Mid-Autumn courtyard with sweet perfume. What tree am I?', opts: ['🌼 Osmanthus Tree (桂花树)', '🌵 Cactus', '🌲 Pine Cone'], ok: 0 },
        { q: 'I shine round and silver-gold in the autumn sky on the 15th day of the 8th lunar month. What am I?', opts: ['🌕 The Full Harvest Moon', '🌈 A Morning Rainbow', '☄️ A Snowball'], ok: 0 },
        { q: 'Kids carry me in the shape of a glowing rabbit or lotus flower during Mid-Autumn walks. What am I?', opts: ['🏮 Paper Flower Lantern (花灯)', '🥾 Rain Boot', '☂️ Beach Umbrella'], ok: 0 },
      ],
    });

    setSheetVisible(true);
  }

  // ---- Wire Controls ---------------------------------------------------------
  closeBtn?.addEventListener('click', () => setSheetVisible(false));
  sheetBackdrop?.addEventListener('click', (e) => { if (e.target === sheetBackdrop) setSheetVisible(false); });
  passportBtn?.addEventListener('click', () => openPassport());
  moodBtn?.addEventListener('click', () => {
    state.evening = !state.evening;
    audio.playTap(state.evening ? 60 : 72);
    onToggleEvening?.(state.evening);
    updateCornerSummary();
  });
  muteBtn?.addEventListener('click', () => {
    const m = audio.toggleMute();
    muteBtn.textContent = m ? '🔇' : '🔊';
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (state.openStation || state.passportOpen)) setSheetVisible(false);
  });

  updateCornerSummary();

  return {
    state,
    districts,
    allStations,
    meta,
    stationsOf,
    setDistrict,
    audio,
    openStation,
    openPassport,
    closeSheet: () => setSheetVisible(false),
    isSheetOpen: () => Boolean(state.openStation || state.passportOpen),
    addCoin: (district = state.district) => {
      state.coins[district] = Math.min(state.totalCoins, (state.coins[district] || 0) + 1);
      persist();
      audio.playCoin();
      updateCornerSummary();
      const m = metaOf(district);
      showToast(`${m.collectibleIcon} ${m.collectibleName}! (${state.coins[district]} / ${state.totalCoins})`);
    },
    setNearbyStation: (st) => {
      if (!promptEl) return;
      if (!st || state.openStation || state.passportOpen) {
        promptEl.classList.remove('show');
        return;
      }
      const done = doneIn(st.district || state.district).has(st.id);
      promptEl.innerHTML = `<span class="prompt-seal">${SEAL_SVG[st.seal] || SEAL_SVG.spring}</span> <span><strong>${st.title}</strong> — Tap or press <em>Space</em> ${done ? '(Replay)' : 'to Play!'}</span>`;
      promptEl.dataset.id = st.id;
      promptEl.classList.add('show');
    },
  };
}
