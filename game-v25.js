// 구름 감정사 — cloud-lab-ko 엔진 기반 역설계 추리 퍼즐
import { createCloudRenderer, scene, orbit, clouds, direction, lighting } from './engine/index.mjs';

const $ = (id) => document.getElementById(id);
let skyCanvas = $('sky');

// ---------- 사건 데이터 (챕터제) ----------
const CASES = [
  {
    id: 1,
    title: '사건 #01 — 첫 의뢰',
    target: { cloud: 'cumulus', lighting: 'gold', seed: 7, density: 1.2, bearing: 220 },
    brief: [
      '오래전 찍힌 사진 한 장.',
      '이 구름을 다시 만날 수 있습니까.',
      '조건은 같아야 합니다 — 구름의 종류,',
      '씨앗, 태양의 각도까지.',
      '감정소의 장치로 증명해 주십시오.',
    ],
    clues: [
      '뭉게뭉게 — 적운 계열로 보임',
      '씨앗은 한 자리 수, 소문난 행운의 수',
      '평소보다 조금 꽉 찬 구름 — 밀도 약간 높음',
      '황금빛 조명 — 골든 아워',
      '해는 남서쪽에서 비췄다 (방위각 200~240°)',
    ],
    start: { cloud: 'cumulonimbus', lighting: 'storm', seed: 1, density: 1.0 },
  },
  {
    id: 2,
    title: '사건 #02 — 새벽의 실타래',
    target: { cloud: 'cirrus', lighting: 'dawn', seed: 3, density: 0.8, bearing: 300 },
    brief: [
      '새벽녘에 찍혔다는 사진 한 장.',
      '실타래처럼 흩날리는 구름,',
      '의뢰인은 그 새벽을 다시 보고 싶답니다.',
      '증명은 감정소의 몫입니다.',
    ],
    clues: [
      '실타래 같은 권운 — 높은 곳의 얼음 구름',
      '파스텔 새벽빛',
      '성긴 구름 — 밀도가 낮다 (1.0 아래)',
      '빛은 북서쪽에서 (방위각 280~320°)',
    ],
    cloudChoices: null,
    start: { cloud: 'lenticular', lighting: 'moon', seed: 5, density: 1.2 },
  },
  {
    id: 3,
    title: '사건 #03 — 침묵하는 적란운',
    target: { cloud: 'supercell', lighting: 'storm', seed: 5, density: 1.0, bearing: 32 },
    brief: [
      '폭풍이 지나간 뒤 남은 사진.',
      '하늘을 삼킬 듯한 거대한 구름 —',
      '그날의 하늘을 그대로 되돌려 주십시오.',
    ],
    clues: [
      '회전하는 거대 폭풍 — 슈퍼셀',
      '폭풍 조명, 어둡고 무거운 빛',
      '밀도는 보통 (1.0 근처)',
      '빛은 북동쪽 (방위각 20~50°)',
    ],
    cloudChoices: null,
    start: { cloud: 'cumulonimbus', lighting: 'gold', seed: 2, density: 1.3 },
  },
  {
    id: 4, title: '사건 #04 · 능선 위의 은접시',
    target: { cloud:'lenticular', lighting:'silver', seed:4, density:0.95, bearing:345 },
    start: { cloud:'cumulus', lighting:'gold', seed:2, density:1.2 },
    caption: '관측 사진 04 / 북쪽 능선',
    brief: ['산장지기가 사진을 한 장 맡겼습니다.', '바람이 거센 날, 능선 위에 접시 하나만 가만히 떠 있었다고 합니다.', '산장 일지에 남은 빛까지 맞춰 주세요.'],
    clues: ['능선을 넘는 바람 위에 매끈한 렌즈 모양이 겹쳐 있습니다.', '산장 일지에 남은 씨앗 번호는 4.', '밀도는 0.95 부근. 구름 가장자리에 은빛 테두리가 보입니다.', '빛은 북북서쪽, 방위각 약 345°.'],
  },
  {
    id: 5, title: '사건 #05 · 경기장에 남은 저녁',
    target: { cloud:'mammatus', lighting:'ember', seed:8, density:1.27, bearing:255 },
    start: { cloud:'stratocumulus', lighting:'storm', seed:4, density:1.0 },
    caption: '관측 사진 05 / 빈 관중석',
    brief: ['경기장 관리인이 관중이 모두 떠난 뒤 찍은 사진입니다.', '조명탑을 끄자 천장처럼 낮은 구름 아래에 붉은 빛이 남았습니다.', '그날 마지막으로 본 하늘을 다시 보고 싶답니다.'],
    clues: ['구름 아래에 무거운 주머니 같은 덩어리가 여러 개 매달려 있습니다.', '사진 뒷면의 씨앗 번호는 8.', '밀도는 1.25 부근. 해가 지고 남은 여운의 빛입니다.', '빛은 서남서쪽, 방위각 약 255°.'],
  },
  {
    id: 6, title: '사건 #06 · 고원 우편선',
    target: { cloud:'stratocumulus', lighting:'alpine', seed:2, density:0.85, bearing:75 },
    start: { cloud:'cirrus', lighting:'silver', seed:6, density:1.17 },
    caption: '관측 사진 06 / 고원 비행 기록',
    brief: ['편지 꾸러미에는 주소 대신 짧은 비행 일지가 있었습니다.', '우편선은 고원 위 낮은 구름을 따라 동쪽으로 갔다고 합니다.', '일지의 마지막 장과 같은 하늘을 찾아주세요.'],
    clues: ['낮고 둥근 구름 조각들이 층처럼 넓게 이어집니다.', '일지의 씨앗은 첫 항로 번호와 같은 2.', '밀도는 0.85 부근. 맑은 고고도 조명입니다.', '빛은 동북동쪽, 방위각 약 75°.'],
  },
  {
    id: 7, title: '사건 #07 · 구름 위 선착장',
    target: { cloud:'sea', lighting:'dawn', seed:9, density:1.06, bearing:55 },
    start: { cloud:'lenticular', lighting:'moon', seed:3, density:0.85 },
    caption: '관측 사진 07 / 전망대 9번 망원경',
    brief: ['전망대의 아이가 사진 속에 배를 한 척 그려 넣었습니다.', '산 아래 골짜기가 잠겨서 진짜 바다처럼 보였답니다.', '배는 빼고, 새벽의 바다만 다시 만들어 주세요.'],
    clues: ['사진은 구름을 아래로 내려다봅니다. 골짜기를 운해가 메웠습니다.', '망원경에 붙은 씨앗 번호는 9.', '밀도는 1.05 부근. 파스텔 새벽빛입니다.', '빛은 북동쪽, 방위각 약 55°.'],
  },
  {
    id: 8, title: '사건 #08 · 야간 관측소',
    target: { cloud:'cumulonimbus', lighting:'moon', seed:6, density:1.35, bearing:30 },
    start: { cloud:'supercell', lighting:'dawn', seed:3, density:1.1 },
    caption: '관측 사진 08 / 야간 교대 노트',
    brief: ['야간 근무자가 교대 노트에 사진을 끼워 두었습니다.', '평소엔 산 그림자인 줄 알았는데, 달이 뜨자 정상까지 솟는 구름이 보였다고 합니다.', '교대 노트에 쓰인 차가운 빛을 되찾아 주세요.'],
    clues: ['수직으로 솟고 꼭대기가 모루처럼 펼쳐진 적란운입니다.', '야간 노트의 씨앗 번호는 6.', '밀도는 1.35 부근. 차갑고 푸른 달빛입니다.', '광원은 북북동쪽, 방위각 약 30°.'],
  },
  {
    id: 9, title: '사건 #09 · 마지막 활공',
    target: { cloud:'lenticular', lighting:'gold', seed:1, density:1.14, bearing:290 },
    start: { cloud:'mammatus', lighting:'ember', seed:5, density:0.9 },
    caption: '관측 사진 09 / 활공 기록 1번',
    brief: ['은퇴를 앞둔 조종사가 마지막 활공 사진을 맡겼습니다.', '계곡 서쪽에 얇은 접시가 포개져 있었고, 날개 끝에도 같은 빛이 닿았다고 합니다.', '빛이 사라지기 바로 전의 하늘을 남겨 주세요.'],
    clues: ['접시가 매끈하게 포개져 있습니다. 바람을 타는 렌즈운입니다.', '비행 기록의 첫 장, 씨앗 번호는 1.', '밀도는 1.15 부근. 골든 아워의 빛입니다.', '빛은 서북서쪽, 방위각 약 290°.'],
  },
  {
    id: 10, title: '사건 #10 · 비를 기다리는 부두',
    target: { cloud:'stratocumulus', lighting:'storm', seed:5, density:1.19, bearing:340 },
    start: { cloud:'cumulonimbus', lighting:'silver', seed:2, density:0.92 },
    caption: '관측 사진 10 / 북쪽 부두',
    brief: ['부두지기는 밤 배가 떠날지 결정하기 전 늘 하늘부터 찍었습니다.', '사진 속에 번개는 없지만, 구름 아래 바다에 회색 그늘이 길게 드리웠습니다.', '비가 오기 직전 그 어두운 층을 복원해 주세요.'],
    clues: ['정상 하나가 솟지 않고 낮은 구름 덩어리가 넓은 층을 이룹니다.', '부두의 관측 씨앗은 5.', '밀도는 1.2 부근. 빛이 죽은 폭풍 조명입니다.', '빛은 북북서쪽, 방위각 약 340°.'],
  },
  {
    id: 11, title: '사건 #11 · 폭풍 뒤의 봉투',
    target: { cloud:'mammatus', lighting:'silver', seed:3, density:0.97, bearing:10 },
    start: { cloud:'supercell', lighting:'storm', seed:7, density:1.4 },
    caption: '관측 사진 11 / 훼손된 기상 봉투',
    brief: ['오래전 폭풍 사진을 맡겼던 의뢰인이 봉투 하나를 더 가져왔습니다.', '이번에는 폭풍이 지난 뒤입니다. 남아 있는 주머니 모양 구름 사이로 은빛이 번졌습니다.', '두 장을 한 기상 기록으로 보관하려고 합니다.'],
    clues: ['폭풍은 지나갔고 구름 밑에 유방운의 둥근 주머니가 남아 있습니다.', '훼손된 봉투에서 읽을 수 있는 씨앗은 3.', '밀도는 1.0 부근. 구름 가장자리의 은빛을 살려주세요.', '빛은 북쪽에서 아주 조금 동쪽, 방위각 약 10°.'],
  },
  {
    id: 12, title: '사건 #12 · 첫 번째 아침의 답장',
    target: { cloud:'sea', lighting:'gold', seed:7, density:1.12, bearing:62 },
    start: { cloud:'cirrus', lighting:'moon', seed:2, density:0.9 },
    caption: '관측 사진 12 / 감정소 창밖',
    brief: ['첫 의뢰인이 감사 편지와 사진을 보냈습니다.', '이번 사진은 감정소를 찾아오던 아침, 언덕 위에서 찍었다고 합니다.', '사진을 돌려주기 전에, 창밖의 하늘까지 기록해 둡시다.'],
    clues: ['언덕 아래 온 골짜기에 구름 바다가 누워 있습니다.', '씨앗은 첫 의뢰와 같은 7.', '밀도는 1.1 부근. 구름 끝이 골든 아워의 빛을 받습니다.', '빛은 동북동쪽, 방위각 약 62°.'],
  },
];
let caseIdx = 0;
let CASE = CASES[0];
const PASS_SCORE = 90;

// ---------- 상태 ----------
const cur = { ...CASE.start, bearing: 56, elevation: 13 };
let renderer = null;
let sky = null;
let targetDataURL = null, targetProfile = null, currentProfile = null;
let inCompare = false;
let sceneMode = 'target'; // 'target'(의뢰 화면) | 'player'(작업실)
let activePass = 0, panMode = false;
let compareLog = [];
const SAVE_KEY = 'cloud-appraiser-progress-v1';
const EXTRA_KEY = 'cloud-appraiser-extra-v1';
let campaign = 'story';
let progressStage = null;
const memorySaves = new Map();
const CLOUD_HINT = {
  cumulus:'솜처럼 둥근 덩어리가 쌓여 있습니다.', cumulonimbus:'기둥처럼 솟아오른 꼭대기가 넓게 퍼져 있습니다.',
  cirrus:'높은 하늘에 얇은 실처럼 흩날립니다.', lenticular:'매끄러운 렌즈 모양이 겹쳐 보입니다.',
  mammatus:'구름 밑으로 주머니 같은 덩어리가 달려 있습니다.', stratocumulus:'낮고 둥근 덩어리가 넓게 이어집니다.',
  supercell:'거대한 구름이 층층이 휘감겨 있습니다.', sea:'발아래 구름이 바다처럼 펼쳐집니다.',
};
function extraFrom(record) {
  if (!/^extra-[0-9A-F]{8}$/.test(record?.id || '')) return null;
  const t = record.target;
  if (!t || !Object.hasOwn(clouds,t.cloud) || !Object.hasOwn(lighting,t.lighting) ||
    !Number.isInteger(t.seed) || t.seed < 1 || t.seed > 9 || ![0.8,1,1.2,1.4].includes(t.density) ||
    !Number.isInteger(t.bearing) || t.bearing < 0 || t.bearing > 359) return null;
  const other = Object.keys(clouds).filter(id => id !== t.cloud);
  const lightChoices = Object.keys(lighting).filter(id => id !== t.lighting);
  const serial = record.id.slice(6);
  const pick = parseInt(serial,16);
  const compass = ['북','북동','동','남동','남','남서','서','북서'][Math.round(t.bearing/45)%8];
  return {
    id:record.id, title:`새 의뢰 ${serial.slice(-4)}`, target:{ cloud:t.cloud, lighting:t.lighting, seed:t.seed, density:t.density, bearing:t.bearing },
    brief:['관측소에서 막 도착한 사진입니다.','구름의 형태와 빛을 살펴 같은 하늘을 복원해 주세요.'],
    clues:[CLOUD_HINT[t.cloud], `필름 뒷면 씨앗 번호: ${t.seed}`, `빛의 기록: ${lighting[t.lighting].name}`,
      `밀도는 ${t.density.toFixed(1)} 근처입니다.`, `광원은 ${compass}쪽, 방위각 약 ${t.bearing}°입니다.`],
    start:{cloud:other[pick%other.length], lighting:lightChoices[(pick>>>8)%lightChoices.length], seed:t.seed===1?5:1, density:1},
  };
}
// 새 문제는 순수 무작위가 아니라, 직전 의뢰와 눈에 띄게 다른 무작위 조합으로 출제한다.
const EXTRA_HISTORY_KEY = 'cloud-appraiser-extra-history-v1';
const LIGHT_FAMILY = { alpine:'낮', silver:'낮', dawn:'노을', gold:'노을', ember:'노을', storm:'밤', moon:'밤' };
function makeExtra(previous) {
  const old = previous?.target;
  let history = [];
  try { const h = JSON.parse(localStorage.getItem(EXTRA_HISTORY_KEY)); if (Array.isArray(h)) history = h.slice(-3); } catch {}
  const r = crypto.getRandomValues(new Uint32Array(6));
  const choose = (list, i) => list[r[i] % list.length];
  const allClouds = Object.keys(clouds);
  const unusedClouds = allClouds.filter(k => k !== old?.cloud && !history.includes(k));
  const lightPool = Object.keys(lighting).filter(k => LIGHT_FAMILY[k] !== LIGHT_FAMILY[old?.lighting]);
  const bearingPool = Array.from({length:24}, (_,i)=>i*15).filter(a => !old || Math.abs(((a-old.bearing+540)%360)-180) >= 45);
  const t = { cloud:choose(unusedClouds.length ? unusedClouds : allClouds.filter(k=>k!==old?.cloud),1),
    lighting:choose(lightPool,2), seed:choose([1,2,3,4,5,6,7,8,9].filter(n=>n!==old?.seed),3),
    density:choose([0.8,1,1.2,1.4].filter(n=>n!==old?.density),4), bearing:choose(bearingPool,5) };
  // 우연히 기본 사건과 완전히 같으면 반대쪽 방향으로 돌린다.
  if (CASES.some(c => ['cloud','lighting','seed','density','bearing'].every(k => t[k] === c.target[k]))) t.bearing = (t.bearing+180)%360;
  let serial = r[0];
  let id = 'extra-'+serial.toString(16).toUpperCase().padStart(8,'0');
  if (id === previous?.id) { serial = (serial+1)>>>0; id = 'extra-'+serial.toString(16).toUpperCase().padStart(8,'0'); }
  const entry = extraFrom({id, target:t});
  try { localStorage.setItem(EXTRA_HISTORY_KEY,JSON.stringify([...history,t.cloud].slice(-3))); } catch {}
  return entry;
}
function readProgress(mode = campaign) {
  try {
    const key = mode === 'extra' ? EXTRA_KEY : SAVE_KEY;
    let s = memorySaves.get(key);
    if (!s) { try { s = JSON.parse(localStorage.getItem(key)); } catch {} }
    if (!s || !s.cur || !['case','studio','result'].includes(s.stage)) return null;
    return (mode === 'extra' ? s.entry?.id === s.caseId && extraFrom(s.entry) : CASES.some(c => c.id === s.caseId)) ? s : null;
  } catch { return null; }
}
function saveProgress() {
  if (!progressStage) return;
  const result = progressStage === 'result' ? { passed:lastPassed, pts:lastPts, hints:lastHints } : null;
  const entry = campaign === 'extra' ? { id:CASE.id, target:CASE.target } : undefined;
  const key = campaign === 'extra' ? EXTRA_KEY : SAVE_KEY;
  const data = { caseId:CASE.id, entry, stage:progressStage, cur:{...cur}, activePass, compareLog:[...compareLog], result };
  memorySaves.set(key,data);
  try {
    localStorage.setItem(key, JSON.stringify(data));
    if (campaign === 'extra') $('extraSaveStatus').textContent = '이 브라우저에 저장됨';
  } catch {
    if (campaign === 'extra') $('extraSaveStatus').textContent = '브라우저가 저장을 허용하지 않아 새로고침 후 이어갈 수 없습니다.';
  }
}
function queueProgress() { if (progressStage) saveProgress(); }
addEventListener('pagehide', saveProgress);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveProgress(); });

// ---------- 사용자 궤도 시점 (확대/축소, 회전, 이동) ----------
const view = { dist: 1, yaw: 0, pitchOff: 0, pan: [0, 0, 0] };
function resetView() { view.dist = 1; view.yaw = 0; view.pitchOff = 0; view.pan = [0, 0, 0]; }

// ---------- 카메라 경로 (studio/path.mjs 이식: Catmull-Rom) ----------
const TAU = Math.PI * 2;
const HORIZONTAL_TURN = -1; // 반전은 좌우 회전에만 적용
function unwrapYaws(keys) {
  for (let i = 1; i < keys.length; i++) {
    const prev = keys[i - 1].yaw;
    keys[i].yaw += TAU * Math.round((prev - keys[i].yaw) / TAU);
  }
  return keys;
}
function pathView(keys, duration, time, loop = true) {
  const n = keys.length;
  if (!n) return null;
  if (n === 1) {
    const k = keys[0];
    return { position: [...k.p], yaw: k.yaw, pitch: k.pitch, fov: k.fov };
  }
  const span = duration / (loop ? n : n - 1);
  let t = loop ? ((time % duration) + duration) % duration : Math.min(Math.max(time, 0), duration);
  const f = t / span;
  const i = Math.min(Math.floor(f), loop ? n - 1 : n - 2);
  const u = f - i;
  const at = (j) => keys[loop ? ((j % n) + n) % n : Math.min(Math.max(j, 0), n - 1)];
  const [k0, k1, k2, k3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const cr = (a, b, c, d) => b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  return {
    position: [0, 1, 2].map((axis) => cr(k0.p[axis], k1.p[axis], k2.p[axis], k3.p[axis])),
    yaw: cr(k0.yaw, k1.yaw, k2.yaw, k3.yaw),
    pitch: cr(k0.pitch, k1.pitch, k2.pitch, k3.pitch),
    fov: cr(k0.fov, k1.fov, k2.fov, k3.fov),
  };
}

// ---------- 자유 비행 ----------
const flyKeys = new Set();
const flightCodes = new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape']);
addEventListener('keydown', (e) => {
  if (!freefly || !flightCodes.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  if (e.code === 'Escape') endFreefly();
  else flyKeys.add(e.code);
});
addEventListener('keyup', (e) => flyKeys.delete(e.code));
addEventListener('blur', () => { flyKeys.clear(); if (freefly) freefly.thrust = 0; });
const isDown = (code) => Number(flyKeys.has(code));
function updateFreefly(dt) {
  freefly.yaw += (isDown('ArrowRight') - isDown('ArrowLeft')) * dt * 1.2 * HORIZONTAL_TURN;
  freefly.pitch = Math.max(-1.35, Math.min(1.35, freefly.pitch + (isDown('ArrowUp') - isDown('ArrowDown')) * dt));
  const f = direction(freefly.yaw, freefly.pitch);
  const side = [Math.cos(freefly.yaw), 0, -Math.sin(freefly.yaw)];
  const fore = Math.max(-1, Math.min(1, freefly.thrust + isDown('KeyW') - isDown('KeyS')));
  const across = isDown('KeyD') - isDown('KeyA');
  const up = isDown('KeyQ') - isDown('KeyE');
  const step = dt * 2.4 * clouds[cur.cloud].distance / 10 / Math.max(1, Math.hypot(fore, across, up));
  freefly.pos = freefly.pos.map((v, i) => v + (f[i] * fore + side[i] * across + (i === 1 ? up : 0)) * step);
}
let freefly = null; // {pos, yaw, pitch, fov, thrust}
function startFreefly() {
  if (!renderer) return;
  flyKeys.clear();
  const base = camFor(cur.cloud);
  freefly = { pos: [...base.position], yaw: base.yaw, pitch: base.pitch, fov: base.fov, thrust: 0 };
  flight = null;
  show(['freeCap', 'topbar']);
}
function endFreefly() {
  flyKeys.clear();
  freefly = null;
  showResult();
}

// ---------- 완주 비행 (감정 완료 보상 연출) ----------
let flight = null; // {keys, dur, t0}
function startFlight() {
  const c = clouds[cur.cloud];
  const keys = [];
  const N = 6;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    const d = c.distance * (i === 2 ? 0.55 : i === 4 ? 1.3 : 1); // 가까이 → 멀리 변주
    const pitch = c.pitch + Math.sin(i * 1.7) * 0.12;
    const dir = direction(a, pitch);
    keys.push({ p: c.focus.map((x, j) => x - dir[j] * d), yaw: a, pitch, fov: c.fov });
  }
  unwrapYaws(keys);
  flight = { keys, dur: 16, t0: performance.now() / 1000 };
  show(['flightCap', 'topbar']);
}
function endFlight() {
  flight = null;
  showResult();
}

// 자유 비행 입력: 드래그 회전 + 전진/후진 버튼
(function flyInput() {
  let drag = null;
  addEventListener('pointerdown', (e) => {
    if (!freefly) return;
    if (e.target.closest('#freeCap')) return;
    drag = { x: e.clientX, y: e.clientY };
  });
  addEventListener('pointermove', (e) => {
    if (!freefly || !drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag = { x: e.clientX, y: e.clientY };
    freefly.yaw -= dx * 0.0042 * HORIZONTAL_TURN;
    freefly.pitch = Math.max(-1.35, Math.min(1.35, freefly.pitch - dy * 0.0042));
  });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointercancel', () => { drag = null; });
  const hold = (id, v) => {
    const el = $(id);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (freefly) freefly.thrust = v; });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, () => { if (freefly) freefly.thrust = 0; });
  };
  hold('flyFwd', 1);
  hold('flyBack', -1);
})();

// ---------- 카메라: 구름 종류별 프리셋 프레임 + 사용자 궤도 ----------
// 좁은 세로 화면에서는 엔진 frame() 공식을 적용해 구름 양쪽이 덜 잘리게 한다.
function viewingDistance(cloudId) {
  return clouds[cloudId].distance * Math.pow(Math.max(1, 1.53 / (innerWidth / Math.max(1,innerHeight))), .68);
}
function camFor(cloudId) {
  const c = clouds[cloudId];
  const f = [c.focus[0] + view.pan[0], c.focus[1] + view.pan[1], c.focus[2] + view.pan[2]];
  return orbit(f, viewingDistance(cloudId) * view.dist, view.yaw, c.pitch + view.pitchOff, c.fov);
}
function camForTarget() { // 목표 사진용 고정 프레임
  const c = clouds[CASE.target.cloud];
  return orbit(c.focus, c.distance, 0, c.pitch, c.fov);
}
function camFixed(cloudId) { // 비교 모드용 고정 프레임 (목표와 동일 규칙)
  const c = clouds[cloudId];
  return orbit(c.focus, c.distance, 0, c.pitch, c.fov);
}

// ---------- 궤도 조작 (드래그 회전 · 휠/핀치 확대 · 시프트/두 손가락 이동) ----------
(function orbitInput() {
  const pts = new Map();
  let pinchDist = 0, lastMid = null;
  const active = () => !flight && !freefly && !inCompare && renderer;
  function panBy(mdx, mdy) {
    const id = sceneMode === 'target' ? CASE.target.cloud : cur.cloud;
    const scale = viewingDistance(id) * view.dist * 0.0012;
    const yaw = view.yaw;
    view.pan[0] -= Math.cos(yaw) * mdx * scale;
    view.pan[2] += Math.sin(yaw) * mdx * scale;
    view.pan[1] += mdy * scale;
  }
  addEventListener('pointerdown', (e) => {
    if (!active() || e.target !== skyCanvas) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      lastMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
  });
  addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!active()) return;
    if (pts.size === 1) {
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      if (e.shiftKey || panMode) panBy(dx, dy);
      else {
        view.yaw -= dx * 0.005 * HORIZONTAL_TURN;
        view.pitchOff = Math.max(-0.9, Math.min(0.9, view.pitchOff - dy * 0.005));
      }
    } else if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const nd = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0) view.dist = Math.max(0.25, Math.min(3, view.dist * (pinchDist / nd)));
      pinchDist = nd;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (lastMid) panBy(mid.x - lastMid.x, mid.y - lastMid.y);
      lastMid = mid;
    }
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) { pinchDist = 0; lastMid = null; } };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  addEventListener('wheel', (e) => {
    if (!active() || e.target !== skyCanvas) return;
    e.preventDefault();
    view.dist = Math.max(0.25, Math.min(3, view.dist * Math.exp(e.deltaY * 0.001)));
  }, { passive: false });
})();

// ---------- 태양 다이얼 (스튜디오 방식: 각도=방위각, 반경=고도) ----------
function setSun(bearing, elevation) {
  cur.bearing = Math.round((((bearing % 360) + 360) % 360) * 10) / 10;
  cur.elevation = Math.round(Math.max(2, Math.min(80, elevation)) * 10) / 10;
  $('sunVal').textContent = `${Math.round(cur.bearing)}° · 고도 ${Math.round(cur.elevation)}°`;
  const dial = $('sunDial');
  const R = dial.clientWidth / 2 - 14 || 60;
  const r = R * (1 - cur.elevation / 90);
  const rad = (cur.bearing * Math.PI) / 180;
  $('sunDot').style.left = `calc(50% + ${Math.sin(rad) * r}px)`;
  $('sunDot').style.top = `calc(50% + ${-Math.cos(rad) * r}px)`;
  if (sky) rebuild();
}
(function sunInput() {
  const dial = $('sunDial');
  let on = false;
  const apply = (e) => {
    const r = dial.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const bearing = (Math.atan2(dx, -dy) * 180) / Math.PI;
    const rr = Math.min(1, Math.hypot(dx, dy) / (r.width / 2 - 14));
    setSun(bearing, 90 * (1 - rr));
  };
  dial.addEventListener('pointerdown', (e) => { on = true; dial.setPointerCapture(e.pointerId); apply(e); });
  dial.addEventListener('pointermove', (e) => { if (on) apply(e); });
  dial.addEventListener('pointerup', () => { on = false; });
})();
// ---------- 캔버스 크기 ----------
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let sw = Math.round(innerWidth * dpr), sh = Math.round(innerHeight * dpr);
  const px = sw * sh;
  const cap = innerWidth <= 550 ? 220_000 : 700_000;
  if (px > cap) { const k = Math.sqrt(cap / px); sw = Math.round(sw * k); sh = Math.round(sh * k); }
  skyCanvas.width = sw; skyCanvas.height = sh;
}
addEventListener('resize', resize); resize();

// ---------- 현재 조건 → 씬 ----------
function rebuild() {
  const opts = sceneMode === 'target'
    ? { ...CASE.target, wind: 0.4 }
    : {
        cloud: cur.cloud, lighting: cur.lighting, seed: cur.seed,
        density: cur.density, bearing: cur.bearing, elevation: cur.elevation, wind: 0.4,
      };
  const next = scene({ ...opts, pass: activePass });
  if (sky) Object.assign(sky, next); else sky = next;
  queueProgress();
}

// ---------- 렌더 루프 ----------
let lastFrameKey = '', stillFrames = 0;
function loop(ms) {
  const t = ms / 1000;
  const dt = Math.min(0.05, t - (lastT || t));
  lastT = t;
  if (renderer && sky && !inCompare && !photoBusy && progressStage) {
    try {
      const liveCloud = sceneMode === 'target' ? CASE.target.cloud : cur.cloud;
      let cam = camFor(liveCloud);
      if (flight) {
        const ft = t - flight.t0;
        if (ft >= flight.dur) { endFlight(); }
        else {
          const v = pathView(flight.keys, flight.dur, ft, false);
          if (v) cam = v;
        }
      } else if (freefly) {
        updateFreefly(dt);
        cam = { position: freefly.pos, yaw: freefly.yaw, pitch: freefly.pitch, fov: freefly.fov };
      }
      if (flight || freefly) {
        lastFrameKey = '';
        renderer.draw({ ...sky, pass: 0 }, cam, t, { quality: 0, accumulate: false });
      } else {
        const frameKey = JSON.stringify([sky, cam, skyCanvas.width, skyCanvas.height]);
        if (lastFrameKey !== frameKey) { lastFrameKey = frameKey; stillFrames = 0; }
        if (stillFrames < (sky.pass >= 5 ? 1 : 3)) {
          renderer.draw(sky, cam, 10, { quality: 0, accumulate: stillFrames > 0 });
          stillFrames++;
        }
      }
    } catch (e) { console.error(e); }
  }
  requestAnimationFrame(loop);
}
let lastT = 0;

// ---------- 렌더러 생성 (환경 결함 우회: 첫 GL 컨텍스트가 빈 버퍼를 내는 경우 캔버스 교체 재시도) ----------
async function makeRenderer() {
  let cv = skyCanvas;
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await createCloudRenderer(cv);
    const s0 = scene({ cloud: 'cumulus', seed: 1 });
    r.draw(s0, camFor('cumulus'), 1, { quality: 0 });
    const gl = cv.getContext('webgl2');
    const buf = new Uint8Array(cv.width * cv.height * 4);
    gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    let nz = 0;
    for (let i = 0; i < buf.length; i += 4) { if (buf[i + 3] > 0) nz++; }
    if (nz > 0) { skyCanvas = cv; return r; }
    r.dispose();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const fresh = cv.cloneNode(false);
    fresh.width = cv.width; fresh.height = cv.height;
    cv.parentNode.replaceChild(fresh, cv);
    cv = skyCanvas = fresh;
  }
  throw Error('WebGL 준비에 실패했습니다');
}

// ---------- 목표 사진 렌더 ----------
// 검증된 빠른 경로: 작은 분리 캔버스 + 8프레임 동기 렌더 + 즉시 readPixels.
// (이 환경에서는 렌더 시퀀스가 길어지면 캡처 전에 GL 컨텍스트가 죽는 결함이 있다)
let targetOff = null, targetRenderer = null, photoBusy = false;
async function renderTarget(pass = 0) {
  if (photoBusy) return;
  photoBusy = true;
  const dbg = {};
  try {
    if (!targetOff) { targetOff = document.createElement('canvas'); targetOff.width = 960; targetOff.height = 620; }
    if (!targetRenderer) targetRenderer = await createCloudRenderer(targetOff);
    const tr = targetRenderer, off = targetOff;
    const tscene = scene({ ...CASE.target, wind: 0.4 });
    tscene.pass = pass;
    const cam = camForTarget();
    for (let i = 0; i < 8; i++) tr.draw(tscene, cam, 10, { accumulate: i > 0 });
    dbg.drawn = 8;
    dbg.pass = pass;
    const gl = off.getContext('webgl2');
    const W = off.width, Hh = off.height;
    const buf = new Uint8Array(W * Hh * 4);
    gl.readPixels(0, 0, W, Hh, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    let nz = 0;
    for (let i = 0; i < buf.length; i += 4) { if (buf[i + 3] > 0) nz++; }
    dbg.probeNonZero = nz;
    const photo = $('targetPhoto');
    const pctx = photo.getContext('2d');
    const img = pctx.createImageData(W, Hh);
    for (let y = 0; y < Hh; y++) {
      const src = (Hh - 1 - y) * W * 4;
      img.data.set(buf.subarray(src, src + W * 4), y * W * 4);
    }
    if (!nz) throw Error('의뢰 사진을 그리지 못했습니다');
    targetProfile = readProfile(tr);
    pctx.putImageData(img, 0, 0);
    targetDataURL = photo.toDataURL('image/png');
    dbg.urlLen = targetDataURL.length;
    $('thumbImg').src = targetDataURL;

  } catch (e) {
    dbg.error = String(e && e.message || e);
  }
  photoBusy = false;
  window.__CA.targetDbg = dbg;
  if (!$('title').classList.contains('hidden')) refreshDesk();
}

// ---------- 화면 전환 ----------
$('foldPanel').addEventListener('click', () => {
  const p = $('panel'), collapsed = p.dataset.collapsed !== 'true';
  p.dataset.collapsed = String(collapsed);
  $('foldPanel').setAttribute('aria-expanded', String(!collapsed));
  $('foldPanel').textContent = collapsed ? '설정 열기' : '접기';
});
const screens = ['title', 'case', 'panel', 'targetThumb', 'rail', 'compare', 'result', 'topbar', 'flightCap', 'freeCap'];
function show(ids) {
  for (const s of screens) $(s).classList.toggle('hidden', !ids.includes(s));
  $('viewDock').classList.toggle('hidden', !ids.includes('case') && !ids.includes('panel'));
  $('inspectToggle').classList.toggle('hidden', !ids.includes('case'));
  setInspect(false);
  document.body.classList.remove('cloud-only');
  $('uiVisibility').setAttribute('aria-pressed', 'false');
  $('uiVisibility').firstElementChild.textContent = 'UI 숨김';
  const nextStage = ids.includes('case') ? 'case' : (ids.includes('panel') || ids.includes('compare')) ? 'studio' :
    (ids.includes('result') || ids.includes('flightCap') || ids.includes('freeCap')) ? 'result' : null;
  if (nextStage) { progressStage = nextStage; saveProgress(); }
  $('viewLabel').textContent = ids.includes('case') ? '목표 시점' : '작업실 시점';
}

// ---------- 채점 ----------
function score() {
  const t = CASE.target;
  let pts = 0;
  const hints = [];
  // 구름 종류 30
  if (cur.cloud === t.cloud) pts += 30;
  else hints.push(`구름 종류가 다릅니다 — 단서를 다시 보세요`);
  // 씨앗 20 (정확히)
  if (cur.seed === t.seed) pts += 20;
  else hints.push(`씨앗이 다릅니다 — ${cur.seed < t.seed ? '더 큰 수' : '더 작은 수'}입니다`);
  // 조명 25
  if (cur.lighting === t.lighting) pts += 25;
  else hints.push(`빛의 색이 다릅니다 — 조명을 바꿔보세요`);
  // 밀도 15 (±0.1 만점, ±0.5에서 0)
  const dd = Math.abs(cur.density - t.density);
  if (dd <= 0.1) pts += 15;
  else {
    pts += Math.max(0, 15 * (1 - (dd - 0.1) / 0.4));
    hints.push(`밀도를 ${cur.density < t.density ? '높여' : '낮춰'}보세요`);
  }
  // 방위각 10 (±5° 만점, ±45°에서 0)
  let db = Math.abs(cur.bearing - t.bearing);
  db = Math.min(db, 360 - db);
  if (db <= 5) pts += 10;
  else {
    pts += Math.max(0, 10 * (1 - (db - 5) / 40));
    const dir = ((t.bearing - cur.bearing + 540) % 360) - 180;
    hints.push(`태양을 ${dir > 0 ? '시계 방향으로' : '반시계 방향으로'} 돌려보세요`);
  }
  return { pts: Math.round(pts * 10) / 10, hints };
}

// ---------- 엔진 단면 비교 ----------
function readProfile(r) {
  try { return r.profile()?.values?.slice() ?? null; }
  catch { return null; }
}
function drawProfile() {
  const panel = $('profilePanel');
  panel.classList.toggle('hidden', !targetProfile || !currentProfile);
  if (!targetProfile || !currentProfile) return;
  const c = $('profileChart'), x = c.getContext('2d');
  const channel = Number($('profileChannel').value);
  const h = c.height - 12, w = c.width - 12;
  x.clearRect(0, 0, c.width, c.height);
  x.strokeStyle = '#2c3847'; x.lineWidth = 1;
  for (const y of [6, h / 2 + 6, h + 6]) {
    x.beginPath(); x.moveTo(6, y); x.lineTo(w + 6, y); x.stroke();
  }
  for (const [arr, color] of [[targetProfile, '#e0e8f0'], [currentProfile, '#5ccdee']]) {
    x.strokeStyle = color; x.lineWidth = 2; x.beginPath();
    for (let i = 0; i < 256; i++) {
      const px = 6 + w * i / 255, py = 6 + h * (1 - arr[4 * i + channel] / 255);
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.stroke();
  }
}
$('profileChannel').addEventListener('change', drawProfile);

// ---------- 비교 모드 ----------
let comparison = null, compareBusy = false, compareLayout = 'wipe', diffOn = false;
const cmpW = 640, cmpH = 414;
function readComparisonFrame(r, canvas, opts, cam) {
  for (let i=0;i<3;i++) r.draw(scene(opts),cam,10,{quality:0,accumulate:i>0});
  const gl = canvas.getContext('webgl2');
  const raw = new Uint8Array(cmpW*cmpH*4);
  gl.readPixels(0,0,cmpW,cmpH,gl.RGBA,gl.UNSIGNED_BYTE,raw);
  if (gl.isContextLost() || !raw[3]) throw Error('비교 렌더를 읽지 못했습니다');
  const image = new ImageData(cmpW,cmpH), row = cmpW*4;
  for (let y=0;y<cmpH;y++) image.data.set(raw.subarray((cmpH-1-y)*row,(cmpH-y)*row),y*row);
  return {image,profile:readProfile(r)};
}
function heatOverlay(a,b) {
  const h = new ImageData(cmpW,cmpH);
  for (let i=0;i<a.data.length;i+=4) {
    const d=(Math.abs(a.data[i]-b.data[i])+Math.abs(a.data[i+1]-b.data[i+1])+Math.abs(a.data[i+2]-b.data[i+2]))/3;
    h.data[i]=252; h.data[i+1]=89; h.data[i+2]=120;
    h.data[i+3]=Math.min(180,Math.max(0,(d-21)*3));
  }
  return h;
}
function paintComparison() {
  if (!comparison) return;
  const sideBySide = compareLayout === 'pair';
  $('cmpWipe').classList.toggle('hidden',sideBySide);
  $('cmpPair').classList.toggle('hidden',!sideBySide);
  $('cmpLayout').textContent = sideBySide ? '겹쳐 보기' : '나란히 보기';
  $('cmpLayout').setAttribute('aria-pressed',String(sideBySide));
  $('cmpDiff').setAttribute('aria-pressed',String(diffOn));
  $('cmpDiff').classList.toggle('on',diffOn);
  const target = $(sideBySide?'pairTarget':'wipeTarget'), player = $(sideBySide?'pairCurrent':'wipeCurrent');
  for (const c of [target,player]) { c.width=cmpW;c.height=cmpH; }
  target.getContext('2d').putImageData(comparison.target.image,0,0);
  const p = player.getContext('2d'); p.putImageData(comparison.player.image,0,0);
  if (diffOn) p.drawImage(comparison.heat,0,0);
}
function setWipe(n) {
  n=Math.round(Math.min(100,Math.max(0,n)));
  $('wipeRange').value=n;
  $('wipeStage').style.setProperty('--split',n+'%');
}
$('wipeRange').addEventListener('input', e=>setWipe(Number(e.target.value)));
const wipeStage=$('wipeStage');
let wiping=null;
function moveWipe(e){const r=wipeStage.getBoundingClientRect();if(r.width)setWipe((e.clientX-r.left)/r.width*100);}
wipeStage.addEventListener('pointerdown',e=>{if(e.button!==0)return;wiping=e.pointerId;wipeStage.setPointerCapture(e.pointerId);moveWipe(e);});
wipeStage.addEventListener('pointermove',e=>{if(wiping===e.pointerId)moveWipe(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture']) wipeStage.addEventListener(event,()=>{wiping=null;});
$('cmpLayout').addEventListener('click',()=>{compareLayout=compareLayout==='pair'?'wipe':'pair';paintComparison();});
$('cmpDiff').addEventListener('click',()=>{diffOn=!diffOn;paintComparison();});
async function openCompare() {
  if (!targetRenderer || !targetOff || !targetDataURL || photoBusy || compareBusy) return;
  inCompare = compareBusy = true;
  comparison = null; compareLayout = 'wipe'; diffOn = false;
  for(const id of ['cmpActions','cmpPair','cmpWipe','profilePanel']) $(id).classList.add('hidden');
  $('cmpStatus').classList.remove('hidden');
  $('cmpStatus').textContent='같은 시점에서 사진을 맞추는 중';
  $('simNum').textContent='...'; $('hints').textContent=''; setWipe(50);
  show(['compare', 'topbar']);
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
  if (!inCompare) { compareBusy=false; return; }
  const off = targetOff, w0=off.width,h0=off.height;
  try {
    off.width=cmpW; off.height=cmpH;
    const cam=camForTarget();
    const target=readComparisonFrame(targetRenderer,off,{...CASE.target,pass:activePass,wind:.4},cam);
    const player=readComparisonFrame(targetRenderer,off,{...cur,pass:activePass,wind:.4},cam);
    const heat=document.createElement('canvas'); heat.width=cmpW; heat.height=cmpH;
    heat.getContext('2d').putImageData(heatOverlay(target.image,player.image),0,0);
    comparison={target,player,heat};
    targetProfile=target.profile; currentProfile=player.profile;
    paintComparison(); drawProfile();
    $('cmpStatus').classList.add('hidden'); $('cmpActions').classList.remove('hidden');
    const { pts,hints }=score(); compareLog.push(pts); saveProgress();
    $('simNum').textContent=pts.toFixed(1)+'%';
    $('hints').textContent=hints.length?hints.join(' · '):'채점 조건이 일치합니다. 준비되면 제출하세요.';
  } catch(err) {
    $('cmpStatus').textContent='비교 사진을 만들지 못했습니다. 작업실로 돌아가 다시 시도해 주세요.';
    console.error(err);
  } finally { off.width=w0;off.height=h0;compareBusy=false; }
}

// ---------- 사건 로드 ----------
function loadCase(i, extra = null) {
  progressStage = null;
  caseIdx = i;
  CASE = extra || CASES[i];
  flight = null;
  freefly = null;
  sceneMode = 'target';
  resetView();
  compareLog = [];
  selectInstrument('cloud');
  activePass = 0;
  Object.assign(cur, CASE.start);
  targetDataURL = targetProfile = currentProfile = null;
  const photo = $('targetPhoto');
  photo.getContext('2d').clearRect(0,0,photo.width,photo.height);
  $('thumbImg').removeAttribute('src');

  $('caseLabel').textContent = CASE.title;
  $('casePhotoCaption').textContent = CASE.caption || '의뢰 사진 1/1 · 촬영 시각 불명 · 필름 소실';
  $('extraCaseActions').classList.toggle('hidden', campaign !== 'extra');
  $('briefBody').innerHTML = CASE.brief.join('<br>');
  $('clueList').innerHTML = CASE.clues.map((c) => `<li>${c}</li>`).join('');
  // 구름 종류 선택 버튼 (8종 전부)
  seg.innerHTML = '';
  for (const id of Object.keys(clouds)) {
    const b = document.createElement('button');
    b.textContent = clouds[id].name;
    b.dataset.id = id;
    if (id === cur.cloud) b.classList.add('on');
    b.addEventListener('click', () => {
      seg.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      cur.cloud = id;
      rebuild();
    });
    seg.appendChild(b);
  }
  // 조명 프리셋 버튼 (7종)
  lightSeg.innerHTML = '';
  for (const id of Object.keys(lighting)) {
    const b = document.createElement('button');
    b.textContent = lighting[id].name;
    b.dataset.id = id;
    if (id === cur.lighting) b.classList.add('on');
    b.addEventListener('click', () => {
      lightSeg.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      cur.lighting = id;
      setSun(lighting[id].bearing, lighting[id].elevation); // 프리셋의 태양 위치를 시작점으로
    });
    lightSeg.appendChild(b);
  }
  setSun(lighting[cur.lighting].bearing, lighting[cur.lighting].elevation);
  $('seed').value = cur.seed; $('seedVal').textContent = cur.seed;
  $('density').value = cur.density; $('densityVal').textContent = cur.density.toFixed(2);
  // 패스 칩 초기화
  document.querySelectorAll('#rail .chip').forEach((c2, idx2) => c2.classList.toggle('on', idx2 === 0));
  if (sky) { sky.pass = 0; rebuild(); }
}

// ---------- 이벤트 ----------
let rendererPending;
function ensureRenderer() {
  if (renderer) return Promise.resolve(renderer);
  if (!rendererPending) rendererPending = makeRenderer().then(r => renderer = r).finally(() => { rendererPending = null; });
  return rendererPending;
}
function restoreProgress(s) {
  if (campaign === 'extra') loadCase(0, extraFrom(s.entry));
  else loadCase(CASES.findIndex(c => c.id === s.caseId));
  if (Object.hasOwn(clouds, s.cur.cloud)) cur.cloud = s.cur.cloud;
  if (Object.hasOwn(lighting, s.cur.lighting)) cur.lighting = s.cur.lighting;
  if (Number.isInteger(s.cur.seed) && s.cur.seed >= 1 && s.cur.seed <= 9) cur.seed = s.cur.seed;
  if (Number.isFinite(s.cur.density) && s.cur.density >= 0.6 && s.cur.density <= 1.6) cur.density = s.cur.density;
  setSun(Number.isFinite(s.cur.bearing) ? s.cur.bearing : lighting[cur.lighting].bearing,
    Number.isFinite(s.cur.elevation) ? s.cur.elevation : lighting[cur.lighting].elevation);
  for (const [node, value] of [[seg,cur.cloud],[lightSeg,cur.lighting]]) {
    node.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.id === value));
  }
  $('seed').value = cur.seed; $('seedVal').textContent = cur.seed;
  $('density').value = cur.density; $('densityVal').textContent = cur.density.toFixed(2);
  activePass = Number.isInteger(s.activePass) && s.activePass >= 0 && s.activePass <= 6 ? s.activePass : 0;
  document.querySelectorAll('#rail [data-pass]').forEach(c => c.classList.toggle('on', Number(c.dataset.pass) === activePass));
  compareLog = Array.isArray(s.compareLog) ? s.compareLog.filter(v => Number.isFinite(v) && v >= 0 && v <= 100) : [];
  lastPts = Number.isFinite(s.result?.pts) ? s.result.pts : 0;
  lastPassed = Boolean(s.result?.passed) && lastPts >= PASS_SCORE;
  lastHints = Array.isArray(s.result?.hints) ? s.result.hints.filter(v => typeof v === 'string') : [];
}
let entryBusy = false;
function refreshDesk() {
  const story = readProgress('story'), extra = readProgress('extra');
  $('startBtn').textContent = story ? '기본 사건 이어하기' : '기본 사건 열기';
  const busy = entryBusy || photoBusy;
  $('startBtn').disabled = busy;
  $('extraBtn').disabled = busy;
  $('extraResume').disabled = busy || !extra;
  $('extraDeskNote').textContent = extra ? `저장된 의뢰 ${extra.caseId.slice(-4)} · 새로 받거나 이어서 감정하세요.` : '저장된 의뢰가 없습니다. 새 사진을 받아 시작하세요.';
}
function openDesk() {
  saveProgress(); progressStage = null;
  inCompare = false;
  flight = freefly = null; flyKeys.clear();
  refreshDesk(); show(['title']);
}
async function openCampaign(mode, fresh = false) {
  if (entryBusy || photoBusy) return;
  entryBusy = true;
  $('rerollBtn').disabled = true;
  saveProgress(); progressStage = null;
  campaign = mode;
  const saved = readProgress(mode);
  inCompare = false;
  if (saved && !fresh) restoreProgress(saved);
  else if (mode === 'extra') loadCase(0, makeExtra(saved?.entry));
  else loadCase(0);
  const stage = fresh ? null : saved?.stage;
  sceneMode = stage && stage !== 'case' ? 'player' : 'target';
  rebuild();
  if (stage === 'result') showResult();
  else if (sceneMode === 'player') show(['panel', 'targetThumb', 'rail', 'topbar']);
  else show(['case', 'topbar']);
  try {
    if (!targetDataURL) await renderTarget(activePass);
    await ensureRenderer();
  } catch (err) { console.error(err); }
  finally {
    entryBusy = false; $('rerollBtn').disabled = false;
    if (!$('title').classList.contains('hidden')) refreshDesk();
  }
}
$('startBtn').addEventListener('click', () => openCampaign('story'));
$('extraBtn').addEventListener('click', () => {
  if (entryBusy || photoBusy) return;
  if (readProgress('extra')) askReroll('새 의뢰를 받을까요?', '새 의뢰 받기');
  else openCampaign('extra', true);
});
$('extraResume').addEventListener('click', () => {
  if (readProgress('extra')) openCampaign('extra');
});
$('deskBtn').addEventListener('click', openDesk);
$('resultDesk').addEventListener('click', openDesk);
function askReroll(title, label) {
  $('rerollTitle').textContent = title;
  $('rerollConfirm').textContent = label;
  $('rerollDialog').returnValue = '';
  $('rerollDialog').showModal();
}
$('rerollBtn').addEventListener('click', () => {
  if (entryBusy || photoBusy || campaign !== 'extra') return;
  askReroll('새 사진으로 갱신할까요?', '갱신');
});
$('rerollDialog').addEventListener('close', () => {
  if ($('rerollDialog').returnValue === 'refresh') openCampaign('extra', true);
});

$('appraiseBtn').addEventListener('click', async () => {
  sceneMode = 'player';
  rebuild();
  show(['panel', 'targetThumb', 'rail', 'topbar']);
  if (!renderer && !photoBusy) await ensureRenderer().catch(console.error);
});

$('targetThumb').addEventListener('click', () => {
  sceneMode = 'target';
  rebuild();
  show(['case', 'topbar']);
});

document.querySelectorAll('#rail .chip').forEach((chipEl) => {
  chipEl.addEventListener('click', () => {
    document.querySelectorAll('#rail .chip').forEach((c2) => c2.classList.remove('on'));
    chipEl.classList.add('on');
    const p = Number(chipEl.dataset.pass) || 0;
    activePass = p;
    saveProgress();
    if (sky) sky.pass = p;
    renderTarget(p); // 목표 사진도 같은 패스로
  });
});

function setInspect(on) {
  $('case').classList.toggle('inspecting', on);
  $('inspectToggle').setAttribute('aria-pressed', String(on));
  $('inspectToggle').textContent = on ? '의뢰서로 돌아가기' : '목표 크게 보기';
}
$('inspectToggle').addEventListener('click', () => setInspect(!$('case').classList.contains('inspecting')));
document.querySelectorAll('#viewDock [data-view]').forEach((b) => {
  b.addEventListener('click', () => {
    const a = b.dataset.view;
    if (a === 'in') view.dist = Math.max(0.25, view.dist * 0.8);
    if (a === 'out') view.dist = Math.min(3, view.dist / 0.8);
    if (a === 'left') view.yaw -= Math.PI / 12 * HORIZONTAL_TURN;
    if (a === 'right') view.yaw += Math.PI / 12 * HORIZONTAL_TURN;
    if (sceneMode === 'target' && a !== 'reset') setInspect(true);
    if (a === 'pan') {
      panMode = !panMode;
      b.setAttribute('aria-pressed', String(panMode));
      b.classList.toggle('on', panMode);
    }
    if (a === 'reset') resetView();
  });
});

function selectInstrument(tool) {
  document.querySelectorAll('#instrumentTabs [data-tool]').forEach((b) => {
    const selected = b.dataset.tool === tool;
    b.classList.toggle('on', selected);
    b.setAttribute('aria-pressed', String(selected));
    $('tool-' + b.dataset.tool).classList.toggle('hidden', !selected);
  });
  if (tool === 'sun') setSun(cur.bearing, cur.elevation);
}
document.querySelectorAll('#instrumentTabs [data-tool]').forEach(b => b.addEventListener('click', () => selectInstrument(b.dataset.tool)));

// 구름 종류/조명 선택 (사건별로 loadCase가 재구성)
const seg = $('cloudSeg');
const lightSeg = $('lightSeg');
loadCase(0);

$('seed').addEventListener('input', (e) => { cur.seed = Number(e.target.value); $('seedVal').textContent = cur.seed; rebuild(); });
$('density').addEventListener('input', (e) => { cur.density = Number(e.target.value); $('densityVal').textContent = cur.density.toFixed(2); rebuild(); });

$('compareBtn').addEventListener('click', openCompare);
$('backBtn').addEventListener('click', () => { inCompare = false; show(['panel', 'targetThumb', 'rail', 'topbar']); });

// ---------- 등급 (벌이 아니라 자랑거리) ----------
function gradeFor(pts, compares) {
  if (pts >= 100 && compares <= 2) return 'S';
  if (pts >= 97 && compares <= 5) return 'A';
  return 'B';
}
const GRADE_RANK = { S: 3, A: 2, B: 1 };
function bestGrade(caseId) {
  try { return localStorage.getItem('ca-best-' + caseId) || null; } catch (e) { return null; }
}
function saveBest(caseId, g) {
  try {
    const prev = bestGrade(caseId);
    if (!prev || GRADE_RANK[g] > GRADE_RANK[prev]) localStorage.setItem('ca-best-' + caseId, g);
  } catch (e) { /* 저장 불가 환경 무시 */ }
}
function drawTraj(finalPts) {
  const c = $('trajChart');
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  ctx.clearRect(0, 0, W, H);
  const data = [...compareLog, finalPts];
  if (data.length < 1) return;
  const padL = 34, padB = 24, padT = 10;
  const x0 = padL, x1 = W - 12, y0 = padT, y1 = H - padB;
  // 합격선 90
  const y90 = y1 - (90 / 100) * (y1 - y0);
  ctx.strokeStyle = '#2c3847'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y90); ctx.lineTo(x1, y90); ctx.stroke();
  ctx.fillStyle = '#8a98a6'; ctx.font = '11px Pretendard Variable, sans-serif';
  ctx.fillText('합격선 90', x0 - 2, y90 - 4);
  // 궤적
  const n = data.length;
  const px = (i) => (n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1));
  const py = (v) => y1 - (Math.min(100, v) / 100) * (y1 - y0);
  ctx.strokeStyle = '#5ccdee'; ctx.lineWidth = 2;
  ctx.beginPath();
  data.forEach((v, i) => { if (i === 0) ctx.moveTo(px(i), py(v)); else ctx.lineTo(px(i), py(v)); });
  if (n > 1) ctx.stroke();
  data.forEach((v, i) => {
    const last = i === n - 1;
    ctx.fillStyle = last ? '#e8b04b' : '#5ccdee';
    ctx.beginPath(); ctx.arc(px(i), py(v), last ? 5 : 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a98a6';
    ctx.fillText(i === n - 1 ? '제출' : '비교' + (i + 1), px(i) - 12, y1 + 16);
  });
}

let lastPassed = false, lastPts = 0, lastHints = [];
function showResult() {
  const chart = $('trajChart'), badge = $('gradeBadge'), best = $('bestNote');
  if (lastPassed) {
    const isLast = caseIdx >= CASES.length - 1;
    const g = gradeFor(lastPts, compareLog.length);
    saveBest(CASE.id, g);
    const bestG = bestGrade(CASE.id);
    $('resultTitle').textContent = campaign === 'story' && isLast ? '기본 사건 12건 완료' : '감정 완료';
    $('resultBody').textContent = `유사도 ${lastPts.toFixed(1)}% — 사진 속 구름과 일치함을 증명했습니다. ${CASE.title} 종결.`;
    $('resultDesk').classList.toggle('hidden', campaign === 'story' && isLast);
    $('resultBtn').textContent = campaign === 'extra' ? '또 다른 의뢰 받기' : isLast ? '나가기' : '다음 사건';
    badge.textContent = g;
    badge.classList.remove('hidden');
    chart.classList.remove('hidden');
    drawTraj(lastPts);
    best.textContent = `비교 ${compareLog.length}회 · 이 사건 최고 등급: ${bestG}`;
  } else {
    $('resultTitle').textContent = '감정 보류';
    $('resultBody').textContent = `유사도 ${lastPts.toFixed(1)}% — 합격선 ${PASS_SCORE}%에 미달합니다. ${lastHints[0] || ''}`;
    $('resultDesk').classList.remove('hidden');
    $('resultBtn').textContent = '계속 조정';
    badge.classList.add('hidden');
    chart.classList.add('hidden');
    best.textContent = '';
  }
  $('flyBtn').style.display = lastPassed ? '' : 'none';
  show(['result', 'topbar']);
}
$('submitBtn').addEventListener('click', () => {
  const { pts, hints } = score();
  lastPassed = pts >= PASS_SCORE;
  lastPts = pts;
  lastHints = hints;
  if (lastPassed && renderer) startFlight(); // 합격이면 완주 비행 후 결과 화면
  else showResult();
});
$('skipFlight').addEventListener('click', endFlight);
$('flyBtn').addEventListener('click', startFreefly);
$('flyExit').addEventListener('click', endFreefly);
$('resultBtn').addEventListener('click', async () => {
  if (lastPassed && campaign === 'extra') { await openCampaign('extra', true); return; }
  if (lastPassed && caseIdx >= CASES.length - 1) { openDesk(); return; }
  if (lastPassed && caseIdx < CASES.length - 1) {
    loadCase(caseIdx + 1);
    show(['case', 'topbar']);
    sceneMode = 'target';
    rebuild();
    await renderTarget();
    return;
  }
  show(['panel', 'targetThumb', 'rail', 'topbar']);
});

// 디버그/검증 핸들
refreshDesk();
window.__CA = { cur, score, CASES, getSky: () => sky, renderTarget, loadCase, getCaseIdx: () => caseIdx };

requestAnimationFrame(loop);
