"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i = decorators.length - 1, decorator; i >= 0; i--)
    if (decorator = decorators[i])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// src/index.ts
var index_exports = {};
__export(index_exports, {
  YouTubeMusicApp: () => YouTubeMusicApp,
  default: () => YouTubeMusicMod
});
module.exports = __toCommonJS(index_exports);
var import_hackhub_content_sdk = require("@hotbunny/hackhub-content-sdk");

// player.html
var player_default = `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob: http://127.0.0.1:18741; connect-src http://127.0.0.1:18741; media-src http://127.0.0.1:18741 blob:; img-src 'self' data: blob: http://127.0.0.1:18741; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
<title>YouTube Music</title>
<style>
:root{color-scheme:dark;--bg:#080808;--panel:#111;--line:#2a2a2a;--text:#f7f7f7;--muted:#999;--red:#ff0033;--good:#4bd568;--bad:#ff6b6b}*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:var(--bg);color:var(--text);font:13px/1.4 Inter,system-ui,-apple-system,sans-serif}button,input,select{font:inherit;color:inherit}.app{height:100%;display:grid;grid-template-rows:62px 1fr 90px}.top{display:flex;align-items:center;gap:12px;padding:0 18px;border-bottom:1px solid var(--line)}.logo{width:34px;height:34px;border-radius:50%;background:var(--red);display:grid;place-items:center}.logo:after{content:'\u25B6';margin-left:2px}.brand{font-size:18px;font-weight:800}.spacer{flex:1}.pill{border:1px solid var(--line);border-radius:999px;padding:7px 10px;color:var(--muted)}.pill.on{color:var(--good)}.layout{min-height:0;display:grid;grid-template-columns:190px 1fr}.nav{padding:14px 10px;border-right:1px solid var(--line)}.nav button{width:100%;border:0;background:transparent;text-align:left;padding:11px 12px;border-radius:8px;cursor:pointer}.nav button.active,.nav button:hover{background:#1b1b1b}.content{min-height:0;overflow:auto;padding:22px}.view{display:none}.view.active{display:block}h1{font-size:26px;margin:0 0 6px}.sub,.status{color:var(--muted)}.searchbar{display:flex;gap:8px;max-width:760px;margin-top:18px}.searchbar input,.field select{background:#171717;border:1px solid #333;border-radius:9px;padding:11px 12px}.searchbar input{flex:1}.btn{border:1px solid #3a3a3a;background:#1a1a1a;border-radius:9px;padding:9px 13px;cursor:pointer}.btn.primary{background:var(--red);border-color:var(--red);font-weight:700}.results{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-top:18px}.track{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;padding:9px;border-radius:10px;cursor:pointer}.track:hover{background:#171717}.track>div{min-width:0}.thumb{width:58px;height:58px;border-radius:7px;object-fit:cover;background:#1b1b1b}.title{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.meta{color:var(--muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.card{max-width:760px;background:#121212;border:1px solid var(--line);border-radius:13px;padding:16px;margin:14px 0}.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.field{display:grid;gap:6px;margin:12px 0}.player{display:grid;grid-template-columns:minmax(240px,1fr) auto minmax(180px,1fr);gap:14px;align-items:center;padding:10px 18px;border-top:1px solid var(--line);background:#0d0d0d}.now{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;align-items:center}.now img{width:58px;height:58px;border-radius:6px;object-fit:cover;background:#171717}.transport{display:grid;gap:6px;justify-items:center}.buttons{display:flex;gap:9px}.icon{width:36px;height:36px;border-radius:50%;border:0;background:#1c1c1c;cursor:pointer}.play{background:white;color:black}.progress{display:grid;grid-template-columns:40px minmax(180px,340px) 40px;gap:7px;align-items:center;font-size:11px;color:var(--muted)}input[type=range]{accent-color:white}.right{display:flex;justify-content:flex-end}.bad{color:var(--bad)}.good{color:var(--good)}code{background:#1a1a1a;padding:2px 5px;border-radius:5px}@media(max-width:780px){.layout{grid-template-columns:145px 1fr}.right{display:none}.player{grid-template-columns:1fr auto}}
</style>
</head>
<body>
<div class="app">
<header class="top"><div class="logo"></div><div class="brand">YouTube Music</div><div class="spacer"></div><div id="bridgePill" class="pill">Bridge offline</div></header>
<div class="layout">
<aside class="nav">
<button data-view="search" class="active">\u2315 &nbsp;\u041F\u043E\u0438\u0441\u043A</button>
<button data-view="library">\u266B &nbsp;\u041C\u0443\u0437\u044B\u043A\u0430</button>
<button data-view="account">\u25CF &nbsp;\u0410\u043A\u043A\u0430\u0443\u043D\u0442</button>
<button data-view="setup">\u2699 &nbsp;\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430</button>
<div class="status" style="padding:16px 12px">Staks \xD7 HackHub<br>v0.7.1</div>
</aside>
<main class="content">
<section id="view-search" class="view active"><h1>\u041F\u043E\u0438\u0441\u043A \u043C\u0443\u0437\u044B\u043A\u0438</h1><div class="sub">\u0418\u0449\u0438 \u0442\u0440\u0435\u043A\u0438 \u0432 YouTube Music. \u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u0435 \u0438\u0434\u0451\u0442 \u0432\u043D\u0443\u0442\u0440\u0438 HackHub.</div><form id="searchForm" class="searchbar"><input id="searchInput" placeholder="\u0422\u0440\u0435\u043A, \u0438\u0441\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C, \u0430\u043B\u044C\u0431\u043E\u043C\u2026" autocomplete="off"><button id="searchButton" type="button" class="btn primary">\u041D\u0430\u0439\u0442\u0438</button></form><div id="searchStatus" class="status" style="margin-top:12px"></div><div id="searchResults" class="results"></div></section>
<section id="view-library" class="view"><h1>\u041C\u0443\u0437\u044B\u043A\u0430</h1><div class="sub">\u0422\u043E\u043B\u044C\u043A\u043E \u043C\u0443\u0437\u044B\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0442\u0440\u0435\u043A\u0438: \u043F\u043E\u043F\u0443\u043B\u044F\u0440\u043D\u044B\u0435, \u043D\u043E\u0432\u044B\u0435 \u0438 \u043F\u043E\u043D\u0440\u0430\u0432\u0438\u0432\u0448\u0438\u0435\u0441\u044F \u0438\u0437 \u0442\u0432\u043E\u0435\u0433\u043E \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430.</div><div class="row" style="margin-top:16px"><button id="loadPopular" class="btn primary">\u041F\u043E\u043F\u0443\u043B\u044F\u0440\u043D\u043E\u0435</button><button id="loadNew" class="btn">\u041D\u043E\u0432\u0438\u043D\u043A\u0438</button><button id="loadLiked" class="btn">\u041F\u043E\u043D\u0440\u0430\u0432\u0438\u0432\u0448\u0438\u0435\u0441\u044F</button></div><div id="libraryStatus" class="status" style="margin-top:12px"></div><div id="libraryResults" class="results"></div></section>
<section id="view-account" class="view"><h1>\u0410\u043A\u043A\u0430\u0443\u043D\u0442</h1><div class="card"><b>\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0447\u0435\u0440\u0435\u0437 \u0431\u0440\u0430\u0443\u0437\u0435\u0440</b><div class="status" style="margin-top:8px">\u041E\u0442\u043A\u0440\u043E\u0439 YouTube Music \u0432 Chrome \u0438 \u0432\u043E\u0439\u0434\u0438 \u0432 \u0430\u043A\u043A\u0430\u0443\u043D\u0442. \u041F\u0440\u0438 \u043F\u0435\u0440\u0432\u043E\u0439 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0435 macOS \u043C\u043E\u0436\u0435\u0442 \u0437\u0430\u043F\u0440\u043E\u0441\u0438\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F \u043A Chrome Safe Storage \u2014 \u0441\u0430\u043C\u043E\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u043D\u043E \u043D\u0430\u0436\u043C\u0438 \xAB\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C\xBB. \u041F\u0430\u0440\u043E\u043B\u044C \u0438 cookies \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442\u0441\u044F \u0432 \u043C\u043E\u0434\u0435.</div><div class="field"><label>\u0411\u0440\u0430\u0443\u0437\u0435\u0440</label><select id="browser"><option value="chrome">Chrome</option><option value="firefox">Firefox</option><option value="safari">Safari</option><option value="brave">Brave</option><option value="edge">Edge</option><option value="chromium">Chromium</option><option value="vivaldi">Vivaldi</option></select></div><div class="row"><button id="openBrowser" class="btn">\u041E\u0442\u043A\u0440\u044B\u0442\u044C YouTube Music</button><button id="testBrowser" class="btn primary">\u042F \u0432\u043E\u0448\u0451\u043B \u2014 \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C</button><span id="browserStatus" class="status">\u041D\u0435 \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u043E</span></div></div></section>
<section id="view-setup" class="view"><h1>\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430</h1><div class="card"><b>1. \u0423\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430 \u0438\u0437 Steam Workshop</b><div class="status" style="margin-top:8px">\u041F\u043E\u0441\u043B\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438 \u043E\u0434\u0438\u043D \u0440\u0430\u0437 \u0437\u0430\u043A\u0440\u043E\u0439 Hackhub \u0438 \u0437\u0430\u043F\u0443\u0441\u0442\u0438 <code>install-macos.command</code> \u0438\u043B\u0438 <code>install-windows.bat</code> \u0438\u0437 \u043F\u0430\u043F\u043A\u0438 \u043C\u043E\u0434\u0430. \u041D\u0443\u0436\u043D\u044B Node.js 18+ \u0438 Python 3.10+.</div><div class="status" style="margin-top:10px">\u0418\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u044F \u0438 \u0433\u043E\u0442\u043E\u0432\u044B\u0439 ZIP: <a href="https://github.com/Staks-sor/staks-youtube-music/releases/latest" target="_blank" rel="noopener">github.com/Staks-sor/staks-youtube-music/releases/latest</a></div></div><div class="card"><b>2. \u041B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0439 Bridge</b><div class="status" style="margin-top:8px">\u041F\u043E\u0441\u043B\u0435 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0438 Bridge \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0435\u0442\u0441\u044F \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 Hackhub. \u041F\u0440\u0438 \u0441\u0430\u043C\u043E\u043C \u043F\u0435\u0440\u0432\u043E\u043C \u0437\u0430\u043F\u0443\u0441\u043A\u0435 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430 Python-\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E\u0441\u0442\u0435\u0439 \u043C\u043E\u0436\u0435\u0442 \u0437\u0430\u043D\u044F\u0442\u044C \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u043C\u0438\u043D\u0443\u0442.</div><div id="bridgeHelp" class="status" style="margin-top:10px">\u041E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F: http://127.0.0.1:18741</div><div style="margin-top:12px"><button id="checkBridge" class="btn">\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C Bridge</button> <span id="bridgeDiag" class="status"></span></div></div><div class="card"><b>3. \u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F</b><div class="status" style="margin-top:8px">OAuth Client ID/Secret \u043D\u0435 \u043D\u0443\u0436\u043D\u044B. \u0412\u044B\u0431\u0435\u0440\u0438 \u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u043D\u0430 \u0432\u043A\u043B\u0430\u0434\u043A\u0435 \xAB\u0410\u043A\u043A\u0430\u0443\u043D\u0442\xBB.</div></div><div class="card"><b>4. \u041A\u044D\u0448</b><div class="status" style="margin:8px 0 12px">\u0410\u0443\u0434\u0438\u043E \u0438 \u043E\u0431\u043B\u043E\u0436\u043A\u0438 \u0445\u0440\u0430\u043D\u044F\u0442\u0441\u044F \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E \u0432 <code>bridge-data</code>.</div><button id="clearCache" class="btn">\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u043A\u044D\u0448</button></div></section>
</main></div>
<footer class="player"><div class="now"><img id="nowCover"><div><div id="nowTitle" class="title">\u041D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u0438\u0433\u0440\u0430\u0435\u0442</div><div id="nowArtist" class="meta"></div></div></div><div class="transport"><div class="buttons"><button id="prev" class="icon">\u23EE</button><button id="play" class="icon play">\u25B6</button><button id="next" class="icon">\u23ED</button></div><div class="progress"><span id="cur">0:00</span><input id="seek" type="range" min="0" max="1000" value="0"><span id="dur">0:00</span></div></div><div class="right"><input id="volume" type="range" min="0" max="1" step="0.01" value="0.8"></div></footer>
</div>
<script>
(()=>{
const API='http://127.0.0.1:18741'; const $=id=>document.getElementById(id); const audio=new Audio(); audio.volume=.8; let state=null, currentId=null, queue=[], qIndex=-1, pendingAuto=false;const rendered={};
async function localFetch(path,opts={}){const cfg={cache:'no-store',mode:'cors',...opts};try{cfg.targetAddressSpace='loopback'}catch{}return fetch(\`\${API}\${path}\`,cfg)}
function bridgeError(e){const msg=(e&&e.message)?e.message:String(e||'Failed to fetch');$('bridgePill').textContent='Bridge offline';$('bridgePill').className='pill';const d=$('bridgeDiag');if(d){d.textContent=\`\u041E\u0448\u0438\u0431\u043A\u0430: \${msg}\`;d.className='status bad'}return msg}
function fmt(s){if(!isFinite(s))return'0:00';s=Math.max(0,Math.floor(s));return\`\${Math.floor(s/60)}:\${String(s%60).padStart(2,'0')}\`}
function asset(p){return p?\`\${API}/asset/\${p.split('/').map(encodeURIComponent).join('/')}\`:''}
async function send(type,payload={}){try{const r=await localFetch('/command',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:\`\${Date.now()}-\${Math.random()}\`,type,payload})});if(!r.ok)throw new Error(await r.text())}catch(e){bridgeError(e);throw e}}
function showView(v){document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.view===v));$(\`view-\${v}\`).classList.add('active')}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>showView(b.dataset.view));
function renderTracks(target,tracks){const signature=(tracks||[]).map(t=>\`\${t.id}:\${t.title}\`).join('|');if(rendered[target]===signature)return;rendered[target]=signature;const el=$(target);el.innerHTML='';for(const t of tracks||[]){const d=document.createElement('div');d.className='track';const img=t.thumbnail?asset(t.thumbnail):'';d.innerHTML=\`<img class="thumb" src="\${img}"><div><div class="title"></div><div class="meta"></div></div>\`;d.querySelector('.title').textContent=t.title||'';d.querySelector('.meta').textContent=[t.artist,t.album].filter(Boolean).join(' \u2022 ');d.onclick=()=>{queue=[...(tracks||[])];qIndex=queue.findIndex(x=>x.id===t.id);prepare(t)};el.appendChild(d)}}
async function prepare(t){pendingAuto=true;currentId=null;$('nowTitle').textContent=t.title||'\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\u2026';$('nowArtist').textContent=t.artist||'';$('nowCover').src=t.thumbnail?asset(t.thumbnail):'';await send('player.prepare',{track:t})}
function applyState(s){state=s;$('bridgePill').textContent='Bridge \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0451\u043D';$('bridgePill').className='pill on';const b=s.browser||{};$('browser').value=b.name||'chrome';$('browserStatus').textContent=b.status==='ready'?\`\u2713 \${b.name}: \u0441\u0435\u0441\u0441\u0438\u044F \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430\`:b.status==='checking'?'\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C\u2026':b.status==='error'?(b.error||'\u041E\u0448\u0438\u0431\u043A\u0430'):'\u041D\u0435 \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u043E';$('browserStatus').className='status '+(b.status==='ready'?'good':b.status==='error'?'bad':'');const sr=s.search||{};$('searchStatus').textContent=sr.loading?'\u0418\u0449\u0435\u043C\u2026':sr.error||'';renderTracks('searchResults',sr.results||[]);const lib=s.library||{};$('libraryStatus').textContent=lib.loading?'\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u043C\u2026':lib.error||'';renderTracks('libraryResults',lib.results||[]);const p=s.player||{};if(p.status==='error'){$('nowArtist').textContent=p.error||'\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F'}if(p.status==='ready'&&p.track&&p.fileName&&p.track.id!==currentId){currentId=p.track.id;$('nowTitle').textContent=p.track.title||'';$('nowArtist').textContent=p.track.artist||'';$('nowCover').src=p.track.thumbnail?asset(p.track.thumbnail):'';audio.src=asset(p.fileName);audio.play().catch(()=>{});pendingAuto=false}}
async function poll(){try{const r=await localFetch('/state');if(!r.ok)throw new Error(\`HTTP \${r.status}\`);applyState(await r.json());const d=$('bridgeDiag');if(d){d.textContent='\u2713 Bridge \u043E\u0442\u0432\u0435\u0447\u0430\u0435\u0442';d.className='status good'}}catch(e){bridgeError(e)}setTimeout(poll,800)}
function runSearch(){const q=$('searchInput').value.trim();if(q)send('search',{query:q})}$('searchForm').onsubmit=e=>{e.preventDefault();runSearch()};$('searchButton').onclick=runSearch;$('searchInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();runSearch()}};$('loadPopular').onclick=()=>send('library.popular');$('loadNew').onclick=()=>send('library.new');$('loadLiked').onclick=()=>send('library.liked');$('clearCache').onclick=()=>send('cache.clear');$('openBrowser').onclick=()=>send('browser.open',{browser:$('browser').value});$('testBrowser').onclick=()=>send('browser.set',{browser:$('browser').value});$('browser').onchange=()=>send('browser.set',{browser:$('browser').value});
$('play').onclick=()=>audio.paused?audio.play():audio.pause();$('prev').onclick=()=>{if(qIndex>0){qIndex--;prepare(queue[qIndex])}};$('next').onclick=()=>{if(qIndex>=0&&qIndex<queue.length-1){qIndex++;prepare(queue[qIndex])}};$('volume').oninput=e=>audio.volume=+e.target.value;$('seek').oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*(+e.target.value/1000)};audio.ontimeupdate=()=>{$('cur').textContent=fmt(audio.currentTime);$('dur').textContent=fmt(audio.duration);$('seek').value=audio.duration?Math.floor(audio.currentTime/audio.duration*1000):0};audio.onplay=()=>{$('play').textContent='\u2161'};audio.onpause=()=>{$('play').textContent='\u25B6'};audio.onended=()=>{$('next').click()};
$('checkBridge')?.addEventListener('click',async()=>{const d=$('bridgeDiag');d.textContent='\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C\u2026';d.className='status';try{const r=await localFetch('/health');if(!r.ok)throw new Error(\`HTTP \${r.status}\`);const j=await r.json();d.textContent=\`\u2713 Bridge v\${j.version}, browser: \${j.browser}\`;d.className='status good';$('bridgePill').textContent='Bridge \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0451\u043D';$('bridgePill').className='pill on'}catch(e){bridgeError(e)}});
poll();
})();
</script>
</body></html>
`;

// src/index.ts
var YouTubeMusicApp = class extends import_hackhub_content_sdk.App {
  AppName = "youtubemusic";
  Title = "YouTube Music";
  Icon = "./musicplayericon.png";
  HTML = player_default;
  DefaultSize = { width: 980, height: 680 };
  MinSize = { width: 720, height: 520 };
  MaxOpen = 1;
  Unlocked = true;
  Store = {
    title: "YouTube Music",
    description: "Search YouTube Music and listen without leaving HackHub.",
    ratings: 5
  };
};
YouTubeMusicApp = __decorateClass([
  import_hackhub_content_sdk.RegisterApp
], YouTubeMusicApp);
var YouTubeMusicMod = class extends import_hackhub_content_sdk.Bootstrap {
  OnModPackageLoaded() {
    console.log("[Staks YouTube Music] loaded");
  }
  OnModPackageUnloaded() {
    console.log("[Staks YouTube Music] unloaded");
  }
};
YouTubeMusicMod = __decorateClass([
  import_hackhub_content_sdk.RegisterModPackage
], YouTubeMusicMod);
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  YouTubeMusicApp
});
