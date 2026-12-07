// 아이콘: Flare 아이콘 묶음(icons.webp, 64×64 칸 8줄)에서 잘라 쓴다. 초상화는 Flare 초상화 그림
import { BASES } from '../data/items.js';
import { SKILLS, BOOK_TIERS, skillChasu } from '../data/skills.js';
import { ITEM_LOOK, SKILL_ICON, SKILL_FILTER, faceOf } from '../data/flareWorld.js';
import { SCHOOL_ICON } from '../data/skills_more.js';
import { image, DATA, animImage } from '../engine2d/sprites.js';
import { ELIXIRS, HERBS } from '../data/potions.js';
// v0.49.25 약초마다 다른 풀 · 꽃 그림 (예전엔 모두 같은 문양) + 색 테두리
const HERB_ICON = { red: [2021, 'hue-rotate(240deg)'], blue: [2057, 'hue-rotate(100deg)'], iron: [2060, 'grayscale(1) brightness(1.15)'], sun: [2125, 'hue-rotate(90deg)'], wind: [2022], moon: [2147],
  gold: [2012, 'hue-rotate(-60deg) saturate(1.3)'], frost: [2010], blood: [2118], star: [2139], dragon: [2241], world: [2013] };
export const herbIcon = (id) => iconUrl(HERB_ICON[id]?.[0] ?? 2013, HERBS[id].color, HERB_ICON[id]?.[1] || '');

const SHEET = 'icons.webp', S = 64;
export const ESS_COLOR = { 2: '#8ab0ff', 3: '#c58cff', 4: '#ff9a4a', 5: '#ff4a6a' };
const cache = new Map();
export const iconsReady = () => Promise.all([image(SHEET).p, image('icons2.webp').p, image('icons3.webp').p, image('icons4.webp').p, image('icons5.webp').p, image(ENCHANT_SHEET).p]); // 다섯째 (4000번부터, v0.51.2 새 스킬 그림) // 넷째 (2000번부터, v0.49.24) · 둘째 묶음 (256번부터, v0.41) · 셋째 (1000번부터, v0.44.8)
// 번호 → [묶음 그림, 그 안 번호]
const ENCHANT_SHEET = '../drive/enchant_icons.webp'; // v0.50.1 마법이 깃든 장비 (3000번부터)
const sheetOf = (i) => (i >= 4000 ? ['icons5.webp', i - 4000] : i >= 3000 ? [ENCHANT_SHEET, i - 3000] : i >= 2000 ? ['icons4.webp', i - 2000] : i >= 1000 ? ['icons3.webp', i - 1000] : i >= 256 ? ['icons2.webp', i - 256] : [SHEET, i]);

// 아이콘 번호 → 그림 주소 (frame: 테두리 색, 없으면 테두리 없음)
export function iconUrl(index, frame = null, filter = '') {
  const key = index + '|' + frame + '|' + filter;
  if (cache.has(key)) return cache.get(key);
  const [sheet, at] = sheetOf(index), src = image(sheet);
  if (!src.ok) return '';
  index = at;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  if (filter) g.filter = filter;
  g.drawImage(src.im, (index % 8) * S, Math.floor(index / 8) * S, S, S, 0, 0, S, S);
  g.filter = 'none';
  if (frame) { g.strokeStyle = frame; g.lineWidth = 4; g.globalAlpha = 0.9; g.strokeRect(2, 2, S - 4, S - 4); }
  const url = c.toDataURL();
  cache.set(key, url);
  return url;
}

// v0.50.1 신화 · 이름 있는 전설 장비: 마법이 깃든 그림 (부위 · 무기 종류에 맞는 것 중 장비마다 하나)
const ENCHANT = {
  ring: [0, 6, 14, 20, 22, 28, 34, 42, 48, 56, 62, 70, 76, 84, 90, 98, 104],
  boots: [7, 21, 35, 43, 49, 57, 63, 71, 77, 91, 105],
  armor: [13, 27, 41, 55, 68, 69, 82, 83, 96, 97, 110, 111],
  sword: [5, 8, 10, 11, 12, 24, 26, 37, 38, 40, 44, 46, 51, 60, 74, 79, 80, 88, 93, 99, 102, 107, 108],
  dagger: [2, 9, 16, 17, 25, 30, 31, 32, 39, 50, 52, 53, 58, 64, 65, 66, 67, 72, 78, 81, 85, 92, 95],
  wand: [3, 4, 18, 33, 36, 45, 59, 61, 73, 75, 86, 87, 89, 94, 100, 101, 103],
};
const enchantKind = (b) => { if (!b?.slot) return null; if (b.slot === 'ring' || b.slot === 'amulet') return 'ring'; if (b.slot === 'boots') return 'boots'; if (b.slot === 'armor') return 'armor';
  if (b.slot !== 'weapon') return null; return ['dagger'].includes(b.cls) ? 'dagger' : ['wand', 'staff', 'scepter', 'gscepter'].includes(b.cls) ? 'wand' : ['sword', 'greatsword', 'axe', 'mace'].includes(b.cls) ? 'sword' : null; };
function enchantIcon(it) { const k = enchantKind(BASES[it.base]); if (!k) return null; const L = ENCHANT[k], h = Math.abs((it.uid || 0) * 2654435761 % 4294967296); return 3000 + L[h % L.length]; }
export function itemIcon(it) {
  if (it.book) return iconUrl(SKILL_ICON[it.book] ?? SCHOOL_ICON[SKILLS[it.book]?.school] ?? 225, BOOK_TIERS[skillChasu(SKILLS[it.book])].color, SKILL_FILTER[it.book] || ''); // v0.41 책은 그 스킬 아이콘 + 단계 색 테두리
  if (it.shard) return iconUrl(2097, '#c58cff'); // 능력치 파편: 깨진 돌 조각 (v0.49.25, 보랏빛 수정은 자수정과 같은 그림이라 바꿈) · 모두 같은 그림 + 칸 아래 옵션 글 (cellTag)
  if (BASES[it.base]?.type === 'pet') return petIcon(BASES[it.base].pet);
  if (ELIXIRS[it.base]) return iconUrl(ITEM_LOOK[it.base]?.icon ?? 84, ELIXIRS[it.base].color);
  if (it.base === 'myth_mark') return iconUrl(1011, '#ff4a8a'); // 신화의 흔적: 분홍 테두리
  { const g = BASES[it.base]; if (g?.type === 'gem' && g.grade >= 10) return iconUrl(ITEM_LOOK[it.base]?.icon ?? 1000, '#ff7ad0', 'saturate(1.5) brightness(1.2)'); } // v0.51.7 무한 보석: 분홍 테두리 · 밝게
  if (it.base === 'dungeon_key2') return iconUrl(1006, '#5aa8ff'); // 강화 열쇠: 푸른 테두리
  if (it.base === 'dungeon_key3') return iconUrl(1007, '#ff4a6a'); // 극한 열쇠: 붉은 테두리
  if (it.base === 'ore') return oreIcon();
  if (it.base === 'ore2') return iconUrl(4044, '#5aa8ff'); // 상급: 푸른 결정 광석 (v0.51.3 광석 그림)
  if (it.base === 'ore3') return iconUrl(4045, '#c070ff'); // 최상급: 보랏빛 결정 광석
  if (/^ess\d$/.test(it.base)) return iconUrl(1010, ESS_COLOR[BASES[it.base].grade]); // 정수: 마력 구슬 그림 + 단계 색 테두리
  if (BASES[it.base]?.type === 'raid') return iconUrl(BASES[it.base].icon, '#ffc85a'); // v0.50 원정 물건: 금빛 테두리
  if (BASES[it.base]?.type === 'mat') return iconUrl(BASES[it.base].icon, '#9ad06a');
  if ((it.rarity === 'myth' || it.named) && !it.shard) { const e = enchantIcon(it); if (e != null) { const u = iconUrl(e, it.rarity === 'myth' ? '#ff4a8a' : '#41e07a'); if (u) return u; } }
  const L = ITEM_LOOK[it.base];
  if (L) return iconUrl(L.icon);
  const b = BASES[it.base];
  return iconUrl(b?.type === 'potion' ? 64 : 0);
}
export const skillIcon = (id) => iconUrl(SKILL_ICON[id] ?? SCHOOL_ICON[SKILLS[id]?.school] ?? 0, null, SKILL_FILTER[id] || ''); // v0.49.25 같은 그림은 빛깔을 바꿔서
export const portrait = (look) => 'assets/flare/portraits/' + faceOf(look?.face)[1] + '.webp';
// v0.49.46 첫 화면 캐릭터 고르기: 배경을 지운 상반신 (bust_m01 …)
export const faceClose = (look) => 'assets/flare/portraits/' + faceOf(look?.face)[1].replace('hero_', 'face_') + '.webp';
export const bust = (look) => 'assets/flare/portraits/' + faceOf(look?.face)[1].replace('hero_', 'bust_') + '.webp';
export const chestIcon = () => iconUrl(1009);
export const bookIcon = () => iconUrl(2296); // v0.49.25 문양(UI 그림) 대신 책 그림
export const coinIcon = () => iconUrl(1008);
export const scrollIcon = () => iconUrl(224);
export const homeIcon = () => iconUrl(103);
export const duelIcon = () => iconUrl(1043);
export const swordIcon = () => iconUrl(1043);
export const townIcon = () => iconUrl(103);
// 강화석: 금강석(보석)과 헷갈리지 않게 잿빛 돌 + 주황 테두리
export const oreIcon = () => iconUrl(4043, '#e0903a'); // v0.51.3 강화석: 광석 그림

// 펫 아이콘: 펫 그림(서 있는 모습, 오른쪽 아래 방향)을 칸에 맞춰 찍는다
export function petIcon(kind) {
  const key = 'pet|' + kind;
  if (cache.has(key)) return cache.get(key);
  const def = DATA.enemies?.[kind], a = def?.anims?.stance;
  if (!a) return '';
  const src = image(animImage(def, 'stance'));
  // 그림을 아직 못 받았으면 받은 뒤 창을 다시 그린다 (예전엔 펫을 사기 전까지 빈 칸)
  if (!src.ok) { src.p?.then(() => globalThis.__game?.windows.refresh()); return iconUrl(0); }
  const r = (a.f[5] || a.f[0])[0], [x, y, w, h] = r, k = Math.min(56 / w, 56 / h);
  const c = document.createElement('canvas'); c.width = c.height = S;
  c.getContext('2d').drawImage(src.im, x, y, w, h, (S - w * k) / 2, (S - h * k) / 2, w * k, h * k);
  const url = c.toDataURL();
  cache.set(key, url);
  return url;
}

// 검은 뒷배경을 지운 아이콘: 가장자리에서 이어진 아주 어두운 칸만 투명하게 (퀵슬롯 물약처럼 그림만 보여야 할 때)
export function iconCut(index) {
  const key = 'cut|' + index;
  if (cache.has(key)) return cache.get(key);
  const [sheet, at] = sheetOf(index), src = image(sheet);
  if (!src.ok) return '';
  index = at;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.drawImage(src.im, (index % 8) * S, Math.floor(index / 8) * S, S, S, 0, 0, S, S);
  const im = g.getImageData(0, 0, S, S), d = im.data, seen = new Uint8Array(S * S), q = [];
  const dark = (k) => d[k + 3] < 20 || d[k] + d[k + 1] + d[k + 2] < 48;
  for (let i = 0; i < S; i++) q.push([i, 0], [i, S - 1], [0, i], [S - 1, i]);
  while (q.length) {
    const [x, y] = q.pop();
    if (x < 0 || y < 0 || x >= S || y >= S || seen[y * S + x]) continue;
    seen[y * S + x] = 1;
    const k = (y * S + x) * 4;
    if (!dark(k)) continue;
    d[k + 3] = 0;
    q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  g.putImageData(im, 0, 0);
  const url = c.toDataURL(); cache.set(key, url); return url;
}
// v0.49.8 문양 아이콘: 돌판 위 흰 문양(0~46번)에서 문양만 뽑아 한 색으로 (HUD 단추를 같은 모양으로 맞춘다)
export function glyphIcon(index, color = '#f2dc9a') {
  const key = 'glyph|' + index + '|' + color;
  if (cache.has(key)) return cache.get(key);
  const [sheet, at] = sheetOf(index), src = image(sheet);
  if (!src.ok) return '';
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.drawImage(src.im, (at % 8) * S, Math.floor(at / 8) * S, S, S, 0, 0, S, S);
  const im = g.getImageData(0, 0, S, S), d = im.data, r = parseInt(color.slice(1, 3), 16), gg = parseInt(color.slice(3, 5), 16), b = parseInt(color.slice(5, 7), 16);
  for (let k = 0; k < d.length; k += 4) { const lum = (d[k] + d[k + 1] + d[k + 2]) / 3, a = Math.max(0, Math.min(1, (lum - 168) / 52)); d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = Math.round(a * d[k + 3]); }
  g.putImageData(im, 0, 0);
  const url = c.toDataURL(); cache.set(key, url); return url;
}
export const itemIconCut = (base) => iconCut(ITEM_LOOK[base]?.icon ?? 64);

// v0.44.41 도감 초상: 몬스터 서 있는 모습(정면) 한 장. 그림이 아직 없으면 받는 중에 '' (onReady로 다시 그린다)
import { MONSTER_LOOK } from '../data/flareWorld.js';
import { tintedRect } from '../engine2d/sprites.js';
const monCache = new Map();
export function monPortrait(type, onReady) {
  if (monCache.has(type)) return monCache.get(type);
  const look = MONSTER_LOOK[type] || { sprite: 'goblin' }, def = DATA.enemies?.[look.sprite];
  if (!def) return '';
  const a = def.anims.stance || Object.values(def.anims)[0], path = animImage(def, def.anims.stance ? 'stance' : Object.keys(def.anims)[0]);
  const rect = (a.f['6'] || a.f[6] || Object.values(a.f)[0])?.[0];
  const img = image(path);
  if (!img.ok) { img.p?.then(() => onReady?.()); return ''; }
  const tr = tintedRect(path, look.tint ?? null, rect);
  if (!tr) return '';
  const [src, r] = tr, c = document.createElement('canvas'), S2 = 160; c.width = S2; c.height = S2;
  const g = c.getContext('2d'), k = Math.min(S2 * 0.9 / r[2], S2 * 0.9 / r[3]);
  g.drawImage(src, r[0], r[1], r[2], r[3], (S2 - r[2] * k) / 2, (S2 - r[3] * k) / 2, r[2] * k, r[3] * k);
  const url = c.toDataURL(); monCache.set(type, url); return url;
}
// v0.49.26 UI 단추 아이콘은 모두 같은 금빛 문양 (HUD 단추 · 설정 바로가기 · 상호작용 단추). 아이템 · 스킬에는 쓰지 않는다
export const UI_GLYPH = { menu: 15, inv: 30, skills: 28, char: 29, quest: 16, rank: 14, shop: 42, home: 19, auto: 46, sword: 1, vault: 30, build: 44, talk: 17 };
// v0.51.2 메뉴 단추 · 공격 단추는 금빛 새김 아이콘 그림 (Fantasy RPG UI HUD Kit에서 잘라 assets/ui/hud). 나머지는 문양
const UI_IMG = new Set(['menu', 'inv', 'skills', 'char', 'quest', 'rank', 'shop', 'sword']);
export const uiIcon = (k) => (UI_IMG.has(k) ? `assets/ui/hud/${k}.webp` : glyphIcon(UI_GLYPH[k]));
