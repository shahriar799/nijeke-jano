// Build step (no dependencies): node build.mjs
// 1. Injects the homepage HTML into index.html so search engines can read it.
// 2. Writes one static, indexable page per personality type in /types/.
// 3. Writes sitemap.xml and robots.txt.
import fs from "node:fs";
import vm from "node:vm";

const SITE = "https://shahriar799.github.io/nijeke-jano/";
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["types.js", "types-nt.js", "types-nf.js", "types-sj.js", "types-sp.js", "profiles-nt.js", "profiles-nf.js", "profiles-sj.js", "profiles-sp.js", "profiles-deep-a.js", "profiles-deep-b.js", "team.js", "home.js"]) {
  vm.runInContext(fs.readFileSync("js/" + f, "utf8"), ctx);
}
const { TYPES: T, GROUPS: G, LETTERS: L, PROFILE, TEAM, DETAIL } = ctx.window;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const strip = s => String(s).replace(/<[^>]+>/g, "");
const paras = a => a.map(p => "<p>" + p + "</p>").join("");
const pairs = a => '<div class="items">' + a.map(x => '<div class="icard"><h3>' + x[0] + '</h3><p>' + x[1] + '</p></div>').join("") + '</div>';
const SECT = [["intro", "Introduction", "পরিচিতি"], ["think", "How You Think", "আপনি কীভাবে ভাবেন"], ["decide", "How You Make Decisions", "আপনি কীভাবে সিদ্ধান্ত নেন"], ["strengths", "Your Strengths", "আপনার শক্তি"], ["blind", "Your Weaknesses", "আপনার দুর্বলতা"], ["rel", "In Relationships", "সম্পর্কে"], ["work", "In Professional Life", "কাজের জীবনে"], ["team", "In a Team", "দলে আপনি"], ["career", "Career Fit", "যে কাজে স্বাচ্ছন্দ্য পেতে পারেন"], ["growth", "Personal Growth", "নিজেকে গড়ার পথ"], ["misread", "What Others May Misunderstand", "মানুষ যা ভুল বোঝে"], ["end", "A Final Reflection", "শেষ কথা"]];
const body = (code, k) => {
  const P = PROFILE[code], TM = TEAM[code], D = DETAIL[code];
  if (k === "team") return pairs([["দলে আপনার ভূমিকা", TM.role], ["আপনার সাথে কাজ করতে চাইলে", TM.work], ["মতভেদ হলে", TM.conflict]]);
  if (k === "career") return '<p class="muted small">এগুলো উদাহরণ মাত্র। টাইপ দেখে পেশা ঠিক করবেন না; আগ্রহ, দক্ষতা আর সুযোগ এর চেয়ে অনেক বড় বিষয়। একই টাইপের মানুষ সব পেশাতেই আছেন।</p><h3 class="sub">যেসব ক্ষেত্রে স্বাচ্ছন্দ্য পেতে পারেন</h3>' + pairs(D.career.good) + '<h3 class="sub">যেখানে ক্লান্ত লাগতে পারে</h3>' + pairs(D.career.bad);
  if (k === "end") return '<p class="reflection">' + P[k] + "</p>";
  return ["strengths", "blind", "growth", "misread"].includes(k) ? pairs(P[k]) : '<div class="prose">' + paras(P[k]) + "</div>";
};
// mega menu under "Personality Types": hrefFor(code) decides where each card points
const mega = (hrefFor, allHref) => `<div class="mega" data-r="types"><button class="mega-btn" type="button" aria-expanded="false" aria-controls="mega-panel">Personality Types</button><div class="mega-panel" id="mega-panel" hidden>${Object.keys(G).map(k => `<section class="mega-group" style="--g:var(--color-${k.toLowerCase()});--gt:var(--color-${k.toLowerCase()}-tint)"><h3>${G[k].en}</h3><p>${G[k].line}</p><div class="mega-grid">${G[k].types.map(c => `<a class="mega-card" href="${hrefFor(c)}"><b>${T[c].name}</b><span>${c}</span></a>`).join("")}</div></section>`).join("")}<a class="mega-all" href="${allHref}">সব টাইপ ছবিসহ এক পাতায় দেখুন</a></div></div>`;
const ver = "31";
// creator bar at the very end of every page; the menu's "Buy Me a Coffee" scrolls here
const maker = up => `<section class="maker" id="coffee" aria-labelledby="maker-h"><div class="maker-text"><p class="maker-k">নির্মাতা</p><h2 id="maker-h">শাহরিয়ার</h2><dl class="maker-rows"><div><dt>My Portfolio</dt><dd><a href="https://shahriar799.github.io/" target="_blank" rel="noopener">shahriar799.github.io</a></dd></div><div><dt><svg class="cup" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16 M8 3.5c0 1.2 1 1.3 1 2.5 M12 3.5c0 1.2 1 1.3 1 2.5"/></svg>Buy Me a Coffee</dt><dd><span class="coffee-why">সাইটটা সবার জন্য ফ্রি। কাজে লাগলে এক কাপ কফির দাম পাঠিয়ে পাশে থাকতে পারেন।</span>বিকাশ (Send Money): <b class="code">01314624969</b></dd></div><div><dt>Contact</dt><dd class="maker-links"><a href="https://www.facebook.com/siyama.sahariyara.289749" target="_blank" rel="noopener">Facebook</a><a href="https://wa.me/8801314624969" target="_blank" rel="noopener">WhatsApp</a></dd></div></dl></div><span class="maker-photo"><img src="${up}images/siam.webp" alt="শাহরিয়ার, সাদা শার্ট আর নীল টাই পরা" width="360" height="477" loading="lazy"></span></section>`;
const footer = up => `<footer><div class="wrap"><p class="foot-types"><a href="${up}types/">সব Personality Type এক নজরে</a></p>${maker(up)}</div></footer>`;

function shell({ title, desc, url, image, imgW, imgH, main, depth }) {
  const up = depth ? "../" : "";
  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="${imgW}">
<meta property="og:image:height" content="${imgH}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="preload" href="${up}fonts/kalpurush.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="${up}style.css?v=${ver}">
</head>
<body>
<header class="bar"><div class="wrap"><a class="mark" href="${up}index.html#/">নিজেকে জানো</a>
<nav class="nav" aria-label="প্রধান"><a href="${up}index.html#/">Home</a><a href="${up}index.html#/test">Personality Test</a>${mega(c => up + "types/" + c.toLowerCase() + ".html", up + "types/")}<a href="${up}index.html#/result">My Result</a><a href="#coffee" class="coffee-link"><svg class="cup" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16 M8 3.5c0 1.2 1 1.3 1 2.5 M12 3.5c0 1.2 1 1.3 1 2.5"/></svg>Buy Me a Coffee</a></nav></div></header>
<main>${main}</main>
${footer(up)}
<script src="${up}js/menu.js?v=${ver}"></script>
</body>
</html>
`;
}

fs.mkdirSync("types", { recursive: true });
const codes = Object.keys(T);
for (const code of codes) {
  const t = T[code], P = PROFILE[code], g = t.g.toLowerCase(), lc = code.toLowerCase();
  if (!P) throw new Error("missing profile " + code);
  for (const s of SECT) if (!["team", "career"].includes(s[0]) && (!P[s[0]] || !P[s[0]].length)) throw new Error(code + " missing " + s[0]);
  if (!TEAM[code] || !DETAIL[code]) throw new Error(code + " missing team/detail");
  const main = `<div class="wrap view" style="--g:var(--color-${g});--gt:var(--color-${g}-tint)">
<p><a class="small" href="./">সব Personality Type</a></p>
<section class="type-head"><div class="type-id"><span class="type-art"><img src="../images/${code}.webp" alt="${esc(t.name)} চরিত্রের ছবি" width="640" height="1147"></span><div><p class="muted">${G[t.g].en}</p><h1>${t.name}</h1><div class="typecode code">${code}</div><p class="lead">${t.tag}</p></div></div>
<dl class="letters">${code.split("").map(ch => `<div><dt><b class="code">${ch}</b> ${L[ch][0]}</dt><dd>${L[ch][1]}</dd></div>`).join("")}</dl></section>
<nav class="report-nav" aria-label="এই পাতার অংশ">${SECT.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join("")}</nav>
<p class="oneline"><span>এক লাইনে</span>${TEAM[code].line}</p>
${SECT.map(s => `<section class="profile-section" id="${s[0]}"><h2>${s[1]}</h2><p class="sub-bn">${s[2]}</p>${body(code, s[0])}</section>`).join("\n")}
<section class="hook"><h2>আপনি কি ${t.name}?</h2><p>৪৮টি ছোট প্রশ্নের উত্তর দিয়ে দেখুন আপনার ঝোঁক কোন দিকে, আর কোথায় আপনি মাঝামাঝি।</p><a class="btn primary" href="../index.html#/test">Personality Test শুরু করুন</a></section>
</div>`;
  const desc = strip(P.intro[0]).slice(0, 155);
  fs.writeFileSync(`types/${lc}.html`, shell({ title: `${t.name} (${code}) Personality Type | নিজেকে জানো`, desc, url: `${SITE}types/${lc}.html`, image: `${SITE}images/og-${code}.jpg`, imgW: 1200, imgH: 630, main, depth: 1 }));
}

const list = `<div class="wrap view"><h1>Personality Types</h1><p class="lead" style="margin:12px 0 32px">চারটি মাত্রার দুটি করে দিক থেকে ১৬টি সম্ভাব্য টাইপ, চারটি দলে ভাগ করা। নাম শুধু পরিচয়ের সুবিধার জন্য; প্রতিটা টাইপ একটা প্রবণতা, খাঁচা না।</p>
${Object.keys(G).map(k => `<section class="group" style="--g:var(--color-${k.toLowerCase()})"><h2>${G[k].en}</h2><p class="group-line">${G[k].line}</p><div class="tgrid">${G[k].types.map(c => `<a class="tcard" style="--g:var(--color-${T[c].g.toLowerCase()});--gt:var(--color-${T[c].g.toLowerCase()}-tint)" href="${c.toLowerCase()}.html"><span class="tart"><img src="../images/${c}.webp" alt="" width="640" height="1147" loading="lazy"></span><span class="tbody"><span class="tname">${T[c].name}</span><span class="code">${c}</span><span class="ttag">${T[c].tag}</span><span class="tmore">পুরো প্রোফাইল পড়ুন</span></span></a>`).join("")}</div></section>`).join("\n")}
</div>`;
fs.writeFileSync("types/index.html", shell({ title: "১৬টি Personality Type | নিজেকে জানো", desc: "১৬টি Personality Type-এর বাংলা বর্ণনা: চিন্তা, সিদ্ধান্ত, শক্তি, সম্পর্ক, কাজ আর নিজেকে গড়ার পথ।", url: `${SITE}types/`, image: `${SITE}images/og.jpg`, imgW: 1200, imgH: 630, main: list, depth: 1 }));

let idx = fs.readFileSync("index.html", "utf8");
idx = idx.replace(/<!--mega-->[\s\S]*?<!--\/mega-->|<a href="#\/types" data-r="types">Personality Types<\/a>/, "<!--mega-->" + mega(c => "#/type/" + c, "#/types") + "<!--/mega-->");
idx = idx.replace(/<main id="app">[\s\S]*?<\/main>/, '<main id="app"><!--home-->' + ctx.window.HOME_HTML + "</main>");
idx = idx.replace(/<footer>[\s\S]*?<\/footer>/, footer(""));
fs.writeFileSync("index.html", idx);

const urls = [SITE, SITE + "types/", ...codes.map(c => `${SITE}types/${c.toLowerCase()}.html`)];
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log("built", codes.length, "type pages, index, sitemap, robots");
