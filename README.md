# Little Bao's Four Chinese Festivals (小宝的中国四大传统节日)

One continuous 3D pop-up papercraft world that walks through the **Four Great Traditional Chinese Festivals** (*中国四大传统节日*), built with [`xikhar/papercraft`](https://github.com/xikhar/papercraft) and Three.js.

## One joined map, four districts

The whole game is a single printed ground sheet. Little Bao starts in the Spring Festival courtyard and walks north; the paper, the planting and the light drift from season to season across the borders, so the four festivals meet instead of cutting between pages:

| # | District | Season | Colours (传统色) | Walk into it with |
|---|---|---|---|---|
| 1 | **Spring Festival** `春节 · Chūnjié` | winter into early spring | 朱红鎏金 — cinnabar, imperial gold, plum blossom on warm limestone | `1` |
| 2 | **Qingming** `清明节 · Qīngmíng Jié` | fresh April spring | 嫩柳黛瓦 — willow green, peach blossom, ink-slate Jiangnan tiles | `2` |
| 3 | **Duanwu** `端午节 · Duānwǔ Jié` | lush early summer | 青绿山水 — river celadon, zongzi-bamboo jade, azurite blue, lotus pink | `3` |
| 4 | **Zhongqiu** `中秋节 · Zhōngqiū Jié` | golden harvest autumn | 月白群青 — moon white, lapis-indigo, rosewood plum, osmanthus gold | `4` |

Every border is a gradient, not a seam: the ground tone, the paper washes, the lane inks and the planted trees all cross-fade between neighbouring districts (a plum grove thins into a willow grove, willow into banyan and bamboo, banyan into osmanthus and indigo moon trees).

### What each district holds

- **Spring Festival** — walk-through red Paifang gate, Dumpling Kitchen House, walkable Drum & Lion Stage, Octagonal Tea Pavilion, cut-stone Koi Pond with an arched walkable bridge.
- **Qingming** — Ancestral Memorial Terrace, Jiangnan Qingtuan Tea Cottage, walkable Spring Kite Outlook Deck, mossy arched stone bridge to the Willow Stream Pavilion.
- **Duanwu** — riverside Sachet Stall, Zongzi Boathouse, walkable Rivers' Race Pier with the racing drum, wharf bridge and floating cut-paper dragon boats, Qu Yuan Pavilion.
- **Zhongqiu** — walk-through circular Moon Gate, Mooncake Bakery, walkable Moon-Viewing Terrace with a brass astrolabe, Moon-Mirror Pond reflecting the full harvest moon, moon bridge and rabbit-lantern pavilion.

### 18 tradition stations, one journey

- **Spring Festival (6)**: Upside-Down Fu & Couplets, Lucky Dumplings, Red Envelopes, Lion Dance vs. Nian, 12 Zodiac Animals, Lantern Riddles.
- **Qingming (4)**: Tomb-Sweeping & Remembering, Sweet Green Qingtuan, Paper Swallow Kite, Willow Branch & Spring Poetry.
- **Duanwu (4)**: Fragrant Sachet & Five-Color Thread, Pyramid Zongzi, Dragon Boat Drum Race, Story of Poet Qu Yuan.
- **Zhongqiu (4)**: Chang'e & the Jade Rabbit, Stamp & Bake Mooncakes, Full Moon Stargazing, Mid-Autumn Lantern Riddles.

## Controls

- **Move Little Bao**: click/tap the ground, or Arrow keys / `WASD`. He walks the whole map, over every bridge and up onto every deck.
- **Play a station**: click the glowing ring, click the prompt, or press `Space` / `Enter`.
- **Travel**: the cut-paper bookmarks, keys `1`–`4`, or the Passport (`P`) hop the hero to a district instead of reloading the page.
- **Day / night**: `N` — the whole map re-lights into one joint lantern night.
- **Fold / unfold the pop-up book**: `F`.

Progress (18 stamps, 5 collectibles per district) is kept in `localStorage`, so a reload keeps every stamp.

## Run Locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. Optional deep link to start in a district: `?section=qingming` (`cny`, `qingming`, `duanwu`, `zhongqiu`).

## Credits

- Pop-up papercraft toolkit (`papercraft/lib/` and `harness.js`) from [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT License).
