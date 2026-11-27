(function () {
  const PER_PAGE = 6;
  const Q = window.QUESTIONS, T = window.TYPES, G = window.GROUPS, L = window.LETTERS, FULL = window.FULL, DETAIL = window.DETAIL, SECTIONS = window.SECTIONS;
  const PAGES = Math.ceil(Q.length / PER_PAGE);
  const app = document.getElementById("app");
  const store = {
    get(k, d) { try { const v = localStorage.getItem("nj_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("nj_" + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem("nj_" + k); } catch (e) {} }
  };
  const bn = n => String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const gvar = g => "var(--color-" + g.toLowerCase() + ")";
  const gtint = g => "var(--color-" + g.toLowerCase() + "-tint)";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const paras = a => a.map(p => "<p>" + p + "</p>").join("");
  const pairs = a => '<div class="items">' + a.map(x => '<div class="icard"><h3>' + x[0] + "</h3><p>" + x[1] + "</p></div>").join("") + "</div>";

  function setNav(r) {
    document.querySelectorAll(".nav [data-r]").forEach(a => { if (a.dataset.r === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (window.closeMega) window.closeMega();
  }
  function typeCard(c) {
    const t = T[c];
    return '<a class="tcard" style="--g:' + gvar(t.g) + ';--gt:' + gtint(t.g) + '" href="#/type/' + c + '"><span class="tart"><img src="images/' + c + '.webp" alt="" width="640" height="1147" loading="lazy"></span><span class="tbody"><span class="tname">' + t.name + '</span><span class="code">' + c + '</span><span class="ttag">' + t.tag + '</span><span class="tmore">পুরো প্রোফাইল পড়ুন</span></span></a>';
  }

  /* ---------- home ---------- */
  function home() {
    setNav("home");
    app.innerHTML = window.HOME_HTML;
  }

  /* ---------- test ---------- */
  function test() {
    setNav("test");
    const ans = store.get("answers2", {}) || {};
    let page = Math.min(store.get("page2", 0), PAGES - 1);
    render();

    function render() {
      const qs = Q.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
      const answered = Object.keys(ans).length;
      app.innerHTML = '<div class="wrap view" style="max-width:860px">' +
        '<div class="progress"><div class="meta"><span>ধাপ ' + bn(page + 1) + ' / ' + bn(PAGES) + '</span><span>' + bn(answered) + ' / ' + bn(Q.length) + ' উত্তর</span></div>' +
        '<div class="track"><span style="transform:scaleX(' + (answered / Q.length) + ')"></span></div></div>' +
        (page === 0 && answered === 0 ? '<p class="intro-tip muted">নিজের সম্পর্কে যা সত্যি, সেটাই বাছুন; যেমন হতে চান, সেটা না। কোনো উত্তর ভুল নয়।</p>' : '') +
        qs.map(q => {
          const v = ans[q.id];
          return '<div class="q' + (v !== undefined ? " done" : "") + '" id="q-' + q.id + '"><p id="t-' + q.id + '">' + esc(q.t) + '</p>' +
            '<div class="dim-lbls" aria-hidden="true"><span class="a">একমত</span><span class="d">একমত নই</span></div>' +
            '<div class="scale" role="radiogroup" aria-labelledby="t-' + q.id + '"><span class="end a" aria-hidden="true">একমত</span>' +
            [[3, "a s3", "পুরোপুরি একমত"], [2, "a s2", "একমত"], [1, "a s1", "কিছুটা একমত"], [0, "", "নিরপেক্ষ"], [-1, "d s1", "কিছুটা অমত"], [-2, "d s2", "অমত"], [-3, "d s3", "পুরোপুরি অমত"]]
              .map(o => '<button type="button" role="radio" class="dot ' + o[1] + '" data-q="' + q.id + '" data-v="' + o[0] + '" aria-checked="' + (v === o[0]) + '" aria-label="' + o[2] + '"></button>').join("") +
            '<span class="end d" aria-hidden="true">একমত নই</span></div></div>';
        }).join("") +
        '<p class="err" id="err" role="alert"></p>' +
        '<div class="test-nav">' + (page > 0 ? '<button class="btn" type="button" id="prev">আগের ধাপ</button>' : '<span></span>') +
        '<button class="btn primary" type="button" id="next">' + (page === PAGES - 1 ? "ফলাফল দেখুন" : "পরের ধাপ") + '</button></div></div>';

      app.querySelectorAll(".dot").forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.q, val = +b.dataset.v;
        ans[id] = val; store.set("answers2", ans);
        const box = document.getElementById("q-" + id);
        box.classList.add("done");
        box.querySelectorAll(".dot").forEach(x => x.setAttribute("aria-checked", String(x === b)));
        const n = Object.keys(ans).length;
        app.querySelector(".meta span:last-child").textContent = bn(n) + " / " + bn(Q.length) + " উত্তর";
        app.querySelector(".progress .track span").style.transform = "scaleX(" + (n / Q.length) + ")";
        document.getElementById("err").textContent = "";
        const nextQ = box.nextElementSibling;
        if (nextQ && nextQ.classList.contains("q") && !nextQ.classList.contains("done")) nextQ.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      }));
      const prev = document.getElementById("prev");
      if (prev) prev.addEventListener("click", () => { page--; store.set("page2", page); render(); window.scrollTo(0, 0); });
      document.getElementById("next").addEventListener("click", () => {
        const missing = qs.filter(q => ans[q.id] === undefined);
        if (missing.length) {
          document.getElementById("err").textContent = "এই ধাপের " + bn(missing.length) + "টি প্রশ্নের উত্তর বাকি আছে।";
          document.getElementById("q-" + missing[0].id).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
          return;
        }
        if (page < PAGES - 1) { page++; store.set("page2", page); render(); window.scrollTo(0, 0); } else finish();
      });
    }

    function finish() {
      const sum = {}, n = {};
      Q.forEach(q => { sum[q.k] = (sum[q.k] || 0) + ans[q.id] * q.s; n[q.k] = (n[q.k] || 0) + 1; });
      const pct = {};
      Object.keys(sum).forEach(k => { pct[k] = Math.round((sum[k] + 3 * n[k]) / (6 * n[k]) * 100); });
      const code = (pct.EI >= 50 ? "E" : "I") + (pct.SN >= 50 ? "S" : "N") + (pct.TF >= 50 ? "T" : "F") + (pct.JP >= 50 ? "J" : "P");
      store.set("result", { code: code, pct: pct });
      store.del("answers2"); store.del("page2"); store.del("paid");
      location.hash = "#/result";
    }
  }

  /* ---------- result ---------- */
  const REPORT = [["career", "Career Paths"], ["growth", "Personal Growth"], ["rel", "Relationships"], ["danger", "What Makes You Dangerous"], ["people", "আপনার মতো ১৫ জন"], ["watch", "What to Watch"], ["library", "Personal Library"]];

  function result(prev) {
    setNav("result");
    const r = prev || store.get("result", null);
    if (!r) {
      app.innerHTML = '<div class="wrap view"><h1>এখনো কোনো ফলাফল নেই</h1><p class="lead" style="margin:16px 0 24px">Personality Test শেষ করলেই এখানে আপনার টাইপ আর রিপোর্ট দেখাবে।</p><a class="btn primary" href="#/test">Personality Test দিন</a></div>';
      return;
    }
    const t = T[r.code], g = G[t.g], d = DETAIL[r.code], full = FULL[r.code], paid = prev ? true : store.get("paid", false);
    const P = window.PROFILE[r.code];
    const dims = [["EI", "E", "I"], ["SN", "S", "N"], ["TF", "T", "F"], ["JP", "J", "P"]];
    const strength = p => { const x = Math.abs(p - 50); return x <= 5 ? ["প্রায় সমান", "borderline"] : x <= 15 ? ["হালকা ঝোঁক", "mild"] : x <= 30 ? ["স্পষ্ট ঝোঁক", "clear"] : ["খুব স্পষ্ট ঝোঁক", "strong"]; };
    const bars = dims.map(x => {
      const p = r.pct[x[0]], a = L[x[1]], b = L[x[2]], st = strength(p);
      return '<div class="bar-row"><div class="lbl"><span' + (p >= 50 ? ' class="win"' : '') + '>' + a[0] + ' ' + bn(p) + '%</span><span class="tag ' + st[1] + '">' + st[0] + '</span><span' + (p < 50 ? ' class="win"' : '') + '>' + bn(100 - p) + '% ' + b[0] + '</span></div>' +
        '<div class="track"><span style="transform-origin:' + (p >= 50 ? "left" : "right") + ';transform:scaleX(' + (Math.max(p, 100 - p) / 100) + ')"></span></div></div>';
    }).join("");
    const flip = { E: "I", I: "E", S: "N", N: "S", T: "F", F: "T", J: "P", P: "J" };
    const close = dims.slice(0, 4).map((x, i) => [x, i]).filter(o => Math.abs(r.pct[o[0][0]] - 50) <= 5);
    const alts = close.map(o => { const c = r.code.split(""); c[o[1]] = flip[c[o[1]]]; return c.join(""); });
    const how = '<section class="block how"><h2>আপনার টাইপ কীভাবে ঠিক হলো</h2><div class="prose"><p>প্রতিটা মাত্রায় ১২টি বাক্যে আপনার উত্তর যোগ করে দেখা হয়েছে আপনি কোন দিকে বেশি ঝুঁকেছেন। যে দিকে ৫০ শতাংশের বেশি, সেই অক্ষরটা আপনার টাইপে এসেছে। শতাংশটা কোনো নম্বর বা যোগ্যতার মাপ না; এটা শুধু দেখায় এই প্রশ্নগুলোতে আপনার উত্তর কোন দিকে কতটা হেলেছে।</p>' +
      (close.length ? '<p><b>খেয়াল করুন:</b> ' + close.map(o => o[0][0].split("").join("/")).join(", ") + ' মাত্রায় আপনার স্কোর প্রায় সমান। এমন হলে কাছের টাইপও আপনাকে বর্ণনা করতে পারে: ' + alts.map(c => '<a href="#/type/' + c + '">' + T[c].name + ' (' + c + ')</a>').join(", ") + '। দুটোর বর্ণনা পড়ে দেখুন কোনটা বেশি মেলে।</p>' : '<p>কোনো মাত্রায় আপনার স্কোর মাঝামাঝি না, তাই এই টাইপটা আপনার উত্তরের তুলনামূলক স্পষ্ট প্রতিফলন। তবু এটা একটা ইঙ্গিত, শেষ কথা না।</p>') +
      '</div></section>';

    let html = '<div class="wrap view" style="--g:' + gvar(t.g) + ';--gt:' + gtint(t.g) + '">' +
      '<section class="res-head"><div><span class="res-art"><img src="images/' + r.code + '.webp" alt="' + t.name + ' চরিত্রের ছবি" width="640" height="1147"></span><p class="muted">আপনার উত্তর থেকে সম্ভাব্য টাইপ</p><div class="typecode code">' + r.code + '</div>' +
      '<h1>' + t.name + '</h1><p class="lead">' + t.tag + '</p><p class="muted small">' + g.en + ' দলের অংশ</p></div>' +
      '<div class="card bars"><h2 class="bars-h">চারটি মাত্রায় আপনার ঝোঁক</h2>' + bars + '</div></section>' +
      how +
      '<section class="block"><h2>আপনার টাইপ যা বলে</h2><div class="prose">' + paras(P.intro) + '</div>' +
      '<a class="profile-cta" href="#/type/' + r.code + '"><span>' + t.name + ' (' + r.code + ') এর পুরো প্রোফাইল পড়ুন</span><b aria-hidden="true">→</b></a></section>' +
      '<section class="block grid2"><div class="card"><h3>আপনার শক্তি</h3><ul class="list">' + P.strengths.map(s => '<li>' + s[0] + '</li>').join("") + '</ul></div>' +
      '<div class="card"><h3>আপনার দুর্বলতা</h3><ul class="list">' + P.blind.map(s => '<li>' + s[0] + '</li>').join("") + '</ul></div></section>';

    if (!full || !d) {
      html += '';
    } else if (!paid) {
      html += '<section class="block teaser"><span class="lock-tag">পুরো রিপোর্ট থেকে একটু</span><h2>What Makes You Dangerous</h2><div class="prose"><p>' + full.dangerous[0] + '</p></div>' +
        '<div class="locked" aria-hidden="true"><div class="blur prose"><p>' + full.dangerous[1] + '</p><p>' + full.dangerous[2] + '</p></div></div></section>' +
        '<section class="hook"><h2>মিলে যাচ্ছে, তাই না?</h2><p>পুরো রিপোর্টে আপনার জন্য সাতটি অংশ:</p><ul class="hook-list">' +
        REPORT.map(x => '<li>' + x[1] + '</li>').join("") + '</ul><button class="btn primary" type="button" id="unlock">পুরো রিপোর্ট খুলুন, মাত্র ৳৯</button><p class="small">এক কাপ চায়ের চেয়েও কম।</p></section>';
    } else {
      html += '<nav class="report-nav" aria-label="রিপোর্টের অংশ">' + REPORT.map(x => '<a href="#rep-' + x[0] + '" data-jump="rep-' + x[0] + '">' + x[1] + '</a>').join("") + '</nav>' +
        '<section class="block" id="rep-career"><h2>Career Paths</h2><p class="muted small">নিচের কাজগুলো উদাহরণ মাত্র। টাইপ দেখে পেশা ঠিক করবেন না; আগ্রহ, দক্ষতা আর সুযোগ এর চেয়ে অনেক বড় বিষয়।</p><div class="prose">' + paras(d.career.p) + '</div><div class="grid2" style="margin-top:24px"><div><h3>যে কাজে ভালো করবেন</h3>' + pairs(d.career.good) + '</div><div><h3>যে কাজে কষ্ট পাবেন</h3>' + pairs(d.career.bad) + '</div></div></section>' +
        '<section class="block" id="rep-growth"><h2>Personal Growth</h2><p class="muted" style="margin-bottom:16px">আপনার ' + r.code + ' ফলাফলের জন্য ছয়টি ধাপ।</p><ol class="steps-list">' + full.growth.map(x => '<li><h3>' + x[0] + '</h3><p>' + x[1] + '</p></li>').join("") + '</ol></section>' +
        '<section class="block" id="rep-rel"><h2>Relationships</h2><div class="prose">' + paras(d.love) + paras(d.friends.slice(0, 2)) + '</div></section>' +
        '<section class="block danger" id="rep-danger"><h2>What Makes You Dangerous</h2><ol class="danger-list">' + full.dangerous.map(x => '<li>' + x + '</li>').join("") + '</ol></section>' +
        '<section class="block" id="rep-people"><h2>আপনার মতো ১৫ জন</h2><p class="muted small" style="margin-bottom:12px">বাস্তব আর কাল্পনিক। এঁদের টাইপ ভক্ত ও লেখকদের প্রচলিত ধারণা; কেউ নিজে পরীক্ষা দিয়ে প্রমাণ করেননি।</p><div class="people">' +
        full.figures.map((f, i) => '<div class="person"><span class="n">' + bn(i + 1) + '</span><div><b>' + f[0] + '</b> <span class="kind">' + f[1] + '</span><p class="muted">' + f[2] + '</p></div></div>').join("") + '</div></section>' +
        '<section class="block" id="rep-watch"><h2>What to Watch</h2><div class="shelf">' + full.watch.map(w => '<div class="item"><span class="kind">' + w[1] + '</span><h3>' + w[0] + '</h3><p class="muted">' + w[2] + '</p></div>').join("") + '</div></section>' +
        '<section class="block" id="rep-library"><h2>Personal Library</h2><div class="shelf">' + full.library.map(b => '<div class="item"><span class="kind">' + b[1] + '</span><h3>' + b[0] + '</h3><p class="muted">' + b[2] + '</p></div>').join("") + '</div></section>';
    }
    html += '<section class="block share-box"><h2>শেয়ার করুন</h2><p class="muted">লিংক শেয়ার করলে শুধু আপনার টাইপের সাধারণ পরিচিতি যায়; আপনার উত্তর বা শতাংশ লিংকে থাকে না। শতাংশসহ ছবি চাইলে কার্ডটা নামিয়ে নিজে শেয়ার করুন।</p><div class="share"><button class="btn primary" type="button" id="card">শেয়ার কার্ড নামান</button><a class="btn" id="fb" target="_blank" rel="noopener">Facebook-এ শেয়ার করুন</a><button class="btn" type="button" id="copy">লিংক কপি করুন</button><button class="btn" type="button" id="redo">আবার Personality Test দিন</button></div></section></div>';
    app.innerHTML = html;

    const shareUrl = location.origin + location.pathname.replace(/index\.html$/, "") + "types/" + r.code.toLowerCase() + ".html";
    document.getElementById("card").addEventListener("click", () => shareCard(r, t));
    document.getElementById("fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(shareUrl);
    document.getElementById("copy").addEventListener("click", e => {
      const b = e.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(shareUrl) : Promise.reject()).then(() => { b.textContent = "কপি হয়েছে"; }, () => { b.textContent = shareUrl; });
    });
    document.getElementById("redo").addEventListener("click", () => { store.del("result"); store.del("paid"); store.del("answers2"); store.del("page2"); location.hash = "#/test"; });
    const u = document.getElementById("unlock");
    if (u) u.addEventListener("click", openPay);
    app.querySelectorAll("[data-jump]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); document.getElementById(a.dataset.jump).scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }));
  }


  /* ---------- share card (drawn on the device, nothing is uploaded) ---------- */
  function shareCard(r, t) {
    const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"), css = getComputedStyle(document.documentElement);
    const col = n => css.getPropertyValue(n).trim();
    const k = t.g.toLowerCase(), grp = col("--color-" + k), tint = col("--color-" + k + "-tint"), ink = col("--color-ink"), paper = col("--color-paper"), muted = col("--color-muted");
    const img = new Image();
    img.onload = () => {
      x.fillStyle = tint; x.fillRect(0, 0, W, H);
      const ih = 720, iw = ih * img.width / img.height; x.drawImage(img, W - iw - 30, 50, iw, ih);
      x.fillStyle = ink; x.font = "44px Kalpurush"; x.fillText("আমার Personality Type", 70, 140);
      x.fillStyle = grp; x.font = "140px Kalpurush"; x.fillText(r.code, 64, 290);
      x.fillStyle = ink; x.font = "76px Kalpurush"; x.fillText(t.name, 70, 390);
      x.font = "38px Kalpurush"; wrap(t.tag, 70, 470, 560, 56);
      x.fillStyle = paper; x.fillRect(50, 800, W - 100, 440);
      [["EI", "E", "I"], ["SN", "S", "N"], ["TF", "T", "F"], ["JP", "J", "P"]].forEach((d, i) => {
        const p = r.pct[d[0]], y = 880 + i * 92, win = p >= 50, w = (W - 180) * Math.max(p, 100 - p) / 100;
        x.fillStyle = ink; x.font = "34px Kalpurush";
        x.fillText(d[1] + " " + bn(p) + "%", 90, y); x.textAlign = "right"; x.fillText(bn(100 - p) + "% " + d[2], W - 90, y); x.textAlign = "left";
        x.fillStyle = tint; x.fillRect(90, y + 16, W - 180, 14);
        x.fillStyle = grp; x.fillRect(win ? 90 : W - 90 - w, y + 16, w, 14);
      });
      x.fillStyle = muted; x.font = "32px Kalpurush"; x.fillText("নিজেকে জানো  |  shahriar799.github.io/nijeke-jano", 70, 1300);
      const a = document.createElement("a"); a.download = "nijeke-jano-" + r.code + ".png"; a.href = c.toDataURL("image/png"); a.click();
    };
    img.src = "images/" + r.code + ".webp";
    function wrap(s, x0, y0, maxW, lh) { let line = "", y = y0; s.split(" ").forEach(wd => { const t2 = line ? line + " " + wd : wd; if (x.measureText(t2).width > maxW && line) { x.fillText(line, x0, y); line = wd; y += lh; } else line = t2; }); x.fillText(line, x0, y); }
  }

  /* ---------- payment (demo) ---------- */
  const dlg = document.getElementById("pay");
  function openPay() { document.getElementById("pay-err").textContent = ""; if (dlg.showModal) dlg.showModal(); document.getElementById("trx").focus(); }
  document.getElementById("pay-close").addEventListener("click", () => dlg.close());
  document.getElementById("trx").addEventListener("input", () => { document.getElementById("pay-err").textContent = ""; });
  document.getElementById("pay-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = document.getElementById("trx").value.trim();
    if (!/^[A-Za-z0-9]{8,10}$/.test(v)) { document.getElementById("pay-err").textContent = "সঠিক TrxID দিন (৮ থেকে ১০ অক্ষরের ইংরেজি অক্ষর ও সংখ্যা)।"; return; }
    store.set("paid", true); dlg.close(); result(); window.scrollTo(0, 0);
  });

  /* ---------- personality types ---------- */
  function types() {
    setNav("types");
    app.innerHTML = '<div class="wrap view"><h1>Personality Types</h1><p class="lead" style="margin:12px 0 8px">মানুষ ১৬ রকম, চারটি দলে ভাগ করা। প্রতিটা টাইপের একটা নাম আছে, যেটা সেই মানুষের মূল স্বভাবকে এক শব্দে ধরে।</p>' +
      '<p class="muted" style="margin-bottom:32px">যেকোনো টাইপে চাপ দিয়ে বিস্তারিত পড়ুন। নিজের টাইপ না জানলে আগে Personality Test দিন।</p>' +
      Object.keys(G).map(k => '<section class="group" style="--g:' + gvar(k) + '"><h2>' + G[k].en + '</h2><p class="group-line">' + G[k].line + '</p><div class="tgrid">' + G[k].types.map(typeCard).join("") + '</div></section>').join("") + '</div>';
  }

  const PSECT = [["intro", "Introduction", "পরিচিতি"], ["think", "How You Think", "আপনি কীভাবে ভাবেন"], ["decide", "How You Make Decisions", "আপনি কীভাবে সিদ্ধান্ত নেন"], ["strengths", "Your Strengths", "আপনার শক্তি"], ["blind", "Your Weaknesses", "আপনার দুর্বলতা"], ["rel", "In Relationships", "সম্পর্কে"], ["work", "In Professional Life", "কাজের জীবনে"], ["team", "In a Team", "দলে আপনি"], ["career", "Career Fit", "যে কাজে স্বাচ্ছন্দ্য পেতে পারেন"], ["growth", "Personal Growth", "নিজেকে গড়ার পথ"], ["misread", "What Others May Misunderstand", "মানুষ যা ভুল বোঝে"], ["end", "A Final Reflection", "শেষ কথা"]];
  function profileBody(code, key) {
    const P = window.PROFILE[code], TM = window.TEAM[code], D = DETAIL[code];
    if (key === "team") return pairs([["দলে আপনার ভূমিকা", TM.role], ["আপনার সাথে কাজ করতে চাইলে", TM.work], ["মতভেদ হলে", TM.conflict]]);
    if (key === "career") return '<p class="muted small">এগুলো উদাহরণ মাত্র। টাইপ দেখে পেশা ঠিক করবেন না; আগ্রহ, দক্ষতা আর সুযোগ এর চেয়ে অনেক বড় বিষয়। একই টাইপের মানুষ সব পেশাতেই আছেন।</p><h3 class="sub">যেসব ক্ষেত্রে স্বাচ্ছন্দ্য পেতে পারেন</h3>' + pairs(D.career.good) + '<h3 class="sub">যেখানে ক্লান্ত লাগতে পারে</h3>' + pairs(D.career.bad);
    const v = P[key];
    if (key === "end") return '<p class="reflection">' + v + '</p>';
    if (key === "strengths" || key === "blind" || key === "growth" || key === "misread") return pairs(v);
    return '<div class="prose">' + paras(v) + '</div>';
  }

  function typePage(code, sec) {
    setNav("types");
    const t = T[code];
    if (!t) { types(); return; }
    const mine = (store.get("result", null) || {}).code === code;
    app.innerHTML = '<div class="wrap view" style="--g:' + gvar(t.g) + ';--gt:' + gtint(t.g) + '">' +
      '<p><a href="#/types" class="small">সব Personality Type</a></p>' +
      '<section class="type-head"><div class="type-id"><span class="type-art"><img src="images/' + code + '.webp" alt="' + t.name + ' চরিত্রের ছবি" width="640" height="1147"></span><div><p class="muted">' + G[t.g].en + (mine ? ', এটাই আপনার ফলাফল' : '') + '</p><h1>' + t.name + '</h1><div class="typecode code">' + code + '</div><p class="lead">' + t.tag + '</p></div></div>' +
      '<dl class="letters">' + code.split("").map(ch => '<div><dt><b class="code">' + ch + '</b> ' + L[ch][0] + '</dt><dd>' + L[ch][1] + '</dd></div>').join("") + '</dl></section>' +
      '<p class="oneline"><span>এক লাইনে</span>' + window.TEAM[code].line + '</p>' +
      '<div class="type-body"><nav class="explore" aria-label="এই প্রোফাইলের অংশ"><h2>Explore This Type</h2>' +
      PSECT.map(x => '<a href="#sec-' + x[0] + '" data-jump="sec-' + x[0] + '">' + x[1] + '</a>').join("") + '</nav>' +
      '<article class="type-article">' + PSECT.map(x => '<section class="profile-section" id="sec-' + x[0] + '"><h2>' + x[1] + '</h2><p class="sub-bn">' + x[2] + '</p>' + profileBody(code, x[0]) + '</section>').join("") +
      '<section class="hook"><h2>আপনি কি ' + t.name + '?</h2><p>৪৮টি ছোট প্রশ্নের উত্তর দিয়ে দেখুন আপনার ঝোঁক কোন দিকে, আর কোথায় আপনি মাঝামাঝি।</p><a class="btn primary" href="#/test">Personality Test শুরু করুন</a></section></article></div></div>';
    const links = app.querySelectorAll(".explore [data-jump]");
    links.forEach(l => l.addEventListener("click", e => { e.preventDefault(); document.getElementById(l.dataset.jump).scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }));
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(l => l.toggleAttribute("aria-current", l.dataset.jump === en.target.id)); }), { rootMargin: "-30% 0px -60% 0px" });
      app.querySelectorAll(".profile-section").forEach(s => io.observe(s));
    }
    if (sec && document.getElementById("sec-" + sec)) setTimeout(() => document.getElementById("sec-" + sec).scrollIntoView(), 0);
  }

  /* ---------- router ---------- */
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    if (parts[0] === "test") test();
    else if (parts[0] === "result") result();
    else if (parts[0] === "preview" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { const c = [(parts[1] || "INFJ").toUpperCase().slice(0, 4)]; result({ code: c[0], pct: { EI: c[0][0] === "E" ? 70 : 30, SN: c[0][1] === "S" ? 70 : 30, TF: c[0][2] === "T" ? 70 : 30, JP: c[0][3] === "J" ? 70 : 30 } }); app.insertAdjacentHTML("afterbegin", '<nav class="report-nav" style="position:static;margin:16px auto;max-width:1320px">' + Object.keys(T).map(k => '<a href="#/preview/' + k + '"' + (k === c[0] ? ' style="font-weight:700;text-decoration:underline"' : '') + '>' + k + '</a>').join("") + '</nav>'); } /* local-only paid preview */
    else if (parts[0] === "types") types();
    else if (parts[0] === "type") typePage((parts[1] || "").toUpperCase(), parts[2]);
    else home();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
