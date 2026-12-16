// 구름 감정사 — cloud-lab-ko 엔진 기반 역설계 추리 퍼즐
import { createCloudRenderer, scene, orbit, clouds } from './engine/index.mjs';

const $ = (id) => document.getElementById(id);
let skyCanvas = $('sky');

// ---------- 사건 데이터 ----------
const CASE = {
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
    '뭉게뭉게 — 적운 계열로 보임 (세 종 중 하나)',
    '씨앗은 한 자리 수, 소문난 행운의 수',
    '평소보다 조금 꽉 찬 구름 — 밀도 약간 높음',
    '해는 남서쪽에서 비췄다 (방위각 200~240°)',
  ],
  cloudChoices: ['cumulus', 'cumulonimbus', 'cirrus'],
};
const PASS_SCORE = 90;

// ---------- 상태 ----------
const cur = { cloud: 'cumulonimbus', seed: 1, density: 1.0, bearing: 56 };
let renderer = null, targetRenderer = null;
let sky = null;
let targetDataURL = null;
let inCompare = false;

// ---------- 카메라: 구름 종류별 프리셋 프레임 (목표/현재 동일 규칙) ----------
function camFor(cloudId) {
  const c = clouds[cloudId];
  return orbit(c.focus, c.distance, 0, c.pitch, c.fov);
}

// ---------- 캔버스 크기 ----------
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let sw = Math.round(innerWidth * dpr), sh = Math.round(innerHeight * dpr);
  const px = sw * sh;
  if (px > 1_000_000) { const k = Math.sqrt(1_000_000 / px); sw = Math.round(sw * k); sh = Math.round(sh * k); }
  skyCanvas.width = sw; skyCanvas.height = sh;
}
addEventListener('resize', resize); resize();

// ---------- 현재 조건 → 씬 ----------
function rebuild() {
  const next = scene({ cloud: cur.cloud, lighting: 'gold', seed: cur.seed, density: cur.density, bearing: cur.bearing, wind: 0.4 });
  if (sky) Object.assign(sky, next); else sky = next;
}

// ---------- 렌더 루프 ----------
let last = 0;
function loop(ms) {
  const t = ms / 1000;
  if (renderer && sky && !inCompare) {
    try { renderer.draw(sky, camFor(cur.cloud), t); } catch (e) { console.error(e); }
  }
  requestAnimationFrame(loop);
}

// ---------- 렌더러 생성 (환경 결함 우회: 첫 GL 컨텍스트가 빈 버퍼를 내는 경우 캔버스 교체 재시도) ----------
async function makeRenderer() {
  let cv = skyCanvas;
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await createCloudRenderer(cv);
    const s0 = scene({ cloud: 'cumulus', seed: 1 });
    for (let i = 0; i < 4; i++) r.draw(s0, camFor('cumulus'), 1);
    const gl = cv.getContext('webgl2');
    const buf = new Uint8Array(cv.width * cv.height * 4);
    gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    let nz = 0;
    for (let i = 0; i < buf.length; i += 4) { if (buf[i + 3] > 0) nz++; }
    if (nz > 0) { skyCanvas = cv; return r; }
    const fresh = cv.cloneNode(false);
    fresh.width = cv.width; fresh.height = cv.height;
    cv.parentNode.replaceChild(fresh, cv);
    cv = fresh;
  }
  throw Error('WebGL 준비에 실패했습니다');
}

// ---------- 목표 사진 렌더 ----------
async function renderTarget() {
  const dbg = {};
  try {
    renderer = await makeRenderer();
    const tscene = scene({ ...CASE.target, wind: 0.4 });
    const cam = camFor(CASE.target.cloud);
    for (let i = 0; i < 32; i++) renderer.draw(tscene, cam, 10);
    dbg.drawn = 32;
    const gl = skyCanvas.getContext('webgl2');
    const W = skyCanvas.width, Hh = skyCanvas.height;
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
    // targetPhoto 비율에 맞게 임시 캔버스를 거쳐 그린다
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = Hh;
    tmp.getContext('2d').putImageData(img, 0, 0);
    pctx.fillStyle = '#000'; pctx.fillRect(0, 0, photo.width, photo.height);
    pctx.drawImage(tmp, 0, 0, photo.width, photo.height);
    targetDataURL = photo.toDataURL('image/png');
    dbg.urlLen = targetDataURL.length;
    $('thumbImg').src = targetDataURL;
    $('cmpTarget').src = targetDataURL;
    rebuild();
  } catch (e) {
    dbg.error = String(e && e.message || e);
  }
  window.__CA.targetDbg = dbg;
}

// ---------- 화면 전환 ----------
const screens = ['title', 'case', 'panel', 'targetThumb', 'rail', 'compare', 'result', 'topbar'];
function show(ids) {
  for (const s of screens) $(s).classList.toggle('hidden', !ids.includes(s));
}

// ---------- 채점 ----------
function score() {
  const t = CASE.target;
  let pts = 0;
  const hints = [];
  // 구름 종류 40
  if (cur.cloud === t.cloud) pts += 40;
  else hints.push(`구름 종류가 다릅니다 — 단서를 다시 보세요`);
  // 씨앗 25 (정확히)
  if (cur.seed === t.seed) pts += 25;
  else hints.push(`씨앗이 다릅니다 — ${cur.seed < t.seed ? '더 큰 수' : '더 작은 수'}입니다`);
  // 밀도 20 (±0.1 만점, ±0.5에서 0)
  const dd = Math.abs(cur.density - t.density);
  if (dd <= 0.1) pts += 20;
  else {
    pts += Math.max(0, 20 * (1 - (dd - 0.1) / 0.4));
    hints.push(`밀도를 ${cur.density < t.density ? '높여' : '낮춰'}보세요`);
  }
  // 방위각 15 (±5° 만점, ±45°에서 0)
  let db = Math.abs(cur.bearing - t.bearing);
  db = Math.min(db, 360 - db);
  if (db <= 5) pts += 15;
  else {
    pts += Math.max(0, 15 * (1 - (db - 5) / 40));
    const dir = ((t.bearing - cur.bearing + 540) % 360) - 180;
    hints.push(`태양을 ${dir > 0 ? '시계 방향으로' : '반시계 방향으로'} 돌려보세요`);
  }
  return { pts: Math.round(pts * 10) / 10, hints };
}

// ---------- 비교 모드 ----------
function openCompare() {
  inCompare = true;
  // 같은 태스크에서 한 프레임 그리고 즉시 readPixels로 캡처해야 버퍼가 유효하다
  renderer.draw(sky, camFor(cur.cloud), performance.now() / 1000);
  const gl2 = skyCanvas.getContext('webgl2');
  const SW = skyCanvas.width, SH = skyCanvas.height;
  const sbuf = new Uint8Array(SW * SH * 4);
  gl2.readPixels(0, 0, SW, SH, gl2.RGBA, gl2.UNSIGNED_BYTE, sbuf);
  const snap = document.createElement('canvas');
  snap.width = SW; snap.height = SH;
  const sctx = snap.getContext('2d');
  const sim = sctx.createImageData(SW, SH);
  for (let y = 0; y < SH; y++) {
    const src = (SH - 1 - y) * SW * 4;
    sim.data.set(sbuf.subarray(src, src + SW * 4), y * SW * 4);
  }
  sctx.putImageData(sim, 0, 0);
  const c = $('cmpCanvas');
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(snap, 0, 0, c.width, c.height);
  const tw = 160, th = 104;
  const a = document.createElement('canvas'); a.width = tw; a.height = th;
  const b = document.createElement('canvas'); b.width = tw; b.height = th;
  const actx = a.getContext('2d'), bctx = b.getContext('2d');
  actx.drawImage(snap, 0, 0, tw, th);
  const timg = new Image();
  timg.onload = () => {
    bctx.drawImage(timg, 0, 0, tw, th);
    const da = actx.getImageData(0, 0, tw, th).data;
    const db = bctx.getImageData(0, 0, tw, th).data;
    const heat = document.createElement('canvas'); heat.width = tw; heat.height = th;
    const hctx = heat.getContext('2d');
    const him = hctx.createImageData(tw, th);
    for (let i = 0; i < tw * th; i++) {
      const d0 = (Math.abs(da[i * 4] - db[i * 4]) + Math.abs(da[i * 4 + 1] - db[i * 4 + 1]) + Math.abs(da[i * 4 + 2] - db[i * 4 + 2])) / 3;
      const v = d0 > 26 ? Math.min(255, (d0 - 26) * 4) : 0;
      him.data[i * 4] = 255; him.data[i * 4 + 1] = 74; him.data[i * 4 + 2] = 90; him.data[i * 4 + 3] = v * 0.72;
    }
    hctx.putImageData(him, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(heat, 0, 0, c.width, c.height);
    ctx.restore();
  };
  timg.src = targetDataURL;
  const { pts, hints } = score();
  $('simNum').textContent = pts.toFixed(1);
  $('hints').textContent = hints.length ? hints.join(' · ') : '모든 조건이 일치합니다 — 제출하세요';
  show(['compare', 'topbar']);
}

// ---------- 이벤트 ----------
$('startBtn').addEventListener('click', async () => {
  show(['case', 'topbar']);
  $('briefBody').innerHTML = CASE.brief.join('<br>');
  $('clueList').innerHTML = CASE.clues.map((c) => `<li>${c}</li>`).join('');
  $('caseLabel').textContent = CASE.title;
  if (!targetDataURL) await renderTarget();
});

$('appraiseBtn').addEventListener('click', async () => {
  show(['panel', 'targetThumb', 'rail', 'topbar']);
  rebuild();
});

$('targetThumb').addEventListener('click', () => {
  // 사진 크게 보기 = 의뢰 화면 재방문
  show(['case', 'topbar']);
});

document.querySelectorAll('#rail .chip').forEach((chipEl) => {
  chipEl.addEventListener('click', () => {
    document.querySelectorAll('#rail .chip').forEach((c2) => c2.classList.remove('on'));
    chipEl.classList.add('on');
    if (sky) sky.pass = Number(chipEl.dataset.pass) || 0;
  });
});

// 구름 종류 선택
const seg = $('cloudSeg');
for (const id of CASE.cloudChoices) {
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

$('seed').addEventListener('input', (e) => { cur.seed = Number(e.target.value); $('seedVal').textContent = cur.seed; rebuild(); });
$('density').addEventListener('input', (e) => { cur.density = Number(e.target.value); $('densityVal').textContent = cur.density.toFixed(2); rebuild(); });
$('bearing').addEventListener('input', (e) => { cur.bearing = Number(e.target.value); $('bearingVal').textContent = cur.bearing + '°'; rebuild(); });

$('compareBtn').addEventListener('click', openCompare);
$('backBtn').addEventListener('click', () => { inCompare = false; show(['panel', 'targetThumb', 'rail', 'topbar']); });

$('submitBtn').addEventListener('click', () => {
  const { pts, hints } = score();
  if (pts >= PASS_SCORE) {
    $('resultTitle').textContent = '감정 완료';
    $('resultBody').textContent = `유사도 ${pts.toFixed(1)}% — 사진 속 구름과 일치함을 증명했습니다. 사건 #01 종결.`;
  } else {
    $('resultTitle').textContent = '감정 보류';
    $('resultBody').textContent = `유사도 ${pts.toFixed(1)}% — 합격선 ${PASS_SCORE}%에 미달합니다. ${hints[0] || ''}`;
  }
  show(['result', 'topbar']);
});
$('resultBtn').addEventListener('click', () => {
  show(['panel', 'targetThumb', 'rail', 'topbar']);
});

// 디버그/검증 핸들
window.__CA = { cur, score, CASE, getSky: () => sky, getTargetRenderer: () => targetRenderer, renderTarget };

requestAnimationFrame(loop);
