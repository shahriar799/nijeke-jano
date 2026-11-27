// Build step (no dependencies): node build.mjs
// 1. Injects the homepage HTML into index.html so search engines can read it.
// 2. Writes one static, indexable page per personality type in /types/.
// 3. Writes sitemap.xml and robots.txt.
import fs from "node:fs";
import vm from "node:vm";

const SITE = "https://shahriar799.github.io/nijeke-jano/";
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["types.js", "types-nt.js", "types-nf.js", "types-sj.js", "types-sp.js", "profiles-nt.js", "profiles-nf.js", "profiles-sj.js", "profiles-sp.js", "home.js"]) {
  vm.runInContext(fs.readFileSync("js/" + f, "utf8"), ctx);
}
const { TYPES: T, GROUPS: G, LETTERS: L, PROFILE } = ctx.window;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const strip = s => String(s).replace(/<[^>]+>/g, "");
const paras = a => a.map(p => "<p>" + p + "</p>").join("");
const pairs = a => '<dl class="pairs">' + a.map(x => "<dt>" + x[0] + "</dt><dd>" + x[1] + "</dd>").join("") + "</dl>";
const SECT = [["intro", "Introduction", "পরিচিতি"], ["think", "How You Think", "আপনি কীভাবে ভাবেন"], ["decide", "How You Make Decisions", "আপনি কীভাবে সিদ্ধান্ত নেন"], ["strengths", "Your Strengths", "আপনার শক্তি"], ["blind", "Your Blind Spots", "যেখানে চোখ এড়িয়ে যায়"], ["rel", "In Relationships", "সম্পর্কে"], ["work", "In Professional Life", "কাজের জীবনে"], ["growth", "Personal Growth", "নিজেকে গড়ার পথ"], ["misread", "What Others May Misunderstand", "মানুষ যা ভুল বোঝে"], ["end", "A Final Reflection", "শেষ কথা"]];
const body = (P, k) => k === "end" ? '<p class="reflection">' + P[k] + "</p>" : ["strengths", "blind", "growth", "misread"].includes(k) ? pairs(P[k]) : '<div class="prose">' + paras(P[k]) + "</div>";
const ver = "8";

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
<link rel="preload" href="${up}fonts/kalpurush.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="${up}style.css?v=${ver}">
</head>
<body>
<header class="bar"><div class="wrap"><a class="mark" href="${up}index.html#/">নিজেকে জানো</a>
<nav class="nav" aria-label="প্রধান"><a href="${up}index.html#/">Home</a><a href="${up}index.html#/test">Personality Test</a><a href="${up}types/" aria-current="page">Personality Types</a><a href="${up}index.html#/result">My Result</a></nav></div></header>
<main>${main}</main>
<footer><div class="wrap"><p>নিজেকে জানো একটি MBTI-অনুপ্রাণিত আত্ম-অনুসন্ধানের পরীক্ষা, অফিসিয়াল MBTI না। এটা মনোবৈজ্ঞানিক রোগনির্ণয় বা চাকরি বাছাইয়ের মাপকাঠি না।</p></div></footer>
</body>
</html>
`;
}

fs.mkdirSync("types", { recursive: true });
const codes = Object.keys(T);
for (const code of codes) {
  const t = T[code], P = PROFILE[code], g = t.g.toLowerCase(), lc = code.toLowerCase();
  if (!P) throw new Error("missing profile " + code);
  for (const s of SECT) if (!P[s[0]] || !P[s[0]].length) throw new Error(code + " missing " + s[0]);
  const main = `<div class="wrap view" style="--g:var(--color-${g});--gt:var(--color-${g}-tint)">
<p><a class="small" href="./">সব Personality Type</a></p>
<section class="type-head"><div class="type-id"><span class="type-art"><img src="../images/${code}.webp" alt="${esc(t.name)} চরিত্রের ছবি" width="640" height="1147"></span><div><p class="muted">${G[t.g].en}</p><h1>${t.name}</h1><div class="typecode code">${code}</div><p class="lead">${t.tag}</p></div></div>
<dl class="letters">${code.split("").map(ch => `<div><dt><b class="code">${ch}</b> ${L[ch][0]}</dt><dd>${L[ch][1]}</dd></div>`).join("")}</dl></section>
<nav class="report-nav" aria-label="এই পাতার অংশ">${SECT.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join("")}</nav>
${SECT.map(s => `<section class="profile-section" id="${s[0]}"><h2>${s[1]}</h2><p class="sub-bn">${s[2]}</p>${body(P, s[0])}</section>`).join("\n")}
<section class="hook"><h2>আপনি কি ${t.name}?</h2><p>৬০টি ছোট প্রশ্নের উত্তর দিয়ে দেখুন আপনার ঝোঁক কোন দিকে, আর কোথায় আপনি মাঝামাঝি।</p><a class="btn primary" href="../index.html#/test">Personality Test শুরু করুন</a></section>
</div>`;
  const desc = strip(P.intro[0]).slice(0, 155);
  fs.writeFileSync(`types/${lc}.html`, shell({ title: `${t.name} (${code}) Personality Type | নিজেকে জানো`, desc, url: `${SITE}types/${lc}.html`, image: `${SITE}images/og-${code}.jpg`, imgW: 1200, imgH: 630, main, depth: 1 }));
}

const list = `<div class="wrap view"><h1>Personality Types</h1><p class="lead" style="margin:12px 0 32px">চারটি মাত্রার দুটি করে দিক থেকে ১৬টি সম্ভাব্য টাইপ, চারটি দলে ভাগ করা। নাম শুধু পরিচয়ের সুবিধার জন্য; প্রতিটা টাইপ একটা প্রবণতা, খাঁচা না।</p>
${Object.keys(G).map(k => `<section class="group" style="--g:var(--color-${k.toLowerCase()})"><h2>${G[k].en}</h2><p class="group-line">${G[k].line}</p><div class="tgrid">${G[k].types.map(c => `<a class="tcard" style="--g:var(--color-${T[c].g.toLowerCase()});--gt:var(--color-${T[c].g.toLowerCase()}-tint)" href="${c.toLowerCase()}.html"><span class="tart"><img src="../images/${c}.webp" alt="" width="640" height="1147" loading="lazy"></span><span class="tname">${T[c].name}</span><span class="code">${c}</span></a>`).join("")}</div></section>`).join("\n")}
</div>`;
fs.writeFileSync("types/index.html", shell({ title: "১৬টি Personality Type | নিজেকে জানো", desc: "১৬টি Personality Type-এর বাংলা বর্ণনা: চিন্তা, সিদ্ধান্ত, শক্তি, সম্পর্ক, কাজ আর নিজেকে গড়ার পথ।", url: `${SITE}types/`, image: `${SITE}images/og.jpg`, imgW: 1200, imgH: 630, main: list, depth: 1 }));

let idx = fs.readFileSync("index.html", "utf8");
idx = idx.replace(/<main id="app">[\s\S]*?<\/main>/, '<main id="app"><!--home-->' + ctx.window.HOME_HTML + "</main>");
fs.writeFileSync("index.html", idx);

const urls = [SITE, SITE + "types/", ...codes.map(c => `${SITE}types/${c.toLowerCase()}.html`)];
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log("built", codes.length, "type pages, index, sitemap, robots");
