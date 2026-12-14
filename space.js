/* =========================================================
   우주 배경
   - 반짝이는 별 + 실제 별자리(북두칠성, 오리온 등) + 별똥별
   - 화면 전체에 고정된 캔버스에 그림
   ========================================================= */
(() => {
  const canvas = document.getElementById("space");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 실제 별자리 모양 (0~1 사이 좌표) / edges: 이어지는 별 번호
  const CONSTELLATIONS = [
    {
      name: "큰곰자리 · 북두칠성",
      stars: [[0, .35], [.18, .30], [.33, .38], [.48, .45], [.52, .68], [.80, .72], [.82, .45]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
      x: .08, y: .14, size: .22
    },
    {
      name: "카시오페이아자리",
      stars: [[0, .2], [.25, .7], [.5, .35], [.75, .75], [1, .25]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
      x: .78, y: .08, size: .16
    },
    {
      name: "오리온자리",
      stars: [[.2, .12], [.75, .17], [.42, .5], [.5, .47], [.58, .44], [.25, .92], [.8, .86], [.48, 0]],
      edges: [[0, 7], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
      x: .84, y: .42, size: .2
    },
    {
      name: "백조자리",
      stars: [[.5, 0], [.5, .35], [.5, .65], [.5, 1], [.08, .28], [.92, .42]],
      edges: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]],
      x: .04, y: .52, size: .18
    },
    {
      name: "사자자리",
      stars: [[.12, .72], [.14, .45], [.22, .25], [.36, .15], [.46, .28], [.5, .55], [.92, .6], [.62, .82]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [7, 0]],
      x: .7, y: .74, size: .2
    },
    {
      name: "전갈자리",
      stars: [[.1, .05], [.16, .22], [.1, .4], [.32, .34], [.42, .45], [.5, .6], [.52, .78],
              [.62, .92], [.78, .95], [.9, .84], [.86, .7]],
      edges: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]],
      x: .12, y: .8, size: .18
    }
  ];

  let W, H, dpr, stars = [], meteors = [];
  let mouseX = 0, mouseY = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 화면 크기에 맞춰 별 개수 조절
    const count = Math.round((W * H) / 3500);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() < 0.08 ? Math.random() * 1.4 + 1 : Math.random() * 0.9 + 0.2,
      speed: Math.random() * 1.5 + 0.3,
      phase: Math.random() * Math.PI * 2,
      depth: Math.random() * 0.6 + 0.2,               // 마우스 움직임에 따른 깊이감
      tint: ["255,255,255", "200,215,255", "255,230,200"][Math.floor(Math.random() * 3)]
    }));
  }

  function drawStars(t) {
    for (const s of stars) {
      const alpha = 0.3 + 0.7 * Math.abs(Math.sin(t / 1000 * s.speed + s.phase));
      const x = s.x + mouseX * s.depth * 12;
      const y = s.y + mouseY * s.depth * 12;
      ctx.fillStyle = `rgba(${s.tint}, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawConstellations(t) {
    const base = Math.min(W, H);
    const small = W < 700;
    CONSTELLATIONS.forEach((c, i) => {
      // 모바일에선 일부만 보여주기
      if (small && i % 2 === 1) return;
      const size = base * c.size * (small ? 1.3 : 1);
      const ox = c.x * W + mouseX * 6;
      const oy = c.y * H + mouseY * 6;
      // 별자리마다 다른 박자로 천천히 밝아졌다 어두워짐
      const glow = 0.45 + 0.35 * Math.sin(t / 4000 + i * 1.7);
      const pts = c.stars.map(([sx, sy]) => [ox + sx * size, oy + sy * size]);

      ctx.strokeStyle = `rgba(170, 180, 255, ${0.22 * glow})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      for (const [a, b] of c.edges) {
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      pts.forEach(([x, y], k) => {
        const tw = 0.7 + 0.3 * Math.sin(t / 500 + k * 2 + i);
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 9);
        halo.addColorStop(0, `rgba(210, 220, 255, ${0.5 * glow * tw})`);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * glow * tw})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // 별자리 이름표
      ctx.fillStyle = `rgba(190, 195, 240, ${0.45 * glow})`;
      ctx.font = "13px 'Gowun Batang', serif";
      ctx.textAlign = "left";
      const bottom = Math.max(...pts.map(p => p[1]));
      const left = Math.min(...pts.map(p => p[0]));
      ctx.fillText(c.name, left, bottom + 22);
    });
  }

  function drawMeteors(t) {
    // 가끔씩 별똥별 생성
    if (Math.random() < 0.004 && meteors.length < 2) {
      meteors.push({
        x: Math.random() * W * 0.8 + W * 0.2,
        y: Math.random() * H * 0.4,
        vx: -(6 + Math.random() * 4),
        vy: 3 + Math.random() * 2,
        life: 1
      });
    }
    meteors = meteors.filter(m => m.life > 0);
    for (const m of meteors) {
      const tail = 14;
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail);
      ctx.stroke();
      m.x += m.vx;
      m.y += m.vy;
      m.life -= 0.012;
    }
  }

  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    drawStars(t);
    drawConstellations(t);
    if (!reduceMotion) {
      drawMeteors(t);
      requestAnimationFrame(frame);
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", e => {
    mouseX = (e.clientX / W - 0.5) * 2;
    mouseY = (e.clientY / H - 0.5) * 2;
  });

  resize();
  requestAnimationFrame(frame);
  // 글꼴이 늦게 로드되면 한 번 더 그리기 (움직임 줄이기 설정일 때)
  document.fonts && document.fonts.ready.then(() => reduceMotion && requestAnimationFrame(frame));
})();
