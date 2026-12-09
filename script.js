/* =========================================================
   나만의 별자리 생성기
   - 이름 + 생년월일 → 해시(시드) → 난수 생성기 → 별자리 생성
   - 같은 이름·생년월일이면 항상 같은 별자리가 나옵니다.
   ========================================================= */

/* ---------- 1. 생성에 쓰이는 재료(데이터) ---------- */
const ADJECTIVES = [
  "잠꾸러기", "춤추는", "길 잃은", "용감한", "수줍은", "노래하는",
  "반짝이는", "배고픈", "꿈꾸는", "느긋한", "비밀스러운", "웃음 많은",
  "장난꾸러기", "따뜻한", "졸린", "호기심 많은", "날아오르는", "다정한"
];
const NOUNS = [
  "고양이", "고래", "여우", "토끼", "펭귄", "부엉이", "해파리", "다람쥐",
  "곰", "사슴", "거북이", "종이배", "우산", "찻잔", "기타", "등대",
  "열기구", "선인장", "붕어빵", "만두", "강아지", "오리", "별똥별", "피아노"
];
const KEYWORDS = ["용기", "휴식", "새로운 시작", "우정", "집중", "행운", "여유", "도전", "회복", "설렘", "성장", "감사"];
const COLORS = [
  ["라벤더", "#b8a4ff"], ["민트", "#7fffd4"], ["코랄", "#ff8f7e"],
  ["레몬", "#fff17a"], ["하늘색", "#8fd3ff"], ["복숭아", "#ffb38a"],
  ["로즈", "#ff8fb8"], ["골드", "#ffd977"]
];
const STORIES = [
  "아주 먼 옛날, 밤하늘을 너무 좋아하던 {N} 그대로 별이 되었다고 전해집니다.",
  "겨울밤 북쪽 하늘에서 가장 늦게 떠오르는 별자리로, {N} 길 잃은 여행자를 집으로 안내한다고 해요.",
  "이 별자리를 처음 발견한 천문학자는 너무 귀여워서 한참을 웃었다고 합니다. {N} 지금도 그 웃음을 기억하고 있대요.",
  "보름달이 뜨는 날이면 {N} 조금 더 밝게 빛나며 소원을 하나 들어준다는 이야기가 있어요.",
  "옛날 어부들은 {N} 보이는 밤에 배를 띄우면 물고기가 가득 잡힌다고 믿었답니다."
];
const MESSAGES = [
  "미뤄둔 일 하나를 끝내기 좋은 날이에요.",
  "생각지 못한 곳에서 반가운 소식이 올 거예요.",
  "오늘은 나에게 조금 더 너그러워져도 괜찮아요.",
  "평소와 다른 길로 걸어가 보세요. 작은 발견이 기다려요.",
  "좋아하는 노래 한 곡이 하루를 바꿔줄 거예요.",
  "먼저 건넨 인사 한마디가 큰 행운이 되어 돌아와요.",
  "따뜻한 음료 한 잔과 함께 잠깐 쉬어가세요.",
  "오늘 떠오른 아이디어는 꼭 메모해 두세요!",
  "조금 느려도 괜찮아요. 방향이 맞으면 충분해요.",
  "오늘 밤엔 하늘을 한 번 올려다보세요."
];
// 탄생 별자리: [이름, 끝나는 월, 끝나는 일]
const ZODIAC = [
  ["염소자리", 1, 19], ["물병자리", 2, 18], ["물고기자리", 3, 20], ["양자리", 4, 19],
  ["황소자리", 5, 20], ["쌍둥이자리", 6, 21], ["게자리", 7, 22], ["사자자리", 8, 22],
  ["처녀자리", 9, 22], ["천칭자리", 10, 23], ["전갈자리", 11, 22], ["사수자리", 12, 21],
  ["염소자리", 12, 31]
];
// 월별 탄생석 (1월~12월)
const BIRTHSTONES = ["가넷", "자수정", "아쿠아마린", "다이아몬드", "에메랄드", "진주",
  "루비", "페리도트", "사파이어", "오팔", "토파즈", "터키석"];
const SAMPLE_NAMES = ["김민지", "이하늘", "박도윤", "최서연", "정지호", "강유나", "윤시우", "한별", "오지민", "송다은"];

/* ---------- 2. 시드 기반 난수 ---------- */
// 문자열을 32비트 숫자로 바꾸는 해시 함수
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// 같은 시드면 항상 같은 순서의 난수를 내는 생성기 (mulberry32)
function createRandom(seed) {
  let a = seed;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];

// 한국어 조사 처리: 받침이 있으면 '이', 없으면 '가'
function withJosa(word, withBatchim, withoutBatchim) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return word + (hasBatchim ? withBatchim : withoutBatchim);
}

/* ---------- 3. 생년월일 다루기 ---------- */
// "2003-05-14" 형태의 문자열을 { y, m, d } 로 바꾸기 (잘못된 날짜면 null)
function parseBirth(str) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || "");
  if (!match) return null;
  const [y, m, d] = match.slice(1).map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getMonth() !== m - 1 || date > new Date() || y < 1900) return null;
  return { y, m, d };
}

function getZodiac(m, d) {
  for (const [name, endMonth, endDay] of ZODIAC) {
    if (m < endMonth || (m === endMonth && d <= endDay)) return name;
  }
}

/* ---------- 4. 별자리 데이터 만들기 ---------- */
function makeConstellation(name, birthStr) {
  const birth = parseBirth(birthStr);
  // 이름 + 생년월일을 합쳐서 시드를 만듦 → 둘 중 하나만 달라도 다른 별자리
  const rand = createRandom(hashString(name.trim() + "|" + birthStr));

  const adj = pick(rand, ADJECTIVES);
  const noun = pick(rand, NOUNS);
  const [colorName, colorHex] = pick(rand, COLORS);

  // 별 위치 만들기 (캔버스 기준 0~1 비율 좌표, 서로 너무 가깝지 않게)
  const count = 5 + Math.floor(rand() * 5); // 5~9개
  const stars = [];
  let tries = 0;
  while (stars.length < count && tries < 500) {
    tries++;
    const p = { x: 0.15 + rand() * 0.7, y: 0.15 + rand() * 0.6, size: 2.5 + rand() * 3 };
    const tooClose = stars.some(s => Math.hypot(s.x - p.x, s.y - p.y) < 0.12);
    if (!tooClose) stars.push(p);
  }

  // 최소 신장 트리(Prim 알고리즘)로 별 잇기
  const edges = [];
  const connected = [0];
  while (connected.length < stars.length) {
    let best = null;
    for (const i of connected) {
      for (let j = 0; j < stars.length; j++) {
        if (connected.includes(j)) continue;
        const d = Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y);
        if (!best || d < best.d) best = { a: i, b: j, d };
      }
    }
    edges.push([best.a, best.b]);
    connected.push(best.b);
  }
  // 가끔 고리 모양을 만들기 위해 선 하나 추가
  if (stars.length > 4 && rand() < 0.5) {
    const a = Math.floor(rand() * stars.length);
    const b = (a + 2 + Math.floor(rand() * (stars.length - 3))) % stars.length;
    const exists = edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    if (!exists && a !== b) edges.push([a, b]);
  }

  const story = pick(rand, STORIES).replace("{N}", withJosa(`${adj} ${noun}`, "이", "가"));

  // 오늘의 한마디는 이름 + 오늘 날짜로 정해서 매일 바뀌게
  const today = new Date();
  const dateKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  const dailyRand = createRandom(hashString(name.trim() + birthStr + dateKey));

  return {
    owner: name.trim(),
    birthStr,
    birthText: `${birth.y}년 ${birth.m}월 ${birth.d}일생`,
    zodiac: getZodiac(birth.m, birth.d),
    birthstone: BIRTHSTONES[birth.m - 1],
    title: `${adj} ${noun}자리`,
    story,
    stars,
    edges,
    keyword: pick(rand, KEYWORDS),
    colorName,
    colorHex,
    luckyNumber: 1 + Math.floor(rand() * 99),
    todayMsg: pick(dailyRand, MESSAGES),
    todayLabel: `${today.getMonth() + 1}월 ${today.getDate()}일`
  };
}

/* ---------- 5. 캔버스 그리기 ---------- */
const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const W = 800, H = 600;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.scale(dpr, dpr);

// 배경의 작은 별들 (매번 새로 랜덤)
const bgStars = Array.from({ length: 220 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  r: Math.random() * 1.3 + 0.2,
  speed: Math.random() * 2 + 0.5,
  phase: Math.random() * Math.PI * 2
}));

let current = null;   // 지금 보여주는 별자리
let startTime = 0;    // 애니메이션 시작 시각
const EDGE_TIME = 380; // 선 하나 그리는 데 걸리는 시간(ms)

function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0d1233");
  g.addColorStop(1, "#04060f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 은하수 느낌의 흐릿한 빛
  const glow = ctx.createRadialGradient(W * 0.7, H * 0.3, 0, W * 0.7, H * 0.3, W * 0.6);
  glow.addColorStop(0, "rgba(120, 100, 220, 0.18)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  for (const s of bgStars) {
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 1000 * s.speed + s.phase));
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawConstellation(t) {
  if (!current) return;
  const elapsed = t - startTime;
  const pts = current.stars.map(s => ({ x: s.x * W, y: s.y * H, size: s.size }));

  // 선: 하나씩 순서대로 그려지는 애니메이션
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = hexToRgba(current.colorHex, 0.7);
  ctx.shadowColor = current.colorHex;
  ctx.shadowBlur = 8;
  current.edges.forEach(([a, b], i) => {
    const progress = Math.min(Math.max((elapsed - 300 - i * EDGE_TIME) / EDGE_TIME, 0), 1);
    if (progress <= 0) return;
    const p1 = pts[a], p2 = pts[b];
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p1.x + (p2.x - p1.x) * progress, p1.y + (p2.y - p1.y) * progress);
    ctx.stroke();
  });

  // 별: 반짝이는 원 + 십자 빛
  pts.forEach((p, i) => {
    const appear = Math.min(Math.max((elapsed - i * 90) / 400, 0), 1);
    if (appear <= 0) return;
    const twinkle = 0.85 + 0.15 * Math.sin(t / 300 + i);
    const r = p.size * appear * twinkle;

    const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 6);
    halo.addColorStop(0, hexToRgba(current.colorHex, 0.55 * appear));
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.shadowBlur = 0;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 255, 255, ${0.6 * appear})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p.x - r * 3, p.y); ctx.lineTo(p.x + r * 3, p.y);
    ctx.moveTo(p.x, p.y - r * 3); ctx.lineTo(p.x, p.y + r * 3);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = current.colorHex;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  // 아래쪽 이름표
  const textAlpha = Math.min(Math.max((elapsed - 800) / 800, 0), 1);
  ctx.textAlign = "center";
  ctx.fillStyle = hexToRgba("#ffd977", textAlpha);
  ctx.font = "700 34px 'Gowun Batang', serif";
  ctx.fillText(current.title, W / 2, H - 58);
  ctx.fillStyle = `rgba(200, 205, 240, ${textAlpha * 0.8})`;
  ctx.font = "400 16px 'Noto Sans KR', sans-serif";
  ctx.fillText(`${current.owner}님의 별자리 · ${current.birthText}`, W / 2, H - 30);
}

function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function loop(t) {
  drawBackground(t);
  drawConstellation(t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- 6. 화면(텍스트) 채우기 ---------- */
const $ = id => document.getElementById(id);

function show(name, birthStr) {
  if (!name || !name.trim()) return;
  if (!parseBirth(birthStr)) {
    toast("생년월일을 올바르게 입력해 주세요.");
    return;
  }
  current = makeConstellation(name, birthStr);
  startTime = performance.now();

  $("ownerName").textContent = current.owner;
  $("birthText").textContent = current.birthText;
  $("zodiac").textContent = current.zodiac;
  $("birthstone").textContent = current.birthstone;
  $("constName").textContent = current.title;
  $("constStory").textContent = current.story;
  $("starCount").textContent = `${current.stars.length}개`;
  $("keyword").textContent = current.keyword;
  $("luckyColor").textContent = current.colorName;
  $("colorDot").style.background = current.colorHex;
  $("colorDot").style.color = current.colorHex;
  $("luckyNumber").textContent = current.luckyNumber;
  $("todayDate").textContent = current.todayLabel;
  $("todayMsg").textContent = current.todayMsg;
  $("toast").textContent = "";

  const result = $("result");
  result.classList.remove("hidden");
  result.style.animation = "none";
  void result.offsetWidth; // 애니메이션 다시 시작
  result.style.animation = "";
  result.scrollIntoView({ behavior: "smooth", block: "start" });

  // 주소창에 ?name= 을 붙여 공유 가능하게
  const url = new URL(location.href);
  url.searchParams.set("name", current.owner);
  url.searchParams.set("birth", current.birthStr);
  history.replaceState(null, "", url);
}

function toast(msg) {
  $("toast").textContent = msg;
}

/* ---------- 7. 버튼 이벤트 ---------- */
$("nameForm").addEventListener("submit", e => {
  e.preventDefault();
  show($("nameInput").value, $("birthInput").value);
});

$("randomBtn").addEventListener("click", () => {
  const name = SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)];
  // 1995~2007년 사이의 아무 날짜
  const start = new Date(1995, 0, 1).getTime();
  const end = new Date(2007, 11, 31).getTime();
  const r = new Date(start + Math.random() * (end - start));
  const birth = `${r.getFullYear()}-${String(r.getMonth() + 1).padStart(2, "0")}-${String(r.getDate()).padStart(2, "0")}`;
  $("nameInput").value = name;
  $("birthInput").value = birth;
  show(name, birth);
});

$("saveBtn").addEventListener("click", () => {
  if (!current) return;
  startTime = -100000; // 애니메이션을 끝난 상태로 만든 뒤 저장
  requestAnimationFrame(() => {
    const link = document.createElement("a");
    link.download = `${current.owner}_${current.title}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast("이미지를 저장했어요 ✨");
  });
});

$("shareBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    toast("링크를 복사했어요! 친구에게 보내보세요.");
  } catch {
    toast("복사가 안 되면 주소창의 링크를 직접 복사해 주세요.");
  }
});

/* ---------- 8. 시작: 링크에 이름·생일이 있으면 바로 보여주기 ---------- */
// 생년월일 입력칸에 오늘 이후 날짜는 못 고르게
const now = new Date();
$("birthInput").max = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

const params = new URLSearchParams(location.search);
const initialName = params.get("name");
const initialBirth = params.get("birth");
if (initialName && parseBirth(initialBirth)) {
  $("nameInput").value = initialName;
  $("birthInput").value = initialBirth;
  document.fonts.ready.then(() => show(initialName, initialBirth));
}
