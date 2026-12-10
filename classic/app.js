let ENTRIES = [];

/* Stack ranking by ELO. Seeded from stars (5★ highest); order inside a star
   tier is fixed by the seed. New drinks are placed via chat matchups before
   they are inserted, then seeded here. */
const ELO_SEED = {
  "fresca-citrus-2026-12-01": 1532,
  "v8-energy-peach-mango-2026-11-28": 1524,
  "sparkling-ice-black-raspberry-2026-11-28": 1516,
  "great-value-strawberry-kiwi-electrolyte-mix-2026-12-07": 1512,
  "diet-dr-pepper-2026-12-07": 1510,
  "sparkling-ice-orange-mango-2026-11-28": 1508,
  "sparkling-ice-strawberry-watermelon-2026-12-04": 1428,
  "yuengling-traditional-lager-2026-11-28": 1424,
  "rationale-japanese-style-dry-2026-12-04": 1422,
  "sparkling-ice-lemon-lime-2026-12-02": 1420,
  "sparkling-ice-kiwi-strawberry-2026-11-28": 1416,
  "sierra-nevada-hazy-little-thing-2026-12-07": 1414,
  "sparkling-ice-cherry-limeade-2026-11-28": 1410,
  "vitaminwater-zero-sugar-dragonfruit-power-c-2026-12-08": 1407,
  "twinings-chai-2026-12-01": 1404,
  "coke-zero-cherry-2026-12-01": 1350,
  "office-ice-water-2026-12-02": 1319,
  "twinings-green-tea-2026-12-08": 1300,
  "coors-light-2026-12-07": 1054,
  "bud-light-next-2026-12-01": 1050
};
const eloState = {};
function rankedList(){
  return [...ENTRIES].sort((a,b)=> eloState[b.id]-eloState[a.id] || b.rating-a.rating || b.date.localeCompare(a.date));
}
function stackRank(id){ return rankedList().findIndex(e=>e.id===id) + 1; }
function eloTier(id){
  const rank = stackRank(id), elo = eloState[id];
  if(rank === 1) return "champ";
  if(elo < 1200) return "cold";
  return "";
}
function eloChipHTML(e, opts){
  opts = opts || {};
  const tier = eloTier(e.id);
  const cls = "elo-chip" + (opts.lg ? " elo-chip--lg" : "") + (tier ? " elo-chip--" + tier : "");
  const label = opts.rank ? `STACK #${stackRank(e.id)} · ELO <b>${eloState[e.id]}</b>` : `ELO <b>${eloState[e.id]}</b>`;
  return `<span class="${cls}">${label}</span>`;
}
function cardEloHTML(e){
  const tier = eloTier(e.id);
  const cls = "card-elo" + (tier ? " card-elo--" + tier : "");
  return `<span class="${cls}">#${stackRank(e.id)} · ELO <b>${eloState[e.id]}</b></span>`;
}

const $ = s => document.querySelector(s);
let activeCategory = "All";
let viewMode = "grid";
let currentEntry = null;

function starString(rating){
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  let out = "";
  for(let i=0;i<full;i++) out += "★";
  if(half) out += "½";
  const empty = 5 - full - (half?1:0);
  for(let i=0;i<empty;i++) out += "☆";
  return out;
}
function fmtAvg(nums){
  if(!nums.length) return "—";
  return (nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(1);
}
function renderStats(){
  const total = ENTRIES.length;
  const avg = fmtAvg(ENTRIES.map(e=>e.rating));
  const five = ENTRIES.filter(e=>e.rating===5).length;
  const cats = new Set(ENTRIES.map(e=>e.category)).size;
  const stats = [
    {v: total, l: total===1?"Drink logged":"Drinks logged"},
    {v: avg+" ★", l:"Average rating"},
    {v: five, l:"Perfect 5★"},
    {v: cats, l: cats===1?"Category":"Categories"}
  ];
  $("#heroStats").innerHTML = stats.map(s=>`<div class="stat"><b>${s.v}</b><span>${s.l}</span></div>`).join("");
}
function renderFilters(){
  const cats = ["All", ...new Set(ENTRIES.map(e=>e.category))];
  $("#filters").innerHTML = cats.map(c=>`<button type="button" class="chip" data-cat="${c}" aria-pressed="${c===activeCategory}">${c}</button>`).join("");
  document.querySelectorAll("#filters .chip").forEach(btn=>{
    btn.addEventListener("click",()=>{ activeCategory = btn.dataset.cat; expandRankings(); expandDiary(); renderFilters(); renderRankings(); renderDiary(); });
  });
  updateFiltersClamp();
}
function getFiltered(){
  const q = $("#searchInput").value.trim().toLowerCase();
  const sort = $("#sortSelect").value;
  let list = ENTRIES.filter(e=>{
    const matchesCat = activeCategory==="All" || e.category===activeCategory;
    const hay = (e.fullName+" "+e.brand+" "+e.category+" "+e.tags.join(" ")).toLowerCase();
    return matchesCat && (!q || hay.includes(q));
  });
  if(sort==="newest") list = list.map((x,i)=>({...x,_i:ENTRIES.indexOf(x)})).sort((a,b)=> b.date.localeCompare(a.date) || b._i-a._i);
  if(sort==="rating") list.sort((a,b)=> b.rating-a.rating || b.date.localeCompare(a.date));
  if(sort==="az") list.sort((a,b)=> a.fullName.localeCompare(b.fullName));
  return list;
}
function renderFeatured(){
  const e = ENTRIES.map((x,i)=>({...x,_i:i})).sort((a,b)=> b.date.localeCompare(a.date) || b._i-a._i)[0];
  if(!e) return;
  const entryNum = e._i + 1;
  const bubbles = Array.from({length:14},(_,i)=>{
    const size = 6 + (i%5)*5;
    const left = 4 + (i*6.7)%92;
    const dur = 5 + (i%6);
    const delay = (i*0.55)%4;
    return `<span class="bubble" style="width:${size}px;height:${size}px;left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
  }).join("");
  $("#featuredCard").innerHTML = `
    <div class="featured-media">${e.rating===5 ? '<span class="badge-5">★ PERFECT SCORE</span>' : ''}<div class="bubbles">${bubbles}</div><img src="${e.image}" alt="${e.imageAlt}"></div>
    <div class="featured-body">
      <div class="date-line">${e.dateLabel} · Diary entry #${entryNum}</div>
      <h3>${e.fullName}</h3>
      <div class="brand-line">by ${e.brand} · ${e.category}</div>
      <div class="stars stars-lg" aria-label="Rated ${e.rating} out of 5 stars">${starString(e.rating)} <span style="font-size:15px;color:var(--muted);font-family:'DM Sans',sans-serif;letter-spacing:0">${e.rating.toFixed(1)} / 5</span></div>
      <div style="margin-top:10px">${eloChipHTML(e, {lg:true, rank:true})}</div>
      ${(e.verdict || e.note) ? `<p class="verdict">${e.verdict ? `<strong>${e.verdict}</strong> ` : ''}${e.note}</p>` : ''}
      <div class="tags-row"><div class="tags" id="featuredTags">${e.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div><button type="button" class="tags-more" id="featuredTagsMore" hidden>Show more</button></div>
      <div class="meta-grid">${e.meta.map(m=>`<div class="meta"><span>${m.label}</span><b>${m.value}</b></div>`).join("")}</div>
      <div class="actions">
        <button type="button" class="btn btn-primary" data-open="${e.id}">View entry</button>
        <button type="button" class="btn btn-ghost" data-copy="${e.id}">Copy rating</button>
      </div>
    </div>`;
  bindCardActions();
  setupFeaturedTags();
}
function renderDiary(){
  const list = getFiltered();
  const grid = $("#diaryGrid");
  grid.className = "grid" + (viewMode==="list" ? " list" : "");
  $("#diaryCount").textContent = list.length + (list.length===1 ? " ENTRY" : " ENTRIES");
  $("#emptyState").classList.toggle("show", list.length===0);
  grid.innerHTML = list.map(e=>`
    <article class="card" data-open="${e.id}" tabindex="0" role="button" aria-label="Open ${e.fullName}, rated ${e.rating} stars">
      <div class="card-media"><img src="${e.image}" alt="${e.imageAlt}" loading="lazy"></div>
      <div class="card-body">
        <span class="card-date">${e.dateLabel}</span>
        <h3>${e.fullName}</h3>
        <span class="stars stars-sm card-stars">${starString(e.rating)}</span>
        ${cardEloHTML(e)}
        ${e.note ? `<span class="card-note">${e.note}</span>` : ''}
      </div>
    </article>`).join("");
  bindCardActions();
  enforceGridColumns();
}
function enforceGridColumns(){
  const grid = $("#diaryGrid");
  if(!grid) return;
  if(viewMode !== "grid"){ grid.style.gridTemplateColumns = ""; return; }
  const cards = grid.querySelectorAll(".card");
  if(cards.length < 2) return;
  const a = cards[0].getBoundingClientRect(), b = cards[1].getBoundingClientRect();
  const stacked = Math.abs(a.top - b.top) > 4 || b.left <= a.left;
  if(stacked || grid.style.gridTemplateColumns){
    const cols = window.innerWidth >= 760 ? 3 : 2;
    grid.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
  }
}
function renderRankings(){
  const q = $("#searchInput").value.trim().toLowerCase();
  const ranked = rankedList().filter(e=>{
    if(activeCategory!=="All" && e.category!==activeCategory) return false;
    if(!q) return true;
    const hay = (e.fullName+" "+e.brand+" "+e.category+" "+e.tags.join(" ")).toLowerCase();
    return hay.includes(q);
  });
  $("#rankEmpty").classList.toggle("show", ranked.length===0);
  $("#rankList").innerHTML = ranked.map(e=>{
    const rank = stackRank(e.id);
    return `
    <div class="rank-row">
      <span class="rank-num${rank===1 ? ' rank-num--champ' : ''}">${rank}</span>
      <img class="rank-thumb" src="${e.image}" alt="">
      <div class="rank-info"><b>${e.fullName}</b><span>${e.category} · ${e.dateLabel}</span></div>
      <span class="rank-side"><span class="stars stars-sm">${starString(e.rating)}</span>${eloChipHTML(e)}</span>
    </div>`;
  }).join("");
}
function renderDist(){
  /* Letterboxd-style histogram: ratings run left → right (½★ to 5★),
     bar height = how many drinks landed at that rating. */
  const buckets = [0.5,1,1.5,2,2.5,3,3.5,4,4.5,5];
  const counts = buckets.map(b=> ENTRIES.filter(e=>e.rating===b).length);
  const max = Math.max(1, ...counts);
  const total = ENTRIES.length;
  const avg = fmtAvg(ENTRIES.map(e=>e.rating));
  const sub = $("#distSub");
  if(sub) sub.textContent = total + (total===1 ? " rating" : " ratings") + " · Average " + avg + " ★";
  const maxBarH = 104; /* px, leaves room for the count label above */
  const summary = buckets.map((b,i)=> counts[i] ? counts[i] + " at " + b + " stars" : null).filter(Boolean).join(", ");
  $("#distChart").innerHTML = `
    <div class="histogram" role="img" aria-label="Rating distribution histogram. ${summary}. Average ${avg} stars.">
      <div class="hist-bars">${buckets.map((b,i)=>{
        const c = counts[i];
        const h = c ? Math.max(10, Math.round((c/max)*maxBarH)) : 4;
        return `<div class="hist-col" title="${c} ${c===1 ? "drink" : "drinks"} rated ${b} ★">
          <span class="hist-count${c ? "" : " hist-count--zero"}">${c || ""}</span>
          <div class="hist-bar${c ? "" : " hist-bar--zero"}" style="height:${h}px"></div>
        </div>`;
      }).join("")}</div>
      <div class="hist-labels" aria-hidden="true">${buckets.map(b=>`<span class="hist-label">${b % 1 === 0 ? b.toFixed(0) : b}★</span>`).join("")}</div>
      <div class="hist-axis" aria-hidden="true"><span>½★ lowest</span><span class="axis-stars">★★★★★</span><span>5★ highest</span></div>
    </div>`;
}
function openDetail(id){
  const e = ENTRIES.find(x=>x.id===id); if(!e) return;
  currentEntry = e;
  $("#dialogImg").src = e.image; $("#dialogImg").alt = e.imageAlt;
  $("#dialogDate").textContent = e.dateLabel;
  $("#dialogTitle").textContent = e.fullName;
  $("#dialogBrand").textContent = "by "+e.brand+" · "+e.category;
  $("#dialogStars").textContent = starString(e.rating);
  $("#dialogNote").textContent = e.note; $("#dialogNote").style.display = e.note ? "" : "none";
  $("#dialogTags").innerHTML = e.tags.map(t=>`<span class="tag">${t}</span>`).join("");
  const d = $("#detailDialog");
  if(typeof d.showModal==="function") d.showModal(); else d.setAttribute("open","");
}
function copyRating(id){
  const e = ENTRIES.find(x=>x.id===id) || currentEntry; if(!e) return;
  const text = `${e.fullName} ${starString(e.rating)} (${e.rating.toFixed(1)}/5) — ${e.dateLabel} · Bev rankings`;
  const done = ()=>{ const t=$("#toast"); t.textContent="Copied: "+e.fullName+" "+starString(e.rating); t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2200); };
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done).catch(done); } else { done(); }
}
function bindCardActions(){
  document.querySelectorAll("[data-open]").forEach(el=>{ el.onclick = ()=> openDetail(el.dataset.open); el.onkeydown = (ev)=>{ if(ev.key==="Enter"||ev.key===" "){ ev.preventDefault(); openDetail(el.dataset.open); } }; });
  document.querySelectorAll("[data-copy]").forEach(el=>{ el.onclick = (ev)=>{ ev.stopPropagation(); copyRating(el.dataset.copy); }; });
}
window.addEventListener("resize", enforceGridColumns);
$("#searchInput").addEventListener("input", ()=>{ expandRankings(); expandDiary(); renderRankings(); renderDiary(); });
$("#sortSelect").addEventListener("change", ()=>{ expandDiary(); renderDiary(); });
$("#gridBtn").addEventListener("click",()=>{ viewMode="grid"; $("#gridBtn").classList.add("active"); $("#listBtn").classList.remove("active"); expandDiary(); renderDiary(); });
$("#listBtn").addEventListener("click",()=>{ viewMode="list"; $("#listBtn").classList.add("active"); $("#gridBtn").classList.remove("active"); expandDiary(); renderDiary(); });
$("#dialogClose").addEventListener("click",()=> $("#detailDialog").close());
$("#dialogCopy").addEventListener("click",()=> copyRating());
$("#detailDialog").addEventListener("click",(e)=>{ if(e.target.id==="detailDialog") e.target.close(); });

/* Sip Signal: Abacus counter — hit only on click, never on page load. */
(function(){
  const btn = document.getElementById("sipBtn");
  const label = document.getElementById("sipBtnLabel");
  if(!btn || !label) return;
  const originalLabel = label.textContent;
  let timer = null;
  btn.addEventListener("click", async ()=>{
    if(btn.disabled) return;
    btn.disabled = true;
    try {
      const res = await fetch("https://abacus.jasoncameron.dev/hit/beverage-diary-ckoz37-3a0d08b6/sippin-pings", { mode: "cors", cache: "no-store" });
      const data = await res.json();
      if(!data || typeof data.value !== "number") throw new Error("No counter value");
      label.textContent = "Ping sent! 🔥 (" + data.value + ")";
      btn.classList.add("sip-btn--sent");
      clearTimeout(timer);
      timer = setTimeout(()=>{
        btn.classList.remove("sip-btn--sent");
        label.textContent = originalLabel;
        btn.disabled = false;
      }, 30000);
    } catch(e) {
      btn.disabled = false;
    }
  });
})();

function renderHeroExtras(){
  const fizz = $("#heroFizz");
  if(fizz){
    fizz.innerHTML = Array.from({length:18},(_,i)=>{
      const size = 5 + (i%5)*4;
      const left = 3 + (i*5.3)%94;
      const dur = 4.5 + (i%7)*0.9;
      const delay = (i*0.7)%5;
      return `<span style="width:${size}px;height:${size}px;left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
    }).join("");
  }
  const track = $("#marqueeTrack");
  if(track){
    const sorted = [...ENTRIES].sort((a,b)=> b.rating-a.rating || b.date.localeCompare(a.date));
    const items = sorted.map(e=>`<span class="tick-item"><img src="${e.image}" alt="">${e.fullName} ${starString(e.rating)} · ELO ${eloState[e.id]}</span><span class="tick-sep" aria-hidden="true">✦</span>`).join("");
    track.innerHTML = `<span>${items}</span><span>${items}</span>`;
    /* Constant scroll speed: loop duration scales with the number of
       items (7.8s each), so adding drinks never speeds the ticker up. */
    track.style.animationDuration = (sorted.length * 7.8).toFixed(1) + "s";
  }
}
/* Collapsible sections + one-line token clamps */
function setSectionCollapsed(toggle, body, collapsed){
  if(!toggle || !body) return;
  body.hidden = collapsed;
  toggle.setAttribute("aria-expanded", String(!collapsed));
  const label = toggle.querySelector(".collapse-label");
  if(label) label.textContent = collapsed ? "Show" : "Hide";
}
const diaryToggleEl = $("#diaryToggle"), diaryBodyEl = $("#diaryBody");
function expandDiary(){ setSectionCollapsed(diaryToggleEl, diaryBodyEl, false); }
if(diaryToggleEl && diaryBodyEl) diaryToggleEl.addEventListener("click", ()=> setSectionCollapsed(diaryToggleEl, diaryBodyEl, !diaryBodyEl.hidden));
const rankToggleEl = $("#rankToggle"), rankBodyEl = $("#rankBody");
function expandRankings(){ setSectionCollapsed(rankToggleEl, rankBodyEl, false); }
if(rankToggleEl && rankBodyEl) rankToggleEl.addEventListener("click", ()=> setSectionCollapsed(rankToggleEl, rankBodyEl, !rankBodyEl.hidden));

/* One-line token rows: tokens past the first row are hidden (not clipped)
   until Show more is tapped. Row membership is measured by offsetTop,
   which is immune to border/subpixel height differences. */
function clampToFirstRow(items){
  if(!items.length) return false;
  items.forEach(it=>{ it.hidden = false; });
  const top = items[0].offsetTop;
  let anyHidden = false;
  items.forEach(it=>{ if(it.offsetTop > top + 2){ it.hidden = true; anyHidden = true; } });
  return anyHidden;
}
let filtersExpanded = false;
function updateFiltersClamp(){
  const el = $("#filters"), btn = $("#filtersMore");
  if(!el || !btn) return;
  const chips = Array.from(el.querySelectorAll(".chip"));
  if(filtersExpanded){
    chips.forEach(c=>{ c.hidden = false; });
    btn.hidden = chips.length === 0;
    btn.textContent = "Show less";
    return;
  }
  btn.hidden = !clampToFirstRow(chips);
  btn.textContent = "Show more";
}
const filtersMoreBtn = $("#filtersMore");
if(filtersMoreBtn) filtersMoreBtn.addEventListener("click", ()=>{ filtersExpanded = !filtersExpanded; updateFiltersClamp(); });

let featuredTagsRefresh = null;
function setupFeaturedTags(){
  const el = $("#featuredTags"), btn = $("#featuredTagsMore");
  if(!el || !btn) return;
  let expanded = false;
  const update = ()=>{
    const tags = Array.from(el.querySelectorAll(".tag"));
    if(expanded){
      tags.forEach(t=>{ t.hidden = false; });
      btn.hidden = tags.length === 0;
      btn.textContent = "Show less";
      return;
    }
    btn.hidden = !clampToFirstRow(tags);
    btn.textContent = "Show more";
  };
  btn.onclick = ()=>{ expanded = !expanded; update(); };
  featuredTagsRefresh = update;
  update();
}
window.addEventListener("resize", ()=>{ updateFiltersClamp(); if(featuredTagsRefresh) featuredTagsRefresh(); });

fetch("data.json")
  .then((r) => { if (!r.ok) throw new Error("Failed to load data.json: " + r.status); return r.json(); })
  .then((data) => {
    ENTRIES = data;
    ENTRIES.forEach(e=>{ eloState[e.id] = (ELO_SEED[e.id] != null) ? ELO_SEED[e.id] : Math.round(1000 + e.rating*100); });
    renderStats(); renderFilters(); renderFeatured(); renderDiary(); renderRankings(); renderDist(); renderHeroExtras();
  })
  .catch((err) => { console.error(err); document.body.insertAdjacentHTML("beforeend", "<p style=\"text-align:center;padding:2rem\">Could not load drink data. Please refresh.</p>"); });
