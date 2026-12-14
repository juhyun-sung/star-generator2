/* =========================================================
   이용 후기
   - 별점 + 닉네임 + 내용을 입력해 후기를 남김
   - 방금 만든 별자리 이름이 후기에 함께 붙음
   - 지금은 브라우저(localStorage)에 저장됨
   ========================================================= */
(() => {
  const STORAGE_KEY = "star-generator-reviews";
  const form = document.getElementById("reviewForm");
  const list = document.getElementById("reviewList");
  const starPicker = document.getElementById("starPicker");
  const textArea = document.getElementById("reviewText");
  const counter = document.getElementById("charCount");
  const msg = document.getElementById("reviewMsg");
  let rating = 0;

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }
  function save(reviews) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      /* 저장이 안 되는 환경이면 화면에만 보여줌 */
    }
  }
  let reviews = load();

  /* ----- 별점 고르기 ----- */
  function paintStars(n) {
    [...starPicker.children].forEach((btn, i) => btn.classList.toggle("on", i < n));
  }
  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "★";
    btn.setAttribute("aria-label", `별점 ${i}점`);
    btn.addEventListener("click", () => { rating = i; paintStars(i); });
    btn.addEventListener("mouseenter", () => paintStars(i));
    starPicker.appendChild(btn);
  }
  starPicker.addEventListener("mouseleave", () => paintStars(rating));

  textArea.addEventListener("input", () => {
    counter.textContent = `${textArea.value.length} / 200`;
  });

  /* ----- 후기 목록 그리기 ----- */
  function render() {
    list.innerHTML = "";

    // 평균 별점과 개수
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    document.getElementById("avgScore").textContent = reviews.length ? avg.toFixed(1) : "-";
    document.getElementById("avgStars").textContent = "★".repeat(Math.round(avg)) + "☆".repeat(5 - Math.round(avg));
    document.getElementById("reviewCount").textContent = `후기 ${reviews.length}개`;

    if (!reviews.length) {
      const empty = document.createElement("p");
      empty.className = "review-empty";
      empty.textContent = "아직 후기가 없어요. 별자리를 만들고 첫 번째 후기를 남겨주세요 ✦";
      list.appendChild(empty);
      return;
    }

    reviews.forEach((r, index) => {
      const card = document.createElement("article");
      card.className = "review-card";

      const head = document.createElement("div");
      head.className = "review-head";
      const name = document.createElement("strong");
      name.textContent = r.nickname;
      const stars = document.createElement("span");
      stars.className = "review-stars";
      stars.textContent = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
      head.append(name, stars);

      const body = document.createElement("p");
      body.className = "review-body";
      body.textContent = r.text;

      const foot = document.createElement("div");
      foot.className = "review-foot";
      if (r.constellation) {
        const tag = document.createElement("span");
        tag.className = "review-tag";
        tag.textContent = `✦ ${r.constellation}`;
        foot.appendChild(tag);
      }
      const date = document.createElement("time");
      date.textContent = r.date;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "review-delete";
      del.textContent = "삭제";
      del.addEventListener("click", () => {
        reviews.splice(index, 1);
        save(reviews);
        render();
      });
      foot.append(date, del);

      card.append(head, body, foot);
      list.appendChild(card);
    });
  }

  /* ----- 후기 등록 ----- */
  form.addEventListener("submit", e => {
    e.preventDefault();
    const nickname = document.getElementById("reviewName").value.trim();
    const text = textArea.value.trim();
    if (!rating) { msg.textContent = "별점을 골라주세요."; return; }
    if (!nickname || !text) { msg.textContent = "닉네임과 내용을 모두 적어주세요."; return; }

    const now = new Date();
    // 방금 만든 별자리가 있으면 함께 기록
    const constTitle = document.getElementById("constName").textContent || "";

    reviews.unshift({
      nickname,
      rating,
      text,
      constellation: constTitle,
      date: `${now.getFullYear()}.${now.getMonth() + 1}.${now.getDate()}`
    });
    save(reviews);
    render();

    form.reset();
    rating = 0;
    paintStars(0);
    counter.textContent = "0 / 200";
    msg.textContent = "후기를 남겨주셔서 고마워요! ✨";
  });

  render();
})();
