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
  const pairs = a => '<dl class="pairs">' + a.map(x => "<dt>" + x[0] + "</dt><dd>" + x[1] + "</dd>").join("") + "</dl>";

  function setNav(r) {
    document.querySelectorAll(".nav a").forEach(a => { if (a.dataset.r === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  }
  function typeCard(c) {
    const t = T[c];
    return '<a class="tcard" style="--g:' + gvar(t.g) + ';--gt:' + gtint(t.g) + '" href="#/type/' + c + '"><span class="tart"><img src="images/' + c + '.webp" alt="" width="640" height="1147" loading="lazy"></span><span class="tname">' + t.name + '</span><span class="code">' + c + '</span></a>';
  }

  /* ---------- home ---------- */
  function home() {
    setNav("home");
    const done = store.get("result", null);
    app.innerHTML =
      '<div class="wrap view">' +
      '<section class="hero"><div><h1>আপনি কেন এমন?</h1>' +
      '<p class="lead">কেউ ভিড়ে প্রাণ পান, কেউ একা থেকে। কেউ যুক্তিতে চলেন, কেউ মনের কথায়। মানুষের এই পার্থক্যগুলোর একটা মানচিত্র আছে, তার নাম Personality Type।</p>' +
      '<div class="row"><a class="btn primary" href="#/test">' + (done ? "আবার Personality Test দিন" : "Personality Test দিন") + '</a>' +
      (done ? '<a class="btn" href="#/result">আমার ফলাফল দেখুন</a>' : '<a class="btn" href="#/types">Personality Types দেখুন</a>') + '</div></div>' +
      '<figure class="hero-art"><img src="images/hero-crop.webp" alt="ছাদে পাঁচ বন্ধু, প্রত্যেকে নিজের মতো: কেউ বই পড়ছে, কেউ গল্প করছে, কেউ ছবি তুলছে, কেউ চা ঢালছে" width="1008" height="812"></figure></section>' +

      '<section class="section story"><h2>একটা বিয়েবাড়ি, হঠাৎ লোডশেডিং</h2>' +
      '<p class="lead">খাবার পরিবেশনের ঠিক আগে কারেন্ট চলে গেল। অন্ধকারে চারজন মানুষ চার রকম কাজ করলেন।</p><figure class="story-art"><img src="images/story.webp" alt="লোডশেডিংয়ে বিয়েবাড়ি: চারজন মানুষ চার রকম কাজ করছেন" width="1600" height="893" loading="lazy"></figure><div class="four">' +
      [["SJ", "একজন সোজা জেনারেটরের দিকে গেলেন", "কে কোথায় মোমবাতি আনবে, কে খাবার ঢেকে রাখবে, এক মিনিটে সব ঠিক করে দিলেন।"],
       ["SP", "একজন মোবাইলের ফ্ল্যাশ জ্বেলে হাসি-ঠাট্টা শুরু করলেন", "অন্ধকারটাই হয়ে গেল অনুষ্ঠানের সবচেয়ে মজার মুহূর্ত।"],
       ["NF", "একজন খেয়াল করলেন কনের মা চিন্তায় কাঁপছেন", "চুপচাপ পাশে গিয়ে বসলেন, হাত ধরলেন, বললেন সব ঠিক হয়ে যাবে।"],
       ["NT", "একজন ভাবছিলেন জেনারেটর কেন নিজে থেকে চালু হলো না", "আর পরের অনুষ্ঠানে এমন যেন না হয়, তার একটা উপায় মাথায় সাজিয়ে ফেললেন।"]]
        .map(s => '<div class="who" style="--g:' + gvar(s[0]) + '"><span class="tag-en">' + G[s[0]].en + '</span><h3>' + s[1] + '</h3><p class="muted">' + s[2] + '</p></div>').join("") +
      '</div><p class="punch">কেউ ভুল করেননি। চারজনই কাজের মানুষ, শুধু আলাদা ধরনের। আপনি কোনজন?</p></section>' +

      '<section class="section split"><div><h2>MBTI কী?</h2></div><div class="prose">' +
      '<p>১৯২১ সালে সুইস মনোবিজ্ঞানী কার্ল ইয়ুং লিখেছিলেন, মানুষ জন্ম থেকেই কয়েকটা ভিন্ন ধারায় ভাবে আর অনুভব করে। কেউ বাইরের জগৎ থেকে শক্তি পায়, কেউ ভেতরের জগৎ থেকে।</p>' +
      '<p>সেই ধারণা পড়ে মুগ্ধ হয়েছিলেন আমেরিকার এক মা আর মেয়ে, Katharine Cook Briggs আর Isabel Briggs Myers। দ্বিতীয় বিশ্বযুদ্ধের সময় তাঁরা ভাবলেন, মানুষ যদি নিজের ধরন জানে, তাহলে নিজের জন্য সঠিক কাজটা বেছে নিতে পারবে। সেখান থেকেই জন্ম নিল Myers-Briggs Type Indicator, সংক্ষেপে MBTI।</p>' +
      '<p>আজ এটা পৃথিবীর সবচেয়ে পরিচিত পার্সোনালিটি কাঠামোগুলোর একটি। চারটি প্রশ্নের উত্তরে চারটি অক্ষর, আর তা থেকে ১৬ রকম মানুষ। আমরা এর সাথে যোগ করেছি পঞ্চম একটা মাত্রা: চাপ আপনি কীভাবে সামলান।</p></div></section>' +

      '<section class="section"><h2>চারটি অক্ষর, আর একটি শেষ চিহ্ন</h2><p class="lead">আপনার টাইপ দেখতে এমন: <b class="code">INFJ-T</b>। প্রতিটা অক্ষর একটা প্রশ্নের উত্তর।</p><div class="dims">' +
      [["E / I", "শক্তি কোথা থেকে আসে", "মানুষের ভিড় থেকে, নাকি একান্ত সময় থেকে"],
       ["S / N", "তথ্য কীভাবে নেন", "চোখে দেখা বাস্তব, নাকি পেছনের অর্থ আর সম্ভাবনা"],
       ["T / F", "সিদ্ধান্ত কীভাবে নেন", "যুক্তি আর ন্যায্যতা, নাকি মানুষ আর মূল্যবোধ"],
       ["J / P", "জীবন কীভাবে চালান", "পরিকল্পনা মেনে, নাকি মুহূর্তে মানিয়ে নিয়ে"],
       ["A / T", "চাপ কীভাবে সামলান", "স্থির আত্মবিশ্বাসে, নাকি নিজের ওপর কড়া হয়ে"]]
        .map(d => '<div class="dim"><b class="code">' + d[0] + '</b><h3>' + d[1] + '</h3><p class="muted">' + d[2] + '</p></div>').join("") +
      '</div></section>' +

      '<section class="section"><h2>পরীক্ষা শেষে আপনি যা পাবেন</h2><div class="gets">' +
      [["আপনার Personality Type", "চার অক্ষর আর শেষ চিহ্নের মানে, প্রতিটা মাত্রায় আপনি কতটা কোন দিকে।"],
       ["Career Paths", "কোন কাজে আপনি সহজে ভালো করবেন, আর কোন কাজ ধীরে ধীরে আপনাকে ক্ষয় করবে।"],
       ["Relationships", "প্রেমে, বন্ধুত্বে আপনি কেমন, আর কাদের সাথে আপনার বেশি মেলে।"],
       ["Personal Growth", "আপনার ধরনের মানুষ সাধারণত কোথায় আটকে যায়, আর বের হওয়ার পথ।"],
       ["What Makes You Dangerous", "আপনার সেই শক্তি, যেটা মানুষ প্রথমে দেখতে পায় না।"],
       ["আপনার মতো ১৫ জন", "ইতিহাসের বিখ্যাত মানুষ আর সিনেমা-বইয়ের চরিত্র, যাঁদের সাথে আপনার মিল।"],
       ["কী দেখবেন, কী পড়বেন", "আপনার মনের সাথে মেলে এমন সিনেমা, সিরিজ আর বই।"]]
        .map(x => '<div class="get"><h3>' + x[0] + '</h3><p class="muted">' + x[1] + '</p></div>').join("") +
      '</div></section>' +

      '<section class="section split"><div><p class="quote">"নিজেকে জানো।"</p><figure class="delphi-art"><img src="images/delphi.webp" alt="ভোরের আলোয় ডেলফির প্রাচীন মন্দিরের ধ্বংসাবশেষ" width="1600" height="893" loading="lazy"></figure></div><div class="prose">' +
      '<p>প্রাচীন গ্রিসের ডেলফির মন্দিরের দেয়ালে খোদাই করা ছিল এই দুটি শব্দ। সক্রেটিস সারাজীবন এই কথাটাকেই দর্শনের শুরু বলে মানতেন।</p>' +
      '<p>নিজেকে জানলে বোঝা যায় কোথায় চেষ্টা দিলে ফল আসবে, কোথায় বারবার আটকে যাচ্ছেন। বোঝা যায় কাছের মানুষটা কেন আপনার মতো ভাবে না। আর সবচেয়ে বড় কথা, নিজের অনেক তথাকথিত দোষকে আপনি নতুন চোখে দেখতে শেখেন।</p></div></section>' +

      '<section class="section"><h2>কীভাবে কাজ করে</h2><ol class="steps">' +
      '<li><h3>প্রায় ১০ মিনিট</h3><p class="muted">ছোট ছোট প্রশ্ন, প্রতিটার উত্তর একটা ক্লিকে। প্রথমে যা মনে আসে, সেটাই বাছুন।</p></li>' +
      '<li><h3>সাথে সাথে ফলাফল</h3><p class="muted">আপনার টাইপ, প্রতিটা মাত্রার শতাংশ আর মূল বৈশিষ্ট্য, বিনামূল্যে।</p></li>' +
      '<li><h3>চাইলে পুরো রিপোর্ট</h3><p class="muted">ক্যারিয়ার থেকে বইয়ের তালিকা পর্যন্ত সবকিছু, এক কাপ চায়ের চেয়েও কম দামে।</p></li>' +
      '</ol><div class="row" style="margin-top:40px"><a class="btn primary" href="#/test">Personality Test দিন</a></div></section>' +
      '<section class="section"><div class="note"><h3>একটি সৎ কথা</h3><p>এই পরীক্ষা নিজেকে বোঝার একটা আয়না, ভাগ্য বলার যন্ত্র না। কোনো মাত্রায় ফলাফল ৫০-এর কাছাকাছি এলে বুঝবেন আপনি দুই দিকেরই মানুষ। মানুষ চারটা অক্ষরের চেয়ে অনেক বড়।</p></div></section>' +
      '</div>';
  }

  /* ---------- test ---------- */
  function test() {
    setNav("test");
    const ans = store.get("answers", {}) || {};
    let page = Math.min(store.get("page", 0), PAGES - 1);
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
        ans[id] = val; store.set("answers", ans);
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
      if (prev) prev.addEventListener("click", () => { page--; store.set("page", page); render(); window.scrollTo(0, 0); });
      document.getElementById("next").addEventListener("click", () => {
        const missing = qs.filter(q => ans[q.id] === undefined);
        if (missing.length) {
          document.getElementById("err").textContent = "এই ধাপের " + bn(missing.length) + "টি প্রশ্নের উত্তর বাকি আছে।";
          document.getElementById("q-" + missing[0].id).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
          return;
        }
        if (page < PAGES - 1) { page++; store.set("page", page); render(); window.scrollTo(0, 0); } else finish();
      });
    }

    function finish() {
      const sum = {}, n = {};
      Q.forEach(q => { sum[q.k] = (sum[q.k] || 0) + ans[q.id] * q.s; n[q.k] = (n[q.k] || 0) + 1; });
      const pct = {};
      Object.keys(sum).forEach(k => { pct[k] = Math.round((sum[k] + 3 * n[k]) / (6 * n[k]) * 100); });
      const code = (pct.EI >= 50 ? "E" : "I") + (pct.SN >= 50 ? "S" : "N") + (pct.TF >= 50 ? "T" : "F") + (pct.JP >= 50 ? "J" : "P");
      store.set("result", { code: code, at: pct.AT >= 50 ? "A" : "T", pct: pct });
      store.del("answers"); store.del("page"); store.del("paid");
      location.hash = "#/result";
    }
  }

  /* ---------- result ---------- */
  const REPORT = [["career", "Career Paths"], ["growth", "Personal Growth"], ["rel", "Relationships"], ["danger", "What Makes You Dangerous"], ["people", "আপনার মতো ১৫ জন"], ["watch", "What to Watch"], ["library", "Personal Library"]];

  function result() {
    setNav("result");
    const r = store.get("result", null);
    if (!r) {
      app.innerHTML = '<div class="wrap view"><h1>এখনো কোনো ফলাফল নেই</h1><p class="lead" style="margin:16px 0 24px">Personality Test শেষ করলেই এখানে আপনার টাইপ আর রিপোর্ট দেখাবে।</p><a class="btn primary" href="#/test">Personality Test দিন</a></div>';
      return;
    }
    const t = T[r.code], g = G[t.g], d = DETAIL[r.code], full = FULL[r.code], paid = store.get("paid", false);
    const dims = [["EI", "E", "I"], ["SN", "S", "N"], ["TF", "T", "F"], ["JP", "J", "P"], ["AT", "A", "T2"]];
    const bars = dims.map(x => {
      const p = r.pct[x[0]], a = L[x[1]], b = L[x[2]];
      return '<div class="bar-row"><div class="lbl"><span' + (p >= 50 ? ' class="win"' : '') + '>' + a[0] + ' ' + bn(p) + '%</span><span' + (p < 50 ? ' class="win"' : '') + '>' + bn(100 - p) + '% ' + b[0] + '</span></div>' +
        '<div class="track"><span style="transform-origin:' + (p >= 50 ? "left" : "right") + ';transform:scaleX(' + (Math.max(p, 100 - p) / 100) + ')"></span></div></div>';
    }).join("");
    const close = dims.filter(x => Math.abs(r.pct[x[0]] - 50) <= 5).map(x => x[0].split("").join("/"));

    let html = '<div class="wrap view" style="--g:' + gvar(t.g) + ';--gt:' + gtint(t.g) + '">' +
      '<section class="res-head"><div><span class="res-art">' + '<img src="images/' + r.code + '.webp" alt="' + t.name + ' চরিত্রের ছবি" width="640" height="1147">' + '</span><p class="muted">আপনার Personality Type</p><div class="typecode code">' + r.code + '-' + r.at + '</div>' +
      '<h1>' + t.name + '</h1><p class="lead">' + t.tag + '</p><p class="muted small">' + g.en + ' দলের সদস্য</p></div>' +
      '<div class="card bars">' + bars + '</div></section>' +
      (close.length ? '<div class="note" style="margin-bottom:32px"><b>খেয়াল করুন:</b> ' + close.join(", ") + ' মাত্রায় আপনার ফলাফল প্রায় সমান। এই দিকে আপনি দুই ধরনেরই মানুষ, অবস্থা বুঝে বদলান।</div>' : '') +
      '<section class="block"><h2>আপনার টাইপ যা বলে</h2><div class="prose">' + (d ? paras(d.intro.slice(0, 2)) : '<p>' + t.intro + '</p>') + '</div>' +
      '<p style="margin-top:16px"><a href="#/type/' + r.code + '">' + t.name + ' (' + r.code + ') সম্পর্কে বিস্তারিত পড়ুন</a></p></section>' +
      '<section class="block"><h2>শেষের -' + r.at + ' মানে কী</h2><div class="prose"><p>' + window.AT_TEXT[r.at] + '</p></div></section>' +
      '<section class="block grid2"><div class="card"><h3>আপনার শক্তি</h3><ul class="list">' + t.str.map(s => '<li>' + s + '</li>').join("") + '</ul></div>' +
      '<div class="card"><h3>যেখানে সাবধান থাকবেন</h3><ul class="list">' + t.weak.map(s => '<li>' + s + '</li>').join("") + '</ul></div></section>';

    if (!full || !d) {
      html += '';
    } else if (!paid) {
      html += '<section class="block teaser"><span class="lock-tag">পুরো রিপোর্ট থেকে একটু</span><h2>What Makes You Dangerous</h2><div class="prose"><p>' + full.dangerous[0] + '</p></div>' +
        '<div class="locked" aria-hidden="true"><div class="blur prose"><p>' + full.dangerous[1] + '</p><p>' + full.dangerous[2] + '</p></div></div></section>' +
        '<section class="hook"><h2>মিলে যাচ্ছে, তাই না?</h2><p>পুরো রিপোর্টে আপনার জন্য সাতটি অংশ:</p><ul class="hook-list">' +
        REPORT.map(x => '<li>' + x[1] + '</li>').join("") + '</ul><button class="btn primary" type="button" id="unlock">পুরো রিপোর্ট খুলুন, মাত্র ৳৯</button><p class="small">এক কাপ চায়ের চেয়েও কম।</p></section>';
    } else {
      html += '<nav class="report-nav" aria-label="রিপোর্টের অংশ">' + REPORT.map(x => '<a href="#rep-' + x[0] + '" data-jump="rep-' + x[0] + '">' + x[1] + '</a>').join("") + '</nav>' +
        '<section class="block" id="rep-career"><h2>Career Paths</h2><div class="prose">' + paras(d.career.p) + '</div><div class="grid2" style="margin-top:24px"><div><h3>যে কাজে ভালো করবেন</h3>' + pairs(d.career.good) + '</div><div><h3>যে কাজে কষ্ট পাবেন</h3>' + pairs(d.career.bad) + '</div></div></section>' +
        '<section class="block" id="rep-growth"><h2>Personal Growth</h2><p class="muted" style="margin-bottom:16px">আপনার ' + r.code + '-' + r.at + ' ফলাফলের জন্য ছয়টি ধাপ।</p><ol class="steps-list">' + full.growth.map(x => '<li><h3>' + x[0] + '</h3><p>' + x[1] + '</p></li>').join("") + '</ol></section>' +
        '<section class="block" id="rep-rel"><h2>Relationships</h2><div class="prose">' + paras(d.love) + paras(d.friends.slice(0, 2)) + '</div></section>' +
        '<section class="block danger" id="rep-danger"><h2>What Makes You Dangerous</h2><ol class="danger-list">' + full.dangerous.map(x => '<li>' + x + '</li>').join("") + '</ol></section>' +
        '<section class="block" id="rep-people"><h2>আপনার মতো ১৫ জন</h2><p class="muted small" style="margin-bottom:12px">বাস্তব আর কাল্পনিক। এঁদের টাইপ ভক্ত ও লেখকদের প্রচলিত ধারণা; কেউ নিজে পরীক্ষা দিয়ে প্রমাণ করেননি।</p><div class="people">' +
        full.figures.map((f, i) => '<div class="person"><span class="n">' + bn(i + 1) + '</span><div><b>' + f[0] + '</b> <span class="kind">' + f[1] + '</span><p class="muted">' + f[2] + '</p></div></div>').join("") + '</div></section>' +
        '<section class="block" id="rep-watch"><h2>What to Watch</h2><div class="shelf">' + full.watch.map(w => '<div class="item"><span class="kind">' + w[1] + '</span><h3>' + w[0] + '</h3><p class="muted">' + w[2] + '</p></div>').join("") + '</div></section>' +
        '<section class="block" id="rep-library"><h2>Personal Library</h2><div class="shelf">' + full.library.map(b => '<div class="item"><span class="kind">' + b[1] + '</span><h3>' + b[0] + '</h3><p class="muted">' + b[2] + '</p></div>').join("") + '</div></section>';
    }
    html += '<div class="share"><a class="btn" id="fb" target="_blank" rel="noopener">Facebook-এ শেয়ার করুন</a><button class="btn" type="button" id="copy">লিংক কপি করুন</button><button class="btn" type="button" id="redo">আবার Personality Test দিন</button></div></div>';
    app.innerHTML = html;

    const shareUrl = location.href.split("#")[0] + "#/type/" + r.code;
    document.getElementById("fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(shareUrl);
    document.getElementById("copy").addEventListener("click", e => {
      const b = e.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(shareUrl) : Promise.reject()).then(() => { b.textContent = "কপি হয়েছে"; }, () => { b.textContent = shareUrl; });
    });
    document.getElementById("redo").addEventListener("click", () => { store.del("result"); store.del("paid"); store.del("answers"); store.del("page"); location.hash = "#/test"; });
    const u = document.getElementById("unlock");
    if (u) u.addEventListener("click", openPay);
    app.querySelectorAll("[data-jump]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); document.getElementById(a.dataset.jump).scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }));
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

  function typePage(code, sec) {
    setNav("types");
    const t = T[code];
    if (!t) { types(); return; }
    const d = DETAIL[code];
    const mine = (store.get("result", null) || {}).code === code;
    const list = d ? SECTIONS : [["intro", "Introduction"]];
    const cur = list.find(s => s[0] === sec) ? sec : "intro";
    const idx = list.findIndex(s => s[0] === cur);
    let body;
    if (!d) {
      body = '<h2>Introduction</h2><div class="prose"><p>' + t.intro + '</p></div><div class="grid2" style="margin-top:24px"><div class="card"><h3>শক্তি</h3><ul class="list">' + t.str.map(s => '<li>' + s + '</li>').join("") + '</ul></div><div class="card"><h3>দুর্বলতা</h3><ul class="list">' + t.weak.map(s => '<li>' + s + '</li>').join("") + '</ul></div></div>' +
        '<div class="note" style="margin-top:32px">এই টাইপের বিস্তারিত অংশগুলো (Relationships, Career Paths, Workplace Habits ইত্যাদি) লেখা চলছে।</div>';
    } else {
      const title = list[idx][1];
      if (cur === "sw") body = '<h2>' + title + '</h2><h3 class="sub">শক্তি</h3>' + pairs(d.sw.s) + '<h3 class="sub">দুর্বলতা</h3>' + pairs(d.sw.w);
      else if (cur === "career") body = '<h2>' + title + '</h2><div class="prose">' + paras(d.career.p) + '</div><h3 class="sub">যে কাজে ভালো করবেন</h3>' + pairs(d.career.good) + '<h3 class="sub">যে কাজ এড়িয়ে চলবেন</h3>' + pairs(d.career.bad);
      else body = '<h2>' + title + '</h2><div class="prose">' + paras(d[cur]) + '</div>';
      const nx = list[idx + 1];
      body += '<div class="pager">' + (idx > 0 ? '<a class="btn" href="#/type/' + code + '/' + list[idx - 1][0] + '">' + list[idx - 1][1] + '</a>' : '<span></span>') +
        (nx ? '<a class="btn primary" href="#/type/' + code + '/' + nx[0] + '">পরের অংশ: ' + nx[1] + '</a>' : '<a class="btn primary" href="#/test">Personality Test দিন</a>') + '</div>';
    }
    app.innerHTML = '<div class="wrap view" style="--g:' + gvar(t.g) + ';--gt:' + gtint(t.g) + '">' +
      '<p><a href="#/types" class="small">Personality Types-এ ফিরে যান</a></p>' +
      '<section class="type-head"><div class="type-id"><span class="type-art">' + '<img src="images/' + code + '.webp" alt="' + t.name + ' চরিত্রের ছবি" width="640" height="1147">' + '</span><div><p class="muted">' + G[t.g].en + (mine ? ', এটাই আপনার টাইপ' : '') + '</p><h1>' + t.name + '</h1><div class="typecode code">' + code + '</div><p class="lead">' + t.tag + '</p></div></div>' +
      '<dl class="letters">' + code.split("").map(ch => '<div><dt><b class="code">' + ch + '</b> ' + L[ch][0] + '</dt><dd>' + L[ch][1] + '</dd></div>').join("") + '</dl></section>' +
      '<div class="type-body"><nav class="explore" aria-label="Explore this type"><h2>Explore This Type</h2>' +
      list.map(s => '<a href="#/type/' + code + '/' + s[0] + '"' + (s[0] === cur ? ' aria-current="page"' : '') + '>' + s[1] + '</a>').join("") + '</nav>' +
      '<article class="type-article">' + body + '</article></div></div>';
  }

  /* ---------- router ---------- */
  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    if (parts[0] === "test") test();
    else if (parts[0] === "result") result();
    else if (parts[0] === "types") types();
    else if (parts[0] === "type") typePage((parts[1] || "").toUpperCase(), parts[2]);
    else home();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
