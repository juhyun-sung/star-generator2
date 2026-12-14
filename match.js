/* =========================================================
   별자리 궁합
   - 두 사람의 별자리를 나란히 그리고 별빛으로 이어줌
   - 점수 = 두 사람 정보로 만든 시드 + 탄생 별자리 원소 궁합
   - script.js 의 makeConstellation, parseBirth 등을 함께 사용
   ========================================================= */
(() => {
  const $ = id => document.getElementById(id);

  // 탄생 별자리의 4원소
  const ELEMENTS = {
    "양자리": "불", "사자자리": "불", "사수자리": "불",
    "황소자리": "흙", "처녀자리": "흙", "염소자리": "흙",
    "쌍둥이자리": "공기", "천칭자리": "공기", "물병자리": "공기",
    "게자리": "물", "전갈자리": "물", "물고기자리": "물"
  };
  const TIERS = [
    [90, "운명의 별자리 💫", "두 별자리가 원래 하나였던 것처럼 꼭 맞아요. 함께 있으면 밤하늘이 더 밝아져요."],
    [80, "반짝이는 짝꿍 ✨", "서로의 빛을 더 돋보이게 해주는 사이예요. 같이 있으면 웃을 일이 많아요."],
    [70, "서로를 비추는 사이 🌙", "편안하고 든든한 관계예요. 힘든 날 먼저 떠오르는 사람일지도 몰라요."],
    [60, "천천히 가까워지는 별 ⭐", "처음엔 조금 달라 보여도, 시간이 지날수록 빛이 닮아가는 사이예요."],
    [0, "멀리서도 보이는 사이 🌌", "거리가 있어서 오히려 서로가 더 잘 보여요. 다른 점이 매력이 되는 관계예요."]
  ];
  const ACTIVITIES = ["밤하늘 산책", "같이 별 보러 가기", "보드게임 하기", "맛집 탐방", "함께 사진 찍기",
    "카페에서 수다 떨기", "영화 보기", "여행 계획 세우기", "같이 운동하기", "노래방 가기"];

  // "졸린 부엉이자리" → { adj: "졸린", noun: "부엉이" }
  function splitTitle(title) {
    const base = title.replace(/자리$/, "");
    const i = base.lastIndexOf(" ");
    return { adj: base.slice(0, i), noun: base.slice(i + 1) };
  }

  function elementRelation(e1, e2) {
    if (e1 === e2) return [12, `같은 ${e1}의 원소라 말하지 않아도 마음이 통해요.`];
    const good = [["불", "공기"], ["흙", "물"]];
    if (good.some(([a, b]) => (e1 === a && e2 === b) || (e1 === b && e2 === a)))
      return [8, `${e1}과 ${e2}의 원소는 서로에게 힘을 주는 조합이에요.`];
    return [2, `${e1}과 ${e2}처럼 서로 달라서 배울 점이 많은 조합이에요.`];
  }

  function calcMatch(a, b) {
    // 순서를 바꿔 넣어도 같은 결과가 나오도록 정렬
    const key = [`${a.owner}|${a.birthStr}`, `${b.owner}|${b.birthStr}`].sort().join("&");
    const rand = createRandom(hashString(key));
    const eA = ELEMENTS[a.zodiac], eB = ELEMENTS[b.zodiac];
    const [bonus, elementText] = elementRelation(eA, eB);
    const score = Math.min(99, Math.round(50 + rand() * 37 + bonus));
    const tier = TIERS.find(([min]) => score >= min);

    const first = Math.floor(rand() * ACTIVITIES.length);
    const second = (first + 1 + Math.floor(rand() * (ACTIVITIES.length - 1))) % ACTIVITIES.length;

    const tA = splitTitle(a.title), tB = splitTitle(b.title);
    return {
      score,
      tierTitle: tier[1],
      tierText: tier[2],
      elementText,
      zodiacPair: `${a.zodiac} × ${b.zodiac}`,
      together: `${ACTIVITIES[first]}, ${ACTIVITIES[second]}`,
      unionName: `${tA.adj} ${tB.noun}자리`
    };
  }

  /* ---------- 캔버스 ---------- */
  const canvas = $("matchSky");
  const ctx = canvas.getContext("2d");
  const W = 900, H = 460;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const bg = Array.from({ length: 180 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: Math.random() * 1.2 + 0.2, s: Math.random() * 2 + 0.5, p: Math.random() * 6
  }));

  let A = null, B = null, start = 0, running = false;

  function place(c, offsetX) {
    // 각 별자리를 화면의 왼쪽 / 오른쪽 절반에 배치
    return c.stars.map(s => ({ x: offsetX + 30 + s.x * 390, y: 30 + s.y * 400, size: s.size }));
  }

  function drawOne(c, pts, t, delay) {
    const el = t - start - delay;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = hexToRgba(c.colorHex, 0.7);
    ctx.shadowColor = c.colorHex;
    ctx.shadowBlur = 8;
    c.edges.forEach(([a, b], i) => {
      const pr = Math.min(Math.max((el - 200 - i * 220) / 220, 0), 1);
      if (pr <= 0) return;
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[a].x + (pts[b].x - pts[a].x) * pr, pts[a].y + (pts[b].y - pts[a].y) * pr);
      ctx.stroke();
    });
    pts.forEach((p, i) => {
      const ap = Math.min(Math.max((el - i * 70) / 300, 0), 1);
      if (ap <= 0) return;
      const r = p.size * ap * (0.85 + 0.15 * Math.sin(t / 300 + i));
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
  }

  function drawHeart(x, y, size, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 16, size / 16);
    ctx.fillStyle = `rgba(255, 143, 184, ${alpha})`;
    ctx.shadowColor = "#ff8fb8";
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(-14, -5, -8, -16, 0, -8);
    ctx.bezierCurveTo(8, -16, 14, -5, 0, 5);
    ctx.fill();
    ctx.restore();
  }

  function frame(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0d1233");
    g.addColorStop(1, "#04060f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (const s of bg) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * Math.abs(Math.sin(t / 1000 * s.s + s.p))})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (A && B) {
      const pa = place(A, 0), pb = place(B, W / 2);
      drawOne(A, pa, t, 0);
      drawOne(B, pb, t, 300);

      // 왼쪽 별자리의 가장 오른쪽 별 ↔ 오른쪽 별자리의 가장 왼쪽 별을 별빛으로 연결
      const from = pa.reduce((m, p) => (p.x > m.x ? p : m));
      const to = pb.reduce((m, p) => (p.x < m.x ? p : m));
      const pr = Math.min(Math.max((t - start - 2200) / 900, 0), 1);
      if (pr > 0) {
        const grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
        grad.addColorStop(0, A.colorHex);
        grad.addColorStop(1, B.colorHex);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -t / 40;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(from.x + (to.x - from.x) * pr, from.y + (to.y - from.y) * pr);
        ctx.stroke();
        ctx.setLineDash([]);
        if (pr >= 1) {
          const pulse = 1 + 0.12 * Math.sin(t / 250);
          drawHeart((from.x + to.x) / 2, (from.y + to.y) / 2, 22 * pulse, 0.95);
        }
      }

      // 이름표
      const ta = Math.min(Math.max((t - start - 1000) / 700, 0), 1);
      ctx.textAlign = "center";
      ctx.font = "700 22px 'Gowun Batang', serif";
      ctx.fillStyle = hexToRgba(A.colorHex, ta);
      ctx.fillText(A.title, W / 4, H - 42);
      ctx.fillStyle = hexToRgba(B.colorHex, ta);
      ctx.fillText(B.title, (W * 3) / 4, H - 42);
      ctx.font = "14px 'Noto Sans KR', sans-serif";
      ctx.fillStyle = `rgba(200,205,240,${ta * 0.8})`;
      ctx.fillText(`${A.owner}님`, W / 4, H - 18);
      ctx.fillText(`${B.owner}님`, (W * 3) / 4, H - 18);
    }
    requestAnimationFrame(frame);
  }

  // 점수가 0부터 차오르는 효과
  function countUp(target) {
    const el = $("matchScore");
    const t0 = performance.now();
    function step(now) {
      const p = Math.min((now - t0) / 1600, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      $("scoreBar").style.width = `${target * p}%`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- 버튼 ---------- */
  $("matchForm").addEventListener("submit", e => {
    e.preventDefault();
    const nameA = $("matchNameA").value.trim(), birthA = $("matchBirthA").value;
    const nameB = $("matchNameB").value.trim(), birthB = $("matchBirthB").value;
    if (!nameA || !nameB) { $("matchMsg").textContent = "두 사람의 이름을 모두 적어주세요."; return; }
    if (!parseBirth(birthA) || !parseBirth(birthB)) { $("matchMsg").textContent = "생년월일을 올바르게 입력해 주세요."; return; }
    $("matchMsg").textContent = "";

    A = makeConstellation(nameA, birthA);
    B = makeConstellation(nameB, birthB);
    const m = calcMatch(A, B);
    start = performance.now();
    if (!running) { running = true; requestAnimationFrame(frame); }

    $("matchTier").textContent = m.tierTitle;
    $("matchText").textContent = m.tierText;
    $("matchPair").textContent = `${A.title} × ${B.title}`;
    $("matchZodiac").textContent = m.zodiacPair;
    $("matchElement").textContent = m.elementText;
    $("matchTogether").textContent = m.together;
    $("matchUnion").textContent = m.unionName;
    countUp(m.score);

    const result = $("matchResult");
    result.classList.remove("hidden");
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // 위에서 내 별자리를 만들면 궁합의 '나' 칸에 자동으로 채워주기
  $("nameForm").addEventListener("submit", () => {
    if (!$("matchNameA").value) {
      $("matchNameA").value = $("nameInput").value.trim();
      $("matchBirthA").value = $("birthInput").value;
    }
  });

  // 생년월일 칸에 미래 날짜 막기
  ["matchBirthA", "matchBirthB"].forEach(id => ($(id).max = $("birthInput").max));
})();
